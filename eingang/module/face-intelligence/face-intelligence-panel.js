import { createRegistry } from "./face-intelligence-core.js";
import { FridayCameraHub } from "./camera-hub.js";

/** Self-contained camera/security console. Mount <friday-face-intelligence></...> in the host app. */
export class FridayFaceIntelligence extends HTMLElement {
  #registry = createRegistry();
  #hub = new FridayCameraHub();
  #devices = [];
  #connected = new Map();
  #events = [];
  #onMotion;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.#onMotion = ({ detail }) => {
      try {
        const result = this.#registry.recordEvent({ cameraId: detail.cameraId, type: "motion",
          at: detail.at, details: { changedRatio: detail.changedRatio } });
        this.#events.unshift(result.event);
        this.#renderEvents();
        this.#renderStats();
        this.dispatchEvent(new CustomEvent("friday-security-alert", { bubbles: true, composed: true,
          detail: { event: result.event, alerts: result.alerts } }));
      } catch (error) { this.#status(error.message, "error"); }
    };
  }

  connectedCallback() {
    this.#hub.addEventListener("motion", this.#onMotion);
    this.#render();
    this.#refreshDevices();
  }

  disconnectedCallback() {
    this.#hub.removeEventListener("motion", this.#onMotion);
    this.#hub.disconnectAll();
  }

  async #refreshDevices() {
    try {
      this.#devices = await this.#hub.listBrowserCameras();
      this.#renderDevices();
      this.#status(this.#devices.length ? `${this.#devices.length} Kamera(s) gefunden` : "Keine Kamera gefunden", "ok");
    } catch (error) { this.#status(error.message, "error"); }
  }

  #render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host{display:block;color:#f4f4f5;font:14px/1.45 system-ui,sans-serif}
        *{box-sizing:border-box}.shell{background:#101114;border:1px solid #303238;border-radius:18px;padding:18px}
        header{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
        h2{margin:0;font-size:20px}p{color:#a1a1aa;margin:5px 0 0}.status{color:#a1a1aa}
        .stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}
        .stat,.camera,.events,.controls{background:#191b20;border:1px solid #303238;border-radius:12px;padding:12px}
        .stat strong{display:block;font-size:22px}.stat span,.muted{color:#a1a1aa;font-size:12px}
        .toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}
        button,input{font:inherit;border-radius:9px;border:1px solid #41434b;padding:9px 11px;background:#24262d;color:#fff}
        button{cursor:pointer}button.primary{background:#d85c17;border-color:#d85c17}button:disabled{opacity:.5;cursor:not-allowed}
        .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
        video{width:100%;aspect-ratio:16/9;object-fit:cover;background:#070708;border-radius:8px;margin:8px 0}
        .camera h3{margin:0;font-size:14px}.camera .actions{display:flex;gap:6px;flex-wrap:wrap}
        .events{margin-top:14px}.event{padding:9px 0;border-bottom:1px solid #303238;display:flex;justify-content:space-between;gap:12px}
        .event:last-child{border:0}.tag{font-size:11px;color:#ffad75}.notice{margin-top:10px;min-height:20px;color:#a1a1aa}
        @media(max-width:520px){.shell{padding:12px}.stats{grid-template-columns:1fr 1fr}.stat:last-child{grid-column:span 2}}
      </style>
      <section class="shell">
        <header><div><h2>FRIDAY · Face Intelligence</h2><p>Kamera-, Bewegungs- und Ereigniszentrale</p></div><span class="status" id="status">Initialisierung …</span></header>
        <div class="stats">
          <div class="stat"><strong id="camera-count">0</strong><span>Aktive Kameras</span></div>
          <div class="stat"><strong id="event-count">0</strong><span>Ereignisse</span></div>
          <div class="stat"><strong id="profile-count">0</strong><span>Lokale Profile</span></div>
        </div>
        <div class="toolbar"><button class="primary" id="refresh">Kameras suchen</button><button id="disconnect">Alle Kameras trennen</button></div>
        <div class="grid" id="cameras"></div>
        <section class="events"><h3>Sicherheitsereignisse</h3><div id="events-list" class="muted">Noch keine Ereignisse.</div></section>
        <div class="notice" id="notice" role="status" aria-live="polite"></div>
      </section>`;
    this.shadowRoot.querySelector("#refresh").addEventListener("click", () => this.#refreshDevices());
    this.shadowRoot.querySelector("#disconnect").addEventListener("click", () => this.#disconnectAll());
  }

  #renderDevices() {
    const root = this.shadowRoot.querySelector("#cameras");
    if (!root) return;
    root.innerHTML = "";
    if (!this.#devices.length) { root.innerHTML = '<div class="muted">Keine Browser-Kameras verfügbar. Für RTSP/ONVIF wird ein nativer FRIDAY-Transportadapter benötigt.</div>'; return; }
    for (const device of this.#devices) {
      const card = document.createElement("article");
      card.className = "camera";
      const title = document.createElement("h3"); title.textContent = device.label;
      const video = document.createElement("video"); video.autoplay = true; video.muted = true; video.playsInline = true;
      video.setAttribute("aria-label", `Livebild ${device.label}`);
      const actions = document.createElement("div"); actions.className = "actions";
      const connect = document.createElement("button"); connect.className = "primary"; connect.textContent = "Verbinden";
      const motion = document.createElement("button"); motion.textContent = "Bewegungswache starten"; motion.disabled = true;
      const stop = document.createElement("button"); stop.textContent = "Trennen"; stop.disabled = true;
      connect.addEventListener("click", async () => {
        connect.disabled = true;
        try {
          this.#registry.addCamera({ id: device.id, name: device.label, kind: "browser", authorized: true });
          await this.#hub.connect(device.id, video);
          this.#connected.set(device.id, { video, motion });
          motion.disabled = false; stop.disabled = false;
          connect.textContent = "Verbunden";
          this.#renderStats();
          this.#status(`${device.label} verbunden`, "ok");
        } catch (error) { connect.disabled = false; this.#status(error.message, "error"); }
      });
      motion.addEventListener("click", () => {
        try {
          this.#hub.startMotionWatch(device.id, video);
          motion.textContent = "Bewegungswache aktiv";
          this.#status(`Bewegungswache für ${device.label} aktiv`, "ok");
        } catch (error) { this.#status(error.message, "error"); }
      });
      stop.addEventListener("click", async () => {
        await this.#hub.disconnect(device.id);
        this.#connected.delete(device.id); connect.disabled = false; connect.textContent = "Verbinden";
        motion.disabled = true; motion.textContent = "Bewegungswache starten"; stop.disabled = true;
        this.#renderStats();
      });
      actions.append(connect, motion, stop); card.append(title, video, actions); root.append(card);
    }
  }

  async #disconnectAll() {
    await this.#hub.disconnectAll(); this.#connected.clear();
    this.#renderDevices(); this.#renderStats(); this.#status("Alle Kameras getrennt", "ok");
  }

  #renderStats() {
    this.shadowRoot.querySelector("#camera-count").textContent = String(this.#connected.size);
    this.shadowRoot.querySelector("#event-count").textContent = String(this.#events.length);
    this.shadowRoot.querySelector("#profile-count").textContent = String(this.#registry.listProfiles().length);
  }

  #renderEvents() {
    const list = this.shadowRoot.querySelector("#events-list");
    if (!list) return;
    list.replaceChildren();
    if (!this.#events.length) { list.textContent = "Noch keine Ereignisse."; return; }
    for (const event of this.#events.slice(0, 40)) {
      const row = document.createElement("div"); row.className = "event";
      const label = document.createElement("span"); label.textContent = `${event.type} · ${event.cameraId}`;
      const time = document.createElement("time"); time.textContent = new Date(event.at).toLocaleTimeString();
      row.append(label, time); list.append(row);
    }
  }

  #status(message, kind) {
    const node = this.shadowRoot.querySelector("#status");
    if (node) node.textContent = message;
    const notice = this.shadowRoot.querySelector("#notice");
    if (notice) notice.textContent = kind === "error" ? `Fehler: ${message}` : message;
  }
}

if (!customElements.get("friday-face-intelligence")) {
  customElements.define("friday-face-intelligence", FridayFaceIntelligence);
}
