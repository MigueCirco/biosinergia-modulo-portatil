# BioSinergia Microalgas · adaptación y puesta en marcha

Variante para **DOIT ESP32 DEVKIT V1 clásico**, dispositivo `microalgas_001`. El portátil de fructificación usa `biosinergia_001`. La PWA se sirve desde [GitHub Pages](https://miguecirco.github.io/biosinergia-modulo-portatil/microalgas.html) y Firebase Realtime Database intercambia los programas y las lecturas.

## 1. Preparar la unidad

| Componente | Conexión y uso |
| --- | --- |
| DHT11 existente | Datos en GPIO 4. Medición de temperatura ambiente y humedad relativa cada 3 s. Una lectura inválida se muestra con un guion. |
| Relés existentes | GPIO 26 y 27, activos en nivel bajo como en el portátil. Verificar la polaridad y usar los contactos adecuados a la carga. Al arrancar, ambos reciben la orden de apagado. |
| OPT101 | Salida analógica a GPIO 34 (ADC1) según el montaje probado a 3,3 V, con masa común. Confirmar la placa y su realimentación antes de alimentar. Activar **Leer OPT101 conectado** después del montaje. La lectura es relativa en mV. |
| DS3231 existente, opcional | SDA 21, SCL 22. Confirmar señales I²C a 3,3 V y compatibilidad de la pila con el módulo. El primer arranque requiere NTP para poner el RTC en UTC. En adelante el RTC con pila conserva la hora tras un corte. |
| Reserva para PWM | GPIO 25, señal lógica de 3,3 V, frecuencia inicial 1 kHz, resolución 10 bits, entrada de dimmer activa en alto. Verificar que el pin esté libre, que 1 kHz sea admitido y que el módulo permanezca apagado durante el reset. |

La fuente MayorLED indica 24 V CC, 12,5 A y 300 W. Para elegir la etapa externa, identificar la tira y el regulador y medir la corriente continua total a brillo máximo. Si la tira admite PWM en su alimentación, elegir un dimmer de 24 V con entrada externa a 3,3 V, bornes, corriente continua y disipación apropiados. Si el driver tiene una entrada DIM, adaptar la señal a su especificación. Montar la potencia fuera de la protoboard, con gabinete, cableado y protección por ramal. La copia de un relé sirve para accionar otra carga o la bobina de un contactor apropiado. Mantener los contactos de los dos relés independientes. Para una carga mayor, dimensionar la etapa de potencia específicamente.

## 2. Cargar el firmware

1. En el kit local, abrir **BioSinergia_Microalgas.ino** dentro de su carpeta completa. El archivo privado **secrets.h** incluye las redes del portátil y la clave que permite guardar programas. Conservar el kit en el equipo del laboratorio.
2. En Arduino IDE elegir **DOIT ESP32 DEVKIT V1**, núcleo **esp32 3.3.11** y puerto de la placa identificada. Dependencias usadas: **ArduinoJson 6.21.5**, **DHT sensor library 1.4.6**, **Adafruit Unified Sensor 1.1.15**, **RTClib 2.1.4** y **Adafruit BusIO 1.17.4**. Los controladores Wi-Fi, HTTPS, LEDC y Preferences vienen con el núcleo.
3. Probar primero con las cargas de potencia desconectadas. Pulsar **Verificar**, después **Subir** y abrir el monitor serie a **115200 baudios**. Observar la conexión Wi-Fi, la revisión del programa, T, HR, señal óptica y salidas.
4. Si la placa se cargó desde una copia pública del repositorio, preparar primero `secrets.h` a partir de `secrets.example.h`. Para esta instalación usar la clave privada original. Una placa con otra clave rechazará el programa existente.

## 3. Programar los relés

1. Abrir **Microalgas** en la PWA. El programa inicial tiene las dos salidas apagadas y PWM deshabilitado.
2. Para cada relé escoger **Apagado**, **Ciclo repetitivo**, **Horario de iluminación** o **Copiar el otro relé**. Cualquiera puede ser el principal y también se pueden programar dos ciclos distintos.
3. En **Ciclo repetitivo** ingresar por separado los minutos encendidos y los minutos apagados. Por ejemplo, 0,5 y 2 equivalen a 30 segundos ON y 120 segundos OFF. La resolución es de un segundo y el límite es de siete días por tramo.
4. Ingresar la clave privada del kit y guardar. La PWA distingue la revisión guardada de la confirmada en la última telemetría. Cada relé muestra por separado su última orden y la fase prevista, con cuenta regresiva estimada para la revisión confirmada. El cálculo usa la hora del navegador. Si falta una lectura reciente o la revisión difiere, la cuenta regresiva se oculta. Para confirmar el contacto y la carga, observar el equipo.
5. El ciclo queda anclado a la hora del guardado que cambió su modo o duración. Mantener en hora el teléfono o la computadora. Los cambios que afecten solo al otro canal conservan la fase del primero. Tras una desconexión larga la placa entra en la fase que corresponde al horario vigente.
6. Si ambos relés deben seguir el mismo ciclo, programar uno y elegir **Copiar el otro relé** en el segundo. Para intercambiarlos, modificar ambas funciones en el formulario y guardar una sola vez.

## 4. Probar el panel con relé, PWM y OPT101

1. **Probar con relé solamente.** Usar una tira de 24 V de tensión constante confirmada, con el circuito original aislado de ese tramo. El relé conmuta la habilitación o la alimentación con contactos o etapa dimensionados para esa carga. En la PWA programar un ciclo de encendido y apagado o el horario local. Mantener PWM deshabilitado. Si el dimmer ya está montado en serie, usar un circuito de prueba directo aparte para esta prueba.
2. **Preparar el sensor.** Conectar el OPT101 a GPIO 34 según su guía y activar **Leer OPT101 conectado**. Fijar sensor y luxómetro a la altura de un frasco, con orientación y distancia constantes. Medir primero el fondo con el relé apagado. Si el valor queda cerca del piso o se satura, corregir la posición y volver a tomar la serie.
3. **Conectar el dimmer previsto.** Verificar entrada PWM de 3,3 V activa en alto, funcionamiento a 1 kHz y estado apagado con la entrada flotante o en reset. Separar el control Arduino anterior del ramal de prueba. En la PWA habilitar PWM, seleccionar **Relé de corte del panel** y poner una ventana horaria que incluya la prueba. Usar el mismo horario para el relé o un ciclo con un tramo ON que cubra la prueba. El brillo solo se habilita cuando coinciden la ventana y la orden ON del relé. Al abrirlo, la placa pone antes el PWM en cero. Al cerrarlo espera 250 ms antes de aplicar brillo.
4. **Registrar los escalones.** Tomar 0 % con el relé apagado. Con rampas en cero, probar 25, 50, 75 y 100 %. Guardar y esperar la revisión confirmada y una lectura estabilizada en cada escalón. Agregar los lux medidos junto al frasco si se usa el luxómetro. En **Prueba de luz en banco**, tocar **Capturar lectura** y descargar el CSV antes de cerrar la PWA. El CSV incluye hora, revisión, relés, PWM y mV.
5. **Repetir el corte.** En el escalón activo, programar el relé en Apagado y verificar GPIO 25 a nivel bajo, desconexión de la carga y vuelta de la lectura al valor de fondo. Repetir con reinicio y pérdida de red. Verificar corriente y temperatura antes de pasar de una tira a todo el estante.

Para comprar en Tucumán, consultar a [Electrogeek](https://www.electrogeekshop.com/tienda/) por un módulo MOSFET de un canal para 24 V CC, señal PWM externa activa en alto de 3,3 V y funcionamiento a 1 kHz. Un [AOD4184 optoacoplado](https://tienda-alita.com/index.php/producto/modulo-mosfet-aod4184-con-optoacoplador/) es candidato de banco si el vendedor confirma esos datos para la placa exacta. Pedir corriente continua admisible del conjunto con su bornera y disipación. Para todo el estante, cotizar un módulo con ficha técnica dimensionado por corriente real, o una fuente dimerizable como la [Mean Well PWM-120-24](https://meanwellargentina.com.ar/products/pwm-120-24) si 5 A con margen alcanzan. Esta reemplaza la fuente de ese ramal y requiere interfaz DIM compatible. Si el driver actual del Arduino tiene una entrada de control identificable, cotejar si se puede reutilizar antes de comprar una etapa de potencia nueva.

## 5. Flujo de software y pruebas de aceptación

- **Firmware.** Reutiliza la conexión multirred del portátil, sus pines de DHT11 y relés y la lectura calibrada en mV de la prueba OPT101. Evalúa horario, ciclos y rampas en la placa. La comunicación HTTPS con Firebase se ejecuta en otra tarea. Guarda el último programa válido en memoria no volátil.
- **Firebase.** El firmware admite la configuración anterior y la nueva con relé de corte. La PWA pide telemetría del firmware nuevo antes de guardar esa asignación. El programa firmado vive en `devices/microalgas_001/config/program`. El dispositivo valida firma, formato, límites y revisión creciente antes de guardarlo. Un JSON inválido o anterior deja vigente su último programa válido. Las reglas preexistentes permiten escritura pública. La firma protege la aceptación de programas por la placa. La telemetría, la disponibilidad y el borrado de datos en la nube siguen sujetos a esas reglas.
- **PWA.** La página Microalgas lee y escribe únicamente en el nodo del piloto, usa control de concurrencia al guardar y muestra temperatura, humedad, mV, estados, fuente de hora y las últimas 15 muestras de historial. El ESP32 actualiza `latest` aproximadamente cada 5 s y guarda una muestra por minuto con conexión. Un corte de red produce un hueco de historial.
- **Prueba en banco.** Medir los tiempos ON/OFF en los indicadores de cada relé durante al menos tres ciclos. Probar el modo copia en ambos sentidos y un horario de luz con cruce de medianoche.
- **Corte de red.** Con hora válida y programa confirmado, desconectar Wi-Fi. Deben continuar los ciclos. Reiniciar sin Wi-Fi con el RTC ya sincronizado y comprobar la fase. Si falta hora válida tras un reinicio, las salidas esperan apagadas. Al recuperar red, comprobar la nueva lectura y la revisión aplicada.
- **Aceptación con potencia.** Conectar la carga apropiada después de validar contactos, apagado durante reset y horarios. Un relé mecánico se usa para ON/OFF. La intensidad se prueba únicamente con el dimmer compatible.
