<div align="center">

# <img src="assets/icon.svg" width="40" height="40" align="top" alt=""> Indian Optimization

**Tune frame pacing, 3D quality and effects in [Shell Shockers](https://shellshock.io/) while keeping the original HUD.**

[![Install Indian Optimization](https://img.shields.io/badge/Install_Indian_Optimization-one_click-2ea44f?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/Virojet/Indian-Optimization/main/Indian-Optimization.user.js)

[![Version 1.0.2](https://img.shields.io/badge/version-1.0.2-0E7697?style=flat-square)](#changelog)&nbsp;[![MIT license](https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square)](LICENSE)
[![Automatic updates](https://img.shields.io/badge/updates-automatic-f79520?style=flat-square)](#updating)&nbsp;[![Estimated GitHub installs](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fabacus.jasoncameron.dev%2Fget%2Fvirojet-indian-optimization%2Finstalls&query=%24.value&label=GitHub%20installs&color=2ea44f&cacheSeconds=300)](#privacy)&nbsp;[![Greasy Fork installs](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapi.greasyfork.org%2Fen%2Fscripts%2F613204-indian-optimization.json&query=%24.total_installs&label=Greasy%20Fork%20installs&color=8b0000&cacheSeconds=300)](https://greasyfork.org/en/scripts/613204-indian-optimization)

[**Install**](#install) &nbsp;·&nbsp; [**Setup**](#quick-setup) &nbsp;·&nbsp; [**Features**](#features) &nbsp;·&nbsp; [**Help**](#troubleshooting)

<p align="center">
  <a href="assets/panel.png"><img src="assets/panel.png" width="48%" alt="FPS tab with optional Uncap FPS enabled"></a>
  <a href="assets/3d.png"><img src="assets/3d.png" width="48%" alt="3D tab showing the default Native preset"></a>
</p>

</div>

---

## Install

1. **Get a userscript manager.** Install Tampermonkey for [Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo), [Edge](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd), [Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/) or [Opera GX](https://www.tampermonkey.net/). [Violentmonkey](https://violentmonkey.github.io/) also works.
2. **[Install Indian Optimization](https://raw.githubusercontent.com/Virojet/Indian-Optimization/main/Indian-Optimization.user.js)** and confirm in your manager. Disable Better HUD, Performance Boost and the old Showchakra’s Optimization preview if installed. Indian Optimization steps aside when another optimizer is active.
3. **Reload [Shell Shockers](https://shellshock.io/).** Click the blue **FPS** button in the upper-right corner of the main menu or pause screen. The gear still opens the game’s own settings.

> [!TIP]
> **Missing the FPS button?** In Chrome, Edge, Brave or Opera GX, open **Extensions → Tampermonkey → Details** and enable **Allow User Scripts**. Some versions use **Developer Mode** on the Extensions page. Reload the game, or open a new window in Opera GX.

## Quick setup

Choose a starting point, then press **Apply** to save all four tabs.

| Goal | Settings to try |
| --- | --- |
| Keep the original look | Start with **3D → Native** and leave **Steady Frames** on. Keep **Uncap FPS** off and **Target FPS** empty. |
| Reduce graphics load | Select **3D → Balanced** and reload. Try **Fast** if you want to lower the resolution further. The HUD stays sharp. |
| Uncap during play | Turn on **Uncap FPS**, clear **Target FPS** and leave **Controlled Uncap** off. Extra frames start during play and stop when you pause. |
| Save power between matches | Set **Menu FPS** to **30** and leave **Background Saver** on. Hidden tabs render at up to 2 FPS. |

**Cancel**, **×**, **Esc** or a click outside the panel discards unsaved changes. **Reset → Apply** restores defaults across all four tabs.

## Features

Indian Optimization brings the performance controls from [Better HUD](https://github.com/Virojet/Shell-Shockers-Better-Hud-Mod) 7.7 into a standalone panel with **24 settings** and **four 3D presets**.

### FPS

- **Target FPS** limits gameplay. **Menu FPS** limits menus. Enter **30–1000** or clear either field to remove that limit.
- **Steady Frames** smooths frame timing when **Uncap FPS** is off and **Target FPS** is empty.
- **Uncap FPS** is off by default. When supported, it temporarily suspends the game’s frame cap during play. Your saved game preference stays intact. Extra rendering can increase heat and power use. Your display’s refresh rate stays the same.
- **Controlled Uncap** slows rendering when the GPU falls behind. **Early GPU Check** uses more CPU time to detect when the GPU is ready. It requires uncapped play with no target and Controlled Uncap off.

### 3D presets

| Preset | 3D resolution | Anti-aliasing | Player shadows |
| --- | ---: | --- | --- |
| **Native** · default | 100% | Game | Game |
| **Balanced** | Auto | Light 2× | Game |
| **Fast** | 75% | Off | Off |
| **Lowest** | 50% | Off | Off |

Presets change only these three settings. Mix them yourself for a **Custom** setup. **3D Resolution** adjusts in 5% steps from 50% to 100%. **Auto** scales large views toward 1920 × 1080 with a 65% minimum.

**Faster Map Drawing** skips unseen geometry and combines compatible draws. **Faster Clearing** reduces redundant work on supported NVIDIA Direct3D 11 renderers. **High-Performance GPU** asks the browser to prefer the faster GPU on systems with more than one.

> [!IMPORTANT]
> **Reload after changing Anti-aliasing or High-Performance GPU**, including through a preset. The browser and graphics driver decide which options they can honor.

### Effects and efficiency

- **Effects** lets you hide shell fragments, yolk bursts, damage splats, explosion fire, wall puffs and bullet models. All six reductions start off. **Disable All Listed Effects** preserves your individual choices. Smoke, trails and scopes stay visible.
- **Background Saver** trims temporary caches when you switch tabs. **Cleanup (MB)** sets a threshold for browsers that report JavaScript heap usage. It cannot limit total system memory.
- **Optimize HUD**, **Optimize Audio** and **Idle Gamepad Check** reduce repeated display updates, audio positioning work and polling for disconnected controllers.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| FPS still looks capped | Test during play, clear **Target FPS** and check the game’s **Cap Framerate** option. A game update can prevent the override if the renderer fails to connect. |
| Map surfaces flicker | Switch off **Faster Map Drawing** and reload to restore the original drawing path. |
| Settings disappeared | Press **Apply** and use the same browser profile and game site. A mirror has its own storage. Blocked storage keeps changes for the current page only. |
| I want to remove the mod | Disable it in your userscript manager and reload to remove startup changes. |

[Report an issue](https://github.com/Virojet/Indian-Optimization/issues) with your browser, mod version, preset and the steps that reproduce it.

### Updating

Install one edition at a time. Your userscript manager checks the site you installed from, GitHub or Greasy Fork, when automatic updates are enabled. To update now, run its **Check for userscript updates** command and reload the game. Your saved settings carry over.

## Privacy

**Settings** stay in your browser under `ssIndianOptimization` for each game site. If that key is missing, the mod can read older `ssShowchakra` preferences. Applying changes leaves the old copy intact.

**The two badges count different events.** The GitHub estimate counts eligible first runs in the browser. [Greasy Fork](https://greasyfork.org/en/scripts/613204-indian-optimization) reports its own installs. Its edition has the same controls and rendering optimizations and sends no requests to the GitHub counter. These numbers can overlap, so we show them separately.

**The GitHub estimate starts at 200.** The badges read the [GitHub counter](https://abacus.jasoncameron.dev/get/virojet-indian-optimization/installs) and [Greasy Fork total](https://api.greasyfork.org/en/scripts/613204-indian-optimization.json) directly through Shields.io. Caching can delay changes for several minutes. Viewing this README adds nothing. The mod skips browsers with existing settings from before the counter. Older installs that never saved settings, cleared site data and separate mirrors can count again.

On a new install, the GitHub edition waits eight seconds before sending a single counting request to [Abacus](https://abacus.jasoncameron.dev/). It omits cookies and the referrer and includes no player ID, settings or game statistics. The service receives ordinary connection information such as your IP address. A successful response sets `ssIndianOptimization-install-counted` to `1` on that site. Failed requests can retry on a later load. With storage blocked, the mod skips the request.

## Changelog

- **1.0.2** · The game can now use Better HUD 7.7’s map and upload optimizations even when it has to render on the page. Uncap FPS also picks up settings when the renderer connects late or is replaced. The FPS button, graphics settings and saved profiles stay the same.
- **1.0.1** · Added the install badge, first-run counting and this setup guide. Rendering and performance defaults are unchanged.
- **1.0.0** · Introduced the standalone FPS button, 24 settings and four 3D presets for Shell Shockers 1.2.

## Development and credits

[Source guide and tests](SOURCE-GUIDE.md) · [MIT license](LICENSE)

By **Showchakra**, based on Better HUD 7.7 and Performance Boost by **Virojet**. This unofficial, client-side mod changes local rendering and resource use. It leaves game rules, accounts and other players’ screens unchanged.
