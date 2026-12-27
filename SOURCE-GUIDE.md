# Editing Indian Optimization

## Build

Clone this repository or extract the source archive into its own folder. Use Python 3.10 or newer and a current Node.js with WebAssembly and built-in test assertions. The build and CPU tests have no network or package-install step.

```text
python build.py
node --check Indian-Optimization.user.js
node perf-tests.mjs
node lab/test-gl-map.cjs
node lab/test-queue.cjs
node lab/test-geometry.cjs
node lab/test-geometry.cjs 474637 47661
node lab/test-transfer.cjs
```

The builder validates the metadata, script identity, allowed storage writes, syntax, and key rendering functions. It writes identical `Indian-Optimization.user.js` and `candidate.user.js` files. The smaller `Indian-Optimization.meta.js` contains the same userscript header for update checks. The test-only alias `candidate.user.js` is ignored by Git. Run `git diff --exit-code -- Indian-Optimization.user.js Indian-Optimization.meta.js greasyfork/Indian-Optimization.user.js` after a build to check reproducibility in a clean checkout. Change source fragments first and rebuild. Direct edits to the generated script will be overwritten by the next build.

The same command also builds `greasyfork/Indian-Optimization.user.js`. Greasy Fork manages its own updates. Its edition leaves out the GitHub update links, install counter, counter flag and related comment. Both editions share the same rendering code and settings. To check the separate output, run `node lab/test-browser.cjs greasyfork/Indian-Optimization.user.js`.

For optional browser tests run `node lab/test-browser.cjs` with Playwright and Chromium available locally. The environment variables `SCO_PLAYWRIGHT` and `SCO_BROWSER` can point to a local Playwright module and Chrome or Edge executable. The suite uses synthetic pages and a disposable profile, intercepts requests locally and tests the actual installer. The WebGL recovery test uses a private test canvas and skips if context loss simulation is unavailable. These files contain no game client, recordings, account data or server credentials.

## Source map

The order and upstream hashes are in `build/src/lightweight/order.json`. The files share one strict closure. The worker function must also run without that closure.

| Fragment | Responsibility |
| --- | --- |
| `00-header` | Userscript metadata, MIT license, single-install and frame guards |
| `01-settings` | Frozen defaults, validation, storage, scale, renderer config, compatibility detection and reversible method wrappers |
| `06b-engine-hooks` | WebGL state, guarded shaders, map subdivision, backface checks, batching, shadows, draw reduction, buffer uploads and scheduling |
| `07-bridge` | Module worker construction, readiness and settings handshake, page canvas fallback and game-loop routing |
| `08-client` | Client discovery, temporary renderer cap management, HUD update coalescing, text and style caches, gamepad polling and positional audio |
| `09-interface` and `09b-controls` | FPS toolbar button, standalone dialog, presets, keyboard support and Apply / Cancel behavior |
| `10-lifecycle` | Startup, suspension, cache cleanup, Mod Menu, conflict handling, install count and console API |

On NVIDIA Direct3D 11 the game page skips the redundant colour clear only after the sky covers the target. It keeps the native depth clears, full depth range and every canvas copy. The worker continues to use its existing clearing and presentation path.

## Install badge

The two README badges use Shields.io Dynamic JSON with a five-minute cache request. The GitHub badge reads `$.value` from the public Abacus **get** endpoint. The Greasy Fork badge reads `$.total_installs` for [script 613204](https://greasyfork.org/en/scripts/613204-indian-optimization). Never point a badge at the increment endpoint. No script update or repository commit is necessary when either value changes.

The [public counter](https://abacus.jasoncameron.dev/get/virojet-indian-optimization/installs) already includes the starting 200. The [scheduled workflow](.github/workflows/installs.yml) runs `python .github/scripts/installs.py` every six hours and commits only a changed [snapshot](assets/installs.svg) for offline use. It reads the total without incrementing it. Missing, invalid or lower readings leave the last badge intact. No Abacus management key is needed.

The GitHub installer skips upgrades with existing preferences. For a new profile, `pending` distinguishes a first run from an upgrade even if the player saves settings before the request succeeds. A successful response replaces it with `1`. The timer stops with the mod. Where available, Web Locks serialize the check across tabs on the same origin.

Run `node lab/test-installs.cjs` with the same Playwright setup as the browser suite. It intercepts counter requests locally and tests retries, concurrent tabs, upgrades, blocked storage and lifecycle behavior. Keep external requests blocked in test profiles so test runs never affect the public total.

## Interface

The standalone panel is created lazily with `dialog.showModal()`. It mounts outside the native Settings tree. The toolbar uses `#corner-buttons` and matches the adjacent gear button. Its one-second maintenance check runs with the existing housekeeping timer and skips active play. The same API lets Mod Menu open the panel. The FPS glyph in `assets/icon.svg` is inlined at build time. Preserve the `fps` path ID when editing the drawing.

## Console API

```js
ssIndianOptimization.settings()
ssIndianOptimization.status()
await ssIndianOptimization.inspect()
ssIndianOptimization.openSettings()
ssIndianOptimization.set({ uncapFps: true, controlledUncap: false, targetFps: 0 })
ssIndianOptimization.set({ scale: 100, antiAliasing: "game", noShadows: false })
ssIndianOptimization.stop()
ssIndianOptimization.start()
```

`set()` validates and saves immediately. The dialog edits a draft until Apply. `status()` returns a snapshot including the last renderer report if available. `inspect()` requests a fresh report or returns null if the engine is unavailable. The worker has to start before it can report. The game cap stays saved. During locked, visible play, Uncap FPS can temporarily lift it via the local renderer link. Check `gameCap` and `capSuspended` separately. If the link cannot be identified, the native cap takes precedence.

- **Timing** uses `uncapFps`, `controlledUncap`, `targetFps`, `menuFps`, `earlyGpu` and `steadyFrames`. Zero clears a limit. GPU fence reuse is automatic in 7.7’s plain uncapped scheduler.
- **Graphics** uses `scale` (0 for Auto), `antiAliasing` (`game`, `light` or `off`), `fastMap`, `fastClear`, `highPerfGpu` and `noShadows`.
- **Efficiency** uses `saver`, `cleanupMb`, `hud`, `audio` and `idlePad`.
- **Effect reductions** use `noParticles`, `noShellBurst`, `noYolk`, `noSplats`, `noExplosionFire`, `noBulletSplats` and `noBullets`. The master switch leaves each individual selection intact.

## Manual checks

1. Open the FPS square from the menu. Check that the original gear still opens only the game settings.
2. Change a preset and press Escape. Reopen to verify the draft was discarded. Apply it, reload and verify it persisted.
3. Turn on Uncap FPS, leave the target clear and check that extra renders start only in play. Pause, hide and return, then disable the mod. Verify the game cap was preserved and the toolbar button was removed.
4. Re-enable the script and reload. Confirm one FPS button, correct keyboard navigation, and no overlapping buttons.

## Maintenance notes

- The worker and the fallback game canvas use the map and upload optimizations from the Better HUD 7.7 test. Only the worker reuses depth bands. The page keeps every full-size canvas copy because it follows a different presentation clock. Reuse of a fixed buffer view only applies to eligible dynamic uploads in plain Uncap mode. Unknown map layouts and unsupported GPUs keep their corresponding fallback paths.
- Use `await ssIndianOptimization.inspect()` in plain Uncap play to check `pipeline.enabled`, `extras`, `mapLists`, `mapBackfaces` and `clears`. A small or unusual map may never need a new list. Check `ssIndianOptimization.status().renderer` to distinguish the page and worker. After a new renderer connects, the first inspection waits for current settings. If the game cap is on, it stays in control until a local renderer link is available.
- The 1.2 module worker or `rustCanvas` must be observed during startup. The worker wrapper imports the unmodified original game module. The short-lived shared URL during the constructor cooperates with compatible wrappers. Only matching renderer modules are targeted.
- A one-time `onEngineFn` setter observes the expected client assignment, defines a normal own property and restores the inherited state on discovery or stop. The HUD optimization does not require rewriting the game bundle. Check the expected client methods after game changes.
- Stop leaves an existing renderer in pass-through mode so it can restart. Reloading with the script disabled removes startup-time code, compiled shader changes and context choices. A browser policy preventing module workers or Blob imports can limit renderer support.
- The dormant Better HUD fence option is folded into its automatic behavior. Auto scale and all manual percentages share one selector. This version keeps 100% scale unless the user changes it. There is no HUD re-centering, altered scope overlay or random FPS display.
- The geometry tests use generated data. The optional full-game replay requires separate local fixtures and is excluded from the archive. Recheck worker and page fallback, anti-aliasing, HUD scale, reset and conflict behavior after changing the renderer.
