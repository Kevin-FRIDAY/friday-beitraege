/**
 * FRIDAY Face Intelligence – dependency-free local core.
 * Scope: owner-authorized cameras only. No network, uploads, or hidden capture.
 * Face matching is delegated to an explicitly configured local vision adapter.
 */
export const FACE_INTELLIGENCE_VERSION = "1.0.0";

const DEFAULT_LIMITS = Object.freeze({ maxCameras: 16, maxEvents: 5000, maxProfiles: 100 });

export function normalizeCamera(input) {
  if (!input || typeof input !== "object") throw new TypeError("Kameraeintrag fehlt.");
  const id = String(input.id || "").trim();
  const name = String(input.name || "").trim();
  const kind = String(input.kind || "browser").trim();
  if (!id || !name) throw new TypeError("Kamera benötigt ID und Namen.");
  if (!["browser", "rtsp", "onvif", "continuity", "usb"].includes(kind)) {
    throw new TypeError("Nicht unterstützter Kameratyp.");
  }
  return { id, name, kind, enabled: input.enabled !== false, authorized: input.authorized === true,
    source: input.source ? String(input.source) : null, status: "offline", lastSeenAt: null };
}

export function createEvent({ cameraId, type, at = new Date().toISOString(), confidence = null, details = {} }) {
  if (!cameraId || !type) throw new TypeError("Ereignis benötigt Kamera und Typ.");
  const allowed = new Set(["camera_online", "camera_offline", "motion", "person_detected",
    "face_detected", "profile_match", "unknown_face", "zone_enter", "zone_exit", "system_warning"]);
  if (!allowed.has(type)) throw new TypeError("Unbekannter Ereignistyp.");
  const score = confidence == null ? null : Number(confidence);
  if (score != null && (!Number.isFinite(score) || score < 0 || score > 1)) {
    throw new RangeError("Konfidenz muss zwischen 0 und 1 liegen.");
  }
  return { id: globalThis.crypto?.randomUUID?.() || `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    cameraId: String(cameraId), type, at: new Date(at).toISOString(), confidence: score,
    details: sanitizeDetails(details), acknowledged: false };
}

function sanitizeDetails(details) {
  const out = {};
  for (const [key, value] of Object.entries(details || {})) {
    if (["image", "frame", "faceImage", "embedding", "descriptor", "biometricTemplate"].includes(key)) continue;
    if (["string", "number", "boolean"].includes(typeof value) || value == null) out[key] = value;
  }
  return out;
}

export function evaluateRules(event, rules = []) {
  return rules.filter(rule => rule?.enabled !== false
    && (!rule.cameraId || rule.cameraId === event.cameraId)
    && (!rule.types?.length || rule.types.includes(event.type))
    && (rule.minConfidence == null || (event.confidence ?? 0) >= rule.minConfidence))
    .map(rule => ({ ruleId: String(rule.id), title: String(rule.title || "Sicherheitsregel"),
      severity: ["info", "warning", "critical"].includes(rule.severity) ? rule.severity : "info",
      action: ["notify", "log", "sound"].includes(rule.action) ? rule.action : "log" }));
}

export function createRegistry({ limits = DEFAULT_LIMITS } = {}) {
  const cameras = new Map();
  const profiles = new Map();
  const events = [];
  const rules = new Map();

  return {
    addCamera(value) {
      const camera = normalizeCamera(value);
      if (!camera.authorized) throw new Error("Kamera muss ausdrücklich als eigenes/autorisiertes Gerät bestätigt werden.");
      if (!cameras.has(camera.id) && cameras.size >= limits.maxCameras) throw new RangeError("Kameralimit erreicht.");
      cameras.set(camera.id, camera); return { ...camera };
    },
    listCameras() { return [...cameras.values()].map(item => ({ ...item })); },
    setCameraStatus(id, status) {
      const item = cameras.get(String(id));
      if (!item) throw new Error("Kamera nicht gefunden.");
      if (!["online", "offline", "error", "permission_required"].includes(status)) throw new TypeError("Ungültiger Status.");
      item.status = status; item.lastSeenAt = status === "online" ? new Date().toISOString() : item.lastSeenAt;
      return { ...item };
    },
    registerProfile(profile, { consentConfirmed = false } = {}) {
      if (!consentConfirmed) throw new Error("Registrierung erfordert ausdrückliche Einwilligungsbestätigung.");
      const id = String(profile?.id || "").trim();
      const label = String(profile?.label || "").trim();
      if (!id || !label) throw new TypeError("Profil benötigt ID und Anzeigename.");
      if (!profiles.has(id) && profiles.size >= limits.maxProfiles) throw new RangeError("Profil-Limit erreicht.");
      // The core deliberately does not accept or persist face images/templates.
      profiles.set(id, { id, label, createdAt: new Date().toISOString(), active: profile.active !== false,
        consentVersion: "local-owner-consent-v1" });
      return { ...profiles.get(id) };
    },
    listProfiles() { return [...profiles.values()].map(item => ({ ...item })); },
    removeProfile(id) { return profiles.delete(String(id)); },
    addRule(rule) {
      if (!rule?.id || !rule?.title) throw new TypeError("Regel benötigt ID und Titel.");
      rules.set(String(rule.id), { id: String(rule.id), title: String(rule.title),
        cameraId: rule.cameraId ? String(rule.cameraId) : null,
        types: Array.isArray(rule.types) ? rule.types.map(String) : [],
        minConfidence: rule.minConfidence == null ? null : Number(rule.minConfidence),
        severity: rule.severity || "info", action: rule.action || "log", enabled: rule.enabled !== false });
      return { ...rules.get(String(rule.id)) };
    },
    listRules() { return [...rules.values()].map(item => ({ ...item })); },
    recordEvent(input) {
      const event = createEvent(input);
      if (!cameras.has(event.cameraId)) throw new Error("Ereignis gehört zu keiner registrierten Kamera.");
      events.push(event);
      if (events.length > limits.maxEvents) events.splice(0, events.length - limits.maxEvents);
      return { event, alerts: evaluateRules(event, [...rules.values()]) };
    },
    listEvents({ cameraId, type, since, limit = 250 } = {}) {
      const after = since ? Date.parse(since) : -Infinity;
      return events.filter(e => (!cameraId || e.cameraId === cameraId) && (!type || e.type === type)
        && Date.parse(e.at) >= after).slice(-Math.max(1, Math.min(Number(limit) || 250, 1000))).map(e => ({ ...e, details: { ...e.details } }));
    },
    acknowledgeEvent(id) {
      const event = events.find(item => item.id === id);
      if (!event) return false;
      event.acknowledged = true; return true;
    },
    exportSnapshot() {
      return { version: FACE_INTELLIGENCE_VERSION, exportedAt: new Date().toISOString(),
        cameras: this.listCameras(), profiles: this.listProfiles(), rules: this.listRules(),
        events: this.listEvents({ limit: 1000 }) };
    }
  };
}

/**
 * Optional adapter contract for a locally hosted vision runtime.
 * The adapter must run on-device/on the owner's machine and only compare
 * against explicitly enrolled profiles. This module never sends frames over a network.
 */
export function validateLocalVisionAdapter(adapter) {
  if (!adapter || adapter.localOnly !== true || typeof adapter.detect !== "function") {
    throw new TypeError("Vision-Adapter muss localOnly=true und detect(frame) bereitstellen.");
  }
  return adapter;
}
