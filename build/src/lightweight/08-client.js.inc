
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
