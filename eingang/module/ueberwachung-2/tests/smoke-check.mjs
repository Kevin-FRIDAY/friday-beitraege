import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";

const root = new URL("../", import.meta.url);
const read = name => readFile(new URL(name, root), "utf8");
const [html, app, video, bridge, upgrade, css, docs, core, intelCore, intelPack, intelCss] = await Promise.all([
  read("index.html"), read("app.js"), read("video-mode.js"), read("friday-bridge.js"),
  read("upgrade-pack.js"), read("upgrade-pack.css"), read("MAX_UPGRADE.md"), read("analysis-core.js"),\n  read("intelligence-core.js"), read("intelligence-pack.js"), read("intelligence-pack.css")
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

assert.ok(html.includes('src="analysis-core.js"'), "analysis core is not loaded");
assert.ok(html.indexOf('src="analysis-core.js"') < html.indexOf('src="app.js"'), "analysis core must load before the application");
assert.ok(html.includes("run-image-analysis") && html.includes("run-geo-analysis"), "analysis controls missing");
assert.ok(app.includes("FridayAnalysisCore.comparePixels") && app.includes("FridayAnalysisCore.analyzeGeoJSON"), "application does not use analysis core");

const sandbox = { window: {} };
runInNewContext(core, sandbox);
const analysis = sandbox.window.FridayAnalysisCore;
assert.ok(analysis, "analysis core API missing");
const diff = analysis.comparePixels(
  new Uint8ClampedArray([10,10,10,255,0,0,0,255]),
  new Uint8ClampedArray([10,10,10,255,255,255,255,255]),
  35
);
assert.equal(diff.changedPixels, 1, "pixel diff should flag exactly one pixel");
assert.equal(diff.changedPercent, 50, "pixel diff percentage should be 50%");
const line = analysis.analyzeGeoJSON({type:"Feature",properties:{},geometry:{type:"LineString",coordinates:[[13.4,52.5],[13.5,52.5]]}});
assert.ok(line.report.totalLineLengthKm > 6 && line.report.totalLineLengthKm < 8, "haversine line length is outside expected range");
const polygon = analysis.analyzeGeoJSON({type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[[[13,52],[13.01,52],[13.01,52.01],[13,52.01],[13,52]]]}});
assert.ok(polygon.report.polygonAreaKm2 > 0.5 && polygon.report.polygonAreaKm2 < 1, "polygon area approximation is outside expected range");
assert.ok(polygon.report.polygonPerimeterKm > 3.4 && polygon.report.polygonPerimeterKm < 3.8, "polygon perimeter should be reported separately");
assert.equal(polygon.report.totalLineLengthKm, 0, "polygon perimeter must not be mixed into line length");
const mixed = analysis.analyzeGeoJSON({type:"FeatureCollection",features:[
  {type:"Feature",properties:{},geometry:{type:"Point",coordinates:[999,90]}},
  {type:"Feature",properties:{},geometry:{type:"Point",coordinates:[13,52]}}
]});
assert.equal(mixed.stats.featureCount, 1, "invalid GeoJSON feature should be skipped");
assert.equal(mixed.stats.invalidFeatures, 1, "invalid feature count should be reported");
const collection = analysis.analyzeGeoJSON({type:"Feature",properties:{},geometry:{type:"GeometryCollection",geometries:[{type:"Point",coordinates:[13,52]},{type:"MultiPoint",coordinates:[[13.1,52.1],[13.2,52.2]]}]}});
assert.equal(collection.stats.featureCount, 1, "GeometryCollection should count as one feature");
assert.equal(collection.stats.vertices, 3, "GeometryCollection child coordinates should be counted");
console.log("FRIDAY local image/geospatial analysis tests: OK");

assert.ok(html.includes('href="intelligence-pack.css"') && html.includes('src="intelligence-core.js"') && html.includes('src="intelligence-pack.js"'), "intelligence suite assets are not loaded");
assert.ok(html.indexOf('src="video-mode.js"') < html.indexOf('src="intelligence-pack.js"'), "event feed must load before intelligence adapter");
for (const token of ["detectDuplicates","groupEvents","confidenceScore","analyzePixelSeries","distanceKm"]) assert.ok(intelCore.includes(token), "missing intelligence core capability: "+token);
for (const token of ["intel-arm","intel-series-run","intel-vision-run","intel-save-snapshot","friday:events-updated","127.0.0.1"]) assert.ok(intelPack.includes(token), "missing intelligence UI capability: "+token);
assert.ok(video.includes("friday:event-selected") && video.includes("getEvents"), "video feed selection/events API missing");
console.log("FRIDAY Überwachung 2 intelligence integration checks: OK");
