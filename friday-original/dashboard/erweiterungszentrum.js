// FRIDAY Erweiterungszentrum: echte API-Oberfläche für Status, Arbeitspläne und Handelsrisiko.
(() => {
"use strict";
const F=window.Friday||{};
if(window.__fridayErweiterungszentrum)return;
window.__fridayErweiterungszentrum=true;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const api=async(url,body)=>{if(typeof F.api!=="function")throw new Error("Friday-API ist nicht verfügbar.");const r=await F.api(url,body===undefined?{}:{method:"POST",body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||("HTTP "+r.status));return d;};
const css=document.createElement("style");
css.textContent="#fer-overlay{position:fixed;inset:0;z-index:10050;background:#000c;backdrop-filter:blur(12px);display:none;align-items:center;justify-content:center;padding:14px}#fer-overlay.open{display:flex}#fer-panel{width:min(1040px,100%);max-height:90vh;overflow:auto;background:linear-gradient(145deg,#17191d,#090a0d 68%);border:1px solid #ff8a1e66;border-radius:18px;box-shadow:0 24px 90px #000b;color:#f4f4f5;padding:18px;font:14px/1.5 system-ui}#fer-panel *{box-sizing:border-box}.fer-head{display:flex;justify-content:space-between;align-items:center;gap:12px}.fer-head h2{margin:0;color:#ffad5c;font:700 17px ui-monospace,monospace}.fer-muted{color:#a1a1aa;font-size:12px}.fer-btn{border:1px solid #ff8a1e66;background:#ff8a1e16;color:#ffd2a3;border-radius:9px;padding:8px 12px;cursor:pointer}.fer-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}.fer-card{border:1px solid #ffffff1b;background:#ffffff07;border-radius:12px;padding:12px;min-width:0}.fer-card h3,.fer-section h3{margin:0 0 7px;color:#ffd2a3;font:650 13px ui-monospace,monospace}.fer-card ul{margin:7px 0;padding-left:18px;color:#ddd;font-size:12px}.fer-tag{font-size:10px;color:#ffbd7c;margin-left:7px}.fer-section{margin-top:16px;padding-top:14px;border-top:1px solid #ffffff1c}.fer-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:10px}.fer-field{display:flex;flex-direction:column;gap:4px;color:#aaa;font-size:11px}.fer-field input,.fer-field select,.fer-field textarea{width:100%;min-width:0;border:1px solid #ffffff25;background:#08090c;color:#fff;border-radius:8px;padding:9px;font:13px system-ui}.fer-field textarea{min-height:60px}.fer-wide{grid-column:1/-1}.fer-output{white-space:pre-wrap;background:#050608;border:1px solid #ff8a1e35;border-radius:9px;padding:10px;margin-top:10px;color:#eee;font-size:12px;max-height:220px;overflow:auto}@media(max-width:650px){.fer-grid,.fer-form{grid-template-columns:1fr}.fer-wide{grid-column:auto}#fer-panel{padding:13px}}";
document.head.appendChild(css);
const overlay=document.createElement("div");overlay.id="fer-overlay";
overlay.innerHTML=[
'<section id="fer-panel" role="dialog" aria-modal="true" aria-labelledby="fer-title">',
'<div class="fer-head"><div><h2 id="fer-title">FRIDAY · ERWEITERUNGSZENTRUM</h2><div class="fer-muted" id="fer-status">Lade Bereichsstatus …</div></div><button class="fer-btn" id="fer-close" type="button">Schließen ✕</button></div>',
'<div class="fer-grid" id="fer-bereiche"></div>',
'<div class="fer-section"><h3>ARBEITSPLAN GENERIEREN</h3><div class="fer-muted">Erstellt einen strukturierten Ablauf für einen vorhandenen FRIDAY-Bereich.</div>',
'<form id="fer-plan" class="fer-form"><label class="fer-field">Bereich<select name="bereich"><option value="ueberwachung">Überwachungsmodus</option><option value="werkstatt">3D-Werkstatt</option><option value="handel">Handel</option><option value="recherche">Informationsintelligenz</option><option value="system">Systemintelligenz</option></select></label>',
'<label class="fer-field fer-wide">Ziel<input name="ziel" required minlength="4" maxlength="1200" placeholder="Was soll FRIDAY bearbeiten?"></label>',
'<label class="fer-field fer-wide">Details<textarea name="details" maxlength="2400" placeholder="Maße, Zeitraum, Quellen, Anforderungen …"></textarea></label><div><button class="fer-btn" type="submit">Arbeitsplan erstellen</button></div></form><div class="fer-output" id="fer-plan-result" hidden></div></div>',
'<div class="fer-section"><h3>HANDELSRISIKO-RECHNER</h3><div class="fer-muted">Reine Berechnung – sendet keine Orders.</div>',
'<form id="fer-risk" class="fer-form"><label class="fer-field">Kapital<input name="kapital" type="number" min="0.01" step="any" required placeholder="10000"></label>',
'<label class="fer-field">Risiko %<input name="risikoProzent" type="number" min="0.01" max="5" step="any" required value="1"></label>',
'<label class="fer-field">Gebühr % je Seite<input name="gebuehrProzent" type="number" min="0" max="5" step="any" value="0"></label>',
'<label class="fer-field">Einstieg<input name="einstieg" type="number" min="0.000001" step="any" required></label><label class="fer-field">Stop<input name="stopp" type="number" min="0.000001" step="any" required></label><label class="fer-field">Kursziel<input name="ziel" type="number" min="0.000001" step="any" required></label>',
'<div><button class="fer-btn" type="submit">Risiko berechnen</button></div></form><div class="fer-output" id="fer-risk-result" hidden></div></div></section>'
].join("");
document.body.appendChild(overlay);
const close=()=>overlay.classList.remove("open");
document.getElementById("fer-close").addEventListener("click",close);
overlay.addEventListener("click",e=>{if(e.target===overlay)close();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
async function laden(){
const status=document.getElementById("fer-status"),host=document.getElementById("fer-bereiche");
try{const d=await api("/api/erweiterung/zentrum");status.textContent="Version "+(d.version||"unbekannt")+" · Mac-Agent "+(d.agentOnline?"online":"nicht verbunden")+" · Stand "+new Date(d.stand).toLocaleString("de-DE");
host.innerHTML=(d.bereiche||[]).map(b=>'<article class="fer-card"><h3>'+esc(b.titel)+'<span class="fer-tag">'+esc(b.status)+'</span></h3><div class="fer-muted">'+esc((b.module||[]).join(" · "))+'</div><ul>'+(b.funktionen||[]).map(x=>"<li>"+esc(x)+"</li>").join("")+'</ul><div class="fer-muted">'+(b.grenzen||[]).map(esc).join(" · ")+"</div></article>").join("");
}catch(e){status.textContent="Status nicht erreichbar: "+e.message;host.innerHTML="";}
}
document.getElementById("fer-plan").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget,out=document.getElementById("fer-plan-result");out.hidden=false;out.textContent="Arbeitsplan wird erstellt …";try{const d=await api("/api/erweiterung/plan",Object.fromEntries(new FormData(form)));out.textContent=d.schritte.map(s=>s.nummer+". "+s.titel+"\n"+s.beschreibung).join("\n\n")+"\n\nFreigabe erforderlich: "+(d.freigabeNoetig?"Ja":"Nein");}catch(err){out.textContent="Fehler: "+err.message;}});
document.getElementById("fer-risk").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget,out=document.getElementById("fer-risk-result"),values=Object.fromEntries(new FormData(form));for(const k of Object.keys(values))values[k]=Number(values[k]);out.hidden=false;out.textContent="Berechnung läuft …";try{const d=await api("/api/erweiterung/handelsrisiko",values);out.textContent=["Richtung: "+d.richtung.toUpperCase(),"Positionsgröße: "+d.menge.toLocaleString("de-DE",{maximumFractionDigits:6}),"Positionswert: "+d.positionswert.toLocaleString("de-DE",{maximumFractionDigits:2}),"Stop-Verlust inkl. Gebühren: "+d.stopVerlustGesamt.toLocaleString("de-DE",{maximumFractionDigits:2}),"Netto-Zielgewinn: "+d.zielGewinnNetto.toLocaleString("de-DE",{maximumFractionDigits:2}),"Chance/Risiko: "+d.chanceRisiko.toFixed(2)+" : 1",d.hinweis].join("\n");}catch(err){out.textContent="Fehler: "+err.message;}});
document.getElementById("erweiterung-open")?.addEventListener("click",()=>{overlay.classList.add("open");laden();});
})();