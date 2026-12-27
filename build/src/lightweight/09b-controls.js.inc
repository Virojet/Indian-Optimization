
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
            launcher.append(symbol("__FPS_GLYPH__",true));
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
