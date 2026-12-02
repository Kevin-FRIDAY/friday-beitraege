// FRIDAY – ÜBERWACHUNG · Server-Modul (Node ESM, keine Pakete)
// Zentrale Datenquellenverwaltung, Ereignis-Normalisierung, Export, Berichte.
// Ehrlichkeitsregel: Dieses Modul erfindet keine Live-Daten. Quellen, die einen
// API-Schlüssel benötigen, sind als schluessel_noetig markiert und werden von
// hier NICHT abgefragt. Jedes Ereignis trägt Quelle + Erfassungszeit.

export const QUELLEN = [
  {
    id: "usgs-earthquakes",
    name: "USGS Earthquake Hazards Program",
    kategorie: "naturereignisse",
    url: "https://earthquake.usgs.gov/fdsnws/event/1/query",
    schluessel_noetig: false,
    lizenz: "offene Regierungdaten (US-Regierung, Public Domain)",
    hinweis: "Erdbeben als GeoJSON, filterbar nach Zeit, Stärke und Region."
  },
  {
    id: "open-meteo",
    name: "Open-Meteo",
    kategorie: "wetter",
    url: "https://api.open-meteo.com/v1/forecast",
    schluessel_noetig: false,
    lizenz: "CC-BY 4.0 (nichtkommerziell frei; kommerzielle Nutzung braucht Lizenz)",
    hinweis: "Aktuelles Wetter und Vorhersage per Koordinate."
  },
  {
    id: "nasa-gibs",
    name: "NASA GIBS / Worldview",
    kategorie: "satellitenbilder",
    url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/{layer}/default/{zeit}/{kachelmatrix}/{z}/{y}/{x}.jpeg",
    schluessel_noetig: false,
    lizenz: "offene NASA-Erdbeobachtungsdaten",
    hinweis: "Satellitenebenen inkl. historischer Aufnahmen über Zeitparameter. Wolkenbedeckung/Qualität werden von GIBS für True-Color nicht als Metadatum je Kachel geliefert und daher nicht angezeigt."
  },
  {
    id: "osm-tiles",
    name: "OpenStreetMap Standardkacheln",
    kategorie: "karte",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    schluessel_noetig: false,
    lizenz: "ODbL / fair-use Kachelrichtlinie",
    hinweis: "Straßenkarte. Nutzungsregeln beachten, keine Massenabfragen."
  },
  {
    id: "opentopomap",
    name: "OpenTopoMap",
    kategorie: "karte",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    schluessel_noetig: false,
    lizenz: "CC-BY-SA (Karten) / ODbL (Daten)",
    hinweis: "Gelände- und Höhenansicht."
  },
  {
    id: "nominatim",
    name: "OSM Nominatim",
    kategorie: "suche",
    url: "https://nominatim.openstreetmap.org/search",
    schluessel_noetig: false,
    lizenz: "ODbL",
    hinweis: "Ortssuche und Geokodierung. Max. 1 Anfrage/Sekunde einhalten."
  },
  {
    id: "overpass",
    name: "OSM Overpass API",
    kategorie: "infrastruktur",
    url: "https://overpass-api.de/api/interpreter",
    schluessel_noetig: false,
    lizenz: "ODbL",
    hinweis: "Öffentlich kartierte Infrastruktur im Kartenabschnitt (Flughäfen, Bahnhöfe, Häfen, Kraftwerke, Brücken, Tunnel)."
  },
  {
    id: "opensky",
    name: "OpenSky Network (ADS-B Flugverkehr)",
    kategorie: "flugverkehr",
    url: "https://opensky-network.org/api/states/all",
    schluessel_noetig: true,
    lizenz: "CC-BY-SA 4.0 (Nutzungsbedingungen prüfen)",
    hinweis: "NICHT hier angebunden: Für verlässlichen Zugang sind Konto/Schlüssel und Prüfung der Nutzungsbedingungen nötig. Es werden bewusst KEINE Flugpositionen erfunden."
  },
  {
    id: "ais-maritim",
    name: "AIS Schiffsverkehr (öffentliche/lizenzierte Anbieter)",
    kategorie: "schiffsverkehr",
    url: null,
    schluessel_noetig: true,
    lizenz: "je Anbieter zu prüfen",
    hinweis: "NICHT hier angebunden: Kein frei nutzbarer, schlüsselfreier AIS-Endpunkt fest verankert. Es werden KEINE Schiffspositionen erfunden."
  },
  {
    id: "nasa-firms",
    name: "NASA FIRMS (Waldbrände)",
    kategorie: "naturereignisse",
    url: "https://firms.modaps.eosdis.nasa.gov/api/area/csv/",
    schluessel_noetig: true,
    lizenz: "offene NASA-Daten, kostenloser MAP_KEY nötig",
    hinweis: "NICHT hier angebunden: Benötigt kostenlosen MAP_KEY. Ohne Schlüssel keine Branddaten – keine Platzhalter."
  },
  {
    id: "copernicus",
    name: "Copernicus Data Space Ecosystem (Sentinel)",
    kategorie: "satellitenbilder",
    url: null,
    schluessel_noetig: true,
    lizenz: "Copernicus-Nutzungsbedingungen, Konto nötig",
    hinweis: "NICHT hier angebunden: Konto/Registrierung nötig. Satellitenebenen laufen über NASA GIBS ohne Schlüssel."
  },
  {
    id: "usgs-earthexplorer",
    name: "USGS EarthExplorer",
    kategorie: "satellitenbilder",
    url: null,
    schluessel_noetig: true,
    lizenz: "offene USGS-Daten, Konto nötig",
    hinweis: "NICHT hier angebunden: Konto nötig. Historische Aufnahmen laufen über GIBS-Zeitparameter ohne Schlüssel."
  },
  {
    id: "dwd",
    name: "DWD / NOAA Warnungen",
    kategorie: "wetter",
    url: null,
    schluessel_noetig: true,
    lizenz: "je Dienst zu prüfen",
    hinweis: "NICHT hier angebunden: Offizielle Warn-Feeds brauchen je nach Dienst Registrierung/licensierte Schnittstellen. Unwetterwarnungen werden nicht simuliert."
  }
];

export const KATEGORIEN = ["naturereignisse", "wetter", "satellitenbilder", "karte", "suche", "infrastruktur", "flugverkehr", "schiffsverkehr"];

// ---- Ereignis-Normalisierung -------------------------------------------------
// Einheitliches Format: { id, kategorie, titel, quelle:{name,url}, erfassungszeit,
// geo:{lat,lon}, link, unbestaetigt, roh }

export function normalisiereErdbeben(feature, abgerufenAm) {
  if (!feature || typeof feature !== "object" || !feature.properties || !feature.geometry || !Array.isArray(feature.geometry.coordinates)) {
    throw new Error("Ungültiges Erdbeben-GeoJSON: Struktur fehlt");
  }
  const [lon, lat, tiefe] = feature.geometry.coordinates;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error("Ungültiges Erdbeben-GeoJSON: Koordinaten fehlen");
  }
  const p = feature.properties;
  return {
    id: String(feature.id || `eq-${lon}-${lat}-${p.time ?? ""}`),
    kategorie: "naturereignisse",
    unterkategorie: "erdbeben",
    titel: typeof p.place === "string" && p.place.length > 0 ? p.place : "Ort unbekannt (Quelle ohne Ortsangabe)",
    staerke: Number.isFinite(p.mag) ? p.mag : null,
    quelle: { name: "USGS Earthquake Hazards Program", url: "https://earthquake.usgs.gov/" },
    erfassungszeit: Number.isFinite(p.time) ? new Date(p.time).toISOString() : null,
    abgerufenAm,
    geo: { lat, lon, tiefeKm: Number.isFinite(tiefe) ? tiefe : null },
    link: typeof p.url === "string" ? p.url : null,
    unbestaetigt: false,
    roh: null
  };
}

export function normalisiereWetter(json, geo, abgerufenAm) {
  if (!json || !json.current) throw new Error("Ungültige Wetter-Antwort: current fehlt");
  const c = json.current;
  return {
    id: `wetter-${geo.lat.toFixed(3)}-${geo.lon.toFixed(3)}`,
    kategorie: "wetter",
    unterkategorie: "aktuell",
    titel: "Aktuelles Wetter",
    quelle: { name: "Open-Meteo", url: "https://open-meteo.com/" },
    erfassungszeit: typeof c.time === "string" ? c.time : null,
    abgerufenAm,
    geo: { lat: geo.lat, lon: geo.lon, tiefeKm: null },
    link: null,
    unbestaetigt: false,
    werte: {
      temperaturC: Number.isFinite(c.temperature_2m) ? c.temperature_2m : null,
      windKmh: Number.isFinite(c.wind_speed_10m) ? c.wind_speed_10m : null,
      windrichtungGrad: Number.isFinite(c.wind_direction_10m) ? c.wind_direction_10m : null,
      wolkenPct: Number.isFinite(c.cloud_cover) ? c.cloud_cover : null,
      niederschlagMm: Number.isFinite(c.precipitation) ? c.precipitation : null,
      isTag: c.is_day === 1
    },
    roh: null
  };
}

// ---- Client mit TTL-Cache und injizierbarem fetch ----------------------------

export function erstelleClient({ fetchFn = globalThis.fetch, cacheTtlMs = 5 * 60 * 1000, jetzt = () => new Date() } = {}) {
  if (typeof fetchFn !== "function") throw new Error("fetchFn muss eine Funktion sein");
  const cache = new Map();

  async function hole(url, { ttlMs = cacheTtlMs } = {}) {
    const jetztMs = jetzt().getTime();
    const eintrag = cache.get(url);
    if (eintrag && jetztMs - eintrag.zeit < ttlMs) {
      return { daten: eintrag.daten, ausCache: true, abgerufenAm: eintrag.abgerufenAm };
    }
    let antwort;
    try {
      antwort = await fetchFn(url, {
        headers: { "User-Agent": "FRIDAY-Ueberwachung/1.0 (lokaler Beitrag; Kontakt siehe Repository)" }
      });
    } catch (err) {
      throw new FehlerMitQuelle(`Datenquelle nicht erreichbar: ${err.message}`, url);
    }
    if (!antwort.ok) {
      throw new FehlerMitQuelle(`Datenquelle antwortete mit Status ${antwort.status}`, url);
    }
    const text = await antwort.text();
    let daten;
    try {
      daten = JSON.parse(text);
    } catch {
      daten = text;
    }
    const abgerufenAm = jetzt().toISOString();
    cache.set(url, { daten, zeit: jetztMs, abgerufenAm });
    return { daten, ausCache: false, abgerufenAm };
  }

  function leereCache() {
    cache.clear();
  }

  return { hole, leereCache, cacheGroesse: () => cache.size };
}

export class FehlerMitQuelle extends Error {
  constructor(message, url) {
    super(message);
    this.name = "FehlerMitQuelle";
    this.url = url;
  }
}

// ---- Konkrete Abfragen --------------------------------------------------------

export function usgsUrl({ minStaerke = 2.5, tage = 7 } = {}) {
  const start = new Date(Date.now() - tage * 24 * 3600 * 1000);
  const fmt = (d) => d.toISOString().replace(/\.\d{3}Z$/, "");
  return `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${fmt(start)}&minmagnitude=${minStaerke}&orderby=time`;
}

export async function holeErdbeben(client, { minStaerke, tage } = {}) {
  const { daten, abgerufenAm } = await client.hole(usgsUrl({ minStaerke: minStaerke ?? 2.5, tage: tage ?? 7 }));
  if (!daten || !Array.isArray(daten.features)) {
    throw new FehlerMitQuelle("USGS-Antwort ohne features-Array", usgsUrl());
  }
  return daten.features.map((f) => normalisiereErdbeben(f, abgerufenAm));
}

export function openMeteoUrl({ lat, lon }) {
  return `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    "&current=temperature_2m,precipitation,cloud_cover,wind_speed_10m,wind_direction_10m,is_day&timezone=UTC";
}

export async function holeWetter(client, { lat, lon }) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("Koordinaten fehlen für Wetterabfrage");
  const { daten, abgerufenAm } = await client.hole(openMeteoUrl({ lat, lon }));
  return normalisiereWetter(daten, { lat, lon }, abgerufenAm);
}

export async function sucheOrt(client, anfrage) {
  const text = String(anfrage || "").trim();
  const koord = parseKoordinaten(text);
  if (koord) {
    return { typ: "koordinaten", titel: `${koord.lat}, ${koord.lon}`, geo: koord, quelle: { name: "Direkteingabe", url: null }, abgerufenAm: null };
  }
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(text)}`;
  const { daten, abgerufenAm } = await client.hole(url, { ttlMs: 60 * 60 * 1000 });
  if (!Array.isArray(daten)) throw new FehlerMitQuelle("Nominatim-Antwort ohne Array", url);
  return {
    typ: "ort",
    abgerufenAm,
    treffer: daten.map((d) => ({
      titel: d.display_name || "Unbekannter Treffer",
      geo: { lat: parseFloat(d.lat), lon: parseFloat(d.lon) },
      typ: d.type || null,
      quelle: { name: "OSM Nominatim", url: "https://nominatim.openstreetmap.org/" }
    }))
  };
}

export function parseKoordinaten(text) {
  const m = String(text || "").trim().match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,;/ ]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = parseFloat(m[1]);
  const lon = parseFloat(m[2]);
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return { lat, lon };
}

// ---- Infrastruktur (Overpass) -------------------------------------------------

export const INFRASTRUKTUR_KATEGORIEN = {
  flughaefen: { name: "Flughäfen und Flugplätze", osm: '["aeroway"="aerodrome"]' },
  bahnhoefe: { name: "Bahnhöfe", osm: '["railway"="station"]' },
  haefen: { name: "Häfen", osm: '["harbour"]' },
  kraftwerke: { name: "Kraftwerke", osm: '["power"="plant"]' },
  bruecken: { name: "Brücken", osm: '["man_made"="bridge"]' },
  tunnel: { name: "Tunnel", osm: '["tunnel"]' }
};

export function overpassQuery(kategorie, { lat, lon, radiusMeter = 50000 } = {}) {
  const kat = INFRASTRUKTUR_KATEGORIEN[kategorie];
  if (!kat) throw new Error(`Unbekannte Infrastrukturkategorie: ${kategorie}`);
  const filter = kat.osm;
  return "[out:json][timeout:25];(" +
    `node(around:${radiusMeter},${lat},${lon})${filter};` +
    `way(around:${radiusMeter},${lat},${lon})${filter};` +
    `relation(around:${radiusMeter},${lat},${lon})${filter};` +
    ");out center 200;";
}

export function normalisiereOverpass(json, kategorie, abgerufenAm) {
  if (!json || !Array.isArray(json.elements)) {
    throw new FehlerMitQuelle("Overpass-Antwort ohne elements-Array", "https://overpass-api.de/");
  }
  return json.elements.map((el) => {
    const lat = Number.isFinite(el.lat) ? el.lat : (el.center ? el.center.lat : null);
    const lon = Number.isFinite(el.lon) ? el.lon : (el.center ? el.center.lon : null);
    const tags = el.tags || {};
    return {
      id: `osm-${el.type}-${el.id}`,
      kategorie: "infrastruktur",
      unterkategorie: kategorie,
      titel: tags.name || `${INFRASTRUKTUR_KATEGORIEN[kategorie].name} (unbenanntes OSM-Objekt)`,
      quelle: { name: "OpenStreetMap Overpass API", url: "https://www.openstreetmap.org/" },
      erfassungszeit: null,
      abgerufenAm,
      geo: { lat, lon, tiefeKm: null },
      link: `https://www.openstreetmap.org/${el.type}/${el.id}`,
      unbestaetigt: false,
      oeffentlichDokumentiert: true,
      hinweis: "Datenqualität/Aktualität entspricht der öffentlichen OSM-Kartierung – OSM ist nicht vollständig.",
      roh: null
    };
  });
}

export async function holeInfrastruktur(client, kategorie, { lat, lon, radiusMeter } = {}) {
  const url = "https://overpass-api.de/api/interpreter?data=" + encodeURIComponent(overpassQuery(kategorie, { lat, lon, radiusMeter }));
  const { daten, abgerufenAm } = await client.hole(url, { ttlMs: 30 * 60 * 1000 });
  return normalisiereOverpass(daten, kategorie, abgerufenAm);
}

// ---- NASA GIBS URL-Builder -----------------------------------------------------

export const GIBS_EBENEN = {
  satellit: { layer: "BlueMarble_NextGeneration", matrixSet: "GoogleMapsCompatible_Level8", format: "jpeg", maxZ: 8, zeitgesteuert: false },
  truecolor: { layer: "MODIS_Terra_CorrectedReflectance_TrueColor", matrixSet: "GoogleMapsCompatible_Level9", format: "jpeg", maxZ: 9, zeitgesteuert: true },
  nacht: { layer: "VIIRS_Black_Marble", matrixSet: "GoogleMapsCompatible_Level8", format: "jpeg", maxZ: 8, zeitgesteuert: false }
};

export function gibsUrl(ebene, { z, x, y, zeit } = {}) {
  const e = GIBS_EBENEN[ebene];
  if (!e) throw new Error(`Unbekannte GIBS-Ebene: ${ebene}`);
  const basis = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/";
  const zeitStr = e.zeitgesteuert ? (zeit || heutigesGibsDatum()) : "default";
  return `${basis}${e.layer}/default/${zeitStr}/${e.matrixSet}/${z}/${y}/${x}.${e.format}`;
}

export function heutigesGibsDatum(jetztMs = Date.now()) {
  // True-Color-Aufnahmen liegen ca. einen Tag zurück; wir bitten bewusst um gestern.
  const d = new Date(jetztMs - 24 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

// ---- Exporte --------------------------------------------------------------------

export function nachCsv(ereignisse) {
  const kopf = ["id", "kategorie", "unterkategorie", "titel", "staerke", "lat", "lon", "erfassungszeit", "abgerufenAm", "quelle", "quellenurl", "unbestaetigt", "link"];
  const zeilen = ereignisse.map((e) => [
    e.id, e.kategorie, e.unterkategorie ?? "", csvFeld(e.titel), e.staerke ?? "",
    e.geo?.lat ?? "", e.geo?.lon ?? "", e.erfassungszeit ?? "", e.abgerufenAm ?? "",
    csvFeld(e.quelle?.name ?? ""), e.quelle?.url ?? "", e.unbestaetigt ? "ja" : "nein", e.link ?? ""
  ].join(","));
  return [kopf.join(","), ...zeilen].join("\n");
}

function csvFeld(text) {
  const s = String(text ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function nachGeojson(objekte) {
  return {
    type: "FeatureCollection",
    // Hinweis auf Datenherkunft bleibt Teil der Ausgabe (Nachvollziehbarkeit).
    generiertAm: new Date().toISOString(),
    features: objekte.filter((o) => o.geo && Number.isFinite(o.geo.lat) && Number.isFinite(o.geo.lon)).map((o) => ({
      type: "Feature",
      id: o.id,
      properties: {
        titel: o.titel,
        kategorie: o.kategorie,
        unterkategorie: o.unterkategorie ?? null,
        staerke: o.staerke ?? null,
        erfassungszeit: o.erfassungszeit ?? null,
        abgerufenAm: o.abgerufenAm ?? null,
        quelle: o.quelle?.name ?? null,
        quellenurl: o.quelle?.url ?? null,
        unbestaetigt: Boolean(o.unbestaetigt),
        link: o.link ?? null
      },
      geometry: { type: "Point", coordinates: [o.geo.lon, o.geo.lat] }
    }))
  };
}

// ---- Berichtsgenerator ----------------------------------------------------------

export function erstelleBericht({ titel, ereignisse, wetter, infrastruktur, fehler = [], zeit }) {
  const jetztIso = (zeit ?? new Date()).toISOString();
  const zeilen = [];
  zeilen.push(`# FRIDAY Überwachungsbericht: ${titel}`);
  zeilen.push("");
  zeilen.push(`Erstellt am: ${jetztIso}`);
  zeilen.push("");
  zeilen.push("## Datenlage");
  zeilen.push(`- Ereignisse: ${ereignisse?.length ?? 0}`);
  zeilen.push(`- Wetter verfügbar: ${wetter ? "ja" : "nein"}`);
  zeilen.push(`- Infrastruktur-Objekte: ${infrastruktur?.length ?? 0}`);
  if (fehler.length > 0) {
    zeilen.push("");
    zeilen.push("## Datenlücken und Fehler");
    for (const f of fehler) zeilen.push(`- ${f}`);
  }
  if (wetter) {
    zeilen.push("");
    zeilen.push("## Wetter (Open-Meteo)");
    zeilen.push(`- Temperatur: ${wetter.werte.temperaturC} °C, Wind: ${wetter.werte.windKmh} km/h, Wolken: ${wetter.werte.wolkenPct} %`);
    zeilen.push(`- Erfassungszeit: ${wetter.erfassungszeit ?? "unbekannt"}, abgerufen: ${wetter.abgerufenAm}`);
  }
  const quake = (ereignisse ?? []).filter((e) => e.unterkategorie === "erdbeben");
  if (quake.length > 0) {
    zeilen.push("");
    zeilen.push("## Erdbeben (USGS)");
    for (const e of quake.slice(0, 20)) {
      zeilen.push(`- M${e.staerke ?? "?"} – ${e.titel} (${e.geo.lat.toFixed(2)}, ${e.geo.lon.toFixed(2)}) – ${e.erfassungszeit ?? "Zeit unbekannt"} – [USGS](${e.link ?? "https://earthquake.usgs.gov/"})`);
    }
    if (quake.length > 20) zeilen.push(`- … ${quake.length - 20} weitere`);
  }
  if (infrastruktur && infrastruktur.length > 0) {
    zeilen.push("");
    zeilen.push("## Infrastruktur (OpenStreetMap)");
    const gruppen = {};
    for (const o of infrastruktur) gruppen[o.unterkategorie] = (gruppen[o.unterkategorie] ?? 0) + 1;
    for (const [k, n] of Object.entries(gruppen)) zeilen.push(`- ${INFRASTRUKTUR_KATEGORIEN[k]?.name ?? k}: ${n}`);
  }
  zeilen.push("");
  zeilen.push("## Quellenverzeichnis");
  zeilen.push("- USGS Earthquake Hazards Program – https://earthquake.usgs.gov/");
  zeilen.push("- Open-Meteo – https://open-meteo.com/");
  zeilen.push("- OpenStreetMap (Overpass API / Nominatim) – https://www.openstreetmap.org/");
  zeilen.push("- NASA GIBS / Worldview – https://worldview.earthdata.nasa.gov/");
  zeilen.push("");
  zeilen.push("## Unsicherheiten und Grenzen");
  zeilen.push("- OSM-Infrastruktur ist öffentlich kartiert und nicht vollständig.");
  zeilen.push("- Erdbebendaten erscheinen zeitversetzt nach Bestätigung durch USGS.");
  zeilen.push("- Flugverkehr (OpenSky) und Schiffsverkehr (AIS) sind nicht angebunden: Schlüssel/Nutzungsbedingungen fehlen. Es existieren keine Flug- oder Schiffspositionen in diesem Bericht.");
  zeilen.push("- Keine Behauptung einer weltweiten oder lückenlosen Abdeckung.");
  return zeilen.join("\n");
}

// ---- quickAntwort (regelbasierte lokale Sprachbefehle) ---------------------------
// Versteht die Beispielbefehle des Bauplans. Antwortet ehrlich: was belegt ist,
// wird geplant; was nicht angebunden ist, wird offen gesagt.

export function quickAntwort(text, kontext = {}) {
  const t = String(text || "").toLowerCase();
  const hat = (...worte) => worte.some((w) => t.includes(w));

  if (hat("satellitenansicht", "satellitenbild")) {
    const ort = kontext.ort ?? null;
    if (!ort) return { aktion: "satellitenansicht", status: "orte_ww", meldung: "Kein Ort angegeben. Nenne einen Ort oder wähle ihn auf dem Globus aus." };
    return { aktion: "satellitenansicht", status: "ok", ort, meldung: `Satellitenebene (NASA GIBS) für ${ort.titel} wird aktiviert. Quelle: NASA GIBS/Worldview.` };
  }
  if (hat("ereignismeldungen", "ereignisse", "meldungen")) {
    return { aktion: "ereignisse", status: "ok", meldung: "Zeige öffentliche Ereignismeldungen dieser Region. Belegte Quellen: USGS (Erdbeben). Quelle und Zeitstempel je Meldung." };
  }
  if (hat("vergleiche", "vergleich")) {
    if (hat("aufnahmen", "satelliten")) {
      return { aktion: "bildvergleich", status: "ok", meldung: "Öffne den Zwei-Zeitpunkte-Vergleich mit historischen GIBS-Aufnahmen (Datum links/rechts wählbar)." };
    }
    return { aktion: "vergleich", status: "klar_fragen", meldung: "Was soll verglichen werden? Unterstützt: zwei Satellitenaufnahmen (GIBS, Datum wählbar)." };
  }
  if (hat("flugbewegung", "flugverkehr", "flüge")) {
    return { aktion: "flugverkehr", status: "nicht_angebunden", meldung: "Flugverkehr ist NICHT angebunden: OpenSky benötigt Konto/Schlüssel und Nutzungsbedingungs-Prüfung. Es werden bewusst keine Flugpositionen erfunden. Flughäfen aus OSM sind verfügbar." };
  }
  if (hat("schiffe", "schiffsverkehr", "ais")) {
    return { aktion: "schiffsverkehr", status: "nicht_angebunden", meldung: "Schiffsverkehr ist NICHT angebunden: kein frei nutzbarer AIS-Endpunkt fest verankert. Es werden bewusst keine Schiffspositionen erfunden. Häfen aus OSM sind verfügbar." };
  }
  if (hat("bericht", "zusammen")) {
    return { aktion: "bericht", status: "ok", meldung: "Erstelle Bericht für die aktuelle Auswahl inkl. Quellenverzeichnis, Datenlücken und Export (Markdown/PDF/CSV/GeoJSON)." };
  }
  if (hat("wetter")) {
    if (!kontext.geo) return { aktion: "wetter", status: "orte_ww", meldung: "Kein Ort gewählt. Wähle einen Ort für die Wetterabfrage (Open-Meteo)." };
    return { aktion: "wetter", status: "ok", meldung: "Wetterabfrage (Open-Meteo) für die gewählten Koordinaten." };
  }
  return { aktion: "unbekannt", status: "unverstanden", meldung: "Nicht verstanden. Verstanden werden: Satellitenansicht <Ort>, Ereignismeldungen, vergleiche Satellitenaufnahmen, Flug-/Schiffsverkehr (Status), Bericht erstellen, Wetter." };
}

// ---- Beobachtungslisten -----------------------------------------------------------

export function pruefeBeobachtungsliste(ereignisse, liste) {
  if (!Array.isArray(ereignisse) || !Array.isArray(liste)) throw new Error("ereignisse und liste müssen Arrays sein");
  const alarme = [];
  for (const e of ereignisse) {
    for (const eintrag of liste) {
      if (!eintrag || typeof eintrag.titel !== "string") continue;
      const treffer = e.titel && e.titel.toLowerCase().includes(eintrag.titel.toLowerCase());
      const minSt = Number.isFinite(eintrag.minStaerke) ? eintrag.minStaerke : null;
      const starkGenug = minSt == null || (Number.isFinite(e.staerke) && e.staerke >= minSt);
      if (treffer && starkGenug) {
        alarme.push({
          ereignisId: e.id,
          listenEintrag: eintrag.titel,
          titel: e.titel,
          staerke: e.staerke ?? null,
          erfassungszeit: e.erfassungszeit ?? null,
          quelle: e.quelle,
          link: e.link ?? null,
          meldung: `Beobachtungsliste „${eintrag.titel}“: neues Ereignis „${e.titel}“ (${e.quelle?.name ?? "Quelle unbekannt"}, ${e.erfassungszeit ?? "Zeit unbekannt"})`
        });
      }
    }
  }
  return alarme;
}
