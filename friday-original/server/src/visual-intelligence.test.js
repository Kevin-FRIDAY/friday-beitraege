import test from "node:test";
import assert from "node:assert/strict";
import { erkenneThemen, erstellePlan, kuratiereInhalte, naechsterIndex, erstelleVergleich, parseVergleichsAuftrag, extrahiereTechnischeKennwerte, gruppiereTechnischeKennwerte, vergleicheDokumentKennwerte, pruefeTechnischeAuffaelligkeiten, analysiereMoeglicheTechnischeUrsachen, erstelleTechnischenDokumentbericht, erstelleTechnischeGesamtuebersicht, erstelleTechnischePruefcheckliste, validiereDokumentText, erkennePdfAuftrag, waehlePdfKandidat, istPdfAuswahlAbbruch } from "./visual-intelligence.js";

test("erkennt Welt- und Ortsaufgaben", () => {
  const t = erkenneThemen("Zeig mir Japan mit Karte und Nachrichten");
  assert.equal(t[0].id, "welt");
  assert.ok(t[0].modules.includes("lagezentrum"));
});

test("erkennt technische 3D-Aufgaben und mehrere passende Profile", () => {
  const t = erkenneThemen("Baue ein 3D-Modell von einem Motorradmotor");
  assert.ok(t.some((x) => x.id === "werkstatt"));
  assert.ok(t.some((x) => x.id === "fahrzeuge"));
});

test("Überwachungsprofil bleibt auf öffentliche Lagequellen und Freigabegrenzen beschränkt", () => {
  const p = erstellePlan("Zeig mir öffentliche Ereignisse und ein Lagebild");
  assert.equal(p.primaer, "ueberwachung");
  assert.ok(p.module.includes("wache"));
  assert.equal(p.sicherheit.keineKameraOhneFreigabe, true);
  assert.equal(p.sicherheit.keinePersonenidentifizierung, true);
  assert.equal(p.sicherheit.keineEchtgeldaktionen, true);
});

test("Plan hält Designneutralität, Rotation und Sicherheitsgrenzen fest", () => {
  const p = erstellePlan("Zeig mir Aktien und Charts", { wechselSekunden: 2 });
  assert.equal(p.primaer, "finanzen");
  assert.equal(p.rotation.wechselSekunden, 5);
  assert.equal(p.rotation.pausiertBeiInteraktion, true);
  assert.equal(p.sicherheit.keineEchtgeldaktionen, true);
  assert.equal(p.vergleich.automatisch, false);
});

test("Inhalte werden dedupliziert, URLs beschränkt und Datenalter markiert", () => {
  const now = Date.parse("2026-12-04T00:00:00.000Z");
  const items = kuratiereInhalte([
    { title: "Meldung A", link: "https://example.org/a", source: "Quelle A", date: "2026-11-01" },
    { title: "Duplikat A", link: "https://example.org/a", source: "Quelle B" },
    { title: "Unsichere URL", link: "javascript:alert(1)", source: "X" },
  ], { jetzt: now });
  assert.equal(items.length, 2);
  assert.equal(items[0].veraltet, true);
  assert.equal(items[1].url, "");
  assert.equal(items[0].quelle, "Quelle A");
});

test("Rotation läuft zyklisch und verträgt leere Listen", () => {
  assert.equal(naechsterIndex(0, 3), 1);
  assert.equal(naechsterIndex(2, 3), 0);
  assert.equal(naechsterIndex(0, 0), -1);
});

test("Vergleich erkennt gleiche, unterschiedliche und fehlende Werte", () => {
  const v = erstelleVergleich({ leistung: 100, kraftstoff: "Benzin", gewicht: 150 }, { leistung: 120, kraftstoff: "Benzin" }, { titelLinks: "A", titelRechts: "B" });
  assert.equal(v.zusammenfassung.unterschiedlich, 1);
  assert.equal(v.zusammenfassung.gleich, 1);
  assert.equal(v.zusammenfassung.fehlen, 1);
});

test("Vergleich ignoriert gefährliche Feldnamen und begrenzt die Ausgabe", () => {
  const felder = ["constructor", "sicher", ...Array.from({ length: 60 }, (_, i) => "feld" + i)];
  const v = erstelleVergleich({ constructor: "x", sicher: "ja" }, { constructor: "y", sicher: "ja" }, { felder });
  assert.equal(v.zeilen.some((z) => z.feld === "constructor"), false);
  assert.equal(v.zeilen.length, 40);
  assert.equal(v.zusammenfassung.gleich, 1);
});


test("Vergleichsauftrag wird als Länderprofil erkannt", () => {
  const p = erstellePlan("Vergleiche Deutschland mit Japan");
  assert.equal(p.primaer, "welt");
  assert.equal(p.sicherheit.keineEchtgeldaktionen, true);
});


test("Vergleichsauftrag bereinigt höfliche Zusätze und optionale Anrede", () => {
  assert.deepEqual(parseVergleichsAuftrag("FRIDAY, vergleiche bitte Deutschland mit Japan bitte"), { links: "Deutschland", rechts: "Japan" });
  assert.deepEqual(parseVergleichsAuftrag("Vergleiche Deutschland und Japan miteinander."), { links: "Deutschland", rechts: "Japan" });
  assert.equal(parseVergleichsAuftrag("Zeig mir Deutschland"), null);
});


test("Vergleichsparser akzeptiert zwei Fahrzeugnamen", () => {
  assert.deepEqual(parseVergleichsAuftrag("Vergleiche Can-Am Ryker mit Peugeot 206 CC bitte"), { links: "Can-Am Ryker", rechts: "Peugeot 206 CC" });
});

test("Vergleich berechnet Differenzen nur mit explizit gleicher erlaubter Einheit", () => {
  const v = erstelleVergleich(
    { leistung: 100, breite: 12, unbekannt: 5 },
    { leistung: 125, breite: 15, unbekannt: 8 },
    { einheiten: { leistung: "kW", breite: "cm", unbekannt: "fantasie" } }
  );
  assert.deepEqual(v.zeilen[0].differenz, { wert: 25, einheit: "kW", richtung: "rechts-groesser" });
  assert.deepEqual(v.zeilen[1].differenz, { wert: 3, einheit: "cm", richtung: "rechts-groesser" });
  assert.equal("differenz" in v.zeilen[2], false);
});

test("Vergleich erfindet keine Differenz bei fehlender Einheit oder nichtnumerischen Werten", () => {
  const v = erstelleVergleich(
    { gewicht: 100, material: "Stahl" },
    { gewicht: 120, material: "Aluminium" },
    { einheiten: { gewicht: "kg" } }
  );
  assert.equal(v.zeilen[0].differenz.wert, 20);
  assert.equal("differenz" in v.zeilen[1], false);
  const ohneEinheit = erstelleVergleich({ leistung: 100 }, { leistung: 120 });
  assert.equal("differenz" in ohneEinheit.zeilen[0], false);
});

test("Technische Kennwerte werden nur bei ausdrücklich beschrifteten Zahlen mit Einheit erkannt", () => {
  const treffer = extrahiereTechnischeKennwerte(
    "Nennleistung: 125 kW; Drehmoment 320 Nm; Gewicht: 42 kg. Maximalwert 900 bleibt unbeschriftet.",
    { quelle: "Technischer Bericht", url: "https://example.org/report" }
  );
  assert.equal(treffer.length, 3);
  assert.deepEqual(treffer.map((x) => [x.feld, x.wert, x.einheit]), [
    ["leistung", 125, "kW"],
    ["drehmoment", 320, "Nm"],
    ["gewicht", 42, "kg"],
  ]);
  assert.equal(treffer[0].abrufStatus, "quellentext-hinweis-nicht-verifiziert");
  assert.match(treffer[0].kontext, /Nennleistung/);
});

test("Technische Extraktion ignoriert unbeschriftete, ungültige und übergroße Angaben", () => {
  assert.deepEqual(extrahiereTechnischeKennwerte("125 kW; Leistung: NaN kW; Leistung: 99999999999999 kW"), []);
  assert.deepEqual(extrahiereTechnischeKennwerte(""), []);
  assert.deepEqual(extrahiereTechnischeKennwerte("Drehzahl: 1200 rpm", { url: "javascript:alert(1)" })[0].url, "");
});

test("Technische Kennwerte behalten Dokument- und Seitenbeleg", () => {
  const treffer = extrahiereTechnischeKennwerte("Drehmoment: 80 Nm", {
    quelle: "Hersteller-Datenblatt",
    url: "https://example.org/datenblatt.pdf",
    seite: 7,
    dokument: "Motor Datenblatt",
  });
  assert.equal(treffer[0].seite, 7);
  assert.equal(treffer[0].dokument, "Motor Datenblatt");
  assert.equal(treffer[0].url, "https://example.org/datenblatt.pdf");
});


test("PDF-Auftrag wird nur bei ausdrücklichem Such- oder Analysebefehl erkannt", () => {
  assert.deepEqual(erkennePdfAuftrag("Friday, suche meine Ryker PDF und analysiere sie"), { suchtext: "Ryker" });
  assert.deepEqual(erkennePdfAuftrag("Bitte lies das Werkstatthandbuch.pdf"), { suchtext: "Werkstatthandbuch" });
  assert.equal(erkennePdfAuftrag("In diesem PDF steht eine Tabelle"), null);
  assert.equal(erkennePdfAuftrag("Suche mein Werkstatthandbuch"), null);
});

test("PDF-Auswahl löst Nummern und eindeutige Dateinamen auf", () => {
  const kandidaten = ["/Users/test/Ryker-Handbuch.pdf", "/Users/test/Motor-Datenblatt.pdf"];
  assert.equal(waehlePdfKandidat(kandidaten, "Nummer 2"), kandidaten[1]);
  assert.equal(waehlePdfKandidat(kandidaten, "1"), kandidaten[0]);
  assert.equal(waehlePdfKandidat(kandidaten, "Motor-Datenblatt.pdf"), kandidaten[1]);
  assert.equal(waehlePdfKandidat(kandidaten, "3"), null);
  assert.equal(waehlePdfKandidat(kandidaten, "unbekannt.pdf"), null);
  assert.equal(waehlePdfKandidat(["/a/Handbuch.pdf", "/b/Handbuch.pdf"], "Handbuch.pdf"), null);
});


test("PDF-Trefferauswahl kann ausdrücklich abgebrochen werden, ohne Korrekturen abzufangen", () => {
  for (const text of ["Abbrechen", "Auswahl abbrechen", "PDF abbrechen", "Stopp!", "Stop", "Doch nicht", "Vergiss es."]) {
    assert.equal(istPdfAuswahlAbbruch(text), true, text);
  }
  for (const text of ["Nein, ich meinte das andere", "Nummer 2", "Bitte weiter", "Abbrechen später"]) {
    assert.equal(istPdfAuswahlAbbruch(text), false, text);
  }
});


test("Technische Kennwerte werden nach Kategorie gruppiert und Seitenbelege bleiben erhalten", () => {
  const gruppen = gruppiereTechnischeKennwerte([
    { feld: "leistung", wert: 75, einheit: "kW", dokument: "Motor.pdf", seite: 2, quelle: "Motor.pdf", kontext: "Nennleistung: 75 kW" },
    { feld: "leistung", wert: 75, einheit: "kW", dokument: "Motor.pdf", seite: 2, quelle: "Motor.pdf", kontext: "Nennleistung: 75 kW" },
    { feld: "leistung", wert: 80, einheit: "kW", dokument: "Motor.pdf", seite: 5, quelle: "Motor.pdf", kontext: "Leistung: 80 kW" },
    { feld: "drehmoment", wert: 320, einheit: "Nm", dokument: "Motor.pdf", seite: 3, quelle: "Motor.pdf", kontext: "Drehmoment: 320 Nm" },
    { feld: "__proto__", wert: 1, einheit: "x" },
  ]);
  assert.equal(gruppen.length, 2);
  assert.equal(gruppen[0].titel, "Leistung");
  assert.equal(gruppen[0].anzahl, 2);
  assert.deepEqual(gruppen[0].seiten, [2, 5]);
  assert.equal(gruppen[1].werte[0].seite, 3);
});


test("Dokumentenvergleich bewahrt Seitenbelege und berechnet Differenzen nur bei gleicher Einheit", () => {
  const result = vergleicheDokumentKennwerte(
    { dokument: "A.pdf", kennwerte: [
      { feld: "leistung", wert: 75, einheit: "kW", seite: 2, dokument: "A.pdf", quelle: "A.pdf" },
      { feld: "gewicht", wert: 100, einheit: "kg", seite: 4, dokument: "A.pdf", quelle: "A.pdf" },
    ] },
    { dokument: "B.pdf", kennwerte: [
      { feld: "leistung", wert: 80, einheit: "kW", seite: 3, dokument: "B.pdf", quelle: "B.pdf" },
      { feld: "gewicht", wert: 110, einheit: "lb", seite: 5, dokument: "B.pdf", quelle: "B.pdf" },
      { feld: "drehmoment", wert: 320, einheit: "Nm", seite: 6, dokument: "B.pdf", quelle: "B.pdf" },
    ] }
  );
  const leistung = result.zeilen.find((x) => x.feld === "leistung");
  const gewicht = result.zeilen.find((x) => x.feld === "gewicht");
  const drehmoment = result.zeilen.find((x) => x.feld === "drehmoment");
  assert.deepEqual(leistung.differenz, { wert: 5, einheit: "kW", richtung: "rechts-groesser" });
  assert.equal(leistung.links.werte[0].seite, 2);
  assert.equal(leistung.rechts.werte[0].seite, 3);
  assert.equal("differenz" in gewicht, false);
  assert.equal(drehmoment.status, "nicht-verfuegbar");
  assert.deepEqual(result.zusammenfassung, { gleich: 0, unterschiedlich: 2, fehlen: 1 });
});


test("Auffaelligkeitspruefung markiert Konflikte und Einheitenmix, ohne Grenzwerte zu erfinden", () => {
  const result = pruefeTechnischeAuffaelligkeiten([
    { feld: "leistung", wert: 75, einheit: "kW", seite: 2, dokument: "A.pdf", quelle: "A.pdf", kontext: "Nennleistung 75 kW" },
    { feld: "leistung", wert: 90, einheit: "PS", seite: 4, dokument: "A.pdf", quelle: "A.pdf", kontext: "Maximalleistung 90 PS" },
    { feld: "wirkungsgrad", wert: 120, einheit: "%", seite: 5, dokument: "A.pdf", quelle: "A.pdf" },
    { feld: "temperatur", wert: -20, einheit: "°C", seite: 6, dokument: "A.pdf", quelle: "A.pdf" },
  ]);
  assert.ok(result.some((x) => x.typ === "einheiten-gemischt" && x.feld === "leistung"));
  assert.ok(result.some((x) => x.typ === "widerspruechliche-angaben" && x.feld === "leistung"));
  assert.ok(result.some((x) => x.typ === "prozentbereich-auffaellig" && x.feld === "wirkungsgrad"));
  assert.equal(result.some((x) => x.feld === "temperatur" && x.typ === "negativer-wert"), false);
  assert.equal(result[0].belege[0].seite, 2);
});


test("Technischer Dokumentbericht trennt nicht erkannte Angaben von Fehlern und erzeugt belegte Rückfragen", () => {
  const bericht = erstelleTechnischenDokumentbericht({
    dokument: "Datenblatt.pdf",
    kennwerte: [{ feld: "leistung", wert: 75, einheit: "kW", seite: 2 }],
    nichtErkannteFelder: ["drehmoment", "__proto__"],
    auffaelligkeiten: [{
      typ: "widerspruechliche-angaben", feld: "leistung", titel: "Leistung",
      meldung: "Mehrere Werte gefunden.",
      belege: [{ wert: 75, einheit: "kW", seite: 2 }, { wert: 80, einheit: "kW", seite: 4 }],
    }],
  });
  assert.equal(bericht.kurzueberblick.anzahlKennwertBelege, 1);
  assert.equal(bericht.nichtErkannteKategorien.length, 1);
  assert.match(bericht.hinweisZuFehlendenAngaben, /keine festgestellten Fehler/);
  assert.equal(bericht.rueckfragen.length, 1);
  assert.equal(bericht.rueckfragen[0].belege[1].seite, 4);
  assert.equal(bericht.auffaelligkeiten[0].schwere, "manuell-pruefen");
});


test("Prüfprotokoll enthält Messwerte, Seitenbelege, Extraktionsumfang und Rückfragen", () => {
  const bericht = erstelleTechnischenDokumentbericht({
    dokument: "Handbuch.pdf",
    abgerufenAm: "2026-12-05T00:00:00.000Z",
    seitenGeprueft: 4, zeichenGeprueft: 1200,
    extraktionsMethode: "PDFKit + Vision OCR",
    kennwerte: [{ feld: "spannung", wert: 12, einheit: "V", seite: 3, dokument: "Handbuch.pdf", quelle: "Lokaler Mac-Extraktor", kontext: "Betriebsspannung 12 V" }],
    auffaelligkeiten: [],
  });
  assert.equal(bericht.protokoll.status, "vorlaeufige-dokumentauswertung");
  assert.equal(bericht.protokoll.extraktion.seitenGeprueft, 4);
  assert.equal(bericht.protokoll.messwerte[0].seite, 3);
  assert.equal(bericht.protokoll.messwerte[0].kontext, "Betriebsspannung 12 V");
  assert.equal(bericht.protokoll.pruefhinweise.length, 0);
});


test("Gesamtübersicht fasst mehrere Dokumente zusammen und kennzeichnet Abweichungen als Prüfhinweise", () => {
  const result = erstelleTechnischeGesamtuebersicht([
    { dokument: "Motor A.pdf", seitenGeprueft: 5, kennwerte: [{ feld: "leistung", wert: 75, einheit: "kW", seite: 2, kontext: "Nennleistung" }] },
    { dokument: "Motor B.pdf", seitenGeprueft: 8, kennwerte: [{ feld: "leistung", wert: 80, einheit: "kW", seite: 4, kontext: "Maximalleistung" }, { feld: "spannung", wert: 12, einheit: "V", seite: 1 }] },
  ]);
  assert.equal(result.erkannt, true);
  assert.equal(result.zusammenfassung.anzahlDokumente, 2);
  assert.equal(result.zusammenfassung.anzahlKennwertBelege, 3);
  assert.equal(result.dokumentuebergreifendeAbweichungen.length, 1);
  assert.equal(result.dokumentuebergreifendeAbweichungen[0].belege[1].seite, 4);
  assert.match(result.dokumentuebergreifendeAbweichungen[0].hinweis, /kein automatisch festgestellter Widerspruch/);
});

test("Gesamtübersicht begrenzt Dokumentanzahl und erfindet keine fehlenden Pflichtwerte", () => {
  assert.equal(erstelleTechnischeGesamtuebersicht([{}]).erkannt, false);
  assert.equal(erstelleTechnischeGesamtuebersicht(Array(21).fill({})).erkannt, false);
  const result = erstelleTechnischeGesamtuebersicht([
    { dokument: "A", kennwerte: [] }, { dokument: "B", kennwerte: [] },
  ]);
  assert.equal(result.erkannt, true);
  assert.equal(result.kategorien.length, 0);
  assert.equal(result.dokumentuebergreifendeAbweichungen.length, 0);
});


test("Gesamtübersicht erstellt eine Dokument-Kategorien-Matrix mit Fundstatus und Seitenbelegen", () => {
  const result = erstelleTechnischeGesamtuebersicht([
    { dokument: "Datenblatt.pdf", kennwerte: [{ feld: "leistung", wert: 5, einheit: "kW", seite: 2 }] },
    { dokument: "Handbuch.pdf", kennwerte: [{ feld: "spannung", wert: 24, einheit: "V", seite: 7 }] },
  ]);
  const leistung = result.dokumentMatrix.find((x) => x.feld === "leistung");
  assert.equal(leistung.proDokument[0].status, "gefunden");
  assert.equal(leistung.proDokument[0].werte[0].seite, 2);
  assert.equal(leistung.proDokument[1].status, "nicht-erkannt");
  const spannung = result.dokumentMatrix.find((x) => x.feld === "spannung");
  assert.equal(spannung.proDokument[0].status, "nicht-erkannt");
  assert.equal(spannung.proDokument[1].status, "gefunden");
});


test("Änderungsanalyse nutzt nur explizite Datumsangaben und vergleicht gleiche Einheiten", () => {
  const result = erstelleTechnischeGesamtuebersicht([
    { dokument: "Alt.pdf", dokumentDatum: "2022-01-01", version: "1.0", kennwerte: [{ feld: "leistung", wert: 50, einheit: "kW", seite: 2 }] },
    { dokument: "Neu.pdf", dokumentDatum: "2025-01-01", version: "2.0", kennwerte: [{ feld: "leistung", wert: 60, einheit: "kW", seite: 4 }] },
  ]);
  const leistung = result.aenderungsanalyse.find((x) => x.feld === "leistung");
  assert.equal(leistung.status, "wert-geaendert");
  assert.equal(leistung.reihenfolge, "nach-dokumentDatum");
  assert.equal(leistung.vergleich.differenz, 10);
  assert.equal(leistung.vergleich.von.version, "1.0");
});

test("Änderungsanalyse erfindet keine Chronologie und rechnet Einheiten nicht um", () => {
  const result = erstelleTechnischeGesamtuebersicht([
    { dokument: "B.pdf", kennwerte: [{ feld: "leistung", wert: 60, einheit: "PS" }] },
    { dokument: "A.pdf", kennwerte: [{ feld: "leistung", wert: 50, einheit: "kW" }] },
  ]);
  const leistung = result.aenderungsanalyse.find((x) => x.feld === "leistung");
  assert.equal(leistung.status, "einheiten-unterschiedlich-kein-delta");
  assert.equal(leistung.reihenfolge, "eingabereihenfolge-nicht-chronologisch-bestaetigt");
  assert.equal(leistung.vergleich.differenz, undefined);
});


test("Ursachenanalyse liefert Hypothesen mit belegten Prüfschritten", () => {
  const result = analysiereMoeglicheTechnischeUrsachen([
    { typ: "widerspruechliche-angaben", feld: "leistung", titel: "Leistung", belege: [{ wert: 50, einheit: "kW", dokument: "A.pdf", seite: 2, kontext: "Nennleistung" }] },
    { typ: "negativer-wert", feld: "temperatur", belege: [{ wert: -10, einheit: "°C", dokument: "B.pdf", seite: 4 }] },
  ]);
  assert.equal(result.status, "hypothesen-zur-manuellen-pruefung");
  assert.match(result.faelle[0].erklaerungen.join(" "), /Nennwert/);
  assert.equal(result.faelle[0].belege[0].seite, 2);
  assert.match(result.faelle[1].pruefschritte.join(" "), /Vorzeichen/);
  assert.match(result.hinweis, /keine festgestellten Ursachen/);
});

test("Ursachenanalyse erfindet bei unbekannten Typen keine Ursache und begrenzt die Fallzahl", () => {
  const result = analysiereMoeglicheTechnischeUrsachen([{ typ: "unbekannter-defekt", belege: [] }]);
  assert.equal(result.faelle.length, 1);
  assert.equal(result.faelle[0].status, "hypothesen-manuell-pruefen");
  assert.match(result.faelle[0].erklaerungen[0], /reichen nicht aus/);
  assert.equal(analysiereMoeglicheTechnischeUrsachen(Array(90).fill({ typ: "negativer-wert" })).faelle.length, 80);
});

test("Technische Gesamtübersicht enthält Prüfhinweise und vorsichtige Ursachenhypothesen", () => {
  const result = erstelleTechnischeGesamtuebersicht([
    { dokument: "A.pdf", kennwerte: [{ feld: "leistung", wert: 50, einheit: "kW", seite: 1 }] },
    { dokument: "B.pdf", kennwerte: [{ feld: "leistung", wert: 60, einheit: "kW", seite: 3 }] },
  ]);
  assert.equal(result.technischePruefhinweise.some((x) => x.typ === "widerspruechliche-angaben"), true);
  assert.equal(result.ursachenanalyse.faelle.length > 0, true);
});


test("Technische Prüfcheckliste erzeugt belegte, offene Prüfpunkte ohne Freigabeaussage", () => {
  const result = erstelleTechnischePruefcheckliste([
    { typ: "widerspruechliche-angaben", titel: "Leistung", belege: [{ wert: 50, einheit: "kW", dokument: "A.pdf", seite: 2, kontext: "Nennleistung" }] },
    { typ: "unbekannt", feld: "strom", belege: [] },
  ]);
  assert.equal(result.status, "manuelle-pruefung-ausstehend");
  assert.equal(result.zusammenfassung.anzahl, 2);
  assert.equal(result.punkte[0].status, "offen");
  assert.equal(result.punkte[0].belege[0].seite, 2);
  assert.match(result.hinweis, /keine Reparatur- oder Betriebsfreigabe/);
});

test("Technische Prüfcheckliste behandelt leere und ungültige Eingaben kontrolliert", () => {
  assert.equal(erstelleTechnischePruefcheckliste([]).status, "keine-pruefpunkte");
  assert.equal(erstelleTechnischePruefcheckliste(null).erkannt, false);
  assert.equal(erstelleTechnischePruefcheckliste(Array(100).fill({ typ: "negativer-wert" })).punkte.length, 80);
});


test("Dokumenttext-Grenzen prüfen Originaldaten und schneiden übergroße Seiten nicht still ab", () => {
  assert.equal(validiereDokumentText({ text: "x".repeat(80001) }).status, 413);
  assert.equal(validiereDokumentText({ seiten: [{ text: "x".repeat(5001) }] }).status, 413);
  assert.equal(validiereDokumentText({ seiten: Array(81).fill({ text: "x" }) }).status, 413);
  assert.equal(validiereDokumentText({ seiten: [{ text: "x".repeat(5000) }] }).status, 200);
  assert.equal(validiereDokumentText({ seiten: Array(17).fill({ text: "x".repeat(5000) }) }).status, 413);
  assert.equal(validiereDokumentText({ text: "" }).status, 400);
});


test("Generischer Begriff Motor löst keine falsche Themenklassifikation aus", () => {
  assert.ok(erkenneThemen("Motorölwechsel").some((x) => x.id === "fahrzeuge"));
  assert.deepEqual(erkenneThemen("Motor"), []);
  const kombiniert = erkenneThemen("Baue ein 3D-Modell von einem Motorradmotor");
  assert.ok(kombiniert.some((x) => x.id === "werkstatt"));
  assert.ok(kombiniert.some((x) => x.id === "fahrzeuge"));
});
