/**
 * FRIDAY Überwachung – airport intelligence dossier.
 * Uses only host-injected, licensed/public data providers. No scraping or private feeds.
 * This module does not expose security-sensitive access, vulnerabilities, or operational tactics.
 */

const MAX_RUNWAYS = 32;
const MAX_IMAGES = 24;
const AIRPORT_TERMS = /\b(flugplatz|flughafen|airport|airfield)\b/i;

function cleanText(value, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function finitePositive(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}
function normalizePoint(value) {
  if (!value) return null;
  const lat = Number(value.lat), lon = Number(value.lon);
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
    ? { lat, lon } : null;
}
function normalizeRunway(runway, index) {
  const lengthM = finitePositive(runway.lengthM ?? runway.length_m);
  const widthM = finitePositive(runway.widthM ?? runway.width_m);
  const heading = Number(runway.headingDeg ?? runway.heading_deg);
  return {
    id: cleanText(runway.id, 80) || `runway-${index + 1}`,
    designator: cleanText(runway.designator || runway.ref || runway.name, 40) || "Nicht angegeben",
    lengthM, widthM,
    surface: cleanText(runway.surface, 100) || "Nicht angegeben",
    lighting: runway.lighting == null ? "Unbekannt" : (runway.lighting ? "Gemeldet" : "Nicht gemeldet"),
    headingDeg: Number.isFinite(heading) && heading >= 0 && heading <= 360 ? heading : null,
    source: cleanText(runway.source, 160)
  };
}

export function parseAirportRequest(text) {
  const raw = cleanText(text, 1000);
  if (!raw || !AIRPORT_TERMS.test(raw)) return { isAirportRequest: false, query: raw };
  const query = raw
    .replace(/\b(friday|freitag)\b/ig, "")
    .replace(/\b(zeig|zeige|öffne|analysiere|untersuche|finde|suche|mir|bitte|den|die|das|alle|infos|informationen|details|zum|zur|vom|von|über)\b/ig, " ")
    .replace(AIRPORT_TERMS, " ")
    .replace(/[,.!?]/g, " ").replace(/\s+/g, " ").trim();
  return { isAirportRequest: true, query: query || raw };
}

export function normalizeAirportRecord(record) {
  if (!record || typeof record !== "object") throw new TypeError("Flughafendatensatz fehlt.");
  const name = cleanText(record.name, 180);
  if (!name) throw new TypeError("Flughafenname fehlt.");
  const runways = Array.isArray(record.runways) ? record.runways.slice(0, MAX_RUNWAYS).map(normalizeRunway) : [];
  const point = normalizePoint(record.point || { lat: record.latitude, lon: record.longitude });
  return {
    id: cleanText(record.id || record.icao || record.iata, 100),
    name,
    iata: cleanText(record.iata, 8).toUpperCase() || null,
    icao: cleanText(record.icao, 8).toUpperCase() || null,
    city: cleanText(record.city, 120) || null,
    country: cleanText(record.country, 120) || null,
    operator: cleanText(record.operator, 180) || null,
    website: safeHttpUrl(record.website),
    elevationM: Number.isFinite(Number(record.elevationM)) ? Number(record.elevationM) : null,
    point, runways,
    terminals: Array.isArray(record.terminals) ? record.terminals.slice(0, 20).map(item => cleanText(item, 100)).filter(Boolean) : [],
    publicFacilities: Array.isArray(record.publicFacilities) ? record.publicFacilities.slice(0, 40).map(item => cleanText(item, 120)).filter(Boolean) : [],
    source: cleanText(record.source, 180) || "Unbekannte Quelle",
    sourceUrl: safeHttpUrl(record.sourceUrl),
    fetchedAt: cleanText(record.fetchedAt, 50) || new Date().toISOString(),
    notes: cleanText(record.notes, 1000)
  };
}
function safeHttpUrl(value) {
  try { const url = new URL(String(value || "")); return ["http:", "https:"].includes(url.protocol) ? url.href : null; }
  catch { return null; }
}

function normalizeImage(item) {
  const url = safeHttpUrl(item?.url);
  if (!url) return null;
  return {
    title: cleanText(item.title, 180) || "Bild",
    url,
    thumbnailUrl: safeHttpUrl(item.thumbnailUrl),
    capturedAt: cleanText(item.capturedAt, 50) || null,
    publishedAt: cleanText(item.publishedAt, 50) || null,
    provider: cleanText(item.provider, 120) || "Unbekannt",
    license: cleanText(item.license, 180) || "Lizenz prüfen",
    attribution: cleanText(item.attribution, 240),
    imageType: ["satellite", "aerial", "map", "reference"].includes(item.imageType) ? item.imageType : "reference",
    resolution: cleanText(item.resolution, 80) || null,
    cloudCoverPercent: Number.isFinite(Number(item.cloudCoverPercent)) ? Number(item.cloudCoverPercent) : null
  };
}

export async function buildAirportDossier(query, providers = {}, options = {}) {
  const requested = cleanText(query, 200);
  if (!requested) throw new TypeError("Bitte einen Flughafen oder IATA-/ICAO-Code angeben.");
  const enabled = options.enabledProviders || Object.keys(providers);
  const selected = enabled.map(name => [name, providers[name]]).filter(([, provider]) =>
    provider && typeof provider.searchAirport === "function");
  const errors = [];
  const results = await Promise.all(selected.map(async ([name, provider]) => {
    try { return { name, records: await provider.searchAirport(requested, { signal: options.signal }) }; }
    catch (error) { errors.push({ provider: name, message: cleanText(error?.message, 300) || "Datenquelle nicht erreichbar" }); return { name, records: [] }; }
  }));
  const records = results.flatMap(result => Array.isArray(result.records) ? result.records : [])
    .map(normalizeAirportRecord);
  const airport = records.find(item => item.icao?.toLowerCase() === requested.toLowerCase()
    || item.iata?.toLowerCase() === requested.toLowerCase()) || records[0];
  if (!airport) return { ok: false, query: requested, errors, message: "Kein passender Flughafen in den aktivierten öffentlichen Datenquellen gefunden." };

  const imageryProviders = selected.filter(([, provider]) => typeof provider.getAirportImagery === "function");
  const imageryResults = await Promise.all(imageryProviders.map(async ([name, provider]) => {
    try { return await provider.getAirportImagery(airport, { signal: options.signal }); }
    catch (error) { errors.push({ provider: name, message: cleanText(error?.message, 300) || "Bildquelle nicht erreichbar" }); return []; }
  }));
  const images = imageryResults.flat().map(normalizeImage).filter(Boolean).slice(0, MAX_IMAGES);
  const totalRunwayLengthM = airport.runways.reduce((sum, runway) => sum + (runway.lengthM || 0), 0);
  const longestRunway = airport.runways.filter(item => item.lengthM).sort((a, b) => b.lengthM - a.lengthM)[0] || null;

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    airport,
    overview: {
      runwayCount: airport.runways.length,
      longestRunway,
      totalRunwayLengthM: totalRunwayLengthM || null,
      knownRunwayDimensions: airport.runways.filter(item => item.lengthM && item.widthM).length,
      imageCount: images.length
    },
    sections: [
      "Stammdaten und Lage",
      "Start- und Landebahnen",
      "Karten- und Satellitenansichten",
      "Historischer Bildvergleich",
      "Öffentlich dokumentierte Einrichtungen",
      "Quellen, Aktualität und Datenlücken"
    ],
    images,
    comparisons: buildImageComparisons(images),
    sources: [
      { name: airport.source, url: airport.sourceUrl, fetchedAt: airport.fetchedAt },
      ...imageryProviders.map(([name]) => ({ name, url: null, fetchedAt: new Date().toISOString() }))
    ],
    errors,
    limitations: [
      "Daten können unvollständig oder zeitverzögert sein.",
      "Satelliten- und Luftbilder sind keine Live-Ansicht; Aufnahmezeit, Auflösung und Wolkenabdeckung beachten.",
      "Nicht verfügbare Angaben werden als unbekannt angezeigt und nicht geschätzt.",
      "Quellenlizenzen und erforderliche Bildnachweise müssen in der Oberfläche sichtbar bleiben."
    ]
  };
}

function buildImageComparisons(images) {
  const groups = new Map();
  for (const image of images) {
    if (!groups.has(image.imageType)) groups.set(image.imageType, []);
    groups.get(image.imageType).push(image);
  }
  return [...groups.entries()].filter(([, items]) => items.length > 1).map(([imageType, items]) => ({
    imageType,
    items: items.sort((a, b) => String(a.capturedAt || a.publishedAt || "").localeCompare(String(b.capturedAt || b.publishedAt || "")))
  }));
}
