(() => {
"use strict";
const $ = (selector) => document.querySelector(selector);
const scenes = {
  globe: { name: "Welt & Globus", title: "EARTH · GLOBAL VIEW", sub: "Interaktiver Globus · ziehen zum Drehen", response: "Die Globusansicht ist geöffnet. Du kannst den Globus mit der Maus oder per Touch drehen." },
  city: { name: "3D-Stadtansicht", title: "CITY · 3D ENVIRONMENT", sub: "Stadtmodell und Gebäudestruktur · Datenquelle noch offen", response: "Die 3D-Stadtansicht ist geöffnet. Ein konkreter Ort kann über den Befehl angegeben werden." },
  workshop: { name: "3D-Werkstatt", title: "WORKSHOP · MODEL VIEW", sub: "Technische Modelle und Bauteile", response: "Die Werkstatt-Vorschau ist geöffnet. Modellimport wird später angebunden." },
  market: { name: "Markt-Projektion", title: "MARKET · DASHBOARD", sub: "Marktdaten-Schnittstelle noch nicht verbunden", response: "Die Markt-Projektion ist vorbereitet; Live-Daten sind noch nicht angebunden." },
  situation: { name: "Lagezentrum", title: "SITUATION · GLOBAL OVERVIEW", sub: "Ereignis- und Kartenebenen vorbereitet", response: "Die Lagezentrum-Projektion ist vorbereitet; Datenquellen sind noch nicht angebunden." }
};
const sceneButtons = [...document.querySelectorAll("[data-scene]")];
const surfaceToggles = [...document.querySelectorAll(".surface-toggle")];
const screen = $("#projectionScreen");
const response = $("#response");
const globeCanvas = $("#globeCanvas");
const ctx = globeCanvas ? globeCanvas.getContext("2d") : null;
let rotation = 0;
let tilt = -0.18;
let zoom = 1;
let dragging = false;
let lastPointer = null;
let animationFrame = 0;

function drawGlobe() {
  if (!ctx || !globeCanvas || !globeCanvas.isConnected) return;
  const rect = globeCanvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (globeCanvas.width !== width || globeCanvas.height !== height) {
    globeCanvas.width = width;
    globeCanvas.height = height;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  if (screen.dataset.scene !== "globe") return;
  const radius = Math.min(rect.width * 0.24, rect.height * 0.38) * zoom;
  const cx = rect.width * 0.53;
  const cy = rect.height * 0.46;
  const gradient = ctx.createRadialGradient(cx - radius * .35, cy - radius * .4, radius * .04, cx, cy, radius);
  gradient.addColorStop(0, "#438b9b");
  gradient.addColorStop(.58, "#17445b");
  gradient.addColorStop(1, "#071522");
  ctx.save();
  ctx.shadowColor = "#48b6cf88";
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.restore();

  const project = (lat, lon) => {
    const a = lon + rotation;
    const x = Math.cos(lat) * Math.sin(a);
    const y = Math.sin(lat) * Math.cos(tilt) - Math.cos(lat) * Math.cos(a) * Math.sin(tilt);
    const z = Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(a) * Math.cos(tilt);
    return { x: cx + x * radius, y: cy - y * radius, z };
  };
  ctx.lineWidth = 1;
  for (let lat = -75; lat <= 75; lat += 15) {
    ctx.beginPath();
    let started = false;
    for (let lon = -180; lon <= 180; lon += 3) {
      const p = project(lat * Math.PI / 180, lon * Math.PI / 180);
      if (p.z < 0) { started = false; continue; }
      if (!started) { ctx.moveTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = "rgba(151, 225, 232, .30)";
    ctx.stroke();
  }
  for (let lon = -180; lon < 180; lon += 15) {
    ctx.beginPath();
    let started = false;
    for (let lat = -90; lat <= 90; lat += 3) {
      const p = project(lat * Math.PI / 180, lon * Math.PI / 180);
      if (p.z < 0) { started = false; continue; }
      if (!started) { ctx.moveTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = "rgba(151, 225, 232, .25)";
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(cx, cy, radius * .7, cx, cy, radius * 1.15);
  glow.addColorStop(0, "rgba(36, 152, 179, 0)");
  glow.addColorStop(1, "rgba(36, 152, 179, .18)");
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();
  if (!dragging) rotation += 0.0018;
  animationFrame = window.requestAnimationFrame(drawGlobe);
}
function resizeGlobe() {
  if (animationFrame) window.cancelAnimationFrame(animationFrame);
  drawGlobe();
}
if (globeCanvas && ctx) {
  globeCanvas.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastPointer = { x: event.clientX, y: event.clientY };
    globeCanvas.setPointerCapture(event.pointerId);
  });
  globeCanvas.addEventListener("pointermove", (event) => {
    if (!dragging || !lastPointer) return;
    const dx = event.clientX - lastPointer.x;
    const dy = event.clientY - lastPointer.y;
    rotation += dx * .008;
    tilt = Math.max(-1.1, Math.min(1.1, tilt + dy * .006));
    lastPointer = { x: event.clientX, y: event.clientY };
  });
  globeCanvas.addEventListener("pointerup", () => { dragging = false; lastPointer = null; });
  globeCanvas.addEventListener("pointercancel", () => { dragging = false; lastPointer = null; });
  globeCanvas.addEventListener("wheel", (event) => {
    if (screen.dataset.scene !== "globe") return;
    event.preventDefault();
    zoom = Math.max(.72, Math.min(1.5, zoom - Math.sign(event.deltaY) * .06));
  }, { passive: false });
  window.addEventListener("resize", resizeGlobe);
  drawGlobe();
}

function setScene(key) {
  const scene = scenes[key];
  if (!scene) return;
  sceneButtons.forEach(button => button.classList.toggle("active", button.dataset.scene === key));
  $("#sceneName").textContent = scene.name;
  $("#previewTitle").textContent = scene.name;
  $("#screenHeadline").textContent = scene.title;
  $("#screenSubline").textContent = scene.sub;
  response.textContent = scene.response;
  screen.dataset.scene = key;
  if (globeCanvas) globeCanvas.style.display = key === "globe" ? "block" : "none";
  $("#screenOrb").style.display = "none";
  if (key === "city") screen.style.background = "linear-gradient(135deg,#101a21,#19212a 48%,#080b10)";
  else if (key === "workshop") screen.style.background = "radial-gradient(ellipse at 50% 45%,#392216,#121417 65%,#08090b)";
  else if (key === "market") screen.style.background = "radial-gradient(ellipse at 50% 45%,#10251f,#0c1314 60%,#08090b)";
  else screen.style.background = "";
}
sceneButtons.forEach(button => button.addEventListener("click", () => setScene(button.dataset.scene)));

function updateSurfaces() {
  const active = surfaceToggles.filter(toggle => toggle.checked).length;
  $("#surfaceCount").textContent = active + (active === 1 ? " Projektionsfläche ausgewählt" : " Projektionsflächen ausgewählt");
}
surfaceToggles.forEach(toggle => toggle.addEventListener("change", updateSurfaces));
$("#brightness").addEventListener("input", event => {
  const value = Number(event.target.value);
  $("#brightnessValue").textContent = value + "%";
  screen.style.filter = "brightness(" + (value / 80) + ")";
});
$("#scale").addEventListener("input", event => {
  const value = Number(event.target.value);
  $("#scaleValue").textContent = value + "%";
  zoom = Math.max(.72, Math.min(1.5, value / 100));
});
$("#powerButton").addEventListener("click", event => {
  const button = event.currentTarget;
  const active = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(active));
  button.textContent = active ? "SYSTEM PAUSIEREN" : "SYSTEM STARTEN";
  response.textContent = active ? "Projektionssimulation gestartet. Es wurde keine echte Hardware eingeschaltet." : "Projektionssimulation pausiert.";
  screen.style.opacity = active ? "1" : ".35";
});
$("#calibrateButton").addEventListener("click", () => {
  $("#calibrationNote").textContent = "Demo: Flächen ausgewählt. Für echte Kalibrierung werden Projektorverbindung und Raumgeometrie benötigt.";
  response.textContent = "Kalibrierungsablauf simuliert – keine Hardware wurde verändert.";
});
function runCommand(command) {
  const text = command.trim();
  if (!text) return;
  const lower = text.toLocaleLowerCase("de");
  if (lower.includes("markt")) setScene("market");
  else if (lower.includes("werkstatt") || lower.includes("maschine") || lower.includes("fahrzeug")) setScene("workshop");
  else if (lower.includes("lagezentrum") || lower.includes("ereignis") || lower.includes("nachrichten")) setScene("situation");
  else if (lower.includes("berlin") || lower.includes("stadt") || lower.includes("flughafen") || lower.includes("ber ")) setScene("city");
  else if (lower.includes("erde") || lower.includes("globus") || lower.includes("welt")) setScene("globe");
  else response.textContent = "Befehl erkannt: „" + text + "“. Für diese Aktion ist noch keine Friday-Schnittstelle verbunden.";
  if (lower.includes("berlin")) $("#screenSubline").textContent = "Berlin · Ortsansicht als nächste Ausbaustufe";
  if (lower.includes("flughafen") || lower.includes("ber ")) $("#screenSubline").textContent = "Flughafenansicht · Detaildaten noch nicht verbunden";
  $("#commandInput").value = "";
}
$("#commandForm").addEventListener("submit", event => {
  event.preventDefault();
  runCommand($("#commandInput").value);
});
document.querySelectorAll("[data-command]").forEach(button => button.addEventListener("click", () => runCommand(button.dataset.command)));
setScene("globe");
updateSurfaces();
})();