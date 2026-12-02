// FRIDAY 3D-Werkstatt · Zentrale Integrationsschicht (Master-Integrationsliste v1.0, Abschnitt A)
// Selbstständig lauffähig (nur Node.js-Kernmodule), keine Netzwerkzugriffe, keine Cloud.
//
// Grundsätze aus der Masterliste:
// - Bestehende Friday-Funktionen werden nicht angetastet: Dieses Modul ist bewusst eigenständig
//   und schreibt nur in seinen eigenen Ordner (FRIDAY_WERKSTATT_DIR bzw. ~/Friday-Werkstatt-Beitrag).
// - Keine nicht existierenden APIs: Ein Programm gilt erst als „installiert", wenn es wirklich
//   gefunden wurde. Simulations-/Prüfergebnisse werden nur gespeichert, wenn ein echter Lauf
//   (Programm + Exit-Code) belegt ist (Abschnitt E).
// - Keine Cloudpflicht: Erkennung läuft lokal auf dem Mac; externe APIs sind im Katalog
//   als „konto" markiert und werden nur nach Benutzerfreigabe genutzt.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PROGRAMME, NACH_ID, BEREICHE, PROJEKT_FORMATE } from "./integrations-katalog.js";

// ---------------------------------------------------------------- Zustand
export const wurzel = () =>
  path.resolve(process.env.FRIDAY_WERKSTATT_DIR || path.join(os.homedir(), "Friday-Werkstatt-Beitrag"));
const projekteDir = () => path.join(wurzel(), "Projekte");
const jetzt = () => new Date().toISOString();

// ---------------------------------------------------------------- Programmstatus
// Abschnitt A: automatische Erkennung installierter Software + verfügbarer Schnittstellen.
// rein lokal: App-Bundles in den üblichen macOS-Ordner, Befehle im PATH, Python-Pakete (Vorab-Ergebnis).
export function erkenneInstallierte({ appOrdner = ["/Applications", path.join(os.homedir(), "Applications")], pfadOrdner = ["/opt/homebrew/bin", "/usr/local/bin"], pythonPakete = {} } = {}) {
  const apps = [];
  for (const ordner of appOrdner) {
    try { for (const n of fs.readdirSync(ordner)) if (n.endsWith(".app")) apps.push(n); } catch { /* Ordner fehlt */ }
  }
  const funde = {};
  for (const p of PROGRAMME) {
    const m = p.erkennung || {};
    for (const muster of m.app || []) {
      let re; try { re = new RegExp(muster, "i"); } catch { continue; }
      const treffer = apps.find((a) => re.test(a));
      if (treffer) { funde[p.id] = { installiert: true, weg: "app", pfad: path.join(appOrdner.find((o) => fs.existsSync(path.join(o, treffer))) || appOrdner[0], treffer), version: null }; break; }
    }
    if (funde[p.id]) continue;
    for (const cli of m.cli || []) {
      if (!/^[a-z0-9._-]+$/i.test(cli)) continue;
      const ort = pfadOrdner.map((d) => path.join(d, cli)).find((x) => fs.existsSync(x));
      if (ort) { funde[p.id] = { installiert: true, weg: "cli", pfad: ort, version: null }; break; }
    }
    if (funde[p.id]) continue;
    if (m.py && pythonPakete[m.py]) funde[p.id] = { installiert: true, weg: "python", pfad: "python", version: String(pythonPakete[m.py]) };
  }
  return funde;
}

export function programmStatus(p, funde = {}) {
  const f = funde[p.id];
  let status, text;
  if (p.friday === "nicht_mac") { status = "nicht_mac"; text = "Nicht für Mac"; }
  else if (f?.installiert && p.friday === "nicht_kompatibel") { status = "nicht_kompatibel"; text = "Installiert, aber derzeit nicht kompatibel"; }
  else if (f?.installiert) { status = "installiert"; text = f.version ? `Installiert · ${f.version}` : "Installiert"; }
  else if (p.friday === "browser" || p.mac === "browser") { status = "browser"; text = p.konto ? `Browser · ${p.konto}` : "Nur im Browser"; }
  else if (p.friday === "konto") { status = "konto"; text = p.konto || "Konto/API-Schlüssel nötig"; }
  else if (p.friday === "eingeschraenkt") { status = "eingeschraenkt"; text = "Auf dem Mac nur über Umwege"; }
  else if (p.install) { status = "installierbar"; text = `Nicht installiert · ${p.install.groesse || "kostenlos"}`; }
  else { status = "fehlt"; text = p.konto ? `Nicht installiert · ${p.konto}` : "Nicht installiert · Herstellerseite"; }
  return { status, text, pfad: f?.pfad || null, version: f?.version || null };
}

export function uebersicht(funde = {}) {
  const programme = PROGRAMME.map(({ erkennung, ...rest }) => ({ ...rest, ...programmStatus(rest, funde) }));
  const zahl = (s) => programme.filter((p) => p.status === s).length;
  return {
    bereiche: BEREICHE,
    formate: PROJEKT_FORMATE,
    programme,
    zaehler: {
      gesamt: programme.length,
      installiert: zahl("installiert"),
      rechnet: programme.filter((p) => p.status === "installiert" && p.friday === "rechnet").length,
      konto: zahl("konto"),
      nicht_mac: zahl("nicht_mac"),
    },
    ordner: wurzel(),
    hinweis: "Alle 70 Einträge sind Integrationsziele. Vor jedem echten Einsatz werden Verfügbarkeit, Lizenz, API und macOS-Unterstützung geprüft – nichts wird als berechnet gemeldet, das nicht gerechnet wurde.",
  };
}

export async function scanne(opts = {}) {
  const funde = erkenneInstallierte(opts);
  const u = uebersicht(funde);
  return { ok: true, zeit: jetzt(), ...u };
}

// ---------------------------------------------------------------- Konstruktionsbereiche (Abschnitt C)
const ARTEN = [
  { id: "maschinenbau", name: "Maschinenbau", worte: ["maschine", "getriebe", "zahnrad", "welle", "lager", "hebel", "halterung", "kragarm", "konsol"], programme: ["cadquery", "freecad", "calculix", "openscad"] },
  { id: "motoren", name: "Motorenentwicklung", worte: ["motor(?!rad)", "zylinderkopf", "kurbelwelle", "kolben", "verbrennungsmotor"], programme: ["cadquery", "freecad", "calculix"] },
  { id: "turbinen", name: "Turbinenkonstruktion", worte: ["turbine", "triebwerk", "verdichter", "schaufel"], programme: ["cadquery", "freecad", "calculix", "openfoam"] },
  { id: "flugzeugbau", name: "Flugzeugbau", worte: ["flugzeug", "jet", "rumpf", "cockpit", "flieger"], programme: ["cadquery", "freecad", "openvsp", "blender"] },
  { id: "tragflaechen", name: "Tragflächen und Aerodynamik", worte: ["tragfläche", "tragflaeche", "flügel", "fluegel", "aerodynamik", "naca"], programme: ["cadquery", "openvsp", "xflr5", "openfoam"] },
  { id: "fahrzeugbau", name: "Fahrzeugbau", worte: ["auto", "fahrzeug", "karosserie", "felge", "achse"], programme: ["cadquery", "blender", "freecad", "carla"] },
  { id: "motorrad", name: "Motorradbau", worte: ["motorrad", "moped", "lenker", "gabel"], programme: ["cadquery", "freecad", "calculix"] },
  { id: "bahn", name: "Zug- und Schienenfahrzeugbau", worte: ["zug", "lok", "waggon", "schiene", "tram"], programme: ["cadquery", "freecad", "blender"] },
  { id: "robotik", name: "Robotik", worte: ["roboter", "greifer", "gelenk", "autonom"], programme: ["cadquery", "freecad", "webots", "mujoco", "ros2"] },
  { id: "elektrotechnik", name: "Elektrotechnik", worte: ["stromlaufplan", "verdrahtung", "elektro", "schaltschrank"], programme: ["qelectrotech", "kicad", "freecad"] },
  { id: "elektronik", name: "Elektronik", worte: ["platine", "leiterplatte", "pcb", "schaltplan", "schaltung", "bauteil"], programme: ["kicad", "ltspice"] },
  { id: "architektur", name: "Architektur", worte: ["architektur", "grundriss", "fassade", "bauwerk"], programme: ["freecad", "sketchup", "blender", "ifcopenshell"] },
  { id: "gebaeude", name: "Gebäude und Dächer", worte: ["haus", "gebäude", "gebaeude", "dach", "wohnung", "zimmer"], programme: ["freecad", "sketchup", "blender", "energyplus"] },
  { id: "solar", name: "Solaranlagen", worte: ["solar", "photovoltaik", "pv", "solarmodul", "windrad"], programme: ["cadquery", "freecad", "calculix"] },
  { id: "energiespeicher", name: "Energiespeicher", worte: ["akku", "batterie", "speicher", "powerwall"], programme: ["cadquery", "freecad", "kicad"] },
  { id: "werkzeuge", name: "Werkzeuge", worte: ["werkzeug", "bohrer", "schraubenzieher", "hammer", "zange"], programme: ["cadquery", "freecad", "openscad"] },
  { id: "industriemaschinen", name: "Industrielle Maschinen", worte: ["förderband", "foerderband", "fabrik", "anlage", "presswerk"], programme: ["cadquery", "freecad", "blender"] },
  { id: "schiffbau", name: "Schiffbau", worte: ["schiff", "boot", "yacht", "rumpf"], programme: ["cadquery", "freecad", "blender"] },
  { id: "werkstofftechnik", name: "Werkstofftechnik", worte: ["werkstoff", "material", "legierung", "stahlsorte", "stoffwerte"], programme: ["materials_project", "nist", "coolprop"] },
  { id: "erfindung", name: "Individuelle Erfindungen", worte: [], programme: ["cadquery", "openscad", "freecad", "blender"] },
];
const AUFGABEN = [
  { worte: ["festigkeit", "belastung", "verformung", "spannung", "fem", "hält das", "haelt das"], programm: "calculix", grund: "Festigkeit/Belastung" },
  { worte: ["strömung", "stroemung", "aerodynamik", "cfd", "luftwiderstand"], programm: "openfoam", grund: "Strömung" },
  { worte: ["3d-druck", "3d druck", "g-code", "gcode", "slicen", "drucken"], programm: "prusaslicer", grund: "3D-Druck" },
  { worte: ["netz reparieren", "mesh", "scan", "punktwolke"], programm: "meshlab", grund: "Netz/Scan" },
  { worte: ["rendern", "animation", "vorschau", "realistisch"], programm: "blender", grund: "Darstellung" },
  { worte: ["zeichnung", "technische zeichnung", "dxf"], programm: "freecad", grund: "Zeichnung" },
  { worte: ["energie", "heizlast", "verbrauch", "gebäudetechnik"], programm: "energyplus", grund: "Gebäudeenergie" },
  { worte: ["stoffwerte", "materialdaten", "dichte", "e-modul"], programm: "coolprop", grund: "Werkstoffdaten" },
];

export function erkenneArt(text) {
  const t = ` ${String(text || "").toLowerCase()} `;
  for (const a of ARTEN) {
    if (a.worte.some((w) => { try { return new RegExp(`(^|[^a-zäöüß])${w}`, "i").test(t); } catch { return t.includes(w); } })) return a;
  }
  return ARTEN.find((a) => a.id === "erfindung");
}

// Automatische Programmauswahl (Abschnitt A + F): Wunschtext → Programme mit echtem Status.
export function analysiere(text, funde = {}) {
  const art = erkenneArt(text);
  const t = String(text || "").toLowerCase();
  const ids = [...art.programme];
  const gruende = {};
  for (const a of AUFGABEN) if (a.worte.some((w) => t.includes(w))) { if (!ids.includes(a.programm)) ids.unshift(a.programm); gruende[a.programm] = a.grund; }
  const vorschlag = ids.map((id) => NACH_ID.get(id)).filter(Boolean).map((p) => {
    const st = programmStatus(p, funde);
    return {
      id: p.id, nr: p.nr, name: p.name, status: st.status, text: st.text,
      nutzbar: st.status === "installiert" && p.friday === "rechnet",
      grund: gruende[p.id] || art.name, kann: p.kann,
    };
  });
  const nutzbar = vorschlag.filter((v) => v.nutzbar);
  const satz = nutzbar.length
    ? `Für „${art.name}“ nehme ich ${nutzbar.map((v) => v.name).join(", ")}.`
    : `Für „${art.name}“ ist gerade kein passendes Programm einsatzbereit. Alles Weitere braucht zuerst eine Installation (siehe Katalog).`;
  return { art: { id: art.id, name: art.name }, vorschlag, satz };
}

// ---------------------------------------------------------------- Projektverwaltung (Abschnitt B + E)
const slug = (t) => String(t || "projekt").toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "projekt";

function projektPfad(id) {
  if (!/^[a-z0-9-]{3,60}$/.test(String(id || ""))) return null;
  const p = path.join(projekteDir(), String(id));
  return fs.existsSync(path.join(p, "projekt.json")) ? p : null;
}
function lies(id) {
  const p = projektPfad(id);
  if (!p) return null;
  try { return JSON.parse(fs.readFileSync(path.join(p, "projekt.json"), "utf8")); } catch { return null; }
}
function schreibe(pr) {
  pr.geaendert = jetzt();
  const tmp = path.join(projekteDir(), pr.id, "projekt.json.tmp");
  fs.writeFileSync(tmp, JSON.stringify(pr, null, 1));
  fs.renameSync(tmp, path.join(projekteDir(), pr.id, "projekt.json"));
}
function protokoll(pr, eintrag) {
  pr.protokoll = [...(pr.protokoll || []), { zeit: jetzt(), ...eintrag }].slice(-300);
}
function sichereVersion(pr, notiz) {
  const dir = path.join(projekteDir(), pr.id, "versionen");
  fs.mkdirSync(dir, { recursive: true });
  const nr = (pr.versionen?.length || 0) + 1;
  const datei = `v${String(nr).padStart(3, "0")}`;
  fs.writeFileSync(path.join(dir, `${datei}-projekt.json`), JSON.stringify({ ...pr, protokoll: undefined }, null, 1));
  pr.versionen = [...(pr.versionen || []), { nr, zeit: jetzt(), notiz, datei: `versionen/${datei}-projekt.json` }];
}

export function erstelleProjekt({ name, beschreibung, wunsch } = {}) {
  const titel = String(name || wunsch || "Konstruktion").slice(0, 100);
  const id = `${slug(titel)}-${Date.now().toString(36).slice(-5)}`;
  const dir = path.join(projekteDir(), id);
  for (const d of ["modell", "zeichnungen", "export", "simulation", "versionen"]) fs.mkdirSync(path.join(dir, d), { recursive: true });
  const art = erkenneArt(`${titel} ${beschreibung || ""} ${wunsch || ""}`);
  const pr = {
    id, name: titel, beschreibung: String(beschreibung || "").slice(0, 600), wunsch: String(wunsch || "").slice(0, 600),
    art: art.name, erstellt: jetzt(), geaendert: jetzt(), status: "angelegt",
    formate: PROJEKT_FORMATE, programme: [], dateien: [], simulationen: [], versionen: [], protokoll: [],
  };
  protokoll(pr, { schritt: "Projekt angelegt", ok: true, meldung: `Bereich: ${art.name}` });
  sichereVersion(pr, "Angelegt");
  schreibe(pr);
  return { ok: true, projekt: pr };
}

export function listeProjekte() {
  let namen = [];
  try { namen = fs.readdirSync(projekteDir()); } catch { return []; }
  return namen.map((n) => lies(n)).filter(Boolean).sort((a, b) => String(b.geaendert).localeCompare(String(a.geaendert)));
}
export function holeProjekt(id) { return lies(id); }

export function merkeDatei(id, { datei, format, programm, bytes } = {}) {
  const pr = lies(id);
  if (!pr) return { ok: false, error: "Projekt nicht gefunden." };
  const d = { datei: String(datei || "").slice(0, 200), format: String(format || "").slice(0, 40), programm: String(programm || "").slice(0, 60), bytes: Number(bytes) || 0, zeit: jetzt() };
  if (!d.datei || !d.format) return { ok: false, error: "datei und format sind nötig." };
  pr.dateien = [...(pr.dateien || []).filter((x) => x.datei !== d.datei), d];
  if (!pr.programme.includes(d.programm) && d.programm) pr.programme.push(d.programm);
  protokoll(pr, { programm: d.programm, schritt: "Datei erzeugt", ok: true, meldung: `${d.format}: ${d.datei}` });
  sichereVersion(pr, `Datei ${d.format}`);
  schreibe(pr);
  return { ok: true, dateien: pr.dateien.length };
}

// Abschnitt E: Ergebnisse müssen nachvollziehbar gespeichert werden. Friday darf Ergebnisse
// nicht als erfolgreich validiert darstellen, wenn keine tatsächliche Berechnung durchgeführt wurde.
// Darum: Ohne echten Programmlauf (Programmname + Exit-Code 0 + Ausgabe-Ausschnitt) wird nichts
// als „geprüft" vermerkt.
export function vermerkeSimulation(id, ergebnis = {}) {
  const pr = lies(id);
  if (!pr) return { ok: false, error: "Projekt nicht gefunden." };
  const programm = String(ergebnis.programm || "").slice(0, 60);
  const exitCode = Number(ergebnis.exitCode);
  if (!programm || !Number.isFinite(exitCode)) {
    return { ok: false, error: "Abgelehnt: Ein Simulationsergebnis braucht einen echten Programmlauf (programm + exitCode). Ohne Berechnung wird nichts als geprüft markiert." };
  }
  const ok = exitCode === 0;
  const eintrag = {
    zeit: jetzt(), programm, aufgabe: String(ergebnis.aufgabe || "").slice(0, 60), ok,
    exitCode, dauer_s: Number(ergebnis.dauer_s) || null,
    ausgabe: String(ergebnis.ausgabe || "").slice(-400), kennwerte: ergebnis.kennwerte || null,
  };
  pr.simulationen = [...(pr.simulationen || []), eintrag].slice(-30);
  pr.status = ok ? "gerechnet (nachvollziehbar protokolliert)" : "Berechnung fehlgeschlagen";
  protokoll(pr, { programm, schritt: `Simulation: ${eintrag.aufgabe || "unbenannt"}`, ok, meldung: `Exit-Code ${exitCode}` });
  sichereVersion(pr, `${programm} ${ok ? "gerechnet" : "fehlgeschlagen"}`);
  schreibe(pr);
  return { ok: true, simulation: eintrag };
}

export function zusammenfassung(id) {
  const pr = lies(id);
  if (!pr) return { ok: false, error: "Projekt nicht gefunden." };
  const echt = (pr.simulationen || []).filter((s) => s.ok && Number.isFinite(s.exitCode) && s.exitCode === 0);
  return {
    ok: true, id: pr.id, name: pr.name, art: pr.art, status: pr.status,
    teile_dateien: (pr.dateien || []).length,
    simulationen_echt: echt.length,
    programm_versionen: echt.map((s) => s.programm),
    versionen: (pr.versionen || []).length,
    geprueft: echt.length > 0 ? `Ja – belegt durch ${echt.map((s) => `${s.programm} (Exit 0)`).join(", ")}` : "Nein – es wurde noch keine echte Berechnung durchgeführt. Friday meldet nichts als validiert.",
    exportformate: PROJEKT_FORMATE,
  };
}

// ---------------------------------------------------------------- Sprachbefehle (Abschnitt F, Beispiel)
export function quickAntwort(text, funde = {}) {
  const t = String(text || "").toLowerCase();
  if (/(welche|was für|was fuer).*(3d|cad)? ?(programme|software)/.test(t)) {
    const u = uebersicht(funde);
    const inst = u.programme.filter((p) => p.status === "installiert").map((p) => p.name);
    return { antwort: inst.length ? `Von den ${u.zaehler.gesamt} Programmen der Masterliste sind ${inst.length} installiert: ${inst.join(", ")}.` : `Von den ${u.zaehler.gesamt} Programmen der Masterliste ist noch keines installiert. Der Katalog zeigt, was sich kostenlos nachinstallieren lässt.` };
  }
  if (/(konstruiere|baue|bau|entwirf|plane).*(baugruppe|bauteil|modell|konstruktion|maschine|turbine|haus|flügel|fluegel|roboter)/.test(t)) {
    const a = analysiere(text, funde);
    return { antwort: `${a.satz} ${a.vorschlag.length ? `Nächste Schritte: 1) passendes Programm installieren, 2) Bauplan in Einzelteile zerlegen, 3) modellieren, 4) mit verfügbaren Verfahren prüfen, 5) Zeichnungen und Stückliste erzeugen.` : ""}`, analyse: a };
  }
  return null;
}
