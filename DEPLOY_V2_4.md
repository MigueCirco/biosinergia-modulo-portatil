# Despliegue BioSinergia v2.4

Firmware final: `BioSinergia_Portatil_WiFi_Fix_v2_4_TIMER.ino`

Placa: **DOIT ESP32 DEVKIT V1**
Monitor serie: **115200 baudios**

## Estado previo verificado

- La configuración productiva del Timer está guardada en `/devices/biosinergia_001/config/timer`.
- `/devices/biosinergia_001/config/mode` debe permanecer en `manual` hasta terminar la carga y las comprobaciones iniciales.
- Firmware esperado en `latest`: `biosinergia-fructificacion-v2.4-timer`.
- PWA esperada: `BioSinergia Web v1.8.1`.

## Checklist para el laboratorio

- [ ] Conectar el ESP32 por USB.
- [ ] Abrir `BioSinergia_Portatil_WiFi_Fix_v2_4_TIMER.ino`.
- [ ] Seleccionar **DOIT ESP32 DEVKIT V1**.
- [ ] Seleccionar el puerto COM correspondiente.
- [ ] Compilar.
- [ ] Cargar el firmware.
- [ ] Abrir el Monitor Serie a **115200 baudios**.
- [ ] Confirmar el mensaje `Firmware v2.4`.
- [ ] Confirmar `WiFi conectado correctamente`.
- [ ] Confirmar respuestas HTTP correctas de Firebase.
- [ ] Confirmar el bloque `TIMER CONFIG` y que indique `Mode: cycle`.
- [ ] Confirmar en `/latest` que `firmware` sea `biosinergia-fructificacion-v2.4-timer`.
- [ ] Confirmar que `sensorAmbientTypeApplied` coincida con `config.sensorAmbientType`.
- [ ] Mantener inicialmente `config.mode = manual`.

## Prueba Timer corta

Desde **Configuración → Modo temporizador simple**, usar el botón **Usar valores de prueba** y guardar:

- Humidificador: activo, **0,25 min ON**, cada **1 min**.
- Ventilación: activa, **0,25 min ON**, cada **1,5 min**.
- Pausa entre equipos: **0,1 min**.
- Exclusión mutua: activada.

Luego:

- [ ] Aplicar `mode = timer`.
- [ ] Verificar varios ciclos completos.
- [ ] Confirmar que los relés 1 y 2 nunca estén encendidos simultáneamente.
- [ ] Confirmar que, si coinciden las solicitudes, ventilación tenga prioridad.
- [ ] Confirmar la pausa al cambiar de un equipo al otro.
- [ ] Confirmar eventos de inicio y fin en `/events`.
- [ ] Confirmar diagnóstico Timer en `/latest` y en la PWA.
- [ ] Cerrar la PWA y el navegador del teléfono.
- [ ] Confirmar que el ESP32 continúe ejecutando los ciclos autónomamente.

## Restaurar configuración productiva

Antes de dejar el módulo operando, guardar nuevamente:

- Timer: habilitado, `mode = cycle`.
- Humidificador: activo, **2 min ON**, cada **40 min**.
- Ventilación: activa, **1 min ON**, cada **30 min**.
- Pausa entre equipos: **0,5 min / 30 s**.
- Exclusión mutua: activada.
- Zona horaria: `America/Argentina/Tucuman`.

Finalmente elegir el modo operativo deseado. Si todavía se están haciendo verificaciones físicas, volver a `manual`.

## Criterio de detención segura

Si un relé no respeta su duración, ambos relés aparecen encendidos simultáneamente, o `/latest` no identifica el firmware v2.4, volver inmediatamente a `manual`, apagar ambos relés desde el control manual y revisar el Monitor Serie antes de continuar.
