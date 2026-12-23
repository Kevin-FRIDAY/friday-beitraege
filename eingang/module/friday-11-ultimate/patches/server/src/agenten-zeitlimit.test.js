import test from "node:test";
import assert from "node:assert/strict";
import { mitZeitlimit } from "./agenten-zeitlimit.js";

test("liefert ein rechtzeitig abgeschlossenes Ergebnis", async () => {
  assert.equal(await mitZeitlimit(async () => "fertig", 100), "fertig");
});

test("reicht Fehler der eigentlichen Arbeit weiter", async () => {
  await assert.rejects(
    mitZeitlimit(async () => { throw new Error("Quelle kaputt"); }, 100),
    /Quelle kaputt/,
  );
});

test("bricht bei überschrittenem Zeitlimit mit verständlichem Fehler ab", async () => {
  await assert.rejects(
    mitZeitlimit(() => new Promise(() => {}), 5, "Agent-Zeitlimit"),
    /Agent-Zeitlimit/,
  );
});

test("behandelt auch synchron geworfene Fehler", async () => {
  await assert.rejects(
    mitZeitlimit(() => { throw new Error("Synchroner Fehler"); }, 100),
    /Synchroner Fehler/,
  );
});
