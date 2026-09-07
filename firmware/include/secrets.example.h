#pragma once

/*
 * Copiar como `secrets.h` y completar exclusivamente en la computadora desde
 * la que se compila. `secrets.h` está excluido de Git.
 *
 * La primera entrada siempre debe ser la red prioritaria. Agregar después las
 * redes existentes del módulo, sin cambiar su orden actual.
 */
static const WifiCredential WIFI_NETWORKS[] = {
  {"RED_PRIORITARIA", "CONTRASENA_PRIORITARIA"},
  {"RED_SECUNDARIA", "CONTRASENA_SECUNDARIA"},
};

static constexpr size_t WIFI_NETWORK_COUNT =
    sizeof(WIFI_NETWORKS) / sizeof(WIFI_NETWORKS[0]);
