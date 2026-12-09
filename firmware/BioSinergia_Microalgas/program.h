#pragma once
#include <Arduino.h>
#include <ArduinoJson.h>
#include <mbedtls/md.h>

struct RelayPlan {
  String mode = "off";
  unsigned onSeconds = 60, offSeconds = 60;
  uint32_t anchor = 0;
};

struct Program {
  uint32_t revision = 0;
  RelayPlan relays[2];
  unsigned start = 480, end = 1200, rise = 0, fall = 0, peak = 60;
  bool pwm = false, optical = false;
  int gateRelay = -1;
};

inline bool integerIn(JsonVariantConst value, uint32_t low, uint32_t high) {
  return value.is<uint32_t>() && value.as<uint32_t>() >= low && value.as<uint32_t>() <= high;
}

inline bool decodeProgram(const String &payload, Program &p) {
  DynamicJsonDocument j(2048);
  if (deserializeJson(j, payload) || j["device"] != "microalgas_001" ||
      !integerIn(j["schema"], 1, 2) || !integerIn(j["revision"], 1, 2147483647) ||
      !j["optical"].is<bool>() || !j["pwm"].is<bool>() ||
      !integerIn(j["start"], 0, 1439) || !integerIn(j["end"], 0, 1439) ||
      !integerIn(j["rise"], 0, 1439) || !integerIn(j["fall"], 0, 1439) ||
      !integerIn(j["peak"], 1, 100) || !j["relays"].is<JsonArray>() ||
      j["relays"].size() != 2) return false;
  if (j["schema"] == 2 && !integerIn(j["gateRelay"], 1, 2)) return false;
  p.gateRelay = j["schema"] == 2 ? j["gateRelay"].as<int>()-1 : -1;
  p.revision = j["revision"];
  p.optical = j["optical"]; p.pwm = j["pwm"];
  p.start = j["start"]; p.end = j["end"];
  p.rise = j["rise"]; p.fall = j["fall"]; p.peak = j["peak"];
  const unsigned span = (p.end + 1440 - p.start) % 1440;
  if (!span || p.rise + p.fall > span) return false;
  for (int i = 0; i < 2; ++i) {
    auto r = j["relays"][i];
    if (!r["mode"].is<const char*>() || !integerIn(r["on"], 1, 604800) ||
        !integerIn(r["off"], 1, 604800) || !integerIn(r["anchor"], 0, 4102444799UL)) return false;
    RelayPlan &out = p.relays[i];
    out.mode = r["mode"].as<String>();
    if (out.mode != "off" && out.mode != "cycle" && out.mode != "light" && out.mode != "mirror") return false;
    out.onSeconds = r["on"]; out.offSeconds = r["off"]; out.anchor = r["anchor"];
    if (out.mode == "cycle" && out.anchor < 1704067200UL) return false;
  }
  return !(p.relays[0].mode == "mirror" && p.relays[1].mode == "mirror");
}

inline String signPayload(const String &payload, const char *key) {
  unsigned char digest[32];
  const auto *md = mbedtls_md_info_from_type(MBEDTLS_MD_SHA256);
  if (!md || mbedtls_md_hmac(md, (const unsigned char*)key, strlen(key),
                       (const unsigned char*)payload.c_str(), payload.length(), digest)) return "";
  char hex[65];
  for (size_t i = 0; i < sizeof(digest); ++i) snprintf(hex + i*2, 3, "%02x", digest[i]);
  return String(hex);
}

struct Output {
  bool relays[2] = {false, false};
  float pwm = 0;
};

inline Output evaluate(const Program &p, time_t utc) {
  Output out;
  if (!p.revision || utc < 1704067200 || utc >= 4102444800LL) return out;
  // Tucumán, UTC-3. start/end y rampas se expresan en minutos.
  const unsigned local = (utc - 10800) % 86400;
  const unsigned elapsed = (local + 86400 - 60*p.start) % 86400;
  const unsigned duration = ((p.end + 1440 - p.start) % 1440)*60;
  const bool daylight = elapsed < duration;
  if (p.pwm && daylight) {
    float fraction = 1;
    if (p.rise && elapsed < 60*p.rise) fraction = float(elapsed)/(60*p.rise);
    if (p.fall && duration-elapsed < 60*p.fall) fraction = float(duration-elapsed)/(60*p.fall);
    out.pwm = p.peak*fraction;
  }
  for (int i = 0; i < 2; ++i) {
    const auto &r = p.relays[i];
    if (r.mode == "light") out.relays[i] = daylight;
    if (r.mode == "cycle" && utc >= r.anchor) {
      out.relays[i] = (utc-r.anchor) % (r.onSeconds+r.offSeconds) < r.onSeconds;
    }
  }
  if (p.relays[0].mode == "mirror") out.relays[0] = out.relays[1];
  if (p.relays[1].mode == "mirror") out.relays[1] = out.relays[0];
  if (p.gateRelay >= 0 && !out.relays[p.gateRelay]) out.pwm = 0;
  return out;
}
