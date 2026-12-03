/**
 * Camera transport contracts for the FRIDAY host.
 * RTSP/ONVIF and native AVFoundation are intentionally injected by the trusted host;
 * this browser package does not embed credentials or open arbitrary network endpoints.
 */
const REQUIRED = ["list", "connect", "disconnect"];
export function validateCameraTransport(adapter, kind) {
  if (!adapter || adapter.kind !== kind || REQUIRED.some(name => typeof adapter[name] !== "function")) {
    throw new TypeError(`Ungültiger Kamera-Transport für ${kind}.`);
  }
  if (!["rtsp", "onvif", "avfoundation", "continuity", "usb"].includes(kind)) {
    throw new TypeError("Nicht unterstützter Kamera-Transport.");
  }
  return adapter;
}

export class CameraTransportManager {
  #adapters = new Map();
  #sessions = new Map();
  register(adapter) {
    validateCameraTransport(adapter, adapter?.kind);
    if (this.#adapters.has(adapter.kind)) throw new Error(`Transport ${adapter.kind} bereits registriert.`);
    this.#adapters.set(adapter.kind, adapter);
  }
  async list(kind) {
    const adapter = this.#adapters.get(kind);
    if (!adapter) throw new Error(`Kein Host-Adapter für ${kind} registriert.`);
    return (await adapter.list()).map(device => ({
      id: String(device.id), label: String(device.label || device.name || device.id), kind
    }));
  }
  async connect(kind, deviceId, options = {}) {
    const adapter = this.#adapters.get(kind);
    if (!adapter) throw new Error(`Kein Host-Adapter für ${kind} registriert.`);
    if (this.#sessions.has(deviceId)) throw new Error("Kamera ist bereits verbunden.");
    const session = await adapter.connect(String(deviceId), options);
    if (!session || typeof session.stop !== "function") throw new TypeError("Adapter muss eine stoppbare Session zurückgeben.");
    this.#sessions.set(String(deviceId), { kind, session });
    return { id: String(deviceId), kind, connected: true };
  }
  async disconnect(deviceId) {
    const entry = this.#sessions.get(String(deviceId));
    if (!entry) return false;
    await entry.session.stop();
    this.#sessions.delete(String(deviceId));
    return true;
  }
  async disconnectAll() {
    const ids = [...this.#sessions.keys()];
    const results = await Promise.allSettled(ids.map(id => this.disconnect(id)));
    return { disconnected: ids.length, failures: results.filter(item => item.status === "rejected").length };
  }
  get activeCount() { return this.#sessions.size; }
}

/**
 * Adapter interface expectations:
 * RTSP/ONVIF adapter runs in the trusted local FRIDAY host, authenticates to cameras
 * without exposing credentials to the browser, and returns decoded frames locally.
 * AVFoundation adapter wraps AVCaptureDevice/AVCaptureSession on macOS/iOS.
 * Store credentials in Keychain; pass opaque credentialRef only, never passwords or URLs.
 */
