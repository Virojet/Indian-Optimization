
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
