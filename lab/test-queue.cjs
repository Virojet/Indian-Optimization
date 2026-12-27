// Deterministic scheduling, fallback and in-flight tests. CPU and GPU times here are inputs, never benchmarks.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'..',k),'utf8');
const timing=read('timing-source.txt'),hook=read('build/src/lightweight/06b-engine-hooks.js.inc');
const code=hook.slice(hook.indexOf('function _ehHooks('),hook.indexOf('    // The page side'));
function channel(ctx,post,opt){
 const registry=new Set(),stats=ctx.stats={ready:0,sent:0,opened:0,closed:0,delivered:0,queued:0,max:0};
 if(!opt.noCrypto)ctx.crypto={getRandomValues:a=>a.fill(7)};
 if(opt.none)return;
 ctx.BroadcastChannel=class BroadcastChannel {
  constructor(key){
   if(key==='ssb-engine-test'){this.bridge=true;return}
   assert.match(key,/sco-gpu-7-7-7-7/);
   if(opt.block||(opt.second&&stats.opened))throw Error('unavailable');
   this.key=key;this.onmessage=null;registry.add(this);stats.opened++;
  }
  close(){if(registry.delete(this))stats.closed++}
  postMessage(data){
   if(opt.noPost||opt.failsLater&&stats.sent>=30)throw Error('cannot post');
   if(this.bridge){
    assert.equal(data.t,'ready');
    assert.equal(typeof this.onmessage,'function');
    stats.ready++;return;
   }
   stats.sent++;
   if(opt.silent)return;
   for(const c of registry)if(c!==this&&this.key===c.key){
    stats.queued++;stats.max=Math.max(stats.max,stats.queued);
    post(opt.delay||.039,()=>{
     stats.queued--;stats.delivered++;
     if(c.onmessage){
      if(opt.interfere){c.onmessage({target:c,data:'wrong'});c.onmessage({target:null,data})}
      c.onmessage({target:c,data});
     }
    });
   }
  }
 };
}
const source=timing.slice(timing.indexOf('function world('),timing.indexOf('function measure('))
 .replace('vm.runInContext(fnSrc, ctx);','channel(ctx,(d,fn)=>push(now+d,fn),opt); vm.runInContext(fnSrc, ctx);')
 .replace('postMessage: () => (++posts)','postMessage: (data) => (++posts)').replace('p1.onmessage({})','p1.onmessage({data,target:p1})');
const create=(opt={},o={})=>new Function('vm','fnSrc','assert','channel','opt',source+'\nreturn world;')(vm,code,assert,channel,opt)({P:3.125,gpu:.21,cpu:.108,...o});
let passed=0;
function verify(name,fn){
 try{fn();passed++;console.log('PASS',name)}
 catch(err){console.error('FAIL',name,err.stack);process.exitCode=1}
}
const regular={locked:true,uncap:true};
function cycle(w,c=regular,duration=1450){
 w.api.set(c);w.start();w.run(duration);
 assert(w.frames.length>100,'no frames');
 clean(w);return w;
}
function clean(w){
 assert(!w.errors.length&&!w.glErrors.length,JSON.stringify([w.errors.slice(0,2),w.glErrors.slice(0,2)]));
 const state=w.api.status().pipeline;
 assert(state.queued<=5&&state.depth<=4,'unbounded queue');
 assert(state.messages<=state.checked*24,'message cap');
 for(let i=1;i<w.frames.length;i++)assert(w.frames[i].t>=w.frames[i-1].t,'clock reversed');
}
verify('regular, fast, alternating hits and retries',()=>{
 const w=cycle(create({interfere:true}));const r=w.api.status().pipeline;
 assert(r.early>0&&r.checked>0&&r.activeChannel);assert(w.ctx.stats.max<=3);
 assert(w.frames.length>3000);
});
verify('off, menu, steady frames, controlled uncap and target leave the quick channel idle',()=>{
 for(const mode of [{},{menu:60},{steady:true,locked:true},{...regular,ctl:true},{...regular,target:550},{...regular,target:144}]){
  const w=cycle(create(),mode,2250);assert.equal(w.ctx.stats.sent,0,JSON.stringify(mode));assert.equal(w.ctx.stats.ready,1);
 }
});
verify('missing or blocked local channel falls back to a timer',()=>{
 for(const opt of [{none:true},{noCrypto:true},{second:true},{block:true},{noPost:true},{failsLater:true},{silent:true}]){
  const w=cycle(create(opt)),p=w.api.status().pipeline;
  if(!opt.silent)assert(p.unavailable,JSON.stringify(opt));
  w.api.set({locked:true,uncap:false});w.run(75);
  assert.equal(w.ctx.stats.opened,w.ctx.stats.closed);clean(w);
 }
});
verify('one ready notice per worker and no crash on blocked notice',()=>{
 const w=cycle(create());assert.equal(w.ctx.stats.ready,1);
 for(let n=0;n<10;n++){w.api.set({uncap:!!(n%2),locked:true});w.run(36)}
 assert.equal(w.ctx.stats.ready,1);clean(w);
 const v=cycle(create({noPost:true}));assert.equal(v.ctx.stats.ready,0);assert(v.frames.length>100);
});
verify('silent then recovering delivery cannot trap draws in delayed submissions',()=>{
 const mode={},w=cycle(create(mode)),p=w.api.status().pipeline;
 assert(p.early>0);mode.silent=true;
 const n=w.frames.length;w.run(1200);const u=w.frames.length,miss=w.api.status().pipeline;
 assert(u-n>1200,'stalled after channel stopped');assert(miss.early-p.early<=3);
 mode.silent=false;w.run(1200);const after=w.api.status().pipeline;
 assert(after.early>miss.early+12);assert(w.frames.length-u>1200);clean(w);
});
verify('delivery delay, repeated wakeups and a moving GPU budget',()=>{
 for(const ms of [.028,.12,.56,1.4,3.7,18]){
  const mode={delay:ms},w=cycle(create(mode));
  for(const speed of [.12,.4,.78,2.3,7,.17]){
   w.setGpu(speed);const n=w.frames.length;w.run(370);assert(w.frames.length-n>10);clean(w);
  }
  w.api.set({locked:true,target:120});w.run(250);
  assert.equal(w.ctx.stats.opened,w.ctx.stats.closed);clean(w);
 }
});
verify('stale messages after pause or background do not restart an uncapped loop',()=>{
 const w=cycle(create({delay:.84}));assert(w.ctx.stats.sent>0);
 for(let i=0;i<18;i++){
  w.api.set({...regular,background:true});const n=w.frames.length;w.run(145);
  assert(w.frames.length-n<=2);assert.equal(w.ctx.stats.opened,w.ctx.stats.closed);
  w.api.set(regular);const m=w.frames.length;w.run(170);assert(w.frames.length-m>30);
  w.api.set({locked:false,menu:60});const d=w.frames.length;w.run(170);assert(w.frames.length-d<=13);w.api.set(regular);w.run(190);
 }
 clean(w);
});
verify('no double deletion when switching modes with work queued',()=>{
 const w=cycle(create());for(let i=0;i<20;i++){
  for(const opt of [{...regular,ctl:true},regular,{...regular,target:420},{locked:true,steady:true},regular]){
   w.api.set(opt);w.run(33+i);clean(w);
  }
 }
});
verify('fast and slow GPUs and blocked fences recover',()=>{
 const w=cycle(create());w.setGpu(8);w.run(800);
 assert(w.api.status().pipeline.depth<=2);w.setGpu(.2);w.run(800);clean(w);
 const f=w.frames.length;w.jam=true;w.run(170);assert(w.frames.length-f<15);
 w.jam=false;w.run(1400);assert(w.frames.length-f>100);clean(w);
});
verify('lost context, invalid sync and missing fence fail safely',()=>{
 for(const kind of ['lost','invalid','noFence']){
  const w=cycle(create());w[kind]=true;w.run(340);w[kind]=false;
  const n=w.frames.length;w.run(760);assert(w.frames.length>n+30,kind);clean(w);
 }
});
verify('no fast polling on sustained slow scenes',()=>{
 const w=cycle(create(),regular,2300);w.setGpu(4.8);w.run(1000);
 const n=w.ctx.stats.sent;w.run(1200);assert(w.ctx.stats.sent===n);clean(w);
});
verify('coarse clocks, jitter, different refresh and delayed presentation',()=>{
 for(const P of [1000/60,1000/90,1000/144,1000/165,1000/240,1000/320,1000/480]){
  const w=cycle(create({},{P,timerMin:10,jitter:.2,acks:1}),regular,2200);
  const n=w.frames.length;w.run(650);assert(w.frames.length>n+15);clean(w);
 }
});
console.log(passed,'groups passed');
