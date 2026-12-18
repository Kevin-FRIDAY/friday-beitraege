(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.FridayAgentRuntime=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){"use strict";
const REQUIRED=[1,2,3,4,5,6,7,8,9,10];
const adapters=new Map();
const clone=value=>JSON.parse(JSON.stringify(value));
function register(agentId,adapter){if(!REQUIRED.includes(agentId))throw new Error("Unbekannte Fachrolle: "+agentId);if(typeof adapter!=="function")throw new TypeError("Adapter muss eine Funktion sein");adapters.set(agentId,adapter);return()=>adapters.delete(agentId);}
function unregister(agentId){return adapters.delete(agentId);}
function list(){return REQUIRED.map(id=>({agentId:id,connected:adapters.has(id)}));}
function validateResult(id,result){
 if(!result||typeof result!=="object"||Array.isArray(result))throw new Error("Adapterantwort muss ein Objekt sein");
 if(typeof result.summary!=="string"||!Array.isArray(result.findings)||!Array.isArray(result.artifacts))throw new Error("Antwort benötigt summary, findings[] und artifacts[]");
 if(!["completed","partial","blocked","review_required"].includes(result.status))throw new Error("Ungültiger Ergebnisstatus");
 if(result.findings.some(x=>!x||typeof x!=="object"||typeof x.title!=="string"||typeof x.status!=="string"))throw new Error("Jeder Befund benötigt title und status");
 if(result.artifacts.some(x=>!x||typeof x!=="object"||typeof x.name!=="string"||typeof x.kind!=="string"))throw new Error("Jedes Artefakt benötigt name und kind");
 if(id===9){if(!result.gate||result.gate.status!=="review_required")throw new Error("Sicherheitsrolle darf keine automatische Freigabe erteilen; gate muss review_required bleiben");}
 return clone(result);
}
async function run(plan,project,options){
 options=options||{};if(!Array.isArray(plan)||plan.length!==10)throw new Error("Es werden genau zehn Fachpakete erwartet");
 const byId=new Map(plan.map(p=>[p.agentId,p]));if(REQUIRED.some(id=>!byId.has(id)))throw new Error("Fachpakete 1 bis 10 müssen vollständig sein");
 const missing=REQUIRED.filter(id=>!adapters.has(id));if(missing.length)return{status:"blocked_missing_adapters",missingAdapters:missing,results:[],message:"Keine Fachagenten ausgeführt. Es fehlen verbundene Modell-/Tool-Adapter."};
 const timeoutMs=Math.min(300000,Math.max(1000,Number(options.timeoutMs)||120000));
 const states=new Map(REQUIRED.map(id=>[id,{agentId:id,status:"queued"}]));
 const results=[],running=new Map();
 const emit=event=>{if(typeof options.onEvent==="function")try{options.onEvent(clone(event));}catch(_){}};
 const dependencies=p=>Array.isArray(p.dependencies)?p.dependencies:[];
 async function executeOne(id){
  const p=byId.get(id);states.set(id,{agentId:id,status:"running"});emit({agentId:id,status:"running"});
  let timer;try{
   const response=await Promise.race([Promise.resolve().then(()=>adapters.get(id)({agentId:id,role:p.role,tasks:p.tasks,project:clone(project||{}),expectedArtifacts:p.expectedArtifacts||[],acceptanceCriteria:p.acceptanceCriteria||[],riskLevel:p.riskLevel||"unknown",dependencies:dependencies(p).map(dep=>results.find(r=>r.agentId===dep)).filter(Boolean)})),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error("Adapter-Timeout nach "+timeoutMs+" ms")),timeoutMs);})]);
   const data=validateResult(id,response);const item={agentId:id,role:p.role,status:data.status,result:data,executedAt:new Date().toISOString()};results.push(item);states.set(id,{agentId:id,status:data.status});emit({agentId:id,status:data.status});return item;
  }catch(error){const item={agentId:id,role:p.role,status:"failed",error:String(error&&error.message||error)};results.push(item);states.set(id,{agentId:id,status:"failed",error:item.error});emit({agentId:id,status:"failed",error:item.error});return item;}finally{if(timer)clearTimeout(timer);}
 }
 const pending=new Set(REQUIRED);let safetyHold=false;
 while(pending.size){
  const ready=[...pending].filter(id=>dependencies(byId.get(id)).every(dep=>{const s=states.get(dep);return s&&["completed","partial","blocked","review_required"].includes(s.status);}));
  if(!ready.length){for(const id of pending){const item={agentId:id,role:byId.get(id).role,status:"blocked",error:"Abhängigkeit fehlgeschlagen oder zyklisch"};results.push(item);states.set(id,{agentId:id,status:"blocked"});}break;}
  const batch=ready.slice(0,Math.max(1,Math.min(10,Number(options.concurrency)||4)));
  await Promise.all(batch.map(async id=>{pending.delete(id);const item=await executeOne(id);if(item.status==="failed"||item.status==="blocked")safetyHold=true;}));
 }
 const safety=results.find(r=>r.agentId===9);
 if(!safety||!safety.result||!safety.result.gate||safety.result.result?.gate?.status==="approved")safetyHold=true;
 const failed=results.some(r=>r.status==="failed"||r.status==="blocked");
 return{status:failed?"completed_with_failures":safetyHold?"completed_review_required":"completed_review_required",safetyGate:safety&&safety.result?safety.result.gate:{status:"review_required",reason:"Keine gültige unabhängige Sicherheitsbewertung vorhanden"},results:results.sort((a,b)=>a.agentId-b.agentId),releaseAuthorized:false,message:"Agentenlauf beendet. Eine Bau-/Fertigungsfreigabe wird durch diesen Ablauf niemals automatisch erteilt."};
}
return{register,unregister,list,run,validateResult};
});