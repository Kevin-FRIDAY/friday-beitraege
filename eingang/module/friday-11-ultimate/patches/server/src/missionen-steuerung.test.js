import test from "node:test";
import assert from "node:assert/strict";
import { stoppErlaubt, statusNachLauf } from "./missionen-steuerung.js";

test("verhindert einen falschen Stopp während ein Schritt derselben Mission läuft", () => {
  assert.equal(stoppErlaubt({ busy: "m1", id: "m1" }), false);
  assert.equal(stoppErlaubt({ busy: null, id: "m1" }), true);
  assert.equal(stoppErlaubt({ busy: "m2", id: "m1" }), true);
});

test("eine während des Schritts pausierte Mission bleibt pausiert", () => {
  assert.equal(statusNachLauf({ pausiert: true }), "pausiert");
});

test("manuell gestartete Einzelschritte bleiben pausiert", () => {
  assert.equal(statusNachLauf({ vonHand: true }), "pausiert");
});

test("normale Missionen werden nach einem Schritt wieder eingeplant", () => {
  assert.equal(statusNachLauf({}), "wartet");
});
