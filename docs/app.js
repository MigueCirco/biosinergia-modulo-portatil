// ==============================
// Configuración rápida de Firebase
// ==============================
// Cambia esta URL si creas otra base de datos en Firebase.
const FIREBASE_BASE_URL = "https://biosinergia-modulo-portatil-default-rtdb.firebaseio.com";
// Cambia el ID si deseas controlar otro dispositivo.
const DEVICE_ID = "biosinergia_001";
// Si usas token, agrégalo aquí. Para pruebas abiertas puede quedar vacío.
const FIREBASE_AUTH = "";

const WEB_VERSION = "BioSinergia Web v1.8.1";
let deferredPrompt = null;

function isPwaInstalled() {
  return window.matchMedia("(display-mode: standalone)").matches
    || window.navigator.standalone === true;
}

function showPwaInstallSuccess(message = "Aplicación instalada") {
  const card = document.getElementById("pwaInstallCard");
  const button = document.getElementById("pwaInstallButton");
  const status = document.getElementById("pwaInstallStatus");
  const help = document.getElementById("pwaInstallHelp");
  if (!card || !button || !status || !help) return;
  button.hidden = true;
  button.disabled = false;
  help.hidden = true;
  status.textContent = message;
  card.dataset.installState = "installed";
}

function renderPwaInstallState(message = "") {
  const card = document.getElementById("pwaInstallCard");
  const button = document.getElementById("pwaInstallButton");
  const status = document.getElementById("pwaInstallStatus");
  const help = document.getElementById("pwaInstallHelp");
  if (!card || !button || !status || !help) return;

  if (isPwaInstalled()) {
    deferredPrompt = null;
    showPwaInstallSuccess(message || "Aplicación instalada");
    return;
  }

  const canInstall = deferredPrompt !== null;
  button.hidden = !canInstall;
  button.disabled = false;
  help.hidden = canInstall;
  status.textContent = message || (canInstall
    ? "BioSinergia está lista para instalarse en este dispositivo."
    : "Chrome puede ofrecer la instalación desde su menú cuando la aplicación cumpla los requisitos.");
  card.dataset.installState = canInstall ? "available" : "unavailable";
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
  renderPwaInstallState();
});

window.addEventListener("appinstalled", () => {
  deferredPrompt = null;
  showPwaInstallSuccess("BioSinergia instalada");
});

const PAGE = document.body?.dataset?.page || "home";
const noop = () => {};
const missingClassList = { add: noop, remove: noop, toggle: noop, contains: () => false };
function createMissingElement(id) {
  return {
    id,
    dataset: {},
    style: {},
    classList: missingClassList,
    textContent: "",
    innerHTML: "",
    className: "",
    value: "",
    checked: false,
    hidden: false,
    disabled: false,
    addEventListener: noop,
    removeEventListener: noop,
    appendChild: noop,
    replaceChildren: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    getContext: () => null
  };
}
function $(id) {
  return document.getElementById(id) || createMissingElement(id);
}
function hasElement(id) {
  return document.getElementById(id) !== null;
}
function on(el, eventName, handler) {
  if (el && typeof el.addEventListener === "function" && document.getElementById(el.id)) {
    el.addEventListener(eventName, handler);
  }
}
function runEvery(task, ms) {
  task();
  return setInterval(task, ms);
}

const latestPath = `/devices/${DEVICE_ID}/latest.json`;
const commandsPath = `/devices/${DEVICE_ID}/commands.json`;
const historyPath = `/devices/${DEVICE_ID}/history.json?orderBy=%22$key%22&limitToLast=10`;
const eventsPath = `/devices/${DEVICE_ID}/events.json?orderBy=%22$key%22&limitToLast=10`;
const calibrationPath = `/devices/${DEVICE_ID}/calibration.json`;
const configPath = `/devices/${DEVICE_ID}/config.json`;
const timerConfigPath = `/devices/${DEVICE_ID}/config/timer.json`;
const historyDownloadPath = `/devices/${DEVICE_ID}/history.json`;
const eventsDownloadPath = `/devices/${DEVICE_ID}/events.json`;
const refreshMs = 5000;
const historyRefreshMs = 15000;
const chartsRefreshMs = 60000;
const charts24hLimit = 1500;

const els = {
  connectionStatus: $("connectionStatus"),
  lastRefresh: $("lastRefresh"),
  lastReading: $("lastReading"),
  readingAge: $("readingAge"),
  homeModeChip: $("homeModeChip"),
  homeSensorTypeChip: $("homeSensorTypeChip"),
  homeCo2StatusChip: $("homeCo2StatusChip"),
  homeCalibrationChip: $("homeCalibrationChip"),
  homeLastValidChip: $("homeLastValidChip"),
  overallStatusCard: $("overallStatusCard"),
  overallStatusText: $("overallStatusText"),
  moduleModeMessage: $("moduleModeMessage"),
  homeHumidifierCard: $("homeHumidifierCard"),
  homeHumidifierState: $("homeHumidifierState"),
  homeVentilationCard: $("homeVentilationCard"),
  homeVentilationState: $("homeVentilationState"),
  temperatureMetricStatus: $("temperatureMetricStatus"),
  humidityMetricStatus: $("humidityMetricStatus"),
  co2MetricStatus: $("co2MetricStatus"),
  uptimeMetricStatus: $("uptimeMetricStatus"),
  whatHappeningList: $("whatHappeningList"),
  homeAlertList: $("homeAlertList"),
  temperatura: $("temperatura"),
  humedadAmbiente: $("humedadAmbiente"),
  humedadSuelo: $("humedadSuelo"),
  co2: $("co2"),
  temperatureQualityCard: $("temperatureQualityCard"),
  temperatureQualityState: $("temperatureQualityState"),
  temperatureQualityDetail: $("temperatureQualityDetail"),
  humidityQualityCard: $("humidityQualityCard"),
  humidityQualityState: $("humidityQualityState"),
  humidityQualityDetail: $("humidityQualityDetail"),
  co2QualityCard: $("co2QualityCard"),
  co2QualityState: $("co2QualityState"),
  co2QualityDetail: $("co2QualityDetail"),
  distanciaCm: $("distanciaCm"),
  uptime: $("uptime"),
  relay1State: $("relay1State"),
  relay2State: $("relay2State"),
  historyStatus: $("historyStatus"),
  historyList: $("historyList"),
  eventsStatus: $("eventsStatus"),
  eventsList: $("eventsList"),
  diagDeviceId: $("diagDeviceId"),
  diagLastUrl: $("diagLastUrl"),
  diagGetStatus: $("diagGetStatus"),
  diagPatchStatus: $("diagPatchStatus"),
  downloadStatus: $("downloadStatus"),
  downloadHistoryCsv: $("downloadHistoryCsv"),
  downloadEventsCsv: $("downloadEventsCsv"),
  downloadHistoryJson: $("downloadHistoryJson"),
  downloadEventsJson: $("downloadEventsJson"),
  downloadFullBackup: $("downloadFullBackup"),
  startNewCampaign: $("startNewCampaign"),
  campaignStatus: $("campaignStatus"),
  campaignHistoryCount: $("campaignHistoryCount"),
  campaignEventsCount: $("campaignEventsCount"),
  campaignFirstReading: $("campaignFirstReading"),
  campaignLastReading: $("campaignLastReading"),
  campaignResultList: $("campaignResultList"),
  calibrationStatus: $("calibrationStatus"),
  calibrationModeHint: $("calibrationModeHint"),
  enableCalibration: $("enableCalibration"),
  disableCalibration: $("disableCalibration"),
  temperaturaRaw: $("temperaturaRaw"),
  humedadRaw: $("humedadRaw"),
  co2Raw: $("co2Raw"),
  temperaturaCal: $("temperaturaCal"),
  humedadCal: $("humedadCal"),
  co2Cal: $("co2Cal"),
  temperatureOffsetCurrent: $("temperatureOffsetCurrent"),
  humidityOffsetCurrent: $("humidityOffsetCurrent"),
  co2OffsetCurrent: $("co2OffsetCurrent"),
  temperatureRef: $("temperatureRef"),
  humidityRef: $("humidityRef"),
  co2Ref: $("co2Ref"),
  calculateTemperature: $("calculateTemperature"),
  calculateHumidity: $("calculateHumidity"),
  calculateCo2: $("calculateCo2"),
  saveTemperature: $("saveTemperature"),
  saveHumidity: $("saveHumidity"),
  saveCo2: $("saveCo2"),
  resetTemperature: $("resetTemperature"),
  resetHumidity: $("resetHumidity"),
  resetCo2: $("resetCo2"),
  temperaturePreview: $("temperaturePreview"),
  humidityPreview: $("humidityPreview"),
  co2Preview: $("co2Preview"),
  humidityCalibrationWarning: $("humidityCalibrationWarning"),
  co2CalibrationWarning: $("co2CalibrationWarning"),
  co2LatestStatus: $("co2LatestStatus"),
  co2ResetLatestStatus: $("co2ResetLatestStatus"),
  co2ResetLastAt: $("co2ResetLastAt"),
  co2ResetRequestStatus: $("co2ResetRequestStatus"),
  requestCo2Reset: $("requestCo2Reset"),
  sensorAmbientCalibrationWarning: $("sensorAmbientCalibrationWarning"),
  calibrationSensorType: $("calibrationSensorType"),
  calibrationSensorStatus: $("calibrationSensorStatus"),
  temperatureCalibrationError: $("temperatureCalibrationError"),
  humidityCalibrationError: $("humidityCalibrationError"),
  co2CalibrationError: $("co2CalibrationError"),
  modeStatus: $("modeStatus"),
  currentMode: $("currentMode"),
  sensorAmbientTypeSelect: $("sensorAmbientTypeSelect"),
  sensorAmbientApplied: $("sensorAmbientApplied"),
  sensorAmbientStatus: $("sensorAmbientStatus"),
  sensorAmbientConfigStatus: $("sensorAmbientConfigStatus"),
  saveSensorAmbientType: $("saveSensorAmbientType"),
  modeSelect: $("modeSelect"),
  applyMode: $("applyMode"),
  manualControlHint: $("manualControlHint"),
  autoDecisionStatus: $("autoDecisionStatus"),
  activeSetSummary: $("activeSetSummary"),
  setpointsStatus: $("setpointsStatus"),
  autoSummaryChips: $("autoSummaryChips"),
  autoBehaviorSummary: $("autoBehaviorSummary"),
  autoValidationPanel: $("autoValidationPanel"),
  autoValidationList: $("autoValidationList"),
  saveSetpoints: $("saveSetpoints"),
  useRecommendedSetpoints: $("useRecommendedSetpoints"),
  restoreLoadedSetpoints: $("restoreLoadedSetpoints"),
  co2Min: $("co2Min"),
  co2Max: $("co2Max"),
  humMin: $("humMin"),
  humMax: $("humMax"),
  tempMin: $("tempMin"),
  tempMax: $("tempMax"),
  tempCritical: $("tempCritical"),
  minHumidifierOnSec: $("minHumidifierOnSec"),
  minHumidifierOffSec: $("minHumidifierOffSec"),
  minVentilationOnSec: $("minVentilationOnSec"),
  minVentilationOffSec: $("minVentilationOffSec"),
  delayAfterVentilationSec: $("delayAfterVentilationSec"),
  mutualExclusion: $("mutualExclusion"),
  crop: $("crop"),
  chartRangeSelect: $("chartRangeSelect"),
  chartTickSelect: $("chartTickSelect"),
  chartResolutionSelect: $("chartResolutionSelect"),
  excludeInvalidCo2: $("excludeInvalidCo2"),
  excludeSuspectData: $("excludeSuspectData"),
  showRawData: $("showRawData"),
  refreshCharts: $("refreshCharts"),
  chartsStatus: $("chartsStatus"),
  chartsSummary: $("chartsSummary"),
  chartsInterpretation: $("chartsInterpretation"),
  quickReadList: $("quickReadList"),
  timerAnalysis: $("timerAnalysis"),
  co2FilterNotice: $("co2FilterNotice"),
  technicalChartDetails: $("technicalChartDetails"),
  tempReference: $("tempReference"),
  humReference: $("humReference"),
  co2Reference: $("co2Reference"),
  tempChart: $("tempChart"),
  humChart: $("humChart"),
  co2Chart: $("co2Chart"),
  humidifierChart: $("humidifierChart"),
  ventilationChart: $("ventilationChart"),
  timerConfigSection: $("timerConfigSection"),
  timerStatus: $("timerStatus"),
  timerRuntimeStatus: $("timerRuntimeStatus"),
  homeTimerPanel: $("homeTimerPanel"),
  timerEnabled: $("timerEnabled"),
  timerMode: $("timerMode"),
  timerTimezone: $("timerTimezone"),
  timerMutualExclusion: $("timerMutualExclusion"),
  timerDelayBetweenActuatorsSec: $("timerDelayBetweenActuatorsSec"),
  timerMutualNote: $("timerMutualNote"),
  timerCompactSummary: $("timerCompactSummary"),
  timerHumidifierSummary: $("timerHumidifierSummary"),
  timerVentilationSummary: $("timerVentilationSummary"),
  timerDelaySummary: $("timerDelaySummary"),
  timerHumidifierEnabled: $("timerHumidifierEnabled"),
  timerHumidifierDefaultOnSec: $("timerHumidifierDefaultOnSec"),
  timerHumidifierDefaultOffMin: $("timerHumidifierDefaultOffMin"),
  timerHumidifierDayStart: $("timerHumidifierDayStart"),
  timerHumidifierDayEnd: $("timerHumidifierDayEnd"),
  timerHumidifierDayOnSec: $("timerHumidifierDayOnSec"),
  timerHumidifierDayOffMin: $("timerHumidifierDayOffMin"),
  timerHumidifierNightOnSec: $("timerHumidifierNightOnSec"),
  timerHumidifierNightOffMin: $("timerHumidifierNightOffMin"),
  timerVentilationEnabled: $("timerVentilationEnabled"),
  timerVentilationDefaultOnSec: $("timerVentilationDefaultOnSec"),
  timerVentilationDefaultOffMin: $("timerVentilationDefaultOffMin"),
  timerHumidifierCycleIndicator: $("timerHumidifierCycleIndicator"),
  timerVentilationCycleIndicator: $("timerVentilationCycleIndicator"),
  timerVentilationDayStart: $("timerVentilationDayStart"),
  timerVentilationDayEnd: $("timerVentilationDayEnd"),
  timerVentilationDayOnSec: $("timerVentilationDayOnSec"),
  timerVentilationDayOffMin: $("timerVentilationDayOffMin"),
  timerVentilationNightOnSec: $("timerVentilationNightOnSec"),
  timerVentilationNightOffMin: $("timerVentilationNightOffMin"),
  useTimerTestValues: $("useTimerTestValues"),
  useTimerRecommendedValues: $("useTimerRecommendedValues"),
  saveTimerConfig: $("saveTimerConfig"),
  analysisFiltersToggle: $("analysisFiltersToggle"),
  analysisFiltersBody: $("analysisFiltersBody"),
  analysisFiltersSummary: $("analysisFiltersSummary"),
  hideAnalysisFilters: $("hideAnalysisFilters"),
  humidifierPeriodStats: $("humidifierPeriodStats"),
  ventilationPeriodStats: $("ventilationPeriodStats")
};

const diag = {
  lastReadingTimestamp: null,
  lastUrl: "--",
  lastGetStatus: "--",
  lastPatchStatus: "--",
  chartsLastLoad: "--",
  chartsCount: "--",
  chartsState: "--",
  calibrationPatchStatus: "--",
  calibrationSensor: "--",
  calibrationUpdatedAt: "--",
  timerConfigured: "--",
  timerUpdatedAt: "--",
  timerPatchStatus: "--"
};

const state = {
  latest: null,
  calibration: null,
  pendingCalibrationBySensor: {},
  co2ResetWaiting: false,
  config: null,
  latestReceivedAtMs: null,
  latestFetchFailed: false,
  lastLoadedSetpoints: null,
  recentHistory: [],
  campaignStats: { historyCount: 0, eventsCount: 0, firstReading: null, lastReading: null }
};

function buildUrl(path) {
  const authQuery = FIREBASE_AUTH ? `?auth=${encodeURIComponent(FIREBASE_AUTH)}` : "";
  return `${FIREBASE_BASE_URL}${path}${authQuery}`;
}

function formatValue(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "--";
  return `${value}`;
}

function normalizeSensorAmbientType(value) {
  return String(value || "").toUpperCase() === "DHT22" ? "DHT22" : "DHT11";
}

function getSensorAmbientStatus(latest = {}) {
  const status = String(latest.sensorAmbientStatus || "").toLowerCase();
  if (["ok", "invalid", "timeout", "disconnected", "saturated"].includes(status)) return status;
  if (isHumiditySaturated(latest)) return "saturated";
  return latest.humedadAmbiente === null || latest.humedadAmbiente === undefined ? "disconnected" : "ok";
}

function statusMeta(status) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "ok") return { text: "OK", chip: "chip-ok" };
  if (normalized === "recovering") return { text: "Recuperando", chip: "chip-warning" };
  if (normalized === "invalid_zero") return { text: "Inválido: cero", chip: "chip-error" };
  if (normalized === "stuck_or_saturated") return { text: "Clavado/saturado", chip: "chip-error" };
  if (normalized === "invalid") return { text: "Inválido", chip: "chip-error" };
  if (normalized === "saturated") return { text: "Saturado", chip: "chip-error" };
  if (normalized === "timeout") return { text: "Timeout", chip: "chip-warning" };
  if (normalized === "disconnected") return { text: "Desconectado", chip: "chip-muted" };
  return { text: "No disponible", chip: "chip-muted" };
}

function co2ResetStatusMeta(status) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "done") return { text: "Completado", chip: "chip-ok" };
  if (normalized === "requested") return { text: "Solicitado", chip: "chip-warning" };
  if (normalized === "recovering") return { text: "Recuperando", chip: "chip-warning" };
  if (normalized === "auto_recovering") return { text: "Auto-recuperando", chip: "chip-warning" };
  if (normalized === "error") return { text: "Error", chip: "chip-error" };
  return { text: status ? String(status) : "Sin reinicio", chip: "chip-muted" };
}

function setChip(el, text, chipClass = "chip-muted") {
  if (!el) return;
  el.textContent = text;
  el.className = `status-chip ${chipClass}`;
}


function toNumberOrNull(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseMinutesInput(value) {
  const normalized = String(value ?? "").trim().replace(",", ".");
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function minutesToSeconds(minutes) {
  return Math.round(minutes * 60);
}

function secondsToMinutes(seconds) {
  const parsed = toNumberOrNull(seconds);
  if (parsed === null) return null;
  return Number((parsed / 60).toFixed(4));
}

function formatMinutesValue(minutes) {
  const parsed = toNumberOrNull(minutes);
  if (parsed === null) return "";
  return Number(parsed.toFixed(4)).toLocaleString("es-AR", { maximumFractionDigits: 4 });
}

function formatDurationFromMinutes(minutes) {
  const parsed = toNumberOrNull(minutes);
  if (parsed === null) return "--";
  const totalSeconds = minutesToSeconds(parsed);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const parts = [];
  if (mins > 0) parts.push(`${mins} ${mins === 1 ? "minuto" : "minutos"}`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs} ${secs === 1 ? "segundo" : "segundos"}`);
  return parts.join(" ");
}

function updateCalibrationView() {
  const latest = state.latest || {};
  const calibration = state.calibration || {};
  const hasCalibration = calibration && typeof calibration === "object";

  const temperatureRaw = latest.temperaturaRaw ?? latest.temperatura;
  const humidityRaw = latest.humedadAmbienteRaw ?? latest.humedadAmbiente;
  const co2Raw = latest.co2Raw ?? latest.co2;

  els.temperaturaRaw.textContent = formatValue(temperatureRaw);
  els.humedadRaw.textContent = formatValue(humidityRaw);
  els.co2Raw.textContent = formatValue(co2Raw);
  els.temperaturaCal.textContent = formatValue(latest.temperatura);
  els.humedadCal.textContent = formatValue(latest.humedadAmbiente);
  els.co2Cal.textContent = formatValue(latest.co2);
  renderCo2RecoveryStatus(latest);

  els.temperatureOffsetCurrent.textContent = formatValue(calibration.temperatureOffset ?? 0);
  els.humidityOffsetCurrent.textContent = formatValue(calibration.humidityOffset ?? 0);
  els.co2OffsetCurrent.textContent = formatValue(calibration.co2Offset ?? 0);

  const humidityOffset = toNumberOrNull(calibration.humidityOffset) ?? 0;
  const co2Offset = toNumberOrNull(calibration.co2Offset) ?? 0;
  const ambientStatus = getSensorAmbientStatus(latest);
  const ambientMeta = statusMeta(ambientStatus);
  const ambientType = normalizeSensorAmbientType(latest.sensorAmbientTypeApplied ?? (state.config || {}).sensorAmbientType);
  els.calibrationSensorType.textContent = ambientType;
  setChip(els.calibrationSensorStatus, ambientMeta.text, ambientMeta.chip);
  setCalibrationWarning(els.humidityCalibrationWarning, Math.abs(humidityOffset) > 10 ? "Offset de humedad alto. Recomendado resetear si se cambió el sensor." : "");
  setCalibrationWarning(els.co2CalibrationWarning, Math.abs(co2Offset) > 500 ? "Offset CO2 alto. Verificar con instrumento patrón." : "");
  setCalibrationWarning(els.sensorAmbientCalibrationWarning, ["invalid", "timeout", "disconnected", "saturated"].includes(ambientStatus) ? "Aviso: el sensor ambiente no está en estado OK. No calibres temperatura/humedad hasta estabilizar o secar el sensor." : "");
  updateDataQualityView();

  if (!hasCalibration) {
    els.calibrationStatus.textContent = "Calibración no configurada";
  } else {
    const enabledText = calibration.enabled === false ? "desactivada" : "activa";
    els.calibrationStatus.textContent = `Calibración ${enabledText} · método: ${calibration.method ?? "--"}`;
  }
  const mode = (state.latest || {}).mode ?? (state.config || {}).mode;
  els.calibrationModeHint.textContent = mode === "manual" ? "" : "Para calibrar, se recomienda dejar el sistema en modo manual y esperar estabilización de las lecturas.";
}


function setCalibrationWarning(el, message) {
  if (!el) return;
  el.textContent = message || "";
  el.hidden = !message;
}

function isHumiditySaturated(record) {
  const humidity = toNumberOrNull(record?.humedadAmbiente);
  const humidityRaw = toNumberOrNull(record?.humedadAmbienteRaw ?? record?.humedadRaw ?? record?.humidityRaw);
  return (humidity !== null && humidity >= 98) || (humidityRaw !== null && humidityRaw >= 98);
}

function isCo2Invalid(value) {
  const co2 = toNumberOrNull(value);
  return co2 === null || co2 === 0 || co2 < 300 || co2 > 10000;
}

function hasFrozenValue(records, getter, minSamples = 5, tolerance = 0.05) {
  const values = records.map(getter).filter((value) => value !== null);
  if (values.length < minSamples) return false;
  const sample = values.slice(0, minSamples);
  return Math.max(...sample) - Math.min(...sample) <= tolerance;
}

function getPreviousNumeric(records, getter) {
  const values = records.map(getter).filter((value) => value !== null);
  return values.length >= 2 ? values[1] : null;
}

function buildQuality(status, level, detail) {
  return { status, level, detail };
}

function assessTemperatureQuality(latest, records) {
  const temp = toNumberOrNull(latest?.temperatura);
  if (temp === null) return buildQuality("Sin lectura", "missing", "Temperatura no numérica o ausente en latest.");
  const previous = getPreviousNumeric(records, (record) => toNumberOrNull(record.temperatura));
  if (previous !== null && Math.abs(temp - previous) >= 5) {
    return buildQuality("Lectura sospechosa", "suspect", `Salto extremo de ${Math.abs(temp - previous).toFixed(1)} °C entre mediciones.`);
  }
  return buildQuality("Lectura estable", "stable", "Temperatura numérica y sin saltos extremos recientes.");
}

function assessHumidityQuality(latest, records, calibration) {
  const humidity = toNumberOrNull(latest?.humedadAmbiente);
  const humidityRaw = toNumberOrNull(latest?.humedadAmbienteRaw ?? latest?.humedadRaw ?? latest?.humidityRaw);
  const humidityOffset = toNumberOrNull(calibration?.humidityOffset) ?? 0;
  if (humidity === null && humidityRaw === null) return buildQuality("Sin lectura", "missing", "No hay humedad calibrada ni raw disponible.");
  if (isHumiditySaturated(latest)) return buildQuality("Posible saturación", "invalid", "Humedad raw o calibrada ≥ 98%; compatible con sensor mojado/saturado.");
  const frozen = hasFrozenValue(records, (record) => toNumberOrNull(record.humedadAmbiente), 5, 0.05);
  if (frozen) return buildQuality("Lectura congelada", "suspect", "La humedad permanece fija durante varias mediciones recientes.");
  if (Math.abs(humidityOffset) > 10) return buildQuality("Requiere calibración", "calibration", "Offset de humedad alto; si se cambió el sensor, conviene resetear y recalibrar.");
  if (humidityOffset !== 0) return buildQuality("Lectura estable", "stable", "Si se cambió de DHT22 a DHT11, revisar o resetear el offset antes de comparar históricos.");
  return buildQuality("Lectura estable", "stable", "Humedad dentro de criterios visuales de confianza.");
}

function assessCo2Quality(latest, records, calibration) {
  const co2 = toNumberOrNull(latest?.co2);
  const co2Raw = toNumberOrNull(latest?.co2Raw);
  const co2Offset = toNumberOrNull(calibration?.co2Offset) ?? 0;
  const co2Status = String(latest?.co2Status || "").toLowerCase();
  if (co2Status === "recovering") return buildQuality("Recuperando", "suspect", "El ESP32 está reiniciando la comunicación UART2 del sensor CO2.");
  if (co2Status === "invalid_zero") return buildQuality("Inválido: cero", "invalid", "El ESP32 detectó CO2 en 0 ppm y marcó la lectura como inválida.");
  if (co2Status === "stuck_or_saturated") return buildQuality("Clavado/saturado", "invalid", "El ESP32 detectó varias lecturas consecutivas en 5000 ppm.");
  if (isCo2Invalid(co2)) return buildQuality("Lectura inválida", "invalid", "CO2 es 0, nulo, menor a 300 ppm o mayor a 10000 ppm.");
  const previous = getPreviousNumeric(records, (record) => toNumberOrNull(record.co2));
  if (previous !== null) {
    const jump = Math.abs(co2 - previous);
    if (jump >= 1000 || jump >= Math.max(500, previous * 0.5)) {
      return buildQuality("Posible falso contacto", "suspect", `Revisar conexión: salto brusco de ${jump.toFixed(0)} ppm entre mediciones.`);
    }
  }
  if ((co2Raw !== null && Math.abs(co2 - co2Raw) > 500) || Math.abs(co2Offset) > 500) {
    return buildQuality("Requiere calibración", "calibration", "Offset alto: verificar con instrumento patrón.");
  }
  return buildQuality("Lectura estable", "stable", "CO2 dentro de rango esperado y sin saltos bruscos recientes.");
}

function renderQualityCard(cardEl, stateEl, detailEl, quality) {
  if (!cardEl || !stateEl || !detailEl) return;
  cardEl.classList.remove("quality-stable", "quality-missing", "quality-suspect", "quality-invalid", "quality-calibration");
  cardEl.classList.add(`quality-${quality.level}`);
  stateEl.textContent = quality.status;
  detailEl.textContent = quality.detail;
}


// Construye textos y estados visuales simples para la página de Inicio sin modificar datos ni comandos.
function modeLabel(mode) {
  const normalized = getTimerMode(mode);
  if (normalized === "manual") return "Manual";
  if (normalized === "timer") return "Timer";
  return "Automático";
}

function modeMessage(mode) {
  return `El módulo está respondiendo al modo ${modeLabel(mode)}`;
}

function relayLabel(value) {
  if (value === true) return "ON";
  if (value === false) return "OFF";
  return "--";
}

function updateHeroActuator(cardEl, stateEl, value) {
  const label = relayLabel(value);
  stateEl.textContent = label;
  cardEl.classList.remove("is-on", "is-off", "is-unknown");
  cardEl.classList.add(value === true ? "is-on" : value === false ? "is-off" : "is-unknown");
}

function metricStatusFromQuality(metric, quality, latest, config) {
  const level = quality?.level || "missing";
  if (level === "missing") return { label: "Sin lectura", kind: "muted" };
  if (level === "invalid") return { label: quality.status === "Posible saturación" ? "Posible saturación" : "Valor sospechoso", kind: "error" };
  if (level === "suspect" || level === "calibration") return { label: "Valor sospechoso", kind: "warning" };
  const valueMap = {
    temperatura: toNumberOrNull(latest?.temperatura),
    humedad: toNumberOrNull(latest?.humedadAmbiente),
    co2: toNumberOrNull(latest?.co2)
  };
  const value = valueMap[metric];
  if (value === null) return { label: "Sin lectura", kind: "muted" };
  if (metric === "temperatura") {
    const min = toNumberOrNull(config?.tempMin) ?? 12;
    const max = toNumberOrNull(config?.tempCritical) ?? toNumberOrNull(config?.tempMax) ?? 30;
    if (value < min) return { label: "Baja", kind: "warning" };
    if (value > max) return { label: "Alta", kind: "warning" };
  }
  if (metric === "humedad") {
    const min = toNumberOrNull(config?.humMin) ?? 80;
    const max = toNumberOrNull(config?.humMax) ?? 95;
    if (value < min) return { label: "Baja", kind: "warning" };
    if (value > max) return { label: "Alta", kind: "warning" };
  }
  if (metric === "co2") {
    const min = toNumberOrNull(config?.co2Min) ?? 400;
    const max = toNumberOrNull(config?.co2Max) ?? 1200;
    if (value < min) return { label: "Baja", kind: "warning" };
    if (value > max) return { label: "Alta", kind: "warning" };
  }
  return { label: "Dentro de rango", kind: "ok" };
}

function setMetricStatus(el, status) {
  el.textContent = status.label;
  el.className = `metric-state-label state-${status.kind}`;
}

function makeStatusItem(text, className, icon) {
  const article = document.createElement("article");
  article.className = className;
  const span = document.createElement("span");
  span.setAttribute("aria-hidden", "true");
  span.textContent = icon;
  const p = document.createElement("p");
  p.textContent = text;
  article.append(span, p);
  return article;
}

function makeAlertCard(title, detail, tone, icon) {
  const article = document.createElement("article");
  article.className = `home-alert-card ${tone}`;
  const span = document.createElement("span");
  span.setAttribute("aria-hidden", "true");
  span.textContent = icon;
  const body = document.createElement("div");
  const strong = document.createElement("strong");
  strong.textContent = title;
  const p = document.createElement("p");
  p.textContent = detail;
  body.append(strong, p);
  article.append(span, body);
  return article;
}

function getHomeInterpretation(latest = {}, config = {}, qualities = {}) {
  const mode = getTimerMode(latest.mode ?? config.mode);
  const statuses = {
    temperatura: metricStatusFromQuality("temperatura", qualities.temperature, latest, config),
    humedad: metricStatusFromQuality("humedad", qualities.humidity, latest, config),
    co2: metricStatusFromQuality("co2", qualities.co2, latest, config)
  };
  const problemCount = Object.values(qualities).filter((quality) => ["invalid", "missing"].includes(quality?.level)).length;
  const warningCount = Object.values(statuses).filter((status) => status.kind === "warning").length + Object.values(qualities).filter((quality) => ["suspect", "calibration"].includes(quality?.level)).length;
  const overall = problemCount > 0 ? { label: "Revisar sensor", tone: "error" } : warningCount > 0 ? { label: "Atención", tone: "warning" } : { label: "Operando normal", tone: "ok" };
  const insights = [
    `El sistema está funcionando en modo ${modeLabel(mode)}`,
    `El humidificador está ${relayLabel(latest.relay1) === "ON" ? "encendido" : relayLabel(latest.relay1) === "OFF" ? "apagado" : "sin estado confirmado"}`,
    `La ventilación está ${relayLabel(latest.relay2) === "ON" ? "encendida" : relayLabel(latest.relay2) === "OFF" ? "apagada" : "sin estado confirmado"}`
  ];
  if (statuses.humedad.label === "Alta") insights.unshift("La humedad está alta en este momento");
  if (statuses.humedad.label === "Baja") insights.unshift("La humedad está baja en este momento");
  if (statuses.temperatura.label === "Alta") insights.unshift("La temperatura está alta en este momento");
  if (statuses.temperatura.label === "Baja") insights.unshift("La temperatura está baja en este momento");
  if (statuses.co2.label === "Alta") insights.unshift("El CO2 está alto en este momento");
  if (qualities.co2?.level && qualities.co2.level !== "stable") insights.push("El sensor de CO2 requiere revisión");

  const alerts = [];
  alerts.push(statuses.temperatura.kind === "ok" ? { title: "Temperatura estable", detail: "La lectura principal de temperatura está dentro del rango esperado.", tone: "ok", icon: "✅" } : { title: `Temperatura ${statuses.temperatura.label.toLowerCase()}`, detail: qualities.temperature?.detail || "Revisar la lectura de temperatura.", tone: statuses.temperatura.kind === "error" ? "error" : "warning", icon: statuses.temperatura.kind === "error" ? "🚨" : "⚠️" });
  alerts.push(statuses.humedad.kind === "ok" ? { title: "Humedad estable", detail: "La humedad ambiente está dentro del rango esperado.", tone: "ok", icon: "✅" } : { title: statuses.humedad.label === "Alta" ? "Humedad muy alta" : `Humedad ${statuses.humedad.label.toLowerCase()}`, detail: qualities.humidity?.detail || "Revisar la lectura de humedad ambiente.", tone: statuses.humedad.kind === "error" ? "error" : "warning", icon: statuses.humedad.kind === "error" ? "🚨" : "⚠️" });
  alerts.push(statuses.co2.kind === "ok" ? { title: "CO2 estable", detail: "La lectura de CO2 está dentro del rango esperado.", tone: "ok", icon: "✅" } : { title: "Revisar sensor de CO2", detail: qualities.co2?.detail || "La lectura de CO2 necesita atención.", tone: statuses.co2.kind === "error" ? "error" : "warning", icon: statuses.co2.kind === "error" ? "🚨" : "⚠️" });
  alerts.push(overall.tone === "ok" ? { title: "Sistema operando correctamente", detail: modeMessage(mode), tone: "ok", icon: "🌱" } : { title: "Atención del módulo", detail: "Hay al menos una lectura o sensor que conviene revisar.", tone: overall.tone, icon: overall.tone === "error" ? "🔴" : "🟡" });
  if (mode === "timer") alerts.push({ title: "Modo Timer activo", detail: "Los ciclos dependen de la configuración de timer guardada.", tone: "info", icon: "⏱️" });

  return { mode, statuses, overall, insights, alerts };
}

function renderHomeOverview() {
  const latest = state.latest || {};
  const config = state.config || {};
  const records = state.recentHistory.length ? state.recentHistory : [latest];
  const calibration = state.calibration || {};
  const qualities = {
    temperature: assessTemperatureQuality(latest, records),
    humidity: assessHumidityQuality(latest, records, calibration),
    co2: assessCo2Quality(latest, records, calibration)
  };
  const view = getHomeInterpretation(latest, config, qualities);

  els.moduleModeMessage.textContent = modeMessage(view.mode);
  els.overallStatusText.textContent = view.overall.label;
  els.overallStatusCard.className = `overall-status tone-${view.overall.tone}`;
  setChip(els.homeModeChip, modeLabel(view.mode), view.mode === "manual" ? "chip-warning" : "chip-ok");
  updateHeroActuator(els.homeHumidifierCard, els.homeHumidifierState, latest.relay1);
  updateHeroActuator(els.homeVentilationCard, els.homeVentilationState, latest.relay2);

  setMetricStatus(els.temperatureMetricStatus, view.statuses.temperatura);
  setMetricStatus(els.humidityMetricStatus, view.statuses.humedad);
  setMetricStatus(els.co2MetricStatus, view.statuses.co2);
  setMetricStatus(els.uptimeMetricStatus, latest.uptimeMs === null || latest.uptimeMs === undefined ? { label: "Sin lectura", kind: "muted" } : { label: "Activo", kind: "ok" });

  els.whatHappeningList.replaceChildren(...view.insights.slice(0, 6).map((text) => makeStatusItem(text, "insight-card info", "ℹ️")));
  els.homeAlertList.replaceChildren(...view.alerts.map((alert) => makeAlertCard(alert.title, alert.detail, alert.tone, alert.icon)));
}

function updateDataQualityView() {
  const latest = state.latest || {};
  const records = state.recentHistory.length ? state.recentHistory : [latest];
  const calibration = state.calibration || {};
  renderQualityCard(els.temperatureQualityCard, els.temperatureQualityState, els.temperatureQualityDetail, assessTemperatureQuality(latest, records));
  renderQualityCard(els.humidityQualityCard, els.humidityQualityState, els.humidityQualityDetail, assessHumidityQuality(latest, records, calibration));
  renderQualityCard(els.co2QualityCard, els.co2QualityState, els.co2QualityDetail, assessCo2Quality(latest, records, calibration));
  renderHomeOverview();
}

function jsonToCsv(list) {
  if (!list.length) return "";
  const keys = Array.from(list.reduce((acc, item) => {
    Object.keys(item || {}).forEach((k) => acc.add(k));
    return acc;
  }, new Set()));
  const escape = (value) => {
    const s = value === null || value === undefined ? "" : String(value);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = [keys.join(",")];
  list.forEach((item) => rows.push(keys.map((k) => escape(item[k])).join(",")));
  return rows.join("\n");
}

function downloadContent(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function fetchCollection(path) {
  const response = await fetch(buildUrl(path), { cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json();
}

function formatDistance(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "Sin lectura";
  return `${value} cm`;
}

function formatUptime(ms) {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return "--";
  const total = Math.floor(ms / 1000);
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function normalizeTimestamp(value) {
  if (!value) return null;
  const parsedDate = typeof value === "string" && Number.isNaN(Number(value)) ? Date.parse(value) : null;
  if (Number.isFinite(parsedDate)) return parsedDate;
  if (Number.isNaN(Number(value))) return null;
  const n = Number(value);
  return n < 1000000000000 ? n * 1000 : n;
}

function formatTimestamp(value) {
  const normalized = normalizeTimestamp(value);
  if (!normalized) return "--";
  return new Intl.DateTimeFormat("es-AR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date(normalized));
}

function secondsSinceTimestamp(value) {
  const normalized = normalizeTimestamp(value);
  if (!normalized) return null;
  return Math.max(0, Math.floor((Date.now() - normalized) / 1000));
}

function boolBadge(value) {
  if (value === true) return '<span class="badge badge-on">ON</span>';
  if (value === false) return '<span class="badge badge-off">OFF</span>';
  return "--";
}

function setStatus(text, cssClass) {
  els.connectionStatus.textContent = text;
  els.connectionStatus.className = `status-pill ${cssClass}`;
}

function updateRefreshTime() {
  els.lastRefresh.textContent = formatTimestamp(Date.now());
}

function getStateClass(metric, value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "state-unavailable";
  if (metric === "temperatura") {
    if (value > 34 || value < 8) return "state-critical";
    if (value > 30 || value < 12) return "state-warn";
    return "state-good";
  }
  if (metric === "humedadAmbiente" || metric === "humedadSuelo") {
    if (value < 20 || value > 90) return "state-critical";
    if (value < 30 || value > 80) return "state-warn";
    return "state-good";
  }
  if (metric === "co2") {
    if (value > 1500) return "state-critical";
    if (value > 900) return "state-warn";
    return "state-good";
  }
  if (metric === "distanciaCm") {
    if (value <= 5 || value >= 60) return "state-critical";
    if (value <= 10 || value >= 45) return "state-warn";
    return "state-good";
  }
  return "state-good";
}

function paintMetricState(el, metric, value) {
  el.classList.remove("state-good", "state-warn", "state-critical", "state-unavailable");
  const stateClass = getStateClass(metric, Number(value));
  if (stateClass) el.classList.add(stateClass);
}

function updateReadingAge() {
  if (!diag.lastReadingTimestamp) {
    els.readingAge.textContent = "Hace -- segundos";
    return;
  }
  const seconds = secondsSinceTimestamp(diag.lastReadingTimestamp);
  if (seconds === null) {
    els.readingAge.textContent = "Hace -- segundos";
    return;
  }
  els.readingAge.textContent = `Hace ${seconds} segundos`;
}

function updateDiagnostics() {
  els.diagDeviceId.textContent = DEVICE_ID;
  els.diagLastUrl.textContent = diag.lastUrl;
  els.diagGetStatus.textContent = diag.lastGetStatus;
  els.diagPatchStatus.textContent = diag.lastPatchStatus;
  const chartsLoadEl = $("diagChartsLastLoad");
  const calibrationPatchEl = $("diagCalibrationPatch");
  const calibrationSensorEl = $("diagCalibrationSensor");
  const calibrationAtEl = $("diagCalibrationAt");
  const chartsCountEl = $("diagChartsCount");
  const chartsStateEl = $("diagChartsState");
  const timerConfiguredEl = $("diagTimerConfigured");
  const timerUpdatedAtEl = $("diagTimerUpdatedAt");
  const timerPatchEl = $("diagTimerPatch");
  if (chartsLoadEl) chartsLoadEl.textContent = diag.chartsLastLoad;
  if (chartsCountEl) chartsCountEl.textContent = diag.chartsCount;
  if (chartsStateEl) chartsStateEl.textContent = diag.chartsState;
  if (calibrationPatchEl) calibrationPatchEl.textContent = diag.calibrationPatchStatus;
  if (calibrationSensorEl) calibrationSensorEl.textContent = diag.calibrationSensor;
  if (calibrationAtEl) calibrationAtEl.textContent = diag.calibrationUpdatedAt;
  if (timerConfiguredEl) timerConfiguredEl.textContent = diag.timerConfigured;
  if (timerUpdatedAtEl) timerUpdatedAtEl.textContent = diag.timerUpdatedAt;
  if (timerPatchEl) timerPatchEl.textContent = diag.timerPatchStatus;
}

function renderCo2RecoveryStatus(latest = {}) {
  const statusMetaInfo = statusMeta(latest.co2Status);
  const resetMeta = co2ResetStatusMeta(latest.co2ResetStatus);
  setChip(els.co2LatestStatus, statusMetaInfo.text, statusMetaInfo.chip);
  setChip(els.co2ResetLatestStatus, resetMeta.text, resetMeta.chip);
  els.co2ResetLastAt.textContent = formatTimestamp(latest.co2ResetLastAt);
  if (String(latest.co2ResetStatus || "").toLowerCase() === "done") {
    state.co2ResetWaiting = false;
    els.co2ResetRequestStatus.textContent = "Reinicio CO2 completado por el ESP32.";
    return;
  }
  if (state.co2ResetWaiting) {
    els.co2ResetRequestStatus.textContent = "Solicitud de reinicio CO2 enviada. Esperando respuesta del ESP32…";
    return;
  }
  if (latest.co2InvalidCount !== undefined) {
    els.co2ResetRequestStatus.textContent = `Lecturas inválidas consecutivas informadas por ESP32: ${formatValue(latest.co2InvalidCount)}.`;
  }
}

async function requestCo2Reset() {
  const ok = window.confirm("Esto no calibra el sensor. Solo reinicia la comunicación CO2. ¿Continuar?");
  if (!ok) return;
  const now = new Date().toISOString();
  const payload = {
    co2ResetRequest: true,
    co2ResetRequestedAtWeb: now
  };
  state.co2ResetWaiting = true;
  els.co2ResetRequestStatus.textContent = "Solicitud de reinicio CO2 enviada. Esperando respuesta del ESP32…";
  els.requestCo2Reset.disabled = true;
  try {
    const response = await fetch(buildUrl(commandsPath), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    diag.lastPatchStatus = `commands CO2 reset HTTP ${response.status}`;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    els.co2ResetRequestStatus.textContent = "Solicitud de reinicio CO2 enviada. Esperando respuesta del ESP32…";
    setChip(els.co2ResetLatestStatus, "Solicitado", "chip-warning");
    updateDiagnostics();
    await fetchLatest();
  } catch (error) {
    console.error("Error solicitando reinicio CO2:", error);
    state.co2ResetWaiting = false;
    els.co2ResetRequestStatus.textContent = "Error enviando solicitud de reinicio CO2";
    diag.lastPatchStatus = "commands CO2 reset Error";
    updateDiagnostics();
  } finally {
    els.requestCo2Reset.disabled = false;
  }
}

function renderData(data) {
  if (!data || typeof data !== "object") {
    setStatus("Sin conexión", "status-empty");
    return;
  }

  setStatus("Conectado", "status-ok");

  els.temperatura.textContent = formatValue(data.temperatura);
  els.humedadAmbiente.textContent = formatValue(data.humedadAmbiente);
  els.co2.textContent = formatValue(data.co2);
  renderCo2RecoveryStatus(data);
  els.uptime.textContent = formatUptime(data.uptimeMs);

  updateCompactStatusView();

  paintMetricState(els.temperatura, "temperatura", data.temperatura);
  paintMetricState(els.humedadAmbiente, "humedadAmbiente", data.humedadAmbiente);
  paintMetricState(els.co2, "co2", data.co2);

  const relay1On = data.relay1 === true;
  const relay2On = data.relay2 === true;
  els.relay1State.textContent = `Estado: ${relay1On ? "ON" : data.relay1 === false ? "OFF" : "--"}`;
  els.relay2State.textContent = `Estado: ${relay2On ? "ON" : data.relay2 === false ? "OFF" : "--"}`;

  document.querySelectorAll('[data-relay="relay1"]').forEach((b) => b.classList.toggle("active", b.dataset.value === String(relay1On)));
  document.querySelectorAll('[data-relay="relay2"]').forEach((b) => b.classList.toggle("active", b.dataset.value === String(relay2On)));

  diag.lastReadingTimestamp = data.timestamp ?? null;
  els.lastReading.textContent = formatTimestamp(data.timestamp);
  updateReadingAge();
  updateDataQualityView();
  renderAutomaticDecision();
  renderHomeOverview();
  renderTimerRuntimeStatus(data);
}

function formatCountdown(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function timerTelemetryAgeSec() {
  return state.latestReceivedAtMs ? Math.floor((Date.now() - state.latestReceivedAtMs) / 1000) : Infinity;
}

function timerActuatorView(latest, actuator, label) {
  const prefix = actuator === "humidifier" ? "timerHumidifier" : "timerVentilation";
  const active = latest[`${prefix}Active`] === true;
  const pending = latest[`${prefix}Pending`] === true;
  const requested = latest[`${prefix}Requested`] === true;
  const firmwareAgeSec = secondsSinceTimestamp(latest.timestamp);
  const fresh = !state.latestFetchFailed && timerTelemetryAgeSec() <= 15 && firmwareAgeSec !== null && firmwareAgeSec <= 30;
  const elapsedSinceFetch = fresh ? timerTelemetryAgeSec() : 0;
  const rawRemaining = active ? latest[`${prefix}OnRemainingSec`] : latest[`${prefix}NextStartInSec`];
  const remaining = rawRemaining === null || rawRemaining === undefined
    ? null
    : Math.max(0, Number(rawRemaining) - elapsedSinceFetch);
  const configKey = actuator === "humidifier" ? "humidifier" : "ventilation";
  const cycle = timerConfigFor(configKey);
  const pauseSec = toNumberOrNull(latest.timerDelayBetweenActuatorsSec) ?? toNumberOrNull(state.config?.timer?.delayBetweenActuatorsSec) ?? 0;
  const phaseTotal = active ? cycle.onMin * 60 : cycle.offMin * 60;
  const elapsed = remaining !== null && phaseTotal > 0 ? Math.max(0, phaseTotal - Math.min(remaining, phaseTotal)) : null;
  const progress = remaining !== null && phaseTotal > 0
    ? Math.max(0, Math.min(100, ((phaseTotal - Math.min(remaining, phaseTotal)) / phaseTotal) * 100))
    : 0;
  let phase = active ? "Encendido" : "Apagado";
  let explanation = active ? "Ciclo de trabajo en curso" : "Esperando el próximo ciclo";
  const otherLabel = actuator === "humidifier" ? "La ventilación" : "El humidificador";
  const otherPrefix = actuator === "humidifier" ? "timerVentilation" : "timerHumidifier";
  if (pending) {
    phase = "Esperando turno";
    explanation = latest[`${otherPrefix}Active`] === true
      ? `${otherLabel} está funcionando. Se activará cuando termine y se cumpla la pausa de seguridad.`
      : "Esperando turno; se activará cuando se cumpla la pausa de seguridad.";
  }
  else if (requested && !active) explanation = "Solicitud recibida; esperando autorización segura";
  return { actuator, label, active, pending, requested, remaining, elapsed, progress, phase, phaseTotal, cycle, pauseSec, explanation };
}

function timerActuatorCard(view, syncPaused) {
  const stateClass = view.active ? "is-on" : view.pending ? "is-waiting" : "is-off";
  const countdown = view.remaining === null ? "--:--" : formatCountdown(view.remaining);
  const countdownLabel = view.active ? "Termina en" : "Próximo inicio en";
  return `
    <article class="timer-live-card ${stateClass}">
      <div class="timer-live-card-head">
        <div><span class="timer-live-kicker">${view.label}</span><strong>${view.phase}</strong></div>
        <span class="timer-live-state">${view.active ? "ON" : view.pending ? "ESPERANDO TURNO" : "OFF"}</span>
      </div>
      <div class="timer-live-time-grid">
        <div><span>${view.active ? "Encendido hace" : "Apagado hace"}</span><strong>${view.elapsed === null ? "--:--" : formatCountdown(view.elapsed)}</strong></div>
        <div><span>${countdownLabel}</span><strong>${countdown}</strong></div>
      </div>
      <div class="timer-progress" role="progressbar" aria-label="Progreso del ciclo de ${view.label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(view.progress)}">
        <span style="width:${view.progress.toFixed(1)}%"></span>
      </div>
      <div class="timer-progress-caption"><span>${view.elapsed === null ? "--" : formatDurationSeconds(view.elapsed)}</span><span>${formatDurationSeconds(view.phaseTotal)}</span></div>
      <p class="timer-live-program"><strong>Programado:</strong> ${formatMinutesValue(view.cycle.onMin)} min ON · ${formatMinutesValue(view.cycle.offMin)} min OFF</p>
      ${view.pending ? `<p class="timer-live-pause"><strong>Pausa entre equipos:</strong> ${formatDurationSeconds(view.pauseSec)}</p>` : ""}
      <p>${syncPaused ? "Cuenta regresiva pausada hasta recuperar la conexión." : view.explanation}</p>
    </article>`;
}

function renderTimerRuntimeStatus(latest = state.latest || {}) {
  const panels = document.querySelectorAll("[data-timer-panel]");
  if (!panels.length) return;
  const timerConfig = (state.config || {}).timer || {};
  const firmwareValue = String(latest.firmware || "").trim();
  const isTimerFirmware = firmwareValue.includes("v2.4-timer") && latest.timerConfigLoaded !== undefined;
  const mode = getTimerMode(latest.mode ?? state.config?.mode);
  const timerLoaded = latest.timerConfigLoaded === true;
  const timerEnabled = latest.timerEnabled ?? timerConfig.enabled;
  const mutualExclusion = latest.timerMutualExclusion ?? timerConfig.mutualExclusion;
  const firmwareAgeSec = secondsSinceTimestamp(latest.timestamp);
  const syncPaused = state.latestFetchFailed || timerTelemetryAgeSec() > 15 || firmwareAgeSec === null || firmwareAgeSec > 30;
  const syncText = syncPaused
    ? `Sincronización pausada${firmwareAgeSec !== null ? ` · último dato del ESP32 hace ${firmwareAgeSec} s` : ""}`
    : `Sincronizado · actualizado hace ${timerTelemetryAgeSec()} s`;
  const espStateText = !state.latestReceivedAtMs || firmwareAgeSec === null ? "ESP32: esperando datos" : syncPaused ? "ESP32 sin conexión reciente" : "ESP32 conectado";
  const statusLabels = {
    ready: "Timer listo",
    waiting_next_cycle: "Esperando el próximo ciclo",
    humidifier_started: "Humidificador iniciado",
    humidifier_active: "Humidificador encendido",
    humidifier_cycle_finished: "Ciclo del humidificador finalizado",
    ventilation_started: "Ventilación iniciada",
    ventilation_active: "Ventilación encendida",
    ventilation_priority: "Ventilación encendida por prioridad",
    ventilation_cycle_finished: "Ciclo de ventilación finalizado",
    waiting_safety_pause: "Pausa de seguridad entre equipos",
    config_not_loaded: "Configuración pendiente",
    disabled: "Timer desactivado",
    unsupported_mode: "Timer no compatible",
    inactive: "Timer inactivo"
  };
  const status = String(latest.timerStatus || "ready");
  const statusText = !isTimerFirmware
    ? `Firmware ${firmwareValue || "sin identificar"}: falta telemetría Timer v2.4.`
    : mode !== "timer"
      ? `El ESP32 está en modo ${modeLabel(mode)}. Activá Timer para iniciar los ciclos.`
      : !timerLoaded
        ? "El ESP32 todavía no confirmó la configuración del Timer."
        : timerEnabled !== true
          ? "El temporizador está desactivado."
          : statusLabels[status] || "Timer en funcionamiento";
  const humidifier = timerActuatorView(latest, "humidifier", "Humidificador");
  const ventilation = timerActuatorView(latest, "ventilation", "Ventilación");
  const html = `
    <div class="timer-live-meta">
      <span class="status-chip ${mode === "timer" ? "chip-ok" : "chip-muted"}">Modo ${modeLabel(mode)}</span>
      <span class="status-chip ${syncPaused ? "chip-warning" : "chip-ok"}">${espStateText}</span>
      <span class="status-chip ${timerLoaded ? "chip-ok" : "chip-warning"}">${timerLoaded ? "Configuración cargada" : "Configuración pendiente"}</span>
      <span class="status-chip ${syncPaused ? "chip-warning" : "chip-ok"}">${syncText}</span>
    </div>
    <p class="timer-live-message"><strong>${statusText}</strong>${mutualExclusion === true ? " · Exclusión mutua activa" : ""}</p>
    <div class="timer-live-grid">
      ${timerActuatorCard(humidifier, syncPaused)}
      ${timerActuatorCard(ventilation, syncPaused)}
    </div>`;
  panels.forEach((panel) => { panel.innerHTML = html; });
}

function updateCompactStatusView() {
  const latest = state.latest || {};
  const config = state.config || {};
  const calibration = state.calibration || {};
  const mode = latest.mode ?? config.mode ?? "--";
  const ambientType = normalizeSensorAmbientType(latest.sensorAmbientTypeApplied ?? config.sensorAmbientType);
  const ambientStatus = getSensorAmbientStatus(latest);
  const co2Quality = assessCo2Quality(latest, state.recentHistory.length ? state.recentHistory : [latest], calibration);
  const calibrationEnabled = calibration && typeof calibration === "object" ? calibration.enabled !== false : null;
  const lastValid = latest.sensorAmbientLastValidTs ?? latest.lastValidTs ?? latest.timestamp;
  setChip(els.homeModeChip, mode, mode === "--" ? "chip-muted" : "chip-ok");
  setChip(els.homeSensorTypeChip, ambientType, statusMeta(ambientStatus).chip);
  setChip(els.homeCo2StatusChip, co2Quality.status, co2Quality.level === "stable" ? "chip-ok" : co2Quality.level === "suspect" || co2Quality.level === "calibration" ? "chip-warning" : co2Quality.level === "invalid" ? "chip-error" : "chip-muted");
  setChip(els.homeCalibrationChip, calibrationEnabled === null ? "--" : calibrationEnabled ? "Sí" : "No", calibrationEnabled ? "chip-ok" : "chip-muted");
  setChip(els.homeLastValidChip, formatTimestamp(lastValid), lastValid ? "chip-ok" : "chip-muted");
}

function renderSensorAmbientConfig() {
  const config = state.config || {};
  const latest = state.latest || {};
  const configured = normalizeSensorAmbientType(config.sensorAmbientType);
  const applied = normalizeSensorAmbientType(latest.sensorAmbientTypeApplied ?? configured);
  const status = getSensorAmbientStatus(latest);
  const meta = statusMeta(status);
  els.sensorAmbientTypeSelect.value = configured;
  els.sensorAmbientApplied.value = applied;
  els.sensorAmbientStatus.value = meta.text;
  els.sensorAmbientStatus.className = `input-${meta.chip}`;
  els.sensorAmbientConfigStatus.textContent = `Configurado en Firebase: ${configured} · aplicado por ESP32: ${applied}`;
  updateCompactStatusView();
}

async function saveSensorAmbientType() {
  const sensorAmbientType = normalizeSensorAmbientType(els.sensorAmbientTypeSelect.value);
  try {
    const payload = { sensorAmbientType, updatedAtWeb: new Date().toISOString(), updatedFrom: "dashboard_sensor_ambient_type" };
    const response = await fetch(buildUrl(configPath), { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    diag.lastPatchStatus = `HTTP ${response.status}`;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    els.sensorAmbientConfigStatus.textContent = `Tipo de sensor guardado: ${sensorAmbientType}. El ESP32 lo aplicará en la próxima lectura de config.`;
    updateDiagnostics();
    await fetchConfig();
    await fetchLatest();
  } catch (error) {
    console.error("Error guardando sensorAmbientType:", error);
    els.sensorAmbientConfigStatus.textContent = "Error guardando tipo de sensor ambiente";
  }
}

async function fetchLatest() {
  const url = buildUrl(latestPath);
  diag.lastUrl = url;
  try {
    const response = await fetch(url, { cache: "no-store" });
    diag.lastGetStatus = `HTTP ${response.status}`;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const latest = await response.json();
    state.latest = latest;
    state.latestReceivedAtMs = Date.now();
    state.latestFetchFailed = false;
    renderData(latest);
    updateCalibrationView();
    updateRefreshTime();
    updateDiagnostics();
  } catch (error) {
    console.error("Error al consultar latest:", error);
    state.latestFetchFailed = true;
    setStatus("Sin conexión", "status-error");
    renderTimerRuntimeStatus();
    updateRefreshTime();
    updateDiagnostics();
  }
}

function normalizeFirebaseList(data) {
  if (!data || typeof data !== "object") return [];
  return Object.entries(data)
    .map(([key, value]) => ({ key, ...(value || {}) }))
    .sort((a, b) => String(b.key).localeCompare(String(a.key)));
}

function renderHistory(list) {
  els.historyStatus.classList.remove("section-error");
  if (!list.length) {
    els.historyStatus.textContent = "Sin registros todavía";
    els.historyList.innerHTML = "";
    return;
  }
  els.historyStatus.textContent = `Mostrando ${list.length} mediciones recientes`;
  els.historyList.innerHTML = list.map((item) => `
    <article class="record-item">
      <div class="record-top">
        <span class="record-title">Registro ${item.key}</span>
        <span class="record-time">${formatTimestamp(item.timestamp || item.ts)}</span>
      </div>
      <div class="record-grid">
        <p><strong>Temp:</strong> ${formatValue(item.temperatura)} °C</p>
        <p><strong>Hum. amb:</strong> ${formatValue(item.humedadAmbiente)} %</p>
        <p><strong>CO2:</strong> ${formatValue(item.co2)} ppm</p>
        <p><strong>Relay 1:</strong> ${boolBadge(item.relay1)}</p>
        <p><strong>Relay 2:</strong> ${boolBadge(item.relay2)}</p>
        <p><strong>Modo:</strong> ${item.modo ?? "--"}</p>
      </div>
    </article>
  `).join("");
}

function getEventTone(event) {
  const text = `${event.type || event.tipoEvento || ""} ${event.reason || event.motivo || ""}`.toLowerCase();
  return /(alert|alarma|crit|warn|error)/.test(text) ? " event-alert" : "";
}

function renderEvents(list) {
  els.eventsStatus.classList.remove("section-error");
  if (!list.length) {
    els.eventsStatus.textContent = "Sin registros todavía";
    els.eventsList.innerHTML = "";
    return;
  }
  els.eventsStatus.textContent = `Mostrando ${list.length} eventos recientes`;
  els.eventsList.innerHTML = list.map((event) => {
    const actuatorLabel = event.actuatorName || event.actuator || event.actuador || "--";
    const fromValue = event.from;
    const toValue = event.to;
    const fromText = fromValue === true ? "ON" : fromValue === false ? "OFF" : "--";
    const toText = toValue === true ? "ON" : toValue === false ? "OFF" : "--";
    const snapshot = event.snapshot || {};
    const snapshotTemp = snapshot.temperatura ?? "--";
    const snapshotHum = snapshot.humedadAmbiente ?? "--";
    const snapshotCo2 = snapshot.co2 ?? "--";
    const eventType = event.type || event.tipoEvento || "Evento";
    const eventReason = event.reason ?? event.motivo ?? "--";
    const eventMode = event.mode ?? event.modo ?? "--";
    return `
    <article class="record-item${getEventTone(event)}">
      <div class="record-top">
        <span class="record-title">${eventType}</span>
        <span class="record-time">${formatTimestamp(event.timestamp || event.ts)}</span>
      </div>
      <div class="record-grid">
        <p><strong>Actuador:</strong> ${actuatorLabel}</p>
        <p><strong>Relay:</strong> ${event.relay ?? "--"}</p>
        <p><strong>Estado:</strong> ${fromText} → ${toText}</p>
        <p><strong>Motivo:</strong> ${eventReason}</p>
        <p><strong>Duración:</strong> ${event.durationSec !== undefined ? `${event.durationSec} s` : "--"}</p>
        <p><strong>Temp snapshot:</strong> ${snapshotTemp} °C</p>
        <p><strong>Hum snapshot:</strong> ${snapshotHum} %</p>
        <p><strong>CO2 snapshot:</strong> ${snapshotCo2} ppm</p>
        <p><strong>Modo:</strong> ${eventMode}</p>
      </div>
    </article>
  `;
  }).join("");
}


const chartInstances = { temp: null, hum: null, co2: null, humidifier: null, ventilation: null };
const optimalRangePlugin = {
  id: "optimalRangePlugin",
  beforeDatasetsDraw(chart, _args, pluginOptions) {
    const range = pluginOptions?.optimalRange;
    if (!range || !Number.isFinite(range.yMin) || !Number.isFinite(range.yMax)) return;
    const yScale = chart.scales.y;
    const xScale = chart.scales.x;
    if (!yScale || !xScale) return;
    const top = yScale.getPixelForValue(range.yMax);
    const bottom = yScale.getPixelForValue(range.yMin);
    const ctx = chart.ctx;
    ctx.save();
    ctx.fillStyle = "rgba(44, 167, 107, 0.13)";
    ctx.fillRect(xScale.left, top, xScale.right - xScale.left, bottom - top);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(22, 101, 59, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(xScale.left, top); ctx.lineTo(xScale.right, top); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xScale.left, bottom); ctx.lineTo(xScale.right, bottom); ctx.stroke();
    ctx.restore();
  }
};

function normalizeHistoryRecords(data) {
  if (!data || typeof data !== "object") return [];
  return Object.entries(data).map(([id, value]) => {
    const rec = value || {};
    const tsRaw = Number(rec.timestamp ?? rec.ts);
    const timestamp = Number.isFinite(tsRaw) && tsRaw > 100000 ? tsRaw : null;
    return {
      id,
      type: value.type ?? value.eventType ?? null,
      timestamp,
      date: timestamp ? new Date(normalizeTimestamp(timestamp)) : null,
      temperatura: toNumberOrNull(rec.temperatura),
      humedadAmbiente: toNumberOrNull(rec.humedadAmbiente),
      humedadAmbienteRaw: toNumberOrNull(rec.humedadAmbienteRaw ?? rec.humedadRaw ?? rec.humidityRaw),
      co2: toNumberOrNull(rec.co2),
      co2Raw: toNumberOrNull(rec.co2Raw),
      relay1: rec.relay1 === true ? 1 : rec.relay1 === false ? 0 : toNumberOrNull(rec.relay1),
      relay2: rec.relay2 === true ? 1 : rec.relay2 === false ? 0 : toNumberOrNull(rec.relay2),
      mode: rec.mode ?? rec.modo ?? null,
      uptimeMs: toNumberOrNull(rec.uptimeMs)
    };
  }).sort((a,b)=> (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0));
}

function normalizeEventRecords(data) {
  if (!data || typeof data !== "object") return [];
  return Object.entries(data).map(([id, event]) => {
    const value = event || {};
    const timestamp = normalizeTimestamp(value.timestamp ?? value.ts ?? value.createdAt);
    return {
      id,
      timestamp,
      date: timestamp ? new Date(timestamp) : null,
      relay: value.relay ?? value.output ?? null,
      actuator: value.actuator ?? null,
      from: value.from ?? value.previous ?? null,
      to: value.to ?? value.state ?? value.value ?? null,
      mode: value.mode ?? value.modo ?? null,
      durationSec: toNumberOrNull(value.durationSec ?? value.duration ?? value.onSec),
      reason: value.reason ?? value.motivo ?? null
    };
  }).filter((event) => event.timestamp).sort((a, b) => a.timestamp - b.timestamp);
}

function destroyCharts(){ Object.keys(chartInstances).forEach(k=>{ if(chartInstances[k]){ chartInstances[k].destroy(); chartInstances[k]=null; } }); }
function summarize(values){ if(!values.length) return null; return values.reduce((a,b)=>a+b,0)/values.length; }
function pctInRange(values,min,max){ if(!values.length||min===null||max===null) return null; const ok=values.filter(v=>v>=min&&v<=max).length; return (ok*100)/values.length; }
function setChartsStatus(text,isError=false){ els.chartsStatus.textContent=text; els.chartsStatus.classList.toggle("section-error",isError); }
function getChartRangeSelection(){ return els.chartRangeSelect?.value || "6h"; }
function getChartTickLimit(){ const raw = els.chartTickSelect?.value || "auto"; return raw === "auto" ? 8 : Number(raw); }
function getChartResolutionMinutes(){ const raw = els.chartResolutionSelect?.value || "raw"; return raw === "raw" ? 0 : Number(raw); }
function shouldExcludeInvalidCo2(){ return els.excludeInvalidCo2?.checked !== false; }
function shouldExcludeSuspectData(){ return els.excludeSuspectData?.checked !== false; }
function shouldShowRawData(){ return els.showRawData?.checked === true; }
function isCo2InvalidForCharts(value) { const co2 = toNumberOrNull(value); return co2 === null || co2 === 0 || co2 >= 5000; }
function isChartSuspect(record) {
  const temp = toNumberOrNull(record?.temperatura);
  const humidity = toNumberOrNull(record?.humedadAmbiente);
  return isHumiditySaturated(record) || (temp !== null && (temp < -10 || temp > 60)) || (humidity !== null && (humidity < 0 || humidity > 100));
}
function getConfiguredRange(config, minKey, maxKey, fallbackMin, fallbackMax) {
  return { yMin: toNumberOrNull(config?.[minKey]) ?? fallbackMin, yMax: toNumberOrNull(config?.[maxKey]) ?? fallbackMax };
}
function buildHistoryChartPath(range){
  if (range === "all") return historyDownloadPath;
  const limits = { "1h": 500, "2h": 800, "6h": 1200, "12h": 1800, "24h": charts24hLimit, today: charts24hLimit };
  return `/devices/${DEVICE_ID}/history.json?orderBy=%22$key%22&limitToLast=${limits[range] || 1200}`;
}
function getRangeCutoff(range) {
  const now = Date.now();
  const hours = { "1h": 1, "2h": 2, "6h": 6, "12h": 12, "24h": 24 }[range];
  if (hours) return now - hours * 60 * 60 * 1000;
  if (range === "today") { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  return null;
}
function applySelectedRange(records, range) {
  const withDate = records.filter((r) => r.date && Number.isFinite(r.date.getTime()));
  const cutoff = getRangeCutoff(range);
  return cutoff ? withDate.filter((r) => r.date.getTime() >= cutoff) : withDate;
}
function prepareChartRecords(records, options) {
  let discardedRecords = 0;
  let invalidCo2 = 0;
  let suspect = 0;
  const prepared = records.map((record) => {
    const copy = { ...record };
    let discardedThisRecord = false;
    if (options.excludeSuspect && isChartSuspect(record)) {
      if (isHumiditySaturated(record) || toNumberOrNull(record.humedadAmbiente) < 0 || toNumberOrNull(record.humedadAmbiente) > 100) copy.humedadAmbiente = null;
      if (toNumberOrNull(record.temperatura) < -10 || toNumberOrNull(record.temperatura) > 60) copy.temperatura = null;
      suspect += 1;
      discardedThisRecord = true;
    }
    if ((options.excludeInvalidCo2 && isCo2InvalidForCharts(record.co2)) || (options.excludeSuspect && isCo2Invalid(record.co2))) {
      copy.co2 = null;
      invalidCo2 += 1;
      discardedThisRecord = true;
    }
    if (discardedThisRecord) discardedRecords += 1;
    return copy;
  });
  return { prepared, discardedRecords, invalidCo2, suspect };
}
function groupChartRecords(records, minutes) {
  if (!minutes || minutes <= 0) return records;
  const windowMs = minutes * 60 * 1000;
  const buckets = new Map();
  records.forEach((record) => {
    const time = record.date?.getTime();
    if (!Number.isFinite(time)) return;
    const key = Math.floor(time / windowMs) * windowMs;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(record);
  });
  return Array.from(buckets.entries()).sort((a, b) => a[0] - b[0]).map(([time, bucket]) => {
    const avg = (field) => summarize(bucket.map((r) => r[field]).filter((value) => value !== null && value !== undefined));
    const maxState = (field) => bucket.some((r) => r[field] === 1) ? 1 : bucket.some((r) => r[field] === 0) ? 0 : null;
    return {
      id: `bucket-${time}`,
      timestamp: time,
      date: new Date(time),
      temperatura: avg("temperatura"),
      humedadAmbiente: avg("humedadAmbiente"),
      co2: avg("co2"),
      relay1: maxState("relay1"),
      relay2: maxState("relay2"),
      mode: bucket.find((r) => r.mode)?.mode ?? null,
      bucketSize: bucket.length
    };
  });
}
function chartPoint(record, field) { return { x: record.date?.getTime(), y: record[field], record }; }
function formatShortTime(ms) {
  return new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(ms));
}
function createLineChart(canvas, label, records, field, color, chartOptions={}){
  if (!canvas || typeof Chart === "undefined") return null;
  const points = records.map((record) => chartPoint(record, field)).filter((point) => Number.isFinite(point.x));
  const unit = chartOptions.unit || "";
  const isActuator = chartOptions.actuator === true;
  return new Chart(canvas.getContext("2d"), {
    type:"line",
    data:{datasets:[{label,data:points,borderColor:color,backgroundColor:color,tension:isActuator?0:0.25,stepped:isActuator,pointRadius:0,borderWidth:2,spanGaps:false,parsing:false}]},
    options:{
      responsive:true,
      maintainAspectRatio:false,
      interaction:{mode:"nearest",intersect:false},
      plugins:{
        optimalRangePlugin:{optimalRange:chartOptions.optimalRange},
        tooltip:{callbacks:{
          title:(items)=>items?.[0]?.parsed?.x ? formatTimestamp(items[0].parsed.x) : "--",
          label:(ctx)=>{
            const record = ctx.raw?.record || {};
            if (isActuator) {
              const stateText = ctx.parsed.y === 1 ? "ON" : ctx.parsed.y === 0 ? "OFF" : "Sin dato";
              const activation = record.activation;
              if (activation) {
                return [
                  `${label}: ${stateText}`,
                  `Inicio: ${formatTimestamp(activation.start)}`,
                  `Fin: ${activation.open ? "en curso" : formatTimestamp(activation.end)}`,
                  `Duración: ${formatDurationSeconds((activation.end - activation.start) / 1000)}`,
                  `Modo: ${modeLabel(activation.mode || record.mode || "--")}`
                ];
              }
              return `${label}: ${stateText}${record.mode ? ` · modo ${modeLabel(record.mode)}` : ""}`;
            }
            const valueText = ctx.parsed.y === null || ctx.parsed.y === undefined ? "Sin dato" : `${Number(ctx.parsed.y).toFixed(2)} ${unit}`.trim();
            const status = record.status ? ` · estado ${record.status}` : "";
            return `${label}: ${valueText}${status}`;
          }
        }}
      },
      scales:{
        x:{type:"linear",min:chartOptions.minTime,max:chartOptions.maxTime,ticks:{maxTicksLimit:chartOptions.maxTicksLimit,callback:(value)=>formatShortTime(value),maxRotation:0}},
        y:{beginAtZero:false,...(chartOptions.yAxisConfig || {})}
      }
    },
    plugins:[optimalRangePlugin]
  });
}
function countActivations(records, field) {
  let count = 0;
  let previous = 0;
  records.forEach((record) => {
    const current = record[field] === 1 ? 1 : 0;
    if (current === 1 && previous !== 1) count += 1;
    previous = current;
  });
  return count;
}
function getActivationStarts(records, field) {
  const starts = [];
  let previous = 0;
  records.forEach((record) => {
    const current = record[field] === 1 ? 1 : 0;
    if (current === 1 && previous !== 1 && record.date) starts.push(record.date.getTime());
    previous = current;
  });
  return starts;
}
function getOnDurations(records, field) {
  const durations = [];
  let start = null;
  records.forEach((record) => {
    const current = record[field] === 1 ? 1 : 0;
    const time = record.date?.getTime();
    if (!Number.isFinite(time)) return;
    if (current === 1 && start === null) start = time;
    if (current === 0 && start !== null) { durations.push((time - start) / 1000); start = null; }
  });
  return durations;
}
function averageIntervalMinutes(starts) {
  if (starts.length < 2) return null;
  const gaps = starts.slice(1).map((time, index) => (time - starts[index]) / 60000);
  return summarize(gaps);
}
function formatHours(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "--";
  const hours = ms / 3600000;
  if (hours < 1) return `${Math.round(ms / 60000)} min`;
  return `${hours.toFixed(hours < 10 ? 1 : 0)} h`;
}
function timerConfigFor(actuator) {
  const timer = (state.config || {}).timer || timerDefaults;
  const fallback = timerDefaults[actuator]?.defaultCycle || {};
  return getDefaultCycleMinutes(timer?.[actuator]?.defaultCycle || {}, fallback);
}
function eventMatchesActuator(event, field) {
  const relayText = `${event?.relay ?? ""} ${event?.actuator ?? ""}`.toLowerCase();
  if (field === "relay1") return /(^|\s)(1|relay1)(\s|$)/.test(relayText) || relayText.includes("humid");
  if (field === "relay2") return /(^|\s)(2|relay2)(\s|$)/.test(relayText) || relayText.includes("vent") || relayText.includes("extract") || relayText.includes("intract");
  return false;
}
function analyzeActuatorTimer(records, field, actuator, events = []) {
  const starts = getActivationStarts(records, field);
  const eventDurations = events.filter((event) => eventMatchesActuator(event, field) && event.durationSec !== null).map((event) => event.durationSec);
  const durations = eventDurations.length ? eventDurations : getOnDurations(records, field);
  const interval = averageIntervalMinutes(starts);
  const durationAvg = summarize(durations);
  const cfg = timerConfigFor(actuator);
  const configuredInterval = cfg.onMin + cfg.offMin;
  const compatible = interval !== null && configuredInterval ? Math.abs(interval - configuredInterval) <= Math.max(3, configuredInterval * 0.25) : null;
  return { starts, activations: starts.length, interval, durationAvg, cfg, compatible };
}
function timerStatusText(analysis) {
  if (analysis.activations < 2) return "Todavía no hay suficientes activaciones para validar el timer.";
  if (analysis.compatible === true) return "Compatible con el ciclo configurado.";
  if (analysis.compatible === false) return "Revisar: el intervalo detectado no coincide con lo configurado.";
  return "Activaciones detectadas; faltan datos de configuración para comparar.";
}
function renderTimerAnalysis(records, events = []) {
  const analyses = [
    { title: "Humidificador", data: analyzeActuatorTimer(records, "relay1", "humidifier", events) },
    { title: "Ventilación", data: analyzeActuatorTimer(records, "relay2", "ventilation", events) }
  ];
  els.timerAnalysis.innerHTML = analyses.map(({ title, data }) => `
    <article class="timer-analysis-card ${data.compatible === false ? "needs-review" : ""}">
      <h4>${title}</h4>
      <p><strong>Configurado:</strong> ${formatMinutesValue(data.cfg.onMin)} min ON → ${formatMinutesValue(data.cfg.offMin)} min OFF</p>
      <p><strong>Detectado:</strong> ${data.activations} activaciones</p>
      <p><strong>Intervalo promedio:</strong> ${data.interval === null ? "--" : `${data.interval.toFixed(1)} min`}</p>
      <p><strong>Duración promedio ON:</strong> ${data.durationAvg === null ? "--" : `${data.durationAvg.toFixed(0)} s`}</p>
      <p><strong>Estado:</strong> ${timerStatusText(data)}</p>
    </article>
  `).join("");
  return analyses;
}
function averageAroundActivations(records, field, sensorField) {
  const starts = getActivationStarts(records, field);
  const deltas = starts.map((start) => {
    const before = records.filter((r) => r.date && r.date.getTime() >= start - 10*60000 && r.date.getTime() < start).map((r) => r[sensorField]).filter((v) => v !== null);
    const after = records.filter((r) => r.date && r.date.getTime() > start && r.date.getTime() <= start + 10*60000).map((r) => r[sensorField]).filter((v) => v !== null);
    const b = summarize(before); const a = summarize(after);
    return b !== null && a !== null ? a - b : null;
  }).filter((value) => value !== null);
  return summarize(deltas);
}
function renderQuickRead(records, preparedRecords, ranges, co2Stats) {
  const humDelta = averageAroundActivations(preparedRecords, "relay1", "humedadAmbiente");
  const ventHumDelta = averageAroundActivations(preparedRecords, "relay2", "humedadAmbiente");
  const ventCo2Delta = averageAroundActivations(preparedRecords, "relay2", "co2");
  const humVals = preparedRecords.map((r) => r.humedadAmbiente).filter((v) => v !== null);
  const humHigh = humVals.length ? humVals.filter((v) => v > ranges.hum.yMax).length / humVals.length : 0;
  const messages = [];
  if (humDelta !== null) messages.push(humDelta >= -0.3 ? "Después de activarse el humidificador, la humedad tendió a subir o sostenerse." : "Después de activarse el humidificador, la humedad no mostró una suba clara.");
  else messages.push("Aún no hay suficientes datos para medir el efecto del humidificador.");
  if (ventHumDelta !== null) messages.push(ventHumDelta < -0.3 ? "Después de activarse la ventilación, la humedad tendió a bajar." : "La ventilación no mostró una baja clara de humedad en este rango.");
  if (co2Stats.validRatio < 0.25) messages.push("No se puede analizar CO2 porque el sensor entregó pocos valores confiables.");
  else if (ventCo2Delta !== null) messages.push(ventCo2Delta < 0 ? "Después de activarse la ventilación, el CO2 tendió a bajar." : "El CO2 no bajó claramente después de las activaciones de ventilación.");
  if (humHigh > 0.55) messages.push("La humedad estuvo por encima del rango recomendado durante gran parte del período.");
  if (!messages.length) messages.push("Seleccioná un rango con más mediciones para obtener una lectura operativa más útil.");
  els.quickReadList.innerHTML = messages.map((message) => `<article class="insight-card info"><span>ℹ️</span><p>${message}</p></article>`).join("");
  return messages;
}
function summaryCard(label, value, hint="") { return `<article class="summary-card"><span>${label}</span><strong>${value}</strong>${hint ? `<small>${hint}</small>` : ""}</article>`; }

async function fetchAndRenderCharts(){
  const range = getChartRangeSelection();
  if (typeof Chart === "undefined") { setChartsStatus("No se pudo cargar Chart.js. El resto del dashboard sigue disponible.", true); destroyCharts(); diag.chartsState = "Error"; updateDiagnostics(); return; }
  setChartsStatus("Cargando datos históricos…");
  try {
    const [data, eventsData] = await Promise.all([
      fetchCollection(buildHistoryChartPath(range)),
      fetchCollection(`/devices/${DEVICE_ID}/events.json?orderBy=%22$key%22&limitToLast=1000`).catch(() => null)
    ]);
    let records = applySelectedRange(normalizeHistoryRecords(data), range);
    if (!records.length) { setChartsStatus("No hay datos suficientes para graficar."); destroyCharts(); diag.chartsCount = "0"; diag.chartsState = "Sin datos"; diag.chartsLastLoad = formatTimestamp(Date.now()); updateDiagnostics(); return; }
    const options = { excludeInvalidCo2: shouldExcludeInvalidCo2(), excludeSuspect: shouldExcludeSuspectData() };
    const preparedInfo = prepareChartRecords(records, options);
    const resolution = getChartResolutionMinutes();
    const chartRecords = groupChartRecords(preparedInfo.prepared, resolution);
    const rawRecords = shouldShowRawData() ? records : [];
    const minTime = records[0].date.getTime();
    const maxTime = records[records.length - 1].date.getTime();
    const tickLimit = getChartTickLimit();
    const normalizedEvents = normalizeEventRecords(eventsData);
    const humidifierTimeline = buildActuatorEventTimeline(normalizedEvents, "relay1", minTime, maxTime);
    const ventilationTimeline = buildActuatorEventTimeline(normalizedEvents, "relay2", minTime, maxTime);
    const humidifierChartRecords = humidifierTimeline.usedEvents ? humidifierTimeline.records : chartRecords;
    const ventilationChartRecords = ventilationTimeline.usedEvents ? ventilationTimeline.records : chartRecords;
    const humidifierStats = actuatorStats(humidifierTimeline, records, "relay1", minTime, maxTime);
    const ventilationStats = actuatorStats(ventilationTimeline, records, "relay2", minTime, maxTime);
    const cfg=state.config||{};
    const ranges = {
      temp: getConfiguredRange(cfg, "tempMin", "tempMax", 16, 21),
      hum: getConfiguredRange(cfg, "humMin", "humMax", 80, 95),
      co2: getConfiguredRange(cfg, "co2Min", "co2Max", 850, 1100)
    };
    destroyCharts();
    const common = { minTime, maxTime, maxTicksLimit: tickLimit };
    chartInstances.temp = createLineChart(els.tempChart,"Temperatura",chartRecords,"temperatura","#2ca76b",{...common,unit:"°C",optimalRange:ranges.temp});
    chartInstances.hum = createLineChart(els.humChart,"Humedad ambiente",chartRecords,"humedadAmbiente","#2e8b9f",{...common,unit:"%",optimalRange:ranges.hum});
    chartInstances.humidifier = createLineChart(els.humidifierChart,"Humidificador",humidifierChartRecords,"relay1","#3b82f6",{...common,actuator:true,yAxisConfig:{min:0,max:1,ticks:{stepSize:1,callback:(v)=>v===1?"ON":"OFF"}}});
    chartInstances.ventilation = createLineChart(els.ventilationChart,"Ventilación",ventilationChartRecords,"relay2","#f97316",{...common,actuator:true,yAxisConfig:{min:0,max:1,ticks:{stepSize:1,callback:(v)=>v===1?"ON":"OFF"}}});
    chartInstances.co2 = createLineChart(els.co2Chart,"CO2",chartRecords,"co2","#0f766e",{...common,unit:"ppm",optimalRange:ranges.co2});
    if (rawRecords.length && resolution > 0) {
      const addRaw = (chart, field, label) => chart?.data?.datasets?.push({ label, data: rawRecords.map((r) => chartPoint(r, field)), borderColor:"rgba(100,116,139,.35)", backgroundColor:"rgba(100,116,139,.35)", pointRadius:0, borderWidth:1, tension:0, parsing:false });
      addRaw(chartInstances.temp, "temperatura", "Temperatura cruda"); addRaw(chartInstances.hum, "humedadAmbiente", "Humedad cruda"); addRaw(chartInstances.co2, "co2", "CO2 crudo");
      Object.values(chartInstances).forEach((chart) => chart?.update());
    }
    els.tempReference.textContent = `Rango recomendado: ${ranges.temp.yMin} – ${ranges.temp.yMax} °C`;
    els.humReference.textContent = `Rango recomendado: ${ranges.hum.yMin} – ${ranges.hum.yMax} %`;
    els.co2Reference.textContent = `Rango recomendado: ${ranges.co2.yMin} – ${ranges.co2.yMax} ppm`;
    const tempVals = preparedInfo.prepared.map(r=>r.temperatura).filter(v=>v!==null);
    const humVals = preparedInfo.prepared.map(r=>r.humedadAmbiente).filter(v=>v!==null);
    const co2Vals = preparedInfo.prepared.map(r=>r.co2).filter(v=>v!==null);
    const humIn = pctInRange(humVals,ranges.hum.yMin,ranges.hum.yMax);
    const co2In = pctInRange(co2Vals,ranges.co2.yMin,ranges.co2.yMax);
    const humidifierActivations = humidifierStats.activations;
    const ventilationActivations = ventilationStats.activations;
    renderActuatorPeriodStats(els.humidifierPeriodStats, humidifierStats);
    renderActuatorPeriodStats(els.ventilationPeriodStats, ventilationStats);
    const validMeasurements = records.length - preparedInfo.discardedRecords;
    const co2Stats = { validRatio: records.length ? co2Vals.length / records.length : 0 };
    els.chartsSummary.innerHTML = [
      summaryCard("Tiempo analizado", formatHours(maxTime - minTime)),
      summaryCard("Mediciones totales", records.length),
      summaryCard("Mediciones válidas", validMeasurements),
      summaryCard("Mediciones descartadas", preparedInfo.discardedRecords),
      summaryCard("Promedio temperatura", summarize(tempVals)?.toFixed(2) ?? "--", "°C"),
      summaryCard("Promedio humedad", summarize(humVals)?.toFixed(2) ?? "--", "%"),
      summaryCard("Promedio CO2 válido", summarize(co2Vals)?.toFixed(0) ?? "--", "ppm"),
      summaryCard("Humedad en rango", humIn===null?"--":`${humIn.toFixed(1)}%`),
      summaryCard("CO2 en rango", co2In===null?"--":`${co2In.toFixed(1)}%`),
      summaryCard("Activaciones humidificador", humidifierActivations),
      summaryCard("Activaciones ventilación", ventilationActivations)
    ].join("");
    const interpretations = [];
    if (humVals.length && summarize(humVals) > ranges.hum.yMax) interpretations.push("Humedad alta sostenida");
    if (co2Stats.validRatio < 0.25) interpretations.push("CO2 sin datos confiables");
    if (humidifierActivations || ventilationActivations) interpretations.push("Timer con activaciones detectadas");
    const quickMessages = renderQuickRead(records, preparedInfo.prepared, ranges, co2Stats);
    if (quickMessages.some((m) => m.includes("humidificador") && m.includes("subir"))) interpretations.push("Humidificador tuvo efecto visible sobre humedad");
    if (quickMessages.some((m) => m.includes("ventilación") && m.includes("humedad tendió a bajar"))) interpretations.push("Ventilación redujo humedad después de activarse");
    els.chartsInterpretation.innerHTML = interpretations.map((text) => `<span class="status-chip chip-ok">${text}</span>`).join("");
    renderTimerAnalysis(records, normalizedEvents);
    els.co2FilterNotice.hidden = !(preparedInfo.invalidCo2 > 0 || co2Stats.validRatio < 0.75);
    els.technicalChartDetails.innerHTML = `
      <p><strong>Rango:</strong> ${range}</p><p><strong>Resolución:</strong> ${resolution ? `${resolution} min` : "datos crudos"}</p>
      <p><strong>Divisiones:</strong> ${tickLimit}</p><p><strong>Puntos renderizados:</strong> ${chartRecords.length}</p>
      <p><strong>CO2 inválidos filtrados:</strong> ${preparedInfo.invalidCo2}</p><p><strong>Sospechosos filtrados:</strong> ${preparedInfo.suspect}</p>
      <p><strong>Eventos consultados:</strong> ${eventsData ? Object.keys(eventsData || {}).length : "sin datos"}</p>
    `;
    const allHint = range === "all" && resolution === 0 ? " Sugerencia: usá agrupamiento para períodos largos." : "";
    const filterText = preparedInfo.discardedRecords ? ` · ${preparedInfo.discardedRecords} mediciones con puntos filtrados visualmente` : " · sin descartes visuales";
    setChartsStatus(`Mostrando ${records.length} mediciones en ${chartRecords.length} puntos${filterText}.${allHint}`);
    diag.chartsLastLoad = formatTimestamp(Date.now()); diag.chartsCount = String(records.length); diag.chartsState = "OK"; updateDiagnostics();
  } catch (error) { console.error("Error charts:", error); setChartsStatus("Error al cargar historial.", true); diag.chartsState = "Error"; updateDiagnostics(); }
}

async function fetchCalibration() {
  try {
    const calibration = await fetchCollection(calibrationPath);
    state.calibration = calibration;
    updateCalibrationView();
  } catch (error) {
    console.error("Error calibration:", error);
    els.calibrationStatus.textContent = "Error cargando calibración";
  }
}

async function fetchHistory() {
  try {
    const response = await fetch(buildUrl(historyPath), { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const history = await response.json();
    renderHistory(normalizeFirebaseList(history));
    state.recentHistory = normalizeHistoryRecords(history).slice().reverse();
    updateDataQualityView();
  } catch (error) {
    console.error("Error history:", error);
    els.historyStatus.textContent = "Error cargando historial";
    els.historyStatus.classList.add("section-error");
    els.historyList.innerHTML = "";
  }
}

async function fetchEvents() {
  try {
    const response = await fetch(buildUrl(eventsPath), { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const events = await response.json();
    renderEvents(normalizeFirebaseList(events));
  } catch (error) {
    console.error("Error events:", error);
    els.eventsStatus.textContent = "Error cargando eventos";
    els.eventsStatus.classList.add("section-error");
    els.eventsList.innerHTML = "";
  }
}

async function sendRelayCommand(relayName, relayValue) {
  const payload = { modo: "manual", [relayName]: relayValue };
  const url = buildUrl(commandsPath);
  diag.lastUrl = url;

  try {
    const response = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    diag.lastPatchStatus = `HTTP ${response.status}`;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    updateDiagnostics();
    await fetchLatest();
  } catch (error) {
    console.error("Error al enviar comando:", error);
    setStatus("Sin conexión", "status-error");
    updateDiagnostics();
  }
}



async function handleDownload(path, format, baseName) {
  try {
    const data = await fetchCollection(path);
    const normalized = normalizeFirebaseList(data);
    if (!normalized.length) {
      els.downloadStatus.textContent = "Sin registros todavía";
      return;
    }
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    if (format === "csv") {
      const csv = jsonToCsv(normalized);
      downloadContent(`${baseName}-${stamp}.csv`, csv, "text/csv;charset=utf-8;");
    } else {
      downloadContent(`${baseName}-${stamp}.json`, JSON.stringify(normalized, null, 2), "application/json;charset=utf-8;");
    }
    els.downloadStatus.textContent = `Descarga generada: ${baseName.toUpperCase()} ${format.toUpperCase()}`;
  } catch (error) {
    console.error("Error de descarga:", error);
    els.downloadStatus.textContent = "Error al generar descarga";
  }
}

function countFirebaseRecords(data) {
  return data && typeof data === "object" ? Object.keys(data).length : 0;
}

function getCampaignName(config) {
  if (!config || typeof config !== "object") return null;
  return config.campaignName || config.campaign || config.crop || config.cultivo || null;
}

function getCampaignBackupFilename(date = new Date()) {
  const stamp = date.toISOString().slice(0, 16).replace("T", "_").replace(":", "-");
  return `backup_biosinergia_campaign_${stamp}.json`;
}

function summarizeConfig(config) {
  if (!config || typeof config !== "object") return null;
  return {
    mode: config.mode ?? config.modo ?? null,
    crop: config.crop ?? config.cultivo ?? null,
    sensorAmbientType: config.sensorAmbientType ?? null,
    co2Min: config.co2Min ?? null,
    co2Max: config.co2Max ?? null,
    humMin: config.humMin ?? null,
    humMax: config.humMax ?? null,
    tempMin: config.tempMin ?? null,
    tempMax: config.tempMax ?? null,
    timerEnabled: config.timer?.enabled ?? null,
    updatedAtWeb: config.updatedAtWeb ?? null,
    updatedFrom: config.updatedFrom ?? null
  };
}

function buildCampaignMetadata({ history, events, config, downloadedAt }) {
  return {
    deviceId: DEVICE_ID,
    downloadedAt,
    suggestedCampaignName: getCampaignName(config),
    historyCount: countFirebaseRecords(history),
    eventsCount: countFirebaseRecords(events),
    webVersion: WEB_VERSION || null
  };
}

function buildCampaignBackup({ latest, history, events, config, calibration, downloadedAt = new Date().toISOString() }) {
  return {
    latest: latest ?? null,
    history: history ?? null,
    events: events ?? null,
    config: config ?? null,
    calibration: calibration ?? null,
    metadata: buildCampaignMetadata({ history, events, config, downloadedAt })
  };
}

async function fetchCampaignBackupData() {
  const [latest, history, events, config, calibration] = await Promise.all([
    fetchCollection(latestPath),
    fetchCollection(historyDownloadPath),
    fetchCollection(eventsDownloadPath),
    fetchCollection(configPath),
    fetchCollection(calibrationPath)
  ]);
  return buildCampaignBackup({ latest, history, events, config, calibration });
}

async function downloadFullCampaignBackup() {
  const backup = await fetchCampaignBackupData();
  downloadContent(getCampaignBackupFilename(new Date(backup.metadata.downloadedAt)), JSON.stringify(backup, null, 2), "application/json;charset=utf-8;");
  els.campaignStatus.textContent = `Backup completo descargado: ${backup.metadata.historyCount} mediciones y ${backup.metadata.eventsCount} eventos.`;
  return backup;
}

function getHistoryDateRange(history) {
  const records = normalizeHistoryRecords(history).filter((record) => record.date instanceof Date && !Number.isNaN(record.date.getTime()));
  if (!records.length) return { first: null, last: null };
  return { first: records[0].date.getTime(), last: records[records.length - 1].date.getTime() };
}

function updateCampaignSummaryView(stats = state.campaignStats) {
  els.campaignHistoryCount.textContent = String(stats.historyCount ?? 0);
  els.campaignEventsCount.textContent = String(stats.eventsCount ?? 0);
  els.campaignFirstReading.textContent = stats.firstReading ? formatTimestamp(stats.firstReading) : "--";
  els.campaignLastReading.textContent = stats.lastReading ? formatTimestamp(stats.lastReading) : "--";
}

async function refreshCampaignSummary() {
  try {
    const [history, events] = await Promise.all([
      fetchCollection(historyDownloadPath),
      fetchCollection(eventsDownloadPath)
    ]);
    const range = getHistoryDateRange(history);
    state.campaignStats = {
      historyCount: countFirebaseRecords(history),
      eventsCount: countFirebaseRecords(events),
      firstReading: range.first,
      lastReading: range.last
    };
    updateCampaignSummaryView();
  } catch (error) {
    console.error("Error resumen campaña:", error);
    els.campaignStatus.textContent = "No se pudo actualizar el contador de campaña.";
  }
}

async function deleteFirebasePath(path) {
  const response = await fetch(buildUrl(path), { method: "DELETE", cache: "no-store" });
  diag.lastPatchStatus = `DELETE HTTP ${response.status}`;
  updateDiagnostics();
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
}

async function createCampaignStartedEvent(config) {
  const createdAtWeb = new Date().toISOString();
  const event = {
    type: "CAMPAIGN_STARTED",
    source: "dashboard_admin",
    reason: "Inicio manual de nueva campaña desde Admin",
    createdAtWeb,
    timestamp: Date.now(),
    deviceId: DEVICE_ID,
    configSnapshot: summarizeConfig(config)
  };
  const response = await fetch(buildUrl(eventsDownloadPath), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
    cache: "no-store"
  });
  diag.lastPatchStatus = `POST HTTP ${response.status}`;
  updateDiagnostics();
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json();
}

async function startNewCampaign() {
  const warning = "Esta acción borra el historial y los eventos guardados en Firebase para comenzar una nueva campaña. La configuración, calibración y comandos se conservarán. Descargá un backup antes de continuar.\n\nEscribí BORRAR para continuar:";
  const confirmation = window.prompt(warning, "");
  if (confirmation !== "BORRAR") {
    els.campaignStatus.textContent = "Operación cancelada: no se escribió BORRAR exactamente.";
    return;
  }

  els.startNewCampaign.disabled = true;
  els.downloadFullBackup.disabled = true;
  els.campaignResultList.hidden = true;
  els.campaignStatus.textContent = "Generando backup completo antes de borrar…";

  try {
    const backup = await downloadFullCampaignBackup();
    els.campaignStatus.textContent = "Backup descargado. Borrando history y events…";
    await deleteFirebasePath(historyDownloadPath);
    await deleteFirebasePath(eventsDownloadPath);
    await createCampaignStartedEvent(backup.config);
    els.campaignStatus.textContent = "Nueva campaña iniciada.";
    els.campaignResultList.hidden = false;
    await Promise.all([fetchHistory(), fetchEvents(), refreshCampaignSummary()]);
  } catch (error) {
    console.error("Error al iniciar nueva campaña:", error);
    els.campaignStatus.textContent = "Advertencia: no se inició la nueva campaña porque falló el backup o el borrado seguro.";
  } finally {
    els.startNewCampaign.disabled = false;
    els.downloadFullBackup.disabled = false;
  }
}

function getSensorCalibrationMeta(sensorKey) {
  const map = {
    temperature: { raw: toNumberOrNull((state.latest || {}).temperaturaRaw ?? (state.latest || {}).temperatura), calibrated: toNumberOrNull((state.latest || {}).temperatura), ref: toNumberOrNull(els.temperatureRef.value), min: -10, max: 60, offsetField: "temperatureOffset", previewEl: els.temperaturePreview, errorEl: els.temperatureCalibrationError, unit: "°C" },
    humidity: { raw: toNumberOrNull((state.latest || {}).humedadAmbienteRaw ?? (state.latest || {}).humedadAmbiente), calibrated: toNumberOrNull((state.latest || {}).humedadAmbiente), ref: toNumberOrNull(els.humidityRef.value), min: 0, max: 100, offsetField: "humidityOffset", previewEl: els.humidityPreview, errorEl: els.humidityCalibrationError, unit: "%" },
    co2: { raw: toNumberOrNull((state.latest || {}).co2Raw ?? (state.latest || {}).co2), calibrated: toNumberOrNull((state.latest || {}).co2), ref: toNumberOrNull(els.co2Ref.value), min: 300, max: 10000, offsetField: "co2Offset", previewEl: els.co2Preview, errorEl: els.co2CalibrationError, unit: "ppm" }
  };
  return map[sensorKey];
}
function calculateSensorCalibration(sensorKey){
  const meta=getSensorCalibrationMeta(sensorKey); if(!meta) return;
  meta.errorEl.textContent="";
  if(meta.raw===null){ meta.errorEl.textContent="No hay lectura válida para calibrar este sensor."; meta.previewEl.textContent="Sin cálculo."; return; }
  if(meta.ref===null){ meta.errorEl.textContent="Ingresa un valor de referencia válido."; return; }
  if(meta.ref<meta.min||meta.ref>meta.max){ meta.errorEl.textContent=`Referencia fuera de rango (${meta.min} a ${meta.max} ${meta.unit}).`; return; }
  const offset=Number((meta.ref-meta.raw).toFixed(3));
  if(!Number.isFinite(offset)){ meta.errorEl.textContent="No se pudo calcular un offset válido."; return; }
  state.pendingCalibrationBySensor[sensorKey]={raw:meta.raw,reference:meta.ref,offset,expectedCalibrated:Number((meta.raw+offset).toFixed(3))};
  const p=state.pendingCalibrationBySensor[sensorKey];
  meta.previewEl.textContent=`Raw: ${p.raw} ${meta.unit} · Referencia: ${p.reference} ${meta.unit} · Offset calculado: ${p.offset} · ${sensorKey==="co2"?"CO2":"Valor"} calibrado esperado: ${p.expectedCalibrated} ${meta.unit}`;
}
async function patchCalibration(payload, label){
  const response = await fetch(buildUrl(calibrationPath), { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  diag.lastPatchStatus=`HTTP ${response.status}`; diag.calibrationPatchStatus=`${label}: HTTP ${response.status}`;
  if(!response.ok) throw new Error(`HTTP ${response.status}`);
}
async function saveSensorCalibration(sensorKey){
  const meta=getSensorCalibrationMeta(sensorKey); const pending=state.pendingCalibrationBySensor[sensorKey];
  if(!pending){ meta.errorEl.textContent="Primero calcula el offset."; return; }
  const now=new Date().toISOString();
  const fromMap={temperature:"dashboard_calibration_temperature",humidity:"dashboard_calibration_humidity",co2:"dashboard_calibration_co2"};
  const payload={enabled:true,method:"software_offset",[meta.offsetField]:pending.offset,updatedAtWeb:now,updatedFrom:fromMap[sensorKey]};
  try{ await patchCalibration(payload,`calibración ${sensorKey}`); diag.calibrationSensor=sensorKey; diag.calibrationUpdatedAt=now; els.calibrationStatus.textContent=`Calibración de ${sensorKey} guardada`; updateDiagnostics(); await fetchCalibration(); }
  catch(e){ console.error(e); meta.errorEl.textContent="Error guardando calibración."; }
}
async function resetSensorCalibration(sensorKey){
  const meta=getSensorCalibrationMeta(sensorKey); const now=new Date().toISOString();
  const fromMap={temperature:"dashboard_reset_temperature",humidity:"dashboard_reset_humidity",co2:"dashboard_reset_co2"};
  try{ await patchCalibration({[meta.offsetField]:0,updatedAtWeb:now,updatedFrom:fromMap[sensorKey]},`reset ${sensorKey}`); diag.calibrationSensor=`reset_${sensorKey}`; diag.calibrationUpdatedAt=now; els.calibrationStatus.textContent=`Offset de ${sensorKey} reseteado`; updateDiagnostics(); await fetchCalibration(); }
  catch(e){ console.error(e); meta.errorEl.textContent="Error reseteando calibración."; }
}
async function enableCalibration(){ try{ await patchCalibration({enabled:true,method:"software_offset"},"activar calibración"); els.calibrationStatus.textContent="Calibración activada"; updateDiagnostics(); await fetchCalibration(); } catch(e){ els.calibrationStatus.textContent="Error activando calibración"; }}
async function disableCalibration() {
  try {
    await patchCalibration({ enabled: false },"desactivar calibración");
    els.calibrationStatus.textContent = "Calibración desactivada";
    updateDiagnostics();
    await fetchCalibration();
  } catch (error) {
    console.error("Error desactivando calibración:", error);
    els.calibrationStatus.textContent = "Error al desactivar calibración";
  }
}


const timerDefaults = {
  enabled: true,
  mode: "cycle",
  timezone: "America/Argentina/Tucuman",
  mutualExclusion: true,
  delayBetweenActuatorsSec: 30,
  fallbackIfSensorsInvalid: true,
  humidifier: {
    enabled: true,
    defaultCycle: { onSec: 120, offMin: 42, onMinUi: 2, offMinUi: 40, offMinUiSemantics: "off_duration" },
    windows: [
      { name: "Horas de mayor calor", start: "11:00", end: "18:00", onSec: 45, offMin: 10 },
      { name: "Noche", start: "18:00", end: "11:00", onSec: 30, offMin: 20 }
    ]
  },
  ventilation: {
    enabled: true,
    defaultCycle: { onSec: 60, offMin: 31, onMinUi: 1, offMinUi: 30, offMinUiSemantics: "off_duration" },
    windows: [
      { name: "Horas de mayor calor", start: "11:00", end: "18:00", onSec: 60, offMin: 15 },
      { name: "Noche", start: "18:00", end: "11:00", onSec: 45, offMin: 25 }
    ]
  }
};

function setSelectBoolean(el, value) {
  if (el) el.value = value === false ? "false" : "true";
}

function readSelectBoolean(el) {
  return el?.value === "true";
}

function setInputValue(el, value) {
  if (el) el.value = value ?? "";
}

function getTimerMode(configMode) {
  return ["manual", "auto", "timer"].includes(configMode) ? configMode : "manual";
}

function updateTimerVisibility(mode) {
  const visible = mode === "timer" || els.modeSelect?.value === "timer";
  if (els.timerConfigSection) els.timerConfigSection.hidden = !visible;
}

function getDefaultCycleMinutes(cycle = {}, fallback = {}) {
  const onMin = toNumberOrNull(cycle.onMinUi) ?? secondsToMinutes(cycle.onSec) ?? secondsToMinutes(fallback.onSec) ?? 0;
  const explicitlyOffDuration = cycle.offMinUiSemantics === "off_duration";
  const fallbackOnMin = secondsToMinutes(fallback.onSec) ?? 0;
  const fallbackOff = fallback.offMinUiSemantics === "off_duration"
    ? (toNumberOrNull(fallback.offMinUi) ?? Math.max(0, (toNumberOrNull(fallback.offMin) ?? 0) - fallbackOnMin))
    : Math.max(0, (toNumberOrNull(fallback.offMin) ?? 0) - fallbackOnMin);
  const legacyInterval = toNumberOrNull(cycle.offMin);
  const offMin = explicitlyOffDuration
    ? (toNumberOrNull(cycle.offMinUi) ?? (legacyInterval === null ? fallbackOff : Math.max(0, legacyInterval - onMin)))
    : (legacyInterval === null ? fallbackOff : Math.max(0, legacyInterval - onMin));
  return { onMin, offMin };
}
function eventBoolean(value) {
  if (value === true || value === 1 || value === "1" || String(value).toLowerCase() === "on" || String(value).toLowerCase() === "true") return true;
  if (value === false || value === 0 || value === "0" || String(value).toLowerCase() === "off" || String(value).toLowerCase() === "false") return false;
  return null;
}
function formatDurationSeconds(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  if (total < 60) return `${total} s`;
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return secs ? `${minutes} min ${secs} s` : `${minutes} min`;
}
function buildActuatorEventTimeline(events, field, minTime, maxTime) {
  const changes = events
    .filter((event) => eventMatchesActuator(event, field) && eventBoolean(event.to) !== null)
    .sort((a, b) => a.timestamp - b.timestamp);
  if (!changes.length) return { records: [], intervals: [], usedEvents: false };
  const intervals = [];
  let activeStart = null;
  let activeMode = null;
  changes.forEach((event) => {
    const nextState = eventBoolean(event.to);
    if (nextState && activeStart === null) {
      activeStart = event.timestamp;
      activeMode = event.mode;
    } else if (!nextState && activeStart !== null) {
      intervals.push({ start: activeStart, end: event.timestamp, mode: event.mode || activeMode, open: false });
      activeStart = null;
      activeMode = null;
    }
  });
  if (activeStart !== null) intervals.push({ start: activeStart, end: maxTime, mode: activeMode, open: true });
  const overlapping = intervals.filter((interval) => interval.end >= minTime && interval.start <= maxTime);
  const activeAtMin = overlapping.find((interval) => interval.start <= minTime && interval.end >= minTime);
  const records = [{ date: new Date(minTime), [field]: activeAtMin ? 1 : 0, mode: activeAtMin?.mode ?? null, activation: activeAtMin ? { ...activeAtMin, end: Math.min(activeAtMin.end, maxTime) } : null }];
  overlapping.forEach((interval) => {
    const visibleStart = Math.max(interval.start, minTime);
    const visibleEnd = Math.min(interval.end, maxTime);
    const activation = { ...interval, end: visibleEnd };
    if (visibleStart > minTime) records.push({ date: new Date(visibleStart), [field]: 1, mode: interval.mode, activation });
    records.push({ date: new Date(visibleEnd), [field]: interval.open && visibleEnd === maxTime ? 1 : 0, mode: interval.mode, activation });
  });
  if (records.at(-1)?.date?.getTime() < maxTime) records.push({ date: new Date(maxTime), [field]: 0, mode: null });
  records.sort((a, b) => a.date.getTime() - b.date.getTime() || (b[field] - a[field]));
  return { records, intervals: overlapping, usedEvents: true };
}
function actuatorStats(timeline, fallbackRecords, field, minTime, maxTime) {
  if (timeline.usedEvents) {
    const durations = timeline.intervals.map((interval) => (Math.min(interval.end, maxTime) - Math.max(interval.start, minTime)) / 1000).filter((value) => value >= 0);
    const starts = timeline.intervals.filter((interval) => interval.start >= minTime && interval.start <= maxTime);
    return {
      activations: starts.length,
      totalSec: durations.reduce((sum, value) => sum + value, 0),
      averageSec: summarize(durations),
      lastStart: timeline.intervals.length ? Math.max(...timeline.intervals.map((interval) => interval.start)) : null,
      source: "eventos exactos"
    };
  }
  const durations = getOnDurations(fallbackRecords, field);
  const starts = getActivationStarts(fallbackRecords, field);
  return { activations: starts.length, totalSec: durations.reduce((sum, value) => sum + value, 0), averageSec: summarize(durations), lastStart: starts.at(-1) ?? null, source: "historial de mediciones" };
}
function renderActuatorPeriodStats(element, stats) {
  if (!element) return;
  element.innerHTML = `
    <div><span>Activaciones</span><strong>${stats.activations}</strong></div>
    <div><span>Tiempo ON</span><strong>${formatDurationSeconds(stats.totalSec)}</strong></div>
    <div><span>Promedio ON</span><strong>${stats.averageSec === null ? "--" : formatDurationSeconds(stats.averageSec)}</strong></div>
    <div><span>Último inicio</span><strong>${stats.lastStart ? formatTimestamp(stats.lastStart) : "--"}</strong></div>
    <small>Fuente: ${stats.source}</small>`;
}

function updateTimerMutualNote() {
  const bothEnabled = readSelectBoolean(els.timerHumidifierEnabled) && readSelectBoolean(els.timerVentilationEnabled);
  const mutualEnabled = readSelectBoolean(els.timerMutualExclusion);
  if (!els.timerMutualNote) return;
  els.timerMutualNote.hidden = false;
  els.timerMutualNote.textContent = bothEnabled && !mutualEnabled
    ? "Advertencia: ambos equipos podrían funcionar al mismo tiempo."
    : "Humidificador y ventilación no funcionarán al mismo tiempo.";
}

function updateTimerSummaries() {
  const humidifierOn = parseMinutesInput(els.timerHumidifierDefaultOnSec?.value);
  const humidifierOff = parseMinutesInput(els.timerHumidifierDefaultOffMin?.value);
  const ventilationOn = parseMinutesInput(els.timerVentilationDefaultOnSec?.value);
  const ventilationOff = parseMinutesInput(els.timerVentilationDefaultOffMin?.value);
  const delay = parseMinutesInput(els.timerDelayBetweenActuatorsSec?.value);
  const humidifierText = humidifierOn !== null && humidifierOff !== null
    ? `${formatDurationFromMinutes(humidifierOn)} encendido → ${formatDurationFromMinutes(humidifierOff)} apagado → repetir.`
    : "Ingresá los minutos del humidificador para ver el resumen.";
  const ventilationText = ventilationOn !== null && ventilationOff !== null
    ? `${formatDurationFromMinutes(ventilationOn)} encendida → ${formatDurationFromMinutes(ventilationOff)} apagada → repetir.`
    : "Ingresá los minutos de ventilación para ver el resumen.";
  const delayText = delay !== null
    ? `Entre un equipo y otro habrá una pausa de ${formatDurationFromMinutes(delay)}.`
    : "Ingresá la pausa entre equipos para ver el resumen.";
  els.timerHumidifierSummary.textContent = humidifierText;
  els.timerVentilationSummary.textContent = ventilationText;
  els.timerDelaySummary.textContent = delayText;
  const renderCycleIndicator = (element, onMin, offMin, active) => {
    if (!element || onMin === null || offMin === null) return;
    const total = Math.max(onMin + offMin, 0.1);
    const onWidth = Math.max(5, Math.min(95, (onMin / total) * 100));
    element.innerHTML = `<span class="cycle-on ${active ? "is-current" : ""}" style="width:${onWidth}%">ON</span><span class="cycle-off ${active ? "" : "is-current"}" style="width:${100 - onWidth}%">OFF</span>`;
  };
  renderCycleIndicator(els.timerHumidifierCycleIndicator, humidifierOn, humidifierOff, state.latest?.timerHumidifierActive === true);
  renderCycleIndicator(els.timerVentilationCycleIndicator, ventilationOn, ventilationOff, state.latest?.timerVentilationActive === true);
  if (els.timerCompactSummary) {
    const exclusion = readSelectBoolean(els.timerMutualExclusion) ? "activada" : "desactivada";
    els.timerCompactSummary.innerHTML = `
      <p><strong>Humidificador:</strong> ${humidifierOn !== null && humidifierOff !== null ? `${formatMinutesValue(humidifierOn)} min ON → ${formatMinutesValue(humidifierOff)} min OFF` : "--"}</p>
      <p><strong>Ventilación:</strong> ${ventilationOn !== null && ventilationOff !== null ? `${formatMinutesValue(ventilationOn)} min ON → ${formatMinutesValue(ventilationOff)} min OFF` : "--"}</p>
      <p><strong>Pausa:</strong> ${delay !== null ? `${formatMinutesValue(delay)} min` : "--"}</p>
      <p><strong>Exclusión mutua:</strong> ${exclusion}</p>
    `;
  }
  updateTimerMutualNote();
}

function hydrateTimerForm(timer = {}) {
  const merged = {
    ...timerDefaults,
    ...timer,
    humidifier: {
      ...timerDefaults.humidifier,
      ...(timer.humidifier || {}),
      defaultCycle: { ...timerDefaults.humidifier.defaultCycle, ...((timer.humidifier || {}).defaultCycle || {}) },
      windows: (timer.humidifier || {}).windows || timerDefaults.humidifier.windows
    },
    ventilation: {
      ...timerDefaults.ventilation,
      ...(timer.ventilation || {}),
      defaultCycle: { ...timerDefaults.ventilation.defaultCycle, ...((timer.ventilation || {}).defaultCycle || {}) },
      windows: (timer.ventilation || {}).windows || timerDefaults.ventilation.windows
    }
  };
  const humidifierDay = merged.humidifier.windows?.[0] || timerDefaults.humidifier.windows[0];
  const humidifierNight = merged.humidifier.windows?.[1] || timerDefaults.humidifier.windows[1];
  const ventilationDay = merged.ventilation.windows?.[0] || timerDefaults.ventilation.windows[0];
  const ventilationNight = merged.ventilation.windows?.[1] || timerDefaults.ventilation.windows[1];
  const humidifierDefault = getDefaultCycleMinutes((timer.humidifier || {}).defaultCycle || {}, timerDefaults.humidifier.defaultCycle);
  const ventilationDefault = getDefaultCycleMinutes((timer.ventilation || {}).defaultCycle || {}, timerDefaults.ventilation.defaultCycle);
  const delayMinutes = toNumberOrNull(merged.delayBetweenActuatorsMinUi) ?? secondsToMinutes(merged.delayBetweenActuatorsSec) ?? secondsToMinutes(timerDefaults.delayBetweenActuatorsSec);

  setSelectBoolean(els.timerEnabled, merged.enabled);
  setInputValue(els.timerMode, "cycle");
  setInputValue(els.timerTimezone, merged.timezone || timerDefaults.timezone);
  setSelectBoolean(els.timerMutualExclusion, true);
  setInputValue(els.timerDelayBetweenActuatorsSec, formatMinutesValue(delayMinutes));
  setSelectBoolean(els.timerHumidifierEnabled, merged.humidifier.enabled);
  setInputValue(els.timerHumidifierDefaultOnSec, formatMinutesValue(humidifierDefault.onMin));
  setInputValue(els.timerHumidifierDefaultOffMin, formatMinutesValue(humidifierDefault.offMin));
  setInputValue(els.timerHumidifierDayStart, humidifierDay.start);
  setInputValue(els.timerHumidifierDayEnd, humidifierDay.end);
  setInputValue(els.timerHumidifierDayOnSec, humidifierDay.onSec);
  setInputValue(els.timerHumidifierDayOffMin, humidifierDay.offMin);
  setInputValue(els.timerHumidifierNightOnSec, humidifierNight.onSec);
  setInputValue(els.timerHumidifierNightOffMin, humidifierNight.offMin);
  setSelectBoolean(els.timerVentilationEnabled, merged.ventilation.enabled);
  setInputValue(els.timerVentilationDefaultOnSec, formatMinutesValue(ventilationDefault.onMin));
  setInputValue(els.timerVentilationDefaultOffMin, formatMinutesValue(ventilationDefault.offMin));
  setInputValue(els.timerVentilationDayStart, ventilationDay.start);
  setInputValue(els.timerVentilationDayEnd, ventilationDay.end);
  setInputValue(els.timerVentilationDayOnSec, ventilationDay.onSec);
  setInputValue(els.timerVentilationDayOffMin, ventilationDay.offMin);
  setInputValue(els.timerVentilationNightOnSec, ventilationNight.onSec);
  setInputValue(els.timerVentilationNightOffMin, ventilationNight.offMin);
  updateTimerSummaries();
}

function readTimerNumber(id, min, max, label) {
  const value = toNumberOrNull(els[id]?.value);
  if (value === null || value < min || value > max) {
    throw new Error(`${label} debe estar entre ${min} y ${max}.`);
  }
  return value;
}

function readTimerMinutes(id, min, max) {
  const value = parseMinutesInput(els[id]?.value);
  if (value === null || value < min || value > max) {
    throw new Error("Ingresá un tiempo válido en minutos. Podés usar decimales, por ejemplo 0,5.");
  }
  return value;
}

function readTimerTime(id, label) {
  const value = (els[id]?.value || "").trim();
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new Error(`${label} debe tener formato HH:MM.`);
  }
  return value;
}

function applyTimerPreset(preset) {
  setSelectBoolean(els.timerHumidifierEnabled, preset.humidifier.enabled);
  setInputValue(els.timerHumidifierDefaultOnSec, preset.humidifier.onMin);
  setInputValue(els.timerHumidifierDefaultOffMin, preset.humidifier.offMin);
  setSelectBoolean(els.timerVentilationEnabled, preset.ventilation.enabled);
  setInputValue(els.timerVentilationDefaultOnSec, preset.ventilation.onMin);
  setInputValue(els.timerVentilationDefaultOffMin, preset.ventilation.offMin);
  setSelectBoolean(els.timerMutualExclusion, preset.mutualExclusion);
  setInputValue(els.timerDelayBetweenActuatorsSec, preset.delayMin);
  updateTimerSummaries();
  els.timerStatus.textContent = "Valores cargados en pantalla. Revisá y guardá para enviarlos a Firebase.";
}

function useTimerTestValues() {
  applyTimerPreset({
    humidifier: { enabled: true, onMin: "0,25", offMin: "1" },
    ventilation: { enabled: true, onMin: "0,25", offMin: "1,5" },
    mutualExclusion: true,
    delayMin: "0,1"
  });
}

function useTimerRecommendedValues() {
  applyTimerPreset({
    humidifier: { enabled: true, onMin: "2", offMin: "40" },
    ventilation: { enabled: true, onMin: "1", offMin: "30" },
    mutualExclusion: true,
    delayMin: "0,5"
  });
}

function buildTimerPayload() {
  const humidifierOnMin = readTimerMinutes("timerHumidifierDefaultOnSec", 0.1, 10);
  const humidifierOffMin = readTimerMinutes("timerHumidifierDefaultOffMin", 0.1, 240);
  const ventilationOnMin = readTimerMinutes("timerVentilationDefaultOnSec", 0.1, 10);
  const ventilationOffMin = readTimerMinutes("timerVentilationDefaultOffMin", 0.1, 240);
  const delayBetweenActuatorsMin = readTimerMinutes("timerDelayBetweenActuatorsSec", 0, 10);
  const humidifierDayStart = readTimerTime("timerHumidifierDayStart", "Franja día/calor inicio humidificador");
  const humidifierDayEnd = readTimerTime("timerHumidifierDayEnd", "Franja día/calor fin humidificador");
  const ventilationDayStart = readTimerTime("timerVentilationDayStart", "Franja día/calor inicio ventilación");
  const ventilationDayEnd = readTimerTime("timerVentilationDayEnd", "Franja día/calor fin ventilación");
  return {
    enabled: readSelectBoolean(els.timerEnabled),
    mode: "cycle",
    timezone: (els.timerTimezone?.value || timerDefaults.timezone).trim() || timerDefaults.timezone,
    mutualExclusion: true,
    delayBetweenActuatorsSec: minutesToSeconds(delayBetweenActuatorsMin),
    delayBetweenActuatorsMinUi: delayBetweenActuatorsMin,
    uiCycleSemantics: "on_off_duration",
    fallbackIfSensorsInvalid: true,
    humidifier: {
      enabled: readSelectBoolean(els.timerHumidifierEnabled),
      defaultCycle: {
        onSec: minutesToSeconds(humidifierOnMin),
        offMin: humidifierOnMin + humidifierOffMin,
        onMinUi: humidifierOnMin,
        offMinUi: humidifierOffMin,
        offMinUiSemantics: "off_duration"
      },
      windows: [
        {
          name: "Horas de mayor calor",
          start: humidifierDayStart,
          end: humidifierDayEnd,
          onSec: readTimerNumber("timerHumidifierDayOnSec", 5, 600, "Encendido día/calor humidificador"),
          offMin: readTimerNumber("timerHumidifierDayOffMin", 1, 240, "Repetición día/calor humidificador")
        },
        {
          name: "Noche",
          start: humidifierDayEnd,
          end: humidifierDayStart,
          onSec: readTimerNumber("timerHumidifierNightOnSec", 5, 600, "Encendido noche humidificador"),
          offMin: readTimerNumber("timerHumidifierNightOffMin", 1, 240, "Repetición noche humidificador")
        }
      ]
    },
    ventilation: {
      enabled: readSelectBoolean(els.timerVentilationEnabled),
      defaultCycle: {
        onSec: minutesToSeconds(ventilationOnMin),
        offMin: ventilationOnMin + ventilationOffMin,
        onMinUi: ventilationOnMin,
        offMinUi: ventilationOffMin,
        offMinUiSemantics: "off_duration"
      },
      windows: [
        {
          name: "Horas de mayor calor",
          start: ventilationDayStart,
          end: ventilationDayEnd,
          onSec: readTimerNumber("timerVentilationDayOnSec", 5, 600, "Encendido día/calor ventilación"),
          offMin: readTimerNumber("timerVentilationDayOffMin", 1, 240, "Repetición día/calor ventilación")
        },
        {
          name: "Noche",
          start: ventilationDayEnd,
          end: ventilationDayStart,
          onSec: readTimerNumber("timerVentilationNightOnSec", 5, 600, "Encendido noche ventilación"),
          offMin: readTimerNumber("timerVentilationNightOffMin", 1, 240, "Repetición noche ventilación")
        }
      ]
    },
    updatedAtWeb: new Date().toISOString(),
    updatedFrom: "dashboard_timer_simple_minutes"
  };
}

async function saveTimerConfig() {
  try {
    const payload = buildTimerPayload();
    const response = await fetch(buildUrl(timerConfigPath), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    diag.timerPatchStatus = `HTTP ${response.status}`;
    diag.lastPatchStatus = `timer HTTP ${response.status}`;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    els.timerStatus.textContent = "Configuración timer guardada correctamente";
    diag.timerConfigured = payload.enabled ? "Sí" : "No";
    diag.timerUpdatedAt = payload.updatedAtWeb;
    updateDiagnostics();
    await fetchConfig();
  } catch (error) {
    console.error("Error guardando timer:", error);
    diag.timerPatchStatus = "Error";
    els.timerStatus.textContent = error.message || "Error guardando configuración timer";
    updateDiagnostics();
  }
}

const setpointFields = ["co2Min","co2Max","humMin","humMax","tempMin","tempMax","tempCritical","minHumidifierOnSec","minHumidifierOffSec","minVentilationOnSec","minVentilationOffSec","delayAfterVentilationSec","mutualExclusion","crop"];

const recommendedSetpoints = {
  humMin: 80,
  humMax: 95,
  co2Min: 850,
  co2Max: 1100,
  tempMin: 16,
  tempMax: 21,
  tempCritical: 24,
  minHumidifierOnSec: 29,
  minHumidifierOffSec: 30,
  minVentilationOnSec: 60,
  minVentilationOffSec: 60,
  delayAfterVentilationSec: 30,
  mutualExclusion: true,
  crop: "Melena de León"
};
const integerSetpointFields = ["minHumidifierOnSec","minHumidifierOffSec","minVentilationOnSec","minVentilationOffSec","delayAfterVentilationSec"];

function getSetpointFormValues() {
  const values = {};
  setpointFields.forEach((field) => {
    if (!els[field]) return;
    if (field === "crop") values[field] = els[field].value.trim();
    else if (field === "mutualExclusion") values[field] = els[field].value === "true";
    else values[field] = toNumberOrNull(els[field].value);
  });
  return values;
}

function fillSetpointForm(values = {}) {
  setpointFields.forEach((field) => {
    if (!els[field]) return;
    if (field === "mutualExclusion") els[field].value = String(values[field] === true);
    else els[field].value = values[field] ?? "";
  });
  renderAutoSetpointsPreview();
}

function readSetpointNumber(values, field, fallback = "--") {
  const value = values[field];
  return value === null || value === undefined || Number.isNaN(value) ? fallback : value;
}

function validateAutoSetpoints(values = getSetpointFormValues()) {
  const warnings = [];
  const humMin = readSetpointNumber(values, "humMin", null);
  const humMax = readSetpointNumber(values, "humMax", null);
  const co2Min = readSetpointNumber(values, "co2Min", null);
  const co2Max = readSetpointNumber(values, "co2Max", null);
  const tempMin = readSetpointNumber(values, "tempMin", null);
  const tempMax = readSetpointNumber(values, "tempMax", null);
  const tempCritical = readSetpointNumber(values, "tempCritical", null);
  if (humMin !== null && humMax !== null && humMin >= humMax) warnings.push("La humedad mínima debe ser menor que la máxima.");
  if ((humMin !== null && (humMin < 0 || humMin > 100)) || (humMax !== null && (humMax < 0 || humMax > 100))) warnings.push("La humedad recomendada debe estar entre 0 y 100 %.");
  if (co2Min !== null && co2Min <= 0) warnings.push("El CO2 mínimo debe ser positivo.");
  if (co2Max !== null && co2Max <= 0) warnings.push("El CO2 máximo debe ser positivo.");
  if (co2Min !== null && co2Max !== null && co2Min >= co2Max) warnings.push("El CO2 mínimo debe ser menor que el máximo.");
  if (tempMin !== null && tempMax !== null && tempMin >= tempMax) warnings.push("La temperatura mínima debe ser menor que la máxima.");
  if (tempCritical !== null && tempMax !== null && tempCritical < tempMax) warnings.push("La temperatura crítica debe ser igual o mayor que la máxima.");
  integerSetpointFields.forEach((field) => {
    const value = readSetpointNumber(values, field, null);
    if (value !== null && value < 0) warnings.push("Los tiempos de funcionamiento deben ser iguales o mayores a 0 segundos.");
    if (value !== null && !Number.isInteger(value)) warnings.push("Los tiempos se redondearán a segundos enteros al guardar.");
  });
  return [...new Set(warnings)];
}

function renderAutoSetpointsPreview() {
  if (!els.autoSummaryChips && !els.autoBehaviorSummary && !els.autoValidationPanel) return;
  const values = getSetpointFormValues();
  const humMin = readSetpointNumber(values, "humMin");
  const humMax = readSetpointNumber(values, "humMax");
  const co2Min = readSetpointNumber(values, "co2Min");
  const co2Max = readSetpointNumber(values, "co2Max");
  const tempMin = readSetpointNumber(values, "tempMin");
  const tempMax = readSetpointNumber(values, "tempMax");
  const tempCritical = readSetpointNumber(values, "tempCritical");
  const humOn = readSetpointNumber(values, "minHumidifierOnSec");
  const humOff = readSetpointNumber(values, "minHumidifierOffSec");
  const ventOn = readSetpointNumber(values, "minVentilationOnSec");
  const ventOff = readSetpointNumber(values, "minVentilationOffSec");
  const ventDelay = readSetpointNumber(values, "delayAfterVentilationSec");
  const exclusion = values.mutualExclusion === true;
  if (els.autoSummaryChips) {
    els.autoSummaryChips.innerHTML = `
      <span class="auto-chip">Humedad ideal: ${humMin}–${humMax} %</span>
      <span class="auto-chip">CO2 ideal: ${co2Min}–${co2Max} ppm</span>
      <span class="auto-chip">Temperatura ideal: ${tempMin}–${tempMax} °C</span>
      <span class="auto-chip">Seguridad térmica: ventilación forzada a partir de ${tempCritical} °C</span>
      <span class="auto-chip">Humidificador: mínimo ${humOn} s encendido / ${humOff} s apagado</span>
      <span class="auto-chip">Ventilación: mínimo ${ventOn} s encendida / ${ventOff} s apagada</span>
      <span class="auto-chip">Exclusión mutua: ${exclusion ? "activada" : "desactivada"}</span>
    `;
  }
  if (els.autoBehaviorSummary) {
    els.autoBehaviorSummary.innerHTML = `
      <li>Si la humedad baja de ${humMin} %, el sistema intentará encender el humidificador.</li>
      <li>Si la humedad supera ${humMax} %, dejará de humidificar.</li>
      <li>Si el CO2 supera ${co2Max} ppm, el sistema podrá activar ventilación.</li>
      <li>Si la temperatura supera ${tempCritical} °C, se priorizará ventilación por seguridad.</li>
      <li>${exclusion ? "Humidificador y ventilación no funcionarán al mismo tiempo." : "Humidificador y ventilación podrán funcionar al mismo tiempo si la lógica lo permite."}</li>
      <li>La ventilación tendrá una pausa de ${ventDelay} segundos después de cada ciclo.</li>
    `;
  }
  const warnings = validateAutoSetpoints(values);
  if (els.autoValidationPanel && els.autoValidationList) {
    els.autoValidationPanel.hidden = warnings.length === 0;
    els.autoValidationList.innerHTML = warnings.map((warning) => `<li>${warning}</li>`).join("");
  }
}

function useRecommendedSetpoints() {
  fillSetpointForm(recommendedSetpoints);
  if (els.setpointsStatus) els.setpointsStatus.textContent = "Valores recomendados cargados. Revisá y guardá para aplicarlos.";
}

function restoreLoadedSetpoints() {
  if (!state.lastLoadedSetpoints) {
    if (els.setpointsStatus) els.setpointsStatus.textContent = "Todavía no hay una configuración cargada para restaurar.";
    return;
  }
  fillSetpointForm(state.lastLoadedSetpoints);
  if (els.setpointsStatus) els.setpointsStatus.textContent = "Última configuración cargada restaurada.";
}

function normalizeSetpointPayload(payload) {
  integerSetpointFields.forEach((field) => {
    if (payload[field] !== null && payload[field] !== undefined && !Number.isNaN(payload[field])) payload[field] = Math.round(payload[field]);
  });
  return payload;
}


function setManualControlsEnabled(enabled) {
  document.querySelectorAll("button[data-relay]").forEach((button) => {
    button.disabled = !enabled;
    button.classList.toggle("btn-disabled", !enabled);
  });
  const selectedMode = els.modeSelect?.value || (state.config || {}).mode;
  if (els.manualControlHint) els.manualControlHint.textContent = enabled ? "" : `${selectedMode === "timer" ? "Modo timer" : "Modo automático"} activo: los relés manuales están deshabilitados.`;
}

function renderAutomaticDecision() {
  if (!els.autoDecisionStatus) return;
  const latest = state.latest;
  const config = state.config;
  if (!latest || !config) {
    els.autoDecisionStatus.textContent = "Esperando datos suficientes.";
    return;
  }
  const mode = getTimerMode(config.mode);
  if (mode === "manual") {
    els.autoDecisionStatus.textContent = "Modo manual: los relés se controlan desde la web.";
    return;
  }
  if (mode === "timer") {
    els.autoDecisionStatus.textContent = "Modo timer: el ESP32 ejecuta autónomamente los ciclos simples guardados en Firebase.";
    return;
  }
  const co2 = toNumberOrNull(latest.co2);
  const co2Max = toNumberOrNull(config.co2Max);
  const hum = toNumberOrNull(latest.humedadAmbiente);
  const humMin = toNumberOrNull(config.humMin);
  if (co2 !== null && co2Max !== null && co2 >= co2Max) {
    els.autoDecisionStatus.textContent = "Automático: ventilando por CO2 alto.";
    return;
  }
  if (latest.relay2 === true) {
    els.autoDecisionStatus.textContent = "Automático: ventilación activa.";
    return;
  }
  if (hum !== null && humMin !== null && hum < humMin && latest.relay1 === true) {
    els.autoDecisionStatus.textContent = "Automático: humidificando por humedad baja.";
    return;
  }
  if (latest.relay1 === false && latest.relay2 === false) {
    els.autoDecisionStatus.textContent = "Automático: sistema en reposo.";
    return;
  }
  els.autoDecisionStatus.textContent = "Esperando datos suficientes.";
}

function buildTimerCompactLines(timer = {}) {
  const merged = {
    ...timerDefaults,
    ...timer,
    humidifier: {
      ...timerDefaults.humidifier,
      ...(timer.humidifier || {}),
      defaultCycle: { ...timerDefaults.humidifier.defaultCycle, ...((timer.humidifier || {}).defaultCycle || {}) }
    },
    ventilation: {
      ...timerDefaults.ventilation,
      ...(timer.ventilation || {}),
      defaultCycle: { ...timerDefaults.ventilation.defaultCycle, ...((timer.ventilation || {}).defaultCycle || {}) }
    }
  };
  const humidifier = getDefaultCycleMinutes((timer.humidifier || {}).defaultCycle || {}, timerDefaults.humidifier.defaultCycle);
  const ventilation = getDefaultCycleMinutes((timer.ventilation || {}).defaultCycle || {}, timerDefaults.ventilation.defaultCycle);
  const delay = toNumberOrNull(merged.delayBetweenActuatorsMinUi) ?? secondsToMinutes(merged.delayBetweenActuatorsSec) ?? 0;
  return {
    humidifier: `${formatMinutesValue(humidifier.onMin)} min encendido → ${formatMinutesValue(humidifier.offMin)} min apagado → repetir`,
    ventilation: `${formatMinutesValue(ventilation.onMin)} min encendida → ${formatMinutesValue(ventilation.offMin)} min apagada → repetir`,
    delay: `${formatMinutesValue(delay)} min`,
    exclusion: merged.mutualExclusion === true ? "activada" : "desactivada"
  };
}

function renderSetSummary() {
  if (!els.activeSetSummary) return;
  const config = state.config;
  if (!config) {
    els.activeSetSummary.innerHTML = "<p>Esperando configuración...</p>";
    return;
  }
  if (getTimerMode(config.mode) === "timer") {
    const timerLines = buildTimerCompactLines(config.timer || timerDefaults);
    els.activeSetSummary.innerHTML = `
      <p><strong>Timer:</strong></p>
      <p><strong>Humidificador:</strong> ${timerLines.humidifier}</p>
      <p><strong>Ventilación:</strong> ${timerLines.ventilation}</p>
      <p><strong>Pausa:</strong> ${timerLines.delay}</p>
      <p><strong>Exclusión mutua:</strong> ${timerLines.exclusion}</p>
    `;
    return;
  }
  const co2Min = formatValue(config.co2Min);
  const co2Max = formatValue(config.co2Max);
  const humMin = formatValue(config.humMin);
  const humMax = formatValue(config.humMax);
  const tempCritical = formatValue(config.tempCritical);
  const exclusion = config.mutualExclusion === true ? "Activada" : "Desactivada";
  els.activeSetSummary.innerHTML = `
    <p><strong>CO2:</strong> ${co2Min} – ${co2Max} ppm</p>
    <p><strong>Humedad:</strong> ${humMin} – ${humMax} %</p>
    <p><strong>Temperatura crítica:</strong> ${tempCritical} °C</p>
    <p><strong>Exclusión mutua:</strong> ${exclusion}</p>
  `;
}

function renderConfig(config) {
  if (!config || typeof config !== "object") {
    if (els.modeStatus) els.modeStatus.textContent = "Advertencia: no se pudo cargar config.json";
    if (els.setpointsStatus) els.setpointsStatus.textContent = "Advertencia: no se pudo cargar config.json";
    return;
  }
  const mode = getTimerMode(config.mode);
  if (els.currentMode) els.currentMode.value = mode;
  if (els.modeSelect) els.modeSelect.value = mode;
  if (els.modeStatus) els.modeStatus.textContent = `Modo actual: ${mode}`;
  setManualControlsEnabled(mode === "manual");
  if (els.timerConfigSection) hydrateTimerForm(config.timer || timerDefaults);
  updateTimerVisibility(mode);
  diag.timerConfigured = mode === "timer" ? "Sí" : "No";
  diag.timerUpdatedAt = config.timer?.updatedAtWeb || "--";
  updateDiagnostics();
  state.lastLoadedSetpoints = {};
  setpointFields.forEach((field) => { state.lastLoadedSetpoints[field] = config[field]; });
  fillSetpointForm(state.lastLoadedSetpoints);
  if (els.setpointsStatus) els.setpointsStatus.textContent = "Configuración automática lista para editar";
  if (els.sensorAmbientTypeSelect) renderSensorAmbientConfig();
  renderSetSummary();
  renderAutomaticDecision();
  if (els.overallStatusCard) renderHomeOverview();
  renderTimerRuntimeStatus();
}

async function fetchConfig() {
  try {
    const config = await fetchCollection(configPath);
    state.config = config;
    renderConfig(config);
  } catch (error) {
    console.error("Error config:", error);
    if (els.modeStatus) els.modeStatus.textContent = "Advertencia: config no disponible";
    if (els.setpointsStatus) els.setpointsStatus.textContent = "Advertencia: config no disponible";
  }
}

async function applyMode() {
  const mode = getTimerMode(els.modeSelect.value);
  const updatedAtWeb = mode === "timer" ? new Date().toISOString() : Date.now();
  try {
    const configPayload = { mode, updatedAtWeb, updatedFrom: mode === "timer" ? "dashboard_mode_timer" : "dashboard_mode" };
    const commandsPayload = { modo: mode };
    const [r1, r2] = await Promise.all([
      fetch(buildUrl(configPath), { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(configPayload) }),
      fetch(buildUrl(commandsPath), { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(commandsPayload) })
    ]);
    diag.lastPatchStatus = `config HTTP ${r1.status} · commands HTTP ${r2.status}`;
    if (!r1.ok || !r2.ok) throw new Error("Error actualizando modo");
    els.modeStatus.textContent = "Modo aplicado correctamente";
    updateDiagnostics();
    await fetchConfig();
    if (PAGE === "graficos") fetchAndRenderCharts();
  } catch (error) {
    console.error("Error aplicando modo:", error);
    els.modeStatus.textContent = "Error al aplicar modo";
  }
}

async function saveSetpoints() {
  const payload = normalizeSetpointPayload({ updatedAtWeb: Date.now(), updatedFrom: "dashboard_setpoints", ...getSetpointFormValues() });
  const warnings = validateAutoSetpoints(payload);
  if (warnings.length && els.setpointsStatus) els.setpointsStatus.textContent = "Configuración guardable con advertencias visibles.";
  try {
    const response = await fetch(buildUrl(configPath), { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    diag.lastPatchStatus = `HTTP ${response.status}`;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    els.setpointsStatus.textContent = "Configuración automática guardada correctamente";
    updateDiagnostics();
    await fetchConfig();
    if (PAGE === "graficos") fetchAndRenderCharts();
  } catch (error) {
    console.error("Error guardando setpoints:", error);
    els.setpointsStatus.textContent = "Error guardando configuración automática";
  }
}

on(els.downloadHistoryCsv, "click", () => handleDownload(historyDownloadPath, "csv", "history"));
on(els.downloadEventsCsv, "click", () => handleDownload(eventsDownloadPath, "csv", "events"));
on(els.downloadHistoryJson, "click", () => handleDownload(historyDownloadPath, "json", "history"));
on(els.downloadEventsJson, "click", () => handleDownload(eventsDownloadPath, "json", "events"));
on(els.downloadFullBackup, "click", () => downloadFullCampaignBackup().catch((error) => {
  console.error("Error backup completo:", error);
  els.campaignStatus.textContent = "Error al generar backup completo";
}));
on(els.startNewCampaign, "click", startNewCampaign);
on(els.calculateTemperature, "click", () => calculateSensorCalibration("temperature"));
on(els.calculateHumidity, "click", () => calculateSensorCalibration("humidity"));
on(els.calculateCo2, "click", () => calculateSensorCalibration("co2"));
on(els.saveTemperature, "click", () => saveSensorCalibration("temperature"));
on(els.saveHumidity, "click", () => saveSensorCalibration("humidity"));
on(els.saveCo2, "click", () => saveSensorCalibration("co2"));
on(els.resetTemperature, "click", () => resetSensorCalibration("temperature"));
on(els.resetHumidity, "click", () => resetSensorCalibration("humidity"));
on(els.resetCo2, "click", () => resetSensorCalibration("co2"));
on(els.requestCo2Reset, "click", requestCo2Reset);
on(els.enableCalibration, "click", enableCalibration);
on(els.disableCalibration, "click", disableCalibration);
on(els.saveSensorAmbientType, "click", saveSensorAmbientType);
on(els.applyMode, "click", applyMode);
on(els.modeSelect, "change", () => updateTimerVisibility(getTimerMode(els.modeSelect.value)));
on(els.timerMutualExclusion, "change", updateTimerSummaries);
on(els.timerHumidifierEnabled, "change", updateTimerSummaries);
on(els.timerVentilationEnabled, "change", updateTimerSummaries);
on(els.timerDelayBetweenActuatorsSec, "input", updateTimerSummaries);
on(els.timerHumidifierDefaultOnSec, "input", updateTimerSummaries);
on(els.timerHumidifierDefaultOffMin, "input", updateTimerSummaries);
on(els.timerVentilationDefaultOnSec, "input", updateTimerSummaries);
on(els.timerVentilationDefaultOffMin, "input", updateTimerSummaries);
on(els.useTimerTestValues, "click", useTimerTestValues);
on(els.useTimerRecommendedValues, "click", useTimerRecommendedValues);
on(els.saveTimerConfig, "click", saveTimerConfig);
on(els.saveSetpoints, "click", saveSetpoints);
on(els.useRecommendedSetpoints, "click", useRecommendedSetpoints);
on(els.restoreLoadedSetpoints, "click", restoreLoadedSetpoints);
setpointFields.forEach((field) => {
  on(els[field], field === "mutualExclusion" ? "change" : "input", renderAutoSetpointsPreview);
});
function setAnalysisFiltersOpen(open) {
  if (!hasElement("analysisFiltersBody")) return;
  els.analysisFiltersBody.hidden = !open;
  els.analysisFiltersToggle.setAttribute("aria-expanded", String(open));
  els.analysisFiltersToggle.classList.toggle("is-open", open);
}
function updateAnalysisFiltersSummary() {
  if (!hasElement("analysisFiltersSummary")) return;
  const range = els.chartRangeSelect?.selectedOptions?.[0]?.textContent || "Rango actual";
  const resolution = els.chartResolutionSelect?.selectedOptions?.[0]?.textContent || "datos crudos";
  const flags = [];
  if (shouldExcludeInvalidCo2()) flags.push("CO2 filtrado");
  if (shouldExcludeSuspectData()) flags.push("sospechosos ocultos");
  els.analysisFiltersSummary.textContent = `${range} · ${resolution.toLowerCase()}${flags.length ? ` · ${flags.join(" · ")}` : ""}`;
}
function refreshChartsFromControls() {
  updateAnalysisFiltersSummary();
  if (window.innerWidth <= 768) setAnalysisFiltersOpen(false);
  return fetchAndRenderCharts();
}
on(els.analysisFiltersToggle, "click", () => setAnalysisFiltersOpen(els.analysisFiltersBody.hidden));
on(els.hideAnalysisFilters, "click", () => setAnalysisFiltersOpen(false));
on(els.refreshCharts, "click", refreshChartsFromControls);
on(els.chartRangeSelect, "change", refreshChartsFromControls);
on(els.chartTickSelect, "change", refreshChartsFromControls);
on(els.chartResolutionSelect, "change", refreshChartsFromControls);
on(els.excludeInvalidCo2, "change", refreshChartsFromControls);
on(els.excludeSuspectData, "change", refreshChartsFromControls);
on(els.showRawData, "change", refreshChartsFromControls);

document.querySelectorAll("button[data-relay]").forEach((button) => {
  button.addEventListener("click", () => {
    const relay = button.dataset.relay;
    const value = button.dataset.value === "true";
    sendRelayCommand(relay, value);
  });
});

window.fetchHistory = fetchHistory;
window.fetchEvents = fetchEvents;
window.downloadHistoryCSV = () => handleDownload(historyDownloadPath, "csv", "history");
window.downloadEventsCSV = () => handleDownload(eventsDownloadPath, "csv", "events");
window.downloadHistoryJSON = () => handleDownload(historyDownloadPath, "json", "history");
window.downloadEventsJSON = () => handleDownload(eventsDownloadPath, "json", "events");

function initPage() {
  updateDiagnostics();
  if (PAGE === "home") {
    runEvery(fetchLatest, refreshMs);
    runEvery(fetchHistory, historyRefreshMs);
    runEvery(fetchConfig, historyRefreshMs);
    runEvery(fetchCalibration, historyRefreshMs);
    setInterval(updateReadingAge, 1000);
    setInterval(renderTimerRuntimeStatus, 1000);
    return;
  }
  if (PAGE === "graficos") {
    updateAnalysisFiltersSummary();
    fetchConfig().then(fetchAndRenderCharts);
    setInterval(fetchConfig, historyRefreshMs);
    setInterval(fetchAndRenderCharts, chartsRefreshMs);
    return;
  }
  if (PAGE === "calibracion") {
    runEvery(fetchLatest, refreshMs);
    runEvery(fetchCalibration, historyRefreshMs);
    runEvery(fetchConfig, historyRefreshMs);
    setInterval(updateReadingAge, 1000);
    return;
  }
  if (PAGE === "configuracion") {
    runEvery(fetchConfig, historyRefreshMs);
    runEvery(fetchLatest, refreshMs);
    setInterval(renderTimerRuntimeStatus, 1000);
    return;
  }
  if (PAGE === "admin") {
    runEvery(fetchLatest, refreshMs);
    runEvery(fetchHistory, historyRefreshMs);
    runEvery(fetchEvents, historyRefreshMs);
    runEvery(fetchCalibration, historyRefreshMs);
    runEvery(fetchConfig, historyRefreshMs);
    runEvery(refreshCampaignSummary, historyRefreshMs);
    setInterval(updateReadingAge, 1000);
  }
}

function initPersistentNavigation() {
  const headerNav = document.querySelector(".site-nav");
  if (!headerNav) return;
  const links = [
    ["home", "⌂", "Inicio", "index.html"],
    ["graficos", "⌁", "Gráficos", "graficos.html"],
    ["calibracion", "◉", "Calibrar", "calibracion.html"],
    ["configuracion", "⚙", "Configurar", "configuracion.html"],
    ["admin", "☰", "Admin", "admin.html"]
  ];
  const navMarkup = links.map(([key, icon, label, href]) => `<a href="${href}" data-nav="${key}" ${PAGE === key ? 'aria-current="page"' : ""}><span aria-hidden="true">${icon}</span><span>${label}</span></a>`).join("");
  const desktopNav = document.createElement("nav");
  desktopNav.className = "desktop-sticky-nav";
  desktopNav.setAttribute("aria-label", "Navegación fija");
  desktopNav.innerHTML = navMarkup;
  document.querySelector(".site-header")?.after(desktopNav);
  const mobileNav = document.createElement("nav");
  mobileNav.className = "mobile-bottom-nav";
  mobileNav.setAttribute("aria-label", "Navegación móvil");
  mobileNav.innerHTML = navMarkup;
  document.body.appendChild(mobileNav);
}

function initBackToTop() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "back-to-top";
  button.setAttribute("aria-label", "Volver arriba");
  button.textContent = "↑";
  button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(button);
  const update = () => button.classList.toggle("is-visible", window.scrollY > 500);
  window.addEventListener("scroll", update, { passive: true });
  update();
}

function updateWebVersionLabel() {
  document.querySelectorAll(".site-footer").forEach((footer) => {
    if (!footer.querySelector(".web-version")) {
      const separator = document.createElement("span");
      separator.className = "footer-separator";
      separator.textContent = " · ";
      const version = document.createElement("span");
      version.className = "web-version";
      version.textContent = WEB_VERSION;
      footer.append(separator, version);
    }
  });

  const diagnosticVersion = document.getElementById("diagWebVersion");
  if (diagnosticVersion) {
    diagnosticVersion.textContent = WEB_VERSION;
  }
}

async function requestPwaInstall() {
  if (!deferredPrompt) {
    renderPwaInstallState();
    return;
  }

  const installPrompt = deferredPrompt;
  const button = document.getElementById("pwaInstallButton");
  deferredPrompt = null;
  if (button) button.disabled = true;

  try {
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      showPwaInstallSuccess("BioSinergia instalada");
      return;
    }
    renderPwaInstallState("Instalación cancelada");
  } catch (error) {
    console.warn("No se pudo abrir el diálogo de instalación:", error);
    renderPwaInstallState("No se pudo iniciar la instalación. Probá desde el menú de Chrome.");
  }
}

function initPwaInstall() {
  const button = document.getElementById("pwaInstallButton");
  button?.addEventListener("click", requestPwaInstall);
  renderPwaInstallState();

  const standaloneQuery = window.matchMedia("(display-mode: standalone)");
  const handleDisplayModeChange = () => renderPwaInstallState();
  if (typeof standaloneQuery.addEventListener === "function") {
    standaloneQuery.addEventListener("change", handleDisplayModeChange);
  } else if (typeof standaloneQuery.addListener === "function") {
    standaloneQuery.addListener(handleDisplayModeChange);
  }
}

function showUpdateNotice(registration) {
  if (!registration?.waiting || document.getElementById("pwaUpdateNotice")) return;

  const notice = document.createElement("div");
  notice.id = "pwaUpdateNotice";
  notice.className = "pwa-update-notice";
  notice.setAttribute("role", "status");
  notice.setAttribute("aria-live", "polite");
  notice.innerHTML = `
    <p>Hay una nueva versión de BioSinergia disponible.</p>
    <button id="pwaUpdateNow" class="btn btn-on" type="button">Actualizar ahora</button>
  `;
  document.body.appendChild(notice);

  document.getElementById("pwaUpdateNow")?.addEventListener("click", () => {
    registration.waiting?.postMessage({ type: "SKIP_WAITING" });
  });
}

function initServiceWorkerUpdates() {
  if (!("serviceWorker" in navigator)) return;

  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .then((registration) => {
        showUpdateNotice(registration);
        registration.update().catch((error) => {
          console.warn("No se pudo buscar actualización del Service Worker:", error);
        });

        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (!newWorker) return;
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              showUpdateNotice(registration);
            }
          });
        });
      })
      .catch((error) => {
        console.warn("No se pudo registrar Service Worker:", error);
      });
  });
}

initPersistentNavigation();
initBackToTop();
initPage();
updateWebVersionLabel();
initPwaInstall();
initServiceWorkerUpdates();
