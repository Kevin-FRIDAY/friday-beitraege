// Tests für FRIDAY – ÜBERWACHUNG · Server-Modul
// Läuft offline: fetch ist durchgängig gefakt (keine Netzwerkzugriffe).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  QUELLEN, KATEGORIEN, erstelleClient, normalisiereErdbeben, normalisiereWetter,
  holeErdbeben, holeWetter, sucheOrt, parseKoordinaten, overpassQuery,
  INFRASTRUKTUR_KATEGORIEN, normalisiereOverpass, holeInfrastruktur, gibsUrl,
  GIBS_EBENEN, heutigesGibsDatum, nachCsv, nachGeojson, erstelleBericht,
  quickAntwort, pruefeBeobachtungsliste, FehlerMitQuelle, usgsUrl, openMeteoUrl
} from "./ueberwachung.js";

const JETZT_FEST = new Date("2024-05-06T12:00:00Z");

function fakeClient(antworten, protokoll = []) {
  const fetchFn = async (url) => {
    protokoll.push(url);
    const a = typeof antworten === "function" ? antworten(url) : antworten[url];
    if (!a) throw new Error("unerwartete URL: " + url);
    return {
      ok: a.ok ?? true,
      status: a.status ?? 200,
      text: async () => typeof a.text === "string" ? a.text : JSON.stringify(a.json ?? {})
    };
  };
  return erstelleClient({ fetchFn, jetzt: () => JETZT_FEST, cacheTtlMs: 0 });
}

function quakeFeature(overrides = {}) {
  return {
    id: "us7000abcd",
    properties: { place: "Test Region", mag: 5.4, time: 1714000000000, url: "https://earthquake.usgs.gov/e" },
    geometry: { coordinates: [13.4, 52.5, 10] },
    ...overrides
  };
}

test("Quellen-Registry: vollständig, kategorisiert, Schlüsselpflicht ehrlich markiert", () => {
  assert.ok(QUELLEN.length >= 10);
  const ids = new Set(QUELLEN.map((q) => q.id));
  assert.equal(ids.size, QUELLEN.length, "Quellen-IDs müssen eindeutig sein");
  for (const q of QUELLEN) {
    assert.ok(q.id && q.name && q.kategorie, `Unvollständige Quelle: ${q.id}`);
    assert.ok(KATEGORIEN.includes(q.kategorie), `Unbekannte Kategorie: ${q.kategorie}`);
    assert.equal(typeof q.schluessel_noetig, "boolean");
    if (q.schluessel_noetig) assert.ok(q.hinweis.length > 20, "Schlüsselpflichtige Quelle braucht Begründung");
  }
  // Offene Kernquellen sind tatsächlich ohne Schlüssel angebunden
  for (const id of ["usgs-earthquakes", "open-meteo", "nasa-gibs", "nominatim", "overpass", "osm-tiles"]) {
    const q = QUELLEN.find((x) => x.id === id);
    assert.ok(q, `Kernquelle fehlt: ${id}`);
    assert.equal(q.schluessel_noetig, false, `${id} muss ohne Schlüssel nutzbar sein`);
  }
  // Nicht-angebundene Quellen behaupten keine URL
  for (const q of QUELLEN.filter((x) => x.schluessel_noetig && x.url === null)) {
    assert.ok(q.hinweis.includes("NICHT"), `${q.id}: muss ausdrücklich als nicht angebunden gekennzeichnet sein`);
  }
});

test("normalisiereErdbeben: Mapping, Quelle, Zeit; lehnt defekte Daten ab", () => {
  const e = normalisiereErdbeben(quakeFeature(), JETZT_FEST.toISOString());
  assert.equal(e.kategorie, "naturereignisse");
  assert.equal(e.unterkategorie, "erdbeben");
  assert.equal(e.staerke, 5.4);
  assert.equal(e.geo.lat, 52.5);
  assert.equal(e.geo.lon, 13.4);
  assert.equal(e.quelle.name, "USGS Earthquake Hazards Program");
  assert.ok(e.erfassungszeit.startsWith("2024"));
  assert.equal(e.unbestaetigt, false);
  assert.throws(() => normalisiereErdbeben(null, JETZT_FEST.toISOString()));
  assert.throws(() => normalisiereErdbeben({ properties: {}, geometry: null }, JETZT_FEST.toISOString()));
  assert.throws(() => normalisiereErdbeben(quakeFeature({ geometry: { coordinates: [null, null] } }), JETZT_FEST.toISOString()));
});

test("normalisiereWetter: Werte und Quelle", () => {
  const w = normalisiereWetter({
    current: { time: "2024-05-06T11:30", temperature_2m: 17.2, wind_speed_10m: 9.5, wind_direction_10m: 250, cloud_cover: 80, precipitation: 0.4, is_day: 1 }
  }, { lat: 52.5, lon: 13.4 }, JETZT_FEST.toISOString());
  assert.equal(w.kategorie, "wetter");
  assert.equal(w.werte.temperaturC, 17.2);
  assert.equal(w.quelle.name, "Open-Meteo");
  assert.throws(() => normalisiereWetter({}, { lat: 1, lon: 2 }, ""));
});

test("Client: injizierbares fetch, Fehlerbehandlung, TTL-Cache", async () => {
  const protokoll = [];
  const client = fakeClient((url) => ({ json: { features: [quakeFeature()] } }), protokoll);
  const erste = await holeErdbeben(client);
  assert.equal(erste.length, 1);
  await holeErdbeben(client);
  assert.equal(protokoll.length, 2, "TTL 0 → kein Cache-Treffer (Determinismus im Test)");

  const statusClient = fakeClient(() => ({ ok: false, status: 503 }));
  await assert.rejects(() => holeErdbeben(statusClient), (err) => err instanceof FehlerMitQuelle && /503/.test(err.message));
  await assert.rejects(() => holeErdbeben(erstelleClient({ fetchFn: async () => { throw new Error("offline"); } })), /nicht erreichbar/);
});

test("Client: Cache-Treffer innerhalb TTL", async () => {
  const protokoll = [];
  const c = erstelleClient({ fetchFn: async (u) => { protokoll.push(u); return { ok: true, status: 200, text: async () => JSON.stringify({ features: [] }) }; }, jetzt: () => JETZT_FEST, cacheTtlMs: 60000 });
  await holeErdbeben(c);
  await holeErdbeben(c);
  assert.equal(protokoll.length, 1, "zweiter Abruf muss aus dem Cache kommen");
  assert.equal(c.cacheGroesse(), 1);
});

test("USGS- und Wetter-URLs sind korrekt aufgebaut", () => {
  const u = usgsUrl({ minStaerke: 4, tage: 3 });
  assert.ok(u.includes("format=geojson") && u.includes("minmagnitude=4"));
  const w = openMeteoUrl({ lat: 52.5, lon: 13.4 });
  assert.ok(w.includes("latitude=52.5") && w.includes("current=temperature_2m"));
});

test("Koordinaten-Eingabe: parseKoordinaten", () => {
  assert.deepEqual(parseKoordinaten("52.52, 13.40"), { lat: 52.52, lon: 13.4 });
  assert.deepEqual(parseKoordinaten("-33.9/18.4"), { lat: -33.9, lon: 18.4 });
  assert.equal(parseKoordinaten("Berlin"), null);
  assert.equal(parseKoordinaten("95, 13.40"), null, "lat > 90 verboten");
});

test("sucheOrt: Koordinaten direkt, Text über Nominatim", async () => {
  const client = fakeClient((url) => url.includes("nominatim") ? { json: [{ display_name: "Berlin, Deutschland", lat: "52.52", lon: "13.40", type: "city" }] } : null);
  const k = await sucheOrt(client, "52.52, 13.40");
  assert.equal(k.typ, "koordinaten");
  const s = await sucheOrt(client, "Berlin");
  assert.equal(s.typ, "ort");
  assert.equal(s.treffer[0].geo.lat, 52.52);
  assert.equal(s.treffer[0].quelle.name, "OSM Nominatim");
});

test("Overpass: Query-Kategorien und Normalisierung", async () => {
  assert.equal(Object.keys(INFRASTRUKTUR_KATEGORIEN).length >= 6, true);
  const q = overpassQuery("flughaefen", { lat: 52, lon: 13 });
  assert.ok(q.includes('["aeroway"="aerodrome"]') && q.includes("(around:50000,52,13)"));
  assert.throws(() => overpassQuery("unbekannt", { lat: 0, lon: 0 }));

  const client = fakeClient(() => ({ json: { elements: [
    { type: "node", id: 1, lat: 52.1, lon: 13.2, tags: { name: "Test Flughafen" } },
    { type: "way", id: 2, center: { lat: 52.3, lon: 13.5 }, tags: {} }
  ] } }));
  const liste = await holeInfrastruktur(client, "flughaefen", { lat: 52, lon: 13 });
  assert.equal(liste.length, 2);
  assert.equal(liste[0].unterkategorie, "flughaefen");
  assert.equal(liste[0].titel, "Test Flughafen");
  assert.equal(liste[1].geo.lat, 52.3, "Way-Center wird verwendet");
  assert.ok(liste[0].link.includes("openstreetmap.org"));
  assert.ok(liste[0].hinweis.includes("nicht vollständig"), "Datenqualität muss ehrlich gekennzeichnet sein");
});

test("GIBS: URL-Builder, Ebenen, historisches Datum", () => {
  const url = gibsUrl("truecolor", { z: 3, x: 4, y: 2, zeit: "2024-05-01" });
  assert.ok(url.includes("MODIS_Terra_CorrectedReflectance_TrueColor"));
  assert.ok(url.includes("2024-05-01"));
  assert.ok(url.endsWith("/2/4/3.jpeg") === false, "Reihenfolge z/y/x korrekt");
  assert.ok(url.includes("/3/2/4.jpeg"), "WMTS-Reihenfolge ist z/y/x");
  assert.ok(gibsUrl("satellit", { z: 1, x: 0, y: 0 }).includes("BlueMarble_NextGeneration"));
  assert.ok(gibsUrl("nacht", { z: 1, x: 0, y: 0 }).includes("VIIRS_Black_Marble"));
  assert.throws(() => gibsUrl("plasma", { z: 1, x: 0, y: 0 }));
  assert.ok(heutigesGibsDatum(JETZT_FEST.getTime()), "2024-05-05");
  assert.ok(GIBS_EBENEN.truecolor.zeitgesteuert === true, "True-Color unterstützt historische Aufnahmen");
});

test("Exporte: CSV und GeoJSON", () => {
  const ereignisse = [normalisiereErdbeben(quakeFeature(), JETZT_FEST.toISOString())];
  const csv = nachCsv(ereignisse);
  assert.ok(csv.startsWith("id,kategorie,"));
  assert.ok(csv.includes("Test Region"));
  assert.ok(csv.includes("USGS Earthquake Hazards Program"));
  const geo = nachGeojson(ereignisse);
  assert.equal(geo.type, "FeatureCollection");
  assert.equal(geo.features.length, 1);
  assert.deepEqual(geo.features[0].geometry.coordinates, [13.4, 52.5]);
  assert.ok(geo.features[0].properties.quellenurl);
  const ohneGeo = nachGeojson([{ id: "x", titel: "ohne Koordinaten", geo: {} }]);
  assert.equal(ohneGeo.features.length, 0);
});

test("Bericht: Quellenverzeichnis, Datenlücken, Ehrlichkeit", () => {
  const ereignisse = [normalisiereErdbeben(quakeFeature(), JETZT_FEST.toISOString())];
  const bericht = erstelleBericht({
    titel: "Test Region",
    ereignisse,
    wetter: normalisiereWetter({ current: { time: "2024-05-06T11:30", temperature_2m: 10, wind_speed_10m: 5, wind_direction_10m: 1, cloud_cover: 0, precipitation: 0, is_day: 1 } }, { lat: 52, lon: 13 }, JETZT_FEST.toISOString()),
    infrastruktur: [], fehler: ["Flugverkehr: OpenSky benötigt Schlüssel – nicht abgefragt"], zeit: JETZT_FEST
  });
  assert.ok(bericht.includes("# FRIDAY Überwachungsbericht: Test Region"));
  assert.ok(bericht.includes("## Quellenverzeichnis"));
  assert.ok(bericht.includes("## Datenlücken und Fehler"));
  assert.ok(bericht.includes("OpenSky"));
  assert.ok(bericht.includes("M5.4 – Test Region"));
  assert.ok(bericht.includes("Unsicherheiten und Grenzen"));
  assert.ok(bericht.includes("nicht lückenlos") || bericht.includes("nicht vollständig"));
});

test("quickAntwort: die 6 Beispielbefehle werden ehrlich beantwortet", () => {
  const berlin = { titel: "Berlin", geo: { lat: 52.52, lon: 13.4 } };
  const sat = quickAntwort("Friday, zeige mir die Satellitenansicht von Berlin.", { ort: berlin });
  assert.equal(sat.aktion, "satellitenansicht");
  assert.equal(sat.status, "ok");
  const ereign = quickAntwort("Friday, welche öffentlichen Ereignismeldungen gibt es in dieser Region?");
  assert.equal(ereign.aktion, "ereignisse");
  const vergl = quickAntwort("Friday, vergleiche diese beiden Satellitenaufnahmen.");
  assert.equal(vergl.aktion, "bildvergleich");
  const flug = quickAntwort("Friday, zeige mir die öffentlichen Flugbewegungsdaten in diesem Kartenausschnitt.");
  assert.equal(flug.aktion, "flugverkehr");
  assert.equal(flug.status, "nicht_angebunden", "Flugverkehr darf nicht als angebunden ausgegeben werden");
  assert.ok(/Schlüssel|Konto|Nutzungsbedingungen/i.test(flug.meldung));
  const zus = quickAntwort("Friday, fasse die verfügbaren Informationen zu diesem Ereignis zusammen.");
  assert.equal(zus.aktion, "bericht");
  const ber = quickAntwort("Friday, erstelle mir einen Bericht mit allen Quellen.");
  assert.equal(ber.aktion, "bericht");
  const schiff = quickAntwort("Zeige Schiffe.");
  assert.equal(schiff.status, "nicht_angebunden");
  const unbek = quickAntwort("Wie ist der Aktienkurs heute?");
  assert.equal(unbek.status, "unverstanden");
  const wetterOhneOrt = quickAntwort("Wie ist das Wetter?");
  assert.equal(wetterOhneOrt.status, "orte_ww", "Wetter ohne gewählten Ort fragt nach Ort statt Daten zu erfinden");
});

test("Beobachtungslisten: Alarme mit Quelle und Zeitstempel", () => {
  const ereignisse = [
    normalisiereErdbeben(quakeFeature(), JETZT_FEST.toISOString()),
    normalisiereErdbeben(quakeFeature({ id: "x2", properties: { place: "Anderes Land", mag: 3.1, time: 1714000001000 }, geometry: { coordinates: [1, 2, 5] } }), JETZT_FEST.toISOString())
  ];
  const alarme = pruefeBeobachtungsliste(ereignisse, [{ titel: "Test Region", minStaerke: 5 }]);
  assert.equal(alarme.length, 1);
  assert.equal(alarme[0].staerke, 5.4);
  assert.ok(alarme[0].meldung.includes("USGS"));
  assert.throws(() => pruefeBeobachtungsliste(null, []));
});

test("Fehlerzustände werden als solche gemeldet, nie als leere Daten getarnt", async () => {
  const client = fakeClient(() => ({ ok: true, json: { fehler: "struktur falsch" } }));
  await assert.rejects(() => holeErdbeben(client), /features/);
  const over = erstelleClient({ fetchFn: async () => ({ ok: true, text: async () => JSON.stringify({ elements: "kaputt" }) }) });
  await assert.rejects(() => holeInfrastruktur(over, "bahnhoefe", { lat: 1, lon: 2 }), /elements/);
});
