---
title: "Console Commands & CVars for UE 5.9"
description: "Open the console, inspect performance, toggle the major UE5 rendering systems, and debug UI with this practical reference of stat commands and console variables."
section: reference
order: 3
level: Intermediate
tags: [console, cvars, commands, debugging, performance, rendering]
updated: "2026-12-17"
official:
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
  - title: "Playing and Simulating in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/playing-and-simulating-in-unreal-engine?application_version=5.9"
---

Console commands and **console variables (CVars)** let you query and change engine behavior at runtime. They work in the editor’s Output Log, in the Play In Editor console, in packaged Development builds, in config files, and in command-line launches.

## How to run commands

- **In the editor:** Open the **Output Log** from the bottom toolbar (or **Window → Output Log**). Type the command in the **Cmd** box at the bottom and press Enter.
- **In Play In Editor:** Press **~** (tilde) while the game is running to open the PIE console; press again to expand it and again to close it. Click the viewport first if needed so it receives input.
- **In a packaged Development build:** Press **~** to open the console, unless the build configuration or project settings disable the console. Shipping builds generally disable the console and most debug commands.
- **In code:** `GEngine->Exec(World, TEXT("stat fps"));` executes a command in the given world context. `IConsoleManager::Get().FindConsoleVariable(TEXT("r.Nanite"))` lets C++ read or set a CVar directly.
- **In config:** put persistent settings in the relevant `[Section]` of `DefaultEngine.ini` (for example `[/Script/Engine.RendererSettings]`), or use `-ExecCmds="stat fps"` on the command line for one-off runs.

:::tip Find any command
Type `help` in the console to list commands, or use the console’s autocomplete as you type. CVars often change between releases; this page lists stable, widely used controls for 5.9, not every variable in the engine.
:::

## Performance and statistics

| Command | What it shows |
| --- | --- |
| `stat fps` | Current frame rate and frame time |
| `stat unit` | Frame, Game, Draw, GPU, and RHIT timings for the current frame |
| `stat unitgraph` | Rolling graph of frame-time budgets and bottlenecks |
| `stat gpu` | Per-pass GPU timings (requires GPU profiling support/trace for detail) |
| `stat scenerendering` | Draw calls, visible primitives, lights, and renderer counters |
| `stat memory` | Process memory and allocator counters |
| `stat streaming` | Texture streaming pool usage and budgets |
| `stat anim` | Animation update costs when available |
| `stat physics` | Physics simulation and scene counters |
| `stat net` | Network traffic and replication counters in networked sessions |
| `stat startfile` / `stat stopfile` | Capture a `.ue4stats`/stats capture for external analysis (legacy stat pipeline; prefer Unreal Insights) |

For deep profiling, use **Unreal Insights** instead of relying only on on-screen stats. Launch with `-trace=default` (or the relevant channel list such as `-trace=cpu,gpu,frame,log,bookmark,asset`) and open the trace in the Insights Session Browser. See [Profiling with Unreal Insights](doc:build/profiling-insights).

## Rendering and lighting CVars

| CVar | Values / effect |
| --- | --- |
| `r.ScreenPercentage <n>` | Render resolution percentage. With TSR, `100` is native resolution; lower values trade sharpness for frame rate |
| `r.AntiAliasingMethod <n>` | `0` None, `1` FXAA, `2` TAA, `3` MSAA, `4` TSR |
| `r.DynamicGlobalIlluminationMethod <n>` | `0` None, `1` Lumen, `2` Screen Space, `3` Plugin |
| `r.ReflectionMethod <n>` | `0` None, `1` Lumen, `2` Screen Space Reflections |
| `r.Lumen.DiffuseIndirect.Allow <0/1>` | Toggle Lumen diffuse global illumination |
| `r.Lumen.Reflections.Allow <0/1>` | Toggle Lumen reflections |
| `r.Nanite <0/1>` | Toggle Nanite virtualized geometry rendering |
| `r.Shadow.Virtual.Enable <0/1>` | Toggle Virtual Shadow Maps |
| `r.VolumetricFog <0/1>` | Toggle volumetric fog |
| `r.SSR.Quality <0–4>` | Screen-space reflection quality when SSR is used |
| `r.BloomQuality <0–5>` | Bloom quality (0 disables) |
| `r.MotionBlurQuality <0–4>` | Motion blur quality (0 disables) |
| `r.VSync <0/1>` | Toggle vertical sync (also available in project settings) |

Many of the CVars above have matching **Project Settings → Rendering** options; changing the project setting is preferable for shipping configuration, while CVars are ideal for diagnosis. In UE 5.9, Epic also notes that legacy ray tracing passes (Ambient Occlusion, Translucency, Skylight) can be re-enabled for projects that have not migrated to Lumen-based passes, and that those legacy passes will be removed in future releases.

## Shader, texture, and editor diagnostics

| Command | Use |
| --- | --- |
| `HighResShot <multiplier>` | Save a high-resolution screenshot to `Saved/Screenshots`; e.g. `HighResShot 2` |
| `RecompileShaders` | Queue shader recompilation (prefer the editor menu for targeted shader changes) |
| `Slate.OpenWidgetReflector` | Open the **Slate Widget Reflector** to inspect UMG/Slate widget hierarchies, focus, and invalidation |
| `WidgetFinder.Open` | Open the experimental 5.9 **WidgetFinder** panel; run `WidgetFinder.Start` to enable its service. See the release notes for details |
| `Stat None` | Clear all active `stat` groups |
| `ShowFlag.<Name> <0/1>` | Toggle individual Show flags (for example `ShowFlag.Collision 1`) |
| `ToggleDebugCamera` | Detach a free-fly debug camera in PIE (if enabled by the game mode/cheat manager) |

## Networking and PIE testing commands

| Command | Use |
| --- | --- |
| `Net PktLag <ms>` | Add simulated latency to network packets for testing (PIE/net driver) |
| `Net PktLoss <percent>` | Simulate packet loss |
| `stat net` | Show network stats in a networked PIE session |
| `Log LogNet Verbose` | Increase network log verbosity in the Output Log |
| `Log LogNet VeryVerbose` | Maximum network logging detail (very noisy) |
| `DisableAllScreenMessages` / `EnableAllScreenMessages` | Hide/show on-screen debug messages |

Set the number of players and net mode in the **Play** dropdown → **Multiplayer Options** before starting PIE. Dedicated-server testing in PIE uses the dedicated server net mode, and clients connect automatically for local sessions.

## Command-line flags worth knowing

Command-line switches are passed after the executable name, for example:

```text
UnrealEditor.exe MyProject.uproject -game -windowed -ResX=1280 -ResY=720 -log
```

| Switch | Effect |
| --- | --- |
| `-game` | Run the project in game mode without the editor UI (still using editor binaries) |
| `-windowed` / `-fullscreen` | Window mode |
| `-ResX=<n>` / `-ResY=<n>` | Window resolution |
| `-log` | Open a console log window and write verbose logs |
| `-trace=default` | Start an Unreal Insights trace with a sensible default channel set |
| `-trace=cpu,gpu,frame,log,bookmark,asset` | Choose specific trace channels |
| `-ExecCmds="stat fps"` | Execute console commands at startup |
| `-server` / `-client` | Start a network server or client session for the game executable |
| `-nullrhi` | Run without rendering (useful for headless/automation tasks) |

## Safe usage checklist

- [ ] Record the CVar’s previous value before changing it in a running session (`help r.SomeCVar` or the console output often shows it).
- [ ] Prefer **Project Settings** or a `DefaultEngine.ini` entry for anything that must persist or ship.
- [ ] Validate performance and visual changes in a **packaged Development** build, not only in PIE.
- [ ] Do not rely on debug CVars or console commands in Shipping builds; gate cheat/debug commands behind authority and development builds.
- [ ] When profiling with `stat` commands, turn off extra stat groups so overlays do not skew the numbers you are measuring.

## Next steps

- [Profiling with Unreal Insights](doc:build/profiling-insights) — connect traces and read them.
- [Debugging & Common Errors](doc:build/debugging-troubleshooting) — diagnose frame drops, crashes, and build failures.
- [Lighting, Atmosphere & Post Process](doc:rendering/lighting-postprocess) and [Lumen](doc/rendering/lumen) — the settings behind the rendering CVars.
