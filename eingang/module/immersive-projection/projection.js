(() => {
"use strict";
const $ = (selector) => document.querySelector(selector);
const scenes = {
globe:{name:"Welt & Globus",title:"EARTH · GLOBAL VIEW",sub:"Interaktive Weltansicht bereit",response:"Die globale 3D-Ansicht ist in der Vorschau geöffnet."},
city:{name:"3D-Stadtansicht",title:"CITY · 3D ENVIRONMENT",sub:"Stadtmodell und Gebäudestruktur",response:"Die 3D-Stadtansicht ist geöffnet. Ein konkreter Ort kann über den Befehl angegeben werden."},
workshop:{name:"3D-Werkstatt",title:"WORKSHOP · MODEL VIEW",sub:"Technische Modelle und Bauteile",response:"Die Werkstatt-Vorschau ist geöffnet. Modellimport wird später angebunden."},
market:{name:"Markt-Projektion",title:"MARKET · LIVE DASHBOARD",sub:"Marktdaten-Schnittstelle noch nicht verbunden",response:"Die Markt-Projektion ist vorbereitet; Live-Daten sind noch nicht angebunden."},
situation:{name:"Lagezentrum",title:"SITUATION · GLOBAL OVERVIEW",sub:"Ereignis- und Kartenebenen vorbereitet",response:"Die Lagezentrum-Projektion ist vorbereitet; Datenquellen sind noch nicht angebunden."}
};
const sceneButtons=[...document.querySelectorAll("[data-scene]")];
const surfaceToggles=[...document.querySelectorAll(".surface-toggle")];
const screen=$("#projectionScreen"),response=$("#response");
function setScene(key){
const scene=scenes[key];if(!scene)return;
sceneButtons.forEach(button=>button.classList.toggle("active",button.dataset.scene===key));
$("#sceneName").textContent=scene.name;$("#previewTitle").textContent=scene.name;
$("#screenHeadline").textContent=scene.title;$("#screenSubline").textContent=scene.sub;response.textContent=scene.response;
$("#screenOrb").style.display=key==="globe"||key==="situation"?"block":"none";screen.dataset.scene=key;
if(key==="city")screen.style.background="linear-gradient(135deg,#101a21,#19212a 48%,#080b10)";
else if(key==="workshop")screen.style.background="radial-gradient(ellipse at 50% 45%,#392216,#121417 65%,#08090b)";
else if(key==="market")screen.style.background="radial-gradient(ellipse at 50% 45%,#10251f,#0c1314 60%,#08090b)";
else screen.style.background="";
}
sceneButtons.forEach(button=>button.addEventListener("click",()=>setScene(button.dataset.scene)));
function updateSurfaces(){const active=surfaceToggles.filter(toggle=>toggle.checked).length;$("#surfaceCount").textContent=active+(active===1?" Projektionsfläche ausgewählt":" Projektionsflächen ausgewählt");}
surfaceToggles.forEach(toggle=>toggle.addEventListener("change",updateSurfaces));
$("#brightness").addEventListener("input",event=>{const value=Number(event.target.value);$("#brightnessValue").textContent=value+"%";screen.style.filter="brightness("+(value/80)+")";});
$("#scale").addEventListener("input",event=>{const value=Number(event.target.value);$("#scaleValue").textContent=value+"%";$("#screenOrb").style.transform="scale("+(value/100)+")";});
$("#powerButton").addEventListener("click",event=>{const button=event.currentTarget,active=button.getAttribute("aria-pressed")!=="true";button.setAttribute("aria-pressed",String(active));button.textContent=active?"SYSTEM PAUSIEREN":"SYSTEM STARTEN";response.textContent=active?"Projektionssimulation gestartet. Es wurde keine echte Hardware eingeschaltet.":"Projektionssimulation pausiert.";screen.style.opacity=active?"1":".35";});
$("#calibrateButton").addEventListener("click",()=>{$("#calibrationNote").textContent="Demo: Flächen ausgewählt. Für echte Kalibrierung werden Projektorverbindung und Raumgeometrie benötigt.";response.textContent="Kalibrierungsablauf simuliert – keine Hardware wurde verändert.";});
function runCommand(command){const text=command.trim();if(!text)return;const lower=text.toLocaleLowerCase("de");
if(lower.includes("markt"))setScene("market");else if(lower.includes("werkstatt")||lower.includes("maschine")||lower.includes("fahrzeug"))setScene("workshop");else if(lower.includes("lagezentrum")||lower.includes("ereignis")||lower.includes("nachrichten"))setScene("situation");else if(lower.includes("berlin")||lower.includes("stadt")||lower.includes("flughafen")||lower.includes("ber "))setScene("city");else if(lower.includes("erde")||lower.includes("globus")||lower.includes("welt"))setScene("globe");else response.textContent="Befehl erkannt: „"+text+"“. Für diese Aktion ist noch keine Friday-Schnittstelle verbunden.";
if(lower.includes("berlin"))$("#screenSubline").textContent="Berlin · Ortsansicht als nächste Ausbaustufe";if(lower.includes("flughafen")||lower.includes("ber "))$("#screenSubline").textContent="Flughafenansicht · Detaildaten noch nicht verbunden";$("#commandInput").value="";
}
$("#commandForm").addEventListener("submit",event=>{event.preventDefault();runCommand($("#commandInput").value);});
document.querySelectorAll("[data-command]").forEach(button=>button.addEventListener("click",()=>runCommand(button.dataset.command)));
updateSurfaces();
})();