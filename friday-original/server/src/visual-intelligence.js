// FRIDAY Universal Visual Intelligence – Orchestrierung hinter dem bestehenden Dashboard.
// Keine UI-/CSS-Änderungen. Dieses Modul klassifiziert Aufgaben und liefert einen stabilen
// Darstellungs-/Abrufplan; konkrete Daten bleiben bei den vorhandenen FRIDAY-Modulen.
const PROFILE = [
  { id: "welt", label: "Welt & Orte", terms: ["land", "länder", "landkarte", "stadt", "ort", "welt", "satellit", "flughafen", "hafen", "nachrichten", "wetter", "japan", "deutschland", "usa"], modules: ["lagezentrum", "laenderinfo", "satelliten", "oeffentlich"], content: ["karte", "fakten", "schlagzeilen", "bilder", "videos", "öffentliche-daten"] },
  { id: "finanzen", label: "Finanzen & Märkte", terms: ["aktie", "aktien", "börse", "boerse", "kurs", "markt", "etf", "krypto", "bitcoin", "portfolio", "unternehmen", "finanzen"], modules: ["markt", "marktplus"], content: ["kurse", "charts", "kennzahlen", "meldungen"] },
  { id: "werkstatt", label: "3D-Werkstatt & Technik", terms: ["3d", "modell", "motor", "turbine", "bauteil", "konstruktion", "cad", "werkstatt", "maschine", "roboter", "tragfläche", "zeichnung"], modules: ["werkstatt", "engine3d", "modelle", "werkstatt-quellen"], content: ["3d-modell", "zeichnungen", "bauteile", "technische-daten", "simulationen"] },
  { id: "fahrzeuge", label: "Fahrzeuge", terms: ["auto", "fahrzeug", "motorrad", "ryker", "roller", "peugeot", "motor", "diagnose", "ersatzteil", "wartung", "reparatur"], modules: ["fahrzeug", "teilebank", "werkstatt", "lernrecherche"], content: ["fahrzeugdaten", "diagnose", "ersatzteile", "anleitungen", "bilder", "videos"] },
  { id: "smart-home-apps", label: "Smart Home & Apps", terms: ["smart home", "zuhause", "lampe", "licht", "heizung", "alexa", "home assistant", "hue", "app", "iphone", "mac", "fernseher", "gerät", "geraet"], modules: ["zuhause", "hausintelligenz", "appzentrale", "apple", "fernseher"], content: ["geräte-status", "steuerungen", "automationen", "app-informationen"] },
  { id: "ueberwachung", label: "Überwachung & Lage", terms: ["kamera", "überwachung", "ueberwachung", "bewegung", "ereignis", "alarm", "eigene kamera", "lagebild", "sicherheitskamera"], modules: ["wache", "lagebild", "lagezentrum", "ereignisbus"], content: ["kamerastatus", "ereignisse", "zeitlinie", "karten", "öffentliche-daten"] },
];
const norm = (v) => String(v ?? "").normalize("NFKC").toLocaleLowerCase("de-DE").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim();

export function erkenneThemen(prompt = "") {
  const text = norm(prompt);
  if (!text) return [];
  return PROFILE.map((p) => {
    const score = p.terms.reduce((n, term) => n + (text.includes(norm(term)) ? (term.includes(" ") ? 3 : 1) : 0), 0);
    return { ...p, score };
  }).filter((p) => p.score > 0).sort((a, b) => b.score - a.score).slice(0, 3)
    .map(({ score, ...p }) => ({ ...p, score }));
}

export function erstellePlan(prompt = "", optionen = {}) {
  const auftrag = String(prompt ?? "").trim().slice(0, 2000);
  const themen = erkenneThemen(auftrag);
  const sekunden = Number(optionen.wechselSekunden);
  const wechselSekunden = Number.isFinite(sekunden) ? Math.min(120, Math.max(5, Math.round(sekunden))) : 15;
  return {
    version: 1,
    auftrag,
    erkannt: themen,
    primaer: themen[0]?.id || "allgemein",
    module: [...new Set(themen.flatMap((t) => t.modules))],
    inhalte: [...new Set(themen.flatMap((t) => t.content))],
    rotation: { aktiviert: optionen.rotation !== false, wechselSekunden, pausiertBeiInteraktion: true, manuellFortsetzen: true },
    vergleich: { verfuegbar: true, automatisch: false },
    quellen: { pflicht: ["quelle", "abgerufenAm"], unsicherheitKennzeichnen: true, veraltetKennzeichnen: true },
    sicherheit: { keineKameraOhneFreigabe: true, keinePersonenidentifizierung: true, keineEchtgeldaktionen: true, kritischeAktionenBenoetigenFreigabe: true },
    hinweis: themen.length ? "Daten über die genannten vorhandenen Module abrufen; UI unverändert lassen." : "Kein eindeutiges Themenprofil erkannt; allgemeine FRIDAY-Aufgabe verwenden.",
  };
}

export function kuratiereInhalte(items = [], { limit = 30, jetzt = Date.now() } = {}) {
  const max = Math.min(100, Math.max(1, Number(limit) || 30));
  const gesehen = new Set();
  return (Array.isArray(items) ? items : []).filter((item) => item && typeof item === "object")
    .map((item) => {
      const titel = String(item.titel || item.title || item.name || "").trim().slice(0, 300);
      const quelle = String(item.quelle || item.source || "").trim().slice(0, 160);
      const url = sichereUrl(item.url || item.link);
      const abgerufenAm = item.abgerufenAm && Number.isFinite(Date.parse(item.abgerufenAm)) ? new Date(item.abgerufenAm).toISOString() : new Date(jetzt).toISOString();
      const datum = (item.datum || item.date) && Number.isFinite(Date.parse(item.datum || item.date)) ? new Date(item.datum || item.date).toISOString() : null;
      const key = (url || titel.toLocaleLowerCase("de-DE")).toLocaleLowerCase("de-DE");
      if (!titel || gesehen.has(key)) return null;
      gesehen.add(key);
      const alterMs = datum ? Math.max(0, jetzt - Date.parse(datum)) : null;
      return { ...item, titel, quelle: quelle || "Unbekannte Quelle", url, datum, abgerufenAm, veraltet: alterMs !== null && alterMs > 7 * 86400000, unsicherheit: item.unsicherheit || "nicht bewertet" };
    }).filter(Boolean).slice(0, max);
}
function sichereUrl(value) {
  try { const u = new URL(String(value || "")); return ["https:", "http:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
}

// Kleine zustandsfreie Rotationshilfe für Browser- oder App-Adapter.
// Die UI entscheidet selbst, wie der aktuelle Inhalt in bestehenden Elementen angezeigt wird.
export function naechsterIndex(index, anzahl) {
  const n = Math.floor(Number(anzahl));
  if (!Number.isFinite(n) || n <= 0) return -1;
  return ((Math.floor(Number(index) || 0) + 1) % n + n) % n;
}
