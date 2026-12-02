// Tests: node --test werkstatt3d.test.js
// Deckt die Entwicklungsregeln der Masterliste ab: Katalogvollständigkeit, ehrliche Statuswerte,
// lokale Erkennung, Programmauswahl, Projektverwaltung und die Regel, dass nie ein Ergebnis als
// „berechnet" gemeldet wird, das nicht gerechnet wurde.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PROGRAMME, NACH_ID, BEREICHE, PROJEKT_FORMATE } from "./integrations-katalog.js";
import {
  erkenneInstallierte, programmStatus, uebersicht, scanne,
  erkenneArt, analysiere,
  erstelleProjekt, listeProjekte, holeProjekt, merkeDatei, vermerkeSimulation, zusammenfassung, quickAntwort,
} from "./werkstatt3d.js";

const MAC_STATUSSE = new Set(["ja", "nein", "browser", "eingeschraenkt"]);
const FRIDAY_STATUSSE = new Set(["rechnet", "oeffnen", "konto", "browser", "nicht_mac", "eingeschraenkt", "nicht_kompatibel"]);

test("Katalog enthält alle 70 Einträge der Masterliste ohne Lücken und Duplikate", () => {
  assert.equal(PROGRAMME.length, 70);
  const nrs = PROGRAMME.map((p) => p.nr).sort((a, b) => a - b);
  assert.deepEqual(nrs, Array.from({ length: 70 }, (_, i) => i + 1));
  const ids = new Set(PROGRAMME.map((p) => p.id));
  assert.equal(ids.size, 70);
  for (const p of PROGRAMME) {
    assert.ok(p.name && p.aufgabe && p.integration && p.url && p.lizenz && p.kosten, `Pflichtfelder fehlen bei ${p.id}`);
    assert.ok(MAC_STATUSSE.has(p.mac), `mac-Status ungültig bei ${p.id}`);
    assert.ok(FRIDAY_STATUSSE.has(p.friday), `friday-Status ungültig bei ${p.id}`);
    assert.ok(Array.isArray(p.formate) && p.formate.length, `formate fehlen bei ${p.id}`);
    assert.ok(typeof p.kann === "string" && p.kann.length > 10, `kann-Text fehlt bei ${p.id}`);
    assert.ok(NACH_ID.get(p.id) === p);
  }
});

test("Alle 12 Bereiche der Masterliste sind abgedeckt und belegt", () => {
  assert.equal(BEREICHE.length, 12);
  const benutzt = new Set(PROGRAMME.map((p) => p.bereich));
  for (const b of BEREICHE) assert.ok(benutzt.has(b), `Bereich ohne Programm: ${b}`);
});

test("Erkennungsmuster sind gültige reguläre Ausdrücke und Installationswege sind gratis", () => {
  for (const p of PROGRAMME) {
    for (const muster of p.erkennung?.app || []) assert.doesNotThrow(() => new RegExp(muster, "i"), `${p.id}: ${muster}`);
    for (const cli of p.erkennung?.cli || []) assert.match(cli, /^[a-z0-9._-]+$/i, `${p.id}: cli ${cli}`);
    if (p.install) {
      assert.ok(["cask", "conda"].includes(p.install.art), `${p.id}: unbekannte Installationsart`);
      // Installationsfreigabe nur für freie Software oder kostenlose Programme ohne Konto-Zwang.
      const frei = /(Open Source|Teil von FreeCAD|Public Domain)/.test(p.lizenz) || /^kostenlos/.test(p.kosten);
      assert.ok(frei, `${p.id}: Install-Freigabe nur für freie/gratis Software`);
    }
  }
});

test("Erkennung läuft rein lokal und findet auf einer leeren Maschine nichts vor", () => {
  const leer = { appOrdner: [], pfadOrdner: [], pythonPakete: {} };
  const funde = erkenneInstallierte(leer);
  assert.equal(Object.keys(funde).length, 0);
  const u = uebersicht(funde);
  assert.equal(u.zaehler.gesamt, 70);
  assert.equal(u.zaehler.installiert, 0);
  assert.ok(!u.programme.some((p) => p.status === "installiert"), "Ohne Funde darf nichts als installiert gelten");
});

test("Erkennung findet ein Programm anhand eines App-Musters und meldet den Pfad", () => {
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), "werkstatt3d-"));
  fs.mkdirSync(path.join(ordner, "Blender.app"));
  const funde = erkenneInstallierte({ appOrdner: [ordner], pfadOrdner: [], pythonPakete: {} });
  assert.ok(funde.blender?.installiert);
  assert.equal(funde.blender.weg, "app");
  assert.match(funde.blender.pfad, /Blender\.app$/);
  assert.equal(programmStatus(NACH_ID.get("blender"), funde).status, "installiert");
  fs.rmSync(ordner, { recursive: true, force: true });
});

test("Erkennung über Kommandozeile und Python-Paket funktioniert", () => {
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), "werkstatt3d-"));
  fs.writeFileSync(path.join(ordner, "colmap"), "");
  const funde = erkenneInstallierte({ appOrdner: [], pfadOrdner: [ordner], pythonPakete: { gmsh: "1.8.4" } });
  assert.ok(funde.colmap?.installiert && funde.colmap.weg === "cli");
  assert.ok(funde.gmsh?.installiert && funde.gmsh.version === "1.8.4");
  fs.rmSync(ordner, { recursive: true, force: true });
});

test("scanne liefert eine vollständige, ehrliche Übersicht", async () => {
  const r = await scanne({ appOrdner: [], pfadOrdner: [], pythonPakete: {} });
  assert.equal(r.ok, true);
  assert.equal(r.zaehler.gesamt, 70);
  assert.equal(r.programme.length, 70);
  assert.ok(r.zeit);
  assert.match(r.hinweis, /nichts wird als berechnet gemeldet/i);
});

test("20 Konstruktionsbereiche der Masterliste (Abschnitt C) werden erkannt", () => {
  const wuensche = {
    maschinenbau: "Konstruiere ein Getriebe", motoren: "Bau einen Zylinderkopf", turbinen: "Bau eine Turbine",
    flugzeugbau: "Konstruiere ein Flugzeug", tragflaechen: "Berechne einen NACA-Flügel", fahrzeugbau: "Bau eine Karosserie",
    motorrad: "Bau ein Motorrad", bahn: "Konstruiere einen Waggon", robotik: "Bau einen Roboterarm-Greifer",
    elektrotechnik: "Zeichne einen Stromlaufplan", elektronik: "Entwirf eine Platine", architektur: "Entwirf eine Fassade",
    gebaeude: "Baue ein Haus mit Dach", solar: "Plane eine PV-Anlage", energiespeicher: "Bau ein Akku-Gehäuse",
    werkzeuge: "Konstruiere einen Bohrer", industriemaschinen: "Baue ein Förderband", schiffbau: "Konstruiere ein Schiff",
    werkstofftechnik: "Welcher Werkstoff passt? Legierung gesucht", erfindung: "Konstruiere mir eine komplette mechanische Baugruppe",
  };
  for (const [id, text] of Object.entries(wuensche)) assert.equal(erkenneArt(text).id, id, `Wunsch fehlinterpretiert: ${text}`);
});

test("analysiere schlägt nur Programme vor, die wirklich einsatzbereit sind", () => {
  const funde = { cadquery: { installiert: true, weg: "python", pfad: "python", version: "2.8.0" } };
  const r = analysiere("Bau eine Turbine", funde);
  assert.equal(r.art.id, "turbinen");
  const nutzbar = r.vorschlag.filter((v) => v.nutzbar);
  assert.deepEqual(nutzbar.map((v) => v.id), ["cadquery"]);
  assert.match(r.satz, /CadQuery/);
  const leer = analysiere("Bau eine Turbine", {});
  assert.ok(!leer.vorschlag.some((v) => v.nutzbar));
  assert.match(leer.satz, /kein passendes Programm einsatzbereit/);
});

test("Projektverwaltung: anlegen, auflisten, Dateien, Versionen", () => {
  process.env.FRIDAY_WERKSTATT_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "werkstatt3d-proj-"));
  const r = erstelleProjekt({ name: "Kragarm-Probe", wunsch: "Konstruiere eine Halterung mit Festigkeitsprüfung" });
  assert.ok(r.ok);
  assert.equal(r.projekt.art, "Maschinenbau");
  assert.ok(listeProjekte().some((p) => p.id === r.projekt.id));
  const m = merkeDatei(r.projekt.id, { datei: "modell/modell.step", format: "STEP", programm: "CadQuery", bytes: 1234 });
  assert.ok(m.ok);
  const pr = holeProjekt(r.projekt.id);
  assert.equal(pr.dateien.length, 1);
  assert.ok(pr.programme.includes("CadQuery"));
  assert.equal(pr.versionen.length, 2);
  assert.ok(fs.existsSync(path.join(process.env.FRIDAY_WERKSTATT_DIR, "Projekte", r.projekt.id, "versionen", "v001-projekt.json")));
  assert.ok(pr.protokoll.some((e) => e.schritt === "Datei erzeugt"));
});

test("Simulationsregel (Abschnitt E): ohne echten Programmlauf wird nichts als geprüft vermerkt", () => {
  process.env.FRIDAY_WERKSTATT_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "werkstatt3d-sim-"));
  const r = erstelleProjekt({ name: "Simulations-Ehrlichkeit" });
  const abgelehnt = vermerkeSimulation(r.projekt.id, { aufgabe: "Festigkeit", kennwerte: { sicherheit: 4.2 } });
  assert.equal(abgelehnt.ok, false);
  assert.match(abgelehnt.error, /echten Programmlauf/);
  const z = zusammenfassung(r.projekt.id);
  assert.equal(z.simulationen_echt, 0);
  assert.match(z.geprueft, /Nein/);

  const echt = vermerkeSimulation(r.projekt.id, { programm: "CalculiX (ccx)", aufgabe: "Festigkeit", exitCode: 0, dauer_s: 12, kennwerte: { max_vergleichsspannung_mpa: 122.4 } });
  assert.ok(echt.ok);
  const z2 = zusammenfassung(r.projekt.id);
  assert.equal(z2.simulationen_echt, 1);
  assert.match(z2.geprueft, /CalculiX/);

  const fehl = vermerkeSimulation(r.projekt.id, { programm: "CalculiX (ccx)", aufgabe: "Festigkeit", exitCode: 1, ausgabe: " convergence problem" });
  assert.ok(fehl.ok);
  assert.match(zusammenfassung(r.projekt.id).status, /fehlgeschlagen/);
});

test("Sprachbefehle (Abschnitt F): Statusfrage und Baugruppen-Wunsch", () => {
  const funde = { freecad: { installiert: true, weg: "app", pfad: "/Applications/FreeCAD.app" } };
  const a = quickAntwort("Welche 3D-Programme habe ich?", funde);
  assert.match(a.antwort, /70/);
  assert.match(a.antwort, /FreeCAD/);
  const b = quickAntwort("Friday, konstruiere mir eine komplette mechanische Baugruppe", funde);
  assert.ok(b.analyse);
  assert.ok(b.analyse.vorschlag.length >= 3);
  assert.ok(quickAntwort("Wie ist das Wetter?") === null);
});

test("Projektformate der Masterliste (Abschnitt B) sind hinterlegt", () => {
  for (const f of ["STEP", "STL", "OBJ", "3MF", "FBX", "GLB", "PLY", "DXF", "SVG", "IGES", "IFC", "G-Code"]) {
    assert.ok(PROJEKT_FORMATE.includes(f), `Format fehlt: ${f}`);
  }
  assert.ok(PROJEKT_FORMATE.includes("JSON-Projektbeschreibung"));
});
