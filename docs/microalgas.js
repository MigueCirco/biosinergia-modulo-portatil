"use strict";
const root = "https://biosinergia-modulo-portatil-default-rtdb.firebaseio.com/devices/microalgas_001";
const configUrl = root + "/config/program.json";
const get = id => document.getElementById(id);
const freshRelay = () => ({mode:"off",on:60,off:60,anchor:0});
const defaults = () => ({schema:1,device:"microalgas_001",revision:0,optical:false,pwm:false,
  start:480,end:1200,rise:0,fall:0,peak:60,relays:[freshRelay(),freshRelay()]});
let saved, envelope, tag, busy = false, latest, lastReadFailed = false, pendingRevision;
const benchRows = [];
const labels = {off:"Apagado",cycle:"Ciclo repetitivo",light:"Horario de iluminación",mirror:"Copiar el otro relé"};
const timeValue = n => String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
const minutes = id => {const [h,m] = get(id).value.split(":").map(Number); return h*60+m;};
const num = n => typeof n === "number" && Number.isFinite(n) ? n.toLocaleString("es-AR",{maximumFractionDigits:1}) : "—";
const state = v => v === true ? "ON" : v === false ? "OFF" : "—";
const timeLabel = seconds => new Date(seconds*1000).toLocaleString("es-AR",{timeZone:"America/Argentina/Tucuman"});

function relayWindow(program, index, now) {
  const relay = program.relays[index];
  const source = relay.mode === "mirror" ? program.relays[1-index] : relay;
  const name = relay.mode === "mirror" ? "Sigue al relé "+(2-index) : labels[relay.mode];
  if (source.mode === "off") return {name, on:false};
  if (source.mode === "cycle" && Number.isInteger(source.anchor) &&
      source.on > 0 && source.off > 0) {
    if (now < source.anchor) return {name, on:false, remaining:source.anchor-now};
    const elapsed = (now-source.anchor) % (source.on+source.off);
    const on = elapsed < source.on;
    return {name, on, remaining:(on ? source.on : source.on+source.off)-elapsed};
  }
  if (source.mode === "light") {
    const localSeconds = (now-10800) % 86400;
    const start = program.start*60, end = program.end*60;
    const duration = (end-start+86400)%86400;
    const elapsed = (localSeconds-start+86400)%86400;
    const on = elapsed < duration;
    return {name, on, remaining:(on ? duration : 86400)-elapsed};
  }
  return {name};
}

function renderRelayDiagnostics() {
  const now = Math.floor(Date.now()/1000);
  const age = latest ? now-latest.utc : Infinity;
  const isFresh = !lastReadFailed && age >= 0 && age < 30;
  const confirmed = saved?.revision > 0 && saved.revision === latest?.revision;
  const confirmedPending = pendingRevision !== undefined && latest?.revision === pendingRevision;
  if (isFresh && confirmedPending) {
    get("notice").textContent = "Guardado y confirmado por el ESP32 · revisión "+pendingRevision;
    pendingRevision = undefined;
  }

  for (const i of [0,1]) {
    const observed = latest?.["relay"+(i+1)];
    const prefix = isFresh ? "Última orden del ESP32" : "Última orden registrada";
    const report = typeof observed === "boolean" ? prefix+" · "+state(observed) : "Sin lectura del ESP32";
    get("relayReported"+i).textContent = report;
    const detail = get("relayNext"+i);
    if (!isFresh || !confirmed) {
      detail.textContent = isFresh ? "Esperando la revisión guardada" : "Próximo cambio disponible con lectura reciente";
      continue;
    }
    const phase = relayWindow(saved,i,now);
    if (!Number.isFinite(phase.remaining)) {
      detail.textContent = phase.name || "Programa en espera";
      continue;
    }
    const seconds = phase.remaining;
    const minutes = Math.floor(seconds/60);
    const remaining = minutes ? minutes+" min "+String(seconds%60).padStart(2,"0")+" s" : seconds+" s";
    detail.textContent = phase.name+" · Fase prevista "+state(phase.on)+" · Próximo cambio estimado en "+remaining;
  }
}

function relayEditor(i) {
  const box = document.createElement("div");
  box.innerHTML = `<h4>Relé ${i+1} · GPIO ${26+i}</h4><label>Función<select id="mode${i}"></select></label>
    <label>Tiempo de encendido (min)<input id="on${i}" type="text" inputmode="decimal" required></label>
    <label>Tiempo de apagado (min)<input id="off${i}" type="text" inputmode="decimal" required></label>`;
  get("relays").append(box);
  Object.entries(labels).forEach(([value,label]) => get("mode"+i).add(new Option(label,value)));
}
function enableFields() {
  for (const i of [0,1]) for (const k of ["on","off"]) get(k+i).disabled = get("mode"+i).value !== "cycle";
  for (const k of ["peak","rise","fall"]) get(k).disabled = !get("pwm").checked;
}
function showProgram(p) {
  get("gateRelay").value=String(p.gateRelay || 0);
  get("start").value=timeValue(p.start); get("end").value=timeValue(p.end);
  for (const k of ["peak","rise","fall"]) get(k).value=p[k];
  for (const k of ["optical","pwm"]) get(k).checked=p[k];
  p.relays.forEach((r,i) => {
    get("mode"+i).value=r.mode;
    for (const k of ["on","off"]) get(k+i).value=String(Number((r[k]/60).toFixed(6))).replace(".",",");
  });
  enableFields();
}
async function getJson(url, options={}) {
  const res=await fetch(url,{cache:"no-store",...options});
  if (!res.ok) throw Error(res.status===412 ? "Otro usuario cambió el programa. Volvé a leerlo antes de guardar." : "Firebase respondió HTTP "+res.status);
  return {data:await res.json(),etag:res.headers.get("etag")};
}
async function loadProgram() {
  if (busy) return;
  get("editor").disabled=true;
  get("reload").disabled=true;
  try {
    const {data,etag}=await getJson(configUrl,{headers:{"X-Firebase-ETag":"true"}});
    if (!etag) throw Error("No se recibió la versión de Firebase.");
    const program = data ? JSON.parse(data.payload) : defaults();
    if (![1,2].includes(program.schema) || program.device!=="microalgas_001" || program.relays?.length!==2) throw Error("Formato de programa desconocido.");
    showProgram(program); saved=program; tag=etag; envelope=data;
    get("editor").disabled=false; get("notice").textContent="Programa cargado · revisión "+saved.revision;
  } catch(e) {get("notice").textContent=e.message;}
  finally {get("reload").disabled=false; renderRelayDiagnostics();}
}
function seconds(id) {
  const raw=get(id).value.trim().replace(",",".");
  const n=Math.round(Number(raw)*60);
  if (!/^\d+(\.\d+)?$/.test(raw) || n<1 || n>604800) throw Error("Cada duración debe ser de 1 segundo a 7 días.");
  return n;
}
function collect() {
  const p=structuredClone(saved);
  const now=Math.floor(Date.now()/1000);
  p.revision=Math.max(now,p.revision+1);
  p.start=minutes("start"); p.end=minutes("end"); p.pwm=get("pwm").checked; p.optical=get("optical").checked;
  for(const k of ["peak","rise","fall"]) p[k]=Number(get(k).value);
  const gate = Number(get("gateRelay").value);
  if (gate) {
    if (latest?.firmwareSchema !== 2) throw Error("Cargá el firmware nuevo y esperá su primera lectura para asignar el corte.");
    p.schema=2; p.gateRelay=gate;
  } else {
    p.schema=1; delete p.gateRelay;
  }
  const span=(p.end+1440-p.start)%1440;
  if (!span || (p.pwm && p.rise+p.fall>span)) throw Error("Usá horas distintas y rampas que entren en el período de luz.");
  if (!p.pwm && p.rise+p.fall>span) {p.rise=0;p.fall=0;}
  p.relays.forEach((r,i) => {
    const mode=get("mode"+i).value;
    if (mode==="cycle") {
      const on=seconds("on"+i),off=seconds("off"+i);
      if (mode!==r.mode || on!==r.on || off!==r.off) r.anchor=now;
      r.on=on; r.off=off;
    }
    r.mode=mode;
  });
  if (p.relays.every(r=>r.mode==="mirror")) throw Error("Elegí un relé principal antes de copiarlo.");
  return p;
}
async function signature(payload,key) {
  const enc=new TextEncoder();
  const k=await crypto.subtle.importKey("raw",enc.encode(key),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const bytes=new Uint8Array(await crypto.subtle.sign("HMAC",k,enc.encode(payload)));
  return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
}
async function saveProgram(event) {
  event.preventDefault();
  if (busy || !tag) return;
  busy=true; get("save").disabled=true; get("reload").disabled=true;
  try {
    const key=get("key").value.trim();
    if (!/^[a-f0-9]{64}$/.test(key)) throw Error("Copiá los 64 caracteres de la clave del kit.");
    if (envelope && await signature(envelope.payload,key)!==envelope.sig) throw Error("La clave no coincide con el programa guardado o se alteró su firma.");
    const p=collect(),payload=JSON.stringify(p);
    const body={payload,sig:await signature(payload,key)};
    await getJson(configUrl,{method:"PUT",headers:{"Content-Type":"application/json","if-match":tag},body:JSON.stringify(body)});
    pendingRevision=p.revision; busy=false; await loadProgram();
    if (pendingRevision === p.revision) get("notice").textContent="Guardado en Firebase · esperando confirmación de la revisión "+p.revision;
    refreshLatest();
  } catch(e){get("notice").textContent=e.message;}
  finally {busy=false;get("save").disabled=false;get("reload").disabled=false;}
}
async function refreshLatest() {
  try {
    latest=(await getJson(root+"/latest.json")).data;
    lastReadFailed=false;
    if (!latest) {get("fresh").textContent="Esperando la primera lectura del ESP32.";get("measurements").replaceChildren();return;}
    const age=Date.now()/1000-latest.utc;
    const status=age>=0 && age<30 ? "En línea" : "Último dato recibido";
    const ack=saved && latest.revision===saved.revision ? "programa confirmado" : "revisión aplicada "+latest.revision;
    get("fresh").textContent=status+" · "+timeLabel(latest.utc)+" · "+ack;
    const rows=[["Temperatura",num(latest.temperatureC)+" °C"],["Humedad",num(latest.humidityPct)+" %"],
      ["Luz",num(latest.lightMv)+" mV · "+latest.lightQuality],
      ["PWM",latest.pwmReady ? num(latest.pwmPct)+" %" : "Inactivo"],["Reloj",latest.clock],
      ["Corte del panel",saved?.gateRelay && latest.revision===saved.revision ? "Relé "+saved.gateRelay : "Sin asignación confirmada"]];
    get("measurements").replaceChildren(...rows.map(([label,value])=>{const p=document.createElement("p");p.textContent=label+" · "+value;return p;}));
  } catch(e){lastReadFailed=true;get("fresh").textContent="Sin actualización · "+e.message;}
  finally {renderRelayDiagnostics();}
}
function captureBench() {
  const age = latest ? Math.floor(Date.now()/1000)-latest.utc : Infinity;
  const lux = get("benchLux");
  const status = get("benchStatus");
  if (lastReadFailed || age < 0 || age >= 30 || !saved?.revision || latest?.revision !== saved.revision) {
    status.textContent = "Esperá una lectura reciente con el programa confirmado.";
    return;
  }
  if (!lux.validity.valid) {
    lux.reportValidity();
    return;
  }
  benchRows.push([new Date(latest.utc*1000).toISOString(),latest.revision,saved.gateRelay ?? "",
    state(latest.relay1),state(latest.relay2),latest.pwmReady ? latest.pwmPct : "",latest.lightMv,
    latest.lightQuality,lux.value,latest.temperatureC,latest.humidityPct]);
  lux.value = "";
  status.textContent = benchRows.length+" lecturas capturadas";
  get("exportBench").disabled = false;
}

function exportBench() {
  const headings = ["fecha_utc","revision","rele_corte","rele_1","rele_2","pwm_pct",
    "opt101_mv","estado_opt101","lux_manual","temperatura_c","humedad_pct"];
  const csv = [headings,...benchRows].map(row => row.map(value => {
    const clean = String(value ?? "").replace(/^[=+@]|^-(?![0-9])/,"'$&");
    return '"'+clean.replaceAll('"','""')+'"';
  }).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url; link.download = "BioSinergia_prueba_luz.csv"; link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}

async function refreshHistory() {
  try {
    const {data}=await getJson(root+"/history.json?orderBy=%22%24key%22&limitToLast=15");
    const entries=Object.values(data||{}).sort((a,b)=>b.utc-a.utc);
    get("history").replaceChildren(...entries.map(s=>{const tr=document.createElement("tr");
      for(const v of [timeLabel(s.utc),state(s.relay1),state(s.relay2),num(s.pwmPct),num(s.lightMv),num(s.temperatureC),num(s.humidityPct)]) tr.insertCell().textContent=v;
      return tr;}));
  } catch(e){get("history").textContent="Historial pendiente · "+e.message;}
}
for (const i of [0,1]) relayEditor(i);
get("program").addEventListener("change",enableFields); get("program").addEventListener("submit",saveProgram);
get("reload").addEventListener("click",loadProgram);
get("captureBench").addEventListener("click",captureBench);
get("exportBench").addEventListener("click",exportBench);
loadProgram(); refreshLatest(); refreshHistory(); setInterval(refreshLatest,5000); setInterval(refreshHistory,60000); setInterval(renderRelayDiagnostics,1000);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
