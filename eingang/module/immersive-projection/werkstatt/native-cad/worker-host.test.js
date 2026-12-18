'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {PassThrough}=require('node:stream');
const {assertRequest,runCadWorker,PROTOCOL,validatePrimitive,validateAssembly}=require('./worker-host');
function req(overrides={}){return {protocol:PROTOCOL,requestId:'req-001',projectId:'press-demo',revision:1,operation:'validate_shape',units:'mm',model:{shape:'box',widthMm:10,depthMm:20,heightMm:5},...overrides};}
function assemblyModel(){return {parts:[
 {id:'base',model:{shape:'box',widthMm:100,depthMm:80,heightMm:10},positionMm:[0,0,0]},
 {id:'column-left',model:{shape:'box',widthMm:10,depthMm:10,heightMm:100},positionMm:[0,0,10],rotationDeg:[0,0,0]},
 {id:'column-right',model:{shape:'box',widthMm:10,depthMm:10,heightMm:100},positionMm:[90,0,10]},
 {id:'hydraulic-cylinder',model:{shape:'cylinder',radiusMm:8,heightMm:60},positionMm:[50,40,110]}
]};}
function fakeSpawn(response,exitCode=0){return (_p,_a,opts)=>{assert.equal(opts.shell,false);const c=new EventEmitter();c.stdin=new PassThrough();c.stdout=new PassThrough();c.stderr=new PassThrough();c.kill=()=>true;c.stdin.on('finish',()=>process.nextTick(()=>{if(response!==null)c.stdout.end(response);else c.stdout.end('');c.stderr.end('');c.emit('close',exitCode,null);}));return c;};}
test('serializes a bounded JSONL box request',()=>{const line=assertRequest(req(),4096);assert.equal(line.split('\n').length,2);assert.equal(JSON.parse(line).model.shape,'box');});
test('accepts cylinder and plate-with-hole primitives',()=>{assert.equal(validatePrimitive({shape:'cylinder',radiusMm:12,heightMm:40}).shape,'cylinder');assert.equal(validatePrimitive({shape:'plate_with_hole',widthMm:100,depthMm:80,heightMm:8,holeRadiusMm:10}).shape,'plate_with_hole');});
test('rejects unknown fields, unsupported shapes and invalid dimensions',()=>{assert.throws(()=>validatePrimitive({shape:'box',widthMm:1,depthMm:2,heightMm:3,command:'rm'}),/Unsupported/);assert.throws(()=>validatePrimitive({shape:'sphere',radiusMm:2}),/Unsupported/);assert.throws(()=>validatePrimitive({shape:'box',widthMm:0,depthMm:2,heightMm:3}),/finite positive/);assert.throws(()=>validatePrimitive({shape:'plate_with_hole',widthMm:20,depthMm:20,heightMm:2,holeRadiusMm:10}),/smaller/);});
test('accepts a bounded multi-part assembly with placements',()=>{const m=validateAssembly(assemblyModel());assert.equal(m.parts.length,4);const line=assertRequest(req({operation:'validate_assembly',model:m}),16384);assert.equal(JSON.parse(line).model.parts[3].model.shape,'cylinder');});
test('rejects duplicate IDs, malformed transforms and excessive part count',()=>{const duplicate=assemblyModel();duplicate.parts[1].id='base';assert.throws(()=>validateAssembly(duplicate),/unique safe/);const badVector=assemblyModel();badVector.parts[0].positionMm=[1,2];assert.throws(()=>validateAssembly(badVector),/three-number/);const badRotation=assemblyModel();badRotation.parts[0].rotationDeg=[0,NaN,0];assert.throws(()=>validateAssembly(badRotation),/invalid coordinate/);const tooMany={parts:Array.from({length:101},(_,i)=>({id:'p'+i,model:{shape:'box',widthMm:1,depthMm:1,heightMm:1},positionMm:[0,0,0]}))};assert.throws(()=>validateAssembly(tooMany),/between 1 and 100/);});
test('rejects unsafe operation, units and oversized payload',()=>{assert.throws(()=>assertRequest(req({operation:'shell'}),4096),/Unsupported/);assert.throws(()=>assertRequest(req({units:'inch'}),4096),/mm/);assert.throws(()=>assertRequest(req({model:{shape:'box',widthMm:1,depthMm:2,heightMm:3,extra:'x'.repeat(5000)}}),100),/Unsupported/);});
test('requires a trusted absolute executable',async()=>{await assert.rejects(runCadWorker(req(),{workerPath:'worker'}),/absolute/);});
test('accepts a matching response envelope',async()=>{const out=JSON.stringify({protocol:PROTOCOL,requestId:'req-001',status:'passed'})+'\n';const r=await runCadWorker(req(),{workerPath:'/trusted/worker',spawn:fakeSpawn(out)});assert.equal(r.status,'passed');});
test('rejects mismatched IDs and malformed output',async()=>{const wrong=JSON.stringify({protocol:PROTOCOL,requestId:'wrong',status:'passed'})+'\n';await assert.rejects(runCadWorker(req(),{workerPath:'/trusted/worker',spawn:fakeSpawn(wrong)}),/envelope/);await assert.rejects(runCadWorker(req(),{workerPath:'/trusted/worker',spawn:fakeSpawn('not-json\n')}),/invalid JSON/);});
test('rejects non-zero exit',async()=>{await assert.rejects(runCadWorker(req(),{workerPath:'/trusted/worker',spawn:fakeSpawn(null,7)}),/failed/);});
