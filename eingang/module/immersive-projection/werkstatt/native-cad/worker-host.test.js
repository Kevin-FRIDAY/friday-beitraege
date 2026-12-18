'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {PassThrough}=require('node:stream');
const {assertRequest,runCadWorker,PROTOCOL,validateModel}=require('./worker-host');
function req(overrides={}){return {protocol:PROTOCOL,requestId:'req-001',projectId:'press-demo',revision:1,operation:'validate_shape',units:'mm',model:{shape:'box',widthMm:10,depthMm:20,heightMm:5},...overrides};}
function fakeSpawn(response,exitCode=0){return (_p,_a,opts)=>{assert.equal(opts.shell,false);const c=new EventEmitter();c.stdin=new PassThrough();c.stdout=new PassThrough();c.stderr=new PassThrough();c.kill=()=>true;c.stdin.on('finish',()=>process.nextTick(()=>{if(response!==null)c.stdout.end(response);else c.stdout.end('');c.stderr.end('');c.emit('close',exitCode,null);}));return c;};}
test('serializes a bounded JSONL box request',()=>{const line=assertRequest(req(),4096);assert.equal(line.split('\n').length,2);assert.equal(JSON.parse(line).model.shape,'box');});
test('accepts cylinder and plate-with-hole primitives',()=>{assert.equal(validateModel({shape:'cylinder',radiusMm:12,heightMm:40}).shape,'cylinder');assert.equal(validateModel({shape:'plate_with_hole',widthMm:100,depthMm:80,heightMm:8,holeRadiusMm:10}).shape,'plate_with_hole');});
test('rejects unknown fields, unsupported shapes and invalid dimensions',()=>{assert.throws(()=>validateModel({shape:'box',widthMm:1,depthMm:2,heightMm:3,command:'rm'}),/Unsupported/);assert.throws(()=>validateModel({shape:'sphere',radiusMm:2}),/Unsupported/);assert.throws(()=>validateModel({shape:'box',widthMm:0,depthMm:2,heightMm:3}),/finite positive/);assert.throws(()=>validateModel({shape:'plate_with_hole',widthMm:20,depthMm:20,heightMm:2,holeRadiusMm:10}),/smaller/);});
test('rejects unsafe operation, units and oversized payload',()=>{assert.throws(()=>assertRequest(req({operation:'shell'}),4096),/Unsupported/);assert.throws(()=>assertRequest(req({units:'inch'}),4096),/mm/);assert.throws(()=>assertRequest(req({model:{shape:'box',widthMm:1,depthMm:2,heightMm:3,extra:'x'.repeat(5000)}}),100),/Unsupported/);});
test('requires a trusted absolute executable',async()=>{await assert.rejects(runCadWorker(req(),{workerPath:'worker'}),/absolute/);});
test('accepts a matching response envelope',async()=>{const out=JSON.stringify({protocol:PROTOCOL,requestId:'req-001',status:'passed'})+'\n';const r=await runCadWorker(req(),{workerPath:'/trusted/worker',spawn:fakeSpawn(out)});assert.equal(r.status,'passed');});
test('rejects mismatched IDs and malformed output',async()=>{const wrong=JSON.stringify({protocol:PROTOCOL,requestId:'wrong',status:'passed'})+'\n';await assert.rejects(runCadWorker(req(),{workerPath:'/trusted/worker',spawn:fakeSpawn(wrong)}),/envelope/);await assert.rejects(runCadWorker(req(),{workerPath:'/trusted/worker',spawn:fakeSpawn('not-json\n')}),/invalid JSON/);});
test('rejects non-zero exit',async()=>{await assert.rejects(runCadWorker(req(),{workerPath:'/trusted/worker',spawn:fakeSpawn(null,7)}),/failed/);});
