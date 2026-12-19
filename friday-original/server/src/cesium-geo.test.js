import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { cesiumKonfiguration } from "./cesium-geo.js";

const dir = new URL("../../dashboard/geo/", import.meta.url);
function browserScript(file, extra = {}) {
  const window = {};
  vm.runInNewContext(fs.readFileSync(new URL(file, dir), "utf8"), { window, ...extra });
  return window;
}
test("Geländeraster enthält 81 Punkte und behandelt den Datumswechsel", () => {
  const grid = browserScript("terrain-grid.js").FridayTerrainGrid;
  const points = grid.grid({lat:0,lng:179.999}, 2000);
  assert.equal(points.length, 81);
  assert.ok(points.some(p=>p.lng<0));
  assert.ok(points.every(p=>Math.abs(p.lat)<=90 && Math.abs(p.lng)<=180));
  assert.throws(()=>grid.grid({lat:85,lng:0},2000));
  assert.throws(()=>grid.grid({lat:0,lng:0},6000));
});
test("Geländemesh verwendet relative Höhen und vollständige Dreiecke", () => {
  const grid = browserScript("terrain-grid.js").FridayTerrainGrid;
  const points = grid.grid({lat:52,lng:13},1000);
  const surface = grid.geometry(points,Array.from({length:81},(_,i)=>100+i));
  assert.equal(surface.min,100); assert.equal(surface.max,180);
  assert.equal(surface.vertices.length,243); assert.equal(surface.indices.length,384);
  assert.equal(surface.vertices[1],0); assert.equal(surface.vertices[241],80);
  assert.throws(()=>grid.geometry(points,Array(81).fill(null)));
  assert.throws(()=>grid.geometry(points,[]));
});
test("Cesium-Auswahl akzeptiert nur gültige Koordinaten", () => {
  const api = browserScript("cesium-view.js").FridayCesium;
  assert.equal(api.valid({lat:90,lng:-180}),true);
  for (const p of [null,{}, {lat:91,lng:0}, {lat:0,lng:181}, {lat:"0",lng:0}, {lat:NaN,lng:0}]) assert.ok(!api.valid(p));
});
test("Lokale Konfiguration meldet fehlenden Token ohne Ersatzwert", () => {
  // Der explizite Testwert verhindert den Zugriff auf eine lokale Konfiguration.
  assert.deepEqual(cesiumKonfiguration(""),{verfuegbar:false});
  assert.deepEqual(cesiumKonfiguration("  "),{verfuegbar:false});
  assert.deepEqual(cesiumKonfiguration(" testwert "),{verfuegbar:true,token:"testwert"});
});
