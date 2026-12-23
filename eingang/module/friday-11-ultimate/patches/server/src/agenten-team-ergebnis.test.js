import test from "node:test";
import assert from "node:assert/strict";
import { teamBerichtErfolgreich } from "./agenten-team-ergebnis.js";

test("zählt nur einen abgerufenen und inhaltlich geprüften Bericht", () => {
  assert.equal(teamBerichtErfolgreich({ ok: true, pruefung: { status: "bestanden" } }), true);
});

test("wertet inhaltlich durchgefallene Berichte nicht als Erfolg", () => {
  assert.equal(teamBerichtErfolgreich({ ok: true, pruefung: { status: "fehler" } }), false);
});

test("wertet fehlende Prüfdaten nicht als Erfolg", () => {
  assert.equal(teamBerichtErfolgreich({ ok: true }), false);
  assert.equal(teamBerichtErfolgreich({ ok: true, pruefung: null }), false);
});

test("wertet Abruffehler und beschäftigte Agenten nicht als Erfolg", () => {
  assert.equal(teamBerichtErfolgreich({ ok: false, pruefung: { status: "bestanden" } }), false);
  assert.equal(teamBerichtErfolgreich({ beschaeftigt: true }), false);
});
