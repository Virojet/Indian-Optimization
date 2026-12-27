// Simulated pacing and rendering checks.
// Usage: node perf-tests.mjs   (borrows the frame simulator in timing-source.txt, runs this folder's own source)
import fs from "node:fs"; import vm from "node:vm"; import assert from "node:assert/strict"; import { fileURLToPath } from "node:url";
const here = fileURLToPath(new URL(".", import.meta.url));
const hooksText = fs.readFileSync(here + "build/src/lightweight/06b-engine-hooks.js.inc", "utf8");
const fnSrc = hooksText.slice(hooksText.indexOf("function _ehHooks("), hooksText.indexOf("    // The page side"));
const sim = fs.readFileSync(here + "timing-source.txt", "utf8");
const cut = sim.slice(sim.indexOf("function world("), sim.indexOf("function measure("));
const world = new Function("vm", "fnSrc", "assert", cut + "\nreturn world;")(vm, fnSrc, assert);
let pass = 0, fail = 0;
const test = (name, fn) => { try { const s = fn(); pass++; console.log("PASS " + name + (s ? "  [" + s + "]" : "")); } catch (e) { fail++; console.log("FAIL " + name + ": " + String(e.stack).slice(0,320)); } };
const seen = (W, ms) => { // what reaches the screen: how many refreshes each picture stays up, FPS, and input age (now - time drawn)
  const s0 = W.shown.length; W.run(ms); const S = W.shown.slice(s0), at = S.map((s, i) => s.t !== null ? i : -1).filter(i => i >= 0);
  const g = at.slice(1).map((v, i) => v - at[i]), c = {}; g.forEach(v => c[v] = (c[v] || 0) + 1);
  const top = Math.max(...Object.values(c)); return { fps: Math.round(at.length * 1000 / ms), even: top / g.length, holds: c };
};
const go = (o, c, warm = 5000, ms = 3000) => { const W = world(o); W.api.set({ locked: true, ...c }); W.start(); W.run(warm); return { W, ...seen(W, ms) }; };
const P320 = 3.125;
let r = 7; const rnd = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const busy = () => 1 + rnd() * 5.2; // 1 to 6.2 ms a picture on a 3.1 ms refresh: some fit, some don't

test("PC keeps up at 320 Hz: every refresh, same engine times as without it", () => {
  const a = go({ P: P320, gpu: .5 }, {}), b = go({ P: P320, gpu: .5 }, { steady: true });
  assert.equal(b.fps, a.fps); assert.ok(b.fps >= 319); assert.equal(b.even, 1);
  assert.deepEqual(b.W.frames.slice(-200).map(f => f.t), a.W.frames.slice(-200).map(f => f.t)); assert.equal(b.W.api.status().steady, 1);
});
test("Uneven load at 320 Hz: steady where the plain game isn't", () => {
  const a = go({ P: P320, gpu: busy }, {}), b = go({ P: P320, gpu: busy }, { steady: true });
  assert.ok(a.even < .8, "plain already even: " + a.even); assert.ok(b.even > .97, "steady " + b.even + " " + JSON.stringify(b.holds));
  return `plain ${a.fps} FPS ${(a.even * 100).toFixed(0)}% even ${JSON.stringify(a.holds)}; steady ${b.fps} FPS ${(b.even * 100).toFixed(1)}% even ${JSON.stringify(b.holds)}`;
});
for (const [hz, gpu, want] of [[320, 4.4, 160], [320, 7.5, 107], [320, 40, 0], [240, 5, 120], [144, 9, 72], [60, 20, 0], [75, 15, 0]])
  test(`${hz} Hz, ${gpu} ms a picture${want ? ": " + want + " FPS" : ": never held under about 60 FPS"}`, () => {
    const b = go({ P: 1000 / hz, gpu }, { steady: true }), hold = b.W.api.status().steady;
    assert.ok(hold * 1000 / hz <= 17.5, "hold " + hold); if (want) { assert.ok(Math.abs(b.fps - want) < 3, b.fps + " FPS"); assert.ok(b.even > .97, "even " + b.even); }
    assert.equal(b.W.errors.length, 0); return b.fps + " FPS, hold " + hold;
  });
test("Goes back to the full rate once the PC keeps up", () => {
  const b = go({ P: P320, gpu: 7.5 }, { steady: true }, 9000); assert.equal(b.W.api.status().steady, 3);
  b.W.setGpu(.5); b.W.run(30000); const s = seen(b.W, 1000); assert.ok(s.fps >= 319, s.fps + " FPS");
});
test("A rate that never holds is tried less and less often", () => {
  const W = go({ P: P320, gpu: 4.4 }, { steady: true }, 9000).W; let was = W.api.status().steady, tries = [];
  for (let i = 0; i < 1800; i++) { W.run(100); const h = W.api.status().steady; if (h < was) tries.push(W.now); was = h; }
  const waits = tries.slice(1).map((t, i) => Math.round((t - tries[i]) / 1000)); assert.ok(tries.length <= 6, tries.length + " tries in 3 min");
  assert.ok(waits.every((w, i) => !i || w > waits[i - 1]), "waits " + waits); return "waits " + waits.join(", ") + " s";
});
test("A try that fails is over in under half a second", () => {
  const W = go({ P: P320, gpu: 4.4 }, { steady: true }).W; let up = 0, n = 0; for (let i = 0; i < 6000; i++) { W.run(5); if (W.api.status().steady < 2) up++; else if (up) { n++; assert.ok(up * 5 < 500, up * 5 + " ms"); up = 0; } } assert.ok(n > 0, "never tried"); return n + " tries in 30 s";
});
test("One hitch does not lower the rate", () => { const W = go({ P: P320, gpu: .5 }, { steady: true }).W; W.setGpu(60); W.run(20); W.setGpu(.5); W.run(4000); assert.equal(W.api.status().steady, 1); });
test("Uncap FPS and Target FPS are the same with it on", () => {
  for (const c of [{ uncap: true }, { uncap: true, ctl: true }, { target: 160 }, { uncap: true, target: 400 }]) {
    const a = go({ P: P320, gpu: .6 }, c, 500, 1000), b = go({ P: P320, gpu: .6 }, { ...c, steady: true }, 500, 1000);
    assert.equal(b.W.frames.length, a.W.frames.length, JSON.stringify(c)); assert.equal(b.W.api.status().steady, 0);
  }
});
test("Switching it, locking and unlocking mid-play leaves one loop and no errors", () => {
  const W = go({ P: P320, gpu: 2, halve: true }, { steady: true }, 500, 100).W;
  for (let i = 0; i < 40; i++) { W.api.set({ locked: i % 3 > 0, steady: i % 2 > 0, uncap: i % 7 === 0, menu: i % 5 ? 0 : 60 }); W.run(7 + i % 11); }
  W.api.set({ locked: true }); W.run(100); const n = W.frames.length; W.run(1000); assert.ok(Math.abs(W.frames.length - n - 320) <= 2, W.frames.length - n + " frames"); assert.equal(W.errors.length, 0); assert.equal(W.glErrors.length, 0);
});

// ---- 3D scaler and Light Anti-Aliasing, on a stand-in canvas and GL ----
function engine(cfg) {
  const calls = []; let sets = 0;
  class GL { renderbufferStorageMultisample(...a) { calls.push(a); } getExtension() { return null; } getParameter() { return ""; } }
  class OffscreenCanvas { constructor() { this._w = this._h = 10; } get width() { return this._w; } set width(v) { sets++; this._w = v; } get height() { return this._h; } set height(v) { sets++; this._h = v; } getContext() { return new GL(); } }
  const ctx = vm.createContext({ WebGL2RenderingContext: GL, OffscreenCanvas, performance: { now: () => 0 }, WeakRef, requestAnimationFrame: () => 1, setTimeout, clearTimeout });
  vm.runInContext(fnSrc, ctx); const api = ctx._ehHooks(cfg, true, "t"), c = new OffscreenCanvas(), gl = c.getContext("webgl2");
  // the game's own fit(), once per picture
  return { api, c, gl, calls, sets: () => sets, fit(w, h) { if (c.width !== w) c.width = w; if (c.height !== h) c.height = h; return [c.width, c.height]; } };
}
test("Anti-aliasing: 4 becomes 2; Disable wins; off leaves it alone; an engine already at 2 or 0 keeps it", () => {
  const n = (cfg, s) => { const e = engine(cfg); e.gl.renderbufferStorageMultisample(36161, s, 32856, 9, 9); return e.calls[0][1]; };
  assert.deepEqual([n({}, 4), n({ lightAA: true }, 4), n({ lightAA: true }, 2), n({ lightAA: true }, 0), n({ lightAA: true, noAA: true }, 4)], [4, 2, 2, 0, 0]);
});


for (const [w,h,share,x,y] of [[2560,1440,1,2560,1440],[2560,1440,.75,1920,1080],[3840,2160,.65,2496,1404],[3440,1440,.5,1720,720],[5120,1440,.8,4096,1152]]) {
 test('3D '+w+'x'+h+' at '+share,()=>{
  const e=engine({share,vw:w,vh:h});
  assert.deepEqual(e.fit(w,h),[x,y]);const n=e.sets();
  for(let i=0;i<12;i++)assert.deepEqual(e.fit(w,h),[x,y]);
  assert.equal(e.sets(),n);
  e.api.set({share:1,vw:w,vh:h});assert.deepEqual([e.c.width,e.c.height],[w,h]);
  e.api.set({share:.5,vw:w,vh:h});assert.deepEqual([e.c.width,e.c.height],[w/2,h/2]);
  e.api.set({share:.5,vw:1280,vh:720});
  assert.deepEqual(e.fit(1280,720),[640,360]);
  e.api.set({share:1});assert.deepEqual([e.c.width,e.c.height],[1280,720]);
 });
}
for (const halve of [true,false])for (const menu of [0,60,120]){
 test('hidden transition and menu recovery '+JSON.stringify({halve,menu}),()=>{
  const W=go({P:P320,gpu:.5,halve},{steady:true},500,500).W;
  W.api.set({background:true,locked:false,menu});W.run(500);
  const n=W.frames.length;W.run(4000);const low=(W.frames.length-n)/4;
  assert.ok(low<=2 && low>=.75,low);
  W.api.set({background:false,locked:false,menu});W.run(300);
  const m=W.frames.length;W.run(2000);const restored=(W.frames.length-m)/2;
  assert.ok(Math.abs(restored-(menu || (halve?160:320)))<=2,restored);
  W.api.set({locked:true,steady:true});W.run(300);const k=W.frames.length;W.run(1000);
  assert.ok(Math.abs(W.frames.length-k-320)<3);
  assert.deepEqual(W.errors,[]);assert.deepEqual(W.glErrors,[]);
  return low+' background, '+restored+' restored';
 });
}
console.log(`RESULT ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
