/**
 * FRIDAY Camera Hub – browser camera access and motion event bridge.
 * Camera permission is requested only after the user presses Connect.
 * RTSP/ONVIF/native camera transports must be supplied by the FRIDAY host adapter.
 */
export class FridayCameraHub extends EventTarget {
  #streams = new Map();
  #previousFrames = new Map();
  #timers = new Map();

  async listBrowserCameras() {
    if (!navigator.mediaDevices?.enumerateDevices) throw new Error("Browser-Kamera-API nicht verfügbar.");
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter(device => device.kind === "videoinput").map((device, index) => ({
      id: device.deviceId || `camera-${index}`, label: device.label || `Kamera ${index + 1}`, kind: "browser"
    }));
  }

  async connect(deviceId, videoElement, { width = 1280, height = 720 } = {}) {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("Dieser Browser unterstützt keine Kamera-Freigabe.");
    if (!videoElement) throw new TypeError("Videoelement fehlt.");
    await this.disconnect(deviceId);
    const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: {
      deviceId: deviceId ? { exact: deviceId } : undefined,
      width: { ideal: width }, height: { ideal: height }
    } });
    videoElement.srcObject = stream;
    await videoElement.play();
    this.#streams.set(deviceId || "default", { stream, videoElement });
    this.dispatchEvent(new CustomEvent("camera-status", { detail: { deviceId, status: "online" } }));
    return stream;
  }

  async disconnect(deviceId) {
    const key = deviceId || "default";
    const current = this.#streams.get(key);
    if (current) {
      current.stream.getTracks().forEach(track => track.stop());
      current.videoElement.srcObject = null;
      this.#streams.delete(key);
    }
    this.stopMotionWatch(key);
    this.dispatchEvent(new CustomEvent("camera-status", { detail: { deviceId, status: "offline" } }));
  }

  startMotionWatch(deviceId, videoElement, { intervalMs = 500, threshold = 22, minChangedRatio = 0.035 } = {}) {
    this.stopMotionWatch(deviceId);
    const canvas = document.createElement("canvas");
    canvas.width = 64; canvas.height = 36;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas-Kontext nicht verfügbar.");
    const timer = setInterval(() => {
      if (videoElement.readyState < 2) return;
      context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      const previous = this.#previousFrames.get(deviceId);
      this.#previousFrames.set(deviceId, new Uint8ClampedArray(pixels));
      if (!previous) return;
      let changed = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const delta = Math.abs(pixels[i] - previous[i]) + Math.abs(pixels[i + 1] - previous[i + 1])
          + Math.abs(pixels[i + 2] - previous[i + 2]);
        if (delta / 3 >= threshold) changed++;
      }
      const ratio = changed / (canvas.width * canvas.height);
      if (ratio >= minChangedRatio) this.dispatchEvent(new CustomEvent("motion", {
        detail: { cameraId: deviceId, changedRatio: Number(ratio.toFixed(4)), at: new Date().toISOString() }
      }));
    }, Math.max(200, intervalMs));
    this.#timers.set(deviceId, timer);
  }

  stopMotionWatch(deviceId) {
    const timer = this.#timers.get(deviceId);
    if (timer) clearInterval(timer);
    this.#timers.delete(deviceId);
    this.#previousFrames.delete(deviceId);
  }

  async disconnectAll() {
    for (const key of [...this.#streams.keys()]) await this.disconnect(key);
  }

  get connectedCount() { return this.#streams.size; }
}
