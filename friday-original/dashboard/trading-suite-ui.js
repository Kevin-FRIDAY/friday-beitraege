// UI für Paper-Depot, Strategie-Labor, Risikomanager und Markt-Wache.
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const api = window.Friday?.api;
  if (!api || !$("mx-paper-submit")) return;
  let status = null, busy = false;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const num = (v, d=2) => Number(v||0).toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d});
  async function request(path, options={}) {
    const r=await api(path,options), data=await r.json().catch(()=>({}));
    if(!r.ok || data.ok===false) throw new Error([data.error,...(data.reasons||[])].filter(Boolean).join(" "));
    return data;
  }
  async function post(path, body) {
    return request(path,{method:"POST",body:JSON.stringify(body||{})});
  }
  function message(id,text,error=false) {
    const el=$(id); if(!el)return; el.textContent=text; el.classList.toggle("error",error);
  }
  function render(data) {
    status=data;
    const p=data.portfolio||{}, positions=p.positions||[], trades=p.trades||[];
    $("mx-paper-kpis").innerHTML=[
      ["PAPER-EIGENKAPITAL",num(p.equity)+" "+data.currency],
      ["FREIES GUTHABEN",num(p.cash)+" "+data.currency],
      ["REALISIERT",num(p.realizedPnl)+" "+data.currency],
      ["OFFENE POSITIONEN",String(positions.length)]
    ].map(([label,value])=>`<div class="mx-kpi"><small>${label}</small><b>${esc(value)}</b></div>`).join("");
    $("mx-paper-positions").innerHTML=positions.length?positions.map(x=>`<div class="mx-suite-row"><b>${esc(x.symbol)}</b><span>${num(x.quantity,6)} Stk.</span><span>Einstand ${num(x.averagePrice,4)}</span><strong>${num(x.pnl)} ${esc(data.currency)}</strong></div>`).join(""):"Noch keine Positionen.";
    $("mx-paper-trades").innerHTML=trades.length?trades.slice(-12).reverse().map(x=>`<div class="mx-suite-row"><b>${esc(x.side==="buy"?"KAUF":"VERKAUF")} · ${esc(x.symbol)}</b><span>${num(x.quantity,6)} × ${num(x.price,4)}</span><small>${esc(new Date(x.at).toLocaleString("de-DE"))}</small></div>`).join(""):"Noch keine Trades.";
    $("mx-rule-list").innerHTML=(data.rules||[]).length?data.rules.map(x=>`<div class="mx-suite-row"><b>${esc(x.symbol)}</b><span>${esc(x.operator)} ${num(x.value,4)}</span><button type="button" data-rule-delete="${esc(x.id)}">Entfernen</button></div>`).join(""):"Keine Regeln angelegt.";
    $("mx-rule-alerts").innerHTML=(data.alerts||[]).length?data.alerts.slice(0,8).map(x=>`<div class="mx-suite-row"><b>${esc(x.symbol)}</b><span>${num(x.price,4)}</span><small>${esc(new Date(x.at).toLocaleString("de-DE"))}</small></div>`).join(""):"Noch keine ausgelösten Alarme.";
  }
  async function refresh() {
    try { render(await request("/api/trading-suite/status")); }
    catch(e) { message("mx-paper-message",e.message,true); }
  }
  async function action(button, fn) {
    if(busy)return; busy=true; if(button)button.disabled=true;
    try { await fn(); await refresh(); }
    catch(e) { message("mx-paper-message",e.message,true); message("mx-rule-message",e.message,true); }
    finally {busy=false;if(button)button.disabled=false;}
  }
  $("mx-paper-submit").addEventListener("click",e=>action(e.currentTarget,async()=>{
    const result=await post("/api/trading-suite/paper/trade",{
      symbol:$("mx-paper-symbol").value,side:$("mx-paper-side").value,
      quantity:Number($("mx-paper-qty").value),price:Number($("mx-paper-price").value),fee:Number($("mx-paper-fee").value||0)
    });
    message("mx-paper-message",`Paper-Trade gebucht. Virtuelles Eigenkapital: ${num(result.portfolio.equity)} ${status?.currency||"EUR"}.`);
  }));
  $("mx-suite-refresh").addEventListener("click",()=>action(null,refresh));
  $("mx-bt-run").addEventListener("click",e=>action(e.currentTarget,async()=>{
    const closes=$("mx-bt-closes").value.split(/[;,\s]+/).filter(Boolean).map(Number);
    const result=await post("/api/trading-suite/backtest",{closes,fast:Number($("mx-bt-fast").value),slow:Number($("mx-bt-slow").value),feePct:Number($("mx-bt-fee").value)});
    $("mx-bt-result").innerHTML=`<b>Ergebnis: ${num(result.returnPct)} %</b><div>Endwert: ${num(result.finalValue)} · Trades: ${result.trades} · Max. Drawdown: ${num(result.maxDrawdownPct)} %</div><small>${esc(result.disclaimer)}</small>`;
  }));
  $("mx-risk-check").addEventListener("click",e=>action(e.currentTarget,async()=>{
    try {
      const result=await post("/api/trading-suite/risk/check",{proposedValue:Number($("mx-risk-value").value),dailyLoss:Number($("mx-risk-loss").value)});
      $("mx-risk-result").textContent="Freigabe innerhalb der virtuellen Limits. Max. Positionswert: "+num(result.limits.maxPositionValue)+" · Max. Exposure: "+num(result.limits.maxExposure);
      $("mx-risk-result").classList.remove("error");
    } catch(error) { $("mx-risk-result").textContent=error.message; $("mx-risk-result").classList.add("error"); }
  }));
  $("mx-rule-add").addEventListener("click",e=>action(e.currentTarget,async()=>{
    await post("/api/trading-suite/rules",{symbol:$("mx-rule-symbol").value,operator:$("mx-rule-op").value,value:Number($("mx-rule-value").value)});
    message("mx-rule-message","Markt-Wache-Regel gespeichert.");
  }));
  $("mx-rule-list").addEventListener("click",e=>{
    const b=e.target.closest("[data-rule-delete]");if(!b)return;
    action(b,async()=>{const r=await api("/api/trading-suite/rules/"+encodeURIComponent(b.dataset.ruleDelete),{method:"DELETE"});if(!r.ok)throw Error("Regel konnte nicht entfernt werden.");message("mx-rule-message","Regel entfernt.");});
  });
  $("mx-rule-check").addEventListener("click",e=>action(e.currentTarget,async()=>{
    const result=await post("/api/trading-suite/rules/check",{symbol:$("mx-rule-check-symbol").value,price:Number($("mx-rule-check-price").value),changePct:Number($("mx-rule-check-change").value),stale:false});
    message("mx-rule-message",result.fired.length?`Alarm ausgelöst: ${result.fired.length} Regel(n) passen.`:"Keine Regel ausgelöst.");
  }));
  let ollamaLoaded=false;
  async function loadOllamaModels() {
    try {
      const data=await request("/api/trading-suite/ki/models");
      const models=data.models||[];
      $("mx-ollama-status").textContent=models.length ? "Ollama erreichbar · "+models.length+" Modell(e) gefunden." : "Ollama erreichbar, aber keine Modelle installiert."; 
      $("mx-ollama-models").innerHTML=models.map((model,i)=>'<label class="mx-suite-model"><input type="checkbox" data-ollama-model value="'+esc(model)+'" '+(i===0?"checked":"")+'><span>'+esc(model)+'</span></label>').join("")||"Bitte ein Modell in Ollama installieren."; 
      ollamaLoaded=true;
    } catch(error) {
      $("mx-ollama-status").textContent=error.message+" (Serverkonfiguration FRIDAY_OLLAMA_URL prüfen.)";
      $("mx-ollama-status").classList.add("error");
      $("mx-ollama-models").textContent="Keine Modellliste verfügbar.";
    }
  }
  $("mx-ai-run").addEventListener("click",e=>action(e.currentTarget,async()=>{
    try {
      const models=[...document.querySelectorAll("[data-ollama-model]:checked")].map(x=>x.value);
      const closes=$("mx-ai-closes").value.split(/[;,\s]+/).filter(Boolean).map(Number);
      const result=await post("/api/trading-suite/ki/analyze",{asset:$("mx-ai-asset").value,models,marketData:closes.map((close,index)=>({index,close}))});
      $("mx-ai-result").classList.remove("error");
      $("mx-ai-result").innerHTML='<b>Konsens: '+esc(result.consensus)+' · Übereinstimmung '+num(result.agreement*100)+' %</b>'+
        (result.results||[]).map(x=>'<div class="mx-suite-ai-result"><b>'+esc(x.provider)+' · '+esc(x.ok?x.stance:"Fehler")+'</b><p>'+esc(x.ok?x.summary:x.error)+'</p><small>'+(x.ok?"Konfidenz "+num(x.confidence*100)+" %":"")+'</small></div>').join("")+
        '<small>'+esc(result.note||"")+"</small>";
    } catch(error) { $("mx-ai-result").textContent=error.message; $("mx-ai-result").classList.add("error"); }
  }));
  document.querySelectorAll("[data-markt-tab]").forEach(b=>b.addEventListener("click",()=>{
    if(["paper","strategie","risiko","wache","ki"].includes(b.dataset.marktTab)) refresh();
    if(b.dataset.marktTab==="ki" && !ollamaLoaded) loadOllamaModels();
  }));
  $("markt-open")?.addEventListener("click",refresh);
})();