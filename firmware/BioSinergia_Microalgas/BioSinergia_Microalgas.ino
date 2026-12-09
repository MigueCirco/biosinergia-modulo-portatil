// DOIT ESP32 DEVKIT V1 clásico, Arduino-ESP32 3.x.
#include <Arduino.h>
#include <Preferences.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <DHT.h>
#include <Wire.h>
#include <RTClib.h>
#include <sys/time.h>
#include <esp_sntp.h>
#include "wifi_failover.h"
#include "secrets.h"
#include "roots.h"
#include "program.h"

#if !defined(CONFIG_IDF_TARGET_ESP32)
#error Seleccionar una placa ESP32 clasica.
#endif

constexpr int RELAY_PINS[] = {26, 27};  // Activos en LOW en este portátil
constexpr int PWM_PIN = 25, OPT_PIN = 34;
constexpr unsigned PWM_HZ = 1000;       // Validar contra el dimmer antes de habilitar
const String base = "https://biosinergia-modulo-portatil-default-rtdb.firebaseio.com/devices/microalgas_001/";
WifiFailover wifi(WIFI_NETWORKS, sizeof(WIFI_NETWORKS)/sizeof(WIFI_NETWORKS[0]));
DHT dht(4, DHT11);
RTC_DS3231 rtc;
Preferences storage;
Program active;
Output applied;
bool haveRTC = false, pwmReady = false, haveStorage = false;
volatile bool freshNtp = false;
const char *clockSource = "pendiente";
struct Sample {
  uint32_t revision, uptime;
  float temp, humidity, mv, duty;
  bool r1, r2, pwmReady;
  const char *quality, *clock;
  int64_t epoch;
};
QueueHandle_t samples, incoming;
// Colas con datos de tamaño fijo. La red puede esperar sin frenar los relés.
struct Envelope { char text[2048]; };
float tempC = NAN, humidity = NAN, lightMv = NAN;
const char *quality = "deshabilitado";

bool validTime(time_t now) { return now >= 1704067200 && now < 4102444800LL; }

bool applyEnvelope(const char *text, bool fromFlash) {
  DynamicJsonDocument doc(2560);
  if (deserializeJson(doc, text) || !doc["payload"].is<const char*>() || !doc["sig"].is<const char*>()) return false;
  String payload = doc["payload"].as<String>();
  String signature = doc["sig"].as<String>();
  if (signature.length() != 64 || signPayload(payload, CONTROL_KEY) != signature) return false;
  Program next;
  if (!decodeProgram(payload, next) || next.revision <= active.revision) return false;
  if (!fromFlash && (!haveStorage || !storage.putString("program", text))) return false;
  active = next;
  Serial.printf("[Programa] revision %lu aplicada\n", (unsigned long)active.revision);
  return true;
}

void setPwmLow() {
  if (pwmReady && ledcWrite(PWM_PIN,0)) return;
  if (pwmReady) ledcDetach(PWM_PIN);
  pwmReady = false;
  pinMode(PWM_PIN,OUTPUT);
  digitalWrite(PWM_PIN,LOW);
}

void drive(time_t now) {
  static int previousGate = -1;
  static unsigned long gateStarted = 0;
  constexpr unsigned long settleMs = 250;
  Output desired = evaluate(active, now);
  const int gate = active.gateRelay;
  if (!active.pwm || gate != previousGate || (gate >= 0 && !desired.relays[gate])) {
    setPwmLow();
  }
  if (pwmReady && !active.pwm) {
    ledcDetach(PWM_PIN);
    pwmReady = false;
    setPwmLow();
  }
  if (active.pwm && !pwmReady) {
    pwmReady = ledcAttach(PWM_PIN, PWM_HZ, 10);
    setPwmLow();
  }
  if (gate >= 0) {
    if (active.pwm && !pwmReady) desired.relays[gate] = false;
    if (desired.relays[gate] && (gate != previousGate || !applied.relays[gate])) gateStarted = millis();
    if (!desired.relays[gate] || millis()-gateStarted < settleMs) desired.pwm = 0;
  }
  for (int i=0; i<2; ++i) {
    if (desired.relays[i] != applied.relays[i]) digitalWrite(RELAY_PINS[i], desired.relays[i] ? LOW : HIGH);
  }
  const long duty = lroundf(desired.pwm*1023/100);
  if (pwmReady && !ledcWrite(PWM_PIN,duty)) {
    ledcDetach(PWM_PIN);
    pwmReady = false;
    setPwmLow();
    if (gate >= 0 && active.pwm) {
      digitalWrite(RELAY_PINS[gate],HIGH);
      desired.relays[gate] = false;
    }
  }
  desired.pwm = pwmReady ? duty*100.0f/1023 : 0;
  applied = desired;
  previousGate = gate;
}

void readSensors() {
  tempC = dht.readTemperature(); humidity = dht.readHumidity();
  lightMv = NAN; quality = "deshabilitado";
  if (!active.optical) return;
  uint32_t sum = 0, peak = 0;
  int maxRaw = 0;
  for (unsigned i=0; i<64; ++i) {
    int raw = analogRead(OPT_PIN);
    uint32_t mv = analogReadMilliVolts(OPT_PIN);
    sum += mv; if (mv > peak) peak = mv; if (raw > maxRaw) maxRaw = raw;
    delayMicroseconds(1300 + (i*37)%500);
  }
  lightMv = sum/64.0f;
  if (maxRaw >= 4090) quality = "revisar saturación ADC";
  else if (peak >= 1900) quality = "revisar rango OPT101";
  else if (lightMv < 150) quality = "señal baja";
  else quality = "en rango orientativo";
}

String request(const char *method, const String &path, const String &body, int &code) {
  WiFiClientSecure client;
  client.setCACert(ROOT_CA);
  client.setHandshakeTimeout(5);
  HTTPClient http; http.setConnectTimeout(3500); http.setTimeout(3500);
  code = -1;
  if (!http.begin(client, base + path + ".json")) return "";
  http.addHeader("Content-Type", "application/json");
  code = http.sendRequest(method, body);
  String response;
  if (code == 200 && !strcmp(method,"GET") && http.getSize() <= 2046) response = http.getString();
  http.end(); return response;
}

void networkTask(void *) {
  wifi.begin();
  unsigned long lastPoll = millis()-5000, lastHistory = millis()-60000;
  while (true) {
    wifi.tick();
    if (wifi.connected() && validTime(time(nullptr)) && millis()-lastPoll >= 5000) {
      lastPoll = millis();
      int code;
      String conf = request("GET","config/program","",code);
      if (code == 200 && conf.startsWith("{") && conf.length() < sizeof(Envelope::text)) {
        Envelope e = {}; conf.toCharArray(e.text, sizeof(e.text)); xQueueOverwrite(incoming, &e);
      }
      Sample s;
      if (xQueuePeek(samples,&s,0) && validTime(s.epoch)) {
        DynamicJsonDocument j(2048);
        j["revision"] = s.revision; j["utc"] = s.epoch; j["uptime"] = s.uptime;
        j["temperatureC"] = s.temp; j["humidityPct"] = s.humidity; j["lightMv"] = s.mv;
        j["lightQuality"] = s.quality; j["relay1"] = s.r1; j["relay2"] = s.r2;
        j["firmwareSchema"] = 2; j["pwmPct"] = s.duty; j["pwmReady"] = s.pwmReady; j["clock"] = s.clock;
        String body; serializeJson(j, body);
        request("PUT","latest",body,code);
        if (code != 200) Serial.printf("[Firebase] latest HTTP %d\n",code);
        if (millis()-lastHistory >= 60000) {
          request("PUT","history/"+String((unsigned long)s.epoch),body,code);
          if (code == 200) lastHistory = millis();
        }
      } else if (code != 200) Serial.printf("[Firebase] config HTTP %d\n",code);
    }
    vTaskDelay(pdMS_TO_TICKS(100));
  }
}

void setup() {
  Serial.begin(115200);
  for (int pin : RELAY_PINS) { digitalWrite(pin,HIGH); pinMode(pin,OUTPUT); digitalWrite(pin,HIGH); }
  pinMode(PWM_PIN,OUTPUT); digitalWrite(PWM_PIN,LOW);
  dht.begin(); analogReadResolution(12); analogSetPinAttenuation(OPT_PIN, ADC_11db);
  haveStorage = storage.begin("microalgas",false);
  Wire.begin(21,22); haveRTC = rtc.begin();
  if (haveRTC && haveStorage && storage.getBool("rtcUTC",false) && !rtc.lostPower()) {
    time_t utc = rtc.now().unixtime();
    if (validTime(utc)) { timeval tv = {utc,0}; settimeofday(&tv,nullptr); clockSource = "RTC"; }
  }
  if (haveStorage) applyEnvelope(storage.getString("program","").c_str(),true);
  samples = xQueueCreate(1,sizeof(Sample)); incoming = xQueueCreate(1,sizeof(Envelope));
  WiFi.mode(WIFI_STA);
  sntp_set_time_sync_notification_cb([](struct timeval*) { freshNtp = true; });
  configTime(0,0,"time.google.com","pool.ntp.org");
  if (samples && incoming) xTaskCreatePinnedToCore(networkTask,"firebase",16384,nullptr,1,nullptr,0);
  Serial.println("[BioSinergia] Microalgas · 115200 · GPIO 4/34/26/27/25");
}

void loop() {
  static unsigned long lastSample = millis()-3000;
  if (freshNtp) {
    freshNtp = false; time_t now = time(nullptr);
    if (validTime(now)) {
      clockSource = "NTP";
      if (haveRTC) {
        rtc.adjust(DateTime((uint32_t)now));
        if (haveStorage && !storage.getBool("rtcUTC",false)) storage.putBool("rtcUTC",true);
      }
    }
  }
  Envelope e;
  if (incoming && xQueueReceive(incoming,&e,0)) applyEnvelope(e.text,false);
  time_t now = time(nullptr);
  drive(now);
  if (millis()-lastSample >= 3000) {
    lastSample = millis(); readSensors();
    Sample s = {active.revision,millis()/1000,tempC,humidity,lightMv,applied.pwm,
                applied.relays[0],applied.relays[1],pwmReady,quality,clockSource,now};
    if (samples) xQueueOverwrite(samples,&s);
    Serial.printf("rev=%lu T=%.1f HR=%.1f OPT=%.1f mV (%s) R1=%d R2=%d PWM=%.1f reloj=%s\n",
      (unsigned long)s.revision,tempC,humidity,lightMv,quality,s.r1,s.r2,s.duty,clockSource);
  }
  delay(20);
}
