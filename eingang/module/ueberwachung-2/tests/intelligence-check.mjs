import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
const root=new URL("../",import.meta.url);
const [coreSource,pack,html,video]=await Promise.all([
 readFile(new URL("intelligence-core.js",root),"utf8"),
 readFile(new URL("intelligence-pack.js",root),"utf8"),
 readFile(new URL("index.html",root),"utf8"),
 readFile(new URL("video-mode.js",root),"utf8")
]);
const sandbox={window:{}};runInNewContext(coreSource,sandbox);
const c=sandbox.window.FridayIntelligenceCore;assert.ok(c);
assert.ok(Math.abs(c.distanceKm({lat:52.5,lng:13.4},{lat:52.5,lng:13.5})-6.77)<0.2);
const events=[
 {title:"Earthquake near City A",domain:"USGS",url:"u1",_quake:{coordinates:[13.4,52.5],time:Date.parse("2026-12-01T10:00:00Z")}},
 {title:"Earthquake near City A latest update",domain:"GDELT",url:"u2",_quake:{coordinates:[13.41,52.5],time:Date.parse("2026-12-01T11:00:00Z")}},
 {title:"Wildfire in distant region",domain:"NASA EONET",url:"u3",_eonet:{coordinates:[20,40],date:"2026-12-01"}}
];
assert.equal(c.detectDuplicates(events).length,1,"similar nearby event should be flagged as possible duplicate");
assert.equal(c.groupEvents(events).length,1,"nearby events should be clustered");
const score=c.confidenceScore(events[0],["GDELT"]);assert.ok(score.score>50&&score.factors.independentSources===5);
const frames=[{name:"a",width:1,height:1,data:new Uint8ClampedArray([0,0,0,255])},{name:"b",width:1,height:1,data:new Uint8ClampedArray([255,0,0,255])}];
assert.equal(c.analyzePixelSeries(frames,35).pairs[0].changedPercent,100);
assert.ok(pack.includes("127.0.0.1")&&pack.includes("Notification"));
assert.ok(pack.includes("localStorage")&&pack.includes("friday:events-updated"));
assert.ok(html.includes('src="intelligence-core.js"')&&html.includes('src="intelligence-pack.js"'));
assert.ok(video.includes("friday:events-updated")&&video.includes("getEvents"));
console.log("FRIDAY Überwachung 2 intelligence suite tests: OK");
