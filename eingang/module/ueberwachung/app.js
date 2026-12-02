(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const map = L.map("map", { zoomControl: false, preferCanvas: true }).setView([52.52, 13.405], 11);
  const layers = {
    satellite: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Tiles © Esri — Sources: Esri, Maxar, Earthstar Geographics, and the GIS User Community" }),
    streets: L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }),
    terrain: L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", { maxZoom: 17, attribution: "© OpenTopoMap (CC-BY-SA) · © OpenStreetMap contributors" })
  };
  layers.satellite.addTo(map);
  let selected = {lat:52.52,lng:13.405};
  let markers = [];
  let quakeLayer = null;
  let quakeEnabled = false;
  let pendingMarker = false;

  function coords(lat,lng){return lat.toFixed(5)+"° "+(lat>=0?"N":"S")+"  /  "+lng.toFixed(5)+"° "+(lng>=0?"E":"W");}
  function selectPoint(lat,lng,label){
    selected={lat,lng};
    $("coord").textContent=coords(lat,lng);
    $("place-name").textContent=label||"Kartenposition ausgewählt";
    $("coords-footer").textContent=lat.toFixed(4)+" / "+lng.toFixed(4);
  }
  function addMarker(lat,lng,label="Eigene Markierung"){
    const marker=L.marker([lat,lng]).addTo(map).bindPopup("<b>"+escapeHtml(label)+"</b><br>"+coords(lat,lng));
    markers.push({marker,lat,lng,label});
    selectPoint(lat,lng,label);
    renderMarkers();
  }
  function renderMarkers(){
    $("marker-count").textContent=markers.length;
    $("marker-list").innerHTML=markers.length?markers.map((m,i)=>'<div class="marker-item"><span><b>'+escapeHtml(m.label)+'</b><br><small>'+m.lat.toFixed(4)+', '+m.lng.toFixed(4)+'</small></span><button data-remove="'+i+'" aria-label="Markierung entfernen">ENTFERNEN</button></div>').join(""):'<div class="empty">Noch keine Markierungen. Klicke auf die Karte oder auf „Markierung“.</div>';
    $("marker-list").querySelectorAll("[data-remove]").forEach(btn=>btn.addEventListener("click",()=>{const item=markers.splice(Number(btn.dataset.remove),1)[0];map.removeLayer(item.marker);renderMarkers();}));
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

  map.on("click",e=>{selectPoint(e.latlng.lat,e.latlng.lng);if(pendingMarker){addMarker(e.latlng.lat,e.latlng.lng);pendingMarker=false;$("add-marker").textContent="＋ MARKIERUNG";} });
  document.querySelectorAll('input[name="basemap"]').forEach(input=>input.addEventListener("change",()=>{Object.values(layers).forEach(l=>map.removeLayer(l));layers[input.value].addTo(map);$("map-status").textContent="EBENENANSICHT: "+input.value.toUpperCase();}));
  $("zoom-in").onclick=()=>map.zoomIn();$("zoom-out").onclick=()=>map.zoomOut();$("reset-view").onclick=()=>map.setView([52.52,13.405],11);
  $("add-marker").onclick=()=>{pendingMarker=!pendingMarker;$("add-marker").textContent=pendingMarker?"KARTE ANKLICKEN":"＋ MARKIERUNG";$("map-status").textContent=pendingMarker?"POSITION FÜR MARKER WÄHLEN":"KARTENANSICHT";};
  $("clear-markers").onclick=()=>{markers.forEach(m=>map.removeLayer(m.marker));markers=[];renderMarkers();};

  $("search-form").addEventListener("submit",async e=>{
    e.preventDefault();const q=$("place-search").value.trim();if(!q)return;
    $("map-status").textContent="SUCHE LÄUFT …";
    try{
      const url="https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q="+encodeURIComponent(q);
      const res=await fetch(url,{headers:{Accept:"application/json"}});if(!res.ok)throw new Error("Suchdienst antwortet nicht");
      const data=await res.json();if(!data.length)throw new Error("Kein Ort gefunden");
      const p=data[0],lat=Number(p.lat),lng=Number(p.lon);map.setView([lat,lng],Math.max(map.getZoom(),14));selectPoint(lat,lng,p.display_name);L.circleMarker([lat,lng],{radius:7,color:"#53b9e8",fillColor:"#53b9e8",fillOpacity:.9}).addTo(map).bindPopup(escapeHtml(p.display_name)).openPopup();
      $("map-status").textContent="ORT GEFUNDEN";
    }catch(err){$("map-status").textContent=err.message.toUpperCase();}
  });
  $("locate").onclick=()=>{if(!navigator.geolocation){$("map-status").textContent="STANDORT NICHT VERFÜGBAR";return;}navigator.geolocation.getCurrentPosition(pos=>{const {latitude,longitude}=pos.coords;map.setView([latitude,longitude],15);selectPoint(latitude,longitude,"Eigener Gerätestandort");},()=>{$("map-status").textContent="STANDORT NICHT FREIGEGEBEN";},{enableHighAccuracy:false,timeout:10000});};

  async function toggleQuakes(){
    if(quakeEnabled){if(quakeLayer)map.removeLayer(quakeLayer);quakeLayer=null;quakeEnabled=false;$("quake-switch").textContent="AUS";$("quake-switch").classList.remove("on");$("quake-note").textContent="Overlay deaktiviert.";return;}
    $("quake-note").textContent="USGS-Ereignisdaten werden geladen …";
    try{
      const response=await fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson");if(!response.ok)throw new Error("USGS derzeit nicht erreichbar");
      const geo=await response.json();
      quakeLayer=L.geoJSON(geo,{pointToLayer:(feature,latlng)=>L.circleMarker(latlng,{radius:Math.max(4,Math.min(11,feature.properties.mag*2)),color:"#ff8a32",fillColor:"#ff8a32",fillOpacity:.65,weight:1}),onEachFeature:(feature,layer)=>{const p=feature.properties;layer.bindPopup("<b>"+escapeHtml(p.place||"Erdbeben")+"</b><br">+"Magnitude: "+p.mag+"<br>"+new Date(p.time).toLocaleString("de-DE"));}}).addTo(map);
      quakeEnabled=true;$("quake-switch").textContent="AN";$("quake-switch").classList.add("on");$("quake-note").textContent=geo.features.length+" öffentliche Ereignisse · USGS · letzte 7 Tage.";
    }catch(err){$("quake-note").textContent=err.message;}
  }
  $("earthquakes").onclick=toggleQuakes;
  function clock(){ $("clock").textContent=new Date().toISOString().slice(11,19)+" UTC"; }
  clock();setInterval(clock,1000);renderMarkers();
  $("map-status").textContent="SATELLITENKARTENEBENE AKTIV";
})();