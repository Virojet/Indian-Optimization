// ==UserScript==
// @name         Indian Optimization
// @namespace    https://github.com/Virojet/Indian-Optimization
// @version      1.0.2
// @description  Open the FPS button in Shell Shockers for uncapped rendering, 3D presets, frame pacing and resource controls.
// @author       Showchakra
// @license      MIT
// @homepageURL  https://github.com/Virojet/Indian-Optimization
// @supportURL   https://github.com/Virojet/Indian-Optimization/issues
// @icon         https://raw.githubusercontent.com/Virojet/Indian-Optimization/main/assets/icon.svg
// @downloadURL  https://raw.githubusercontent.com/Virojet/Indian-Optimization/main/Indian-Optimization.user.js
// @updateURL    https://raw.githubusercontent.com/Virojet/Indian-Optimization/main/Indian-Optimization.meta.js
// @match        *://*.shellshock.io/*
// @match        *://*.algebra.best/*
// @match        *://*.algebra.monster/*
// @match        *://*.algebra.vip/*
// @match        *://*.biologyclass.club/*
// @match        *://*.combateggs.com/*
// @match        *://*.deadlyegg.com/*
// @match        *://*.deathegg.life/*
// @match        *://*.deathegg.world/*
// @match        *://*.egg.dance/*
// @match        *://*.eggbattle.com/*
// @match        *://*.eggboy.club/*
// @match        *://*.eggboy.me/*
// @match        *://*.eggboy.xyz/*
// @match        *://*.eggcombat.com/*
// @match        *://*.eggfacts.fun/*
// @match        *://*.egggames.best/*
// @match        *://*.egghead.institute/*
// @match        *://*.eggisthenewblack.com/*
// @match        *://*.eggsarecool.com/*
// @match        *://*.eggshock.com/*
// @match        *://*.eggshock.me/*
// @match        *://*.eggshock.net/*
// @match        *://*.eggshooter.best/*
// @match        *://*.eggshooter.com/*
// @match        *://*.eggwarfare.com/*
// @match        *://*.eggwars.io/*
// @match        *://*.geometry.best/*
// @match        *://*.geometry.monster/*
// @match        *://*.geometry.pw/*
// @match        *://*.geometry.report/*
// @match        *://*.hardboiled.life/*
// @match        *://*.hardshell.life/*
// @match        *://*.humanorganising.org/*
// @match        *://*.math.international/*
// @match        *://*.mathactivity.club/*
// @match        *://*.mathactivity.xyz/*
// @match        *://*.mathdrills.info/*
// @match        *://*.mathdrills.life/*
// @match        *://*.mathfun.rocks/*
// @match        *://*.mathgames.world/*
// @match        *://*.mathlete.fun/*
// @match        *://*.mathlete.pro/*
// @match        *://*.overeasy.club/*
// @match        *://*.risenegg.com/*
// @match        *://*.scrambled.best/*
// @match        *://*.scrambled.tech/*
// @match        *://*.scrambled.today/*
// @match        *://*.scrambled.us/*
// @match        *://*.scrambled.world/*
// @match        *://*.shellgame.me/*
// @match        *://*.shellplay.live/*
// @match        *://*.shellshock.guru/*
// @match        *://*.shellshockers.best/*
// @match        *://*.shellshockers.ca/*
// @match        *://*.shellshockers.club/*
// @match        *://*.shellshockers.life/*
// @match        *://*.shellshockers.site/*
// @match        *://*.shellshockers.today/*
// @match        *://*.shellshockers.us/*
// @match        *://*.shellshockers.website/*
// @match        *://*.shellshockers.wiki/*
// @match        *://*.shellshockers.world/*
// @match        *://*.shellshockers.xyz/*
// @match        *://*.shellsocks.com/*
// @match        *://*.softboiled.club/*
// @match        *://*.urbanegger.com/*
// @match        *://*.violentegg.club/*
// @match        *://*.violentegg.fun/*
// @match        *://*.yolk.best/*
// @match        *://*.yolk.life/*
// @match        *://*.yolk.monster/*
// @match        *://*.yolk.quest/*
// @match        *://*.yolk.rocks/*
// @match        *://*.yolk.tech/*
// @match        *://*.yolk.today/*
// @match        *://*.zygote.cafe/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

/*
 * Indian Optimization v1 for Shell Shockers 1.2.
 * Click the FPS square in the upper-right corner to edit optimizations.
 * Apply saves changes. Reload after changing GPU preference or anti-aliasing.
 *
 * Adapts Better HUD 7.7 Test, Performance Boost and the Shell Shockers mod template.
 * Wraps the game's same-origin renderer worker and WebGL 2.
 * A short-lived assignment hook (L3) finds the client's display methods. The game
 * bundle, WebAssembly, inputs, servers, accounts and other mods' settings stay alone.
 * Settings live in ssIndianOptimization per game site. The GitHub edition
 * records one install for the README badge. See Privacy in the README.
 * Console: ssIndianOptimization.status(), .settings(), .set({...}), await ssIndianOptimization.inspect().
 *
 * MIT License
 *
 * Copyright (c) 2026 Virojet
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(() => {
    "use strict";
    if (window.ssIndianOptimization || window.top !== window) return;

    const VERSION = "1.0.2";
    const STORE = "ssIndianOptimization";
    const MOD = "indian-optimization";
    const PREFIX = "ss-indian-optimization";
    const warn = console.warn.bind(console, "[Indian Optimization]");
    const warned = new Set();
    function warnOnce(key, message, error) {
        if (warned.has(key)) return;
        warned.add(key);
        warn(message, error || "");
    }
    const DEFAULTS = Object.freeze({
        uncapFps: false, controlledUncap: false, targetFps: 0, menuFps: 0,
        steadyFrames: true, earlyGpu: false,
        fastMap: true, fastClear: true, highPerfGpu: false, antiAliasing: "game",
        noShadows: false, scale: 100,
        saver: true, cleanupMb: 2048, hud: true, audio: true, idlePad: true,
        noParticles: false, noShellBurst: false, noYolk: false, noSplats: false,
        noExplosionFire: false, noBulletSplats: false, noBullets: false
    });
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const heapLimit = clamp(Math.round((Number(navigator.deviceMemory) || 8) * 1024), 1024, 131072);
    const own = (a, key) => Object.prototype.hasOwnProperty.call(a, key);
    function clean(value) {
        const out = { ...DEFAULTS };
        const obj = value && typeof value === "object" && !Array.isArray(value) ? value : {};
        for (const key of Object.keys(out)) {
            if (!own(obj, key)) continue;
            const v = obj[key];
            if (typeof out[key] === "boolean") {
                if (typeof v === "boolean") out[key] = v;
            } else if (key === "antiAliasing") {
                if (["game", "light", "off"].includes(v)) out[key] = v;
            } else if (Number.isFinite(v) && v >= 0) {
                if (key === "scale") out.scale = v === 0 ? 0 : clamp(Math.round(v / 5) * 5, 50, 100);
                else if (key === "cleanupMb") out.cleanupMb = v ? clamp(Math.round(v), 300, heapLimit) : DEFAULTS.cleanupMb;
                else out[key] = v ? clamp(Math.round(v), 30, 1000) : 0;
            }
        }
        out.cleanupMb = Math.min(heapLimit, out.cleanupMb);
        return out;
    }

    let persistent = true, running = false, conflict = "", revision = 0;
    function readSaved() {
        let raw;
        // Upgrade on the first Apply. Leave the preview's stored copy untouched.
        try { raw = localStorage.getItem(STORE) ?? localStorage.getItem("ssShowchakra"); }
        catch { persistent = false; return clean(null); }
        try { return clean(JSON.parse(raw)); }
        catch { return clean(null); }
    }
    let saved = readSaved();
    const installed = { gpu: saved.highPerfGpu, aa: saved.antiAliasing };
    const reloadNeeded = () => installed.gpu !== saved.highPerfGpu || installed.aa !== saved.antiAliasing;
    function gameCap() {
        try { return localStorage.getItem("capFramerate") === "true"; } catch { return false; }
    }
    function save(value) {
        const old = saved;
        saved = clean(value);
        revision++;
        try { localStorage.setItem(STORE, JSON.stringify(saved)); persistent = true; }
        catch { persistent = false; warnOnce("store", "Storage is unavailable. These settings apply to this page only."); }
        if (running) {
            if (old.hud !== saved.hud || old.audio !== saved.audio || old.idlePad !== saved.idlePad) refreshClient();
            if (old.cleanupMb !== saved.cleanupMb || old.saver !== saved.saver) resetPressure();
            syncRenderer();
        }
    }
    function scaleFor(s) {
        if (s.scale) return s.scale / 100;
        const pixels = innerWidth * innerHeight * (window.devicePixelRatio || 1) ** 2;
        return pixels > 2600000 ? Math.max(.65, Math.sqrt(2073600 / pixels)) : 1;
    }
    const OFF = Object.freeze({ enabled: false, fastMap: false, fastClear: false, share: 1, locked: false });
    function rendererConfig() {
        if (!running || conflict) return OFF;
        const s = saved, all = s.noParticles, hide = [], dpr = window.devicePixelRatio || 1;
        if (all || s.noSplats) hide.push(0, 7);
        if (all || s.noYolk) hide.push(2);
        if (all || s.noShellBurst) hide.push(3, 4, 5, 6);
        return {
            enabled: true, hide: hide.sort((a,b) => a-b),
            bullets: all || s.noBullets, fire: all || s.noExplosionFire, puffs: all || s.noBulletSplats,
            share: scaleFor(s), vw: Math.round(innerWidth * dpr), vh: Math.round(innerHeight * dpr),
            uncap: s.uncapFps && (!gameCap() || !!frameLink?.deref()), ctl: s.controlledUncap, target: s.targetFps, menu: s.menuFps,
            steady: s.steadyFrames, earlyGpu: s.earlyGpu, fastMap: s.fastMap, fastClear: s.fastClear,
            noShadows: s.noShadows, highPerfGpu: installed.gpu, noAA: installed.aa === "off",
            lightAA: installed.aa === "light", background: s.saver && document.hidden,
            locked: !!document.pointerLockElement && !document.hidden
        };
    }
    function otherRenderer() {
        const legacy = window.ssShowchakra;
        try {
            if (legacy && legacy !== window.ssIndianOptimization && legacy.status?.().running)
                return "Showchakra's Optimization";
        } catch {}
        if (window.SSB_VERSION || window.__ssbSettings || window.__ssbOpenHistory || window.__ssbEngineHooks) return "Better HUD";
        try { if (window.ssPerfBoost?.status?.().running) return "Performance Boost"; } catch {}
        return "";
    }
    const rawFrame = window.requestAnimationFrame.bind(window);
    const rawCancel = window.cancelAnimationFrame.bind(window);

    // Restoration is conditional so a script installed above us keeps its original chain.
    const MARK = Symbol.for("ssIndianOptimization.wrapper");
    function wrapMethod(owner, key, make, list) {
        if (!owner || typeof owner[key] !== "function") return false;
        const original = owner[key], descriptor = Object.getOwnPropertyDescriptor(owner, key);
        const state = { live: true, original };
        try {
            const fn = make(original, state);
            Object.defineProperty(fn, MARK, { value: state });
            owner[key] = fn;
            if (owner[key] !== fn) return false;
            list.push(() => {
                state.live = false;
                if (owner[key] !== fn) return;
                if (descriptor) Object.defineProperty(owner, key, descriptor);
                else delete owner[key];
            });
            return true;
        } catch (e) {
            state.live = false;
            warnOnce(key, "Could not install " + key + ". The game will use its own implementation.", e);
            return false;
        }
    }
    function release(list) {
        while (list.length) try { list.pop()(); } catch {}
    }
    // Self-contained renderer from Better HUD 7.7 Test (06b). The worker imports this
    // function before loading the original game module. All changes stay on the client.
    // Local fallback installs GL methods on the game's individual context only.
    function _ehHooks(cfg, inWorker, channelName, pageContext, pageFrames) {
        const G = globalThis,
            KNOWN = "503e3e2bf4f641be371ef1795805893aba547be10cc7ed07e3edc62f166fb014",
            ATLAS_BYTES = 495978,
            CELLS = new Set([0, 2, 3, 4, 5, 6, 7]),
            CELL = 128,
            COLS = 16,
            status = {
                atlas: "not loaded",
                atlasUploads: 0,
                hidden: "",
                bulletProgram: false,
                bulletDraws: 0,
                skippedDraws: 0,
                particles: "not seen",
                fireDraws: 0,
                scaled: false,
                uncapped: 0,
                extras: 0, // frames Uncap FPS ran without waiting for a refresh
                aa: "game",
                steady: 0, // Steady Frames: refreshes each picture stays up (0: not in use)
                clears: "as the game does",
                map: "not seen",
                mapDrawn: 0, // corners drawn of the map in the last frame, of mapTotal
                mapTotal: 0,
                mapBackfaces: 0, // triangles omitted from the visible parts in this draw
                mapLists: 0,
                mapShadows: "not seen",
                shadowTex: "as the game makes it",
                unseen: 0,
                shaders: 0,
                glSaved: 0,
                power: "game",
                gpu: "",
                contextLost: false,
                restorations: 0
            };
        try {
            const W2 = pageContext || (G.WebGL2RenderingContext && G.WebGL2RenderingContext.prototype);
            if (!W2) return null;
            // The 1.2 page fallback renders the same map on its own WebGL 2 context.
            // Keep the faster path private to that canvas and the game's module worker.
            const gameRenderer = inWorker || !!(pageFrames && pageContext?.canvas?.id === "rustCanvas");
            const clean = c => {
                c = c && typeof c === "object" ? c : {};
                const t = +c.target, m = +c.menu, share = +c.share;
                return {
                    enabled: c.enabled !== false,
                    hide: Array.isArray(c.hide) ? c.hide.filter(n => CELLS.has(n)) : [],
                    bullets: !!c.bullets,
                    fire: !!c.fire,
                    puffs: !!c.puffs,
                    share: share >= .5 && share <= 1 ? share : 1,
                    vw: +c.vw || 0, vh: +c.vh || 0,
                    uncap: !!c.uncap,
                    ctl: !!c.ctl,
                    target: Number.isFinite(t) && t >= 30 && t <= 1e3 ? t : 0,
                    noAA: !!c.noAA,
                    noShadows: !!c.noShadows,
                    fastMap: c.fastMap !== false,
                    fastClear: c.fastClear !== false,
                    earlyGpu: c.earlyGpu === true,
                    highPerfGpu: !!c.highPerfGpu,
                    steady: c.steady === true,
                    lightAA: c.lightAA === true,
                    background: c.background === true,
                    locked: !!c.locked && !c.background,
                    menu: Number.isFinite(m) && m >= 30 && m <= 1e3 ? m : 0
                };
            };
            const maskOf = list => {
                let m = 0;
                for (const c of list)
                    if (CELLS.has(c) && c !== 1 && c >= 0 && c < 8) m |= 1 << c;
                return m;
            };
            cfg = clean(cfg);
            let hideMask = maskOf(cfg.hide);
            let glMain = null,
                drawn = 0; // calls that draw (useProgram, clear, drawArrays, the instanced draws): see the frame control

            // Record the verified bitmap at decode time. Texture dimensions alone also match unrelated uploads.
            let bytes = null;
            const atlasBitmaps = new WeakSet(),
                atlasTex = new WeakSet(),
                atlases = [],
                decode = G.createImageBitmap;
            if (typeof decode === "function" && G.crypto?.subtle) G.createImageBitmap = function(blob) {
                const image = decode.apply(G, arguments);
                if (!cfg.enabled || !(blob instanceof G.Blob) || blob.size !== ATLAS_BYTES || arguments.length > 2) return image;
                return image.then(async bitmap => {
                    try {
                        const data = await blob.arrayBuffer(),
                            hash = await G.crypto.subtle.digest("SHA-256", data),
                            hex = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
                        if (hex === KNOWN && bitmap.width === 2048 && bitmap.height === 1024) {
                            atlasBitmaps.add(bitmap);
                            bytes = data;
                            status.atlas = "known";
                        }
                    } catch {}
                    return bitmap;
                });
            };
            const bitmapHook = G.createImageBitmap;
            // Upload state that the engine may have left set: saved, cleared for our upload, put back after.
            const withUnpack = (gl, fn) => {
                const keys = [gl.UNPACK_ALIGNMENT, gl.UNPACK_ROW_LENGTH, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS, gl
                        .UNPACK_FLIP_Y_WEBGL, gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL
                    ],
                    was = keys.map(k => gl.getParameter(k)),
                    buf = gl.getParameter(gl.PIXEL_UNPACK_BUFFER_BINDING);
                if (buf) gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
                const def = [4, 0, 0, 0, false, false];
                keys.forEach((k, i) => {
                    if (was[i] !== def[i]) gl.pixelStorei(k, def[i]);
                });
                try {
                    fn(gl)
                } finally {
                    keys.forEach((k, i) => {
                        if (was[i] !== def[i]) gl.pixelStorei(k, was[i]);
                    });
                    if (buf) gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, buf);
                }
            };
            const withTex = (rec, fn) => {
                const gl = rec.gl,
                    prev = gl.getParameter(gl.TEXTURE_BINDING_2D);
                gl.bindTexture(gl.TEXTURE_2D, rec.tex);
                try {
                    withUnpack(gl, fn);
                    if (rec.mips) gl.generateMipmap(gl.TEXTURE_2D);
                } finally {
                    gl.bindTexture(gl.TEXTURE_2D, prev);
                }
            };
            const live = rec => {
                try {
                    return !rec.gl.isContextLost() && rec.gl.isTexture(rec.tex)
                } catch {
                    return false
                }
            };

            function paint(rec, bound) {
                if (!bytes || rec.busy || !live(rec)) return;
                const want = cfg.hide.slice().sort((a, b) => a - b),
                    key = want.join(",");
                if (key === rec.shown) return;
                const had = rec.shown ? rec.shown.split(",").map(Number) : [];
                if (had.some(c => !want.includes(c))) {
                    // A cell comes back: the whole image again (decoded as the engine decodes it), then the cells still
                    // hidden.
                    rec.busy = true;
                    decode.call(G, new Blob([bytes]), {
                        premultiplyAlpha: "none"
                    }).then(bmp => {
                        rec.busy = false;
                        try {
                            if (live(rec)) {
                                withTex(rec, gl => gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, rec.fmt, rec.type, bmp));
                                rec.shown = "";
                                status.hidden = "";
                            }
                        } finally {
                            bmp.close();
                        }
                        paint(rec, false);
                    }, () => {
                        rec.busy = false
                    });
                    return;
                }
                const add = want.filter(c => !had.includes(c)),
                    run = gl => {
                        const zero = new Uint8Array(CELL * CELL * 4);
                        for (const c of add) gl.texSubImage2D(gl.TEXTURE_2D, 0, c % COLS * CELL, Math.floor(c / COLS) *
                            CELL, CELL, CELL, rec.fmt, rec.type, zero);
                    };
                if (bound) withUnpack(rec.gl, run);
                else withTex(rec, run);
                rec.shown = key;
                status.hidden = key;
            }

            function paintAll() {
                for (const rec of atlases.slice())
                    if (live(rec)) paint(rec, false);
                    else atlases.splice(atlases.indexOf(rec), 1);
            }
            const tex0 = W2.texImage2D,
                oneSize = new WeakSet();
            W2.texImage2D = function(target, level, ifmt, fmt, type, source) {
                /* The shadow picture (1024 x 1024, depth only, made once). Asked for this way, Chrome on Windows also makes ten
                   smaller copies of it that nothing ever reads, and NVIDIA cards spend time on them every frame. The same
                   texture made with one size looks exactly the same. */
                if (cfg.fastMap && arguments.length === 9 && target === 3553 && level === 0 && ifmt === 33190 &&
                    fmt === 1024 && type === 1024 && arguments[5] === 0 && arguments[6] === 6402 && arguments[7] === 5125 &&
                    arguments[8] == null) try {
                    const t = this.getParameter(this.TEXTURE_BINDING_2D);
                    if (t && oneSize.has(t)) return;
                    if (t && typeof this.texStorage2D === "function") {
                        this.texStorage2D(3553, 1, ifmt, 1024, 1024);
                        if (this.getTexParameter(3553, 37167)) { // TEXTURE_IMMUTABLE_FORMAT: it worked
                            oneSize.add(t);
                            status.shadowTex = "one size";
                            return;
                        }
                    }
                } catch {}
                const r = tex0.apply(this, arguments);
                try {
                    if (arguments.length === 6 && level === 0 && target === this.TEXTURE_2D && atlasBitmaps.has(source)) {
                        const tex = (this === glMain && texUnitTracked && bound2D[texUnit] !== undefined) ? bound2D[texUnit] : this.getParameter(this.TEXTURE_BINDING_2D);
                        if (tex && fmt === this.RGBA && type === this.UNSIGNED_BYTE) {
                            let rec = atlases.find(x => x.tex === tex);
                            atlasTex.add(tex);
                            if (!rec) atlases.push(rec = {
                                gl: this,
                                tex
                            });
                            Object.assign(rec, {
                                fmt,
                                type,
                                shown: "",
                                mips: false,
                                busy: false
                            });
                            status.atlasUploads++;
                            paint(rec, true);
                        } else if (tex) status.atlas = "unexpected format: left as it is";
                    } else if (level === 0 && target === this.TEXTURE_2D && atlases.length) {
                        const prev = (this === glMain && texUnitTracked && bound2D[texUnit] !== undefined) ? bound2D[texUnit] : this.getParameter(this.TEXTURE_BINDING_2D);
                        if (prev && atlasTex.has(prev)) atlasTex.delete(prev);
                    }
                } catch {}
                return r;
            };
            const mip0 = W2.generateMipmap;
            W2.generateMipmap = function(target) {
                try {
                    if (atlases.length && target === this.TEXTURE_2D) {
                        const t = this.getParameter(this.TEXTURE_BINDING_2D),
                            rec = atlases.find(x => x.tex === t);
                        if (rec) rec.mips = true;
                    }
                } catch {}
                return mip0.apply(this, arguments);
            };

            /* Hide Bullets: the program built with INSTANCED and UNLIT (the glow and flash props), drawing with blending.
               Hide Explosion Fire, Hide Bullet Splats: the particle program (its vertex shader reads heightAngleCell).
               GPU Shader Optimizer + Per-Part Shadow Culling + WebGL2 State & Uniform Deduplication. */
            const sources = new WeakMap(),
                attached = new WeakMap(),
                progMeta = new WeakMap(),
                partShaders = new WeakSet(),
                partLocNames = new WeakMap(),
                mapViews = new WeakMap(),
                mapLights = new WeakMap(),
                mapSwitches = new WeakMap(),
                eggViews = new WeakSet(),
                eggMeshes = new WeakMap(),
                eggBuffers = new WeakMap(),
                uCacheMap = new WeakMap(),
                vaoElemBuf = new WeakMap(),
                META_SYM = Symbol("scoMeta"),
                MAP_SYM = Symbol("scoMap"),
                UV_SYM = Symbol("scoUv"),
                MAX_EGGS = 64,
                eggLight = new Float32Array(16),
                eggRows = new Float32Array(MAX_EGGS * 32),
                eggBytes = new Uint8Array(eggRows.buffer),
                eggBoxes = new Float64Array(MAX_EGGS * 5),
                eggScales = new Uint8Array(MAX_EGGS),
                mapLight = new Float32Array(16),
                bound2D = new Array(32).fill(undefined),
                boundCube = new Array(32).fill(undefined);
            let current = null,
                curMeta = null,
                progTracked = false,
                symMetaFallback = false,
                symMapFallback = false,
                symUvFallback = false,
                blending = false,
                blendDst = 0,
                bSrcRGB = -1,
                bDstRGB = -1,
                bSrcA = -1,
                bDstA = -1,
                capBits = 0,
                capKnown = 0,
                curDepthMask = -1,
                curDepthFunc = -1,
                curCullFace = -1,
                vpX = -1,
                vpY = -1,
                vpW = -1,
                vpH = -1,
                texUnit = 0,
                texUnitTracked = false,
                effectHooksOn = false,
                hasMultiPartLoc = false,
                hasMultiMapLoc = false,
                isNvidiaD3D11 = false,
                fastClearOn = false,
                drawFbo = null,
                fboTracked = false,
                readFbo = null,
                readFboTracked = false,
                drawing = null,
                sky = false,
                covered = null,
                split = 0,
                depthBand = 0,
                bandFbo = null,
                gunLo = 0,
                gunHi = 1 / 8,
                unseen = false,
                hwDM = -1,
                wantDM = -1,
                hwBlend = -1,
                wantBlend = -1,
                hwCull = -1,
                wantCull = -1,
                curFrontFace = -1,
                curClearD = NaN,
                ccR = NaN,
                ccG = NaN,
                ccB = NaN,
                ccA = NaN,
                dm0 = null,
                en0 = null,
                dis0 = null,
                curVao = null,
                vaoTracked = false,
                inInternalVao = false,
                curArrayBuf = null,
                arrayBufTracked = false,
                curCopyRead = null,
                copyReadTracked = false,
                curCopyWrite = null,
                copyWriteTracked = false,
                defaultElemBuf = null,
                defaultElemTracked = false,
                eggTarget = null,
                eggFrom = null,
                eggSize = 0,
                eggs = 0,
                eggsKnown = false,
                setSwitch0 = null,
                setMatrix0 = null;
            const NEAR = 1 / 8,
                DEPTH_BANDS = 8,
                DEPTH_GAP = 1 / 16384;
            const flushDraw = gl => {
                if (gl !== glMain) return;
                if (wantDM >= 0 && hwDM !== wantDM && dm0) { hwDM = wantDM; dm0.call(gl, !!hwDM); }
                if (wantBlend >= 0 && hwBlend !== wantBlend && en0 && dis0) { hwBlend = wantBlend; (hwBlend ? en0 : dis0).call(gl, 3042); }
                if (wantCull >= 0 && hwCull !== wantCull && en0 && dis0) { hwCull = wantCull; (hwCull ? en0 : dis0).call(gl, 2884); }
            };
            const flushClear = gl => {
                if (gl !== glMain) return;
                if (wantDM >= 0 && hwDM !== wantDM && dm0) { hwDM = wantDM; dm0.call(gl, !!hwDM); }
            };
            const bindVao0 = W2.bindVertexArray;
            const resetGlState = () => {
                current = null;
                curMeta = null;
                progTracked = false;
                blending = false;
                blendDst = 0;
                bSrcRGB = bDstRGB = bSrcA = bDstA = -1;
                capBits = capKnown = 0;
                curDepthMask = curDepthFunc = curCullFace = -1;
                hwDM = wantDM = hwBlend = wantBlend = hwCull = wantCull = curFrontFace = -1;
                curClearD = ccR = ccG = ccB = ccA = NaN;
                vpX = vpY = vpW = vpH = -1;
                texUnit = 0;
                texUnitTracked = false;
                bound2D.fill(undefined);
                boundCube.fill(undefined);
                drawFbo = readFbo = null;
                fboTracked = readFboTracked = false;
                curVao = null;
                vaoTracked = false;
                curArrayBuf = curCopyRead = curCopyWrite = defaultElemBuf = null;
                arrayBufTracked = copyReadTracked = copyWriteTracked = defaultElemTracked = false;
                drawing = covered = bandFbo = eggTarget = eggFrom = null;
                sky = false;
                split = depthBand = eggSize = eggs = 0;
                gunLo = 0;
                gunHi = NEAR;
                eggsKnown = false;
            };
            const getMeta = p => {
                let m = progMeta.get(p);
                if (!m) {
                    m = {
                        glow: false,
                        egg: false,
                        part: null,
                        map: null,
                        gridLoc: null,
                        atlasLoc: null,
                        viewLoc: null,
                        lightLoc: null,
                        onLoc: null,
                        eggLightLoc: null,
                        gen: 0,
                        uVals: Object.create(null)
                    };
                    progMeta.set(p, m);
                    if (!symMetaFallback) try { p[META_SYM] = m; } catch { symMetaFallback = true; }
                }
                return m;
            };
            const getUv = loc => loc ? (symUvFallback ? uCacheMap.get(loc) : loc[UV_SYM]) : null;
            const setUv = (loc, rec) => {
                if (!loc) return;
                uCacheMap.set(loc, rec);
                if (!symUvFallback) try { loc[UV_SYM] = rec; } catch { symUvFallback = true; }
            };
            const setMapRec = (vao, val) => {
                maps.set(vao, val);
                if (!symMapFallback) try { vao[MAP_SYM] = val; } catch { symMapFallback = true; }
            };
            const delMapRec = vao => {
                maps.delete(vao);
                if (!symMapFallback) try { vao[MAP_SYM] = undefined; } catch { symMapFallback = true; }
            };
            const wrap = (name, fn) => {
                const f0 = W2[name];
                if (typeof f0 === "function") W2[name] = fn(f0);
            };
            const capBit = cap => cap === 3042 ? 1 : cap === 2929 ? 2 : cap === 2884 ? 4 :
                cap === 3089 ? 8 : cap === 2960 ? 16 : cap === 32823 ? 32 : 0;
            const isEggShader = all => /\bgl_Position\s*=\s*lightViewProjection\s*\*\s*instanceWorld\s*\*\s*vec4\(\s*position\s*,\s*1\.0?\s*\)\s*;/
                .test(all) && all.split("gl_Position").length === 2;
            const isPlainMapShadow = all => /\buniform\s+highp\s+sampler2D\s+shadowSampler\b/.test(all) &&
                /\buniform\s+bool\s+shadowsOn\b/.test(all) && /\bvPositionFromLight\s*=\s*shadowMat\s*\*\s*p\s*;/.test(all) &&
                /\bfromLight\s*=\s*length\(vPositionFromLight\.xy\)\s*;/.test(all) &&
                /\bif\s*\(\s*shadowsOn\s*&&\s*fromLight\s*<\s*1\.?\s*\)/.test(all) &&
                /\bdepth\s*=\s*vPositionFromLight\.xyz\s*\/\s*vPositionFromLight\.w\s*;/.test(all) &&
                /\bs\s*=\s*clamp\(\(depth\.z\s*-\s*t\)\s*\*\s*80\.?,\s*0\.5,\s*1\.0\)\s*;/.test(all) &&
                /\bs\s*=\s*min\(1\.0,\s*max\(s,\s*fromLight\)\)\s*;/.test(all) &&
                /\bs\s*=\s*mix\(1\.?,\s*s,\s*max\(vNormalZ,\s*0\.?\)\)\s*;/.test(all);
            // Algebraic & early-exit GLSL optimizations (mathematically identical output, side-compiled before use):
            // 1. Map FS: skip shadow math & textureSampler on walls/ceilings (vNormalZ <= 0), use squared distance &
            //    textureLod(..., 0.), and replace exp(-pow(length(d)*w, 2.0)) with exp(-dot(d,d)*(w*w)).
            // 2. Map VS / Entity VS: replace pow(x, 0.5) with sqrt(max(x, 0.)).
            // 3. Entity FS & Particle FS: replace exp(-pow(dist*w, 2.0)) with exp(-(dist*dist)*(w*w)) and dot(n,(0,-1,0)) -> -n.y.
            const optimizeShader = text => {
                if (!cfg.fastMap || /\bscoOpt\b/.test(text)) return null;
                // Map Fragment Shader
                if (/\buniform\s+highp\s+sampler2D\s+shadowSampler\b/.test(text) && /\buniform\s+bool\s+shadowsOn\b/.test(text) &&
                    /\bin\s+vec4\s+vPositionFromLight\b/.test(text) && /\bin\s+float\s+vNormalZ\b/.test(text) &&
                    /\bin\s+vec3\s+vPositionW\b/.test(text)) {
                    const rx = /void\s+main\s*\(\s*\)\s*\{\s*float\s+s\s*=\s*1\.?\s*;\s*float\s+fromLight\s*=\s*length\(vPositionFromLight\.xy\)\s*;\s*if\s*\(\s*shadowsOn\s*&&\s*fromLight\s*<\s*1\.?\s*\)\s*\{\s*vec3\s+depth\s*=\s*vPositionFromLight\.xyz\s*\/\s*vPositionFromLight\.w\s*;\s*depth\s*=\s*0\.5\s*\*\s*depth\s*\+\s*vec3\(0\.5\)\s*;\s*float\s+t\s*=\s*texture\(shadowSampler,\s*depth\.xy\)\.x\s*;\s*if\s*\(\s*depth\.z\s*>=\s*t\s*\)\s*\{\s*s\s*=\s*clamp\(\(depth\.z\s*-\s*t\)\s*\*\s*80\.?,\s*0\.5,\s*1\.0\)\s*;\s*s\s*=\s*min\(1\.0,\s*max\(s,\s*fromLight\)\)\s*;[\s\S]*?s\s*=\s*mix\(1\.?,\s*s,\s*max\(vNormalZ,\s*0\.?\)\)\s*;\s*\}\s*\}\s*vec4\s+baseColor\s*=\s*vColor\s*\*\s*vec4\(vec3\(s\),\s*1\.?\)\s*;\s*float\s+fogDensity\s*=\s*vFogInfos\.w\s*;\s*float\s+fogDistance\s*=\s*length\(vPositionW\s*-\s*cameraPosition\)\s*;\s*float\s+fogFactor\s*=\s*clamp\(exp\(-pow\(fogDistance\s*\*\s*fogDensity,\s*2\.0\)\),\s*0\.0,\s*1\.0\)\s*;\s*fragColor\s*=\s*vec4\(mix\(vFogColor,\s*baseColor\.rgb,\s*fogFactor\),\s*baseColor\.a\)\s*;\s*\}/;
                    if (rx.test(text)) return text.replace(rx,
                        "void main() {\n" +
                        "    float s = 1.;\n" +
                        "    if (shadowsOn && vNormalZ > 0.) {\n" +
                        "        float scoFl2 = dot(vPositionFromLight.xy, vPositionFromLight.xy);\n" +
                        "        if (scoFl2 < 1.) {\n" +
                        "            vec3 depth = vPositionFromLight.xyz * (0.5 / vPositionFromLight.w) + vec3(0.5);\n" +
                        "            float t = textureLod(shadowSampler, depth.xy, 0.).x;\n" +
                        "            if (depth.z >= t) {\n" +
                        "                s = clamp((depth.z - t) * 80., 0.5, 1.0);\n" +
                        "                s = min(1.0, max(s, sqrt(scoFl2)));\n" +
                        "                s = mix(1., s, vNormalZ);\n" +
                        "            }\n" +
                        "        }\n" +
                        "    }\n" +
                        "    vec3 scoFd = vPositionW - cameraPosition;\n" +
                        "    float fogFactor = exp(-dot(scoFd, scoFd) * (vFogInfos.w * vFogInfos.w));\n" +
                        "    fragColor = vec4(mix(vFogColor, vColor.rgb * s, fogFactor), vColor.a);\n" +
                        "}");
                }
                // Map Vertex Shader
                if (/\bvPositionFromLight\s*=\s*shadowMat\s*\*\s*p\s*;/.test(text) && text.includes("vColor = pow(color, vec4(vec3(0.5), 1.));")) {
                    return text.replace("vColor = pow(color, vec4(vec3(0.5), 1.));", "vColor = vec4(sqrt(max(color.rgb, 0.)), color.a);");
                }
                // Entity Fragment Shader
                if (/\buniform\s+vec3\s+sunDirection\s*;/.test(text) && /\bout\s+vec4\s+fragColor\s*;/.test(text)) {
                    let out = text;
                    out = out.replace(/float\s+h\s*=\s*0\.5\s*\+\s*0\.5\s*\*\s*dot\(n,\s*vec3\(0\.?,\s*-1\.?,\s*0\.?\)\)\s*;/, "float h = 0.5 - 0.5 * n.y;");
                    out = out.replace(/float\s+fogDistance\s*=\s*length\(vPositionW\s*-\s*cameraPosition\)\s*;\s*float\s+fogFactor\s*=\s*clamp\(exp\(-pow\(fogDistance\s*\*\s*vFogInfos\.w,\s*2\.0\)\),\s*0\.0,\s*1\.0\)\s*;/,
                        "vec3 scoFd = vPositionW - cameraPosition;\n    float fogFactor = exp(-dot(scoFd, scoFd) * (vFogInfos.w * vFogInfos.w));");
                    if (out !== text) return out;
                }
                // Entity Vertex Shader
                if (/\bshellMask\s*\(/.test(text) && /\bgl_Position\s*=\s*viewProjection\s*\*\s*wp\s*;/.test(text)) {
                    let out = text
                        .replace("return shellColor * pow(clamp(shellMask(mask, hp), 0., 1.), vec3(0.5));", "return shellColor * sqrt(clamp(shellMask(mask, hp), 0., 1.));")
                        .replaceAll("pow(color.rgb, vec3(0.5))", "sqrt(max(color.rgb, 0.))");
                    if (out !== text) return out;
                }
                // Particle / Billboard Fragment Shader
                if (/\buniform\s+sampler2D\s+atlas\s*;/.test(text) && /\bin\s+float\s+vFogDistance\s*;/.test(text)) {
                    const rx = /float\s+fogFactor\s*=\s*clamp\(exp\(-pow\(vFogDistance\s*\*\s*vFogInfos\.w,\s*2\.0\)\),\s*0\.0,\s*1\.0\)\s*;/;
                    if (rx.test(text)) return text.replace(rx, "float scoFf = vFogDistance * vFogInfos.w;\n    float fogFactor = exp(-(scoFf * scoFf));");
                }
                return null;
            };
            // The particle vertex shader with the check added, or null when the source isn't the one this expects.
            // Shell Shockers 1.1/1.2 uses this billboard shader for both particles (grid 16x8, particles.webp)
            // and 3D player nametags (grid 8x4, OffscreenCanvas atlas where heightAngleCell.z is the player slot).
            // Restrict vertex culling to the 16x8 particle grid (and verified particle atlas on the JS side) so
            // 3D player nametags are never culled.
            const makePartCheck = hasGrid => `
uniform vec2 scoHide;
uniform int scoHideCells;
void main() {
    scoMain0();${hasGrid ? `
    if (abs(grid.x - 16.) < 0.5 && abs(grid.y - 8.) < 0.5) {` : ""}
    int scoCell = int(floor(heightAngleCell.z + 0.5));
    if (scoHideCells != 0 && scoCell >= 0 && scoCell < 8 && scoCell != 1 && (scoHideCells & (1 << scoCell)) != 0) {
        gl_Position = vec4(0., 0., -2., 1.);
        return;
    }
    float scoW = posWidth.w;
    if (abs(scoW - 0.4) > 0.001) {
        bool scoOff = scoHide.x > 0.5;
        if (scoHide.y > 0.5 && abs(heightAngleCell.z - 16.) < 0.5 && scoW < 0.495) {
            bool scoLight = abs(color.r - color.g) < 0.003 && abs(color.g - color.b) < 0.003 && color.r > 0.697;
            scoOff = scoOff || scoLight;
        }
        if (scoOff) gl_Position = vec4(0., 0., -2., 1.);
    }${hasGrid ? `
    }` : ""}
}
`;
            const partSource = text => {
                if (!/\bin\s+vec4\s+heightAngleCell\s*;/.test(text) || !/\bin\s+vec4\s+posWidth\s*;/.test(text) ||
                    !/\bin\s+vec4\s+color\s*;/.test(text) || /\bsco[A-Z]/.test(text)) return null;
                const mains = text.match(/\bvoid\s+main\s*\(\s*\)/g);
                if (!mains || mains.length !== 1) return null;
                return text.replace(/\bvoid\s+main\s*\(\s*\)/, "void scoMain0()") +
                    makePartCheck(/\buniform\s+vec2\s+grid\s*;/.test(text));
            };
            const trySideCompile = (gl, f0, changed, type) => {
                let ok = false;
                const test = gl.createShader(type || gl.VERTEX_SHADER);
                if (test) {
                    f0.call(gl, test, changed);
                    gl.compileShader(test);
                    ok = !!gl.getShaderParameter(test, gl.COMPILE_STATUS);
                    gl.deleteShader(test);
                }
                return ok;
            };
            wrap("shaderSource", f0 => function(sh, text) {
                if (!cfg.enabled) return f0.apply(this,arguments);
                try {
                    const t = String(text);
                    sources.set(sh, t);
                    const changed = partSource(t);
                    if (changed) {
                        // Compiled on the side first: the game's own source is used unless this one compiles.
                        const ok = trySideCompile(this, f0, changed, this.VERTEX_SHADER);
                        status.particles = ok ? "hooked" : "game's shader (the check did not compile)";
                        if (ok) {
                            partShaders.add(sh);
                            sources.set(sh, changed);
                            return f0.call(this, sh, changed);
                        }
                    } else {
                        const opt = optimizeShader(t);
                        if (opt) {
                            const shType = typeof this.getShaderParameter === "function" ? this.getShaderParameter(sh, this.SHADER_TYPE) :
                                (/\bout\s+vec4\s+fragColor\b/.test(t) ? this.FRAGMENT_SHADER : this.VERTEX_SHADER);
                            if (trySideCompile(this, f0, opt, shType)) {
                                status.shaders++;
                                return f0.call(this, sh, opt);
                            }
                        }
                    }
                } catch {}
                return f0.apply(this, arguments);
            });
            wrap("attachShader", f0 => function(p, sh) {
                try {
                    if (!attached.has(p)) attached.set(p, []);
                    attached.get(p).push(sh);
                } catch {}
                return f0.apply(this, arguments);
            });
            wrap("detachShader", f0 => function(p, sh) {
                const r = f0.apply(this, arguments);
                const shaders = attached.get(p), i = shaders ? shaders.indexOf(sh) : -1;
                if (i >= 0) shaders.splice(i, 1);
                return r;
            });
            wrap("linkProgram", f0 => function(p) {
                let part = null,
                    isGlow = false,
                    isMap = false,
                    isEgg = false,
                    plainMap = false;
                try {
                    const shaders = attached.get(p) || [],
                        all = shaders.map(sh => sources.get(sh) || "").join("\n");
                    if (/#define INSTANCED\b/.test(all) && /#define UNLIT\b/.test(all)) {
                        isGlow = true;
                        status.bulletProgram = true;
                    }
                    if (isMapShader(all)) {
                        isMap = true;
                        plainMap = isPlainMapShadow(all);
                    }
                    if (isEggShader(all)) isEgg = true;
                    if (/\bheightAngleCell\b/.test(all)) part = shaders.some(sh => partShaders.has(sh));
                } catch {}
                const r = f0.call(this, p);
                const m = getMeta(p);
                // A program may be relinked with an entirely different set of inputs.
                // Retire the old map classification and all locations before recognising it again.
                if (m.gen) {
                    m.map = m.part = null;
                    m.glow = m.egg = false;
                    m.viewLoc = m.lightLoc = m.onLoc = m.eggLightLoc = m.gridLoc = m.atlasLoc = null;
                }
                m.gen++;
                m.uVals = Object.create(null);
                if (isGlow || isMap || isEgg || part !== null) {
                    if (isGlow) m.glow = true;
                    if (isEgg) m.egg = true;
                    if (isMap) m.map = {
                        view: new Float32Array(16),
                        known: false,
                        light: new Float32Array(16),
                        lit: false,
                        plain: plainMap,
                        shadows: -1,
                        onLoc: null,
                        lightLoc: null
                    };
                    if (part !== null) try {
                        if (status.particles === "not seen") status.particles = "game's shader (not the one expected)";
                        m.part = {
                            gl: this,
                            loc: part ? this.getUniformLocation(p, "scoHide") : null,
                            cellsLoc: part ? this.getUniformLocation(p, "scoHideCells") : null,
                            x: 0,
                            y: 0,
                            mask: 0,
                            gx: null,
                            gy: null,
                            unit: 0
                        };
                    } catch {}
                }
                if (current === p) curMeta = m;
                return r;
            });
            wrap("useProgram", f0 => function(p) {
                drawn++;
                const next = p || null;
                if (this === glMain) {
                    if (eggTarget && drawFbo === eggTarget) {
                        const nm = next ? ((symMetaFallback ? progMeta.get(next) : next[META_SYM]) || null) : null;
                        if (!(nm && nm.egg)) eggsKnown = false;
                    }
                    if (cfg.fastMap && progTracked && current === next) {
                        status.glSaved++;
                        return;
                    }
                    current = next;
                    progTracked = true;
                    curMeta = next ? ((symMetaFallback ? progMeta.get(next) : next[META_SYM]) || null) : null;
                    return f0.call(this, p);
                }
                current = next;
                curMeta = next ? ((symMetaFallback ? progMeta.get(next) : next[META_SYM]) || null) : null;
                return f0.call(this, p);
            });
            wrap("deleteProgram", f0 => function(p) {
                if (this === glMain && p === current) progTracked = false;
                return f0.call(this, p);
            });
            {
                wrap("bindFramebuffer", f0 => function(target, fb) {
                    if (this === glMain) {
                        const f = fb || null;
                        if (target === 36160) {
                            if (cfg.fastMap && fboTracked && readFboTracked && drawFbo === f && readFbo === f) {
                                status.glSaved++;
                                return;
                            }
                            drawFbo = readFbo = f;
                            fboTracked = readFboTracked = true;
                        } else if (target === 36009) {
                            if (cfg.fastMap && fboTracked && drawFbo === f) {
                                status.glSaved++;
                                return;
                            }
                            drawFbo = f;
                            fboTracked = true;
                        } else if (target === 36008) {
                            if (cfg.fastMap && readFboTracked && readFbo === f) {
                                status.glSaved++;
                                return;
                            }
                            readFbo = f;
                            readFboTracked = true;
                        }
                    }
                    return f0.call(this, target, fb);
                });
                wrap("deleteFramebuffer", f0 => function(fb) {
                    if (this === glMain && fb) {
                        if (drawFbo === fb) { drawFbo = null; fboTracked = false; }
                        if (readFbo === fb) { readFbo = null; readFboTracked = false; }
                        if (eggTarget === fb) { eggTarget = null; eggsKnown = false; }
                        if (bandFbo === fb) { bandFbo = null; depthBand = 0; }
                    }
                    return f0.call(this, fb);
                });
                wrap("clear", f0 => function(bits) {
                    drawn++;
                    if (this === glMain && eggTarget && drawFbo === eggTarget && (bits & 256)) {
                        if (cfg.noShadows) {
                            eggs = 0;
                            eggsKnown = false;
                            return;
                        }
                        eggs = 0;
                        eggsKnown = true;
                    }
                    if (bits === 16640) {
                        if (fastClearOn) {
                            drawing = fboTracked ? drawFbo : (drawFbo = this.getParameter(36006), fboTracked = true, drawFbo);
                        } else {
                            drawing = null;
                        }
                        const canBand = !!(drawing && drawing === covered &&
                            (Number.isNaN(curClearD) || curClearD === 1) &&
                            (curDepthFunc === -1 || curDepthFunc === 513 || curDepthFunc === 515));
                        split = canBand ? 1 : 0;
                        sky = false;
                        status.clears = split ? "only what's needed" : "as the game does";
                        if (split && !inWorker) {
                            // The sky covers the colour buffer. Retain both native depth
                            // clears on the page so even distant edges keep full precision.
                            split = 0;
                            flushClear(this);
                            return f0.call(this, 256);
                        }
                        if (split) {
                            const needClear = drawing !== bandFbo || depthBand <= 0 || depthBand >= DEPTH_BANDS;
                            if (needClear) {
                                bandFbo = drawing;
                                depthBand = DEPTH_BANDS - 1;
                            } else {
                                depthBand--;
                            }
                            const lo = depthBand / DEPTH_BANDS,
                                hi = depthBand === DEPTH_BANDS - 1 ? 1 : (depthBand + 1) / DEPTH_BANDS - DEPTH_GAP;
                            gunLo = lo;
                            gunHi = lo + (hi - lo) * NEAR;
                            this.depthRange(gunHi, hi);
                            if (needClear) {
                                flushClear(this);
                                return f0.call(this, 256);
                            }
                            status.glSaved++;
                            return;
                        }
                        if (depthBand || bandFbo) this.depthRange(0, 1);
                        depthBand = 0;
                        bandFbo = null;
                    } else if (bits === 256 && split === 1) {
                        const cur = fboTracked ? drawFbo : (drawFbo = this.getParameter(36006), fboTracked = true, drawFbo);
                        if (cur === drawing) {
                            split = 2;
                            return this.depthRange(gunLo, gunHi);
                        }
                    }
                    if (bits & 256) flushClear(this);
                    return f0.call(this, bits);
                });
            }
            wrap("activeTexture", f0 => function(unit) {
                const u = unit - 33984;
                if (this === glMain && u >= 0 && u < 32) {
                    if (cfg.fastMap && texUnitTracked && texUnit === u) {
                        status.glSaved++;
                        return;
                    }
                    texUnit = u;
                    texUnitTracked = true;
                } else if (u >= 0 && u < 32) {
                    texUnit = u;
                }
                return f0.call(this, unit);
            });
            const bindTex0 = typeof W2.bindTexture === "function" ? W2.bindTexture : null;
            if (bindTex0) {
                W2.bindTexture = function(target, tex) {
                    if (gameRenderer && target === 34067) sky = true;
                    if (this === glMain) {
                        const t = tex || null;
                        if (target === 3553) {
                            if (texUnitTracked) {
                                if (cfg.fastMap && bound2D[texUnit] === t) {
                                    status.glSaved++;
                                    return;
                                }
                                bound2D[texUnit] = t;
                            }
                        } else if (target === 34067 && texUnitTracked) {
                            if (cfg.fastMap && boundCube[texUnit] === t) {
                                status.glSaved++;
                                return;
                            }
                            boundCube[texUnit] = t;
                        }
                    }
                    return bindTex0.call(this, target, tex);
                };
            }
            wrap("deleteTexture", f0 => function(tex) {
                if (this === glMain && tex) {
                    for (let i = 0; i < 32; i++) {
                        if (bound2D[i] === tex) bound2D[i] = undefined;
                        if (boundCube[i] === tex) boundCube[i] = undefined;
                    }
                }
                return f0.call(this, tex);
            });
            wrap("enable", f0 => (en0 = f0, function(cap) {
                if (cap === 3042) blending = true;
                if (this === glMain) {
                    if (cap === 3042 || cap === 2884) {
                        const bit = cap === 3042 ? 1 : 4;
                        capKnown |= bit;
                        capBits |= bit;
                        if (cfg.fastMap) {
                            if (cap === 3042) wantBlend = 1;
                            else wantCull = 1;
                            status.glSaved++;
                            return;
                        }
                        if (cap === 3042) hwBlend = wantBlend = 1;
                        else hwCull = wantCull = 1;
                        return f0.call(this, cap);
                    }
                    const bit = capBit(cap);
                    if (bit) {
                        if (cfg.fastMap && (capKnown & bit) && (capBits & bit)) {
                            status.glSaved++;
                            return;
                        }
                        capKnown |= bit;
                        capBits |= bit;
                    }
                }
                return f0.call(this, cap);
            }));
            wrap("disable", f0 => (dis0 = f0, function(cap) {
                if (cap === 3042) blending = false;
                if (this === glMain) {
                    if (cap === 3042 || cap === 2884) {
                        const bit = cap === 3042 ? 1 : 4;
                        capKnown |= bit;
                        capBits &= ~bit;
                        if (cfg.fastMap) {
                            if (cap === 3042) wantBlend = 0;
                            else wantCull = 0;
                            status.glSaved++;
                            return;
                        }
                        if (cap === 3042) hwBlend = wantBlend = 0;
                        else hwCull = wantCull = 0;
                        return f0.call(this, cap);
                    }
                    const bit = capBit(cap);
                    if (bit) {
                        if (cfg.fastMap && (capKnown & bit) && !(capBits & bit)) {
                            status.glSaved++;
                            return;
                        }
                        capKnown |= bit;
                        capBits &= ~bit;
                    }
                }
                return f0.call(this, cap);
            }));
            wrap("blendFunc", f0 => function(src, dst) {
                blendDst = dst;
                if (this === glMain) {
                    if (cfg.fastMap && bSrcRGB === src && bDstRGB === dst && bSrcA === src && bDstA === dst) {
                        status.glSaved++;
                        return;
                    }
                    bSrcRGB = bSrcA = src;
                    bDstRGB = bDstA = dst;
                }
                return f0.call(this, src, dst);
            });
            wrap("blendFuncSeparate", f0 => function(srcRGB, dstRGB, srcA, dstA) {
                blendDst = dstRGB;
                if (this === glMain) {
                    if (cfg.fastMap && bSrcRGB === srcRGB && bDstRGB === dstRGB && bSrcA === srcA && bDstA === dstA) {
                        status.glSaved++;
                        return;
                    }
                    bSrcRGB = srcRGB;
                    bDstRGB = dstRGB;
                    bSrcA = srcA;
                    bDstA = dstA;
                }
                return f0.call(this, srcRGB, dstRGB, srcA, dstA);
            });
            wrap("depthMask", f0 => (dm0 = f0, function(flag) {
                if (this === glMain) {
                    const f = flag ? 1 : 0;
                    curDepthMask = f;
                    if (cfg.fastMap) {
                        wantDM = f;
                        status.glSaved++;
                        return;
                    }
                    hwDM = wantDM = f;
                }
                return f0.call(this, flag);
            }));
            wrap("depthFunc", f0 => function(fn) {
                if (this === glMain) {
                    if (cfg.fastMap && curDepthFunc === fn) {
                        status.glSaved++;
                        return;
                    }
                    curDepthFunc = fn;
                }
                return f0.call(this, fn);
            });
            wrap("cullFace", f0 => function(mode) {
                if (this === glMain) {
                    if (cfg.fastMap && curCullFace === mode) {
                        status.glSaved++;
                        return;
                    }
                    curCullFace = mode;
                }
                return f0.call(this, mode);
            });
            wrap("viewport", f0 => function(x, y, w, h) {
                if (this === glMain) {
                    if (cfg.fastMap && vpX === x && vpY === y && vpW === w && vpH === h) {
                        status.glSaved++;
                        return;
                    }
                    vpX = x; vpY = y; vpW = w; vpH = h;
                }
                return f0.call(this, x, y, w, h);
            });
            wrap("frontFace", f0 => function(mode) {
                if (this === glMain) {
                    if (cfg.fastMap && curFrontFace === mode) {
                        status.glSaved++;
                        return;
                    }
                    curFrontFace = mode;
                }
                return f0.call(this, mode);
            });
            wrap("clearDepth", f0 => function(depth) {
                if (this === glMain) {
                    if (cfg.fastMap && curClearD === depth) {
                        status.glSaved++;
                        return;
                    }
                    curClearD = depth;
                }
                return f0.call(this, depth);
            });
            wrap("clearColor", f0 => function(r, g, b, a) {
                if (this === glMain) {
                    if (cfg.fastMap && ccR === r && ccG === g && ccB === b && ccA === a) {
                        status.glSaved++;
                        return;
                    }
                    ccR = r; ccG = g; ccB = b; ccA = a;
                }
                return f0.call(this, r, g, b, a);
            });
            wrap("getUniformLocation", f0 => function(p, name) {
                const loc = f0.call(this, p, name);
                if (loc && p) {
                    const m = getMeta(p);
                    const rec = m.uVals[name] || (m.uVals[name] = { meta: m, gen: m.gen, k: 0, a: 0, b: 0, c: 0, d: 0, m: null });
                    setUv(loc, rec);
                    if (name === "grid") {
                        if (m.gridLoc && m.gridLoc !== loc) hasMultiPartLoc = true;
                        m.gridLoc = loc;
                        partLocNames.set(loc, "grid");
                    } else if (name === "atlas") {
                        if (m.atlasLoc && m.atlasLoc !== loc) hasMultiPartLoc = true;
                        m.atlasLoc = loc;
                        partLocNames.set(loc, "atlas");
                    } else if (m.map) {
                        if (name === "viewProjection") {
                            if (m.viewLoc && m.viewLoc !== loc) hasMultiMapLoc = true;
                            m.viewLoc = loc;
                            mapViews.set(loc, m.map);
                        } else if (name === "shadowMat") {
                            if (m.lightLoc && m.lightLoc !== loc) hasMultiMapLoc = true;
                            m.lightLoc = loc;
                            m.map.lightLoc = loc;
                            mapLights.set(loc, m.map);
                        } else if (name === "shadowsOn") {
                            if (m.onLoc && m.onLoc !== loc) hasMultiMapLoc = true;
                            m.onLoc = loc;
                            m.map.onLoc = loc;
                            mapSwitches.set(loc, m.map);
                        }
                    } else if (m.egg && name === "lightViewProjection") {
                        m.eggLightLoc = loc;
                        eggViews.add(loc);
                    }
                }
                return loc;
            });
            wrap("uniform1i", f0 => (setSwitch0 = f0, function(loc, v) {
                const m = curMeta;
                let outV = v;
                if (loc) {
                    if (m && m.part && (loc === m.atlasLoc || (hasMultiPartLoc && partLocNames.get(loc) === "atlas"))) {
                        const pp = m.part;
                        if (pp.gl === this) pp.unit = v;
                    }
                    const mp = m && m.map && loc === m.onLoc ? m.map : (hasMultiMapLoc ? mapSwitches.get(loc) : null);
                    if (mp) {
                        mp.shadows = v;
                        if (cfg.noShadows) outV = 0;
                    }
                    if (this === glMain) {
                        const u = getUv(loc);
                        if (u && u.meta === m && u.gen === m.gen) {
                            if (cfg.fastMap && u.k === 1 && u.a === outV) {
                                status.glSaved++;
                                return;
                            }
                            u.k = 1;
                            u.a = outV;
                        }
                    }
                }
                return f0.call(this, loc, outV);
            }));
            wrap("uniform1f", f0 => function(loc, v) {
                if (this === glMain && loc) {
                    const u = getUv(loc), m = curMeta;
                    if (u && u.meta === m && u.gen === m.gen) {
                        if (cfg.fastMap && u.k === 2 && u.a === v) {
                            status.glSaved++;
                            return;
                        }
                        u.k = 2;
                        u.a = v;
                    }
                }
                return f0.call(this, loc, v);
            });
            wrap("uniform2f", f0 => function(loc, x, y) {
                const m = curMeta;
                if (loc) {
                    if (m && m.part && (loc === m.gridLoc || (hasMultiPartLoc && partLocNames.get(loc) === "grid"))) {
                        const pp = m.part;
                        if (pp.gl === this) {
                            pp.gx = x;
                            pp.gy = y;
                        }
                    }
                    if (this === glMain) {
                        const u = getUv(loc);
                        if (u && u.meta === m && u.gen === m.gen) {
                            if (cfg.fastMap && u.k === 3 && u.a === x && u.b === y) {
                                status.glSaved++;
                                return;
                            }
                            u.k = 3;
                            u.a = x;
                            u.b = y;
                        }
                    }
                }
                return f0.call(this, loc, x, y);
            });
            wrap("uniform2fv", f0 => function(loc, v, o, l) {
                const m = curMeta;
                if (loc) {
                    if (m && m.part && v && v.length >= 2 && (loc === m.gridLoc || (hasMultiPartLoc && partLocNames.get(loc) === "grid"))) {
                        const pp = m.part;
                        if (pp.gl === this) {
                            pp.gx = v[0];
                            pp.gy = v[1];
                        }
                    }
                    const u = getUv(loc);
                    if (u) u.k = 0;
                }
                return o === undefined && l === undefined ? f0.call(this, loc, v) : l === undefined ? f0.call(this, loc, v, o) : f0.call(this, loc, v, o, l);
            });
            wrap("uniform3f", f0 => function(loc, x, y, z) {
                if (this === glMain && loc) {
                    const u = getUv(loc), m = curMeta;
                    if (u && u.meta === m && u.gen === m.gen) {
                        if (cfg.fastMap && u.k === 4 && u.a === x && u.b === y && u.c === z) {
                            status.glSaved++;
                            return;
                        }
                        u.k = 4;
                        u.a = x;
                        u.b = y;
                        u.c = z;
                    }
                }
                return f0.call(this, loc, x, y, z);
            });
            wrap("uniform4f", f0 => function(loc, x, y, z, w) {
                if (this === glMain && loc) {
                    const u = getUv(loc), m = curMeta;
                    if (u && u.meta === m && u.gen === m.gen) {
                        if (cfg.fastMap && u.k === 5 && u.a === x && u.b === y && u.c === z && u.d === w) {
                            status.glSaved++;
                            return;
                        }
                        u.k = 5;
                        u.a = x;
                        u.b = y;
                        u.c = z;
                        u.d = w;
                    }
                }
                return f0.call(this, loc, x, y, z, w);
            });
            wrap("drawArrays", f0 => function(mode, first, count) {
                drawn++;
                flushDraw(this);
                return f0.call(this, mode, first, count);
            });
            function handlePartDraw(gl, pp) {
                const curTex = bound2D[pp.unit];
                const isGridParticle = (pp.gx == null ? !!(curTex && atlasTex.has(curTex)) : Math.abs(pp.gx - 16) < 0.5 && Math.abs(pp.gy - 8) < 0.5);
                const isVerifiedAtlas = !!(curTex && atlasTex.has(curTex));
                const isNonParticleTex = !!(atlases.length && curTex && !isVerifiedAtlas);
                const isParticleDraw = isGridParticle && !isNonParticleTex;
                const add = isParticleDraw && blending && blendDst === 1;
                if (add) status.fireDraws++;
                if (!pp.loc) return false;
                const x = isParticleDraw && add && cfg.fire ? 1 : 0,
                    y = isParticleDraw && !add && cfg.puffs ? 1 : 0,
                    mask = isParticleDraw && isVerifiedAtlas ? hideMask : 0;
                if (pp.x !== x || pp.y !== y) try {
                    gl.uniform2f(pp.loc, x, y);
                    pp.x = x;
                    pp.y = y;
                } catch {}
                if (pp.cellsLoc && pp.mask !== mask && typeof gl.uniform1i === "function") try {
                    gl.uniform1i(pp.cellsLoc, mask);
                    pp.mask = mask;
                } catch {}
                return false;
            }
            wrap("drawElementsInstanced", f0 => function(mode, count, type, offset, instanceCount) {
                drawn++;
                const m = curMeta;
                if (m) {
                    if (m.egg && this === glMain) {
                        if (fboTracked && drawFbo !== eggTarget) {
                            eggTarget = drawFbo;
                            eggsKnown = false;
                        }
                        if (cfg.noShadows) {
                            eggs = 0;
                            eggsKnown = false;
                            return;
                        }
                        if (eggsKnown && cfg.fastMap) try {
                            eggsKnown = noteEggs(this, mode, count, type, offset, instanceCount);
                        } catch {
                            eggsKnown = false;
                        }
                    } else if (effectHooksOn) {
                        if (m.glow) {
                            if (blending) {
                                status.bulletDraws++;
                                if (cfg.bullets) { status.skippedDraws++; return; }
                            }
                        } else if (m.part && m.part.gl === this && handlePartDraw(this, m.part)) return;
                    }
                }
                flushDraw(this);
                return f0.call(this, mode, count, type, offset, instanceCount);
            });
            wrap("drawArraysInstanced", f0 => function(mode, first, count, instanceCount) {
                drawn++;
                if (effectHooksOn) {
                    const m = curMeta;
                    if (m) {
                        if (m.glow) {
                            if (blending) {
                                status.bulletDraws++;
                                if (cfg.bullets) { status.skippedDraws++; return; }
                            }
                        } else if (m.part && m.part.gl === this && handlePartDraw(this, m.part)) return;
                    }
                }
                flushDraw(this);
                return f0.call(this, mode, first, count, instanceCount);
            });
            function ensureEffectHooks() {
                if (effectHooksOn) return;
                effectHooksOn = true;
                if (glMain) try {
                    if (!(capKnown & 1) && typeof glMain.isEnabled === "function") blending = !!glMain.isEnabled(3042);
                    if (bDstRGB < 0 && typeof glMain.getParameter === "function") {
                        blendDst = glMain.getParameter(32968) | 0;
                    }
                    if (!texUnitTracked && typeof glMain.getParameter === "function") {
                        const au = glMain.getParameter(34016);
                        if (au >= 33984 && au < 34016) { texUnit = au - 33984; texUnitTracked = true; }
                    }
                } catch {}
            }
            if (cfg.bullets || cfg.fire || cfg.puffs || hideMask) ensureEffectHooks();

            /* Faster Map Drawing. The engine draws the whole map in one call, every triangle of it each frame, wherever you
               look: on Castle about 170,000, two thirds of them behind you or off to the side, where the graphics card works
               on them only to throw them away. When a map is first drawn, its triangles are put in order by place, in parts
               of whole blocks (about 2,000 triangles) with a box around each, as an index list of our own (the engine's
               buffers aren't changed).
               From then on only the parts whose box can touch the screen are drawn, nearest first, so walls close by hide
               what's behind them before it costs anything. A part is left out only when its whole box is past one edge of
               the screen, by the same camera matrix the engine gives the card: nothing that could show is ever left out,
               and nothing more can be seen than before. The picture looks the same; it isn't always the same to the last
               bit: where two blocks touch at exactly the same depth the one drawn last shows, and that can now be the other
               one (16 maps, 1,920 views of 960x540: 2 or 3 pixels a view, nearly all by a shade or two).
               Only the map's own shader as it is in 1.2 is handled; with anything else the engine's draw goes through. */
            const MAP_PART = 2000,
                maps = new WeakMap(), // the engine's vertex array: the map in parts, or null to leave it to the engine
                mapBuffers = new WeakMap(), // a buffer the map is in: that vertex array
                sharedTargets = new WeakSet(); // other bindings can modify a buffer outside the normal upload path
            let mapCounts = new Int32Array(256),
                mapOffsets = new Int32Array(256),
                mapShade = new Uint8Array(256),
                bvhStack = new Int32Array(256),
                bvhMask = new Uint8Array(256);
            // The spatial bounds and face tests assume ordinary position inputs. Check once at
            // link time. Unknown movement, identity-dependent draws or alternate clipping use the
            // game's draw. Ignore comments, including commented-out versions of the transform.
            const isMapShader = all => {
                if (!all.includes("shadowMat") || !all.includes("viewProjection") || /\\[\r\n]/.test(all)) return false;
                const s = all.replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g, " ");
                if (/\bgl_(?:VertexID|InstanceID|DrawID|BaseVertex|BaseInstance|ClipDistance|CullDistance)\w*\b|\binout\b/.test(s) ||
                    /#\s*(?:define|undef|if|ifdef|ifndef|elif)\b|##/.test(s)) return false;
                if (!/\bin\s+vec3\s+position\s*;/.test(s) || !/\buniform\s+mat4\s+shadowMat\s*;/.test(s) ||
                    !/\buniform\s+mat4\s+viewProjection\s*;/.test(s)) return false;
                const init = /\bvec4\s+p\s*=\s*vec4\s*\(\s*position\s*,\s*1\.0?\s*\)\s*;/,
                    clip = /\bgl_Position\s*=\s*viewProjection\s*\*\s*p\s*;/;
                if (!init.test(s) || !clip.test(s)) return false;
                // A single read of p.xyz for the camera vector is fine. Keep the left-hand side
                // intact so assignments, indexing, aliasing and increments still fail closed.
                const rest = s.replace(init, "").replace(clip, "")
                    .replace(/\bin\s+vec3\s+position\s*;/, "").replace(/\buniform\s+mat4\s+viewProjection\s*;/, "")
                    .replace(/\bvPositionFromLight\s*=\s*shadowMat\s*\*\s*p\s*;/, "")
                    .replace(/=\s*(?:\w+(?:\.\w+)?\s*[-+]\s*)?p\s*\.\s*xyz(?:\s*[-+]\s*\w+(?:\.\w+)?)?\s*;/, ";");
                return !/\b(?:p|position|viewProjection|gl_Position)\b/.test(rest);
            };
            // Assign whole blocks to spatial regions and build a flat KD-BVH for branchless hierarchical culling.
            // Plain chunked functions (instead of a JS generator) let V8 TurboFan fully optimize the hot typed-array loops.
            function splitMap(f, first, step, idx, allowFaces) {
                const n = idx.length / 3;
                if (!Number.isInteger(n) || !n) return { next() { return { done: true, value: null }; } };
                // Keep a plane only for ordinary 1.2 game maps. The original list stays usable
                // throughout preparation and when the camera moves beyond the cached region.
                let planes = null;
                if (allowFaces && n <= 400000) try { planes = new Float32Array(n * 4); } catch {}
                let cap = 4096, len = 0;
                let cx = new Int32Array(cap), cy = new Int32Array(cap), cz = new Int32Array(cap), weights = new Int32Array(cap);
                let htMask = 8191, htKeys = new Int32Array(8192).fill(-1), htVals = new Int32Array(8192);
                let wideBlocks = null;
                const owner = new Uint32Array(n);
                let prevKey = -1, prevWide = NaN, curId = 0;
                let phase = 0, tCur = 0;
                let coords, order, part, todo, sizes, hist;
                let nodeCap = 256, nodeCount = 1;
                let nodeLeft = new Int32Array(nodeCap).fill(-1),
                    nodeRight = new Int32Array(nodeCap).fill(-1),
                    nodeAxis = new Int8Array(nodeCap),
                    nodeSplit = new Float32Array(nodeCap),
                    nodeLeaf = new Int32Array(nodeCap).fill(-1);
                let parts = 0, from, count, box, cursor, out;
                const growBlocks = () => {
                    cap <<= 1;
                    const nx = new Int32Array(cap), ny = new Int32Array(cap), nz = new Int32Array(cap), nw = new Int32Array(cap);
                    nx.set(cx); ny.set(cy); nz.set(cz); nw.set(weights);
                    cx = nx; cy = ny; cz = nz; weights = nw;
                };
                const growHash = () => {
                    const oldK = htKeys, oldV = htVals, sz = oldK.length << 1, mask = sz - 1;
                    htKeys = new Int32Array(sz).fill(-1);
                    htVals = new Int32Array(sz);
                    htMask = mask;
                    for (let i = 0; i < oldK.length; i++) {
                        const k = oldK[i];
                        if (k === -1) continue;
                        let s = (Math.imul(k, 2654435761) >>> 0) & mask;
                        while (htKeys[s] !== -1) s = (s + 1) & mask;
                        htKeys[s] = k;
                        htVals[s] = oldV[i];
                    }
                };
                const growNodes = () => {
                    nodeCap <<= 1;
                    const nl = new Int32Array(nodeCap).fill(-1), nr = new Int32Array(nodeCap).fill(-1),
                        na = new Int8Array(nodeCap), ns = new Float32Array(nodeCap), nf = new Int32Array(nodeCap).fill(-1);
                    nl.set(nodeLeft); nr.set(nodeRight); na.set(nodeAxis); ns.set(nodeSplit); nf.set(nodeLeaf);
                    nodeLeft = nl; nodeRight = nr; nodeAxis = na; nodeSplit = ns; nodeLeaf = nf;
                };
                function assignChunk(end) {
                    let id = curId, pk = prevKey, pw = prevWide;
                    for (let t = tCur, j = t * 3; t < end; t++, j += 3) {
                        const a = first + idx[j] * step, b = first + idx[j + 1] * step, c = first + idx[j + 2] * step,
                            fa0 = f[a], fa1 = f[a + 1], fa2 = f[a + 2],
                            fb0 = f[b], fb1 = f[b + 1], fb2 = f[b + 2],
                            fc0 = f[c], fc1 = f[c + 1], fc2 = f[c + 2],
                            x1 = fb0 - fa0, y1 = fb1 - fa1, z1 = fb2 - fa2,
                            x2 = fc0 - fa0, y2 = fc1 - fa1, z2 = fc2 - fa2,
                            nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2,
                            scale = .02 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1),
                            x = Math.floor((fa0 + fb0 + fc0) / 3 - nx * scale),
                            y = Math.floor((fa1 + fb1 + fc1) / 3 - ny * scale),
                            z = Math.floor((fa2 + fb2 + fc2) / 3 - nz * scale);
                        if (!(x >= -32768 && x < 32768 && y >= -32768 && y < 32768 && z >= -32768 && z < 32768)) return false;
                        if (!wideBlocks && x >= -512 && x < 512 && y >= -512 && y < 512 && z >= -512 && z < 512) {
                            const key = (x + 512) | ((y + 512) << 10) | ((z + 512) << 20);
                            if (key !== pk) {
                                let s = (Math.imul(key, 2654435761) >>> 0) & htMask;
                                while (true) {
                                    const k = htKeys[s];
                                    if (k === key) { id = htVals[s]; break; }
                                    if (k === -1) {
                                        if (len >= cap) growBlocks();
                                        id = len++;
                                        cx[id] = x; cy[id] = y; cz[id] = z;
                                        htKeys[s] = key; htVals[s] = id;
                                        if ((len << 1) > htMask) growHash();
                                        break;
                                    }
                                    s = (s + 1) & htMask;
                                }
                                pk = key;
                            }
                        } else {
                            if (!wideBlocks) {
                                wideBlocks = new Map();
                                for (let i = 0; i < len; i++) wideBlocks.set(cx[i] + 65536 * (cy[i] + 65536 * cz[i]), i);
                                pw = NaN;
                            }
                            const key = x + 65536 * (y + 65536 * z);
                            if (key !== pw) {
                                id = wideBlocks.get(key);
                                if (id === undefined) {
                                    if (len >= cap) growBlocks();
                                    id = len++;
                                    cx[id] = x; cy[id] = y; cz[id] = z;
                                    wideBlocks.set(key, id);
                                }
                                pw = key;
                            }
                        }
                        weights[id]++;
                        owner[t] = id;
                    }
                    curId = id; prevKey = pk; prevWide = pw; tCur = end;
                    return true;
                }
                function partitionChunk() {
                    let work = 0;
                    while (todo.length && work < 32768) {
                        const total = todo.pop(), hi = todo.pop(), lo = todo.pop(), nid = todo.pop();
                        let axis = null, axisIdx = 0, span = 0, base = 0;
                        if (total > MAP_PART && hi - lo > 1) for (let d = 0; d < 3; d++) {
                            const values = coords[d];
                            let min = 2147483647, max = -2147483648;
                            for (let i = lo; i < hi; i++) {
                                const val = values[order[i]];
                                if (val < min) min = val;
                                if (val > max) max = val;
                            }
                            work += hi - lo;
                            if (max - min > span) {
                                span = max - min;
                                base = min;
                                axis = values;
                                axisIdx = d;
                            }
                        }
                        if (!axis) {
                            const sid = sizes.length;
                            for (let i = lo; i < hi; i++) part[order[i]] = sid;
                            nodeLeaf[nid] = sid;
                            sizes.push(total);
                            continue;
                        }
                        if (span >= hist.length) hist = new Uint32Array(span + 1);
                        else hist.fill(0, 0, span + 1);
                        for (let i = lo; i < hi; i++) {
                            const k = order[i];
                            hist[axis[k] - base] += weights[k];
                        }
                        let mid = 0, left = 0, half = total >> 1;
                        while (left + hist[mid] <= half) left += hist[mid++];
                        if (!left) left = hist[mid++];
                        let cut = lo;
                        for (let i = lo; i < hi; i++) {
                            const k = order[i];
                            if (axis[k] - base < mid) {
                                order[i] = order[cut];
                                order[cut++] = k;
                            }
                        }
                        if (nodeCount + 2 > nodeCap) growNodes();
                        const lid = nodeCount++, rid = nodeCount++;
                        nodeAxis[nid] = axisIdx;
                        nodeSplit[nid] = base + mid;
                        nodeLeft[nid] = lid;
                        nodeRight[nid] = rid;
                        work += (hi - lo) << 1;
                        todo.push(rid, cut, hi, total - left, lid, lo, cut, left);
                    }
                }
                function scatterChunk(end) {
                    for (let t = tCur, j = t * 3; t < end; t++, j += 3) {
                        const p = part[owner[t]], b = 6 * p;
                        let cur = cursor[p];
                        const v0 = idx[j], v1 = idx[j + 1], v2 = idx[j + 2];
                        out[cur] = v0; out[cur + 1] = v1; out[cur + 2] = v2;
                        cursor[p] = cur + 3;
                        const q0 = first + v0 * step, q1 = first + v1 * step, q2 = first + v2 * step;
                        if (planes) {
                            const ax = f[q0], ay = f[q0 + 1], az = f[q0 + 2],
                                ux = f[q1] - ax, uy = f[q1 + 1] - ay, uz = f[q1 + 2] - az,
                                vx = f[q2] - ax, vy = f[q2 + 1] - ay, vz = f[q2 + 2] - az,
                                nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx,
                                area2 = nx * nx + ny * ny + nz * nz,
                                edge2 = ux * ux + uy * uy + uz * uz + vx * vx + vy * vy + vz * vz;
                            // Keep slivers and degenerate triangles in the original stream. Zero planes
                            // cannot reject anything. Use the winding of the index triplet, never a
                            // smoothed lighting normal. Reserve 0.75 units beyond the reuse radius.
                            if (area2 > 1e-4 * edge2 && area2 > 1e-12 && Number.isFinite(area2)) {
                                const h = (cur / 3) * 4, dx = ux - vx, dy = uy - vy, dz = uz - vz,
                                    inv = 1 / Math.sqrt(Math.max(edge2, dx * dx + dy * dy + dz * dz));
                                // Scale everything by the same upper bound on the longest edge.
                                // This lets the camera test also bound the projected triangle height.
                                planes[h] = nx * inv;
                                planes[h + 1] = ny * inv;
                                planes[h + 2] = nz * inv;
                                planes[h + 3] = ((nx * ax + ny * ay + nz * az) - 2 * Math.sqrt(area2)) * inv;
                            }
                        }
                        let x0 = f[q0], y0 = f[q0 + 1], z0 = f[q0 + 2],
                            x1 = x0, y1 = y0, z1 = z0;
                        let vx = f[q1], vy = f[q1 + 1], vz = f[q1 + 2];
                        if (vx < x0) x0 = vx; else if (vx > x1) x1 = vx;
                        if (vy < y0) y0 = vy; else if (vy > y1) y1 = vy;
                        if (vz < z0) z0 = vz; else if (vz > z1) z1 = vz;
                        vx = f[q2]; vy = f[q2 + 1]; vz = f[q2 + 2];
                        if (vx < x0) x0 = vx; else if (vx > x1) x1 = vx;
                        if (vy < y0) y0 = vy; else if (vy > y1) y1 = vy;
                        if (vz < z0) z0 = vz; else if (vz > z1) z1 = vz;
                        if (x0 < box[b]) box[b] = x0;
                        if (y0 < box[b + 1]) box[b + 1] = y0;
                        if (z0 < box[b + 2]) box[b + 2] = z0;
                        if (x1 > box[b + 3]) box[b + 3] = x1;
                        if (y1 > box[b + 4]) box[b + 4] = y1;
                        if (z1 > box[b + 5]) box[b + 5] = z1;
                    }
                    tCur = end;
                }
                function finishBvh() {
                    const nbox = new Float32Array(6 * nodeCount);
                    const cbox = new Float64Array(6 * nodeCount);
                    for (let id = nodeCount - 1; id >= 0; id--) {
                        const nb = 6 * id, leaf = nodeLeaf[id];
                        let x0, y0, z0, x1, y1, z1;
                        if (leaf >= 0) {
                            const lb = 6 * leaf;
                            x0 = box[lb]; y0 = box[lb + 1]; z0 = box[lb + 2];
                            x1 = box[lb + 3]; y1 = box[lb + 4]; z1 = box[lb + 5];
                        } else {
                            const lb = 6 * nodeLeft[id], rb = 6 * nodeRight[id];
                            x0 = nbox[lb] < nbox[rb] ? nbox[lb] : nbox[rb];
                            y0 = nbox[lb + 1] < nbox[rb + 1] ? nbox[lb + 1] : nbox[rb + 1];
                            z0 = nbox[lb + 2] < nbox[rb + 2] ? nbox[lb + 2] : nbox[rb + 2];
                            x1 = nbox[lb + 3] > nbox[rb + 3] ? nbox[lb + 3] : nbox[rb + 3];
                            y1 = nbox[lb + 4] > nbox[rb + 4] ? nbox[lb + 4] : nbox[rb + 4];
                            z1 = nbox[lb + 5] > nbox[rb + 5] ? nbox[lb + 5] : nbox[rb + 5];
                        }
                        nbox[nb] = x0; nbox[nb + 1] = y0; nbox[nb + 2] = z0;
                        nbox[nb + 3] = x1; nbox[nb + 4] = y1; nbox[nb + 5] = z1;
                        cbox[nb] = (x0 + x1) * 0.5;
                        cbox[nb + 1] = (y0 + y1) * 0.5;
                        cbox[nb + 2] = (z0 + z1) * 0.5;
                        cbox[nb + 3] = (x1 - x0) * 0.5;
                        cbox[nb + 4] = (y1 - y0) * 0.5;
                        cbox[nb + 5] = (z1 - z0) * 0.5;
                    }
                    return {
                        parts, from, count, box, nodeCount, planes,
                        nodeLeft: nodeLeft.subarray(0, nodeCount),
                        nodeRight: nodeRight.subarray(0, nodeCount),
                        nodeAxis: nodeAxis.subarray(0, nodeCount),
                        nodeSplit: nodeSplit.subarray(0, nodeCount),
                        nodeLeaf: nodeLeaf.subarray(0, nodeCount),
                        cbox
                    };
                }
                return {
                    next() {
                        if (phase === 0) {
                            const end = tCur + 8192 < n ? tCur + 8192 : n;
                            if (!assignChunk(end)) { phase = 3; return { done: true, value: null }; }
                            if (tCur < n) return { done: false, value: undefined };
                            coords = [cx, cy, cz];
                            order = new Uint32Array(len);
                            part = new Uint32Array(len);
                            for (let i = 0; i < len; i++) order[i] = i;
                            todo = [0, 0, len, n];
                            sizes = [];
                            hist = new Uint32Array(128);
                            phase = 1;
                            return { done: false, value: undefined };
                        }
                        if (phase === 1) {
                            partitionChunk();
                            if (todo.length) return { done: false, value: undefined };
                            parts = sizes.length;
                            from = new Int32Array(parts);
                            count = new Int32Array(parts);
                            box = new Float32Array(6 * parts);
                            cursor = new Int32Array(parts);
                            out = new Uint32Array(idx.length);
                            for (let i = 0, at = 0; i < parts; i++) {
                                from[i] = at * 4;
                                cursor[i] = at;
                                count[i] = sizes[i] * 3;
                                at += count[i];
                                const b = 6 * i;
                                box[b] = box[b + 1] = box[b + 2] = Infinity;
                                box[b + 3] = box[b + 4] = box[b + 5] = -Infinity;
                            }
                            tCur = 0;
                            phase = 2;
                            return { done: false, value: undefined };
                        }
                        if (phase === 2) {
                            const end = tCur + 8192 < n ? tCur + 8192 : n;
                            scatterChunk(end);
                            if (tCur < n) return { done: false, value: undefined };
                            idx.set(out);
                            phase = 3;
                            return { done: true, value: finishBvh() };
                        }
                        return { done: true, value: null };
                    }
                };
            }
            // What the engine's bound vertex array draws, read back from its buffers once; null when it isn't as expected.
            function readMap(gl, count, ib) {
                const loc = gl.getAttribLocation(current, "position"),
                    attribs = [];
                let f, idx;
                if (loc < 0 || gl.getBufferParameter(gl.ELEMENT_ARRAY_BUFFER, gl.BUFFER_SIZE) !== count * 4) return null;
                for (let l = gl.getParameter(gl.MAX_VERTEX_ATTRIBS) - 1; l >= 0; l--) {
                    const at = k => gl.getVertexAttrib(l, k);
                    if (!at(gl.VERTEX_ATTRIB_ARRAY_ENABLED)) continue;
                    if (at(gl.VERTEX_ATTRIB_ARRAY_INTEGER) || at(gl.VERTEX_ATTRIB_ARRAY_DIVISOR)) return null;
                    attribs.push([l, at(gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING), at(gl.VERTEX_ATTRIB_ARRAY_SIZE), at(gl
                            .VERTEX_ATTRIB_ARRAY_TYPE), at(gl.VERTEX_ATTRIB_ARRAY_NORMALIZED), at(gl.VERTEX_ATTRIB_ARRAY_STRIDE),
                        gl.getVertexAttribOffset(l, gl.VERTEX_ATTRIB_ARRAY_POINTER)
                    ]);
                }
                const pos = attribs.find(a => a[0] === loc);
                if (!pos) return null;
                const vb = pos[1],
                    stride = pos[5] || 12,
                    first = pos[6];
                if (!vb || pos[2] !== 3 || pos[3] !== gl.FLOAT || stride & 3 || first & 3) return null;
                if (sharedTargets.has(ib) || attribs.some(a => sharedTargets.has(a[1]))) return null;
                const was = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
                gl.bindBuffer(gl.ARRAY_BUFFER, vb);
                try {
                    const size = gl.getBufferParameter(gl.ARRAY_BUFFER, gl.BUFFER_SIZE);
                    if (uploadedVertices && uploadedVertices.buffer === vb && uploadedVertices.bytes.byteLength === size &&
                        uploadedIndices && uploadedIndices.buffer === ib && uploadedIndices.bytes.byteLength === count * 4) {
                        f = new Float32Array(uploadedVertices.bytes);
                        idx = new Uint32Array(uploadedIndices.bytes);
                        clearTimeout(expireUploads);
                        forgetUploads();
                    } else {
                        f = new Float32Array(size >> 2);
                        gl.getBufferSubData(gl.ARRAY_BUFFER, 0, f);
                    }
                } finally {
                    gl.bindBuffer(gl.ARRAY_BUFFER, was);
                }
                if (!idx) {
                    idx = new Uint32Array(count);
                    gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, idx);
                }
                return {
                    total: count,
                    ib,
                    vb,
                    loc,
                    attribs,
                    idx,
                    job: splitMap(f, first >> 2, stride >> 2, idx, gameRenderer && first === 0 && stride === 20 &&
                        attribs.length === 3 && attribs.every(a => a[1] === vb && a[5] === stride &&
                            (a === pos || a[2] === 4 && a[4] &&
                                (a[3] === 5121 && a[6] === 12 || a[3] === 5120 && a[6] === 16))) &&
                        curMeta && curMeta.map && curMeta.map.plain),
                    vao: null,
                    own: null
                };
            }
            // Our own vertex array: the engine's corners with the list in its new order.
            function buildMap(gl, map, split, engineVao) {
                const was = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
                map.engineVao = engineVao;
                map.dirty = false;
                map.vao = gl.createVertexArray();
                map.own = gl.createBuffer();
                if (!map.vao || !map.own) throw new Error("Map allocation failed");
                inInternalVao = true;
                try {
                    bindVao0.call(gl, map.vao);
                    for (const [l, buffer, size, type, norm, stride, offset] of map.attribs) {
                        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
                        gl.enableVertexAttribArray(l);
                        gl.vertexAttribPointer(l, size, type, norm, stride, offset);
                    }
                    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, map.own);
                    const bytes = map.idx.byteLength;
                    if (split.planes) try {
                        const bits = gl.getParameter(gl.SUBPIXEL_BITS);
                        if (!Number.isInteger(bits) || bits < 4) throw new Error("Unknown raster precision");
                        const faces = makeFaceCache(map.idx, split.planes, split.parts, bits);
                        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, 2 * bytes, gl.DYNAMIC_DRAW);
                        if (gl.getBufferParameter(gl.ELEMENT_ARRAY_BUFFER, gl.BUFFER_SIZE) === 2 * bytes) {
                            gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, map.idx);
                            map.faces = faces;
                        }
                    } catch {}
                    split.planes = null;
                    if (!map.faces) {
                        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, map.idx, gl.STATIC_DRAW);
                        if (gl.getBufferParameter(gl.ELEMENT_ARRAY_BUFFER, gl.BUFFER_SIZE) !== bytes)
                            throw new Error("Map upload failed");
                    }
                } finally {
                    bindVao0.call(gl, engineVao);
                    gl.bindBuffer(gl.ARRAY_BUFFER, was);
                    inInternalVao = false;
                }
                Object.assign(map, split, {
                    multi: gl.getExtension("WEBGL_multi_draw")
                });
                map.idx = map.job = null;
                if (mapCounts.length < map.parts) {
                    mapCounts = new Int32Array(map.parts);
                    mapOffsets = new Int32Array(map.parts);
                    mapShade = new Uint8Array(map.parts);
                }
                if (bvhStack.length < map.nodeCount) {
                    bvhStack = new Int32Array(map.nodeCount);
                    bvhMask = new Uint8Array(map.nodeCount);
                }
                status.map = map.parts + " parts";
            }

            function dropMap(gl, vao, left) {
                const map = maps.get(vao);
                if (map) {
                    if (mapBuffers.get(map.ib) === vao) mapBuffers.delete(map.ib);
                    if (mapBuffers.get(map.vb) === vao) mapBuffers.delete(map.vb);
                    if (map.vao) gl.deleteVertexArray(map.vao);
                    if (map.own) gl.deleteBuffer(map.own);
                }
                if (left) {
                    setMapRec(vao, null);
                    status.map = "left to the engine";
                } else delMapRec(vao);
            }
            // The map behind the bound vertex array once it's in order; until then, and when it isn't as expected, null.
            function mapOf(gl, count) {
                const vao = vaoTracked ? curVao : (curVao = gl.getParameter(34229), vaoTracked = true, curVao);
                let map = vao ? (symMapFallback ? maps.get(vao) : vao[MAP_SYM]) : null;
                if (map === null) return null;
                if (map && !map.job && !map.dirty && map.total === count) return map;
                const ib = gl.getParameter(34965);
                if (map && (map.total !== count || map.ib !== ib || map.vb !== gl.getVertexAttrib(map.loc, 34975))) {
                    dropMap(gl, vao);
                    map = undefined;
                }
                if (map && !map.job) {
                    map.dirty = false;
                    return map;
                }
                let step = null;
                try {
                    if (!map) {
                        map = readMap(gl, count, ib);
                        // A shared source buffer must never leave two cached copies on one
                        // invalidation entry. Keep the first and pass the other VAO through.
                        if (map && (mapBuffers.has(map.ib) || mapBuffers.has(map.vb))) map = null;
                        if (map) {
                            mapBuffers.set(map.ib, vao);
                            mapBuffers.set(map.vb, vao);
                            status.map = "being put in order";
                        }
                    } else {
                        const end = performance.now() + .6;
                        do step = map.job.next(); while (!step.done && performance.now() < end);
                        if (step.done && !step.value) map = null;
                        else if (step.done) buildMap(gl, map, step.value, vao);
                    }
                } catch {
                    map = null;
                }
                if (!map) dropMap(gl, vao, true);
                else if (!step) setMapRec(vao, map);
                return map && !map.job ? map : null;
            }

            // The egg as the shadow pass draws it, read back once per VAO: its bounding box and instance buffer layout.
            function readEgg(gl, count, type, offset) {
                const loc = gl.getAttribLocation(current, "position"),
                    at = gl.getAttribLocation(current, "instanceWorld"),
                    get = (l, k) => gl.getVertexAttrib(l, k),
                    from = k => get(k, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),
                    start = k => gl.getVertexAttribOffset(k, gl.VERTEX_ATTRIB_ARRAY_POINTER),
                    floats = (k, size, divisor) => get(k, gl.VERTEX_ATTRIB_ARRAY_ENABLED) && get(k, gl.VERTEX_ATTRIB_ARRAY_TYPE) === gl
                    .FLOAT && get(k, gl.VERTEX_ATTRIB_ARRAY_SIZE) === size && get(k, gl.VERTEX_ATTRIB_ARRAY_DIVISOR) === divisor;
                if (loc < 0 || at < 0 || type !== 5123 || !floats(loc, 3, 0)) return null;
                const buffer = from(at),
                    stride = get(at, gl.VERTEX_ATTRIB_ARRAY_STRIDE),
                    step = get(loc, gl.VERTEX_ATTRIB_ARRAY_STRIDE) || 12,
                    vb = from(loc);
                if (!buffer || !vb || stride % 4 || stride < 64 || stride > 128 || step % 4) return null;
                for (let c = 0; c < 4; c++)
                    if (!floats(at + c, 4, 1) || from(at + c) !== buffer || start(at + c) !== 16 * c || get(at + c, gl
                            .VERTEX_ATTRIB_ARRAY_STRIDE) !== stride) return null;
                const idx = new Uint16Array(count);
                gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER, offset, idx);
                let last = 0;
                for (let i = 0; i < count; i++) if (idx[i] > last) last = idx[i];
                const f = new Float32Array(last * (step >> 2) + 3),
                    was = arrayBufTracked ? curArrayBuf : gl.getParameter(gl.ARRAY_BUFFER_BINDING);
                let lo0 = Infinity, lo1 = Infinity, lo2 = Infinity,
                    hi0 = -Infinity, hi1 = -Infinity, hi2 = -Infinity;
                gl.bindBuffer(gl.ARRAY_BUFFER, vb);
                try {
                    gl.getBufferSubData(gl.ARRAY_BUFFER, start(loc), f);
                } finally {
                    gl.bindBuffer(gl.ARRAY_BUFFER, was);
                }
                const fStep = step >> 2;
                for (let i = 0; i < count; i++) {
                    const p = idx[i] * fStep,
                        x = f[p], y = f[p + 1], z = f[p + 2];
                    if (!(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z))) return null;
                    if (x < lo0) lo0 = x; if (x > hi0) hi0 = x;
                    if (y < lo1) lo1 = y; if (y > hi1) hi1 = y;
                    if (z < lo2) lo2 = z; if (z > hi2) hi2 = z;
                }
                const ib = vaoTracked && curVao && vaoElemBuf.has(curVao) ? vaoElemBuf.get(curVao) : gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
                return {
                    count,
                    offset,
                    buffer,
                    stride,
                    vb,
                    ib,
                    cx: (lo0 + hi0) * .5,
                    cy: (lo1 + hi1) * .5,
                    cz: (lo2 + hi2) * .5,
                    hx: (hi0 - lo0) * .5,
                    hy: (hi1 - lo1) * .5,
                    hz: (hi2 - lo2) * .5
                };
            }
            // Eggs about to be drawn into the shadow map: record each egg's light-space box and safe circle scale.
            function noteEggs(gl, mode, count, type, offset, n) {
                const vao = vaoTracked ? curVao : (curVao = gl.getParameter(34229), vaoTracked = true, curVao);
                if (!vao) return false;
                let egg = eggMeshes.get(vao);
                if (egg === undefined) {
                    egg = mode === 4 ? readEgg(gl, count, type, offset) : null;
                    eggMeshes.set(vao, egg);
                    if (egg) {
                        eggBuffers.set(egg.vb, vao);
                        if (egg.ib) eggBuffers.set(egg.ib, vao);
                    }
                }
                if (!egg || mode !== 4 || type !== 5123 || egg.count !== count || egg.offset !== offset || egg.buffer !== eggFrom ||
                    n * egg.stride > eggSize || eggs + n > MAX_EGGS) return false;
                const L = eggLight,
                    L0 = L[0], L1 = L[1], L2 = L[2],
                    L4 = L[4], L5 = L[5], L6 = L[6],
                    L8 = L[8], L9 = L[9], L10 = L[10],
                    L12 = L[12], L13 = L[13], L14 = L[14],
                    aL0 = Math.abs(L0), aL1 = Math.abs(L1), aL2 = Math.abs(L2),
                    aL4 = Math.abs(L4), aL5 = Math.abs(L5), aL6 = Math.abs(L6),
                    aL8 = Math.abs(L8), aL9 = Math.abs(L9), aL10 = Math.abs(L10),
                    cx = egg.cx, cy = egg.cy, cz = egg.cz,
                    hx = egg.hx, hy = egg.hy, hz = egg.hz,
                    step = egg.stride >> 2;
                for (let i = 0; i < n; i++) {
                    const W = i * step,
                        w0 = eggRows[W], w1 = eggRows[W + 1], w2 = eggRows[W + 2],
                        w4 = eggRows[W + 4], w5 = eggRows[W + 5], w6 = eggRows[W + 6],
                        w8 = eggRows[W + 8], w9 = eggRows[W + 9], w10 = eggRows[W + 10],
                        x = w0 * cx + w4 * cy + w8 * cz + eggRows[W + 12],
                        y = w1 * cx + w5 * cy + w9 * cz + eggRows[W + 13],
                        z = w2 * cx + w6 * cy + w10 * cz + eggRows[W + 14],
                        sx = Math.abs(w0) * hx + Math.abs(w4) * hy + Math.abs(w8) * hz,
                        sy = Math.abs(w1) * hx + Math.abs(w5) * hy + Math.abs(w9) * hz,
                        sz = Math.abs(w2) * hx + Math.abs(w6) * hy + Math.abs(w10) * hz,
                        mx = L0 * x + L4 * y + L8 * z + L12,
                        my = L1 * x + L5 * y + L9 * z + L13,
                        mz = L2 * x + L6 * y + L10 * z + L14,
                        ex = aL0 * sx + aL4 * sy + aL8 * sz + .004,
                        ey = aL1 * sx + aL5 * sy + aL9 * sz + .004,
                        ez = aL2 * sx + aL6 * sy + aL10 * sz + .001,
                        b = 5 * eggs++;
                    const x0 = mx - ex, x1 = mx + ex, y0 = my - ey, y1 = my + ey, z0 = mz - ez;
                    if (!(Number.isFinite(x0) && Number.isFinite(x1) && Number.isFinite(y0) && Number.isFinite(y1) && Number.isFinite(z0)))
                        return false;
                    eggBoxes[b] = x0;
                    eggBoxes[b + 1] = x1;
                    eggBoxes[b + 2] = y0;
                    eggBoxes[b + 3] = y1;
                    eggBoxes[b + 4] = z0;
                    // Keep the egg inside the un-faded inner half of the scaled shadow circle.
                    const reach = Math.hypot(Math.abs(mx) + ex, Math.abs(my) + ey);
                    let k = 1;
                    while (k < 16 && reach * k * 2 < .5) k <<= 1;
                    eggScales[eggs - 1] = k;
                }
                return true;
            }
            function shadowsKnown(rec) {
                const S = rec.light;
                if (!rec.plain || rec.shadows !== 1 || !rec.lit || !rec.onLoc || !rec.lightLoc || !eggsKnown ||
                    S[3] || S[7] || S[11] || S[15] !== 1) return false;
                for (let k = 0; k < 16; k++) if (S[k] !== eggLight[k]) return false;
                return true;
            }
            // Can an egg shadow reach this AABB? 0 = no shadow possible; else max safe power-of-2 circle shrink (1..16).
            function shaded(S, cx, cy, cz, hx, hy, hz) {
                const s0 = S[0], s1 = S[1], s2 = S[2],
                    s4 = S[4], s5 = S[5], s6 = S[6],
                    s8 = S[8], s9 = S[9], s10 = S[10],
                    x = s0 * cx + s4 * cy + s8 * cz + S[12],
                    y = s1 * cx + s5 * cy + s9 * cz + S[13],
                    w = (s0 < 0 ? -s0 : s0) * hx + (s4 < 0 ? -s4 : s4) * hy + (s8 < 0 ? -s8 : s8) * hz,
                    h = (s1 < 0 ? -s1 : s1) * hx + (s5 < 0 ? -s5 : s5) * hy + (s9 < 0 ? -s9 : s9) * hz;
                if (x - w > 1 || x + w < -1 || y - h > 1 || y + h < -1) return 0;
                const far = s2 * cx + s6 * cy + s10 * cz + S[14] +
                    (s2 < 0 ? -s2 : s2) * hx + (s6 < 0 ? -s6 : s6) * hy + (s10 < 0 ? -s10 : s10) * hz;
                if (!(far < .999)) return 1;
                let scale = 0;
                for (let e = 0, b = 0; e < eggs; e++, b += 5)
                    if (x - w < eggBoxes[b + 1] && x + w > eggBoxes[b] && y - h < eggBoxes[b + 3] && y + h > eggBoxes[b + 2] &&
                        far > eggBoxes[b + 4] && (!scale || eggScales[e] < scale)) scale = eggScales[e];
                return scale;
            }
            function syncShadowsOn(gl, rec, want) {
                if (!rec.onLoc || !setSwitch0) return;
                const u = getUv(rec.onLoc);
                if (u && u.k === 1 && u.a === want) return;
                setSwitch0.call(gl, rec.onLoc, want);
                if (u) { u.k = 1; u.a = want; }
            }

            // For a perspective matrix with negative determinant of the x,y,w rows and
            // CCW fronts, the screen-facing test is dot(cross(B-A,C-A), eye-A) >= 0.
            // The signed distance to that plane changes by at most the distance the eye
            // moves. Only omit faces more than 2 units behind their plane, reuse for
            // 1.25 units at most and keep the original order of every surviving triangle.
            function makeFaceCache(idx, planes, parts, bits) {
                return {
                    idx, planes, work: new Uint32Array(idx.length),
                    // Require more than three subpixel steps of altitude before rounding,
                    // including on hardware reporting less than eight fractional bits.
                    guard: .0001 * (1 << (8 - Math.min(bits, 8))),
                    count: new Int32Array(parts), from: new Int32Array(parts),
                    pending: new Int32Array(parts), order: new Int32Array(parts),
                    ready: false, building: false,
                    x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0,
                    src: 0, dst: 0, part: 0, start: 0
                };
            }
            function faceRanges(gl, map, x, y, z) {
                const a = map.faces;
                if (!(Math.abs(x) < 512 && Math.abs(y) < 512 && Math.abs(z) < 512)) return map;
                const dx = x - a.x, dy = y - a.y, dz = z - a.z,
                    dist2 = dx * dx + dy * dy + dz * dz;
                if (!a.building && a.ready && dist2 < .5625) return a;
                if (!a.building) {
                    a.tx = x; a.ty = y; a.tz = z;
                    a.src = a.dst = a.part = a.start = 0;
                    a.building = true;
                    // Store neighbouring ranges together in the order the eye currently sees.
                    // drawMap still traverses the live tree. Crossing a split may mean extra
                    // calls, but never changes the order of the surviving triangles.
                    let sp = 1, at = 0;
                    bvhStack[0] = 0;
                    while (sp) {
                        const id = bvhStack[--sp], leaf = map.nodeLeaf[id];
                        if (leaf >= 0) {
                            a.order[at++] = leaf;
                        } else {
                            const ax = map.nodeAxis[id], coord = ax === 0 ? x : ax === 1 ? y : z;
                            const high = coord >= map.nodeSplit[id];
                            bvhStack[sp++] = high ? map.nodeLeft[id] : map.nodeRight[id];
                            bvhStack[sp++] = high ? map.nodeRight[id] : map.nodeLeft[id];
                        }
                    }
                }
                const p = a.planes, idx = a.idx, work = a.work, tx = a.tx, ty = a.ty, tz = a.tz;
                let pos = a.src, dst = a.dst, part = a.part, start = a.start;
                // Bound preparation work per draw. A fast turn doesn't require rebuilding.
                let budget = 8192 * 3;
                while (part < map.parts && budget) {
                    const leaf = a.order[part], amount = Math.min(budget, map.count[leaf] - pos);
                    let j = (map.from[leaf] >>> 2) + pos;
                    // Bound eye-to-vertex distance for this entire leaf, including the
                    // allowed 1.25 units of motion. Only the current list uses this margin.
                    const until = j + amount, b = leaf * 6, box = map.box,
                        rx = Math.max(Math.abs(tx - box[b]), Math.abs(tx - box[b + 3])),
                        ry = Math.max(Math.abs(ty - box[b + 1]), Math.abs(ty - box[b + 4])),
                        rz = Math.max(Math.abs(tz - box[b + 2]), Math.abs(tz - box[b + 5])),
                        radius = Math.sqrt(rx * rx + ry * ry + rz * rz) + 1.25,
                        margin = a.guard * radius * radius;
                    budget -= amount;
                    pos += amount;
                    for (let h = j / 3 * 4; j < until; j += 3, h += 4) {
                        // Advance only for kept triplets. The next write overwrites a rejected
                        // triplet, and only the committed prefix is uploaded.
                        const keep = !(p[h] * tx + p[h + 1] * ty + p[h + 2] * tz + margin < p[h + 3]);
                        work[dst] = idx[j];
                        work[dst + 1] = idx[j + 1];
                        work[dst + 2] = idx[j + 2];
                        dst += keep * 3;
                    }
                    if (pos === map.count[leaf]) {
                        pos = 0;
                        a.pending[part++] = dst - start;
                        start = dst;
                    }
                }
                if (part < map.parts) {
                    a.src = pos; a.dst = dst; a.part = part; a.start = start;
                    return a.ready && dist2 <= 1.5625 ? a : map;
                }
                a.building = false;
                const u = x - tx, v = y - ty, w = z - tz;
                if (u * u + v * v + w * w > 1.5625 || !dst) return map;
                // The second half belongs solely to this accelerator. The first half is
                // the full sorted map and remains a complete, immediately usable fallback.
                inInternalVao = true;
                try {
                    bindVao0.call(gl, map.vao);
                    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, idx.byteLength, work, 0, dst);
                } finally {
                    bindVao0.call(gl, map.engineVao);
                    inInternalVao = false;
                }
                for (let i = 0, off = idx.byteLength; i < map.parts; i++) {
                    const leaf = a.order[i];
                    a.from[leaf] = off;
                    a.count[leaf] = a.pending[i];
                    off += 4 * a.pending[i];
                }
                a.ready = true;
                a.x = tx; a.y = ty; a.z = tz;
                status.mapLists++;
                return a;
            }
            function drawMap(gl, draw, map, rec, engineVao) {
                const m = rec.view, S = rec.light,
                    cbox = map.cbox,
                    nodeLeft = map.nodeLeft, nodeRight = map.nodeRight,
                    nodeAxis = map.nodeAxis, nodeSplit = map.nodeSplit, nodeLeaf = map.nodeLeaf,
                    splitShadow = !cfg.noShadows && shadowsKnown(rec),
                    xa = m[0], xb = m[4], xc = m[8], xd = m[12],
                    ya = m[1], yb = m[5], yc = m[9], yd = m[13],
                    za = m[2], zb = m[6], zc = m[10], zd = m[14],
                    wa = m[3], wb = m[7], wc = m[11], wd = m[15],
                    ea = yb * wc - yc * wb, eb = yc * wa - ya * wc, ec = ya * wb - yb * wa,
                    det = xa * ea + xb * eb + xc * ec,
                    eye = Math.abs(det) > 1e-6,
                    invDet = eye ? -1 / det : 0,
                    ex = eye ? (xd * ea + yd * (wb * xc - wc * xb) + wd * (xb * yc - xc * yb)) * invDet : 0,
                    ey = eye ? (xd * eb + yd * (wc * xa - wa * xc) + wd * (xc * ya - xa * yc)) * invDet : 0,
                    ez = eye ? (xd * ec + yd * (wa * xb - wb * xa) + wd * (xa * yb - xb * ya)) * invDet : 0,
                    // Precomputed frustum planes + absolute normals for branchless center/half-extent tests
                    p0a = wa + xa, p0b = wb + xb, p0c = wc + xc, p0d = wd + xd, p0e = -1e-3 * (1 + Math.abs(p0d)),
                    ap0a = p0a < 0 ? -p0a : p0a, ap0b = p0b < 0 ? -p0b : p0b, ap0c = p0c < 0 ? -p0c : p0c,
                    p1a = wa - xa, p1b = wb - xb, p1c = wc - xc, p1d = wd - xd, p1e = -1e-3 * (1 + Math.abs(p1d)),
                    ap1a = p1a < 0 ? -p1a : p1a, ap1b = p1b < 0 ? -p1b : p1b, ap1c = p1c < 0 ? -p1c : p1c,
                    p2a = wa + ya, p2b = wb + yb, p2c = wc + yc, p2d = wd + yd, p2e = -1e-3 * (1 + Math.abs(p2d)),
                    ap2a = p2a < 0 ? -p2a : p2a, ap2b = p2b < 0 ? -p2b : p2b, ap2c = p2c < 0 ? -p2c : p2c,
                    p3a = wa - ya, p3b = wb - yb, p3c = wc - yc, p3d = wd - yd, p3e = -1e-3 * (1 + Math.abs(p3d)),
                    ap3a = p3a < 0 ? -p3a : p3a, ap3b = p3b < 0 ? -p3b : p3b, ap3c = p3c < 0 ? -p3c : p3c,
                    p4a = wa + za, p4b = wb + zb, p4c = wc + zc, p4d = wd + zd, p4e = -1e-3 * (1 + Math.abs(p4d)),
                    ap4a = p4a < 0 ? -p4a : p4a, ap4b = p4b < 0 ? -p4b : p4b, ap4c = p4c < 0 ? -p4c : p4c;
                let ranges = map;
                if (map.faces && rec.plain && det < -1e-6 && hwCull === 1 &&
                    curCullFace === 1029 && curFrontFace === 2305) try {
                    // A lower bound for either projected axis. The altitude of an unclipped
                    // triangle is at least focal * abs(N dot (eye - A)) / (maxEdge * radius²).
                    const normW2 = wa * wa + wb * wb + wc * wc,
                        normXY = Math.sqrt(xa * xa + xb * xb + xc * xc + ya * ya + yb * yb + yc * yc),
                        focal = -det * Math.min(vpW, vpH) / (2 * normW2 * normXY);
                    if (focal > 128 && Number.isFinite(focal)) ranges = faceRanges(gl, map, ex, ey, ez);
                } catch { map.faces = null; }
                // The altitude bound only covers intact triangles. Retain the full ranges for
                // leaves touching any clip plane, including the far plane (bit 64).
                const from = ranges.from, count = ranges.count, filtered = ranges !== map,
                    p5a = wa - za, p5b = wb - zb, p5c = wc - zc, p5d = wd - zd,
                    p5e = 1e-3 * (1 + Math.abs(p5d));
                let n = 0, parts = 0, dark = 0, sum = 0, sp = 1, saved = 0;
                bvhStack[0] = 0;
                bvhMask[0] = (splitShadow ? 63 : 31) | (filtered ? 64 : 0);
                while (sp > 0) {
                    const id = bvhStack[--sp];
                    let mask = bvhMask[sp];
                    let sh = 0;
                    if (mask) {
                        const b = id * 6;
                        const cx = cbox[b], cy = cbox[b + 1], cz = cbox[b + 2],
                            hx = cbox[b + 3], hy = cbox[b + 4], hz = cbox[b + 5];
                        if (mask & 1) {
                            const d = p0a * cx + p0b * cy + p0c * cz + p0d, r = ap0a * hx + ap0b * hy + ap0c * hz;
                            if (d + r < p0e) continue;
                            if (d - r >= (filtered ? -p0e : p0e)) mask &= ~1;
                        }
                        if (mask & 2) {
                            const d = p1a * cx + p1b * cy + p1c * cz + p1d, r = ap1a * hx + ap1b * hy + ap1c * hz;
                            if (d + r < p1e) continue;
                            if (d - r >= (filtered ? -p1e : p1e)) mask &= ~2;
                        }
                        if (mask & 4) {
                            const d = p2a * cx + p2b * cy + p2c * cz + p2d, r = ap2a * hx + ap2b * hy + ap2c * hz;
                            if (d + r < p2e) continue;
                            if (d - r >= (filtered ? -p2e : p2e)) mask &= ~4;
                        }
                        if (mask & 8) {
                            const d = p3a * cx + p3b * cy + p3c * cz + p3d, r = ap3a * hx + ap3b * hy + ap3c * hz;
                            if (d + r < p3e) continue;
                            if (d - r >= (filtered ? -p3e : p3e)) mask &= ~8;
                        }
                        if (mask & 16) {
                            const d = p4a * cx + p4b * cy + p4c * cz + p4d, r = ap4a * hx + ap4b * hy + ap4c * hz;
                            if (d + r < p4e) continue;
                            if (d - r >= (filtered ? -p4e : p4e)) mask &= ~16;
                        }
                        if (mask & 64) {
                            const d = p5a * cx + p5b * cy + p5c * cz + p5d,
                                r = Math.abs(p5a) * hx + Math.abs(p5b) * hy + Math.abs(p5c) * hz;
                            if (d - r >= p5e) mask &= ~64;
                        }
                        if (mask & 32) {
                            sh = shaded(S, cx, cy, cz, hx, hy, hz);
                            if (!sh) mask &= ~32;
                        }
                    }
                    const leaf = nodeLeaf[id];
                    if (leaf >= 0) {
                        const full = filtered && (mask & 95),
                            cp = full ? map.count[leaf] : count[leaf],
                            off = full ? map.from[leaf] : from[leaf],
                            st = splitShadow ? sh : (cfg.noShadows ? 0 : 1);
                        saved += map.count[leaf] - cp;
                        if (!cp) continue;
                        parts++;
                        if (st === 1) dark++;
                        // Coalesce contiguous index ranges with identical shadow state (preserves exact near-to-far order).
                        if (n > 0 && mapShade[n - 1] === st && mapOffsets[n - 1] + (mapCounts[n - 1] << 2) === off) {
                            mapCounts[n - 1] += cp;
                        } else {
                            mapCounts[n] = cp;
                            mapOffsets[n] = off;
                            mapShade[n++] = st;
                        }
                        sum += cp;
                    } else {
                        const left = nodeLeft[id], right = nodeRight[id];
                        let near = left, far = right;
                        if (eye) {
                            const ax = nodeAxis[id];
                            const coord = ax === 0 ? ex : ax === 1 ? ey : ez;
                            if (coord >= nodeSplit[id]) { near = right; far = left; }
                        }
                        bvhStack[sp] = far;
                        bvhMask[sp++] = mask;
                        bvhStack[sp] = near;
                        bvhMask[sp++] = mask;
                    }
                }
                status.mapDrawn = sum;
                status.mapBackfaces = saved / 3;
                status.mapTotal = map.total;
                status.mapShadows = cfg.noShadows ? "off" : splitShadow ? dark + " of " + parts + " parts" :
                    rec.shadows === 0 ? "off (game)" : "all parts";
                if (!n) return;
                if (cfg.noShadows) syncShadowsOn(gl, rec, 0);
                else if (!splitShadow && rec.shadows >= 0) syncShadowsOn(gl, rec, rec.shadows);
                let on = true, scale = 1;
                const uOn = splitShadow ? getUv(rec.onLoc) : null;
                if (splitShadow && uOn && uOn.k === 1) on = !!uOn.a;
                const shade = to => {
                    if (!to !== !on) {
                        const v = (on = !!to) ? 1 : 0;
                        setSwitch0.call(gl, rec.onLoc, v);
                        if (uOn) { uOn.k = 1; uOn.a = v; }
                    }
                    if (!to || to === scale) return;
                    scale = to;
                    if (to === 1) {
                        setMatrix0.call(gl, rec.lightLoc, false, S);
                    } else {
                        for (let k = 0; k < 16; k++) mapLight[k] = S[k] * to;
                        setMatrix0.call(gl, rec.lightLoc, false, mapLight);
                    }
                };
                try {
                    bindVao0.call(gl, map.vao);
                    if (!splitShadow) {
                        if (map.multi) {
                            try {
                                return map.multi.multiDrawElementsWEBGL(4, mapCounts, 0, 5125, mapOffsets, 0, n);
                            } catch {
                                map.multi = null;
                            }
                        }
                        for (let i = 0; i < n; i++) draw.call(gl, 4, mapCounts[i], 5125, mapOffsets[i]);
                    } else {
                        for (let i = 0; i < n;) {
                            let end = i + 1;
                            const st = mapShade[i];
                            while (end < n && mapShade[end] === st) end++;
                            shade(st);
                            if (map.multi) {
                                try {
                                    map.multi.multiDrawElementsWEBGL(4, mapCounts, i, 5125, mapOffsets, i, end - i);
                                } catch {
                                    map.multi = null;
                                    for (let k = i; k < end; k++) draw.call(gl, 4, mapCounts[k], 5125, mapOffsets[k]);
                                }
                            } else {
                                for (let k = i; k < end; k++) draw.call(gl, 4, mapCounts[k], 5125, mapOffsets[k]);
                            }
                            i = end;
                        }
                    }
                } finally {
                    if (splitShadow) shade(1);
                    bindVao0.call(gl, engineVao);
                }
            }
            wrap("bindVertexArray", f0 => function(vao) {
                if (this === glMain && !inInternalVao) {
                    const v = vao || null;
                    if (cfg.fastMap && vaoTracked && curVao === v) {
                        status.glSaved++;
                        return;
                    }
                    curVao = v;
                    vaoTracked = true;
                }
                return f0.call(this, vao);
            });
            // Uniform, pixel-transfer and transform-feedback targets can be written without
            // going through ARRAY_BUFFER or COPY_WRITE_BUFFER. Stop caching such a buffer
            // even if it is bound as a map again while another target can still write to it.
            function shareBuffer(gl, buf) {
                if (!buf || typeof buf !== "object" || sharedTargets.has(buf)) return;
                sharedTargets.add(buf);
                const vao = mapBuffers.get(buf);
                if (vao) dropMap(gl, vao, true);
                if (uploadedVertices && uploadedVertices.buffer === buf) uploadedVertices = null;
                if (uploadedIndices && uploadedIndices.buffer === buf) uploadedIndices = null;
            }
            for (const name of ["bindBufferBase", "bindBufferRange"]) {
                wrap(name, f0 => function(target, index, buf) {
                    const r = f0.apply(this, arguments);
                    if (this === glMain && !inInternalVao && buf) shareBuffer(this, buf);
                    return r;
                });
            }
            wrap("bindBuffer", f0 => function(target, buf) {
                if (this === glMain && !inInternalVao) {
                    const b = buf || null;
                    if (target === 34962) { curArrayBuf = b; arrayBufTracked = true; }
                    else if (target === 34963) {
                        if (curVao) {
                            vaoElemBuf.set(curVao, b);
                            const m = symMapFallback ? maps.get(curVao) : curVao[MAP_SYM];
                            if (m && !m.job && m.ib !== b) m.dirty = true;
                        } else if (vaoTracked) {
                            defaultElemBuf = b;
                            defaultElemTracked = true;
                        }
                    } else if (target === 36662) { curCopyRead = b; copyReadTracked = true; }
                    else if (target === 36663) { curCopyWrite = b; copyWriteTracked = true; }
                    else if (b) shareBuffer(this, b);
                }
                return f0.call(this, target, buf);
            });
            wrap("deleteBuffer", f0 => function(buf) {
                if (this === glMain && buf) {
                    if (curArrayBuf === buf) curArrayBuf = null;
                    if (curCopyRead === buf) curCopyRead = null;
                    if (curCopyWrite === buf) curCopyWrite = null;
                    if (defaultElemBuf === buf) defaultElemBuf = null;
                    if (curVao && vaoElemBuf.get(curVao) === buf) vaoElemBuf.set(curVao, null);
                    const vao = mapBuffers.get(buf);
                    if (vao) dropMap(this, vao);
                    if (uploadedVertices && uploadedVertices.buffer === buf) uploadedVertices = null;
                    if (uploadedIndices && uploadedIndices.buffer === buf) uploadedIndices = null;
                    if (eggBuffers.has(buf)) { eggMeshes.delete(eggBuffers.get(buf)); eggBuffers.delete(buf); }
                    if (buf === eggFrom) eggFrom = null;
                }
                return f0.call(this, buf);
            });
            wrap("vertexAttribPointer", f0 => function(idx, size, type, norm, stride, off) {
                if (!inInternalVao && curVao && this === glMain) {
                    const m = symMapFallback ? maps.get(curVao) : curVao[MAP_SYM];
                    if (m) {
                        const a = m.attribs.find(v => v[0] === idx);
                        if (!a || !arrayBufTracked || a[1] !== curArrayBuf || a[2] !== size || a[3] !== type ||
                            !!a[4] !== !!norm || a[5] !== stride || a[6] !== off) dropMap(this, curVao);
                    }
                }
                return f0.call(this, idx, size, type, norm, stride, off);
            });
            // VAO edits during preparation or play invalidate the cached layout too.
            for (const name of ["enableVertexAttribArray", "disableVertexAttribArray", "vertexAttribDivisor", "vertexAttribIPointer"]) {
                wrap(name, f0 => function(idx) {
                    if (!inInternalVao && curVao && this === glMain) {
                        const m = symMapFallback ? maps.get(curVao) : curVao[MAP_SYM];
                        if (m && !(name === "vertexAttribDivisor" && arguments[1] === 0) &&
                            !(name === "enableVertexAttribArray" && m.attribs.some(v => v[0] === idx))) dropMap(this, curVao);
                    }
                    return f0.apply(this, arguments);
                });
            }
            wrap("uniformMatrix4fv", f0 => (setMatrix0 = f0, function(loc, flip, m, o, l) {
                const cm = curMeta;
                if (loc) {
                    const rec = cm && loc === cm.viewLoc ? cm.map : (hasMultiMapLoc ? mapViews.get(loc) : null);
                    if (rec) {
                        rec.known = !flip && !!m && m.length === 16 && !o && (!l || l === 16);
                        if (rec.known) rec.view.set(m);
                    } else {
                        const lit = cm && loc === cm.lightLoc ? cm.map : (hasMultiMapLoc ? mapLights.get(loc) : null);
                        if (lit) {
                            const fits = !flip && !!m && m.length === 16 && !o && (!l || l === 16);
                            lit.lit = fits;
                            if (fits) lit.light.set(m);
                        } else if ((cm && loc === cm.eggLightLoc) || eggViews.has(loc)) {
                            const fits = !flip && !!m && m.length === 16 && !o && (!l || l === 16);
                            if (fits) eggLight.set(m);
                            else eggLight.fill(NaN);
                        }
                    }
                    if (this === glMain) {
                        const u = getUv(loc);
                        if (u && u.meta === cm && u.gen === cm.gen) {
                            if (!flip && m instanceof Float32Array && m.length === 16 && !o && (!l || l === 16)) {
                                let um = u.m;
                                if (cfg.fastMap && u.k === 6 && um &&
                                    um[0] === m[0] && um[1] === m[1] && um[2] === m[2] && um[3] === m[3] &&
                                    um[4] === m[4] && um[5] === m[5] && um[6] === m[6] && um[7] === m[7] &&
                                    um[8] === m[8] && um[9] === m[9] && um[10] === m[10] && um[11] === m[11] &&
                                    um[12] === m[12] && um[13] === m[13] && um[14] === m[14] && um[15] === m[15]) {
                                    status.glSaved++;
                                    return;
                                }
                                if (!um) u.m = um = new Float32Array(16);
                                um.set(m);
                                u.k = 6;
                            } else {
                                u.k = 0;
                            }
                        }
                    }
                }
                return o === undefined && l === undefined ? f0.call(this, loc, flip, m) : l === undefined ? f0.call(this, loc, flip, m, o) : f0.call(this, loc, flip, m, o, l);
            }));
            // In 1.2 the game's map arrives as two full, static byte arrays. Keep a short-lived
            // copy before the engine reuses the memory. This avoids synchronizing with the GPU to
            // read back several MB on the first draw. Only a matching, unchanged buffer qualifies.
            let uploadedVertices = null, uploadedIndices = null, expireUploads = 0;
            function forgetUploads() {
                uploadedVertices = uploadedIndices = null;
                expireUploads = 0;
            }
            function uploadedMap(target, buffer, data) {
                const n = data.byteLength;
                if (n <= 120000 || n > 32 * 1024 * 1024 || n % (target === 34962 ? 20 : 12)) return;
                const copy = {buffer, bytes: new Uint8Array(data).buffer};
                if (target === 34962) uploadedVertices = copy;
                else uploadedIndices = copy;
                if (!expireUploads) expireUploads = setTimeout(forgetUploads, 3000);
            }
            function changedMap(gl, target) {
                let b;
                if (target === 34962) b = arrayBufTracked ? curArrayBuf : gl.getParameter(34964);
                else if (target === 34963) b = vaoTracked ? (curVao ? (vaoElemBuf.has(curVao) ? vaoElemBuf.get(curVao) : gl.getParameter(34965)) : (defaultElemTracked ? defaultElemBuf : gl.getParameter(34965))) : gl.getParameter(34965);
                else if (target === 36662) b = copyReadTracked ? curCopyRead : gl.getParameter(36662);
                else if (target === 36663) b = copyWriteTracked ? curCopyWrite : gl.getParameter(36663);
                else b = gl.getParameter(target);
                if (!b) return null;
                if (uploadedVertices && uploadedVertices.buffer === b) uploadedVertices = null;
                if (uploadedIndices && uploadedIndices.buffer === b) uploadedIndices = null;
                const vao = mapBuffers.get(b), map = vao && maps.get(vao);
                if (map) dropMap(gl, vao, !!map.job);
                if (eggBuffers.has(b)) { eggMeshes.delete(eggBuffers.get(b)); eggBuffers.delete(b); }
                if (target === 34962 && b === eggFrom) eggFrom = null;
                return b;
            }
            // The game makes a new byte view for each upload. Reuse one view per large, fixed buffer.
            // A WebGL 2 offset and length select exactly the bytes the game supplied. The original
            // view stays available to map and shadow tracking below. A grown Wasm buffer has a new key.
            const dynamicViews = new WeakMap();
            wrap("bufferData", f0 => function(target, data, usage, srcOff, len) {
                let full = null, start = 0, bytes = 0;
                if (arguments.length === 3 && target === 34962 && usage === 35048 && gameRenderer &&
                    this === glMain && !inInternalVao && cfg.fastMap && cfg.locked && cfg.uncap &&
                    !cfg.ctl && !cfg.target && !cfg.background) try {
                    if (data instanceof Uint8Array && data.constructor === Uint8Array && data.byteLength > 0) {
                        const storage = data.buffer;
                        if (storage instanceof ArrayBuffer && !storage.resizable &&
                            storage.byteLength >= 1048576 && storage.byteLength <= 2147483647) {
                            start = data.byteOffset;
                            bytes = data.byteLength;
                            full = dynamicViews.get(storage);
                            if (!full) {
                                full = new Uint8Array(storage);
                                dynamicViews.set(storage, full);
                            }
                        }
                    }
                } catch {
                    full = null;
                }
                const r = full ? f0.call(this, target, full, usage, start, bytes) :
                    srcOff === undefined ? f0.call(this, target, data, usage) :
                    len === undefined ? f0.call(this, target, data, usage, srcOff) : f0.call(this, target, data, usage, srcOff, len);
                if (!inInternalVao && this === glMain && (target === 34962 || target === 34963 || target === 36663 || target === 36662)) try {
                    const b = changedMap(this, target);
                    if (b && target === 34962 && curMeta && curMeta.egg && !cfg.noShadows && srcOff === undefined &&
                        ArrayBuffer.isView(data) && data.byteLength <= eggBytes.length) {
                        eggBytes.set(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
                        eggFrom = b;
                        eggSize = data.byteLength;
                    } else if (b && gameRenderer && cfg.fastMap && srcOff === undefined &&
                        usage === 35044 && (target === 34962 || target === 34963) && data instanceof Uint8Array) {
                        uploadedMap(target, b, data);
                    }
                } catch {
                    eggFrom = null;
                }
                return r;
            });
            wrap("bufferSubData", f0 => function(target, off, data, srcOff, len) {
                const r = srcOff === undefined ? f0.call(this, target, off, data) : len === undefined ? f0.call(this, target, off, data, srcOff) : f0.call(this, target, off, data, srcOff, len);
                if (!inInternalVao && this === glMain && (target === 34962 || target === 34963 || target === 36663 || target === 36662)) try {
                    changedMap(this, target);
                } catch {}
                return r;
            });
            wrap("copyBufferSubData", f0 => function(src, dest, ro, wo, sz) {
                const r = f0.call(this, src, dest, ro, wo, sz);
                if (!inInternalVao && this === glMain && (dest === 34962 || dest === 34963 || dest === 36662 || dest === 36663)) try {
                    changedMap(this, dest);
                } catch {}
                return r;
            });
            wrap("deleteVertexArray", f0 => function(vao) {
                try {
                    if (vao) {
                        if (maps.get(vao)) dropMap(this, vao);
                        eggMeshes.delete(vao);
                        vaoElemBuf.delete(vao);
                    }
                    if (vao === curVao) { curVao = null; vaoTracked = false; }
                } catch {}
                return f0.call(this, vao);
            });
            wrap("drawElements", f0 => function(mode, count, type, offset) {
                flushDraw(this);
                const rec = this === glMain && curMeta ? curMeta.map : null;
                if (rec) {
                    if (count > 3e4 && cfg.fastMap && mode === 4 && type === 5125 && offset === 0 && count % 3 === 0 && rec.known) {
                        let map = null;
                        if (vaoTracked && curVao) {
                            const cached = symMapFallback ? maps.get(curVao) : curVao[MAP_SYM];
                            if (cached && !cached.job && !cached.dirty && cached.total === count) map = cached;
                        }
                        if (!map) try {
                            map = mapOf(this, count);
                        } catch {}
                        if (map) return drawMap(this, f0, map, rec, map.engineVao);
                    }
                    if (cfg.noShadows) {
                        syncShadowsOn(this, rec, 0);
                        status.mapShadows = "off";
                    } else if (rec.shadows >= 0) {
                        syncShadowsOn(this, rec, rec.shadows);
                    }
                }
                return f0.call(this, mode, count, type, offset);
            });

            /* Faster Screen Clearing: clear/bindTexture hooks are merged above for single-dispatch overhead. */
            if (gameRenderer) {
                wrap("blitFramebuffer", f0 => function(a, b, c, d, e, f, g, h, i, j) {
                    if (split) this.depthRange(0, 1);
                    covered = sky ? drawing : null;
                    split = 0;
                    // A page canvas may be composited between callbacks. Keep all of its copies.
                    if (unseen && this === glMain && fboTracked && drawFbo === null) {
                        status.unseen++;
                        return;
                    }
                    return f0.call(this, a, b, c, d, e, f, g, h, i, j);
                });
                wrap("invalidateFramebuffer", f0 => function(kind, attachments) {
                    if (kind === 36008 && fastClearOn && inWorker && this === glMain) return;
                    return f0.call(this, kind, attachments);
                });
            }

            /* Disable Anti-Aliasing, and Light Anti-Aliasing (2 samples a pixel instead of the game's 4). The engine asks for
               its colour and depth with the same count, so both change together. */
            wrap("renderbufferStorageMultisample", f0 => function(target, samples, fmt, w, h) {
                if (this === glMain) {
                    depthBand = 0;
                    bandFbo = null;
                }
                if (cfg.noAA && samples > 0) {
                    status.aa = "off";
                    return f0.call(this, target, 0, fmt, w, h);
                }
                if (cfg.lightAA && samples > 2) {
                    status.aa = "2x";
                    return f0.call(this, target, 2, fmt, w, h);
                }
                return f0.apply(this, arguments);
            });

            // A restored context retains its JS identity, with new driver state. Invalidate
            // both sides of the caches before the game's own restoration handler runs.
            // Only the engine decides whether to recover or replace the canvas.
            let resetQueue = null;
            const watchContext = (canvas, context) => {
                if (typeof canvas.addEventListener !== "function") return;
                const reset = lost => {
                    if (context !== glMain) return;
                    status.contextLost = lost;
                    if (!lost) status.restorations++;
                    resetGlState();
                    if (expireUploads) clearTimeout(expireUploads);
                    forgetUploads();
                    for (let i=atlases.length-1;i>=0;--i)
                        if (atlases[i].gl === context) atlases.splice(i,1);
                    status.hidden = "";
                    status.map = status.mapShadows = "not seen";
                    status.mapDrawn = status.mapTotal = status.mapBackfaces = 0;
                    status.bulletProgram = false;
                    status.particles = "not seen";
                    if (resetQueue) resetQueue();
                };
                canvas.addEventListener("webglcontextlost",() => reset(true),true);
                canvas.addEventListener("webglcontextrestored",() => reset(false),true);
            };
            // Remember the requested dimensions so changing the percentage never compounds.
            const CP = pageContext ? pageContext.canvas : inWorker ? G.OffscreenCanvas && G.OffscreenCanvas.prototype : G.HTMLCanvasElement && G.HTMLCanvasElement.prototype,
                asked = new WeakMap(),
                canvases = [];
            const sized = v => Math.max(1, Math.min(8192, Math.round(v * cfg.share)));
            if (CP && typeof CP.getContext === "function") {
                const gc0 = CP.getContext;
                const getEngineContext = function(type, attrs) {
                    const engineCanvas = (type === "webgl2" || type === "webgl") && (inWorker || this.id === "rustCanvas");
                    const c = pageContext || (engineCanvas && cfg.highPerfGpu ? gc0.call(this, type, Object.assign({}, attrs, {
                        powerPreference: "high-performance"
                    })) : gc0.apply(this, arguments));
                    try {
                        // On the page, only the game's own engine canvas (other scripts may open WebGL too).
                        if (c && type === "webgl2" && (inWorker || this.id === "rustCanvas")) {
                            if (cfg.highPerfGpu) status.power = "high-performance";
                            if (c !== glMain) {
                                glMain = c;
                                status.contextLost = false;
                                resetGlState();
                                try {
                                    const ext = typeof c.getExtension === "function" ? c.getExtension("WEBGL_debug_renderer_info") : null;
                                    const ren = typeof c.getParameter === "function" ? c.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : c.RENDERER) : "";
                                    if (ren) status.gpu = String(ren);
                                } catch {}
                                isNvidiaD3D11 = /nvidia.*direct3d ?11/i.test(status.gpu);
                                fastClearOn = gameRenderer && cfg.fastClear && isNvidiaD3D11;
                            }
                            if (!asked.has(this)) {
                                asked.set(this, [this.width, this.height]);
                                if (typeof G.WeakRef === "function") canvases.push(new G.WeakRef(this));
                                watchContext(this,c);
                            }
                        }
                    } catch {}
                    return c;
                };
                if (pageContext) getEngineContext.call(CP, "webgl2");
                else CP.getContext = getEngineContext;
                const dims = ["width", "height"].map(dim => Object.getOwnPropertyDescriptor(pageContext ? Object.getPrototypeOf(CP) : CP, dim));
                ["width", "height"].forEach((dim, i) => {
                    const desc = dims[i];
                    if (!desc || !desc.get || !desc.set || !desc.configurable) return;
                    Object.defineProperty(CP, dim, {
                        configurable: true,
                        enumerable: desc.enumerable,
                        get: desc.get,
                        set(v) {
                            const l = asked.get(this);
                            if (!l) return desc.set.call(this, v);
                            l[i] = v;
                            if (cfg.share === 1) return desc.set.call(this, v);
                            const want = sized(+v);
                            if (want !== +v) status.scaled = true;
                            if (desc.get.call(this) !== want) desc.set.call(this, want);
                        }
                    });
                });
            }
            const rescale = was => {
                for (const ref of canvases.slice()) {
                    const c = ref.deref(),
                        l = c && asked.get(c);
                    if (!l) {
                        canvases.splice(canvases.indexOf(ref), 1);
                        continue;
                    }
                    // If the new requested size equals the old scaled buffer, the game skips
                    // that setter. Recover just those dimensions on a real viewport change.
                    const resize = (dim, i, oldSize, newSize) => {
                        if (oldSize > 0 && newSize > 0 && oldSize !== newSize && l[i] !== c[dim] &&
                            Math.round(l[i] * newSize / oldSize) === c[dim]) l[i] = c[dim];
                        if (was.share !== cfg.share || (cfg.share < 1 && c[dim] !== sized(l[i]))) c[dim] = l[i];
                    };
                    resize("width", 0, was.vw, cfg.vw);
                    resize("height", 1, was.vh, cfg.vh);
                }
            };

            /* Frame control in the worker: the game requests its next frame from inside the current
               callback. Keep uncapped frames independent of refresh, but never queue more than two
               unfinished draws (one with Controlled Uncap; plain Uncap FPS finds its own number, see
               "depth"). Menu/Target limits below refresh still give the engine regular timestamps so
               Graphics Detail: Auto sees the correct interval. */
            let flushFrames = null, frameSample = null, pipelineStatus = null, pipelineChange = null;
            // On the page, route only the renderer loop through this clock. Keep UI and other
            // scripts on their own browser callbacks, even when the game draws above refresh.
            const clock = inWorker ? G : pageFrames;
            if (clock && typeof clock.requestAnimationFrame === "function") {
                const raf0 = clock.requestAnimationFrame.bind(clock),
                    caf0 = typeof clock.cancelAnimationFrame === "function" ? clock.cancelAnimationFrame.bind(clock) : null,
                    mc = typeof G.MessageChannel === "function" ? new G.MessageChannel() : null,
                    gaps = new Float64Array(16);
                let ids = 0, pending = [], batch = [], running = false,
                    due = false, posted = false, timer = 0, wakeAt = 0,
                    tickAt = -1, period = 0, gapIndex = 0, nGaps = 0,
                    last = 0, next = 0, deadline = 0, slowUntil = 0, nesting = 0,
                    missed = 0, freeUntil = 0, freeFor = 2000,
                    tickDrawn = -1, rescued = false, retryAfter = 0, retryFor = 2000;
                const on = () => cfg.background || (cfg.locked ? cfg.uncap || cfg.target > 0 || cfg.steady : cfg.menu > 0),
                    limit = () => cfg.locked ? cfg.target : cfg.menu,
                    fast = () => !!mc && !status.contextLost && cfg.locked && cfg.uncap &&
                        (!cfg.target || period && 1e3 / cfg.target <= period * .98);
                /* Steady Frames (Uncap FPS and Target FPS off). While the PC keeps up, every refresh gets a new picture, as
                   without it. When pictures keep missing refreshes, some stay up for one refresh and some for two, which
                   looks uneven; then each one stays up for the same number of refreshes instead (160 FPS on 320 Hz, then
                   107), never under about 60 FPS. It tries the next faster rate again later, and waits longer each time
                   that doesn't hold. Pictures are only ever drawn in a refresh, with that refresh's own time. */
                const steady = () => cfg.steady && cfg.locked && !cfg.uncap && !cfg.target;
                let hold = 1, shownAt = -1, spanAt = -1, shownN = 0, lateN = 0, badSpans = 0,
                    tryAt = 0, triedAt = -1, tryFor = 1e4;
                function steadyRest(all) {
                    shownAt = spanAt = -1;
                    shownN = lateN = badSpans = 0;
                    if (all) {
                        hold = 1;
                        tryAt = 0;
                        triedAt = -1;
                        tryFor = 1e4;
                    }
                    status.steady = steady() ? hold : 0;
                }
                function steadyDrew(t) {
                    const gap = t - shownAt;
                    if (shownAt >= 0 && gap < 250) {
                        shownN++;
                        if (Math.round(gap / period) > hold) lateN++;
                    }
                    shownAt = t;
                    if (spanAt < 0) spanAt = t;
                    // Just after going up, look sooner and go back at the first uneven stretch.
                    const trying = triedAt >= 0 && t - triedAt < 2e3;
                    if (t - spanAt < (trying ? 250 : 1e3)) return;
                    const late = shownN >= 12 ? lateN / shownN : 0;
                    spanAt = t;
                    shownN = lateN = 0;
                    if (late > .08) {
                        if ((++badSpans >= 2 || late > .25 || trying) && (hold + 1) * period <= 17.5) {
                            tryFor = triedAt >= 0 && t - triedAt < 5e3 ? Math.min(12e4, tryFor * 2) : 1e4;
                            tryAt = t + tryFor;
                            hold++;
                            badSpans = 0;
                        }
                    } else {
                        badSpans = 0;
                        if (hold > 1 && late < .01 && t >= tryAt) {
                            hold--;
                            triedAt = t;
                            tryAt = t + 1e4;
                        }
                    }
                    status.steady = hold;
                }
                // The page's FPS Check samples the menu after unlock. Keep a separate sample of
                // actual game draws for it. No stored history or messages during play, no work
                // with Uncap off. The final bin collects intervals over 127 ms.
                let bins = null, startAt = -1, lastAt = 0, worst = 0, intervals = 0, previous = null;
                function recordDraw(at) {
                    if (startAt < 0) {
                        if (!bins) bins = new Uint32Array(256);
                        startAt = lastAt = at;
                        return;
                    }
                    const gap = at - lastAt;
                    lastAt = at;
                    intervals++;
                    bins[Math.min(255, Math.ceil(gap * 2))]++;
                    if (gap > worst) worst = gap;
                }
                frameSample = mode => {
                    const span = lastAt - startAt;
                    if (startAt < 0 || span < 1000 || intervals < 1) return previous;
                    let k = 0, n = Math.ceil(intervals * .99);
                    while (k < 255 && (n -= bins[k]) > 0) k++;
                    return {
                        controlled: mode.ctl, target: mode.target, frames: intervals + 1,
                        ms: Math.round(span), fps: Math.round(1000 * intervals / span),
                        p99: k === 255 ? null : k / 2, worst: Math.ceil(worst * 10) / 10
                    };
                };
                // Swap the two callback lists. In the common one-callback path nothing is allocated
                // per frame. A callback may cancel another member of this batch or queue the next one.
                function run(t, repeat) {
                    last = t = Math.max(last, t);
                    status.uncapped++;
                    running = true;
                    for (let pass = 0; pass < 2 && pending.length; pass++) {
                        const swap = batch, before = drawn;
                        batch = pending;
                        pending = swap;
                        const first = batch[1];
                        for (let i = 1; i < batch.length; i += 2) {
                            const fn = batch[i];
                            if (fn) try {
                                fn(t);
                            } catch (e) {
                                setTimeout(() => { throw e });
                            }
                        }
                        // 1.2's half-rate loop alternates a no-op and a draw. Retry only that single
                        // self-rescheduling callback, never a second batch of unrelated callbacks.
                        const again = repeat && drawn === before && batch.length === 2 && pending.length === 2 &&
                            first && first === pending[1];
                        batch.length = 0;
                        if (!again) break;
                    }
                    running = false;
                }
                function ask() {
                    if (!due) {
                        due = true;
                        raf0(tick);
                    }
                }
                function tick(t) {
                    due = false;
                    if (!pending.length) return;
                    // A hidden tab may receive no refresh callbacks. Never start a timer to wake it.
                    if (cfg.background) {
                        if (t < next) return ask();
                        next = t + 500;
                        run(t, false);
                        return schedule();
                    }
                    const gap = t - tickAt;
                    if (tickAt >= 0 && gap >= .8 && gap < 100) {
                        gaps[gapIndex++ & 15] = gap;
                        if (nGaps < 16) nGaps++;
                        period = gaps[0];
                        for (let i = 1; i < nGaps; i++) if (gaps[i] < period) period = gaps[i];
                    }
                    tickAt = t;
                    // Back off when a refresh immediately following our own submission was missed.
                    // Sustained overload uses the original path. A single late callback recovers quickly.
                    if (submittedAtRefresh) {
                        submittedAtRefresh = false;
                        if (period && gap > period * 1.45) {
                            goodTicks = 0;
                            // With more than two pictures allowed, the browser gets one a refresh: nothing to back off from.
                            if (depth < 3) {
                                pauses++;
                                resumeAt = t + coolDown;
                                coolDown = Math.min(8000, coolDown * 2);
                            }
                        } else if (++goodTicks >= 24) {
                            coolDown = 125;
                            goodTicks = 0;
                        }
                    }
                    const hadDraw = drawn !== tickDrawn;
                    if ((rescued || fast()) && period && gap > period * 1.45) {
                        retryAfter = t + retryFor;
                        if (rescued) retryFor = Math.min(16000, retryFor * 2);
                    } else if (rescued && period) retryFor = 2000;
                    rescued = false;
                    tickDrawn = drawn;
                    // Keep a display heartbeat running while uncapped so late or coarse timers
                    // (e.g. 4-16 ms on battery) can be preempted near the refresh boundary, and
                    // monitor refresh changes are seen live. On coarse/spiking timers when the
                    // GPU is completely idle and no picture was drawn for this refresh, rescue
                    // it once before presenting, backing off if the compositor skips callbacks.
                    if (fast()) {
                        ask();
                        // The picture for the screen is drawn in the refresh callback: the browser takes
                        // it at once. One drawn in a later task waits for the next refresh, and is a
                        // whole refresh older when it shows. A card that needs longer keeps its two.
                        if (regular() && !running) {
                            const now = performance.now();
                            if (now >= resumeAt && (gpuFree(now) || depth > 2 && count <= MOST)) {
                                cancelWait();
                                nesting = 0;
                                drawFast(now, true);
                                submittedAtRefresh = drawn !== tickDrawn;
                                if (submittedAtRefresh) lateDraws++;
                                tickDrawn = drawn;
                                return;
                            }
                        }
                        if (timer && wakeAt && !cfg.ctl && !cfg.target) {
                            const now = performance.now();
                            if (now - wakeAt > 2.1) slowUntil = now + 500;
                            if (!hadDraw && !posted && now < slowUntil && now >= retryAfter && gpuIdle(now)) {
                                cancelWait();
                                nesting = 0;
                                fastRun();
                                rescued = drawn !== tickDrawn;
                                tickDrawn = drawn;
                                return;
                            }
                        }
                        if (timer && (t >= wakeAt || !cfg.ctl && !cfg.target && period && startAt >= 0 && t - lastAt > period * .7)) {
                            cancelWait();
                        }
                        return post();
                    }
                    cancelWait();
                    if (steady()) {
                        if (period && shownAt >= 0 && t > shownAt && t - shownAt < (hold - .5) * period) return ask();
                        const had = drawn;
                        run(t, false);
                        // A picture the game left out (its last two aren't finished) is tried again at the next refresh.
                        if (period && drawn !== had) steadyDrew(t);
                        return schedule();
                    }
                    const ms = limit() ? 1e3 / limit() : 0;
                    let at = t;
                    if (period && ms > period * 1.02) {
                        if (!(next > t - period && next < t + ms + period)) next = t;
                        if (next > t + period / 2) return ask();
                        at = next;
                        next += ms;
                    }
                    const measure = cfg.locked && cfg.uncap, before = drawn,
                        started = measure ? performance.now() : 0;
                    run(at, on());
                    if (measure && drawn !== before) recordDraw(started);
                    schedule();
                }
                function post() {
                    if (!posted && !timer) {
                        posted = true;
                        nesting = 0;
                        mc.port2.postMessage(0);
                    }
                }
                function wake() {
                    retireCheck();
                    timer = 0;
                    if (!cfg.ctl && !cfg.target && wakeAt) {
                        const now = performance.now();
                        if (now - wakeAt > 2.1) slowUntil = now + 500;
                    }
                    // Run directly from the timer for up to 3 hops to avoid an extra MessageChannel
                    // roundtrip per GPU wait, then yield through post() well before Chrome's 5-level 4 ms clamp.
                    if (pending.length && !posted && fast() && ++nesting <= 3) return fastRun();
                    if (pending.length) schedule();
                }
                function cancelWait() {
                    retireCheck();
                    if (timer) clearTimeout(timer);
                    timer = 0;
                }
                function later(ms) {
                    if (!timer) {
                        wakeAt = performance.now() + ms;
                        timer = setTimeout(wake, ms);
                    }
                }
                // A worker timer takes about 1–2 ms even for a very short sleep. Choose the nearest
                // wakeup, carrying its small timing error to the next deadline instead of spinning
                // on messages. A pause or slow GPU must not accrue a backlog of catch-up frames.
                function sleepToTarget(now) {
                    const wait = deadline - now;
                    if (wait < .75) return false;
                    later(Math.max(1, Math.floor(wait)));
                    return true;
                }
                function schedule() {
                    if (!running && pending.length) {
                        if (fast()) post();
                        else ask();
                    }
                }

                // Controlled mode watches the renderer's own fence when available. Checking it
                // with two frames in flight stalled the normal mode on Chrome, so that queue uses
                // independent fences. The engine retains ownership of its own sync objects.
                let recording = false, observed = null, fenceGl = null, count = 0;
                /* How many unfinished pictures plain Uncap FPS lets the graphics card have ("depth"). With two, a fast card is
                   done long before this script looks again (a worker's timer takes 1-2 ms) and stands still. So it grows while
                   the card runs empty, up to MOST, and shrinks when it doesn't need them or when the ones in front of the
                   next picture for the screen would take over .6 of a refresh (4 ms at most). A picture that takes over
                   6 ms sets it back to two. Weak graphics cards stay at two. More than four would only raise the FPS
                   counter: a sudden heavy moment then has more old pictures to get through first.
                   It also needs a quick processor. When the pictures that can't be seen take long, this worker is still busy
                   with one when the next refresh comes, and the screen gets fewer new pictures (at .8 of a refresh each, 70
                   a second instead of 320). So above .3 of a refresh of processor time a picture, or 1.2 ms, it stays at two:
                   the timer isn't what holds the game up then, and more pictures on the card would gain next to nothing. */
                const MOST = 4,
                    slots = Array.from({ length: MOST + 1 }, () => ({})),
                    spare = [];
                let depth = 2, blocked = false, burst = 0, most = 0, dry = 0, looks = 0, pace = 0, busy = 0,
                    taken = false, freshAt = -1;
                const quick = () => Math.min(1.2, period * .3);
                function judge() {
                    if (burst >= depth) dry++;
                    if (burst > most) most = burst;
                    burst = 0;
                    if (++looks < 24) return;
                    const cap = Math.min(4, (period || 16) * .72);
                    if (depth > 2 && (depth - 1) * pace > cap) depth--;
                    else if (dry > 2) {
                        if (depth < MOST && busy < quick() && (depth < 3 || depth * pace <= cap)) depth++;
                    } else if (depth > 2 && (most < depth - 1 || (depth - 1) * pace > Math.min(4, (period || 16) * .6))) depth--;
                    looks = dry = most = 0;
                }
                // On a fast worker the timer can take longer than several full renders. Race it
                // with short asynchronous fence checks once the GPU has sustained a deeper queue.
                // Keep the existing two-frame option, refresh callback and timer as fallbacks.
                let ping = null, pong = null, ticket = 0, remaining = 0, unavailable = false, lastReply = -100;
                let reuseCount = 0, lateDraws = 0, checked = 0, early = 0, messages = 0;
                let resumeAt = 0, coolDown = 125, goodTicks = 0, submittedAtRefresh = false, pauses = 0;
                const regular = () => !status.contextLost && cfg.locked && cfg.uncap && !cfg.ctl && !cfg.target;
                const quickQueue = () => depth > 2 && busy > 0 && busy < quick() && pace < 1;
                const reportPipeline = () => ({
                    enabled: !!mc && regular(), reuseCount, lateDraws, checked, early, messages,
                    unavailable, waiting: remaining > 0, queued: count, activeChannel: !!pong, pauses, depth,
                    pace: Math.round(pace * 1e3) / 1e3, busy: Math.round(busy * 1e3) / 1e3
                });
                pipelineStatus = reportPipeline;
                function retireCheck() {
                    if (remaining > 0) { remaining = 0; ticket++; }
                }
                function closeChecks() {
                    retireCheck();
                    if (pong) try { pong.onmessage = null; pong.close(); } catch {}
                    if (ping) try { ping.close(); } catch {}
                    ping = pong = null;
                    lastReply = -100;
                }
                function sendCheck(submit = false) {
                    try {
                        // A short run of unsignalled checks can leave the browser waiting on
                        // delayed GPU work. Submit queued commands, without a synchronous wait.
                        if (submit) glMain.flush();
                        ping.postMessage(ticket);
                    } catch {
                        unavailable = true;
                        closeChecks();
                    }
                }
                // At most one outstanding message per wait. A timer, refresh, settings change or
                // context switch invalidates the ticket. Never block or raise the queue limit.
                function recheck(e) {
                    if (!remaining || e.data !== ticket || e.target !== pong) return;
                    const fastQueue = quickQueue();
                    if (!timer || !wakeAt || posted || running || !pending.length ||
                        !(fastQueue || cfg.earlyGpu && count === 2) || cfg.background ||
                        !regular() || !glMain || glMain !== fenceGl) return retireCheck();
                    const now = performance.now();
                    if (now > wakeAt + (fastQueue ? 1 : .25) || now < resumeAt) return retireCheck();
                    messages++;
                    lastReply = now;
                    if (gpuFree(now)) {
                        early++;
                        cancelWait();
                        if (fastQueue) return drawFast(now, false);
                        return post();
                    }
                    if (--remaining > 0) sendCheck(fastQueue && remaining % 3 === 0);
                }
                function startChecks() {
                    if (unavailable || remaining || !mc || !timer || !glMain || cfg.background) return;
                    const fastQueue = quickQueue();
                    if (!fastQueue && (!cfg.earlyGpu || count !== 2)) return;
                    if (!pong) try {
                        if (typeof G.BroadcastChannel !== "function" || !G.crypto || !G.crypto.getRandomValues)
                            throw Error("No local channel");
                        const key = "sco-gpu-" + G.crypto.getRandomValues(new Uint32Array(4)).join("-");
                        ping = new G.BroadcastChannel(key);
                        pong = new G.BroadcastChannel(key);
                        pong.onmessage = recheck;
                    } catch {
                        unavailable = true;
                        closeChecks();
                        return;
                    }
                    ticket++;
                    remaining = fastQueue ? 24 : 8;
                    checked++;
                    sendCheck();
                }
                pipelineChange = () => {
                    if (!regular()) {
                        submittedAtRefresh = false;
                        goodTicks = resumeAt = 0;
                        coolDown = 125;
                    }
                    if (!regular() || cfg.background || !cfg.earlyGpu && !quickQueue()) closeChecks();
                    else retireCheck();
                };


                function drop(i, keep) {
                    const old = slots[i], sync = old.sync;
                    count--;
                    for (let k = i; k < count; k++) slots[k] = slots[k + 1]; // the oldest stays first
                    slots[count] = old;
                    old.sync = null;
                    if (!old.owned) return;
                    if (keep && spare.length < MOST) spare.push(sync);
                    else try { fenceGl.deleteSync(sync); } catch {}
                }
                function clearFences() {
                    while (count) drop(count - 1);
                    while (spare.length) try { fenceGl.deleteSync(spare.pop()); } catch {}
                    observed = fenceGl = null;
                    blocked = false;
                    burst = most = dry = looks = 0;
                }
                /* The engine makes a fence after every picture and leaves out the next one while two are unfinished. In plain
                   Uncap FPS "depth" is the limit instead, and one fence a picture is enough for both: this keeps the new
                   one and hands the engine one that has already finished. */
                wrap("fenceSync", f0 => function() {
                    const sync = f0.apply(this, arguments);
                    if (recording && this === glMain && sync) {
                        if (cfg.ctl) observed = sync;
                        else if (!taken && spare.length) {
                            taken = true;
                            observed = sync;
                            return spare.pop();
                        }
                    }
                    return sync;
                });
                wrap("deleteSync", f0 => function(sync) {
                    if (this === fenceGl && sync) {
                        if (observed === sync) observed = null;
                        for (let i = 0; i < count; i++) if (!slots[i].owned && slots[i].sync === sync) {
                            drop(i);
                            break;
                        }
                    }
                    return f0.apply(this, arguments);
                });
                function gpuFree(now) {
                    const gl = glMain;
                    if (gl !== fenceGl) {
                        clearFences();
                        fenceGl = gl;
                    }
                    const own = regular(),
                        max = cfg.ctl ? 1 : own ? depth : 2;
                    if (!own) blocked = false;
                    if (count < max && !blocked) return true;
                    try {
                        if (!gl || gl.isContextLost()) { clearFences(); return true; }
                        // After a wait, retire everything that is finished: "burst" then says how empty the card had run.
                        while (count >= max || blocked && count) {
                            const slot = slots[0];
                            let done = false;
                            if (now - slot.at < 100) {
                                const signal = gl.getSyncParameter(slot.sync, gl.SYNC_STATUS);
                                done = signal === gl.SIGNALED;
                                if (signal != null && !done) {
                                    if (own && now - slot.at > 6) depth = 2;
                                    break;
                                }
                            }
                            drop(0, own && done);
                        }
                    } catch { clearFences(); }
                    if (!own) return count < max;
                    if (count < depth) blocked = false;
                    else if (!blocked) {
                        blocked = true;
                        judge();
                    }
                    return !blocked;
                }
                function gpuIdle(now) {
                    const gl = glMain;
                    if (gl !== fenceGl) {
                        clearFences();
                        fenceGl = gl;
                    }
                    if (!gl || gl.isContextLost()) return false;
                    if (!count) return true;
                    try {
                        while (count > 0) {
                            const slot = slots[0];
                            if (now - slot.at < 100) {
                                const signal = gl.getSyncParameter(slot.sync, gl.SYNC_STATUS);
                                if (signal != null && signal !== gl.SIGNALED) return false;
                            }
                            drop(0);
                        }
                    } catch { clearFences(); return false; }
                    blocked = false;
                    return true;
                }
                function fence(now) {
                    const gl = glMain;
                    try {
                        if (gl !== fenceGl) {
                            clearFences();
                            fenceGl = gl;
                        }
                        if (!gl || gl.isContextLost() || !gl.fenceSync) return false;
                        const sync = observed || gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
                        if (!sync) return false;
                        const slot = slots[count++];
                        slot.sync = sync;
                        if (observed && !cfg.ctl) reuseCount++;
                        slot.owned = !observed || taken;
                        burst++;
                        slot.at = now;
                        gl.flush();
                        return true;
                    } catch { return false; }
                }
                function fastRun() {
                    posted = false;
                    if (!pending.length || timer) return;
                    if (!fast()) return ask();
                    const now = performance.now();
                    if (cfg.target && sleepToTarget(now)) return;
                    if (!gpuFree(now)) {
                        // At high refresh rates, a second blind retry can land just after the
                        // next refresh. Race that refresh against a short fallback timer.
                        if (cfg.ctl && now >= freeUntil && period && period < 4.5 && now - slots[0].at >= 1) {
                            later(3);
                            wakeAt = 0;
                            return;
                        }
                        later(1);
                        if (regular() && now >= resumeAt && (cfg.earlyGpu || quickQueue())) startChecks();
                        return;
                    }
                    drawFast(now, false);
                }
                function drawFast(now, atRefresh) {
                    const before = drawn;
                    observed = null;
                    taken = false;
                    // Borrow only during a real, unrestricted game draw. The game keeps ownership
                    // and the usual private fence is used if the engine supplies none.
                    recording = cfg.ctl || regular();
                    // Once a refresh has its picture, the ones up to the next refresh can't be seen: that one gets its own.
                    // They stay off the canvas, because with a second picture waiting the browser leaves out refreshes.
                    unseen = inWorker && !atRefresh && depth > 2 && freshAt >= 0 && now - freshAt < period * 1.3 && regular();
                    // The worker's clock moves .1 ms at a time and two pictures can fit in that. Never the same moment twice.
                    run(now > last ? now : last + .05, true);
                    recording = unseen = false;
                    if (atRefresh) freshAt = drawn !== before ? now : -1;
                    if (drawn !== before) {
                        busy += (Math.min(performance.now() - now, 10) - busy) * (busy ? .03 : 1);
                        if (depth > 2 && busy > quick() * 1.2) depth = 2;
                        // When frames take longer than one refresh, waiting for the next refresh would
                        // halve the frame rate. Stop waiting for a while, then try again.
                        const gap = now - lastAt;
                        if (gap < 100) pace += (Math.min(gap, 10) - pace) * (pace ? .03 : 1);
                        if (cfg.ctl && period && now >= freeUntil && gap < 100) {
                            missed = gap > period * 1.35 ? missed + 1 : Math.max(0, missed - .15);
                            if (missed >= 4) {
                                missed = 0;
                                freeUntil = now + freeFor;
                                freeFor = Math.min(16000, freeFor * 2);
                            }
                        }
                        recordDraw(now);
                    }
                    if (cfg.target) deadline = Math.max(now - 1.5, deadline) + 1e3 / cfg.target;
                    status.extras++;
                    if (!pending.length || !fast()) {
                        clearFences();
                        return schedule();
                    }
                    ask();
                    if (drawn === before && glMain && !glMain.isContextLost()) return later(1);
                    if (drawn === before || !fence(now)) {
                        // A missing / lost GL context cannot supply backpressure. Resume on a
                        // refresh or a slow fallback timer, then retry without an unbounded loop.
                        clearFences();
                        ask();
                        later(32);
                        wakeAt = 0;
                        return;
                    }
                    if (cfg.target && sleepToTarget(performance.now())) return;
                    // Space out submissions when there are already two frames in flight.
                    // Use this route only after a recent reply. A silent channel quickly
                    // returns to the ordinary worker queue. A refresh can always go first.
                    if (regular() && quickQueue() && ping && !timer && !posted &&
                        count >= 2 && now >= resumeAt && now - lastReply < 8) {
                        later(1);
                        startChecks();
                        return;
                    }
                    post();
                }
                if (mc) mc.port1.onmessage = fastRun;
                flushFrames = was => {
                    // Graphics changes can arrive in bursts. Keep the active deadline and any GPU
                    // waits unless the clock itself changes. Cancellation calls without "was".
                    if (was && was.background === cfg.background && was.locked === cfg.locked && (cfg.locked ?
                        was.steady === cfg.steady && was.uncap === cfg.uncap && was.ctl === cfg.ctl && was.target === cfg.target :
                        was.menu === cfg.menu)) return;
                    if (was && startAt >= 0 && (!cfg.locked || !cfg.uncap || was.ctl !== cfg.ctl || was.target !== cfg.target)) {
                        previous = frameSample(was);
                        bins.fill(0);
                        startAt = -1;
                        lastAt = worst = intervals = 0;
                    }
                    cancelWait();
                    if (was) steadyRest(!cfg.steady);
                    deadline = 0;
                    slowUntil = missed = freeUntil = nesting = retryAfter = 0;
                    freeFor = retryFor = 2000;
                    rescued = false;
                    tickDrawn = -1;
                    next = 0;
                    if (!fast() || !pending.length) clearFences();
                    schedule();
                };
                resetQueue = () => {
                    // These handles belong to a lost context. Never hand one back to
                    // the new context, even if a fence was already signalled.
                    closeChecks();
                    while (count) slots[--count].sync = null;
                    spare.length = 0;
                    clearFences();
                    depth = 2;
                    busy = pace = 0;
                    taken = false;
                    flushFrames();
                };
                clock.requestAnimationFrame = function(cb) {
                    if (!on() || typeof cb !== "function") return raf0(cb);
                    const id = -1 - ++ids;
                    pending.push(id, cb);
                    schedule();
                    return id;
                };
                if (caf0) clock.cancelAnimationFrame = function(id) {
                    if (id >= 0) return caf0(id);
                    for (let i = 0; i < pending.length; i += 2) if (pending[i] === id) {
                        pending.splice(i, 2);
                        if (!pending.length && !running) flushFrames();
                        return;
                    }
                    for (let i = 0; i < batch.length; i += 2) if (batch[i] === id) batch[i + 1] = null;
                };
            }

            const api = {
                set(c) {
                    const was = cfg;
                    cfg = clean(c);
                    if (pageContext && was.enabled !== cfg.enabled && bitmapHook !== decode) {
                        if (!cfg.enabled && G.createImageBitmap === bitmapHook) G.createImageBitmap = decode;
                        else if (cfg.enabled && G.createImageBitmap === decode) G.createImageBitmap = bitmapHook;
                    }
                    if (!cfg.enabled) api.trim();
                    hideMask = maskOf(cfg.hide);
                    if (was.noShadows !== cfg.noShadows) {
                        eggs = 0;
                        eggsKnown = false;
                    }
                    if (cfg.bullets || cfg.fire || cfg.puffs || hideMask) ensureEffectHooks();
                    if (was.fastMap && !cfg.fastMap && glMain) flushDraw(glMain);
                    fastClearOn = gameRenderer && cfg.fastClear && isNvidiaD3D11;
                    if (!fastClearOn) {
                        status.clears = "as the game does";
                        depthBand = 0;
                        bandFbo = null;
                    }
                    if (cfg.share === 1) status.scaled = false;
                    if (was.share !== cfg.share || ((was.share < 1 || cfg.share < 1) &&
                        (was.vw !== cfg.vw || was.vh !== cfg.vh))) rescale(was);
                    if (!was.background && cfg.background && expireUploads) {
                        clearTimeout(expireUploads);
                        forgetUploads();
                    }
                    paintAll();
                    if (pipelineChange) pipelineChange();
                    if (flushFrames) flushFrames(was);
                },
                trim() {
                    if (expireUploads) clearTimeout(expireUploads);
                    forgetUploads();
                    for (let i = atlases.length - 1; i >= 0; --i)
                        if (!live(atlases[i])) atlases.splice(i, 1);
                    for (let i = canvases.length - 1; i >= 0; --i)
                        if (!canvases[i].deref()) canvases.splice(i, 1);
                    status.trims = (status.trims || 0) + 1;
                },
                status: () => Object.assign({}, status, {
                    buffer: glMain ? [glMain.drawingBufferWidth, glMain.drawingBufferHeight] : null,
                    drawn, // calls that draw, all told
                    pacing: frameSample && frameSample(cfg),
                    pipeline: pipelineStatus && pipelineStatus(),
                    settings: cfg
                }),
                // The engine's WebGL context (on the page, Uncap FPS's GPU limiter waits on it).
                gl: () => glMain
            };
            if (inWorker && typeof G.BroadcastChannel === "function") {
                const ch = new G.BroadcastChannel(channelName);
                ch.onmessage = e => {
                    const m = e.data;
                    if (!m || typeof m !== "object") return;
                    if (m.t === "cfg") api.set(m.cfg);
                    else if (m.t === "trim") api.trim();
                    else if (m.t === "ask") ch.postMessage({
                        t: "status",
                        status: api.status()
                    });
                };
                // A page change before the worker subscribed is not queued by BroadcastChannel.
                // Ask for the current settings once, after the listener has been attached.
                try { ch.postMessage({ t: "ready" }); } catch {}
            }
            return api;
        } catch {
            return null;
        }
    }

    // The page side follows in 07-bridge.

    // A worker gets its own random channel. The late "ready" handshake covers edits
    // during loading and tabs on the same site cannot change one another's settings.
    const pageHooks = [];
    let bridge = null, local = null, lastStatus = null, pending = null, sent = "";
    const mode = () => local ? "page" : bridge?.ready ? "worker" : bridge ? "connecting" : "waiting";
    function finishRequest(result) {
        if (!pending) return;
        const req = pending;
        pending = null;
        clearTimeout(req.timer);
        req.resolve(result);
    }
    function inspect() {
        if (!running || conflict) return Promise.resolve(null);
        if (local) {
            lastStatus = local.api.status();
            return Promise.resolve(structuredCopy(lastStatus));
        }
        if (!bridge?.channel) return Promise.resolve(null);
        if (pending) return pending.promise;
        let resolve;
        const promise = new Promise(r => { resolve = r; });
        pending = { promise, resolve, timer: setTimeout(() => finishRequest(null), 2000) };
        // A query sent before readiness could report the initial cap instead of the
        // settings just selected. The ready handler asks after resending the settings.
        if (bridge.ready) try { bridge.channel.postMessage({t:"ask"}); } catch { finishRequest(null); }
        return promise;
    }
    const structuredCopy = obj => obj == null ? null : JSON.parse(JSON.stringify(obj));
    function closeChannel(b) {
        if (!b?.channel) return;
        b.channel.onmessage = null;
        b.channel.close();
        b.channel = null;
        if (b === bridge) finishRequest(null);
    }
    function openChannel(b) {
        if (b.channel) return;
        b.channel = new BroadcastChannel(b.name);
        b.channel.onmessage = event => {
            if (b !== bridge || !b.channel) return;
            const data = event.data;
            if (data?.t === "ready") {
                b.ready = true;
                b.cleanup();
                syncRenderer(true);
                if (!running) closeChannel(b);
                else {
                    if (pending) b.channel.postMessage({t:"ask"});
                    paintPanel();
                }
            } else if (data?.t === "status" && running) {
                lastStatus = data.status;
                finishRequest(structuredCopy(lastStatus));
            }
        };
    }
    function retireWorker() {
        if (!bridge) return;
        try { bridge.channel?.postMessage({t:"cfg",cfg:OFF}); } catch {}
        closeChannel(bridge);
        bridge.cleanup();
        bridge = null;
        lastStatus = null;
        sent = "";
    }
    function syncRenderer(force = false) {
        if (!local && !bridge) return;
        try {
            if (running && awaitingLink) matchFrameLink(awaitingLink.deref());
            const cfg = rendererConfig();
            syncFrameLimit(cfg);
            const key = JSON.stringify(cfg);
            if (!force && key === sent) return;
            lastStatus = null;
            if (local) local.api.set(cfg);
            if (bridge) {
                if (running) openChannel(bridge);
                bridge.channel?.postMessage({t:"cfg",cfg});
            }
            sent = key;
        } catch (e) { warnOnce("sync", "Could not send renderer settings.", e); }
    }
    function bootWorker(url, create) {
        const urls = [];
        let timeout = 0;
        const moduleURL = code => {
            const url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
            urls.push(url);
            return url;
        };
        const b = {
            name: STORE + "-" + crypto.getRandomValues(new Uint32Array(4)).join("-"),
            ready: false, channel: null,
            cleanup() {
                clearTimeout(timeout);
                while (urls.length) URL.revokeObjectURL(urls.pop());
            }
        };
        try {
            openChannel(b);
            const cfg = rendererConfig();
            // Never use a previous worker's cap override to start its replacement.
            if (gameCap()) cfg.uncap = false;
            const setup = moduleURL("(" + _ehHooks.toString() + ")(" + JSON.stringify(cfg) + ",true," +
                JSON.stringify(b.name) + ");");
            const boot = moduleURL("import " + JSON.stringify(setup) + ";\nimport " + JSON.stringify(url) + ";");
            const worker = create(boot);
            retireWorker();
            if (local) {
                local.api.set(OFF);
                release(pageClockHooks);
                local = null;
            }
            bridge = b;
            sent = JSON.stringify(cfg);
            timeout = setTimeout(() => {
                b.cleanup();
                if (bridge !== b) return;
                if (!running) closeChannel(b);
                else if (!b.ready) warnOnce("worker-start", "The renderer did not connect. Reload with the mod enabled.");
            }, 60000);
            try { watchClient(true); } catch { warnOnce("client","Using native HUD updates."); }
            return worker;
        } catch (e) {
            closeChannel(b);
            b.cleanup();
            throw e;
        }
    }
    function installWorker() {
        if (typeof BroadcastChannel !== "function" || typeof URL.createObjectURL !== "function") return;
        wrapMethod(window, "Worker", (Base, state) => {
            function IndianOptimizationWorker(url, options) {
                if (!new.target) return Base.apply(this, arguments);
                if (state.live && running && options?.type === "module") {
                    try {
                        const u = new URL(String(url), document.baseURI);
                        // Smoke Logo and Shellstrike pass the game module through this
                        // synchronous handoff. Never match an arbitrary Blob worker.
                        const key = "__ssbEngineWorkerBlobUrl", previous = window[key];
                        const shared = u.protocol === "blob:" && u.href === previous;
                        if (u.origin === location.origin && (shared || u.pathname === "/rust/worker.js")) {
                            if (!checkConflict()) return bootWorker(u.href, file => {
                                const had = own(window,key);
                                window[key] = file;
                                try { return Reflect.construct(Base, [file, options], new.target); }
                                finally {
                                    if (had) window[key] = previous;
                                    else delete window[key];
                                }
                            });
                        }
                    } catch (e) {
                        warnOnce("worker", "Using the original renderer worker.", e);
                    }
                }
                return Reflect.construct(Base, arguments, new.target);
            }
            IndianOptimizationWorker.prototype = Base.prototype;
            Object.setPrototypeOf(IndianOptimizationWorker, Base);
            return IndianOptimizationWorker;
        }, pageHooks);
    }

    // The game's startLocal fallback, including a failed worker startup. Its only engine
    // callback is loopFn, assigned in the 1.2 renderer constructor. Prefer identity when
    // available and check the exact tiny arrow shape before the match client exists.
    const pageClockHooks = [];
    function installPageClock() {
        if (pageClockHooks.length || !local) return;
        wrapMethod(window, "requestAnimationFrame", (original, state) => function(cb) {
            if (state.live && running && local && typeof cb === "function") {
                if (!local.loop && !local.seen.has(cb)) {
                    local.seen.add(cb);
                    try {
                        if (/^\s*\(?\s*([\w$]+)\s*\)?\s*=>\s*this\.loop\(\s*\1\s*\)\s*$/.test(Function.prototype.toString.call(cb)))
                            local.loop = cb;
                    } catch {}
                }
                if (cb === local.loop) return local.clock.requestAnimationFrame(cb);
            }
            return original.apply(this, arguments);
        }, pageClockHooks);
        wrapMethod(window, "cancelAnimationFrame", (original, state) => function(id) {
            if (state.live && running && local && id < -1) return local.clock.cancelAnimationFrame(id);
            return original.apply(this, arguments);
        }, pageClockHooks);
    }
    function attachLocal(gl) {
        if (local?.api.gl() === gl) return;
        if (local) local.api.set(OFF);
        const cfg = rendererConfig(), clock = {requestAnimationFrame:rawFrame, cancelAnimationFrame:rawCancel};
        // The same link can switch to page rendering if starting the worker failed.
        const replacement = frameLink?.deref()?.canvas !== gl.canvas;
        if (replacement && gameCap()) cfg.uncap = false;
        const api = _ehHooks(cfg, false, null, gl, clock);
        if (!api) {
            warnOnce("local", "Renderer hooks were unavailable on this canvas.");
            return;
        }
        retireWorker();
        local = {api, clock, loop:null, seen:new WeakSet()};
        sent = JSON.stringify(cfg);
        installPageClock();
        watchClient(replacement);
        paintPanel();
    }
    function installCanvas() {
        wrapMethod(window.HTMLCanvasElement?.prototype, "getContext", (original,state) => function(type, attrs) {
            if (!state.live || !running || this.id !== "rustCanvas" || type !== "webgl2" || checkConflict())
                return original.apply(this, arguments);
            const gl = installed.gpu ? original.call(this, type, { ...attrs, powerPreference:"high-performance" })
                : original.apply(this, arguments);
            if (gl) try { attachLocal(gl); } catch (e) { warnOnce("local", "Using the original canvas.", e); }
            return gl;
        }, pageHooks);
        if (local) installPageClock();
    }
    function stopRenderer() {
        syncRenderer(true);
        // A worker still loading must get OFF after it subscribes. The ready listener
        // closes itself then. Do not revoke a module that Chrome is still importing.
        if (bridge?.ready) closeChannel(bridge);
        finishRequest(null);
        lastStatus = null;
        release(pageClockHooks);
        release(pageHooks);
    }

    // 1.2 stores the match client in a closure. Observe its one named assignment once,
    // then release the accessor before the first frame. No game source rewriting.
    let clientProto = null, unwatch = null, audioOwner = null, padAttached = false;
    // The game caps its own renderer with a local halfRate message. Temporarily
    // suspend that cap during uncapped play and restore it on unlock, hide or stop.
    // Never edit a game preference or confirm a pending game settings form.
    let frameLink = null, awaitingLink = null, capSuspended = false;
    // Resolve the game link at setup or on a later settings, focus or lock change.
    // Neither client lookup nor storage access belongs in a render callback.
    function matchFrameLink(client) {
        if (!client) { awaitingLink = null; return; }
        const link = client.link;
        if (link?.canvas?.id !== "rustCanvas" || typeof link.send !== "function") {
            if (!awaitingLink && typeof WeakRef === "function") awaitingLink = new WeakRef(client);
            return;
        }
        awaitingLink = null;
        if (typeof WeakRef === "function") frameLink = new WeakRef(link);
        if (local && typeof link.local?.loopFn === "function") local.loop = link.local.loopFn;
    }
    function syncFrameLimit(cfg) {
        const link = frameLink?.deref();
        if (!link) { capSuspended = false; return; }
        const suspend = !!(cfg.enabled && cfg.locked && cfg.uncap && gameCap());
        if (suspend === capSuspended) return;
        try {
            link.send(["halfRate", suspend ? false : gameCap()]);
            capSuspended = suspend;
        } catch (e) {
            if (suspend) cfg.uncap = false;
            warnOnce("cap", "The game’s Cap Framerate may still apply.", e);
        }
    }
    const clientHooks = [], audioHooks = [], pendingHud = new Set();
    const totals = { merged:0, avoidedWrites:0, skippedAudio:0, idlePolls:0, trims:0 };
    let states = new WeakMap(), soundNodes = new WeakMap(), watchedClasses = new WeakSet();
    function watchClient(replacement = false) {
        if (!running || conflict) return;
        if (replacement) {
            // Hand the cap back before switching links. Keep one set of hooks on
            // the prototype if a replacement client uses the same class.
            if (capSuspended) syncFrameLimit(OFF);
            frameLink = awaitingLink = null;
            capSuspended = false;
        } else if (clientProto) {
            if (!clientHooks.length) hookClient();
            return;
        }
        if (unwatch || own(Object.prototype,"onEngineFn")) return;
        const prop = "onEngineFn";
        function set(value) {
            Object.defineProperty(this, prop, {value, writable:true, configurable:true, enumerable:true});
            if (!running || conflict || typeof value !== "function") return;
            try {
                const p = Object.getPrototypeOf(this);
                if (!p || !["updateHud","onEngine","el","pollPad","isLocked"].every(k => typeof p[k] === "function")) return;
                unwatch?.();
                if (clientProto && clientProto !== p) stopClient();
                clientProto = p;
                matchFrameLink(this);
                if (frameLink) syncRenderer();
                hookClient();
                hookAudio();
            } catch (e) { warnOnce("client", "Using native HUD updates.", e); }
        }
        try {
            Object.defineProperty(Object.prototype, prop, {configurable:true, enumerable:false, set});
            unwatch = () => {
                if (Object.getOwnPropertyDescriptor(Object.prototype,prop)?.set === set) delete Object.prototype[prop];
                unwatch = null;
            };
        } catch { warnOnce("client-access", "The page does not allow the optional HUD optimization."); }
    }

    function displayState(c) {
        let state = states.get(c);
        if (!state) {
            state = { text:new Map(), className:new Map(), styles:new Map(), ping:null, nextPad:0,
                raf:0, frame:null, dt:0, count:0, scoped:undefined, flush:null, original:null };
            states.set(c,state);
        }
        return state;
    }
    // The first call is synchronous. At high render rates, add the elapsed time and
    // frame counts of subsequent calls, keeping only the latest visible HUD values.
    function paintHud(c, s) {
        const m = s.frame, dt = s.dt, count = s.count;
        s.frame = null;
        s.dt = s.count = 0;
        if (m && !c.disposed) s.original.call(c,m,s.at,dt,count);
    }
    function drainHud() {
        for (const entry of pendingHud) {
            rawCancel(entry.raf);
            entry.raf = 0;
            try { entry.drain(); } catch (e) { warnOnce("flush","Could not finish a HUD update.",e); }
        }
        pendingHud.clear();
    }
    // Only this one numeric label needs the innerText fast path. Keep native
    // reads and other types intact and remove our override when the label changes.
    let healthLabel = null, healthSetter = null;
    function releaseHealth() {
        if (healthLabel && healthSetter && Object.getOwnPropertyDescriptor(healthLabel,"innerText")?.set === healthSetter)
            delete healthLabel.innerText;
        healthLabel = healthSetter = null;
    }
    function trackHealth(c) {
        if (healthLabel?.isConnected) return;
        releaseHealth();
        const el = c.el("healthHp");
        if (!el || !(el instanceof HTMLElement)) return;
        healthLabel = el;
        if (own(el,"innerText")) return;
        const desc = Object.getOwnPropertyDescriptor(HTMLElement.prototype,"innerText");
        if (!desc?.set || !desc.get) return;
        const set = function(n) {
            if (this === healthLabel && saved.hud && running && Number.isFinite(n)) {
                const value = String(n);
                if (this.textContent !== value) this.textContent = value;
                else totals.avoidedWrites++;
            } else desc.set.call(this,n);
        };
        Object.defineProperty(el,"innerText",{configurable:true, get:desc.get, set});
        healthSetter = set;
    }
    function hookClient() {
        if (!clientProto || clientHooks.length) return;
        const hook = (key, make) => wrapMethod(clientProto,key,make,clientHooks);
        hook("updateHud", (original,state) => function(m,at,dt,count) {
            if (!state.live || !running || !saved.hud || !Number.isFinite(dt) || !Number.isFinite(count))
                return original.apply(this, arguments);
            const s = displayState(this);
            const scoped = !!m?.scoped;
            const urgent = !document.pointerLockElement || document.hidden || this.paused || !m?.inPlay || scoped !== s.scoped;
            s.scoped = scoped;
            if (urgent) {
                dt += s.dt;
                count += s.count;
                s.frame = null;
                s.dt = s.count = 0;
                return original.call(this,m,at,dt,count);
            }
            if (!s.raf) {
                if (!s.flush) {
                    s.original = original;
                    s.drain = () => paintHud(this,s);
                    s.flush = () => {
                        if (!s.frame || this.disposed || !running || !state.live) {
                            pendingHud.delete(s);
                            s.raf = 0;
                            s.frame = null;
                            s.dt = s.count = 0;
                            return;
                        }
                        s.raf = rawFrame(s.flush);
                        try { s.drain(); } catch (e) { warnOnce("hud","A combined HUD update failed.",e); }
                    };
                }
                s.raf = rawFrame(s.flush);
                pendingHud.add(s);
                return original.apply(this,arguments);
            }
            s.frame = m;
            s.at = at;
            s.dt += dt;
            s.count += count;
            totals.merged++;
        });

        hook("updateHealth",(original,state) => function() {
            if (state.live && running && saved.hud && !healthLabel?.isConnected) {
                try { trackHealth(this); } catch {}
            }
            return original.apply(this,arguments);
        });
        // Cache by element as well as value, so a replacement gets its first write.
        // No per-frame concatenation of "style:<id>:<property>" keys.
        for (const method of ["text", "className", "style"]) {
            hook(method, (original,state) => function(id, key, value) {
                if (!state.live || !running || !saved.hud || typeof id !== "string")
                    return original.apply(this,arguments);
                try {
                    const s = displayState(this);
                    const isStyle = method === "style";
                    let v = isStyle ? value : key;
                    let cache = isStyle ? s.styles : s[method];
                    if (isStyle) {
                        let group = cache.get(id);
                        if (!group) cache.set(id,group = new Map());
                        cache = group;
                    }
                    const index = isStyle ? key : id;
                    let prior = cache.get(index);
                    if (prior && prior.raw === v && prior.el.isConnected) { totals.avoidedWrites++; return; }
                    if (isStyle && typeof v === "string") {
                        if (id === "shotReticleContainer" && (key === "width" || key === "height") && v.endsWith("vh")) {
                            const x = parseFloat(v);
                            if (Number.isFinite(x)) v = Math.round(100*x)/100 + "vh";
                        } else if (key === "transform" && /^crosshair[0-3]$/.test(id)) {
                            const arms = this.el("crosshairContainer");
                            if (arms?.hidden || arms?.style.display === "none") return;
                            const start = v.indexOf("calc(")+5, end = v.indexOf("vh",start);
                            if (start > 4 && end > start) {
                                const x = Number(v.slice(start,end));
                                if (Number.isFinite(x)) v = v.slice(0,start) + Math.round(100*x)/100 + v.slice(end);
                            }
                        }
                    }
                    if (prior && prior.value === v && prior.el.isConnected) {
                        prior.raw = isStyle ? value : key;
                        totals.avoidedWrites++;
                        return;
                    }
                    const el = prior?.el?.isConnected ? prior.el : this.el(id);
                    if (!el) return;
                    if (isStyle) el.style[key] = v;
                    else if (method === "text") el.textContent = v;
                    else el.className = v;
                    if (!prior) {
                        // Invalidate the native cache once on takeover. The original helpers
                        // will then repaint correctly if this option is switched off mid-game.
                        if (this.shown instanceof Map)
                            this.shown.delete(isStyle ? "style:"+id+":"+key : (method === "text" ? "text:" : "class:")+id);
                        cache.set(index, prior = {});
                    }
                    prior.el = el;
                    prior.value = v;
                    prior.raw = isStyle ? value : key;
                } catch { return original.apply(this,arguments); }
            });
        }
        hook("onPing", (original,state) => function(ms) {
            if (!state.live || !running || !saved.hud || !Number.isFinite(ms) || typeof this.host?.countPing !== "function")
                return original.apply(this,arguments);
            // The game still receives every measurement, even on repeated identical pings.
            this.host.countPing(ms);
            const el = this.el("ping");
            if (!el) return;
            const s = displayState(this);
            if (s.ping !== el) { s.ping = el; s.ms = null; s.color = null; }
            if (s.ms === ms) { totals.avoidedWrites++; return; }
            const color = ms < 100 ? "#0f0" : ms < 150 ? "#ff0" : ms < 200 ? "#f90" : "#f00";
            if (s.color !== color) el.style.color = s.color = color;
            el.textContent = ms+"ms";
            s.ms = ms;
        });
        // Preserve the game's team colors and localized verbs without reparsing names as HTML.
        const verbs = ["scrambled","beat","poached","whipped","fried","cracked"];
        hook("addKillText",(original,state) => function(a,b) {
            if (!state.live || !running || !saved.hud) return original.apply(this,arguments);
            try {
                const ticker = this.el("killTicker");
                if (!ticker) return;
                const colors = this.host.teamColors.text;
                const name = p => {
                    const node = document.createElement("span");
                    node.style.color = colors[p.team] || "";
                    node.textContent = String(this.displayName(p)).replace(/[<>]/g,"");
                    return node;
                };
                const verb = this.host.loc("ingame_kill_text_" + verbs[Math.floor(Math.random()*verbs.length)]);
                const frag = document.createDocumentFragment();
                frag.append(name(a)," "+verb+" ",name(b),document.createElement("br"));
                let rows = ticker.getElementsByTagName("br").length;
                while (rows >= 5 && ticker.firstChild) {
                    if (ticker.firstChild.nodeName === "BR") rows--;
                    ticker.firstChild.remove();
                }
                ticker.append(frag);
            } catch { return original.apply(this,arguments); }
        });
        hook("pollPad",(original,state) => function() {
            if (state.live && running && saved.idlePad && !padAttached && !this.padOn) {
                const s = displayState(this), now = performance.now();
                if (now < s.nextPad) { totals.idlePolls++; return; }
                s.nextPad = now + 2000;
            }
            return original.apply(this,arguments);
        });
    }
    function checkPad() {
        try {
            const pads = navigator.getGamepads?.() || [];
            padAttached = false;
            for (let i=0;i<pads.length;i++) if (pads[i]?.connected) { padAttached = true; break; }
        } catch { padAttached = true; }
    }
    function plugPad() { padAttached = true; }

    // The sound engine uses y = listener.y + 4*(source.y-listener.y). Measure changes
    // after that transformation so listener movement still updates vertical falloff.
    function stationary(node,x,y,z,threshold) {
        if (!node || !Number.isFinite(x+y+z)) return false;
        let at = soundNodes.get(node);
        if (at) {
            const dx=x-at.x, dy=y-at.y, dz=z-at.z;
            if (dx*dx+dy*dy+dz*dz < threshold) { totals.skippedAudio++; return true; }
        } else soundNodes.set(node, at = {});
        at.x=x; at.y=y; at.z=z;
        return false;
    }
    function audioClass(child) {
        const type = child?.constructor;
        if (!type || watchedClasses.has(type) || typeof type.setNodePosition !== "function" ||
            typeof type.prototype?.update !== "function") return;
        watchedClasses.add(type);
        let phase = 0, updating = false;
        const ticks = new WeakMap();
        wrapMethod(type,"setNodePosition",(original,state) => function(node, pos) {
            if (state.live && running && saved.audio && node && pos) {
                const listener = audioOwner?.position;
                if (listener) {
                    const x = pos.x-listener.x, y = pos.y-listener.y, z = pos.z-listener.z;
                    if (updating && phase && x*x+y*y+z*z > 225) { totals.skippedAudio++; return; }
                    if (stationary(node,pos.x,listener.y+4*y,pos.z,.0025)) return;
                }
            }
            return original.apply(this,arguments);
        },audioHooks);
        // Leave channel iteration and all playback to the original audio engine.
        wrapMethod(type.prototype,"update",(original,state) => function() {
            if (!state.live || !running || !saved.audio) return original.apply(this,arguments);
            phase = ((ticks.get(this) || 0)+1)&3;
            ticks.set(this,phase);
            updating = true;
            try { return original.apply(this,arguments); } finally { updating = false; }
        },audioHooks);
    }
    function hookAudio() {
        const owner = window.BAWK;
        if (owner === audioOwner && saved.audio) return;
        release(audioHooks);
        audioOwner = null;
        watchedClasses = new WeakSet();
        soundNodes = new WeakMap();
        if (!owner || !running || !saved.audio) return;
        audioOwner = owner;
        for (const key of ["setPosition","setOrientation"]) {
            const token = {};
            wrapMethod(owner,key,(original,state) => function(pos) {
                if (state.live && running && saved.audio && pos && stationary(token,pos.x,pos.y,pos.z,.0004)) return;
                return original.apply(this,arguments);
            },audioHooks);
        }
        wrapMethod(owner,"addChild",(original,state) => function(child) {
            if (state.live && running && saved.audio) try { audioClass(child); } catch {}
            return original.apply(this,arguments);
        },audioHooks);
        if (Array.isArray(owner.children)) for (const c of owner.children) audioClass(c);
    }
    function refreshClient() {
        drainHud();
        if (!saved.hud) releaseHealth();
        states = new WeakMap();
        hookAudio();
        checkPad();
    }
    function stopClient() {
        unwatch?.();
        drainHud();
        releaseHealth();
        release(clientHooks);
        release(audioHooks);
        audioOwner = null;
        soundNodes = new WeakMap();
        states = new WeakMap();
        watchedClasses = new WeakSet();
    }

    const CSS = `
/* Independent popup. The game owns the layout, color and hover state of the square. */
#ss-indian-optimization-fps > svg{width:1.72em;height:1.72em;display:block;pointer-events:none;margin:auto;fill:currentColor}
#ss-indian-optimization-fps:focus-visible{outline:3px solid #fff477;outline-offset:2px}
#ss-indian-optimization-panel{
    --io-ink:var(--sol-soft,#084a60);--io-title:var(--sol-text,#073b50);
    --io-edge:var(--sol-hover,#08546d);--io-highlight:var(--sol-key,#ffea39);
    font:700 clamp(14px,min(2.16vh,1.55vw),23px)/1.2 Nunito,Arial,sans-serif;
    color:var(--io-ink);text-shadow:none;text-align:left;direction:ltr;
    position:fixed;inset:0;margin:auto;box-sizing:border-box;
    background:var(--sol-panel,#90d6ed);border:.15em solid var(--io-edge);border-radius:var(--sol-radius,.8em);
    box-shadow:0 .28em 0 var(--sol-deep,#05384d),0 .9em 2.5em #00152470;
    width:min(43.5em,96vw);height:min(37.8em,94vh);max-width:96vw;max-height:94dvh;
    padding:0;overflow:hidden;isolation:isolate;color-scheme:light;pointer-events:auto;
}
#ss-indian-optimization-panel:not([open]),#ss-indian-optimization-panel [hidden]{display:none!important}
#ss-indian-optimization-panel[open]{display:grid;grid-template-rows:auto auto minmax(0,1fr) auto}
#ss-indian-optimization-panel::backdrop{background:rgba(4,31,49,.6)}
#ss-indian-optimization-panel *{box-sizing:border-box}
#ss-indian-optimization-panel :is(button,input,select){font-family:inherit;cursor:pointer;margin:0}
#ss-indian-optimization-panel :is(button,input,select):focus-visible{outline:.19em solid var(--sol-key,#063851);outline-offset:.12em}
#ss-indian-optimization-panel .io-top{
    display:flex;align-items:center;justify-content:flex-start;gap:.7em;padding:.66em 1.05em;
    background:var(--sol-card,var(--ss-blue3,#0b93bd));color:#fff;border-top:.15em solid var(--sol-hover,#46c0dc)
}
#ss-indian-optimization-panel .io-heading{
    color:#fff;font:normal 1.52em/1.18 "Sigmar One","Arial Black",sans-serif;margin:0;text-transform:uppercase;
    letter-spacing:.01em;text-shadow:0 .09em 0 var(--sol-deep,#096582);text-align:left
}
#ss-indian-optimization-panel .io-badge{
    color:var(--sol-deep,#654200);background:var(--io-highlight);font-weight:1000;border-radius:.45em;
    font-size:.84em;padding:.17em .44em;white-space:nowrap;box-shadow:0 .14em 0 var(--sol-deep,#da9e26)
}
#ss-indian-optimization-panel .io-close{
    display:grid;place-items:center;color:#fff;min-width:0;font-size:1em;margin-left:auto;width:2.1em;height:2.1em;padding:0;
    border-radius:.42em;background:#e44;border:.12em solid #ad2828;box-shadow:inset 0 .12em 0 #ff9191,0 .14em 0 #962726
}
#ss-indian-optimization-panel .io-close:hover{background:#fc5454}
#ss-indian-optimization-panel .io-tabs{display:grid;grid-template-columns:repeat(4,1fr);background:var(--sol-deep,#086f90)}
#ss-indian-optimization-panel .io-tab{
    display:flex;justify-content:center;align-items:center;gap:.4em;min-width:0;
    height:2.98em;padding:.15em .3em;font-size:1em;font-weight:900;line-height:1;
    background:transparent;color:var(--sol-soft,#d1f3ff);border:0;border-radius:0;box-shadow:none;text-shadow:none
}
#ss-indian-optimization-panel .io-tab:hover{background:var(--sol-hover,#0b819f)}
#ss-indian-optimization-panel .io-tab[aria-selected=true]{
    background:var(--sol-card,#08546d);color:var(--io-highlight);box-shadow:inset 0 -.24em 0 var(--io-highlight)
}
#ss-indian-optimization-panel .io-tabs .io-tab:focus-visible{outline:.15em solid white;outline-offset:-.3em}
#ss-indian-optimization-panel .io-symbol{display:block;width:1.38em;height:1.38em;flex:none;pointer-events:none}
#ss-indian-optimization-panel .io-page{
    display:flex;flex-direction:column;min-height:0;overscroll-behavior:contain;overflow-y:auto;overflow-x:hidden;
    scrollbar-width:thin;scrollbar-color:var(--sol-key,#0b7d9f) var(--sol-deep,#9ae0f4);padding:.38em 1.35em;
    background:linear-gradient(180deg,var(--sol-panel,#93d9f0),var(--sol-card,#beebf8));touch-action:pan-y
}
#ss-indian-optimization-panel .io-row{
    display:flex;align-items:center;justify-content:space-between;gap:1.15em;padding:.52em .15em;
    font:inherit;letter-spacing:normal;flex:1 0 auto;width:100%;margin:0;cursor:pointer;min-height:3.34em;
    border-bottom:1px solid var(--sol-line,#0c769639);color:var(--io-ink)
}
#ss-indian-optimization-panel .io-row:last-child{border-bottom:0}
#ss-indian-optimization-panel .io-label{display:block;font-weight:900;font-size:1.06em;color:var(--io-title)}
#ss-indian-optimization-panel .io-about{display:block;font-size:.87em;margin-top:.17em;line-height:1.22;font-weight:700}
#ss-indian-optimization-panel .io-row:focus-within .io-label,
#ss-indian-optimization-panel .io-row:hover .io-label{color:var(--sol-light,#005676)}
#ss-indian-optimization-panel .io-row.io-disabled{cursor:default}
#ss-indian-optimization-panel .io-disabled .io-label{color:var(--sol-soft,#2e5a6b)}
#ss-indian-optimization-panel .io-row input[type=checkbox]{
    display:grid;place-items:center;position:static;opacity:1;flex:0 0 auto;font-size:1em;
    width:1.81em;height:1.81em;min-width:0;padding:0;background:var(--sol-deep,#fff);
    appearance:none;border:0;border-radius:.4em;box-shadow:var(--sol-stroke,0 .15em 0 #0e769752)
}
#ss-indian-optimization-panel .io-row input[type=checkbox]:checked::before{
    content:"";width:.96em;height:.52em;position:relative;top:-.1em;
    border-left:.32em solid var(--sol-key,#087795);border-bottom:.32em solid var(--sol-key,#087795);transform:rotate(-45deg)
}
#ss-indian-optimization-panel .io-row :is(select,input[type=number]){
    font-size:.98em;flex:0 0 auto;height:2.15em;padding:.13em .55em;font-weight:900;
    color:var(--io-ink);background:var(--sol-deep,white);border:.13em solid var(--sol-hover,#0e7697);
    box-shadow:var(--sol-depth,inset 0 .13em .32em #0b93bd55,0 .12em 0 #09597329);border-radius:.36em
}
#ss-indian-optimization-panel .io-row select{width:9.5em;appearance:auto}
#ss-indian-optimization-panel .io-row input[type=number]{width:6.15em;text-align:right;cursor:text;user-select:text}
#ss-indian-optimization-panel .io-row input::placeholder{color:var(--sol-soft,#416c7d);opacity:1}
#ss-indian-optimization-panel .io-row input:disabled{opacity:.54;cursor:default}
#ss-indian-optimization-panel .io-foot{padding:.65em 1.18em .9em;background:var(--sol-panel,#85d4eb);border-top:.1em solid var(--sol-line,#40aac7)}
#ss-indian-optimization-panel .io-buttons{display:grid;grid-template-columns:repeat(3,1fr);gap:.52em}
#ss-indian-optimization-panel .io-buttons button{
    display:flex;align-items:center;justify-content:center;gap:.32em;font-size:1em;
    font-weight:900;line-height:1.1;height:2.32em;width:100%;padding:.1em;min-width:0
}
#ss-indian-optimization-panel .io-note{
    font-size:.9em;margin:0 0 .6em;padding:.45em .7em;background:#fff3b7;color:#594611;
    border-radius:.4em;line-height:1.24;font-weight:800
}
@media(max-width:600px){
    #ss-indian-optimization-panel .io-top{gap:.4em;padding:.55em .72em}
    #ss-indian-optimization-panel .io-heading{font-size:clamp(13px,4.2vw,20px)}
    #ss-indian-optimization-panel .io-tab{flex-direction:column;font-size:.9em;gap:.18em;height:3.54em}
    #ss-indian-optimization-panel .io-page{padding:.1em .8em}
    #ss-indian-optimization-panel .io-row{gap:.58em;padding:.64em .05em}
    #ss-indian-optimization-panel .io-row select{width:7.8em}
    #ss-indian-optimization-panel .io-foot{padding:.65em .7em .87em}
}
@media(max-height:570px){
    #ss-indian-optimization-panel{height:96vh;max-height:96dvh}
    #ss-indian-optimization-panel .io-top{padding:.36em .8em}
    #ss-indian-optimization-panel .io-heading{font-size:1.21em}
    #ss-indian-optimization-panel .io-tab{height:2.46em;flex-direction:row}
    #ss-indian-optimization-panel .io-foot{padding:.4em .75em .65em}
    #ss-indian-optimization-panel .io-row{padding:.38em .1em}
}
@media(max-height:390px),(max-width:355px){
    #ss-indian-optimization-panel .io-tab svg{display:none}
    #ss-indian-optimization-panel .io-badge{display:none}
    #ss-indian-optimization-panel .io-tab{height:2.12em}
    #ss-indian-optimization-panel .io-note{font-size:.8em;margin-bottom:.3em;padding:.18em .32em}
}
`;

    const sound = name => { try { window.BAWK?.play?.(name); } catch {} };
    function el(tag, name, label) {
        const node = document.createElement(tag);
        if (name) node.className = name;
        if (label !== undefined) node.textContent = label;
        return node;
    }
    // The toolbar graphic is inlined from assets/icon.svg at build time.
    function symbol(path, filled = false) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
        const glyph = document.createElementNS(svg.namespaceURI,"path");
        svg.setAttribute("viewBox", filled ? "0 0 32 32" : "0 0 24 24");
        svg.setAttribute("aria-hidden","true");
        svg.setAttribute("focusable","false");
        glyph.setAttribute("d", path);
        if (filled) glyph.setAttribute("fill-rule","evenodd");
        else {
            svg.setAttribute("class","io-symbol");
            glyph.setAttribute("fill","none");
            glyph.setAttribute("stroke","currentColor");
            glyph.setAttribute("stroke-width","2.5");
            glyph.setAttribute("stroke-linecap","round");
            glyph.setAttribute("stroke-linejoin","round");
        }
        svg.append(glyph);
        return svg;
    }
    function button(name, text, action) {
        const node = el("button",name,text);
        node.type = "button";
        node.addEventListener("click",e => {
            e.preventDefault();
            e.stopPropagation();
            sound("ui_click");
            action();
        });
        return node;
    }
    let ui = null, draft = null, launcher = null, style = null;
    const fxKeys = ["noShellBurst","noYolk","noSplats","noExplosionFire","noBulletSplats","noBullets"];
    const qualities = [
        ["Native",100,"game",false],
        ["Balanced",0,"light",false],
        ["Fast",75,"off",true],
        ["Lowest",50,"off",true]
    ];
    function resetDraft(useDefaults = false) {
        if (!ui) return;
        draft = clean(useDefaults ? DEFAULTS : saved);
        paintPanel();
    }
    function paintPanel() {
        if (!ui || !draft) return;
        const p = draft;
        const locks = {
            controlledUncap:!p.uncapFps, earlyGpu:!p.uncapFps || p.controlledUncap || !!p.targetFps,
            steadyFrames:p.uncapFps || !!p.targetFps, cleanupMb:!p.saver
        };
        for (const [key,{input,row}] of ui.fields) {
            const covered = p.noParticles && fxKeys.includes(key);
            if (input.type === "checkbox") input.checked = covered || p[key];
            else if (input !== document.activeElement || input.type !== "number")
                input.value = input.type === "number" && !p[key] ? "" : String(p[key]);
            input.disabled = !!locks[key] || covered;
            row.classList.toggle("io-disabled",input.disabled);
        }
        const preset = qualities.find(([,s,a,h]) => p.scale === s && p.antiAliasing === a && p.noShadows === h);
        ui.preset.value = preset?.[0] || "";
        const notices = [];
        if (!persistent) notices.push("Storage unavailable. Changes last for this page only.");
        if (installed.gpu !== p.highPerfGpu || installed.aa !== p.antiAliasing)
            notices.push("Reload after applying GPU or anti-aliasing changes.");
        if (p.uncapFps && gameCap()) notices.push(frameLink?.deref()
            ? "The game’s frame cap pauses during uncapped play."
            : "Turn off Cap Framerate in the game if its cap stays active.");
        ui.note.textContent = notices.join(" ");
        ui.note.hidden = !notices.length;
    }
    function switchPage(index, focus = false) {
        ui.pages.forEach(({tab,page},i) => {
            tab.setAttribute("aria-selected",String(i === index));
            tab.tabIndex = i === index ? 0 : -1;
            page.hidden = i !== index;
        });
        const {tab,page} = ui.pages[index];
        page.scrollTop = 0;
        if (focus) tab.focus({preventScroll:true});
    }
    function createPanel() {
        const panel = el("dialog"), top = el("div","io-top");
        panel.id = PREFIX+"-panel";
        const title = el("h2","io-heading","Indian Optimization");
        title.id = PREFIX+"-title";
        panel.setAttribute("aria-labelledby",title.id);
        const badge = el("span","io-badge","V"+VERSION.split(".")[0]);
        badge.title = "Version "+VERSION;
        const close = button("io-close","",closePanel);
        close.id = PREFIX+"-close";
        close.title = "Close without saving";
        close.setAttribute("aria-label",close.title);
        close.append(symbol("M6 6L18 18M18 6L6 18"));
        top.append(title,badge,close);
        const tabs = el("div","io-tabs");
        tabs.setAttribute("role","tablist");
        tabs.setAttribute("aria-label","Optimizations");
        panel.append(top,tabs);
        const pages = [], fields = new Map();
        function group(id, name, shape) {
            const index = pages.length;
            const tab = button("io-tab","",() => switchPage(index,true));
            const page = el("div","io-page");
            page.id = PREFIX+"-page-"+id;
            tab.id = PREFIX+"-tab-"+id;
            tab.setAttribute("role","tab");
            tab.setAttribute("aria-controls",page.id);
            tab.append(symbol(shape),el("span","",name));
            page.setAttribute("role","tabpanel");
            page.setAttribute("aria-labelledby",tab.id);
            tab.addEventListener("keydown",event => {
                const n = pages.length;
                const to = { ArrowLeft:(index+n-1)%n, ArrowRight:(index+1)%n, Home:0, End:n-1 }[event.key];
                if (!Number.isInteger(to)) return;
                event.preventDefault();
                switchPage(to,true);
            });
            tabs.append(tab);
            pages.push({page,tab});
            panel.append(page);
            return page;
        }
        function field(parent, key, name, about, input) {
            const row = el("label","io-row"), text = el("span"), description = el("span","io-about",about);
            input.id = PREFIX+"-"+key;
            input.setAttribute("aria-label",name);
            description.id = input.id+"-info";
            input.setAttribute("aria-describedby",description.id);
            text.append(el("span","io-label",name),description);
            row.append(text,input);
            parent.append(row);
            if (key === "presets") return;
            input.dataset.sco = key;
            fields.set(key,{row,input});
            input.addEventListener("change",() => {
                if (!draft || input.disabled) return;
                const value = input.type === "checkbox" ? input.checked :
                    key === "antiAliasing" ? input.value : Number(input.value);
                draft = clean({...draft,[key]:value});
                if (input.type === "number") input.value = draft[key] || "";
                paintPanel();
                sound("ui_onchange");
            });
        }
        function toggleRow(parent,key,name,about) {
            const input = el("input");
            input.type = "checkbox";
            field(parent,key,name,about,input);
        }
        function selectRow(parent,key,name,values,about) {
            const input = el("select");
            for (const [value,text] of values) input.append(new Option(text,value));
            field(parent,key,name,about,input);
            return input;
        }
        function numberRow(parent,key,name,about) {
            const input = el("input"), memory = key === "cleanupMb";
            Object.assign(input,{type:"number", min:memory?"300":"0", max:memory?String(heapLimit):"1000",
                step:"1", inputMode:"numeric", placeholder:memory?String(Math.min(2048,heapLimit)):"Off"});
            field(parent,key,name,about,input);
            input.addEventListener("input",() => {
                if (!draft) return;
                draft = clean({...draft,[key]:Number(input.value)});
                paintPanel();
            });
            input.addEventListener("blur",() => { if (draft) input.value = draft[key] || ""; });
        }

        const pace = group("fps","FPS","M3 18a10 10 0 1 1 18 0H3M12 14l5-6M5 9l1 1M12 5v1");
        toggleRow(pace,"uncapFps","Uncap FPS","Render extra frames during play. This can increase GPU load.");
        numberRow(pace,"targetFps","Target FPS","Limit play to 30–1000 FPS. Clear the field for no target.");
        numberRow(pace,"menuFps","Menu FPS","Limit menus to 30–1000 FPS, up to your display refresh rate.");
        toggleRow(pace,"controlledUncap","Controlled Uncap","With Uncap FPS on, slow down when the GPU falls behind.");
        toggleRow(pace,"earlyGpu","Early GPU Check","Check sooner with Uncap FPS on, no target and Controlled Uncap off.");
        toggleRow(pace,"steadyFrames","Steady Frames","Smooth frame timing when Uncap FPS and Target FPS are off.");

        const graphics = group("3d","3D","M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22");
        const preset = selectRow(graphics,"presets","3D Preset",
            [["","Custom"],...qualities.map(([name]) => [name,name])],
            "Set resolution, anti-aliasing and player shadows together.");
        preset.options[0].disabled = true;
        preset.addEventListener("change",() => {
            const option = qualities.find(item => item[0] === preset.value);
            if (!option || !draft) return;
            const [,scale,antiAliasing,noShadows] = option;
            draft = clean({...draft,scale,antiAliasing,noShadows});
            paintPanel();
            sound("ui_onchange");
        });
        const sizes = [[100,"100%"],[0,"Auto"]];
        for (let n=95;n>=50;n-=5) sizes.push([n,n+"%"]);
        selectRow(graphics,"scale","3D Resolution",sizes,"Scale the world while keeping the HUD sharp. Auto adjusts to the screen.");
        selectRow(graphics,"antiAliasing","Anti-aliasing",[["game","Game"],["light","Light 2×"],["off","Off"]],
            "Smooth edges at the game’s level, request two samples or turn it off.");
        toggleRow(graphics,"noShadows","Disable Player Shadows","Skip player shadows while keeping the map’s shading.");
        toggleRow(graphics,"fastMap","Faster Map Drawing","Skip unseen geometry, combine draws and reduce shader work.");
        toggleRow(graphics,"fastClear","Faster Clearing","Reduce extra clears on supported NVIDIA Direct3D 11 renderers.");
        toggleRow(graphics,"highPerfGpu","High-Performance GPU","Prefer the faster GPU on dual-GPU systems. Uses more power.");

        const fx = group("effects","Effects","M10 5L12.4 11.6L19 14L12.4 16.4L10 23L7.6 16.4L1 14L7.6 11.6ZM19 2V8M16 5H22");
        toggleRow(fx,"noParticles","Disable All Listed Effects","Keep your individual choices for when you turn this back off.");
        for (const [key,name,about] of [
            ["noShellBurst","Shell Burst","Skip broken shell fragments."],
            ["noYolk","Yolk Burst","Skip decorative yolk bursts."],
            ["noSplats","Damage Splats","Skip decorative damage splats."],
            ["noExplosionFire","Explosion Fire","Skip the fire pass. Smoke stays visible."],
            ["noBulletSplats","Wall Puffs","Skip small wall impacts. Smoke and trails stay visible."],
            ["noBullets","Bullet Models","Skip glowing projectile models. Muzzle flashes stay visible."]
        ]) toggleRow(fx,key,"Disable "+name,about);

        const resources = group("efficiency","Efficiency","M14 2L4 14H11L10 22L20 10H13Z");
        toggleRow(resources,"saver","Background Saver","Limit hidden rendering to 2 FPS and release temporary caches.");
        numberRow(resources,"cleanupMb","Cleanup (MB)","Trim caches near this JavaScript heap size when available.");
        toggleRow(resources,"hud","Optimize HUD","Combine repeated display updates and skip unchanged text and styles.");
        toggleRow(resources,"audio","Optimize Audio","Update distant sounds less often and skip tiny position changes.");
        toggleRow(resources,"idlePad","Idle Gamepad Check","Check less often for input while no controller is connected.");

        const footer = el("div","io-foot"), actions = el("div","io-buttons"), note = el("div","io-note");
        note.setAttribute("role","status");
        const action = (key,color,label,fn) => {
            const btn = button("ss_button btn_"+color+" bevel_"+color,label,fn);
            btn.id = PREFIX+"-"+key;
            actions.append(btn);
            return btn;
        };
        action("cancel","red","Cancel",closePanel);
        action("reset","yolk","Reset",() => resetDraft(true)).title = "Reset all four sections. Apply to save.";
        action("apply","green","Apply",() => { if (draft) save(draft); closePanel(); });
        footer.append(note,actions);
        panel.append(footer);
        // showModal makes the page inert. Keep game shortcuts out of the dialog too.
        for (const kind of ["keydown","keyup","keypress"]) panel.addEventListener(kind,event => {
            event.stopPropagation();
            // Escape normally dismisses a dialog on keydown. Delay dismissal until
            // release so the restored focus cannot send keyup to the pause menu.
            if (event.key === "Escape") {
                event.preventDefault();
                if (kind === "keyup") closePanel();
            } else if (event.key === "Enter" && event.target.type === "number") {
                event.preventDefault();
                event.target.value = draft[event.target.dataset.sco] || "";
                event.target.select();
            } else if (event.key === "Enter" && event.target.type === "button") {
                event.preventDefault();
                if (kind === "keyup") event.target.click();
            }
        });
        panel.addEventListener("cancel",event => { event.preventDefault(); closePanel(); });
        panel.addEventListener("click",event => {
            event.stopPropagation();
            if (event.target !== panel) return;
            const r = panel.getBoundingClientRect();
            if (event.clientX < r.left || event.clientX > r.right ||
                event.clientY < r.top || event.clientY > r.bottom) closePanel();
        });
        document.body.append(panel);
        ui = {panel,pages,fields,preset,note};
    }
    function closePanel() {
        if (!ui) return;
        draft = null;
        if (ui.panel.open) ui.panel.close();
        launcher?.setAttribute("aria-expanded","false");
    }
    function openSettings() {
        if (!running || checkConflict() || document.hidden || document.pointerLockElement || !document.body) return false;
        mountLauncher();
        if (ui?.panel.open) return true;
        if (!ui?.panel.isConnected) createPanel();
        resetDraft();
        switchPage(0);
        ui.panel.showModal();
        launcher?.setAttribute("aria-expanded","true");
        ui.pages[0].tab.focus({preventScroll:true});
        return true;
    }
    function mountLauncher() {
        if (!running || !document.body) return;
        if (!style?.isConnected) {
            style = el("style","",CSS);
            style.id = PREFIX+"-style";
            (document.head || document.documentElement).append(style);
        }
        if (ui && !ui.panel.isConnected) { closePanel(); ui = null; }
        const row = document.getElementById("corner-buttons");
        if (!row || launcher?.parentElement === row) return;
        // Vue and themes can rebuild or clone the toolbar. Reattach our live button
        // once and leave the order of the game's buttons and other mods alone.
        for (const copy of row.querySelectorAll(":scope > #"+PREFIX+"-fps")) copy.remove();
        const gear = row.querySelector(".fa-cog")?.closest("button");
        if (!launcher) {
            launcher = button("","",openSettings);
            launcher.id = PREFIX+"-fps";
            launcher.title = "FPS · Indian Optimization";
            launcher.setAttribute("aria-label","FPS · Open Indian Optimization");
            launcher.setAttribute("aria-haspopup","dialog");
            launcher.setAttribute("aria-expanded",String(!!ui?.panel.open));
            launcher.append(symbol("M1 16A15 15 0 0 1 31 16H26A10 10 0 0 0 6 16ZM13 15Q13 13 15 12L23 7L19 15Q18 17 16 17Q13 17 13 15ZM1 19H10V22H5V24H9V27H5V31H1ZM12 19H18Q22 19 22 24Q22 28 18 28H16V31H12ZM16 22V25H17Q18.5 25 18.5 23.5Q18.5 22 17 22ZM31 19V22H27Q26 22 26 23L29 24Q32 25 32 27.5Q32 31 28 31H23V28H28Q29 28 28 27L25 26Q22.5 25 22.5 22.5Q22.5 19 26 19Z",true));
            // Enter and Space also control the game. Keep keyboard activation
            // local to this button and open only once, on release.
            for (const kind of ["keydown","keypress","keyup"]) launcher.addEventListener(kind,event => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.stopPropagation();
                event.preventDefault();
                if (kind === "keyup") launcher.click();
            });
        }
        launcher.className = gear?.className ||
            "ss_button btn_blue bevel_blue box_relative pause-screen-ui btn-account-w-icon text-shadow-none text_blue1";
        row.insertBefore(launcher,row.firstElementChild);
    }
    function removeLauncher() {
        closePanel();
        ui?.panel.remove();
        launcher?.remove();
        style?.remove();
        ui = launcher = style = null;
    }

    // Release only disposable data owned by this userscript. No forced collection,
    // game storage changes, or frame-by-frame memory polling.
    let pressure = false, nextCheck = 0, housekeeping = 0, listener = null;
    function resetPressure() { pressure = false; nextCheck = 0; }
    function trim() {
        drainHud();
        states = new WeakMap();
        soundNodes = new WeakMap();
        lastStatus = null;
        try { local?.api.trim(); bridge?.channel?.postMessage({t:"trim"}); } catch {}
        totals.trims++;
    }
    function checkMemory() {
        if (!saved.saver || document.hidden || document.pointerLockElement || performance.now() < nextCheck) return;
        nextCheck = performance.now() + 30000;
        try {
            const bytes = performance.memory?.usedJSHeapSize;
            if (!Number.isFinite(bytes)) return;
            const fraction = bytes / (saved.cleanupMb * 1048576);
            if (fraction < .85) pressure = false;
            if (!pressure && fraction >= .92) { pressure = true; trim(); }
        } catch {}
    }
    function checkConflict() {
        if (conflict) return true;
        const other = otherRenderer();
        if (!other) return false;
        conflict = other;
        stop();
        try { window.ssModMenu?.unregister?.(MOD); } catch {}
        try {
            const q = window.ssModMenuQueue;
            // If the menu hasn't loaded yet there is nothing to unregister.
            // Remove only this instance's pending registration.
            const i = Array.isArray(q) ? q.findIndex(item => item?.id === MOD && item.enable === start) : -1;
            if (i >= 0) q.splice(i,1);
        } catch {}
        return true;
    }
    function tick() {
        if (!running || checkConflict() || document.hidden) return;
        try {
            if (saved.audio && audioOwner !== window.BAWK) hookAudio();
            if (document.pointerLockElement) return;
            mountLauncher();
            checkMemory();
        } catch (e) { warnOnce("tick","Could not refresh the FPS button.",e); }
    }
    function gameState(e) {
        if (!running) return;
        if (launcher) launcher.inert = !!document.pointerLockElement;
        if (document.pointerLockElement && ui?.panel.open) closePanel();
        if (document.hidden || !document.pointerLockElement) drainHud();
        syncRenderer();
        if (document.hidden) {
            if (e.type === "visibilitychange" && saved.saver) trim();
        } else tick();
    }
    function resize() { if (running) syncRenderer(); }
    function start() {
        if (running) return;
        conflict = "";
        if (checkConflict()) return;
        running = true;
        listener = new AbortController();
        const listen = (target,name,fn,capture = false) =>
            target.addEventListener(name,fn,{capture,signal:listener.signal});
        listen(document,"pointerlockchange",gameState);
        listen(document,"visibilitychange",gameState);
        listen(window,"pageshow",gameState);
        listen(window,"resize",resize);
        listen(window,"gamepadconnected",plugPad);
        listen(window,"gamepaddisconnected",checkPad);
        listen(document,"DOMContentLoaded",tick);
        installWorker();
        installCanvas();
        if (bridge || local || clientProto) watchClient();
        checkPad();
        resetPressure();
        syncRenderer(true);
        tick();
        if (running) housekeeping = setInterval(tick,1000);

        // install-counter:begin
        if (running) scheduleInstall(listener.signal);
        function scheduleInstall(signal) {
            const key = "ssIndianOptimization-install-counted";
            try {
                const state = localStorage.getItem(key);
                if (state === null) {
                    // The starting 200 already include upgrades. Remember new installs
                    // before Apply can create settings, even if the first request fails.
                    if (localStorage.getItem(STORE) !== null || localStorage.getItem("ssShowchakra") !== null) return;
                    localStorage.setItem(key, "pending");
                } else if (state !== "pending") return;
            } catch { return; }

            async function count() {
                if (signal.aborted || checkConflict() || localStorage.getItem(key) !== "pending") return;
                const response = await fetch("https://abacus.jasoncameron.dev/hit/virojet-indian-optimization/installs", {
                    credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", redirect: "error"
                });
                if (response.ok) localStorage.setItem(key, "1");
            }
            const timer = setTimeout(async () => {
                try {
                    // Two tabs can start together. Recheck the marker inside the lock.
                    if (navigator.locks) await navigator.locks.request(key, {signal}, count);
                    else await count();
                } catch { /* Retry on a later load. The counter never blocks play. */ }
            }, 8000);
            signal.addEventListener("abort", () => clearTimeout(timer), {once:true});
        }
        // install-counter:end
    }
    function stop() {
        if (!running) return;
        running = false;
        listener?.abort();
        listener = null;
        clearInterval(housekeeping);
        housekeeping = 0;
        stopClient();
        stopRenderer();
        removeLauncher();
    }
    function status() {
        return {
            version:VERSION, running, conflict:conflict || null, renderer:mode(),
            hooked:running && !!(local || bridge?.ready), client:running && !!clientHooks.length,
            audio:running && !!audioHooks.length, buttonAttached:!!launcher?.isConnected,
            panelOpen:!!ui?.panel.open, capSuspended,
            persistent, reloadNeeded:reloadNeeded(), gameCap:gameCap(), scale:scaleFor(saved),
            revisions:revision, totals:{...totals}, details:structuredCopy(lastStatus)
        };
    }
    window.ssIndianOptimization = {
        version:VERSION, settings:() => ({...saved}), status, inspect, openSettings,
        set(values) {
            if (values && typeof values === "object" && !Array.isArray(values)) {
                save({...saved,...values});
                if (ui?.panel.open) resetDraft();
            }
            return {...saved};
        },
        start, stop
    };
    // The previous preview checks this handle before installing renderer hooks.
    window.ssShowchakra ??= window.ssIndianOptimization;
    start();
    if (!conflict) (window.ssModMenuQueue = window.ssModMenuQueue || []).push({
        id:MOD, name:"Indian Optimization", version:VERSION, group:"mod",
        description:"Use the FPS square for uncapped rendering, 3D presets and efficiency controls.",
        enable:start, disable:stop, openSettings
    });
})();
