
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
