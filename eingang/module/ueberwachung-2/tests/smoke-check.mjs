import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const read = name => readFile(new URL(name, root), "utf8");
const [html, js, css] = await Promise.all([read("index.html"), read("upgrade-pack.js"), read("upgrade-pack.css")]);

assert.match(html, /upgrade-pack\.css/);
assert.match(html, /upgrade-pack\.js/);
for (const token of ["checkSources", "exportSession", "copySelection", "restoreMarkers", "installCoordinateSearch", "installShortcuts"]) {
  assert.ok(js.includes(token), "missing capability: " + token);
}
for (const source of ["earthquake.usgs.gov", "gdacs.org", "eonet.gsfc.nasa.gov", "api.gdeltproject.org"]) {
  assert.ok(js.includes(source), "missing source check: " + source);
}
assert.ok(js.includes("localStorage"));
assert.ok(js.includes("friday:upgrade-ready"));
assert.ok(css.includes("prefers-reduced-motion"));
console.log("FRIDAY Überwachung 2 MAX smoke-check: OK");
