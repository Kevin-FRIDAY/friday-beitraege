import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.FRIDAY_DATA_DIR ||= fs.mkdtempSync(path.join(os.tmpdir(), "friday-mission-check-"));
const { missionErgebnisErfolgreich } = await import("./missionen.js");

test("Mission lehnt eine reine Textantwort ohne Werkzeugprotokoll ab", () => {
  assert.equal(missionErgebnisErfolgreich({ answer: "Das habe ich erledigt." }), false);
  assert.equal(missionErgebnisErfolgreich({ erledigt: { status: "antwort", schritte: [] } }), false);
});

test("Mission akzeptiert erfolgreich ausgeführte Schreibaktionen", () => {
  assert.equal(missionErgebnisErfolgreich({
    answer: "Datei erstellt.",
    erledigt: { status: "ok", schritte: [{ werkzeug: "dokument_erstellen", status: "ok" }] },
  }), true);
});

test("Mission akzeptiert erfolgreiche reine Lese-/Recherchewerkzeuge", () => {
  assert.equal(missionErgebnisErfolgreich({
    answer: "Die Recherche ist abgeschlossen.",
    erledigt: { status: "antwort", schritte: [{ werkzeug: "web_search", status: "ok" }] },
  }), true);
});

test("Mission lehnt fehlgeschlagene, wartende und nicht erledigte Werkzeugläufe ab", () => {
  for (const status of ["fehler", "wartet", "nicht_erledigt", "unbekannt"]) {
    assert.equal(missionErgebnisErfolgreich({
      erledigt: { status, schritte: [{ werkzeug: "web_search", status: "ok" }] },
    }), false, status);
  }
  assert.equal(missionErgebnisErfolgreich({
    erledigt: { status: "antwort", schritte: [{ werkzeug: "web_search", status: "fehler" }] },
  }), false);
});
