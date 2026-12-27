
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
