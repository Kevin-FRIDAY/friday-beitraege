'use strict';
const { spawn } = require('node:child_process');
const path = require('node:path');
const PROTOCOL = 'friday.cad/1';
const OPERATIONS = new Set(['validate_shape','export_step_ap242']);
const MAX_DIMENSION_MM = 100000;
function finitePositive(value, label, maximum = MAX_DIMENSION_MM) {
 if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > maximum) throw new Error(label+' must be a finite positive number within range');
}
function validateModel(model) {
 if (!model || typeof model !== 'object' || Array.isArray(model)) throw new Error('model must be an object');
 const schemas = {
  box:{keys:['shape','widthMm','depthMm','heightMm'],dimensions:['widthMm','depthMm','heightMm']},
  cylinder:{keys:['shape','radiusMm','heightMm'],dimensions:['radiusMm','heightMm']},
  plate_with_hole:{keys:['shape','widthMm','depthMm','heightMm','holeRadiusMm'],dimensions:['widthMm','depthMm','heightMm']}
 };
 const schema=schemas[model.shape];
 if (!schema) throw new Error('Unsupported CAD primitive');
 for (const key of Object.keys(model)) if (!schema.keys.includes(key)) throw new Error('Unsupported model field: '+key);
 for (const key of schema.dimensions) finitePositive(model[key],key,key==='radiusMm'?MAX_DIMENSION_MM/2:MAX_DIMENSION_MM);
 if (model.shape==='plate_with_hole') {
  finitePositive(model.holeRadiusMm,'holeRadiusMm',Math.min(model.widthMm,model.depthMm)/2);
  if (model.holeRadiusMm>=Math.min(model.widthMm,model.depthMm)/2) throw new Error('holeRadiusMm must be smaller than half the smaller plate side');
 }
 return model;
}
function assertRequest(r,maxBytes=1024*1024) {
 if (!r||typeof r!=='object'||Array.isArray(r)) throw new TypeError('CAD request must be an object');
 if (r.protocol!==PROTOCOL) throw new Error('Unsupported CAD protocol');
 if (typeof r.requestId!=='string'||!/^[a-zA-Z0-9._:-]{1,128}$/.test(r.requestId)) throw new Error('Invalid requestId');
 if (typeof r.projectId!=='string'||!/^[a-zA-Z0-9._:-]{1,128}$/.test(r.projectId)) throw new Error('Invalid projectId');
 if (!Number.isSafeInteger(r.revision)||r.revision<1) throw new Error('revision must be a positive safe integer');
 if (!OPERATIONS.has(r.operation)) throw new Error('Unsupported CAD operation');
 if (r.units!=='mm') throw new Error('Only explicit mm units are accepted');
 validateModel(r.model);
 const line=JSON.stringify(r)+'\n';
 if (Buffer.byteLength(line,'utf8')>maxBytes) throw new Error('CAD request exceeds size limit');
 return line;
}
function runCadWorker(request,options={}) {
 const workerPath=options.workerPath;
 if (typeof workerPath!=='string'||!path.isAbsolute(workerPath)) return Promise.reject(new Error('A trusted absolute workerPath must be configured by the host'));
 const input=assertRequest(request,options.maxRequestBytes||1048576);
 const spawnProcess=options.spawn||spawn;
 return new Promise((resolve,reject)=>{
  let child;
  try { child=spawnProcess(workerPath,[],{shell:false,windowsHide:true,cwd:options.cwd,env:options.env||{PATH:process.env.PATH||''},stdio:['pipe','pipe','pipe']}); }
  catch(e) { reject(e); return; }
  let stdout='',stderr='',settled=false;
  const finish=(err,value)=>{if(settled)return;settled=true;clearTimeout(timer);err?reject(err):resolve(value);};
  const timer=setTimeout(()=>{child.kill('SIGKILL');finish(new Error('Native CAD worker timed out'));},options.timeoutMs||30000);
  child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');
  child.stdout.on('data',chunk=>{stdout+=chunk;if(Buffer.byteLength(stdout,'utf8')>(options.maxResponseBytes||4194304)){child.kill('SIGKILL');finish(new Error('Native CAD response exceeds size limit'));}});
  child.stderr.on('data',chunk=>{if(Buffer.byteLength(stderr,'utf8')<16384)stderr+=chunk.slice(0,16384);});
  child.on('error',e=>finish(e));child.stdin.on('error',e=>finish(e));
  child.on('close',(code,signal)=>{
   if(settled)return;
   if(code!==0){finish(new Error('Native CAD worker failed ('+(signal||code)+')'+(stderr?': '+stderr.trim():'')));return;}
   const lines=stdout.split(/\r?\n/).filter(x=>x.trim());
   if(lines.length!==1){finish(new Error('Native CAD worker must return exactly one JSON response line'));return;}
   let response;try{response=JSON.parse(lines[0]);}catch{finish(new Error('Native CAD worker returned invalid JSON'));return;}
   if(!response||response.protocol!==PROTOCOL||response.requestId!==request.requestId||!['passed','failed','review_required'].includes(response.status)){finish(new Error('Native CAD worker response envelope is invalid'));return;}
   finish(null,response);
  });
  child.stdin.end(input,'utf8');
 });
}
module.exports={PROTOCOL,OPERATIONS,validateModel,assertRequest,runCadWorker};
