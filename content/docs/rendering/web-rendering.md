---
title: "Web Export & the WebGPU Renderer"
description: "Unreal Engine 5.9 experimental web export: WebAssembly and WebGPU, mobile deferred and mobile forward tiers, BC vs ASTC textures, project settings, packaging, and rendering caveats."
section: rendering
order: 8
level: Intermediate
tags: [web, webassembly, webgpu, mobile-renderer, experimental, packaging, 5.9]
updated: "2026-12-17"
badge: "Experimental · 5.9"
official:
  - title: "Packaging your project for WebAssembly"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/packaging-your-project-for-webassembly?application_version=5.9"
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
---

Unreal Engine 5.9 brings experimental browser support back with **WebAssembly (Wasm)** and **WebGPU**. Projects ship from the same editor with the same content, and the web target appears alongside other platforms with a page template and deployment tools. Rendering goes through the **mobile renderer**, not the desktop deferred pipeline.

## Requirements

- **Engine:** UE 5.9 — the packaging guide accepts the Launcher build from Preview 1 on or a source build (Windows is the documented host; use a source build on Mac/Linux where Preview-era Launcher builds lacked Wasm files).
- **C++ project:** Blueprint-only projects need one C++ class added (**Tools > New C++ Class**). The Preview announcement required a source build; the 5.9 packaging guide accepts the Launcher build from Preview 1 on while still requiring C++.
- **Toolchain:** Visual Studio C++ workload, Git, and **Emscripten SDK 6.0.10 exactly** (set `WASM_EMSDK_ROOT` or activate 6.0.10 with `--permanent`).
- **Browsers:** Chrome is the reference browser; Edge on Windows is listed for testing. Minimums are **Chromium 133** and **iOS 27**.
- **Memory:** compiled as **wasm64** with `MEMORY64=2`, lowering memory to 32-bit; the heap is capped at **4 GB**.

![Lyra running in a browser tab labeled mobile deferred](media/release-03.png "Lyra on web platform.")

## Rendering tiers and limits

| Tier | Renderer | Target | Notes |
| --- | --- | --- | --- |
| **Mobile Deferred** | Mobile deferred | Desktop-class GPUs | Default for desktop-class devices; `?tier=deferred` forces it |
| **Mobile Forward** | Mobile forward | Phones and tablets | Phones run mobile forward; `?tier=forward` forces it |

**Target Mobile Deferred Tier** is on by default: desktop-class GPUs get mobile deferred and phones get mobile forward. Turn it off to cook only forward for a smaller cook. Full "desktop deferred" support is under investigation but not part of the 5.9 web renderer.

The release notes state that **Nanite, virtual shadow maps, and hardware ray tracing are not supported** on the web. Use conventional meshes, traditional shadow maps, lightmaps or lightweight dynamic lighting, and mobile-friendly materials.

- **Decals:** mobile forward supports neither DBuffer nor GBuffer decals (it approximates them by applying BaseColor and Emissive to lit scene color). Mobile deferred supports GBuffer decals except AO. Mobile platforms do not support DBuffer decals.
- **Substrate:** if enabled, mobile deferred does not use the GBuffer for Substrate and supports only DBuffer decals.
- **5.9 mobile fixes relevant to web-class hardware:** static-sky-light reflection-capture over-brightening and lighting specular precision in mobile paths; Material Editor shader source generation for mobile; PSO precaching with depth prepass; ETC quantization; mobile eye-adaptation histogram shared memory cut from 32 KB to 256 bytes.

### Texture formats: BC vs ASTC

**Required Texture Features** defaults to **BC** (desktop BC/DXT), which runs on desktop GPUs but not most phones — only recent iPhones support BC. For phones, cook a second texture set with `-cookflavor=ASTC` into another folder, then package with `-WasmAddTextureSet=<that folder>\Wasm_ASTC`; the page picks the set the device supports. A `web-texture-sets` LLM skill is included under `Engine/Platforms/Wasm/Skills`. A BC-only build stops at a compatibility card on Android and iPhones older than iPhone 15 Pro.

### Audio, threading, and video

- **Phones:** iPhones run single-threaded; use Shipping for iOS. On iOS 26, turn off **Audio Thread** (single-threaded) under **Threading and Sound > iOS** in Wasm settings to avoid Development-build out-of-memory crashes at startup.
- **Sound start:** browsers allow sound only after a click or key press; **Start Mode: Click** makes that click start the game.
- **Bink:** Epic's 5.9 Preview known-issues list records UE-411672 — Bink video is unsupported on web, and calling Bink Media Player Blueprint functions in a web build is expected to crash. Guard Bink calls with a **Get Platform Name** check.
- **Networking:** no raw sockets; multiplayer uses a WebSocket relay (`ws_relay.py`).

## Wasm project settings

Find them under **Project Settings > Platforms > Wasm (Web)**; they save to `Config/DefaultEngine.ini` under `[/Script/WasmTargetPlatform.WasmTargetSettings]`:

| Setting | Rendering impact |
| --- | --- |
| **Start Mode** | **Auto** starts when ready; **Click** waits for a click and lets sound start |
| **Mobile Devices** | What phones/tablets see: **Warn** (default), **Block**, or **Allow** |
| **Required Texture Features** | Cook texture formats; default **BC** (desktop only) |
| **Target Mobile Deferred Tier** | On by default; turn off to cook only forward |
| **Page Args** | Engine arguments every load gets; keep defaults that respect the browser thread limit |
| **Inject Isolation Headers** | Only for hosts that cannot send headers (for example GitHub Pages) |
| **Brotli Quality Release** | Compression effort for `.br` files; 11 is smallest and slowest |

Also set **Maps & Modes > Game Default Map**: Shipping builds ignore a map in the URL and always start there.

## Build and package

:::steps
1. Install Emscripten 6.0.10 (`emsdk install 6.0.10`, `emsdk activate 6.0.10 --permanent`), sign out of Windows and back in to reload environment variables, then restart the editor. Verify under **Platforms > SDK Management > Wasm** or with `RunUAT.bat Turnkey -command=VerifySdk -platform=Wasm`; expect `Current_Sdk=6.0.10`.
2. Open a C++ project (Third Person C++ template is the documented example), configure Wasm settings and Game Default Map.
3. Choose **Platforms > Package Project > Wasm**, set **Build Configuration > Shipping**, then **Package Project** and an output folder. For build-and-run, choose **Platforms > SDK Management > Wasm > Local Browser**.
4. Command line: `Engine\Build\BatchFiles\RunUAT.bat BuildCookRun -project=<Path>\<Project>.uproject -platform=Wasm -clientconfig=Shipping -build -cook -stage -pak -iostore -package -archive -archivedirectory=<OutputFolder> -unattended`.
5. Run locally with `Play_<Project>.bat` (port 8950) or `serve.py --root <OutputFolder>\Wasm --port 8800`. Opening `index.html` directly does not work; the page needs cross-origin isolation headers.
:::

**Outputs:** `<OutputFolder>\Wasm` is the website (index.html, scripts, `.wasm`, data, `.br` copies); `Wasm-Debug` must never be uploaded. The first Shipping package takes about **15 minutes**; Third Person's 140 MB `.wasm` downloads as 26 MB with Brotli.

## Hosting and runtime options

- **Headers:** HTTPS; `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` on index.html and `sw.js`; `Cross-Origin-Resource-Policy: same-origin` on every file. Without them the page stops with "not cross-origin isolated". Serve `.wasm` as `application/wasm` and data files as `application/octet-stream`; answer byte ranges with 206, never compress on the fly, and send `Cache-Control: no-cache`. Ready-made host configs live in `Engine/Platforms/Wasm/Build/Tools/deploy/templates`.
- **itch.io:** limits are 500 MB extracted, 200 MB per file, 1,000 files, 240-character paths, case-sensitive names. Enable **SharedArrayBuffer support** (re-check after saving) and upload the Wasm folder zipped with index.html at the top.
- **URL options:** `?debug=1` shows frame rate, startup timings, and cache use; `?compat=1` shows a compatibility report; `?tier=forward`/`?tier=deferred` forces a renderer; `?sw=0` skips the download cache; `?args=` passes URL-encoded engine arguments.
- **Shipping restrictions:** Shipping passes only a `/Game/` map, `-culture=`, `-WebQualityPreset=`, and `-WebScreenPercentage=`; the map is ignored unless `UE_ALLOW_MAP_OVERRIDE_IN_SHIPPING=1` is defined in the target. Development accepts any argument.
- **Diagnostics:** press F12 and filter the Console for `UE_RUN` (`UE_RUN READY` / `UE_RUN ERROR`).

## Known issues from the 5.9 Preview period

- **AMD browser GPU crashes** on the experimental desktop tier (UE-411441); use the default tiers.
- **Mobile Forward metallic/glossy surfaces** near a Reflection Capture can render black (UE-411439); enable **Project Settings > Rendering > Mobile > Clustered reflections (When using ForwardShading)**, restart, and cook. Mobile Deferred is unaffected.
- **Save games/settings lost on reload** in Launcher-built C++ web games (UE-412003); append `-project=../../..//.uproject` to Page Args and repackage.
- **Crash above 2 GB Wasm memory** (UE-411671); reduce content. **Forced multithreading** can crash/freeze mobile browsers (UE-411514, UE-412029).

:::missing Can't find information
The 5.9 docs do not list exact WebGPU feature-level minimums beyond browser minimums (Chromium 133, iOS 27), supported GPU vendor matrices, or per-feature mobile-renderer availability for web tiers; test with `?compat=1` on target hardware.
:::

## Where to go next

- [Packaging for WebAssembly](doc:build/web-export) — full packaging, hosting, and deployment walkthrough.
- [Packaging, Cooking & Shipping](doc:build/packaging) — Shipping builds, cook settings, and content reduction.
- [How Unreal Engine 5.9 Renders a Frame](doc:rendering/overview) — the mobile renderer in the context of the full frame pipeline.
- [Gaussian Splats in 5.9](doc:rendering/gaussian-splats) — ES3.1+ splat rendering, including mobile.
