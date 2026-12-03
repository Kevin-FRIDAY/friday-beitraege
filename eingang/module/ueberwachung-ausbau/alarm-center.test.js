import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Alarmzentrale-Komponente enthält sichere Textausgabe und keine eigenen Netzwerkabrufe", async () => {
  const source = await readFile(new URL("./alarm-center.js", import.meta.url), "utf8");
  assert.match(source, /replace\(\/\[&<>/);
  assert.match(source, /friday-alarm-action/);
  assert.match(source, /setStorageAdapter/);
  assert.doesNotMatch(source, /fetch\s*\(/);
  assert.doesNotMatch(source, /navigator\.geolocation/);
});

test("Alarmzentrale kennzeichnet fehlende Daten nicht als Ereignisfreiheit", async () => {
  const source = await readFile(new URL("./alarm-center.js", import.meta.url), "utf8");
  assert.match(source, /Das bedeutet nicht, dass es keine Ereignisse gibt/);
  assert.match(source, /Fehlende Daten werden nicht als/);
});
