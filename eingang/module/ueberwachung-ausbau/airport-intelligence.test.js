import test from "node:test";
import assert from "node:assert/strict";
import { parseAirportRequest, normalizeAirportRecord, buildAirportDossier } from "./airport-intelligence.js";

test("understands natural-language airport requests", () => {
  assert.deepEqual(parseAirportRequest("Friday, zeig mir den Flughafen BER"), { isAirportRequest: true, query: "BER" });
  assert.equal(parseAirportRequest("Zeig mir Berlin").isAirportRequest, false);
});

test("normalizes airport codes, runways and safe links", () => {
  const item = normalizeAirportRecord({ name:"BER", iata:"ber", icao:"EDDB",
    point:{lat:52.3667,lon:13.5033}, website:"javascript:alert(1)",
    runways:[{designator:"07L/25R",lengthM:4000,widthM:60,surface:"Asphalt",headingDeg:70}] });
  assert.equal(item.iata, "BER");
  assert.equal(item.website, null);
  assert.equal(item.runways[0].lengthM, 4000);
});

test("builds a complete dossier and groups dated images for comparison", async () => {
  const provider = {
    async searchAirport(query) {
      assert.equal(query, "BER");
      return [{ name:"Berlin Brandenburg Airport", iata:"BER", icao:"EDDB",
        point:{lat:52.3667,lon:13.5033}, source:"Test dataset",
        runways:[{designator:"07L/25R",lengthM:4000,widthM:60},{designator:"07R/25L",lengthM:4000,widthM:60}] }];
    },
    async getAirportImagery() {
      return [
        {title:"Image A",url:"https://example.org/a.jpg",capturedAt:"2024-01-01",provider:"A",license:"CC BY",imageType:"satellite"},
        {title:"Image B",url:"https://example.org/b.jpg",capturedAt:"2025-01-01",provider:"B",license:"CC BY",imageType:"satellite"}
      ];
    }
  };
  const dossier = await buildAirportDossier("BER", { openData:provider });
  assert.equal(dossier.ok, true);
  assert.equal(dossier.overview.runwayCount, 2);
  assert.equal(dossier.overview.longestRunway.lengthM, 4000);
  assert.equal(dossier.comparisons[0].items.length, 2);
});

test("does not invent missing runway lengths or images", async () => {
  const dossier = await buildAirportDossier("XYZ", { provider:{ async searchAirport(){ return [{name:"Test Airport"}]; } } });
  assert.equal(dossier.ok, true);
  assert.equal(dossier.overview.longestRunway, null);
  assert.equal(dossier.images.length, 0);
});

test("reports provider failure without crashing the dossier flow", async () => {
  const dossier = await buildAirportDossier("BER", { down:{ async searchAirport(){ throw new Error("offline"); } } });
  assert.equal(dossier.ok, false);
  assert.equal(dossier.errors[0].provider, "down");
});
