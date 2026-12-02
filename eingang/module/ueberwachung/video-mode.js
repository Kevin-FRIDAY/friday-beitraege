(() => {
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const state={topic:"all",articles:[],selected:null};
const topics={all:{label:"WELTWEIT",query:"(earthquake OR wildfire OR flood OR storm OR explosion OR protest OR election OR summit)"},disaster:{label:"EREIGNISSE",query:"(earthquake OR wildfire OR flood OR storm OR volcano OR landslide)"},politics:{label:"POLITIK",query:"(election OR parliament OR government OR summit OR diplomacy OR sanctions)"},technology:{label:"TECHNOLOGIE",query:"(technology OR cybersecurity OR artificial intelligence OR space launch)"}};
function addShell(){
 const ws=$("workspace"),map=ws?.querySelector(".map-wrap"),ins=ws?.querySelector(".inspector");if(!ws||!map||!ins)return false;
 ws.classList.add("video-workspace");
 const left=document.createElement("section");left.className="video-panel video-left-panel";
 left.innerHTML='<div class="video-panel-head"><strong>MEDIENLAGE / QUELLEN</strong><small class="video-live" id="video-feed-state">VERBINDE</small></div><div class="video-media" id="video-media"><figure class="video-media-hero"><div class="no-image">ÖFFENTLICHE NACHRICHTEN- UND MEDIENQUELLEN<br>WARTEN AUF DATEN</div></figure><div class="video-media-meta" id="video-media-meta">Wähle eine Meldung aus der rechten Ereignisliste.</div><div class="video-feed-list" id="video-feed-list"></div></div>';
 const center=document.createElement("div");center.className="video-map-column";const cap=document.createElement("div");cap.className="video-map-caption";cap.innerHTML='<span>GEODATEN / AUSGEWÄHLTER KARTENAUSSCHNITT</span><span id="video-coords">52.5200 / 13.4050</span>';
 map.parentNode.insertBefore(center,map);center.append(map,cap);
 const right=document.createElement("section");right.className="video-panel video-right-panel";
 right.innerHTML='<div class="video-panel-head"><strong>EREIGNISANALYSE / LAGEBILD</strong><small id="video-updated">--:-- UTC</small></div><div class="video-filter" id="video-filter">'+Object.entries(topics).map(([k,v])=>'<button type="button" data-topic="'+k+'" class="'+(k==="all"?"active":"")+'">'+v.label+'</button>').join("")+'</div><div class="video-right-content"><div class="video-stats"><div class="video-stat"><span>MELDUNGEN GELADEN</span><b id="video-count">--</b></div><div class="video-stat"><span>QUELLEN</span><b id="video-sources">--</b></div><div class="video-stat"><span>LETZTES UPDATE</span><b id="video-time">--:--</b></div><div class="video-stat"><span>KARTENPOSITION</span><b id="video-lat" style="font-size:12px">52.5200</b></div></div><div class="video-detail"><h3 id="video-selected-title">LAGEZENTRUM · WELTWEIT</h3><p id="video-selected-text">Öffentliche Nachrichten werden geladen. Wähle eine Meldung, um Quelle und Medienvorschau zu öffnen.</p></div><div class="video-event-list" id="video-events"><div class="video-event"><b>Warte auf öffentliche Meldungen …</b><small>GDELT · Nachrichtenindex</small></div></div><div class="video-orb-card"><div class="video-orb" aria-hidden="true"></div><div class="video-orb-copy"><b>FRIDAY CORE</b><small>ANIMIERTE STATUSANZEIGE<br>Keine aktive KI-Verbindung wird hier vorgetäuscht.</small></div></div></div>';
 ws.append(left,right);
 const ticker=document.createElement("div");ticker.className="video-ticker";ticker.innerHTML='<strong>FRIDAY / EREIGNIS-TICKER</strong><span id="video-ticker-text">Öffentliche Meldungen werden geladen …</span>';ws.parentNode.insertBefore(ticker,ws.nextSibling);
 $("video-filter").addEventListener("click",e=>{const b=e.target.closest("button[data-topic]");if(!b)return;state.topic=b.dataset.topic;$("video-filter").querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));loadNews();});
 window.addEventListener("friday:geo-selection",e=>{const d=e.detail||{};if(Number.isFinite(d.lat)&&Number.isFinite(d.lng)){$("video-coords").textContent=d.lat.toFixed(4)+" / "+d.lng.toFixed(4);$("video-lat").textContent=d.lat.toFixed(4);}});
 return true;
}
function dateOf(a){const s=a.seendate||"";return s.length===14?s.slice(6,8)+"."+s.slice(4,6)+"."+s.slice(0,4)+" "+s.slice(8,10)+":"+s.slice(10,12)+" UTC":"Zeit nicht angegeben";}
function renderNews(){
 const list=state.articles;$("video-count").textContent=String(list.length);$("video-sources").textContent=String(new Set(list.map(a=>a.domain).filter(Boolean)).size);$("video-time").textContent=new Date().toISOString().slice(11,16);$("video-updated").textContent=new Date().toISOString().slice(11,16)+" UTC";
 $("video-events").innerHTML=list.slice(0,12).map(a=>'<article class="video-event"><a href="'+esc(a.url||"#")+'" target="_blank" rel="noopener noreferrer"><b>'+esc(a.title||"Meldung ohne Titel")+'</b></a><small>'+esc(a.domain||"Quelle unbekannt")+' · '+esc(dateOf(a))+'</small></article>').join("")||'<div class="video-error">Keine Meldungen für diesen Filter gefunden.</div>';
 $("video-feed-list").innerHTML=list.slice(0,8).map((a,i)=>'<button class="video-feed-item" type="button" data-article="'+i+'" aria-current="'+(state.selected===i)+'">'+(a.socialimage?'<img src="'+esc(a.socialimage)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'<span class="video-feed-placeholder">NEWS</span>')+'<span><b>'+esc(a.title||"Meldung ohne Titel")+'</b><small>'+esc(a.domain||a.sourcecountry||"Quelle unbekannt")+' · '+esc(dateOf(a))+'</small></span></button>').join("");
 $("video-feed-list").querySelectorAll("[data-article]").forEach(b=>b.addEventListener("click",()=>selectArticle(Number(b.dataset.article))));
 $("video-ticker-text").textContent=list.slice(0,5).map(a=>a.title).filter(Boolean).join("   •   ")||"Keine Meldungen verfügbar.";
 $("video-feed-state").textContent=list.length?"QUELLEN AKTUALISIERT":"KEINE DATEN";if(list.length&&state.selected===null)selectArticle(0);
}
function selectArticle(i){
 const a=state.articles[i];if(!a)return;state.selected=i;const host=$("video-media");host.querySelector(".video-media-hero")?.remove();const fig=document.createElement("figure");fig.className="video-media-hero";
 fig.innerHTML=a.socialimage?'<img src="'+esc(a.socialimage)+'" alt="Vorschaubild zur ausgewählten Meldung" referrerpolicy="no-referrer"><figcaption>'+esc(a.title||"Meldung")+'</figcaption>':'<div class="no-image">KEIN VORSCHAUBILD VON DER QUELLE GELIEFERT</div><figcaption>'+esc(a.title||"Meldung")+'</figcaption>';host.prepend(fig);
 $("video-media-meta").innerHTML='QUELLE: '+esc(a.domain||"unbekannt")+'<br>INDEXZEIT: '+esc(dateOf(a))+'<br><a href="'+esc(a.url||"#")+'" target="_blank" rel="noopener noreferrer">ORIGINALMELDUNG ÖFFNEN ↗</a>';
 $("video-selected-title").textContent=(a.title||"Meldung").slice(0,120);$("video-selected-text").textContent="Quelle "+(a.domain||"unbekannt")+". Zeitangabe aus dem GDELT-Index. Die externe Meldung wurde von FRIDAY nicht unabhängig verifiziert. Die Kartenauswahl bleibt separat, solange keine belastbaren Ortskoordinaten vorliegen.";
 $("video-feed-list").querySelectorAll("[data-article]").forEach(b=>b.setAttribute("aria-current",String(Number(b.dataset.article)===i)));
}
async function loadNews(){
 $("video-feed-state").textContent="LÄDT …";
 try{const u=new URL("https://api.gdeltproject.org/api/v2/doc/doc");u.searchParams.set("query",topics[state.topic].query);u.searchParams.set("mode","ArtList");u.searchParams.set("format","json");u.searchParams.set("maxrecords","30");u.searchParams.set("sort","HybridRel");u.searchParams.set("timespan","24h");
 const r=await fetch(u.toString(),{headers:{Accept:"application/json"}});if(!r.ok)throw new Error("HTTP "+r.status);const data=await r.json();state.articles=Array.isArray(data.articles)?data.articles:[];state.selected=null;renderNews();
 }catch(err){$("video-feed-state").textContent="QUELLE NICHT ERREICHBAR";$("video-events").innerHTML='<div class="video-error">GDELT konnte nicht geladen werden ('+esc(err.message)+'). Prüfe Internetverbindung und Verfügbarkeit. Es werden keine Beispieldaten als Live-Meldungen angezeigt.</div>';$("video-feed-list").innerHTML="";$("video-count").textContent="0";$("video-sources").textContent="0";$("video-selected-title").textContent="DATENQUELLE NICHT VERFÜGBAR";$("video-selected-text").textContent="Die Nachrichtenansicht bleibt leer, bis die öffentliche Quelle wieder erreichbar ist.";$("video-ticker-text").textContent="Keine Live-Meldungen verfügbar.";}
}
function start(){if(!addShell())return;loadNews();setInterval(loadNews,300000);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();