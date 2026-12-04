import test from "node:test";
import assert from "node:assert/strict";
import { erkenneThemen, erstellePlan, kuratiereInhalte, naechsterIndex } from "./visual-intelligence.js";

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
