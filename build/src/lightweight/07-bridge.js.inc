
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
