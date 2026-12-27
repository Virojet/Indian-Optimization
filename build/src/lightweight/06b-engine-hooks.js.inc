    // Self-contained renderer from Better HUD 7.7 Preview 5 (06b). The worker imports this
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
            if (inWorker) {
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
            } else {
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
                    if (inWorker && target === 34067) sky = true;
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
                // Keep a plane only for ordinary 1.2 worker maps. The original list stays usable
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
                    job: splitMap(f, first >> 2, stride >> 2, idx, inWorker && first === 0 && stride === 20 &&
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
                if (arguments.length === 3 && target === 34962 && usage === 35048 && inWorker &&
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
                    } else if (b && inWorker && cfg.fastMap && srcOff === undefined &&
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
            if (inWorker) {
                wrap("blitFramebuffer", f0 => function(a, b, c, d, e, f, g, h, i, j) {
                    if (split) this.depthRange(0, 1);
                    covered = sky ? drawing : null;
                    split = 0;
                    if (unseen && this === glMain && fboTracked && drawFbo === null) {
                        status.unseen++;
                        return;
                    }
                    return f0.call(this, a, b, c, d, e, f, g, h, i, j);
                });
                wrap("invalidateFramebuffer", f0 => function(kind, attachments) {
                    if (kind === 36008 && fastClearOn) return;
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
                                fastClearOn = inWorker && cfg.fastClear && isNvidiaD3D11;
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
                    // Borrow only during a real, unrestricted worker draw. The game keeps ownership
                    // and the usual private fence is used if the engine supplies none.
                    recording = cfg.ctl || regular();
                    // Once a refresh has its picture, the ones up to the next refresh can't be seen: that one gets its own.
                    // They stay off the canvas, because with a second picture waiting the browser leaves out refreshes.
                    unseen = !atRefresh && depth > 2 && freshAt >= 0 && now - freshAt < period * 1.3 && regular();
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
                    fastClearOn = inWorker && cfg.fastClear && isNvidiaD3D11;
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
