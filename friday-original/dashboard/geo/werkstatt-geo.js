// Übergabe zwischen Geo-Karte und Werkstatt. Nur Koordinaten und Quellenreferenz.
(() => {
  "use strict";
  const open = document.getElementById("geo-werkstatt-open");
  const workshop = document.getElementById("werkstatt");
  if (!open || !workshop) return;
  const panel = document.createElement("section"); panel.className = "fc-workshop"; panel.hidden = true;
  panel.setAttribute("aria-label", "Live-Gelände in der 3D-Werkstatt");
  const header = document.createElement("header"), title = document.createElement("b"), close = document.createElement("button");
  title.textContent = "3D-Werkstatt · Live-Gelände"; close.type = "button"; close.textContent = "Schließen";
  header.append(title, close);
  const body = document.createElement("div"), model = document.createElement("div");
  model.className = "fc-model"; panel.append(header, body, model); workshop.append(panel);
  let instance = null, preview = null, request = null, generation = 0;
  function hide() {
    ++generation; request?.abort(); request = null; instance?.destroy(); instance = null;
    preview?.destroy(); preview = null; panel.hidden = true; body.replaceChildren(); model.replaceChildren();
  }
  close.addEventListener("click", hide);
  document.getElementById("werkstatt-x")?.addEventListener("click", hide);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && workshop.classList.contains("hidden")) hide(); });
  open.addEventListener("click", () => window.open("/geo/#cesium", "_blank", "noopener"));
  function modelControls(selection) {
    const controls = document.createElement("div"); controls.className = "fc-tools";
    const note = document.createElement("p");
    note.textContent = "Optionales Werkstattmodell aus Copernicus DEM GLO-90 über Open-Meteo. Der kostenlose Dienst ist nur für nichtkommerzielle Nutzung. Beim Laden wird das Raster an Open-Meteo gesendet.";
    const width = document.createElement("select"); width.setAttribute("aria-label","Rasterbreite");
    for (const metres of [500,1000,2000,5000]) {
      const option = document.createElement("option"); option.value=String(metres); option.textContent=metres+" m"; option.selected=metres===2000; width.append(option);
    }
    const label = document.createElement("label"), consent = document.createElement("input"); consent.type="checkbox";
    label.append(consent, document.createTextNode(" Nichtkommerzielle Nutzung"));
    const load = document.createElement("button"); load.type="button"; load.textContent="Höhenraster als 3D-Modell laden"; load.disabled=true;
    consent.onchange=()=>{load.disabled=!consent.checked;};
    const attribution = document.createElement("p");
    const link = document.createElement("a"); link.href="https://open-meteo.com/en/docs/elevation-api"; link.target="_blank"; link.rel="noopener noreferrer"; link.textContent="Open-Meteo · Copernicus DEM GLO-90 · Quellen und Lizenz";
    attribution.append(link);
    const notice = document.createElement("small");
    notice.textContent = "Höhenraster nach Copernicus WorldDEM™-90 © DLR e.V. 2010–2014 und © Airbus Defence and Space GmbH 2014–2018, bereitgestellt unter COPERNICUS durch die Europäische Union und ESA; alle Rechte vorbehalten. Die für das Copernicus-Programm zuständigen Organisationen haften nicht für die Nutzung des Datensatzes.";
    attribution.append(document.createElement("br"), notice);
    const result = document.createElement("div"); result.setAttribute("role","status");
    load.onclick=async()=>{
      if (!consent.checked) return;
      request?.abort(); request = new AbortController();
      const signal=request.signal, current=generation;
      preview?.destroy(); preview=null; result.textContent="Höhenraster wird geladen …"; load.disabled=true;
      try {
        const metres=Number(width.value), points=window.FridayTerrainGrid.grid(selection,metres);
        const params=new URLSearchParams({latitude:points.map(p=>p.lat.toFixed(6)).join(","),longitude:points.map(p=>p.lng.toFixed(6)).join(",")});
        const response=await fetch("https://api.open-meteo.com/v1/elevation?"+params,{signal,cache:"no-store"});
        if(!response.ok) throw new Error("Open-Meteo ist derzeit nicht verfügbar.");
        const data=await response.json();
        if(current!==generation || signal.aborted) return;
        const surface=window.FridayTerrainGrid.geometry(points,data.elevation);
        result.replaceChildren();
        const caption=document.createElement("p"); caption.textContent=metres+" × "+metres+" m · "+surface.min.toFixed(1)+"–"+surface.max.toFixed(1)+" m · 9 × 9 Messpunkte";
        const viewport=document.createElement("div"); result.append(caption,viewport);
        preview=window.FridayTerrainPreview.show(viewport,surface,metres);
      } catch(err) { if(!signal.aborted && current===generation) result.textContent=err.message || "Raster konnte nicht geladen werden."; }
      finally { if(current===generation && !signal.aborted) load.disabled=!consent.checked; }
    };
    controls.append(width,label,load); model.append(note,controls,attribution,result);
  }
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel("friday-geo-workshop");
  channel.onmessage = async e => {
    const data = e.data;
    if (data?.type !== "selection" || data.source !== "cesium-world-terrain" || !window.FridayCesium.valid(data.selection)) return;
    const profile = Array.isArray(data.profile) && data.profile.length === 2 && data.profile.every(window.FridayCesium.valid) ? data.profile : [];
    hide(); const current = generation;
    document.getElementById("werkstatt-open")?.click();
    panel.hidden = false; body.textContent = "Live-Gelände wird geladen …";
    modelControls(data.selection);
    try {
      const next = await window.FridayCesium.create(body, {selection:data.selection, profile});
      if (current !== generation) { next.destroy(); return; }
      instance = next;
      channel.postMessage({type:"received"});
    } catch (err) { if (current === generation) body.textContent = err.message; }
  };
})();
