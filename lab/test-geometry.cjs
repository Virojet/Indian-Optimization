// Exercise the map code with measured winding signs. The worker and page are never installed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),source=fs.readFileSync(path.join(root,'build/src/lightweight/06b-engine-hooks.js.inc'),'utf8');
function sub(a,b){
 const start=source.indexOf(a),end=source.indexOf(b,start+1);assert(start>=0&&end>start,a);return source.slice(start,end);
}
const code=sub('const MAP_PART =','// What the engine')+'\n'+sub('function makeFaceCache(', 'wrap("bindVertexArray"');
const gl={ELEMENT_ARRAY_BUFFER:34963,bound:null,throws:false,uploads:0,
 bufferSubData(target,offset,data,first,n){
  assert.equal(target,34963);assert.equal(this.bound,'own');assert.equal(first,0);assert.equal(offset,idx.byteLength);
  assert(n>0 && n<=idx.length && n%3===0);this.uploads++;
  if(this.throws)throw Error('unavailable');
  this.buf.set(data.subarray(first,n),offset>>>2);
 }};
const factory=new Function('gl','assert','"use strict";let inInternalVao=false,hwCull=1,curCullFace=1029,curFrontFace=2305,status={mapLists:0},cfg={noShadows:true},vpH=1440,vpW=2560;'+
 'const bindVao0=function(v){ this.bound=v; },syncShadowsOn=()=>{};'+code+
 ';return {splitMap,makeFaceCache,drawMap,faceRanges,status,intern:()=>inInternalVao,size:(w,h)=>{vpW=w;vpH=h},configure:(c,f,w)=>{hwCull=c;curCullFace=f;curFrontFace=w}}');
const obj=factory(gl,assert);
const originalSeed=+(process.argv[2]||1835591);
let seed=originalSeed,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const n=+(process.argv[3]||42317),idx=new Uint32Array(n*3),verts=new Float32Array(n*15);
for(let i=0;i<n;i++){
 let a=i*3;idx[a]=a;idx[a+1]=a+1;idx[a+2]=a+2;
 const x=rand()*30-15,y=rand()*19-9,z=rand()*33-28;
 for(let t=0;t<3;t++){
  const k=(a+t)*5,scale=t===0||i%101===0?0:i%53===0?.00003:1;
  verts[k]=x+(rand()-.5)*scale;verts[k+1]=y+(rand()-.5)*scale;verts[k+2]=z+(rand()-.5)*scale;
 }
}
function build(allow=true){
 const job=obj.splitMap(verts,0,5,idx,allow);let s;for(let j=0;j<500;j++){s=job.next();if(s.done)break}
 assert(s.done&&s.value);const map=s.value;assert(map.parts>1);
 if(allow)map.faces=obj.makeFaceCache(idx,map.planes,map.parts,8);
 else assert.equal(map.planes,null);
 map.vao='own';map.engineVao='game';map.total=idx.length;gl.bound='game';gl.buf=new Uint32Array(idx.length*2);gl.buf.set(idx);
 return map;
}
let map=build(),rec={plain:true,known:true,view:null,shadows:-1},verified=0,skipped=0,original=0;
let far=false,near=false,tilt=null,route=0,multiCalls=0,failures=0;
const run=(x,y,z,yaw,reflected=false)=>{
 const c=Math.cos(yaw),s=Math.sin(yaw),sign=reflected?-1:1;
 rec.view=Float32Array.of(c*sign,0,s,s, 0,1,0,0, s*sign,0,-c,-c, -(c*x+s*z)*sign,-y,-s*x+c*z-.1,-s*x+c*z);
 if(tilt){
  const {pitch,roll,fx,fy,sx,sy}=tilt,cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
  const R=[c,0,s],U=[sp*s,cp,-sp*c],W=[cp*s,-sp,-cp*c];
  const X=R.map((v,j)=>sign*(fx*(cr*v+sr*U[j])+sx*W[j])),Y=R.map((v,j)=>fy*(cr*U[j]-sr*v)+sy*W[j]);
  const inv=row=>-(row[0]*x+row[1]*y+row[2]*z);
  rec.view=Float32Array.of(X[0],Y[0],W[0],W[0], X[1],Y[1],W[1],W[1], X[2],Y[2],W[2],W[2], inv(X),inv(Y),inv(W)-.1,inv(W));
 }
 if(far){rec.view[2]=rec.view[3];rec.view[6]=rec.view[7];rec.view[10]=rec.view[11];rec.view[14]=rec.view[15]-.0002}
 if(near){rec.view[2]=-rec.view[3];rec.view[6]=-rec.view[7];rec.view[10]=-rec.view[11];rec.view[14]=-rec.view[15]+.0001}
 const rows=[];
 function record(m,count,t,off){
  assert.equal(this.bound,'own');assert.equal(m,4);assert.equal(t,5125);
  for(let i=off>>>2,end=i+count;i<end;i+=3){
   const id=gl.buf[i];assert(id%3===0&&id+2===gl.buf[i+2]&&id+1===gl.buf[i+1]);rows.push(id);
  }
 }
 map.multi=route===0?null:{multiDrawElementsWEBGL(m,cs,c0,t,os,o0,n){
  if(route===2){failures++;throw Error('mock unsupported driver')}
  multiCalls++;
  for(let i=0;i<n;i++)record.call(gl,m,cs[c0+i],t,os[o0+i]);
 }};
 obj.drawMap(gl,record,map,rec,'game');
 assert.equal(gl.bound,'game');assert(!obj.intern());return rows;
};
function check(x,y,z,yaw,full=false,flipped=false){
 const faces=map.faces;map.faces=null;const before=run(x,y,z,yaw,flipped);map.faces=faces;
 const after=run(x,y,z,yaw,flipped);original+=before.length;
 if(full)assert.deepEqual(after,before);
 let j=0;
 for(const id of before){
  if(after[j]===id){j++;continue}
  const k=id*5,a=verts[k],b=verts[k+1],c=verts[k+2],
   u=verts[k+5]-a,v=verts[k+6]-b,w=verts[k+7]-c,U=verts[k+10]-a,V=verts[k+11]-b,W=verts[k+12]-c,
   X=v*W-w*V,Y=w*U-u*W,Z=u*V-v*U;
  const len=Math.hypot(X,Y,Z),d=((x-a)*X+(y-b)*Y+(z-c)*Z)/len;
  assert(d<-.749,'unsafe face '+id+' d='+d);
  assert(id/3%101 && id/3%53,'sliver removed');
  skipped++;
 }
 assert.equal(j,after.length,'duplicate or reorder');assert.equal(obj.status.mapBackfaces,before.length-after.length);
 verified++;
}
check(0,0,0,0,true);
for(let i=0;i<16;i++)check(0,0,0,i*.39);
assert(skipped>1000&&map.faces.ready);assert.equal(gl.uploads,1);
assert.equal(map.faces.guard,.0001);assert.equal(obj.makeFaceCache(idx,new Float32Array(0),1,4).guard,.0016);
for(const [w,h] of [[-1,-1],[80,80],[0,1080],[1280,200]]){obj.size(w,h);check(0,0,0,.2,true)}
obj.size(2560,1440);far=true;check(0,0,0,.2,true);check(0,0,0,2,true);far=false;
near=true;check(0,0,0,.2,true);check(0,0,0,2,true);near=false;
check(.74,0,0,.2);check(.76,0,0,.2);check(1.25,0,0,.2);check(1.25001,0,0,.2,true);
for(let i=0;i<36;i++)check(1.29+i*.06,Math.sin(i*.19),.05*i,.3*i);
for(const state of [[0,1029,2305],[1,1028,2305],[1,1029,2304],[-1,1029,2305]]){
 obj.configure(...state);check(3.4,.5,1.7,0,true);
}
obj.configure(1,1029,2305);rec.plain=false;check(3.4,.5,1.7,0,true);rec.plain=true;
check(3.4,.5,1.7,.4,true,true);check(550,.5,1.7,1.5,true);
for(let i=0;i<40;i++)check(rand()*15-7,rand()*8-4,rand()*8-4,rand()*6.28);
assert.equal(obj.faceRanges(gl,map,NaN,0,0),map);
assert.equal(obj.faceRanges(gl,map,0,Infinity,0),map);
for(let i=0;i<12;i++)check(4,2,0,.2*i);assert(map.faces.ready);
for(let i=0;i<80;i++){
 route=i%3;
 tilt={pitch:(rand()-.5)*Math.PI,roll:rand()*6.28,fx:.3+rand()*2,fy:.25+rand()*2.5,sx:rand()-.5,sy:rand()-.5};
 check(4+Math.sin(i*.15)*.45,2+Math.cos(i*.2)*.45,.12*Math.sin(i*.3),rand()*6.28);
 if(i%10===0)check(4,2,0,rand()*6.28,true,true);
}
assert(multiCalls>0&&failures>0);
tilt=null;route=0;
gl.throws=true;for(let i=0;i<10;i++)check(-9,2,0,.2*i,true);assert.equal(map.faces,null);
gl.throws=false;map=build(false);check(0,0,0,0,true);
assert.equal(obj.splitMap(verts,0,5,new Uint32Array(2),true).next().value,null);
const bad=new Float32Array(verts);bad[0]=NaN;const job=obj.splitMap(bad,0,5,idx,true);let step;
do{step=job.next()}while(!step.done);assert.equal(step.value,null);
console.log('PASS',JSON.stringify({seed:originalSeed,triangles:n,offAxisViews:88,multiCalls,multiFailures:failures,views:verified,trianglesChecked:original,rejectedVerified:skipped,uploads:gl.uploads,createdLists:obj.status.mapLists,slivers:true,orientation:true,order:true,unknownMapFallback:true,uploadFailure:true,invalidData:true}));
