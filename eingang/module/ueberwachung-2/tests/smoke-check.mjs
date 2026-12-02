import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const read = name => readFile(new URL(name, root), "utf8");
const [html, app, video, bridge, upgrade, css, docs] = await Promise.all([
  read("index.html"), read("app.js"), read("video-mode.js"), read("friday-bridge.js"),
  read("upgrade-pack.js"), read("upgrade-pack.css"), read("MAX_UPGRADE.md")
]);

assert.ok(html.includes('href="upgrade-pack.css"'), "MAX stylesheet is not loaded");
assert.ok(html.includes('src="upgrade-pack.js"'), "MAX script is not loaded");
assert.ok(html.indexOf('src="friday-bridge.js"') < html.indexOf('src="upgrade-pack.js"'), "MAX pack must load after the FRIDAY bridge");

for (const token of ["checkSources", "exportSession", "copySelection", "restoreMarkers", "installCoordinateSearch", "installShortcuts", "getDiagnostics"]) {
  assert.ok(upgrade.includes(token), "missing MAX capability: " + token);
}
for (const source of ["earthquake.usgs.gov", "gdacs.org", "eonet.gsfc.nasa.gov", "api.gdeltproject.org"]) {
  assert.ok(upgrade.includes(source), "missing source check: " + source);
}
assert.ok(upgrade.includes('validate: d => d && Array.isArray(d.articles)'), "GDELT response validation is too weak");
assert.ok(upgrade.includes("localStorage"), "local persistence missing");
assert.ok(upgrade.includes("friday:upgrade-ready"), "ready event missing");
assert.ok(!upgrade.includes("geo.addMarker =") && !upgrade.includes("geo.clearMarkers ="), "frozen FRIDAY API must not be mutated");

for (const token of ["fetchJson", "friday:geo-marker-removed", "friday:geo-markers-cleared", 'map.on("tileerror"']) {
  assert.ok(app.includes(token), "missing hardened map behavior: " + token);
}
assert.ok(bridge.includes("FridaySurveillanceBridge"), "native bridge missing");
assert.ok(video.includes("runLocalAiAnalysis"), "local AI entrypoint missing");
assert.ok(css.includes("prefers-reduced-motion"), "reduced-motion support missing");
assert.ok(docs.includes("keine Telemetrie") || docs.includes("Keine Telemetrie"), "privacy boundaries missing");

console.log("FRIDAY Überwachung 2 MAX smoke-check: OK");

assert.ok(app.includes("friday-local-image-difference"), "local pixel-difference analysis missing");
assert.ok(app.includes("image-diff-canvas"), "image heatmap canvas missing");
assert.ok(app.includes("friday-geospatial-analysis"), "GeoJSON analysis missing");
assert.ok(app.includes("haversine") && app.includes("ringArea"), "geospatial distance/area metrics missing");
assert.ok(html.includes("run-image-analysis") && html.includes("run-geo-analysis"), "analysis controls missing");
console.log("FRIDAY image/geospatial analysis checks: OK");
