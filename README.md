# <img src="assets/icon.svg" width="32" height="32" align="middle" alt=""> Indian Optimization

**Version 1.0.0 is out!** Indian Optimization brings the FPS and 3D optimizations from Better HUD 7.7 to a standalone Shell Shockers userscript. Keep the original HUD and click the **FPS** button in the upper-right corner to open all 24 controls. The game's Settings menu stays unchanged.

**[Install Indian Optimization](https://raw.githubusercontent.com/Virojet/Indian-Optimization/main/Indian-Optimization.user.js)** · [Source guide](SOURCE-GUIDE.md) · [Report a problem](https://github.com/Virojet/Indian-Optimization/issues)

## Getting started

1. Enable a userscript manager such as Tampermonkey or Violentmonkey. Disable Better HUD, Performance Boost and the old Showchakra's Optimization preview to avoid running two optimizers.
2. Open the **Install** link and confirm the installation. Reload Shell Shockers.
3. In the main menu or pause menu, click the blue **FPS** square with the speedometer. Choose your options and press **Apply**.

For **uncapped FPS**, turn on **Uncap FPS**, clear **Target FPS**, leave **Controlled Uncap** off and press **Apply**. Uncapped rendering starts only during play. It can increase heat, power use and GPU load. Your display still has its own refresh rate. Actual performance depends on the hardware, browser and scene.

![Indian Optimization FPS panel](assets/panel.png)

**Apply** saves all four sections. **Cancel**, **×**, **Escape** or a click outside the panel discards the draft. **Reset** restores this script's defaults in the draft, then **Apply** saves them. Arrow keys switch sections while a tab has focus. If the game has locked the mouse, pause before opening the panel.

## FPS

- **Uncap FPS** is off by default. When supported, enabling it temporarily suspends the game's Cap Framerate during play. The original limit returns on pause, page hide or stop. The preference in the game stays intact.
- **Target FPS** limits play. **Menu FPS** limits menus. Enter 30–1000 or clear the field. Menus and regular capped play respect display refresh.
- **Controlled Uncap** limits queued work if the GPU falls behind. **Early GPU Check** is available in plain uncap mode with no target. It trades some CPU work for earlier checks.
- **Steady Frames** favors even frame intervals with Uncap FPS and Target FPS off.

## 3D

The [3D preset selector](assets/3d.png) changes only the three columns below. Editing them individually can produce a **Custom** combination. The GPU preference, map optimizations, effects and frame settings stay as you chose.

| Preset | 3D resolution | Anti-aliasing | Player shadows |
| --- | --- | --- | --- |
| Native (default) | 100% | Game | Game |
| Balanced | Auto | Light 2× | Game |
| Fast | 75% | Off | Off |
| Lowest | 50% | Off | Off |

**3D Resolution** accepts 50–100% in 5% steps. Auto scales high-resolution views toward 1920×1080 with a 65% floor. The HUD and input coordinates keep their original size. **Reload after changing Anti-aliasing or High-Performance GPU**, including through a preset. These are browser and driver requests.

**Faster Map Drawing** skips hidden geometry, batches compatible work, optimizes supported shaders and avoids redundant WebGL commands. As in Better HUD 7.7, a few pixels may differ where surfaces share a depth. Switch it off and reload to restore the original draw path. **Faster Clearing** reduces redundant clears on supported NVIDIA Direct3D 11 workers. Other renderers use their regular clearing path.

## Effects and efficiency

- **Effects** lets you disable shell fragments, yolk, damage splats, explosion fire, wall puffs and bullet models individually. **Disable All Listed Effects** preserves your individual choices underneath. All reductions start off. Smoke, trails, scopes and player names are unchanged.
- **Background Saver** limits hidden rendering to 2 FPS and releases temporary caches. **Cleanup (MB)** sets an approximate JavaScript heap threshold in browsers that report it. It does not cap system RAM.
- **Optimize HUD**, **Optimize Audio** and **Idle Gamepad Check** reduce repeated display work, unnecessary positional audio updates and polling when no controller is connected.

## Compatibility and storage

The script adapts the performance features of Better HUD 7.7 for the Shell Shockers 1.2 renderer. It requires a userscript manager that runs at document start in the page context. A blocked worker or an updated game can limit some optimizations. If the game keeps capping frames, check its own **Cap Framerate** option. Disable the script and reload to remove all startup hooks.

Preferences are local to each game site under `ssIndianOptimization`. If that key is missing, v1 reads compatible settings from `ssShowchakra`. Applying saves the new key and leaves the old key alone. If browser storage is blocked, changes last for the page session. The script adds no telemetry, remote libraries, account changes or game network requests.

[MIT license](LICENSE) · By Showchakra · Based on Better HUD 7.7 and Performance Boost by Virojet.
