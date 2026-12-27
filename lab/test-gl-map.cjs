// Regression tests for the worker's actual GL wrappers, including data/layout edits and failed allocations.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(path.join(__dirname,'../build/src/lightweight/06b-engine-hooks.js.inc'),'utf8');
let src=s.slice(s.indexOf('function _ehHooks('),s.indexOf('    // The page side'));
const anchor='            return api;';assert.equal(src.split(anchor).length,2);
src=src.replace(anchor,()=>[
 'G.probe={meta:getMeta,init:g=>{glMain=g;resetGlState()},',
 'add:(v,m)=>{mapBuffers.set(m.vb,v);mapBuffers.set(m.ib,v);setMapRec(v,m)},',
 'get:v=>maps.get(v),registered:b=>mapBuffers.has(b),mapOf,buildMap,dropMap,',
 'internal:()=>inInternalVao, current:()=>curVao, array:()=>curArrayBuf,',
 'lost:()=>resetGlState(), lazy:g=>flushDraw(g),isCull:()=>hwCull};',anchor].join('\n'));
class GL {
 constructor(){
  Object.assign(this,{ARRAY_BUFFER:34962,ELEMENT_ARRAY_BUFFER:34963,ARRAY_BUFFER_BINDING:34964,BUFFER_SIZE:34660,
  SUBPIXEL_BITS:3408,STATIC_DRAW:35044,DYNAMIC_DRAW:35048,elem:new Map(),cur:null,buf:null,n:0,calls:[],deleted:[]});
 }
 shaderSource(){}
 attachShader(){}
 detachShader(){}
 linkProgram(){}
 useProgram(){}
 getUniformLocation(){return {}}
 createBuffer(){return {}}
 createVertexArray(){return {}}
 deleteBuffer(v){this.deleted.push(v)}
 deleteVertexArray(v){this.deleted.push(v)}
 bindBuffer(t,b){if(t===34962)this.buf=b;else if(t===34963)this.elem.set(this.cur,b)}
 bindBufferBase(t,i,b){this.base=[t,i,b]}
 bindBufferRange(t,i,b,off,n){this.range=[t,i,b,off,n]}
 bindVertexArray(v){this.cur=v}
 vertexAttribPointer(){}
 vertexAttribIPointer(){}
 vertexAttribDivisor(){}
 enableVertexAttribArray(){}
 disableVertexAttribArray(){}
 getParameter(t){return t===3408?(this.lowBits?3:this.noBits?null:this.badBits?NaN:8):t===34964?this.buf:t===34965?this.elem.get(this.cur):t===34229?this.cur:null}
 getVertexAttrib(){return this.buf}
 getAttribLocation(){return -1}
 getExtension(){return null}
 getBufferParameter(){return this.n}
 bufferData(t,a,u){if(this.noMem)throw Error('allocation failure');this.n=typeof a==='number'?(this.short?0:a):a.byteLength;this.calls.push(['data',t,this.n,u])}
 bufferSubData(t,off,data){if(this.shortUpload)throw Error('upload failure');this.calls.push(['write',t,off,data.byteLength])}
 copyBufferSubData(){}
 enable(v){this.calls.push(['enable',v])}
 disable(v){this.calls.push(['disable',v])}
 cullFace(v){this.calls.push(['mode',v])}
 frontFace(v){this.calls.push(['front',v])}
}
const ctx=vm.createContext({WebGL2RenderingContext:GL,performance:{now:()=>10},clearTimeout,setTimeout});
vm.runInContext(src,ctx);const api=ctx._ehHooks({},true,'test');assert(api,'hook install failed');
const q=ctx.probe,g=new GL();q.init(g);api.set({fastMap:true});let passed=0;
function test(name,fn){try{fn();passed++;console.log('PASS',name)}catch(e){console.error('FAIL',name,e.stack);process.exitCode=1}}
function init(job=false){
 const v={},ib={},vb={},vao={},own={};g.bindVertexArray(v);g.bindBuffer(34962,vb);g.bindBuffer(34963,ib);
 const attribs=[[0,vb,3,5126,false,20,0],[1,vb,4,5121,true,20,12],[2,vb,4,5120,true,20,16]];
 const m={total:36000,loc:0,vb,ib,vao,own,attribs,dirty:false,job:job?{}:null};
 q.add(v,m);assert.equal(q.get(v),m);assert(q.registered(vb)&&q.registered(ib));
 return {v,m,ib,vb,vao,own};
}
function dropped(a){
 assert(!q.get(a.v));assert(!q.registered(a.ib)&&!q.registered(a.vb));
 for(const x of [a.vao,a.own])assert.equal(g.deleted.filter(k=>k===x).length,1,'delete once');
 assert(!q.internal());
}
test('unchanged layout, same handles and unrelated buffers survive',()=>{
 const a=init();g.vertexAttribPointer(0,3,5126,false,20,0);g.enableVertexAttribArray(2);g.vertexAttribDivisor(0,0);
 g.bindBuffer(34962,{});g.bufferSubData(34962,0,new Uint8Array(8));assert.equal(q.mapOf(g,a.m.total),a.m);
 g.deleteVertexArray(a.v);dropped(a);
});
for(const [name,mutate]of Object.entries({
 size:()=>g.vertexAttribPointer(0,2,5126,false,20,0),
 stride:()=>g.vertexAttribPointer(0,3,5126,false,24,0),
 colour:()=>g.vertexAttribPointer(1,4,5121,true,20,16),
 buffer:()=>{g.bindBuffer(34962,{});g.vertexAttribPointer(0,3,5126,false,20,0)},
 integer:()=>g.vertexAttribIPointer(1,4,5121,20,12),
 divisor:()=>g.vertexAttribDivisor(1,1),enable:()=>g.enableVertexAttribArray(4),disable:()=>g.disableVertexAttribArray(2),
 deleteVertex:a=>g.deleteBuffer(a.vb),deleteIndex:a=>g.deleteBuffer(a.ib),
 writeVertex:()=>g.bufferSubData(34962,0,new Uint8Array(40)),writeIndex:()=>g.bufferData(34963,new Uint8Array(40),35044),
 packAlias:a=>g.bindBuffer(35051,a.vb),unpackAlias:a=>g.bindBuffer(35052,a.vb),
 uniformAlias:a=>{g.bindBufferBase(35345,1,a.vb);assert.deepEqual(g.base,[35345,1,a.vb])},
 feedbackAlias:a=>{g.bindBufferRange(35982,2,a.vb,40,60);assert.deepEqual(g.range,[35982,2,a.vb,40,60])},
 copyIndex:()=>g.copyBufferSubData(36662,34963,0,0,4),copyAlias:a=>{g.bindBuffer(36663,a.vb);g.copyBufferSubData(36662,36663,0,0,4)},
 replaceIndex:a=>{g.bindBuffer(34963,{});assert(!q.mapOf(g,a.m.total))}
})){
 test(name+' invalidates pending and finished lists',()=>{
  for(const pending of [false,true]){const a=init(pending);mutate(a);dropped(a)}
 });
}
for(const problem of ['none','short','shortUpload','noMem','lowBits','noBits','badBits']){
 test('GL allocation and VAO restoration under '+problem,()=>{
  const a=init(true),m=a.m;const old=g.createBuffer();g.bindBuffer(34962,old);m.idx=new Uint32Array(36000);
  const info={planes:new Float32Array(48000),parts:11,nodeCount:21};
  if(problem!=='none')g[problem]=true;
  try{
   if(problem==='noMem')assert.throws(()=>q.buildMap(g,m,info,a.v),/allocation/);
   else {q.buildMap(g,m,info,a.v);assert.equal(!!m.faces,problem==='none');assert.equal(g.n,36000*4*(problem==='none'?2:1))}
   assert.equal(g.cur,a.v);assert.equal(g.buf,old);assert.equal(q.current(),a.v);assert(!q.internal());
   assert.equal(g.elem.get(a.v),a.ib);assert(q.registered(a.ib)&&q.registered(a.vb));
  }finally{delete g[problem];g.deleteVertexArray(a.v)}
 });
}
test('unrelated aliases and a second context leave a map intact',()=>{
 const a=init(),other=new GL();other.bindBufferBase(35345,1,a.vb);other.bindBuffer(35051,a.vb);
 g.bindBufferBase(35345,5,{});g.bindBufferRange(35982,1,null,0,0);g.bindBuffer(35052,{});
 assert.equal(q.mapOf(g,a.m.total),a.m);g.deleteVertexArray(a.v);dropped(a);
});
test('lazy culling state flushes in both directions and resets on context change',()=>{
 q.lost();g.enable(2884);q.lazy(g);assert.equal(q.isCull(),1);
 g.disable(2884);q.lazy(g);assert.equal(q.isCull(),0);q.lost();assert.equal(q.isCull(),-1);
});
test('program relink invalidates old map recognition and detached shaders',()=>{
 const program={},vert={},frag={},replacement={};
 const scene='in vec3 position;uniform mat4 shadowMat;uniform mat4 viewProjection;void main(){vec4 p=vec4(position,1.0);gl_Position=viewProjection*p;}';
 g.shaderSource(vert,scene);g.shaderSource(frag,'void main(){}');g.attachShader(program,vert);g.attachShader(program,frag);
 g.linkProgram(program);g.useProgram(program);
 const meta=q.meta(program),first=meta.map;
 assert(first&&!first.known);first.known=true;
 g.getUniformLocation(program,'viewProjection');g.getUniformLocation(program,'shadowMat');
 assert(meta.viewLoc&&meta.lightLoc);
 g.detachShader(program,vert);g.shaderSource(replacement,'void main(){}');g.attachShader(program,replacement);
 g.linkProgram(program);assert.equal(meta.map,null);assert.equal(meta.viewLoc,null);assert.equal(meta.lightLoc,null);
 g.shaderSource(replacement,scene);g.linkProgram(program);
 assert(meta.map&&meta.map!==first&&!meta.map.known);
 g.shaderSource(replacement,scene.replace('viewProjection*p','p'));g.linkProgram(program);
 assert.equal(meta.map,null);
});
console.log(passed,'groups passed');
