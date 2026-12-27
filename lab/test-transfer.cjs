// Execute the actual bufferData wrapper and downstream map and shadow copies on artificial byte streams.
// The optional driver check binds a private buffer in a new, offline browser. Never runs in a match.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const R=path.resolve(__dirname,'..');
function getHook(src) {
 const a=src.indexOf('const dynamicViews = new WeakMap()'),b=src.indexOf('wrap("bufferSubData"',a);
 assert(a>0&&b>a&&src.indexOf('const dynamicViews = new WeakMap()',a+1)<0);
 const code=src.slice(a,b);assert(code.includes('changedMap(')&&code.includes('eggBytes.set('));
 return code;
}
function runUpload({code,seed,real,n}) {
 const fail=m=>{throw Error(m)},ok=(yes,m)=>{if(!yes)fail(m)};
 const gl=real?new OffscreenCanvas(18,18).getContext('webgl2',{antialias:true}):{};
 if(real){ok(gl,'No WebGL 2');gl.bindBuffer(34962,gl.createBuffer())}
 let seedNow=seed>>>0;
 const next=()=>seedNow=(Math.imul(seedNow,1664525)+1013904223)>>>0;
 const construct=Function('glMain','cfg','curMeta','raw','gameRenderer','inInternalVao','WeakMap',
 '"use strict"; let hook=null,changed=0,seen=null,eggFrom=null,eggSize=0;'+
 'const eggBytes=new Uint8Array(131072),token={},wrap=(name,f)=>{if(name!=="bufferData"||hook)throw Error("wrapper");hook=f(raw)},'+
 'changedMap=(g,t)=>{if(g!==glMain)throw Error("context");changed++;return token},uploadedMap=(target,b,d)=>{if(b!==token)throw Error("binding");seen=d};\n'+
 code+'\nreturn {hook,info(){return {changed,seen,eggFrom,eggSize,eggBytes,token}}};');
 const cfg={fastMap:true,uncap:true,locked:true,ctl:false,target:0,background:false,noShadows:false};
 const cm={egg:true};
 let original,wanted,calls=0,bytes=0,hits=0,previous=null,exceptions=0,fallthrough=0;
 function raw(t,a,u,o,len){
  ok(this===gl&&t===34962&&u===35048&&arguments.length===5,'Changed binding');
  ok(a!==original&&a instanceof Uint8Array&&a.buffer===original.buffer&&a.byteOffset===0&&a.byteLength===a.buffer.byteLength,'Whole view');
  ok(o===original.byteOffset&&len===original.byteLength&&len>0,'Wrong range');
  if(previous&&previous.buffer===a.buffer){ok(previous===a,'Did not reuse the same view');hits++}
  previous=a;
  let out;
  if(real){
   gl.bufferData.apply(gl,arguments);
   ok(gl.getBufferParameter(34962,gl.BUFFER_SIZE)===len,'Driver range');
   out=new Uint8Array(len);gl.getBufferSubData(34962,0,out);
   ok(gl.getError()===gl.NO_ERROR,'Driver read');
  }else out=new Uint8Array(a.buffer,o,len);
  for(let k=0;k<len;++k)if(out[k]!==wanted[k])fail('Byte '+k);
  bytes+=len;return ++calls;
 }
 const api=construct(gl,cfg,cm,raw,true,false,WeakMap);
 const ram=new WebAssembly.Memory({initial:24,maximum:31});
 for(let i=0;i<n;i++){
  if(i===Math.floor(n/4)||i===Math.floor(n*.75))ram.grow(1);
  const bytes=[1,7,16,257,256,512,896,769,4096,2031,2+(next()%16130),32768,65537][i%13];
  const start=i%7===0?ram.buffer.byteLength-bytes:i%7===1?0:next()%(ram.buffer.byteLength-bytes);
  original=new Uint8Array(ram.buffer,start,bytes);
  for(let k=0;k<bytes;++k)original[k]=next()>>>24;
  wanted=original.slice();
  ok(api.hook.call(gl,34962,original,35048)===i+1,'Upload return');
  const info=api.info();
  ok(info.changed===i+1&&info.eggFrom===info.token&&info.eggSize===bytes,'Map/actor state');
  original.fill(106);
  for(let k=0;k<bytes;k++)if(info.eggBytes[k]!==wanted[k])fail('Shadow data changed');
 }
 ok(hits===n-3&&calls===n,'Cache count');
 if(real)ok(!gl.isContextLost(),'Context lost');
 if(!real){
  const buf=new Uint8Array(ram.buffer,15,167),base=[34962,buf,35048];
  const direct=({args=base,renderer=true,internal=false,instance=gl,Cache=WeakMap,config=cfg,egg=false}={})=>{
   let seen=0;
   const directAPI=construct(gl,config,{egg},function(){
    ok(this===instance&&arguments.length===args.length,'Fallback binding');
    for(let i=0;i<args.length;++i)ok(Object.is(arguments[i],args[i]),'Fallback argument');
    seen++;return 0;
   },renderer,internal,Cache);
   ok(directAPI.hook.apply(instance,args)===0&&seen===1,'Exactly one normal call');
   fallthrough++;return directAPI.info();
  };
  for(const pair of [['uncap',false],['locked',false],['fastMap',false],['target',120],['ctl',true],['background',true]])direct({config:{...cfg,[pair[0]]:pair[1]}});
  direct({renderer:false});direct({internal:true});direct({instance:{}});
  direct({args:[...base,1]});direct({args:[...base,1,3]});
  const resize=new ArrayBuffer(1700000,{maxByteLength:2400000});
  const cases=[null,0,42,{},new Uint8Array(1),new Uint8ClampedArray(ram.buffer),new Uint16Array(ram.buffer),
    new DataView(ram.buffer),new Uint8Array(ram.buffer,127,0),new (class Alternative extends Uint8Array{})(ram.buffer),new Uint8Array(new SharedArrayBuffer(1600000))];
  if(resize.resizable)cases.push(new Uint8Array(resize));
  if(typeof structuredClone==='function'){
   const temp=new Uint8Array(1200000);structuredClone(temp.buffer,{transfer:[temp.buffer]});cases.push(temp);
  }
  for(const x of cases)direct({args:[34962,x,35048]});
  for(const t of [34963,36662,36663,35345])direct({args:[t,buf,35048]});
  for(const u of [35040,35044,35049])direct({args:[34962,buf,u]});
  for(const t of [34962,34963])ok(direct({args:[t,buf,35044]}).seen===buf,'Static map lost original data');
  direct({Cache:class extends WeakMap {get(){throw Error('injected lookup failure')}}});
  direct({Cache:class extends WeakMap {set(){throw Error('injected write failure')}}});
  const fault=new Error('native upload'),throws=construct(gl,cfg,cm,()=>{exceptions++;throw fault},true,false,WeakMap);
  try{throws.hook.apply(gl,base);fail('Exception lost')}catch(e){ok(e===fault,'Wrong error')}
  ok(exceptions===1&&throws.info().changed===0,'Unexpected retry');
 }
 return {seed,hits,calls,bytes,fallthrough,exceptions};
}


module.exports={runUpload,getHook};
if(require.main===module) {
 const code=getHook(fs.readFileSync(path.join(R,'candidate.user.js'),'utf8'));
 for (const seed of [432611,701063]) {
  const r=runUpload({code,seed,real:false,n:1612});
  assert.equal(r.calls,1612);
  assert.equal(r.hits,1609);
  assert.ok(r.fallthrough>=32 && r.exceptions===1);
  console.log('Upload checks passed',JSON.stringify(r));
 }
}
