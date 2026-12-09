#pragma once
// Para otra instalación, copiar como secrets.h junto al .ino y personalizar.
// El paquete privado del laboratorio incluye el archivo real ya configurado.
static const WifiCredential WIFI_NETWORKS[] = {
  {"SSID del laboratorio", "clave Wi-Fi"}
};
// 32 bytes aleatorios codificados como 64 caracteres hexadecimales minúsculos.
// Usar el mismo texto como clave de control en la PWA.
static const char CONTROL_KEY[] = "REEMPLAZAR_CON_CLAVE_ALEATORIA_PRIVADA";
