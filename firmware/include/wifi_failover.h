#pragma once

#include <Arduino.h>
#include <WiFi.h>

struct WifiCredential {
  const char *ssid;
  const char *password;
};

/*
 * Gestor no bloqueante de múltiples redes para ESP32.
 *
 * - Intenta las redes en el orden declarado.
 * - Limita cada intento para que loop() y la automatización local continúen.
 * - Cuando se pierde una conexión vuelve a comenzar por la primera red.
 * - Nunca imprime contraseñas.
 */
class WifiFailover {
 public:
  WifiFailover(const WifiCredential *networks, size_t networkCount,
               unsigned long attemptTimeoutMs = 12000UL,
               unsigned long retryDelayMs = 2000UL)
      : networks_(networks),
        networkCount_(networkCount),
        attemptTimeoutMs_(attemptTimeoutMs),
        retryDelayMs_(retryDelayMs) {}

  void begin() {
    WiFi.mode(WIFI_STA);
    WiFi.setAutoReconnect(true);
    WiFi.persistent(false);
    startCycle();
  }

  void tick() {
    const wl_status_t status = WiFi.status();
    if (status == WL_CONNECTED) {
      if (!wasConnected_) {
        wasConnected_ = true;
        Serial.printf("[WiFi] Conectado a %s, IP %s\n", WiFi.SSID().c_str(),
                      WiFi.localIP().toString().c_str());
      }
      return;
    }

    if (wasConnected_) {
      wasConnected_ = false;
      Serial.println("[WiFi] Conexion perdida; reiniciando prioridades");
      startCycle();
      return;
    }

    const unsigned long now = millis();
    if (attemptInProgress_ && now - attemptStartedAt_ >= attemptTimeoutMs_) {
      Serial.printf("[WiFi] Red %s no disponible; probando la siguiente\n",
                    networks_[networkIndex_].ssid);
      WiFi.disconnect();
      attemptInProgress_ = false;
      networkIndex_ = (networkIndex_ + 1U) % networkCount_;
      nextAttemptAt_ = now + retryDelayMs_;
    }

    if (!attemptInProgress_ && timeReached(now, nextAttemptAt_)) {
      startAttempt();
    }
  }

  bool connected() const { return WiFi.status() == WL_CONNECTED; }

 private:
  static bool timeReached(unsigned long now, unsigned long target) {
    return static_cast<long>(now - target) >= 0;
  }

  void startCycle() {
    networkIndex_ = 0;
    attemptInProgress_ = false;
    nextAttemptAt_ = millis();
  }

  void startAttempt() {
    if (networks_ == nullptr || networkCount_ == 0) {
      Serial.println("[WiFi] No hay redes configuradas");
      nextAttemptAt_ = millis() + attemptTimeoutMs_;
      return;
    }

    const WifiCredential &network = networks_[networkIndex_];
    Serial.printf("[WiFi] Intentando red %u/%u: %s (clave: ********)\n",
                  static_cast<unsigned>(networkIndex_ + 1U),
                  static_cast<unsigned>(networkCount_), network.ssid);
    WiFi.begin(network.ssid, network.password);
    attemptStartedAt_ = millis();
    attemptInProgress_ = true;
  }

  const WifiCredential *networks_;
  size_t networkCount_;
  size_t networkIndex_ = 0;
  unsigned long attemptTimeoutMs_;
  unsigned long retryDelayMs_;
  unsigned long attemptStartedAt_ = 0;
  unsigned long nextAttemptAt_ = 0;
  bool attemptInProgress_ = false;
  bool wasConnected_ = false;
};
