// Optional browser suite. The fixtures, settings menu, clients and module are synthetic.
// Every request is answered in memory. The renderer upload test uses a private WebGL 2 canvas.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {chromium}=require(process.env.SCO_PLAYWRIGHT || 'playwright');
const {runUpload,getHook}=require('./test-transfer.cjs');
const file=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../candidate.user.js');
const body=fs.readFileSync(file,'utf8');
const markup='<!doctype html><meta charset="utf-8"><body><div id="corner-buttons"><button class="ss_button btn_blue"><i class="fas fa-cog"></i></button></div><section id="settings"><div id="settings_misc" class="settings-columns">'+
 '<div class="f_col settings-misc-first"></div><div class="f_col"><select id="pickLanguage"></select></div></div>'+
 '<div class="grid-column-3-eq"><button class="btn_green">Confirm</button><button class="btn_red">Cancel</button></div></section>'+
 '<div id="healthHp"></div><div id="score"></div><div id="killTicker"></div><div id="ping"></div>'+
 '<div id="crosshairContainer"><div id="crosshair0"></div></div><div id="shotReticleContainer"></div><canvas id="spare"></canvas>';
let passed=0;
const check=(v,what)=>{assert.ok(v,what);console.log('PASS',++passed,what)};
async function suite(){
 try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
 const browser=await chromium.launch({headless:true,executablePath:process.env.SCO_BROWSER||undefined,
  args:['--mute-audio','--host-resolver-rules=MAP * ~NOTFOUND','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing']});
 const errors=[];
 async function scenario(setup,fn){
  const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:1200,height:720}});
  try {
   await ctx.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin!=='https://fixture.invalid')return r.abort();
    if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:markup});
    if(u.pathname.endsWith('.js'))return r.fulfill({contentType:'text/javascript',body:
     'postMessage(["ready",self.location.protocol]); self.onmessage=e=>postMessage(e.data);'});
    return r.abort();
   });
   const p=await ctx.newPage();
   p.setDefaultTimeout(6500);
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('https://fixture.invalid/');
   await p.evaluate(()=>{window.nativeHooks={worker:Worker,ctx:HTMLCanvasElement.prototype.getContext,raf:requestAnimationFrame};});
   if(setup)await p.evaluate(setup);
   await p.addScriptTag({content:body});
   await fn((f,a)=>p.evaluate(f,a),p);
  } finally{await ctx.close()}
 }
 try{
  await scenario(()=>{
   localStorage.ssIndianOptimization=JSON.stringify({bad:1,scale:120,menuFps:7,targetFps:1.5e4,saver:"bad",antiAliasing:"none",cleanupMb:1,uncapFps:true});
   localStorage.capFramerate='true';localStorage.ssPerfBoost='legacy';window.written=[];
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(...a){written.push(a[0]);return set.apply(this,a)};
  },async(ev,p)=>{
   const a=await ev(()=>ssIndianOptimization.settings());
   check(!('bad' in a)&&Object.keys(a).length===24&&a.scale===100&&a.targetFps===1000&&a.menuFps===30&&a.saver&&a.cleanupMb===300&&a.antiAliasing==='game','Checked settings types, bounds and unknown keys');
   check(await ev(()=>ssIndianOptimization.status().gameCap&&!ssIndianOptimization.status().capSuspended&&!document.querySelector('[data-sco]')),'Native cap unchanged and panel built only on demand');
   await p.click('#ss-indian-optimization-fps');
   check(await ev(()=>ssIndianOptimization.status().panelOpen&&document.querySelector('[data-sco=uncapFps]').checked&&!document.querySelector('#settings [data-sco]')),'FPS square opens separate panel with saved Uncap preference');
   await p.addScriptTag({content:body});
   check(await ev(()=>document.querySelectorAll('[data-sco]').length===24&&ssModMenuQueue.length===1&&ssModMenuQueue[0].id==='indian-optimization'),'Duplicate installs and menu registration');
   check(await ev(()=>{const copy=ssIndianOptimization.settings();copy.scale=80;return ssIndianOptimization.settings().scale===100}),'Settings snapshots cannot mutate saved state');
   check(await ev(()=>{
    const el=s=>document.getElementById('ss-indian-optimization-'+s), initially=JSON.stringify(ssIndianOptimization.settings());
    el('noSplats').click();el('idlePad').click();
    const preset=el('presets');
    for(const [name,scale,aa,hidden] of [['Native',100,'game',false],['Balanced',0,'light',false],['Fast',75,'off',true],['Lowest',50,'off',true]]){
     preset.value=name;preset.dispatchEvent(new Event('change',{bubbles:true}));
     if(Number(el('scale').value)!==scale||el('antiAliasing').value!==aa||el('noShadows').checked!==hidden||
       !el('noSplats').checked||el('idlePad').checked||!el('uncapFps').checked||el('targetFps').value!=='1000')return false;
    }
    el('cancel').click();if(ssIndianOptimization.status().panelOpen)return false;
    el('fps').click();
    return el('scale').value==='100'&&!el('noSplats').checked&&el('idlePad').checked&&JSON.stringify(ssIndianOptimization.settings())===initially&&!written.length;
   }),'Four 3D presets affect only their three draft values, Cancel restores choices');
   check(await ev(()=>{ssIndianOptimization.set({targetFps:0,scale:58,cleanupMb:0});return written.join()==="ssIndianOptimization"&&ssIndianOptimization.settings().scale===60&&localStorage.ssPerfBoost==='legacy'&&localStorage.capFramerate==='true'}),'One private storage key, no game or legacy writes');
   check(await ev(()=>{ssModMenuQueue[0].disable();ssIndianOptimization.stop();return !ssIndianOptimization.status().running&&!document.querySelector('[data-sco]')&&Worker===nativeHooks.worker&&HTMLCanvasElement.prototype.getContext===nativeHooks.ctx&&requestAnimationFrame===nativeHooks.raf}),'Stop twice restores originals and removes settings');
   check(await ev(()=>{ssIndianOptimization.start();ssModMenuQueue[0].enable();return ssIndianOptimization.status().running&&ssModMenuQueue[0].openSettings()&&document.querySelectorAll('[data-sco]').length===24}),'Safe restart');
   check(await ev(()=>{
    const c=document.getElementById('spare'),gl=c.getContext('webgl2');
    return gl&&gl.getError()===0&&!Object.hasOwn(gl,'bufferData')&&!Object.hasOwn(c,'width')&&ssIndianOptimization.status().renderer==='waiting';
   }),'Unrelated WebGL 2 canvas untouched');
   check(await ev(()=>{
    const inner=Worker,custom=class extends inner{};
    window.Worker=custom;ssIndianOptimization.stop();ssIndianOptimization.start();ssIndianOptimization.stop();return Worker===custom;
   }),'Wrappers installed after this script stay in place');
   const frame=await p.evaluateHandle(()=>{const f=document.createElement('iframe');document.body.append(f);return f});
   const sub=await frame.asElement().contentFrame();await sub.addScriptTag({content:body});
   check(await sub.evaluate(()=>typeof window.ssIndianOptimization==='undefined'),'No frame injection');
   const code=getHook(body);
   for(const seed of [432611,701063]){
    const r=await ev(runUpload,{code,seed,real:true,n:384});
    check(r.hits===381&&r.calls===384&&r.bytes>3000000,'WebGL range and byte readback after memory growth '+seed+' ('+r.bytes+' bytes)');
   }
  });
  await scenario(()=>{localStorage.ssIndianOptimization='{"broken";'},async ev=>{
   check(await ev(()=>ssIndianOptimization.settings().scale===100&&!ssIndianOptimization.settings().uncapFps),'Corrupt JSON uses full-quality defaults');
   check(await ev(()=>{ssIndianOptimization.set({menuFps:50});return ssIndianOptimization.status().persistent&&JSON.parse(localStorage.ssIndianOptimization).menuFps===50}),'Corrupt settings recover on save');
  });
  await scenario(()=>{Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError')}})},async ev=>{
   check(await ev(()=>{ssIndianOptimization.set({uncapFps:true});return ssIndianOptimization.settings().uncapFps&&!ssIndianOptimization.status().persistent&&ssIndianOptimization.openSettings()&&!document.querySelector('.io-note').hidden}),'Blocked storage keeps the session usable');
  });
  await checkPanel(scenario);
  await scenario(()=>{window.SSB_VERSION="7.7.0"},async ev=>{
   check(await ev(()=>{ssIndianOptimization.start();const s=ssIndianOptimization.status();return !s.running&&s.conflict==="Better HUD"&&!window.ssModMenuQueue&&Worker===nativeHooks.worker&&!document.querySelector('[data-sco]')}),'Better HUD first');
  });
  await scenario(()=>{window.ssPerfBoost={status:()=>({running:true})}},async ev=>{
   check(await ev(()=>!ssIndianOptimization.status().running&&ssIndianOptimization.status().conflict==="Performance Boost"&&Worker===nativeHooks.worker),'Performance Boost first');
  });
  await scenario(null,async(ev,p)=>{
   check(await ev(()=>{window.ssModMenu={unregister:id=>window.removed=id};window.__ssbSettings={};const w=new Worker('/rust/worker.js',{type:'module'});w.terminate();const s=ssIndianOptimization.status();return !s.running&&s.conflict==='Better HUD'&&removed==='indian-optimization'&&Worker===nativeHooks.worker}),'Better HUD later, prior to worker construction');
  });
  await scenario(()=>{window.started=[];window.Worker=class{constructor(url,opt){started.push([String(url),opt?.type])}}},async ev=>{
   check(await ev(()=>{
    new Worker('/rust/worker.js');new Worker('/rust/worker.js',{type:'classic'});new Worker('https://unrelated.invalid/rust/worker.js',{type:'module'});new Worker('/not/rust/worker.js',{type:'module'});
    return started.length===4&&started.every(a=>!a[0].startsWith('blob:'))&&ssIndianOptimization.status().renderer==='waiting';
   }),'Other origins, other paths and classic workers pass through');
  });
  await scenario(()=>{window.BroadcastChannel=undefined},async ev=>{
   check(await ev(()=>{const w=new Worker('/rust/worker.js',{type:'module'});w.terminate();return Worker===nativeHooks.worker&&!ssIndianOptimization.status().hooked}),'Missing channel support leaves the worker untouched');
  });
  await scenario(()=>{window.created=[];const ctor=Worker;window.Worker=class extends ctor{constructor(url,opt){created.push(String(url));if(String(url).startsWith('blob:'))throw Error('blocked');super(url,opt)}}},async ev=>{
   check(await ev(()=>{const w=new Worker('/rust/worker.js',{type:'module'});w.terminate();return created.length===2&&created[1]==='/rust/worker.js'&&!ssIndianOptimization.status().hooked}),'Blocked Blob startup retries the original module exactly once');
  });
  await checkRenderer(scenario);
  await checkFrameLimit(scenario);
  await checkUncapStartup(scenario);
  await checkClient(scenario);
  assert.deepEqual(errors,[]);
  console.log('PASS',passed,'browser checks, zero page exceptions');
 }finally{await browser.close()}
}
async function checkPanel(scenario) {
 const id=k=>'#ss-indian-optimization-'+k;
 await scenario(()=>{
  localStorage.ssShowchakra=JSON.stringify({scale:75,menuFps:65,hud:false,bad:1});
  window.gameForm=document.getElementById('settings').outerHTML;
  window.keys=[];
  for(const type of ['keydown','keyup'])document.addEventListener(type,e=>keys.push(type+':'+e.key));
 },async(ev,p)=>{
  const saved=()=>ev(()=>ssIndianOptimization.settings());
  const open=()=>p.click(id("fps"));
  const visible=()=>p.locator(id('panel')+'[open]').count();
  const initial=await saved();
  check(initial.scale===75&&initial.menuFps===65&&!initial.hud&&!('bad' in initial)&&await ev(()=>!localStorage.ssIndianOptimization),'Preview settings imported without writing storage');
  check(await ev(()=>ssModMenuQueue[0].name==='Indian Optimization'&&ssModMenuQueue[0].version==='1.0.2'&&
   document.querySelectorAll('#corner-buttons > button[aria-haspopup=dialog] svg path').length===1),'One accessible FPS graphic in the original toolbar');
  await p.focus(id('fps'));await p.keyboard.press('Enter');
  check(await visible()&&await ev(()=>keys.length===0),'Keyboard shortcut button contains Enter without opening game chat');
  check(await p.getByRole('dialog',{name:'Indian Optimization'}).count()===1&&await p.getByRole('tab').count()===4,'Named modal with four sections');
  check(await ev(()=>document.querySelectorAll('[data-sco]').length===24&&
   [...document.querySelectorAll('[data-sco]')].every(e=>Object.hasOwn(ssIndianOptimization.settings(),e.dataset.sco)&&!!e.getAttribute('aria-label')&&document.getElementById(e.getAttribute('aria-describedby')))),'Every option has a label and description');
  await p.click(id('uncapFps'));await p.fill(id('targetFps'),'155');
  check(await p.isDisabled(id('steadyFrames'))&&await p.isDisabled(id('earlyGpu'))&&!(await p.isDisabled(id('controlledUncap'))),'Frame timing dependencies');
  await p.fill(id('targetFps'),'');await p.keyboard.press('Tab');
  check(!await p.isDisabled(id('earlyGpu')),'Clearing the FPS target releases early GPU checks');
  await p.click(id('controlledUncap'));
  check(await p.isDisabled(id('earlyGpu')),'Controlled Uncap takes priority over early checks');
  await p.click(id('tab-fps'));await p.keyboard.press('ArrowRight');
  check(await p.isVisible(id('page-3d'))&&await ev(()=>document.activeElement.getAttribute('aria-selected')==='true'),'Keyboard navigation moves the active tab');
  await p.selectOption(id('presets'),'Fast');
  await p.selectOption(id('scale'),'70');
  check(await p.inputValue(id('presets'))===''&&await p.isVisible('.io-note'),'Custom 3D profile and reload notice');
  await p.click(id('tab-effects'));await p.click(id('noSplats'));await p.click(id('noParticles'));
  check(await p.isDisabled(id('noYolk'))&&await p.isChecked(id('noYolk')),'Group switch covers per-effect choices');
  await p.click(id('noParticles'));
  check(await p.isChecked(id('noSplats'))&&!await p.isChecked(id('noYolk')),'Individual effects restored');
  await p.click(id('tab-efficiency'));await p.click(id('saver'));
  check(await p.isDisabled(id('cleanupMb')),'Disabling the saver disables the cleanup size');
  await p.keyboard.press('Escape');
  check(!await visible()&&await ev(()=>document.activeElement.id==='ss-indian-optimization-fps'&&keys.length===0&&document.getElementById('settings').outerHTML===gameForm),'Escape returns focus without leaking keyboard events or editing game settings');
  assert.deepEqual(await saved(),initial);
  await open();await p.click(id('uncapFps'));await p.fill(id('menuFps'),'144');
  await p.click(id('tab-3d'));await p.selectOption(id('presets'),'Fast');
  await p.focus(id('apply'));await p.keyboard.press('Enter');
  check(await ev(()=>keys.length===0),'Keyboard Apply contains both halves of Enter');
  const applied=await saved();
  check(!await visible()&&applied.menuFps===144&&applied.uncapFps&&applied.scale===75&&applied.noShadows&&applied.antiAliasing==='off'&&
   await ev(()=>JSON.parse(localStorage.ssShowchakra).menuFps===65&&JSON.parse(localStorage.ssIndianOptimization).menuFps===144),'Apply saves across sections and preserves preview storage');
  await open();await p.click(id('reset'));await p.click(id('close'));
  assert.deepEqual(await saved(),applied);
  await open();await p.click(id('reset'));await p.mouse.click(2,2);
  check(!await visible()&&(await saved()).menuFps===144,'X and backdrop discard a reset');
  await open();await p.click(id('reset'));await p.click(id('apply'));
  const reset=await saved();
  check(reset.menuFps===0&&reset.scale===100&&reset.hud&&!reset.uncapFps&&!reset.noShadows,'Reset changes only this optimizer after Apply');
  await ev(()=>{const row=document.querySelector('#corner-buttons');row.replaceWith(row.cloneNode(true))});
  await p.waitForTimeout(1150);
  await open();
  check(await visible()&&await p.locator(id('fps')).count()===1,'Cloned toolbar receives a single working button');
  await ev(()=>ssModMenuQueue[0].disable());
  check(!await visible()&&!await p.locator(id('fps')).count()&&!await p.locator(id('style')).count()&&await ev(()=>document.getElementById('settings').outerHTML===gameForm),'Disable removes button, dialog and CSS without changing game Settings');
 });
 await scenario(()=>{localStorage.ssShowchakra='{"menuFps":90}';localStorage.ssIndianOptimization='{"menuFps":120}'},async ev=>{
  check(await ev(()=>ssIndianOptimization.settings().menuFps===120),'New settings always take precedence');
 });
 await scenario(()=>{window.ssShowchakra={status:()=>({running:true})}},async ev=>{
  check(await ev(()=>!ssIndianOptimization.status().running&&!ssIndianOptimization.status().buttonAttached&&Worker===nativeHooks.worker),'Old preview detected before installing hooks');
 });
}
async function checkRenderer(scenario){
 await scenario(()=>{window.urls=[];window.released=[];
  const make=URL.createObjectURL.bind(URL),drop=URL.revokeObjectURL.bind(URL);
  URL.createObjectURL=b=>{const url=make(b);urls.push(url);return url};
  URL.revokeObjectURL=u=>{released.push(u);return drop(u)};
 },async(ev,p)=>{
  const first=await ev(async()=>{
   window.one=new Worker(new URL('/rust/worker.js?version=1',location.href),{type:'module'});
   const a=ssIndianOptimization.inspect();ssIndianOptimization.set({scale:70,menuFps:45,noBulletSplats:true});
   const status=await a;return status?.settings;
  });
  check(first!==null&&await ev(async()=>{const s=await ssIndianOptimization.inspect();return s.settings.share===.7&&s.settings.menu===45&&s.settings.puffs&&ssIndianOptimization.status().renderer==='worker'}),'Changes during worker startup survive handshake');
  check(await ev(()=>urls.length===2&&released.length===2&&urls.every(x=>released.includes(x))),'Bootstrap module URLs revoked after readiness');
  check(await ev(async()=>{const a=ssIndianOptimization.inspect(),b=ssIndianOptimization.inspect(),s=await a;s.settings.share=100;return a===b&&ssIndianOptimization.status().details.settings.share===.7}),'Concurrent inspections share one request and cannot mutate state');
  check(await ev(async()=>{
   window.two=new Worker('/rust/worker.js',{type:'module'});ssIndianOptimization.stop();ssIndianOptimization.stop();
   await new Promise(r=>setTimeout(r,240));
   return !ssIndianOptimization.status().running&&await ssIndianOptimization.inspect()===null&&urls.length===released.length&&!Object.hasOwn(Object.prototype,'onEngineFn');
  }),'Stop during replacement startup releases the listener and bootstrap modules');
  check(await ev(async()=>{
   ssIndianOptimization.start();const s=await ssIndianOptimization.inspect();return s?.settings.enabled&&s.settings.share===.7;
  }),'Reconnect to existing worker on restart');
  check(await ev(async()=>{
   const q=ssIndianOptimization.inspect();ssIndianOptimization.stop();const r=await q;return r===null;
  }),'Stopping resolves outstanding inspections');
  await ev(()=>{one.terminate();two.terminate()});
 });
 await scenario(()=>{localStorage.ssIndianOptimization=JSON.stringify({scale:75,uncapFps:true});window.savedBitmap=createImageBitmap},async(ev,p)=>{
  check(await ev(()=>{
   const c=document.createElement('canvas');c.id="rustCanvas";document.body.append(c);const gl=c.getContext('webgl2');
   c.width=1200;c.height=640;const s=ssIndianOptimization.status();window.canvas=c;
   return s.renderer==='page'&&gl.drawingBufferWidth===900&&gl.drawingBufferHeight===480;
  }),'Page fallback controls only the main game canvas');
  check(await ev(async()=>{
   const t=requestAnimationFrame(()=>{});cancelAnimationFrame(t);ssIndianOptimization.stop();
   return t>=0&&window.requestAnimationFrame===nativeHooks.raf&&window.createImageBitmap===savedBitmap&&canvas.width===1200&&canvas.height===640
  }),'Page stop restores native dimensions, bitmap and frame functions');
  check(await ev(async()=>{
   ssIndianOptimization.start();const s=await ssIndianOptimization.inspect();return s.settings.share===.75&&canvas.width===900&&canvas.height===480;
  }),'Page resume without repeated reduction');
  const restored=await ev(async()=>{
   const gl=canvas.getContext('webgl2'),lose=gl.getExtension('WEBGL_lose_context');
   if(!lose)return 'not provided';
   gl.enable(gl.DEPTH_TEST);gl.clearColor(.75,.5,.25,1);gl.viewport(21,14,123,86);
   const state=await new Promise(resolve=>{
    const id=setTimeout(()=>resolve('timeout'),4500);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>lose.restoreContext(),130)},{once:true});
    canvas.addEventListener('webglcontextrestored',()=>{clearTimeout(id);resolve('ok')},{once:true});
    lose.loseContext();
   });
   if(state!=='ok')return state;
   gl.enable(gl.DEPTH_TEST);gl.clearColor(.75,.5,.25,1);gl.viewport(21,14,123,86);
   return {depth:gl.isEnabled(gl.DEPTH_TEST),color:gl.getParameter(gl.COLOR_CLEAR_VALUE)[0],viewport:gl.getParameter(gl.VIEWPORT)[0],error:gl.getError()};
  });
  if(restored==='not provided')console.log('SKIP context restoration, extension unavailable');
  else check(restored.depth&&restored.color===.75&&restored.viewport===21&&!restored.error,'Restored WebGL state is fresh '+JSON.stringify(restored));
 });
}
async function checkFrameLimit(scenario) {
 await scenario(()=>{
  localStorage.capFramerate='true';
  localStorage.ssIndianOptimization='{"uncapFps":true}';
 },async ev=>{
  const setup=await ev(async()=>{
   window.testWorker=new Worker('/rust/worker.js',{type:'module'});
   await ssIndianOptimization.inspect();
   window.limits=[];
   class LocalRendererClient {
    updateHud(){} onEngine(){} el(){} pollPad(){} isLocked(){}
   }
   window.testClient=new LocalRendererClient();
   testClient.link={canvas:{id:'rustCanvas'},send:([kind,value])=>limits.push([kind,value])};
   testClient.onEngineFn=()=>{};
   window.setLock=locked=>{
    Object.defineProperty(document,'pointerLockElement',{value:locked?document.body:null,configurable:true});
    document.dispatchEvent(new Event('pointerlockchange'));
   };
   window.setHidden=hidden=>{
    Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
   };
   return ssIndianOptimization.status();
  });
  check(setup.client&&setup.gameCap&&!setup.capSuspended,'Frame cap is preserved outside play');
  check(await ev(async()=>{
   setLock(true);setLock(true);
   const info=await ssIndianOptimization.inspect();
   return info.settings.locked&&info.settings.uncap&&ssIndianOptimization.status().capSuspended&&
    !ssIndianOptimization.openSettings()&&JSON.stringify(limits)==='[["halfRate",false]]';
  }),'Uncap only signals the local renderer once on lock');
  check(await ev(()=>{
   setHidden(true);setHidden(false);setLock(false);
   return !ssIndianOptimization.status().capSuspended&&JSON.stringify(limits.map(a=>a[1]))==='[false,true,false,true]';
  }),'Page hide, return and unlock restore the requested pacing');
  check(await ev(()=>{
   setLock(true);ssIndianOptimization.set({uncapFps:false});ssIndianOptimization.set({uncapFps:true});
   ssIndianOptimization.stop();ssIndianOptimization.stop();
   return limits.every(([key])=>key==='halfRate')&&JSON.stringify(limits.slice(4).map(a=>a[1]))==='[false,true,false,true]'&&
    localStorage.capFramerate==='true'&&!ssIndianOptimization.status().capSuspended;
  }),'Switching off or stopping during play restores the game cap without storage changes');
 });
}
// Simulate startup edits before the worker has subscribed, a late renderer link,
// and a replacement renderer. No online game or real mouse capture is used.
async function checkUncapStartup(scenario) {
 await scenario(()=>{
   localStorage.capFramerate='true';
   localStorage.ssIndianOptimization=JSON.stringify({uncapFps:false,targetFps:120,controlledUncap:true});
 },async ev=>{
   const first=await ev(async()=>{
    const api=ssIndianOptimization;
    window.limits=[];
    window.setLocked=v=>{
      Object.defineProperty(document,'pointerLockElement',{configurable:true,value:v?document.body:null});
      document.dispatchEvent(new Event("pointerlockchange"));
    };
    window.FixtureClient=class {
     updateHud(){} pollPad(){} onEngine(){} el(){} isLocked(){return true}
    };
    window.makeLink=id=>({canvas:{id:"rustCanvas"},send:([name,v])=>limits.push([id,name,v])});
    window.firstWorker=new Worker('/rust/worker.js',{type:'module'});
    const early=api.inspect();
    window.firstClient=new FixtureClient();
    firstClient.onEngineFn=()=>{};
    api.set({uncapFps:true,controlledUncap:false,targetFps:0});
    firstClient.link=makeLink(1);
    setLocked(true);
    const r=await early;
    return [r?.settings.uncap,r?.settings.locked,r?.pipeline.enabled,api.status().capSuspended,limits.slice()];
   });
   check(first.slice(0,4).every(Boolean)&&JSON.stringify(first[4])==='[[1,"halfRate",false]]','Plain Uncap survives edits and late client link while the worker starts');
   check(await ev(async()=>{
    const api=ssIndianOptimization;
    api.set({targetFps:240});const a=await api.inspect();
    api.set({targetFps:0,controlledUncap:true});const b=await api.inspect();
    api.set({controlledUncap:false});const c=await api.inspect();
    return a.settings.target===240&&!a.pipeline.enabled&&b.settings.ctl&&!b.pipeline.enabled&&c.pipeline.enabled&&limits.length===1;
   }),'Switching between target, controlled and plain Uncap preserves the native cap override');
   check(await ev(async()=>{
    const api=ssIndianOptimization;
    window.nextWorker=new Worker('/rust/worker.js',{type:'module'});
    const wait=api.inspect();
    const old=firstClient.updateHud;
    window.nextClient=new FixtureClient();
    nextClient.link=makeLink(2);
    nextClient.onEngineFn=()=>{};
    const s=await wait;
    const ok=api.status().capSuspended&&s?.pipeline.enabled&&old===nextClient.updateHud&&!Object.hasOwn(Object.prototype,'onEngineFn');
    setLocked(false);setLocked(false);
    return ok&&JSON.stringify(limits)==='[[1,"halfRate",false],[1,"halfRate",true],[2,"halfRate",false],[2,"halfRate",true]]';
   }),'A new renderer releases the prior override and uses its own link without double wrapping');
   check(await ev(async()=>{
    firstWorker.terminate();
    ssIndianOptimization.stop();ssIndianOptimization.start();setLocked(true);const s=await ssIndianOptimization.inspect();
    ssIndianOptimization.stop();nextWorker.terminate();
    return s.pipeline.enabled&&JSON.stringify(limits.slice(4))==='[[2,"halfRate",false],[2,"halfRate",true]]'&&
     localStorage.capFramerate==='true'&&!Object.hasOwn(Object.prototype,'onEngineFn');
   }),'Restarting on the same renderer reuses the current link and releases it on stop');
 });
}
async function checkClient(scenario){
 await scenario(()=>{
  class Sound {
   static setNodePosition(){window.positions++}
   update(){Sound.setNodePosition(this.node,this.pos)}
   constructor(){this.node={};this.pos={x:20,y:0,z:0}}
  }
  window.sound=new Sound();window.positions=0;
  window.BAWK={position:{x:0,y:0,z:0},children:[sound],setPosition(p){this.position=p;this.moves=(this.moves||0)+1},setOrientation(p){this.dir=p},addChild(c){this.children.push(c)}};
 },async(ev,p)=>{
  await ev(()=>{
   const c=document.createElement('canvas');c.id="rustCanvas";document.body.append(c);c.getContext('webgl2');
   const el=document.getElementById.bind(document);
   window.unrelated={};unrelated.onEngineFn=73;
   class Display {
    constructor(){this.shown=new Map();this.paused=false;this.padOn=false;this.counts=0;this.pads=0;this.updates=[];
     this.host={teamColors:{text:['white','red']},loc:()=> 'beat',countPing:()=>this.counts++};this.onEngineFn=()=>{}}
    onEngine(){} isLocked(){return true} el(k){return el(k)}
    pollPad(){this.pads++}
    updateHud(m,at,dt,frames){this.updates.push([m.n,dt,frames])}
    className(id,k){el(id).className=k}
    text(id,s){const k='text:'+id;if(this.shown.get(k)!==s){this.shown.set(k,s);el(id).innerText=s}}
    style(id,k,v){el(id).style[k]=v}
    updateHealth(h){el('healthHp').innerText=h}
    displayName(x){return x.name}
    addKillText(){throw Error("fallback ticker")}
    onPing(v){this.host.countPing(v)}
   }
   window.client=new Display();Object.defineProperty(document,'pointerLockElement',{configurable:true,value:c});
  });
  check(await ev(()=>unrelated.onEngineFn===73&&Object.keys(unrelated).includes("onEngineFn")&&!Object.hasOwn(Object.prototype,"onEngineFn")&&ssIndianOptimization.status().client),'Observe one matching client without consuming unrelated assignments');
  check(await ev(()=>{
   for(let n=1;n<=6;n++)client.updateHud({inPlay:true,n,scoped:n===6},10*n,n,1);
   return JSON.stringify(client.updates)===JSON.stringify([[1,1,1],[2,2,1],[6,18,4]]);
  }),'Urgent scope change preserves frame and elapsed-time totals');
  check(await ev(async()=>{
   for(let n=7;n<=10;n++)client.updateHud({inPlay:true,n,scoped:true},10*n,n,1);
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   return client.updates.reduce((n,x)=>n+x[1],0)===55&&client.updates.reduce((n,x)=>n+x[2],0)===10&&client.updates.at(-1)[0]===10
  }),'Deferred HUD work preserves the latest state and all timings');
  check(await ev(()=>{
   client.onPing(90);client.onPing(90);client.onPing(95);client.onPing(165);client.onPing(233);
   return client.counts===5&&client.el('ping').textContent==='233ms'&&client.el('ping').style.color==='rgb(255, 0, 0)';
  }),'Deduplicating ping never drops game samples');
  check(await ev(()=>{
   for(let k=0;k<9;k++)client.addKillText({name:'<b>Test'+k,team:1},{name:'B & B',team:0});
   const ticker=client.el('killTicker');
   return ticker.querySelectorAll('br').length===5&&ticker.querySelectorAll('span').length===10&&!ticker.querySelector('b')&&!ticker.textContent.includes('Test3')&&ticker.textContent.includes('Test8');
  }),'Bounded plain-text kill display preserves the last five events');
  check(await ev(()=>{
   client.style('shotReticleContainer','width','2.3332vh');client.style('crosshair0','transform','rotate(0deg) translateY(calc(1.9951vh + 0.12em))');
   const old=client.el('crosshair0').style.transform;
   client.el('crosshairContainer').hidden=true;client.style('crosshair0','transform','rotate(0deg) translateY(calc(2.1vh + 0.12em))');
   return client.el('shotReticleContainer').style.width==='2.33vh'&&old.includes('2vh')&&client.el('crosshair0').style.transform===old;
  }),'Reticle rounding and hidden-arm skips');
  check(await ev(()=>{
   client.updateHealth(67);const h=client.el('healthHp');const prev=h.firstChild;client.updateHealth(67);
   const ok=h.firstChild===prev&&h.textContent==='67';client.updateHealth(66);return ok&&h.textContent==='66';
  }),'Health label preserves unchanged nodes');
  check(await ev(()=>{
   client.text('score',7);const next=document.createElement('div');next.id='score';client.el('score').replaceWith(next);client.text('score',7);return next.textContent==='7';
  }),'Replacement HUD elements receive their initial values');
  check(await ev(()=>{
   ssIndianOptimization.set({hud:false});client.text("score",10);ssIndianOptimization.set({hud:true});client.text('score',12);
   ssIndianOptimization.set({hud:false});client.text('score',10);
   const ok=!Object.hasOwn(client.el('healthHp'),'innerText')&&client.el("score").textContent==="10";ssIndianOptimization.set({hud:true});return ok;
  }),'Native caches resume correctly after switching');
  check(await ev(()=>{
   client.pollPad();client.pollPad();window.dispatchEvent(new Event("gamepadconnected"));client.pollPad();client.pollPad();
   return client.pads===3;
  }),'Idle polling stops immediately on a controller connection');
  check(await ev(()=>{
   BAWK.setPosition({x:0,y:0,z:0});BAWK.setPosition({x:.001,y:0,z:0});
   for(let i=0;i<8;i++){sound.pos.x++;sound.update()}
   return BAWK.moves===1&&positions===2;
  }),'Repeated listener and distant sound work reduced');
  check(await ev(()=>{
   ssIndianOptimization.set({audio:false});BAWK.setPosition({x:0,y:0,z:0});for(let i=0;i<5;i++)sound.update();
   return positions===7&&BAWK.moves===2&&!ssIndianOptimization.status().audio;
  }),'Audio toggle restores original cadence');
  check(await ev(()=>{
   client.updateHealth(50);for(let n=1;n<=8;n++)client.updateHud({n,inPlay:true},n,1,1);
   ssIndianOptimization.stop();return !Object.hasOwn(client.el('healthHp'),'innerText')&&client.updates.at(-1)[0]===8;
  }),'Shutdown drains queued HUD frames and restores properties');
 });
}
suite().catch(e=>{console.error(e.stack);process.exitCode=1});
