---
title: "Packaging for WebAssembly"
description: "Ship an Unreal Engine 5.9 C++ project to the browser with the experimental WebAssembly and WebGPU target: install Emscripten, package, serve locally, and host it."
section: build
order: 2
level: Advanced
tags: [web, wasm, webassembly, webgpu, emscripten, hosting]
updated: "2026-12-17"
badge: "5.9 · Experimental"
official:
  - title: "Packaging your project for WebAssembly"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/packaging-your-project-for-webassembly?application_version=5.9"
---

Unreal Engine 5.9 brings the web back as a target platform: projects compile to **WebAssembly** and render through **WebGPU** using Unreal's mobile renderer. It is **Experimental**. The same editor content ships to the browser with a page template, deployment tools, two rendering tiers for desktop and mobile GPUs, and mouse, keyboard, controller, and touch input.

Key constraints: the workflow is documented for a Windows host, Chrome is the reference browser, Emscripten must be exactly **6.0.10**, and a Blueprint-only project must add one C++ class first. The official 5.9 page accepts a Launcher install from Preview 1 onward or a source build; prefer a source build—preview-era Launcher builds on Mac and Linux lacked Wasm support files, and the Launcher engine cannot build Test.

![Lyra running in a web browser on the Unreal Engine 5.9 web platform](media/release-03.png "Lyra running on the experimental web platform in 5.9.")

:::experimental What "experimental" means here
Only code-based projects are supported. Nanite, Virtual Shadow Maps, and hardware ray tracing are not supported. Full desktop-deferred rendering is under investigation; 5.9 ships two tiers—mobile deferred for desktop-class GPUs and mobile forward for phones. Expect long first builds and occasional rough edges.
:::

## What you need

- **Unreal Engine 5.9** with Wasm platform support; Windows is the documented host (Windows, Mac, and Linux editors can build for web).
- **A C++ project**—add one class via **Tools > New C++ Class** if yours is Blueprint-only.
- **Visual Studio** (C++ workload), **Git**, **Chrome or Edge** (Chrome is the reference). Minimum browsers: Chromium 133 and iOS 27. Builds are wasm64 with `MEMORY64=2`, capping the heap at 4 GB.
- **Emscripten SDK 6.0.10 exactly** and **Python 3.8+** (or an installed engine).

## 1. Install the Emscripten SDK

Install Emscripten once per machine to a short path:

```bash
git clone https://github.com/emscripten-core/emsdk C:\emsdk
cd C:\emsdk
emsdk install 6.0.10
emsdk activate 6.0.10 --permanent
```

Do not use `emsdk install latest`: newer versions (6.0.11, 7.0.0) are rejected. `--permanent` saves `EMSDK` and adds `C:\emsdk` and `C:\emsdk\upstream\emscripten` to your `PATH`. First-time `Failed to read environment variable EMSDK` messages are normal.

Processes inherit environment variables only from the program that starts them: sign out of Windows and back in (or click OK in **System Properties > Environment Variables** to refresh File Explorer), then reopen the Epic Games Launcher and Visual Studio.

Verify in **Platforms > SDK Management > Wasm** (both versions `6.0.10`), or from the engine folder:

```bash
Engine\Build\BatchFiles\RunUAT.bat Turnkey -command=VerifySdk -platform=Wasm
```

Expect `Status=Valid` with `Current_Sdk=6.0.10`. If an older emsdk is active for another project, `EMSDK` points at it and validation fails; set `WASM_EMSDK_ROOT` to the 6.0.10 folder (it takes precedence over `EMSDK`) or clear `EMSDK`.

## 2. Create the project

Use **File > New Project > Games > Third Person**, choose **C++**, and set the name and folder. Do not copy a template folder by hand—the copy misses shared content and renaming breaks Blueprint references. If you enable the editor-only **AllToolsets** plugin, keep it out of game targets with `"TargetAllowList": [ "Editor" ]` in its `.uproject` entry; enabling the editor's MCP server can add `AllToolsets` without that line, so check the file.

## 3. Set your project settings

Web settings live in **Project Settings > Platforms > Wasm** (`Config/DefaultEngine.ini`, section `[/Script/WasmTargetPlatform.WasmTargetSettings]`):

| Setting | What to know |
| --- | --- |
| **Page Title** | Browser tab title and loading-screen heading; empty uses the project name. |
| **Start Mode** | `Auto` starts when ready; `Click` waits for a click, which also lets sound start (browsers allow audio only after a click or key press). |
| **Mobile Devices** | What phones and tablets see: `Warn` (default), `Block`, or `Allow`. |
| **Required Texture Features** | Texture formats the cook needs. Default is BC—fine on desktop GPUs, not most phones. |
| **Target Mobile Deferred Tier** | On by default: desktop GPUs get mobile deferred, phones get mobile forward. Turn off to cook only forward (smaller cook). |
| **Page Args** | Engine arguments every load gets. Add yours, but keep the defaults—they avoid the browser thread limit. |
| **Inject Isolation Headers** | Data Cache section. Turn on only for hosts that cannot send headers. |
| **Brotli Quality Release** | Packaging section. Default 11 gives the smallest download and slowest packaging. |

Also set **Project Settings > Maps & Modes > Game Default Map**. Shipping builds ignore a map passed in page arguments and always start in this map.

## 4. Build and package

:::steps
1. Open **Platforms > Package Project** and, under **Package For**, choose **Wasm**. The menu closes.
2. Open it again and, under **Build Configuration**, choose **Shipping** (the default is **Use Project Setting (Development)**).
3. Open it a third time and click **Package Project**.
4. Choose an output folder and click **Select Folder**; watch progress via **Show Output Log**.
:::

These choices are saved per user. To build, cook, serve, and open the page in one step, choose **Local Browser** or a browser under **Platforms > SDK Management > Wasm**. From the command line:

```bash
Engine\Build\BatchFiles\RunUAT.bat BuildCookRun -project=<Path>\<Project>.uproject -platform=Wasm -clientconfig=Shipping -build -cook -stage -pak -iostore -package -archive -archivedirectory=<OutputFolder> -unattended
```

Use **Shipping** for anything you share: it is much smaller and uses less memory. Development builds contain source paths, so deploy tools refuse them; the Launcher engine cannot build Test. A first Shipping package of Third Person takes about 15 minutes.

Output:

- `<OutputFolder>\Wasm` — the website: `index.html`, page scripts, `.wasm` and data files, and `.br` compressed copies.
- `<OutputFolder>\Wasm-Debug` — never upload this; it holds files such as the symbol map for reading crash callstacks. The editor's Package Project leaves the symbol map at `<Project>\Binaries\Wasm\<Project>-Wasm-Shipping.js.symbols`, which the next build replaces, so copy it.
- `Play_<Project>.bat`, `play-<project>.sh`, and `serve.py`.

## 5. Run locally

Double-clicking `index.html` does not work: the game needs a server that sends two cross-origin isolation headers. `Play_<Project>.bat` serves `Wasm` on port 8950, opens your browser, and stops about 10 seconds after you close the game tab; it needs Python 3.8+ (or an engine's Python). For a manual server:

```bash
Engine\Binaries\ThirdParty\Python3\Win64\python.exe Engine\Platforms\Wasm\Build\Tools\web\serve.py --root <OutputFolder>\Wasm --port 8800
```

Open `http://127.0.0.1:8800/index.html`; `Ctrl+C` stops the server. To test from a phone or another PC, serve over HTTPS with `serve.py --bind 0.0.0.0 --tls-cert <cert.pem> --tls-key <key.pem>`; the device must trust the certificate. In Chrome, press **F12**, open **Console**, and filter for `UE_RUN`: the engine prints `UE_RUN READY` on success and `UE_RUN ERROR` on failure. A 404 for `__ue/log` is harmless.

| Page URL option | Effect |
| --- | --- |
| `?debug=1` | Overlay with frame rate, startup timings, cache use; toggle with `Ctrl+Alt+D`. |
| `?compat=1` | Compatibility report for the browser and GPU instead of starting the game. |
| `?tier=forward` / `?tier=deferred` | Force a renderer tier. |
| `?sw=0` | Skip the download cache. |
| `?args=...` | Engine arguments, URL-encoded (`%20`, `%26`, `%23`, `%3F`). A first argument without `-` is the map. |

Shipping ignores most arguments, including the starting map. It forwards only a map under `/Game/`, `-culture=`, `-WebQualityPreset=`, and `-WebScreenPercentage=`, and ignores map overrides. To allow `?args=` to choose the map in Shipping, define `UE_ALLOW_MAP_OVERRIDE_IN_SHIPPING=1` in the game target; test arguments in Development.

## 6. Host it

Upload the **contents of `Wasm` as-is**, never `Wasm-Debug`. The server must:

- Serve over **HTTPS**.
- Send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` on `index.html` and `sw.js`, plus `Cross-Origin-Resource-Policy: same-origin` on every file. Without them the page stops with "not cross-origin isolated". For hosts that cannot set headers, enable **Inject Isolation Headers**.
- Use `application/wasm` for `.wasm`, `text/javascript` for `.js`, `application/json` for `.json`, and `application/octet-stream` for `.pak`, `.ucas`, `.utoc`.
- Answer byte-range requests with `206` and raw bytes; never compress on the fly, since compressed ranges corrupt data reads.
- Send `Cache-Control: no-cache`; the page's download cache tracks files by hash.
- Optionally serve `<file>.br` with `Content-Encoding: br` for whole-file requests. The Third Person template's 140 MB `.wasm` downloads as 26 MB.
- Respect host **file-size limits**—the `.wasm` can exceed them (Cloudflare Pages allows 25 MiB per file).

Configs for nginx, Apache, IIS, Netlify, and Cloudflare-style hosts are in `Engine/Platforms/Wasm/Build/Tools/deploy/templates`. Tools in `Engine/Platforms/Wasm/Build/Tools/deploy` run with the engine's Python: `check_stage.py <OutputFolder>\Wasm` checks a stage; `webdoctor.py <URL>` checks a deployed game; `deploy.py --stage <OutputFolder>\Wasm --host <host> --prefix <name>` writes a plan for `static`, `pages`, `r2worker`, `s3cf`, `netlify`, or `zip` and reports oversized files without uploading. Upload each update to a new folder and switch to it—open tabs still read old files.

## Textures, audio, and platform limits

**Textures.** BC is the default and works on desktop GPUs. Most phones cannot use BC (only recent iPhones can), and a BC-only build stops at a compatibility card. To support phones, cook a second texture set with `-cookflavor=ASTC` into another folder, then package with `-WasmAddTextureSet=<that folder>\Wasm_ASTC`; the page picks the supported set at startup. The engine's `web-texture-sets` skill in `Engine/Platforms/Wasm/Skills` helps produce a dual-texture build.

**Audio and threading.** Sound starts only after the first click or key press; **Start Mode: Click** makes that click part of starting the game. iPhones run single-threaded—use Shipping there. On iOS 26, Development builds can run out of memory at startup; turn off **Audio Thread (single-threaded)** under **Threading and Sound > iOS**.

**Video and networking.** Bink video is not supported on the web target, and Epic's 5.9 preview notes warn that calling Bink Media Player Blueprint functions in a web build is expected to crash—skip Bink calls on Wasm behind a platform check. There are no raw network sockets; multiplayer works through a WebSocket relay (`ws_relay.py`) to a native server, and the browser cannot host.

For a code-only change, rebuild and run `Build/Tools/web/update_stage_binaries.py` to copy the new `.wasm` into an existing stage. Further documentation is in `Engine/Platforms/Wasm/Docs`.

:::warning Known issue: iOS 26.0.1 renders no UI
Web builds on iOS 26.0.1 render no UI. A fix is planned for 5.9.1. Until then, set the `ue-min-apple-version` meta tag to `26.3` in the page, or update the device past iOS 26.0.1.
:::

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| "not cross-origin isolated" | Missing COOP/COEP/CORP headers, `file://`, or SharedArrayBuffer disabled on itch.io | Serve via `Play_<Project>.bat` or `serve.py`; configure headers; enable SharedArrayBuffer. |
| SDK validation fails | `EMSDK` points at another version or variables are stale | Activate 6.0.10 with `--permanent`, set `WASM_EMSDK_ROOT`, sign out/in, re-run `Turnkey`. |
| Deploy tools refuse the build | Development build staged for sharing | Repackage with `-clientconfig=Shipping`. |
| No crash callstacks | Symbol map not kept | Copy `<Project>\Binaries\Wasm\<Project>-Wasm-Shipping.js.symbols` before the next build, or keep `Wasm-Debug`. |
| Doesn't start on a phone | BC-only textures, memory, or iOS version | Cook ASTC set, ship Shipping, keep single-threaded, check `?compat=1`. |
| Upload rejected or truncated | Host file-size limit | Check `.wasm` and `.pak` sizes; use bundled configs or another host. |
| Blank page on iOS 26.0.1 | Known 5.9 issue | Set `ue-min-apple-version` to `26.3` or update iOS. |
| Local server won't start | Python missing, or build on a UNC share | Install Python 3.8+, copy locally, run `Play_<Project>.bat`. |

## Limitations and next steps

The 5.9 web target is a promising first step, not a replacement for native builds: experimental, code-based only, lacking Nanite, Virtual Shadow Maps, hardware ray tracing, Bink video, and raw sockets, and running the mobile renderer under browser memory limits.

For renderer internals, see [Web Export & the WebGPU Renderer](doc:rendering/web-rendering); for packaging, [Packaging, Cooking & Shipping](doc:build/packaging); and for failures before the page loads, [Debugging & Common Errors](doc:build/debugging-troubleshooting).
