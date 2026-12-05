// FRIDAY Universal Visual Intelligence – Orchestrierung hinter dem bestehenden Dashboard.
// Keine UI-/CSS-Änderungen. Dieses Modul klassifiziert Aufgaben und liefert einen stabilen
// Darstellungs-/Abrufplan; konkrete Daten bleiben bei den vorhandenen FRIDAY-Modulen.
const PROFILE = [
  { id: "welt", label: "Welt & Orte", terms: ["land", "länder", "landkarte", "stadt", "ort", "welt", "satellit", "flughafen", "hafen", "nachrichten", "wetter", "japan", "deutschland", "usa"], modules: ["lagezentrum", "laenderinfo", "satelliten", "oeffentlich"], content: ["karte", "fakten", "schlagzeilen", "bilder", "videos", "öffentliche-daten"] },
  { id: "finanzen", label: "Finanzen & Märkte", terms: ["aktie", "aktien", "börse", "boerse", "kurs", "markt", "etf", "krypto", "bitcoin", "portfolio", "unternehmen", "finanzen"], modules: ["markt", "marktplus"], content: ["kurse", "charts", "kennzahlen", "meldungen"] },
  { id: "werkstatt", label: "3D-Werkstatt & Technik", terms: ["3d", "modell", "turbine", "bauteil", "konstruktion", "cad", "werkstatt", "maschine", "roboter", "tragfläche", "zeichnung"], modules: ["werkstatt", "engine3d", "modelle", "werkstatt-quellen"], content: ["3d-modell", "zeichnungen", "bauteile", "technische-daten", "simulationen"] },
  { id: "fahrzeuge", label: "Fahrzeuge", terms: ["auto", "fahrzeug", "motorrad", "ryker", "roller", "peugeot", "motoröl", "motorenöl", "motorölwechsel", "diagnose", "ersatzteil", "wartung", "reparatur"], modules: ["fahrzeug", "teilebank", "werkstatt", "lernrecherche"], content: ["fahrzeugdaten", "diagnose", "ersatzteile", "anleitungen", "bilder", "videos"] },
  { id: "smart-home-apps", label: "Smart Home & Apps", terms: ["smart home", "zuhause", "lampe", "licht", "heizung", "alexa", "home assistant", "hue", "app", "iphone", "mac", "fernseher", "gerät", "geraet"], modules: ["zuhause", "hausintelligenz", "appzentrale", "apple", "fernseher"], content: ["geräte-status", "steuerungen", "automationen", "app-informationen"] },
  { id: "ueberwachung", label: "Überwachung & Lage", terms: ["kamera", "überwachung", "ueberwachung", "bewegung", "ereignis", "alarm", "eigene kamera", "lagebild", "sicherheitskamera"], modules: ["wache", "lagebild", "lagezentrum", "ereignisbus"], content: ["kamerastatus", "ereignisse", "zeitlinie", "karten", "öffentliche-daten"] },
];
const norm = (v) => String(v ?? "").normalize("NFKC").toLocaleLowerCase("de-DE").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim();

// Prüft die Originalgrößen vor jeder Verarbeitung. Nichts wird still abgeschnitten.
export function validiereDokumentText(eingabe = {}) {
  const seitenInput = Array.isArray(eingabe.seiten) ? eingabe.seiten : null;
  if (seitenInput && seitenInput.length > 80) return { status: 413, error: "Maximal 80 Dokumentseiten pro Anfrage." };
  const seiten = seitenInput
    ? seitenInput.map((p, i) => ({ seite: Number.isInteger(p?.seite) && p.seite > 0 ? p.seite : i + 1, text: String(p?.text || "") }))
    : [{ seite: 1, text: String(eingabe.text || "") }];
  if (seiten.some((p) => p.text.length > 5000)) return { status: 413, error: "Eine Dokumentseite ist zu groß. Bitte pro Seite maximal 5.000 Zeichen übergeben." };
  const gesamt = seiten.reduce((sum, p) => sum + p.text.length, 0);
  if (!gesamt) return { status: 400, error: "Kein extrahierter Dokumenttext übergeben." };
  if (gesamt > 80000) return { status: 413, error: "Dokumenttext ist zu groß. Bitte in kleinere Abschnitte aufteilen (maximal 80.000 Zeichen)." };
  return { status: 200, seiten, gesamt };
}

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


// Zerlegt einen einfachen Vergleichsauftrag und entfernt höfliche Nachsätze.
// Die eigentliche Objektauflösung bleibt beim jeweiligen Fachmodul.
export function parseVergleichsAuftrag(prompt = "") {
  const text = String(prompt ?? "").trim().slice(0, 500);
  const match = text.match(/^(?:friday[, ]*)?(?:bitte\s+)?(?:vergleiche?|gegenüberstellung)\s+(?:bitte\s+)?(.+?)\s+(?:mit|und|gegenüber|gegen)\s+(.+?)(?:[.!?]|$)/i);
  if (!match) return null;
  const bereinige = (value) => value.trim().replace(/\s+(?:bitte|miteinander|direkt|für mich|fuer mich)$/i, "").trim();
  const links = bereinige(match[1]);
  const rechts = bereinige(match[2]);
  return links && rechts ? { links, rechts } : null;
}

// Vergleicht zwei strukturierte Datensätze, ohne fehlende Werte zu erraten.
export function erstelleVergleich(a = {}, b = {}, optionen = {}) {
  const links = a && typeof a === "object" && !Array.isArray(a) ? a : {};
  const rechts = b && typeof b === "object" && !Array.isArray(b) ? b : {};
  const angefragt = Array.isArray(optionen.felder) ? optionen.felder : [...new Set([...Object.keys(links), ...Object.keys(rechts)])];
  const felder = angefragt.filter((feld) => typeof feld === "string" && feld.length > 0 && !["__proto__", "prototype", "constructor"].includes(feld)).slice(0, 40);
  const zeilen = felder.map((feld) => {
    const lv = Object.prototype.hasOwnProperty.call(links, feld) && links[feld] != null && links[feld] !== "";
    const rv = Object.prototype.hasOwnProperty.call(rechts, feld) && rechts[feld] != null && rechts[feld] !== "";
    const lw = lv ? vergleichWert(links[feld]) : null;
    const rw = rv ? vergleichWert(rechts[feld]) : null;
    let status = "nicht-verfuegbar";
    if (lv && rv) status = typeof links[feld] === "number" && typeof rechts[feld] === "number" ? (links[feld] === rechts[feld] ? "gleich" : "unterschiedlich") : (norm(lw) === norm(rw) ? "gleich" : "unterschiedlich");
    // Differenzen nur berechnen, wenn der Aufrufer für beide Zahlen dieselbe bekannte Einheit angibt.
    const erlaubteEinheiten = new Set(["mm", "cm", "m", "km", "mg", "g", "kg", "t", "ml", "l", "cm3", "m3", "°c", "k", "w", "kw", "ps", "n", "nm", "bar", "pa", "mpa", "rpm", "1/min", "l/100km", "km/h", "m/s", "wh", "kwh", "ah", "v", "a", "hz"]);
    const einheitRoh = optionen.einheiten && typeof optionen.einheiten[feld] === "string" ? optionen.einheiten[feld].trim() : "";
    const einheit = erlaubteEinheiten.has(einheitRoh.toLocaleLowerCase("de-DE")) ? einheitRoh : "";
    const rohDifferenz = lv && rv && typeof links[feld] === "number" && typeof rechts[feld] === "number" ? rechts[feld] - links[feld] : NaN;
    const differenz = Number.isFinite(rohDifferenz) && Number.isFinite(links[feld]) && Number.isFinite(rechts[feld]) && einheit
      ? { wert: Number(rohDifferenz.toFixed(6)), einheit, richtung: rohDifferenz > 0 ? "rechts-groesser" : rohDifferenz < 0 ? "links-groesser" : "gleich" }
      : null;
    return { feld, links: lw, rechts: rw, status, ...(differenz ? { differenz } : {}) };
  });
  const vergleichbar = zeilen.filter((z) => z.status !== "nicht-verfuegbar");
  return { titelLinks: String(optionen.titelLinks || "Vergleich A").slice(0, 120), titelRechts: String(optionen.titelRechts || "Vergleich B").slice(0, 120), zeilen, zusammenfassung: { merkmale: zeilen.length, unterschiedlich: zeilen.filter((z) => z.status === "unterschiedlich").length, gleich: zeilen.filter((z) => z.status === "gleich").length, fehlen: zeilen.filter((z) => z.status === "nicht-verfuegbar").length, vergleichbarkeit: zeilen.length ? Math.round(vergleichbar.length / zeilen.length * 100) : 0 }, hinweis: "Verglichen werden ausschließlich übergebene Werte. Fehlende Angaben sind keine Nullwerte und werden nicht geschätzt." };
}
function vergleichWert(value) {
  if (typeof value === "string") return value.slice(0, 500);
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.slice(0, 20).map((x) => String(x).slice(0, 120)).join(", ");
  if (value && typeof value === "object") return "[strukturierter Wert – nicht automatisch aufgelöst]";
  return null;
}
// Extrahiert nur explizit beschriftete Messwerte aus übergebenem Quellentext.
// Jeder Treffer behält den Originalausschnitt; das ist ein Recherchehinweis, keine Freigabe.
export function extrahiereTechnischeKennwerte(text, optionen = {}) {
  const quelle = String(optionen.quelle || "Unbekannte Quelle").slice(0, 100);
  const url = /^https?:\/\/\S+$/i.test(String(optionen.url || "")) ? String(optionen.url).slice(0, 500) : "";
  const roh = String(text || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 5000);
  if (!roh) return [];
  const definitionen = [
    ["leistung", /(?:nennleistung|leistung|rated\s+power|power)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(kW|W|PS|hp)\b/giu],
    ["drehmoment", /(?:drehmoment|torque)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(Nm|N·m)\b/giu],
    ["drehzahl", /(?:nenndrehzahl|drehzahl|rotational\s+speed|speed)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(rpm|1\/min|min-1)\b/giu],
    ["gewicht", /(?:gewicht|masse|weight|mass)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(kg|g|t)\b/giu],
    ["laenge", /(?:länge|laenge|length)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(mm|cm|m)\b/giu],
    ["breite", /(?:breite|width)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(mm|cm|m)\b/giu],
    ["hoehe", /(?:höhe|hoehe|height)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(mm|cm|m)\b/giu],
    ["durchmesser", /(?:durchmesser|diameter)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(mm|cm|m)\b/giu],
    ["druck", /(?:druck|pressure)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(bar|MPa|kPa|Pa)\b/giu],
    ["temperatur", /(?:temperatur|temperature)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(°C|K)\b/giu],
    ["wirkungsgrad", /(?:wirkungsgrad|efficiency)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(%)/giu],
    ["spannung", /(?:nennspannung|spannung|voltage)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(kV|V)\b/giu],
    ["strom", /(?:nennstrom|strom|current)\s*[:=]?\s*(-?\d+(?:[.,]\d+)?)\s*(A)\b/giu],
  ];
  const treffer = [];
  for (const [feld, regex] of definitionen) {
    for (const match of roh.matchAll(regex)) {
      const zahl = Number(String(match[1]).replace(",", "."));
      if (!Number.isFinite(zahl) || Math.abs(zahl) > 1e12) continue;
      const index = match.index ?? 0;
      treffer.push({
        feld,
        wert: zahl,
        einheit: match[2],
        original: match[0].slice(0, 180),
        quelle,
        url,
        abrufStatus: "quellentext-hinweis-nicht-verifiziert",
        kontext: roh.slice(Math.max(0, index - 90), Math.min(roh.length, index + match[0].length + 90)).slice(0, 240),
        ...(Number.isInteger(optionen.seite) && optionen.seite > 0 ? { seite: optionen.seite } : {}),
        ...(optionen.dokument ? { dokument: String(optionen.dokument).slice(0, 160) } : {}),
      });
      if (treffer.length >= 30) return treffer;
    }
  }
  return treffer;
}

// Gruppiert gefundene Kennwerte nach technischen Kategorien und bewahrt jeden Seitenbeleg.
export function gruppiereTechnischeKennwerte(kennwerte) {
  if (!Array.isArray(kennwerte)) return [];
  const labels = {
    leistung: "Leistung", drehmoment: "Drehmoment", drehzahl: "Drehzahl",
    gewicht: "Masse und Gewicht", laenge: "Länge", breite: "Breite",
    hoehe: "Höhe", durchmesser: "Durchmesser", druck: "Druck",
    temperatur: "Temperatur", wirkungsgrad: "Wirkungsgrad",
    spannung: "Spannung", strom: "Strom",
  };
  const gruppen = new Map();
  for (const eintrag of kennwerte.slice(0, 2400)) {
    if (!eintrag || !Object.prototype.hasOwnProperty.call(labels, eintrag.feld)) continue;
    const feld = eintrag.feld;
    if (!gruppen.has(feld)) gruppen.set(feld, { feld, titel: labels[feld], werte: [] });
    const gruppe = gruppen.get(feld);
    const schluessel = [eintrag.wert, eintrag.einheit, eintrag.dokument, eintrag.seite, eintrag.quelle].join("|");
    if (!gruppe.werte.some((x) => [x.wert, x.einheit, x.dokument, x.seite, x.quelle].join("|") === schluessel)) {
      gruppe.werte.push({
        wert: eintrag.wert, einheit: eintrag.einheit,
        ...(eintrag.dokument ? { dokument: String(eintrag.dokument).slice(0, 160) } : {}),
        ...(Number.isInteger(eintrag.seite) && eintrag.seite > 0 ? { seite: eintrag.seite } : {}),
        quelle: String(eintrag.quelle || "Unbekannte Quelle").slice(0, 100),
        kontext: String(eintrag.kontext || "").slice(0, 240),
        abrufStatus: "quellentext-hinweis-nicht-verifiziert",
      });
    }
  }
  return [...gruppen.values()].map((gruppe) => ({
    ...gruppe,
    anzahl: gruppe.werte.length,
    seiten: [...new Set(gruppe.werte.map((x) => x.seite).filter(Number.isInteger))].sort((a, b) => a - b),
  }));
}

// Erstellt einen Bericht nur aus extrahierten Kennwerten und belegten Auffälligkeiten.
export function erstelleTechnischenDokumentbericht(eingabe = {}) {
  const kennwerte = Array.isArray(eingabe.kennwerte) ? eingabe.kennwerte.slice(0, 2400) : [];
  const auffaelligkeiten = Array.isArray(eingabe.auffaelligkeiten) ? eingabe.auffaelligkeiten.slice(0, 80) : [];
  const labels = {
    leistung: "Leistung", drehmoment: "Drehmoment", drehzahl: "Drehzahl",
    gewicht: "Masse und Gewicht", laenge: "Länge", breite: "Breite",
    hoehe: "Höhe", durchmesser: "Durchmesser", druck: "Druck",
    temperatur: "Temperatur", wirkungsgrad: "Wirkungsgrad",
    spannung: "Spannung", strom: "Strom",
  };
  const gefunden = [...new Set(kennwerte.map((x) => x?.feld).filter((f) =>
    Object.prototype.hasOwnProperty.call(labels, f)
  ))];
  const nichtErkannt = Array.isArray(eingabe.nichtErkannteFelder)
    ? eingabe.nichtErkannteFelder.filter((f) => Object.prototype.hasOwnProperty.call(labels, f))
    : [];
  const fragen = [];
  for (const a of auffaelligkeiten) {
    if (a?.typ === "einheiten-gemischt") fragen.push({
      typ: a.typ, feld: a.feld,
      frage: "Beziehen sich die Angaben auf dieselbe Variante und denselben Messzustand, und welche Einheit ist maßgeblich?",
      belege: Array.isArray(a.belege) ? a.belege.slice(0, 12) : [],
    });
    else if (a?.typ === "widerspruechliche-angaben") fragen.push({
      typ: a.typ, feld: a.feld,
      frage: "Sind die unterschiedlichen Werte Varianten-, Nenn-, Maximal- oder Betriebswerte, oder liegt ein Dokumentwiderspruch vor?",
      belege: Array.isArray(a.belege) ? a.belege.slice(0, 12) : [],
    });
    else if (a?.typ === "prozentbereich-auffaellig") fragen.push({
      typ: a.typ, feld: a.feld,
      frage: "Welche Definition und welcher Messbezug gelten für diesen Prozentwert?",
      belege: Array.isArray(a.belege) ? a.belege.slice(0, 12) : [],
    });
    else if (a?.typ === "negativer-wert") fragen.push({
      typ: a.typ, feld: a.feld,
      frage: "Ist das Vorzeichen durch Messrichtung, Bezugssystem oder OCR-Erkennung erklärbar?",
      belege: Array.isArray(a.belege) ? a.belege.slice(0, 12) : [],
    });
  }
  return {
    dokument: String(eingabe.dokument || "Technisches Dokument").slice(0, 160),
    kurzueberblick: {
      erkannteKategorien: gefunden.map((f) => ({ feld: f, titel: labels[f] })),
      anzahlKennwertBelege: kennwerte.length,
      anzahlPruefhinweise: auffaelligkeiten.length,
      anzahlOffenerRueckfragen: fragen.length,
    },
    auffaelligkeiten: auffaelligkeiten.map((a) => ({
      typ: String(a.typ || "pruefen").slice(0, 60),
      feld: String(a.feld || "").slice(0, 40),
      titel: String(a.titel || labels[a.feld] || "Prüfhinweis").slice(0, 80),
      schwere: "manuell-pruefen",
      meldung: String(a.meldung || "Originalangabe prüfen.").slice(0, 400),
      belege: Array.isArray(a.belege) ? a.belege.slice(0, 12) : [],
    })),
    nichtErkannteKategorien: nichtErkannt.map((f) => ({ feld: f, titel: labels[f] })),
    hinweisZuFehlendenAngaben: "Nicht erkannte Kategorien sind keine festgestellten Fehler und nicht automatisch Pflichtangaben. Ob sie benötigt werden, hängt von Bauteil, Einsatz und Herstellerdokumentation ab.",
    rueckfragen: fragen.slice(0, 20),
    ursachenanalyse: analysiereMoeglicheTechnischeUrsachen(auffaelligkeiten),
    protokoll: {
      status: "vorlaeufige-dokumentauswertung",
      erstelltAm: typeof eingabe.abgerufenAm === "string" ? eingabe.abgerufenAm.slice(0, 40) : null,
      extraktion: {
        seitenGeprueft: Number.isInteger(eingabe.seitenGeprueft) ? Math.max(0, eingabe.seitenGeprueft) : null,
        zeichenGeprueft: Number.isInteger(eingabe.zeichenGeprueft) ? Math.max(0, eingabe.zeichenGeprueft) : null,
        methode: String(eingabe.extraktionsMethode || "nicht angegeben").slice(0, 100),
      },
      messwerte: kennwerte.map((x) => ({
        feld: x.feld, titel: labels[x.feld] || x.feld,
        wert: x.wert, einheit: String(x.einheit || "").slice(0, 24),
        ...(Number.isInteger(x.seite) && x.seite > 0 ? { seite: x.seite } : {}),
        dokument: String(x.dokument || eingabe.dokument || "").slice(0, 160),
        quelle: String(x.quelle || "").slice(0, 120),
        kontext: String(x.kontext || "").slice(0, 300),
      })),
      pruefhinweise: auffaelligkeiten.map((a) => ({
        typ: String(a.typ || "pruefen").slice(0, 60),
        feld: String(a.feld || "").slice(0, 40),
        meldung: String(a.meldung || "").slice(0, 400),
        belege: Array.isArray(a.belege) ? a.belege.slice(0, 12) : [],
      })),
      offeneRueckfragen: fragen.slice(0, 20),
      nichtErkannteKategorien: nichtErkannt.map((f) => ({ feld: f, titel: labels[f] })),
      pruefumfang: "Nur erkannte Textstellen und die übergebenen Dokumentseiten; keine vollständige technische Validierung.",
    },
    grenzen: [
      "Der Bericht beruht ausschließlich auf eindeutig beschrifteten Texttreffern.",
      "Nicht erkannte Angaben können im Dokument vorhanden sein, aber durch Layout oder OCR übersehen worden sein.",
      "Es werden keine Sicherheitsfreigaben, Defektdiagnosen oder herstellerspezifischen Grenzwerte abgeleitet.",
      "Originalseiten und aktuelle Herstellerunterlagen müssen geprüft werden.",
    ],
  };
}

// Markiert nachvollziehbare Auffälligkeiten, ohne technische Grenzwerte zu erfinden.
export function pruefeTechnischeAuffaelligkeiten(kennwerte = []) {
  if (!Array.isArray(kennwerte)) return [];
  const labels = {
    leistung: "Leistung", drehmoment: "Drehmoment", drehzahl: "Drehzahl",
    gewicht: "Masse und Gewicht", laenge: "Länge", breite: "Breite",
    hoehe: "Höhe", durchmesser: "Durchmesser", druck: "Druck",
    temperatur: "Temperatur", wirkungsgrad: "Wirkungsgrad",
    spannung: "Spannung", strom: "Strom",
  };
  const gruppen = new Map();
  for (const x of kennwerte.slice(0, 2400)) {
    if (!x || !Object.prototype.hasOwnProperty.call(labels, x.feld) ||
        !Number.isFinite(x.wert) || typeof x.einheit !== "string") continue;
    if (!gruppen.has(x.feld)) gruppen.set(x.feld, []);
    gruppen.get(x.feld).push(x);
  }
  const auffaelligkeiten = [];
  const belege = (werte) => werte.slice(0, 12).map((x) => ({
    wert: x.wert, einheit: x.einheit,
    ...(Number.isInteger(x.seite) && x.seite > 0 ? { seite: x.seite } : {}),
    dokument: String(x.dokument || "").slice(0, 160),
    quelle: String(x.quelle || "").slice(0, 100),
    kontext: String(x.kontext || "").slice(0, 240),
  }));
  for (const [feld, werte] of gruppen) {
    const einheiten = [...new Set(werte.map((x) => x.einheit))];
    const verschiedene = new Set(werte.map((x) => String(x.wert) + "|" + x.einheit));
    if (einheiten.length > 1) auffaelligkeiten.push({
      typ: "einheiten-gemischt", feld, titel: labels[feld],
      schwere: "pruefen", meldung: "Für diese Kategorie wurden unterschiedliche Einheiten gefunden. Ohne Umrechnung ist kein direkter Zahlenvergleich zulässig.",
      belege: belege(werte),
    });
    if (verschiedene.size > 1 && werte.length > 1) auffaelligkeiten.push({
      typ: "widerspruechliche-angaben", feld, titel: labels[feld],
      schwere: "pruefen", meldung: "Mehrere unterschiedliche Angaben für dieselbe technische Kategorie gefunden. Es ist nicht erkennbar, ob Varianten, Betriebszustände oder ein Dokumentfehler vorliegen.",
      belege: belege(werte),
    });
    const unzulaessigNegativ = new Set(["leistung","drehmoment","drehzahl","gewicht","laenge","breite","hoehe","durchmesser","druck","wirkungsgrad","spannung","strom"]);
    const negative = unzulaessigNegativ.has(feld) ? werte.filter((x) => x.wert < 0) : [];
    if (negative.length) auffaelligkeiten.push({
      typ: "negativer-wert", feld, titel: labels[feld],
      schwere: "pruefen", meldung: "Ein negativer Wert wurde erkannt. Bitte Originalseite und Kontext prüfen; Vorzeichen können je nach Messkonvention dennoch Bedeutung haben.",
      belege: belege(negative),
    });
    if (feld === "wirkungsgrad") {
      const ausserhalb = werte.filter((x) => x.einheit === "%" && (x.wert < 0 || x.wert > 100));
      if (ausserhalb.length) auffaelligkeiten.push({
        typ: "prozentbereich-auffaellig", feld, titel: labels[feld],
        schwere: "pruefen", meldung: "Ein als Prozent angegebener Wirkungsgrad liegt außerhalb von 0 bis 100. Definition, Messbezug und Originalquelle prüfen.",
        belege: belege(ausserhalb),
      });
    }
  }
  return auffaelligkeiten.slice(0, 80);
}

// Erstellt eine gemeinsame, beleggestützte Übersicht aus bereits ausgewerteten Dokumenten.

// Leitet mögliche Erklärungen aus bekannten Prüfhinweisen ab; keine Defektdiagnose.
export function analysiereMoeglicheTechnischeUrsachen(auffaelligkeiten = []) {
  if (!Array.isArray(auffaelligkeiten)) return { status: "keine-pruefhinweise", faelle: [] };
  const katalog = {
    "einheiten-gemischt": {
      erklaerungen: ["Unterschiedliche Einheitensysteme oder Schreibweisen", "Unterschiedliche Varianten oder Messbezüge", "OCR hat eine Einheit falsch erkannt"],
      pruefschritte: ["Einheit auf der Originalseite kontrollieren", "Modell, Variante und Messbezug abgleichen", "Vor Zahlenvergleich eine bestätigte Umrechnung festlegen"],
    },
    "widerspruechliche-angaben": {
      erklaerungen: ["Nennwert und Maximal- oder Betriebswert wurden gemeinsam erfasst", "Unterschiedliche Modellstände oder Baujahre", "Abweichende Messbedingungen oder Bezugsgrößen", "Übertragungs-, Druck- oder OCR-Fehler"],
      pruefschritte: ["Überschriften, Tabellenfußnoten und Textumfeld lesen", "Modellkennung, Baujahr und Versionsstand vergleichen", "Werte anhand aktueller Herstellerunterlagen prüfen"],
    },
    "negativer-wert": {
      erklaerungen: ["Das Vorzeichen beschreibt eine Messrichtung oder ein Bezugssystem", "Der Wert ist relativ zu einem Nullpunkt angegeben", "Ein Minuszeichen wurde durch OCR oder Layout falsch zugeordnet"],
      pruefschritte: ["Vorzeichen und Einheit im Original prüfen", "Messrichtung und Nullpunkt im Dokument nachlesen", "Extrahierten Text mit der Seitenansicht vergleichen"],
    },
    "prozentbereich-auffaellig": {
      erklaerungen: ["Der Wert verwendet eine andere Definition oder Bezugsgröße", "Dezimal- oder Prozentformat wurde falsch interpretiert", "OCR hat Zahl und Einheit falsch zugeordnet"],
      pruefschritte: ["Definition und Bezugsgröße im Original prüfen", "Dezimaltrennzeichen und Prozentzeichen kontrollieren", "Messmethode mit der Quelle abgleichen"],
    },
  };
  const faelle = auffaelligkeiten.slice(0, 80).map((a) => {
    const regel = katalog[a?.typ];
    return {
      typ: String(a?.typ || "unbekannt").slice(0, 60),
      feld: String(a?.feld || "").slice(0, 40),
      titel: String(a?.titel || "Technischer Prüfhinweis").slice(0, 80),
      status: "hypothesen-manuell-pruefen",
      erklaerungen: regel ? regel.erklaerungen : ["Die vorhandenen Angaben reichen nicht aus, um mögliche Ursachen einzugrenzen."],
      pruefschritte: regel ? regel.pruefschritte : ["Originalseite und vollständigen Kontext prüfen", "Aktuelle Herstellerunterlagen heranziehen"],
      belege: Array.isArray(a?.belege) ? a.belege.slice(0, 12).map((x) => ({
        wert: Number.isFinite(x?.wert) ? x.wert : null,
        einheit: String(x?.einheit || "").slice(0, 24),
        dokument: String(x?.dokument || "").slice(0, 160),
        ...(Number.isInteger(x?.seite) && x.seite > 0 ? { seite: x.seite } : {}),
        quelle: String(x?.quelle || "").slice(0, 100),
        kontext: String(x?.kontext || "").slice(0, 240),
      })) : [],
    };
  });
  return {
    status: faelle.length ? "hypothesen-zur-manuellen-pruefung" : "keine-pruefhinweise",
    anzahlFaelle: faelle.length,
    faelle,
    hinweis: "Die Erklärungen sind ungeprüfte Möglichkeiten, keine festgestellten Ursachen. Keine Defektdiagnose, Sicherheitsfreigabe oder automatische Reparaturempfehlung.",
  };
}


/**
 * Wandelt technische Prüfhinweise in eine nachvollziehbare Prüfliste um.
 * Keine Risikoeinstufung, Reparaturanweisung oder Freigabe.
 */
export function erstelleTechnischePruefcheckliste(auffaelligkeiten = []) {
  if (!Array.isArray(auffaelligkeiten)) {
    return { erkannt: false, error: "Bitte eine Liste technischer Prüfhinweise übergeben.", punkte: [] };
  }
  const katalog = {
    "einheiten-gemischt": {
      titel: "Einheiten am Original prüfen",
      aufgaben: ["Einheiten und Schreibweisen auf den Originalseiten ablesen", "Messbezug und Modellvariante dokumentieren", "Eine Umrechnung nur mit bestätigter Bezugsdefinition durchführen"],
    },
    "widerspruechliche-angaben": {
      titel: "Abweichende technische Angaben abgleichen",
      aufgaben: ["Nennwert, Maximalwert und Betriebswert anhand der Überschrift unterscheiden", "Modell, Baujahr und Versionsstand der Quellen abgleichen", "Abweichung mit aktuellen Herstellerunterlagen verifizieren"],
    },
    "negativer-wert": {
      titel: "Vorzeichen und Messbezug kontrollieren",
      aufgaben: ["Vorzeichen direkt auf der Originalseite kontrollieren", "Messrichtung und Bezugspunkt im Dokument nachlesen", "OCR-Text mit der Seitenansicht vergleichen"],
    },
    "prozentbereich-auffaellig": {
      titel: "Prozentangabe und Bezugsgröße kontrollieren",
      aufgaben: ["Definition der Prozentangabe in der Quelle prüfen", "Dezimaltrennzeichen und Prozentzeichen kontrollieren", "Bezugsgröße und Messmethode dokumentieren"],
    },
  };
  const punkte = auffaelligkeiten.slice(0, 80).map((a, index) => {
    const regel = katalog[a?.typ];
    return {
      id: index + 1,
      typ: String(a?.typ || "unbekannt").slice(0, 60),
      kategorie: String(a?.titel || a?.feld || "Technischer Prüfhinweis").slice(0, 100),
      titel: regel?.titel || "Originalangaben manuell prüfen",
      status: "offen",
      pruefschritte: regel?.aufgaben || ["Originalseite und vollständigen Kontext prüfen", "Quelle und Dokumentversion verifizieren"],
      belege: Array.isArray(a?.belege) ? a.belege.slice(0, 12).map((x) => ({
        wert: Number.isFinite(x?.wert) ? x.wert : null,
        einheit: String(x?.einheit || "").slice(0, 24),
        dokument: String(x?.dokument || "").slice(0, 160),
        ...(Number.isInteger(x?.seite) && x.seite > 0 ? { seite: x.seite } : {}),
        quelle: String(x?.quelle || "").slice(0, 100),
        kontext: String(x?.kontext || "").slice(0, 240),
      })) : [],
    };
  });
  return {
    erkannt: true,
    status: punkte.length ? "manuelle-pruefung-ausstehend" : "keine-pruefpunkte",
    zusammenfassung: { anzahl: punkte.length, offen: punkte.length, erledigt: 0 },
    punkte,
    hinweis: "Die Liste strukturiert Quellenprüfungen. Sie bewertet weder Gefährdung noch Bauteilsicherheit und gibt keine Reparatur- oder Betriebsfreigabe.",
  };
}

export function erstelleTechnischeGesamtuebersicht(dokumente = []) {
  if (!Array.isArray(dokumente)) return { erkannt: false, error: "Bitte eine Dokumentliste übergeben." };
  if (dokumente.length < 2) return { erkannt: false, error: "Für eine Gesamtübersicht werden mindestens zwei Dokumentanalysen benötigt." };
  if (dokumente.length > 20) return { erkannt: false, error: "Maximal 20 Dokumentanalysen pro Gesamtübersicht." };
  const labels = {
    leistung: "Leistung", drehmoment: "Drehmoment", drehzahl: "Drehzahl",
    gewicht: "Masse und Gewicht", laenge: "Länge", breite: "Breite",
    hoehe: "Höhe", durchmesser: "Durchmesser", druck: "Druck",
    temperatur: "Temperatur", wirkungsgrad: "Wirkungsgrad",
    spannung: "Spannung", strom: "Strom",
  };
  const erlaubt = new Set(Object.keys(labels));
  const titel = (d, n) => String(d?.dokument || d?.bericht?.dokument || `Dokument ${n + 1}`).slice(0, 160);
  const metadaten = (d) => ({
    version: typeof d.version === "string" ? d.version.slice(0, 80) : null,
    modell: typeof d.modell === "string" ? d.modell.slice(0, 120) : null,
    baujahr: Number.isInteger(d.baujahr) && d.baujahr >= 1800 && d.baujahr <= 2200 ? d.baujahr : null,
    dokumentDatum: typeof d.dokumentDatum === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.dokumentDatum) && !Number.isNaN(Date.parse(d.dokumentDatum)) && new Date(d.dokumentDatum).toISOString().slice(0, 10) === d.dokumentDatum ? d.dokumentDatum : null,
  });
  const alle = [];
  const dokumentListe = [];
  const matrix = new Map();
  for (let n = 0; n < dokumente.length; n++) {
    const d = dokumente[n];
    if (!d || typeof d !== "object" || Array.isArray(d)) continue;
    const werte = Array.isArray(d.kennwerte) ? d.kennwerte : [];
    if (werte.length > 2400 || alle.length + werte.length > 4800) {
      return { erkannt: false, error: "Maximal 2.400 Kennwerte je Dokument und 4.800 Kennwerte insgesamt." };
    }
    const name = titel(d, n);
    const dokumentIndex = dokumentListe.length;
    const dokumentWerte = new Map();
    dokumentListe.push({
      dokument: name,
      ...metadaten(d),
      erkannteKennwerte: werte.filter((x) => x && erlaubt.has(x.feld)).length,
      seitenGeprueft: Number.isInteger(d.seitenGeprueft) ? d.seitenGeprueft : null,
      abgerufenAm: typeof d.abgerufenAm === "string" ? d.abgerufenAm.slice(0, 40) : null,
    });
    for (const x of werte) {
      if (!x || !erlaubt.has(x.feld) || !Number.isFinite(x.wert) || typeof x.einheit !== "string") continue;
      const beleg = {
        feld: x.feld, wert: x.wert, einheit: x.einheit.slice(0, 24),
        dokument: String(x.dokument || name).slice(0, 160),
        ...(Number.isInteger(x.seite) && x.seite > 0 ? { seite: x.seite } : {}),
        quelle: String(x.quelle || "").slice(0, 120),
        kontext: String(x.kontext || "").slice(0, 300),
      };
      alle.push(beleg);
      if (!dokumentWerte.has(x.feld)) dokumentWerte.set(x.feld, []);
      dokumentWerte.get(x.feld).push(beleg);
    }
    matrix.set(dokumentIndex, dokumentWerte);
  }
  if (dokumentListe.length < 2) return { erkannt: false, error: "Mindestens zwei gültige Dokumentanalysen werden benötigt." };
  const gruppen = gruppiereTechnischeKennwerte(alle);
  const technischePruefhinweise = pruefeTechnischeAuffaelligkeiten(alle);
  const ursachenanalyse = analysiereMoeglicheTechnischeUrsachen(technischePruefhinweise);
  const dokumentMatrix = gruppen.map((g) => ({
    feld: g.feld,
    titel: labels[g.feld],
    proDokument: dokumentListe.map((d, index) => {
      const werte = matrix.get(index)?.get(g.feld) || [];
      return {
        dokument: d.dokument,
        status: werte.length ? "gefunden" : "nicht-erkannt",
        werte: werte.slice(0, 100),
      };
    }),
  }));
  const aenderungen = gruppen.map((g) => {
    const proDokument = dokumentListe.map((d, index) => ({
      dokument: d.dokument,
      datum: d.dokumentDatum,
      version: d.version,
      werte: (matrix.get(index)?.get(g.feld) || []).slice(0, 100),
    }));
    const mitWerten = proDokument.filter((x) => x.werte.length);
    const sortierbar = mitWerten.length >= 2 && mitWerten.every((x) => x.datum) &&
      new Set(mitWerten.map((x) => x.datum)).size === mitWerten.length;
    const geordnet = sortierbar
      ? [...mitWerten].sort((a, b) => a.datum.localeCompare(b.datum))
      : mitWerten;
    const erster = geordnet[0], letzter = geordnet[geordnet.length - 1];
    let status = "nicht-ausreichend-belegt";
    let vergleich;
    if (mitWerten.length >= 2) {
      if (erster.werte.length !== 1 || letzter.werte.length !== 1) {
        status = "mehrere-werte-manuell-pruefen";
      } else {
        const a = erster.werte[0], b = letzter.werte[0];
        if (a.einheit !== b.einheit) status = "einheiten-unterschiedlich-kein-delta";
        else if (a.wert === b.wert) status = "unveraendert";
        else status = "wert-geaendert";
        vergleich = {
          von: { dokument: erster.dokument, datum: erster.datum, version: erster.version, wert: a.wert, einheit: a.einheit, seite: a.seite ?? null },
          zu: { dokument: letzter.dokument, datum: letzter.datum, version: letzter.version, wert: b.wert, einheit: b.einheit, seite: b.seite ?? null },
          ...(a.einheit === b.einheit ? { differenz: b.wert - a.wert } : {}),
        };
      }
    }
    return {
      feld: g.feld,
      titel: labels[g.feld],
      status,
      reihenfolge: sortierbar ? "nach-dokumentDatum" : "eingabereihenfolge-nicht-chronologisch-bestaetigt",
      anzahlDokumenteMitWerten: mitWerten.length,
      ...(vergleich ? { vergleich } : {}),
    };
  });
  const kategorien = gruppen.map((g) => ({
    feld: g.feld, titel: labels[g.feld], anzahlBelege: g.anzahl,
    dokumente: [...new Set(g.werte.map((x) => x.dokument))],
    werte: g.werte.slice(0, 160),
    seiten: g.seiten,
    einheiten: [...new Set(g.werte.map((x) => x.einheit))],
  }));
  const abweichungen = [];
  for (const g of gruppen) {
    const signaturen = new Set(g.werte.map((x) => String(x.wert) + "|" + x.einheit));
    const quellenDokumente = [...new Set(g.werte.map((x) => x.dokument))];
    if (signaturen.size > 1 && quellenDokumente.length > 1) {
      abweichungen.push({
        typ: "dokumentuebergreifende-abweichung",
        feld: g.feld, titel: labels[g.feld],
        hinweis: "Dokumente enthalten unterschiedliche Werte oder Einheiten. Das kann durch Modellvarianten, Baujahre, Messbedingungen oder Dokumentfehler entstehen und ist kein automatisch festgestellter Widerspruch.",
        belege: g.werte.slice(0, 24),
      });
    }
  }
  return {
    erkannt: true,
    profil: "werkstatt",
    status: "vorlaeufige-dokumentuebergreifende-uebersicht",
    dokumente: dokumentListe,
    zusammenfassung: {
      anzahlDokumente: dokumentListe.length,
      anzahlKennwertBelege: alle.length,
      anzahlTechnischeKategorien: kategorien.length,
      anzahlDokumentuebergreifenderAbweichungen: abweichungen.length,
    },
    kategorien,
    dokumentMatrix,
    aenderungsanalyse: aenderungen,
    dokumentuebergreifendeAbweichungen: abweichungen.slice(0, 80),
    technischePruefhinweise,
    ursachenanalyse,
    pruefcheckliste: erstelleTechnischePruefcheckliste(technischePruefhinweise),
    pruefumfang: "Nur bereits extrahierte, eindeutig beschriftete Kennwerte aus den übergebenen Dokumentanalysen. Keine automatische Einheitenumrechnung und keine Gleichsetzung unterschiedlicher Modellvarianten.",
    hinweis: "Abweichungen sind Prüfhinweise, keine Diagnose. Vor einer technischen Entscheidung Modell, Baujahr, Variante, Betriebszustand und Originalseiten abgleichen.",
  };
}

// Vergleicht zwei bereits extrahierte Dokumente. Werte werden nur bei gleicher Einheit numerisch differenziert.
export function vergleicheDokumentKennwerte(links = {}, rechts = {}) {
  const gruppenL = Array.isArray(links.kennwertGruppen) ? links.kennwertGruppen : gruppiereTechnischeKennwerte(links.kennwerte);
  const gruppenR = Array.isArray(rechts.kennwertGruppen) ? rechts.kennwertGruppen : gruppiereTechnischeKennwerte(rechts.kennwerte);
  const mapL = new Map(gruppenL.map((g) => [g.feld, g]));
  const mapR = new Map(gruppenR.map((g) => [g.feld, g]));
  const felder = [...new Set([...mapL.keys(), ...mapR.keys()])].filter((f) =>
    Object.prototype.hasOwnProperty.call({ leistung:1,drehmoment:1,drehzahl:1,gewicht:1,laenge:1,breite:1,hoehe:1,durchmesser:1,druck:1,temperatur:1,wirkungsgrad:1,spannung:1,strom:1 }, f)
  );
  const zeilen = felder.map((feld) => {
    const l = mapL.get(feld), r = mapR.get(feld);
    const lv = Array.isArray(l?.werte) ? l.werte.slice(0, 100) : [];
    const rv = Array.isArray(r?.werte) ? r.werte.slice(0, 100) : [];
    const kompakt = (werte) => werte.map((x) => ({
      wert: Number.isFinite(x?.wert) ? x.wert : null,
      einheit: String(x?.einheit || "").slice(0, 16),
      ...(Number.isInteger(x?.seite) && x.seite > 0 ? { seite: x.seite } : {}),
      dokument: String(x?.dokument || "").slice(0, 160),
      quelle: String(x?.quelle || "").slice(0, 100),
      kontext: String(x?.kontext || "").slice(0, 240),
    }));
    const linksWerte = kompakt(lv), rechtsWerte = kompakt(rv);
    const exaktGleich = linksWerte.length === rechtsWerte.length && linksWerte.every((x, n) =>
      x.wert === rechtsWerte[n]?.wert && x.einheit === rechtsWerte[n]?.einheit
    );
    let differenz;
    if (linksWerte.length === 1 && rechtsWerte.length === 1 &&
        Number.isFinite(linksWerte[0].wert) && Number.isFinite(rechtsWerte[0].wert) &&
        linksWerte[0].einheit && linksWerte[0].einheit === rechtsWerte[0].einheit) {
      const delta = rechtsWerte[0].wert - linksWerte[0].wert;
      differenz = { wert: delta, einheit: linksWerte[0].einheit, richtung: delta === 0 ? "gleich" : delta > 0 ? "rechts-groesser" : "links-groesser" };
    }
    return {
      feld, titel: String(l?.titel || r?.titel || feld).slice(0, 80),
      status: !linksWerte.length || !rechtsWerte.length ? "nicht-verfuegbar" : exaktGleich ? "gleich" : "unterschiedlich",
      links: { dokument: String(links.dokument || "Dokument A").slice(0,160), werte: linksWerte },
      rechts: { dokument: String(rechts.dokument || "Dokument B").slice(0,160), werte: rechtsWerte },
      ...(differenz ? { differenz } : {}),
      hinweis: "Quellentext-Hinweise; Werte und Seitenbelege am Originaldokument prüfen.",
    };
  });
  const zusammenfassung = {
    gleich: zeilen.filter((x) => x.status === "gleich").length,
    unterschiedlich: zeilen.filter((x) => x.status === "unterschiedlich").length,
    fehlen: zeilen.filter((x) => x.status === "nicht-verfuegbar").length,
  };
  return { dokumente: [String(links.dokument || "Dokument A").slice(0,160), String(rechts.dokument || "Dokument B").slice(0,160)], zeilen, zusammenfassung, hinweis: "Kein automatischer Einheitenwechsel. OCR- und Extraktionsfehler sind möglich; Originalseiten prüfen." };
}

// Kleine zustandsfreie Rotationshilfe für Browser- oder App-Adapter.
// Die UI entscheidet selbst, wie der aktuelle Inhalt in bestehenden Elementen angezeigt wird.
export function naechsterIndex(index, anzahl) {
  const n = Math.floor(Number(anzahl));
  if (!Number.isFinite(n) || n <= 0) return -1;
  return ((Math.floor(Number(index) || 0) + 1) % n + n) % n;
}

 // Erkennt nur explizite PDF-Such-/Lese-/Analyseaufträge aus Chat oder Sprachtranskription.
export function erkennePdfAuftrag(prompt) {
  const text = String(prompt || "").slice(0, 4000).trim();
  if (!/\bpdf\b/i.test(text)) return null;
  if (!/\b(?:such(?:e|en)?|find(?:e|en)?|analysier(?:e|en)?|auswert(?:e|en)?|lies(?:t)?|lese|durchsuch(?:e|en)?)\b/i.test(text)) return null;
  const suchtext = text
    .replace(/\b(?:friday|freitag)\b[:,]?/ig, " ")
    .replace(/\b(?:bitte|suche|such|finde|finden|analysiere|analysieren|auswerte|auswerten|lies|lese|durchsuche|durchsuchen|pdf|datei|dokument|meine|mein|meiner|meinen|meinem|das|der|die|den|dem|ein|eine|einer|eines|einem|einen|dieses|diese|diesen|dieser|diesem|mal|mir|und|oder|sie|er|es|ihm|ihn|ihr)\b/ig, " ")
    .replace(/\.pdf\b/ig, " ")
    .replace(/[\s,;:!?]+/g, " ")
    .trim()
    .replace(/[.,;:!?]+$/, "")
    .trim()
    .slice(0, 200);
  return { suchtext };
}

// Bricht nur eine laufende PDF-Trefferauswahl ab; normale Korrekturen bleiben normale Chat-Nachrichten.
export function istPdfAuswahlAbbruch(eingabe) {
  const text = String(eingabe || "").toLocaleLowerCase("de-DE")
    .replace(/[.!?]+$/g, "").replace(/\s+/g, " ").trim();
  return /^(?:abbrechen|abbruch|auswahl abbrechen|pdf abbrechen|stopp|stop|pdf stopp|doch nicht|vergiss es)$/.test(text);
}

// Wählt nur einen Treffer aus der unmittelbar zuvor angebotenen PDF-Liste.
export function waehlePdfKandidat(kandidaten, eingabe) {
  if (!Array.isArray(kandidaten) || !kandidaten.length) return null;
  const text = String(eingabe || "").trim();
  if (!text || text.length > 240) return null;
  const nummer = text.match(/^(?:nummer|nr\.?|pdf)?\s*(\d{1,2})\s*[.!]?$/i);
  if (nummer) {
    const index = Number(nummer[1]) - 1;
    return Number.isInteger(index) && index >= 0 && index < kandidaten.length ? kandidaten[index] : null;
  }
  const name = text.toLocaleLowerCase("de-DE");
  const matches = kandidaten.filter((pfad) => String(pfad).split(/[\\/]/).pop().toLocaleLowerCase("de-DE") === name);
  return matches.length === 1 ? matches[0] : null;
}
