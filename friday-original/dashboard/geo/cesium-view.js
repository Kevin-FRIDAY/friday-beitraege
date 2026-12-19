// Cesium wird erst beim Öffnen geladen. Geländedaten bleiben im laufenden Viewer.
(() => {
  "use strict";
  let library;
  function load() {
    if (window.Cesium) return Promise.resolve(window.Cesium);
    if (!library) library = new Promise((resolve, reject) => {
      window.CESIUM_BASE_URL = "/cesium/";
      const css = document.createElement("link");
      css.rel = "stylesheet"; css.href = "/cesium/Widgets/widgets.css";
      document.head.append(css);
      const script = document.createElement("script");
      script.src = "/cesium/Cesium.js";
      script.onload = () => resolve(window.Cesium);
      script.onerror = () => { library = null; script.remove(); reject(new Error("CesiumJS nicht installiert.")); };
      document.head.append(script);
    });
    return library;
  }
  async function configuration() {
    const response = window.Friday?.api
      ? await window.Friday.api("/api/geo/cesium")
      : await fetch("/api/geo/cesium", { headers: { Authorization: "Bearer " + (localStorage.getItem("friday_token") || "") }, cache: "no-store" });
    if (!response.ok) throw new Error("Bitte bei Friday anmelden.");
    const config = await response.json();
    if (!config.verfuegbar || !config.token) throw new Error("CESIUM_ION_ACCESS_TOKEN fehlt in der lokalen Friday-Konfiguration.");
    return config.token;
  }
  const valid = p => p && Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
  const point = p => ({ lat: p.lat, lng: p.lng });
  function button(label, fn) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = label;
    b.addEventListener("click", fn); return b;
  }
  async function create(host, options = {}) {
    const token = await configuration();
    const C = await load();
    C.Ion.defaultAccessToken = token;
    const root = document.createElement("div"); root.className = "fc-root";
    const tools = document.createElement("div"); tools.className = "fc-tools";
    const viewport = document.createElement("div"); viewport.className = "fc-viewport";
    const status = document.createElement("p"); status.className = "fc-status"; status.setAttribute("role", "status");
    const profile = document.createElement("div"); profile.className = "fc-profile";
    const credit = document.createElement("a"); credit.href = "https://cesium.com/"; credit.target = "_blank"; credit.rel = "noopener noreferrer";
    const logo = document.createElement("img"); logo.src = "/cesium/Assets/Images/ion-credit.png"; logo.alt = "Cesium ion"; credit.append(logo); credit.className = "fc-credit";
    root.append(tools, viewport, status, profile, credit); host.replaceChildren(root);
    let viewer;
    try {
      viewer = new C.Viewer(viewport, { baseLayer: false, geocoder: false, animation: false, timeline: false,
        baseLayerPicker: false, sceneModePicker: false, navigationHelpButton: false, homeButton: false,
        fullscreenButton: false, infoBox: false, selectionIndicator: false, requestRenderMode: true });
    } catch { root.remove(); throw new Error("WebGL ist für Cesium nicht verfügbar."); }
    let terrain, buildings, aerial, osm, destroyed = false, profileMode = false, endpoints = [], selected = valid(options.selection) ? point(options.selection) : {lat:52.52,lng:13.405};
    let terrainReady = false, sampleGeneration = 0;
    const pin = viewer.entities.add({ position:C.Cartesian3.fromDegrees(selected.lng,selected.lat),
      point:{pixelSize:10, color:C.Color.CYAN, outlineColor:C.Color.BLACK, outlineWidth:2,
        heightReference:C.HeightReference.CLAMP_TO_GROUND, disableDepthTestDistance:Infinity} });
    const terrainLabel = () => "Cesium World Terrain";
    function message(t) { if (!destroyed) status.textContent = t; }
    function render() { if (!destroyed) viewer.scene.requestRender(); }
    function fly(p, altitude = 16000) {
      if (!valid(p) || destroyed) return;
      viewer.camera.flyTo({ destination: C.Cartesian3.fromDegrees(p.lng, p.lat, altitude), duration: 1.2 });
    }
    function choose(p) {
      if (!valid(p)) return;
      selected = point(p);
      pin.position = C.Cartesian3.fromDegrees(p.lng,p.lat);
      message(selected.lat.toFixed(5) + "°, " + selected.lng.toFixed(5) + "° · " + terrainLabel());
      options.onSelect?.(point(selected)); render();
    }
    function showProfile(samples) {
      profile.replaceChildren();
      const heights = samples.map(p => p.height);
      if (heights.some(h => !Number.isFinite(h))) { message("Für diesen Abschnitt fehlen Geländehöhen."); return; }
      const min = Math.min(...heights), max = Math.max(...heights), range = Math.max(1, max-min);
      const title = document.createElement("p");
      title.textContent = "Höhenprofil · " + min.toFixed(1) + "–" + max.toFixed(1) + " m über WGS84-Ellipsoid";
      const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns,"svg");
      svg.setAttribute("viewBox","0 0 320 90"); svg.setAttribute("role","img"); svg.setAttribute("aria-label",title.textContent);
      const line = document.createElementNS(ns,"polyline");
      line.setAttribute("points", heights.map((h,i) => (5 + i*310/(heights.length-1)) + "," + (85-(h-min)*80/range)).join(" "));
      line.setAttribute("fill","none"); line.setAttribute("stroke","#4fd8ff"); line.setAttribute("stroke-width","2"); svg.append(line); profile.append(title,svg);
    }
    async function sampleProfile(points) {
      if (!terrainReady || points.length !== 2 || !points.every(valid)) { message("Gelände ist noch nicht verfügbar."); return; }
      const generation = ++sampleGeneration;
      try {
        const a = C.Cartographic.fromDegrees(points[0].lng,points[0].lat);
        const b = C.Cartographic.fromDegrees(points[1].lng,points[1].lat);
        const geodesic = new C.EllipsoidGeodesic(a,b);
        if (!Number.isFinite(geodesic.surfaceDistance) || geodesic.surfaceDistance < 0.1 || geodesic.surfaceDistance > 100000) {
          message("Bitte zwei verschiedene Punkte mit höchstens 100 km Abstand wählen."); return;
        }
        message("Höhenprofil wird geladen …");
        const positions = Array.from({length:33}, (_,i) => geodesic.interpolateUsingFraction(i/32));
        const sampled = await C.sampleTerrainMostDetailed(terrain, positions);
        if (destroyed || generation !== sampleGeneration) return;
        showProfile(sampled);
        message("Profil · " + (geodesic.surfaceDistance/1000).toFixed(2) + " km · " + terrainLabel());
      } catch { message("Höhenprofil konnte nicht geladen werden."); }
    }
    const handler = new C.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction(e => {
      const hit = viewer.camera.getPickRay(e.position);
      const cart = hit && viewer.scene.globe.pick(hit, viewer.scene);
      if (!cart) return;
      const p = C.Cartographic.fromCartesian(cart);
      const coord = { lat:C.Math.toDegrees(p.latitude), lng:C.Math.toDegrees(p.longitude) };
      choose(coord);
      if (!profileMode && endpoints.length) { endpoints = []; ++sampleGeneration; profile.replaceChildren(); }
      if (profileMode) {
        if (endpoints.length === 2) endpoints = [];
        endpoints.push(coord);
        if (endpoints.length === 2) { profileMode = false; profileButton.textContent = "Profil wählen"; sampleProfile(endpoints); }
        else message("Start gewählt. Zweiten Geländepunkt anklicken.");
      }
    }, C.ScreenSpaceEventType.LEFT_CLICK);
    const imageryButton = button("Straßenkarte", () => {
      if (!osm || !aerial) return;
      osm.show = !osm.show; if (aerial) aerial.show = !osm.show;
      imageryButton.textContent = osm.show ? "Satellitenbild" : "Straßenkarte"; render();
    });
    imageryButton.disabled = true;
    const buildingsButton = button("3D-Gebäude aus", () => {
      if (!buildings) return;
      buildings.show = !buildings.show; buildingsButton.textContent = buildings.show ? "3D-Gebäude an" : "3D-Gebäude aus"; render();
    });
    buildingsButton.disabled = true;
    const profileButton = button("Profil wählen", () => {
      profileMode = !profileMode; endpoints = []; ++sampleGeneration; profile.replaceChildren();
      profileButton.textContent = profileMode ? "Profil abbrechen" : "Profil wählen";
      message(profileMode ? "Zwei Punkte auf dem Gelände anklicken." : "Profilauswahl beendet.");
    });
    tools.append(button("Welt", () => fly({lat:20,lng:0}, 22000000)), button("Zur Position", () => fly(selected)), imageryButton, buildingsButton, profileButton);
    if (options.onTransfer) tools.append(button("An 3D-Werkstatt", () => options.onTransfer({
      selection:point(selected), profile:endpoints.length === 2 ? endpoints.map(point) : [], source:"cesium-world-terrain"
    })));
    fly(selected, options.selection ? 18000 : 18000000);
    message("Cesium-Daten werden geladen …");
    const layers = viewer.imageryLayers;
    osm = layers.addImageryProvider(new C.UrlTemplateImageryProvider({
      url:"https://tile.openstreetmap.org/{z}/{x}/{y}.png", maximumLevel:19,
      credit:new C.Credit('© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>', true)
    }));
    osm.show = false;
    const tasks = [
      (async () => { try {
        const t = await C.createWorldTerrainAsync();
        if (destroyed) return;
        terrain = t; viewer.terrainProvider = t; terrainReady = true; render();
        if (options.profile?.length === 2) { endpoints = options.profile.filter(valid).map(point); await sampleProfile(endpoints); }
        else message("World Terrain bereit · Klick wählt eine Position.");
      } catch { message("World Terrain nicht verfügbar. Token und ion-Verfügbarkeit prüfen."); } })(),
      (async () => { try {
        const provider = await C.createWorldImageryAsync({style:C.IonWorldImageryStyle.AERIAL});
        if (destroyed) return;
        aerial = layers.addImageryProvider(provider, 0); aerial.show = !osm.show; imageryButton.disabled = false; render();
      } catch { if (!destroyed) { osm.show = true; imageryButton.disabled = true; imageryButton.textContent = "Straßenkarte aktiv"; render(); message("Satellitenbild nicht verfügbar. OSM-Straßenkarte ist aktiv."); } } })(),
      (async () => { try {
        const b = await C.createOsmBuildingsAsync();
        if (destroyed) { b.destroy(); return; }
        buildings = viewer.scene.primitives.add(b); buildingsButton.disabled = false;
        buildingsButton.textContent = "3D-Gebäude an"; render();
      } catch { if (!destroyed) buildingsButton.textContent = "3D-Gebäude nicht verfügbar"; } })()
    ];
    // Fehler einzelner Quellen verhindern die übrigen Ebenen nicht.
    void Promise.all(tasks);
    return { setSelection(p) {
      if (!valid(p) || destroyed) return;
      selected = point(p); pin.position = C.Cartesian3.fromDegrees(p.lng,p.lat); render();
    }, flyTo:fly, destroy() { destroyed = true; ++sampleGeneration; handler.destroy(); viewer.destroy(); root.remove(); } };
  }
  window.FridayCesium = Object.freeze({ create, valid });
})();
