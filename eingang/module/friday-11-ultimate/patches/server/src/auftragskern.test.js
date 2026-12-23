import test from "node:test";
import assert from "node:assert/strict";
import { ergebnisStatus, fehlerText, neuesProtokoll } from "./auftragskern.js";

test("Toolfehler haben Vorrang vor einer gleichzeitig vorhandenen content-Liste", () => {
  assert.equal(ergebnisStatus({ error: "Provider timeout", content: [] }), "fehler");
  assert.equal(ergebnisStatus({ fehler: "Verbindung fehlgeschlagen", content: [{ type: "text" }] }), "fehler");
  assert.equal(ergebnisStatus({ ok: false, content: [] }), "fehler");
  assert.equal(ergebnisStatus({ isError: true, content: [{ type: "text", text: "MCP request failed" }] }), "fehler");
  assert.equal(fehlerText({ isError: true, content: [{ type: "text", text: "MCP request failed" }] }), "MCP request failed");
});

test("Ein Fehler hat auch Vorrang vor einem gleichzeitig gesetzten Freigabe-Wartezustand", () => {
  assert.equal(ergebnisStatus({ error: "Provider failed", wartet_auf_freigabe: true, content: [] }), "fehler");
});

test("Freigabe-Wartezustand bleibt ohne Fehler auch mit content eine offene Aktion", () => {
  assert.equal(ergebnisStatus({ wartet_auf_freigabe: true, content: [] }), "wartet");
});

test("Erfolgreiche Tool-Antworten mit content bleiben erfolgreich", () => {
  assert.equal(ergebnisStatus({ content: [{ type: "text", text: "Fertig" }] }), "ok");
  assert.equal(ergebnisStatus({ content: [] }), "ok");
});

test("Ein fehlgeschlagenes passendes Werkzeug erfüllt keinen Auftrag", () => {
  const protokoll = neuesProtokoll({ art: "dokument", werkzeuge: ["dokument_erstellen"], name: "das Dokument" });
  protokoll.eintragen("dokument_erstellen", { error: "Datei konnte nicht gespeichert werden", content: [] });
  assert.equal(protokoll.erfuellt(), false);
  assert.equal(protokoll.status(), "fehler");
  assert.equal(protokoll.fehler().length, 1);
});
