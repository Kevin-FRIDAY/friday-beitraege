import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.FRIDAY_DATA_DIR ||= fs.mkdtempSync(path.join(os.tmpdir(), "friday-globus-folge-"));
const { _intern } = await import("./globus-fokus.js");

test("Lagezentrum: laufendes Orts-Dossier wird für Folgefragen aufgelöst", async () => {
  const st = { jobId: "job-wtc", ort: null };
  const name = await _intern.ortNameAusZustand(st, {
    timeoutMs: 100,
    jobLaden: () => ({
      promise: Promise.resolve({
        id: "wtc",
        name: "World Trade Center",
        ort: { lat: 40.7127, lon: -74.0134 },
      }),
    }),
  });
  assert.equal(name, "World Trade Center");
  assert.deepEqual(st.ort, {
    lat: 40.7127,
    lon: -74.0134,
    name: "World Trade Center",
    dossierId: "wtc",
  });
});

test("Lagezentrum: fehlgeschlagene oder fehlende Dossier-Jobs erfinden keinen Ort", async () => {
  const fehlend = { jobId: "missing", ort: null };
  assert.equal(await _intern.ortNameAusZustand(fehlend, { jobLaden: () => null, timeoutMs: 10 }), null);
  const kaputt = { jobId: "failed", ort: null };
  assert.equal(await _intern.ortNameAusZustand(kaputt, {
    jobLaden: () => ({ promise: Promise.reject(new Error("Dossierfehler")) }),
    timeoutMs: 10,
  }), null);
  assert.equal(kaputt.ort, null);
});

test("Lagezentrum: Dossier-Zeitlimit endet sauber", async () => {
  const st = { jobId: "slow", ort: null };
  const name = await _intern.ortNameAusZustand(st, {
    timeoutMs: 5,
    jobLaden: () => ({ promise: new Promise(() => {}) }),
  });
  assert.equal(name, null);
  assert.equal(st.ort, null);
});
