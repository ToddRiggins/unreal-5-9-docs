# Migrating to 5.9: Upgrade Checklist & Breaking Changes

> A practical 5.8-to-5.9 upgrade checklist: backups, toolchains, C++ and Blueprint fixes, rendering CVars, GAS deprecations, Python and web export caveats, validation, and rollback.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/migration-5-8-to-5-9/
Section: 5.9 Release
Updated: 2026-12-30

Upgrading from 5.8 to 5.9 is usually an afternoon of rebuilding and retesting, but 5.9 changes enough defaults and APIs that a blind open-and-rebuild is risky. Ray-traced shadows now point to MegaLights, legacy ray-tracing passes default to off, GAS deprecates `HasReceivedEffectWithPredictedKey`, Python moves to 3.13, and cache and media tooling changed. Evaluate experimental features such as Web export and Lore on a branch.

This plan covers protecting the 5.8 project, updating tools/modules, rebuilding code and Blueprints, migrating scripts/settings, and validating by area. Feature details live in the [Release Notes Digest](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/release-notes/) and [What's New in 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/whats-new-5-9/).

:::important
Keep a 5.8 install and branch until 5.9 passes validation. Assets resaved by 5.9 are not expected to open in 5.8, so roll back through version control, not an in-place downgrade.
:::

## Before You Begin

1. **Branch or copy the project.** Commit all work, tag a 5.8 release branch in Git or Perforce, and copy untracked content. Record the engine version, plugins, and SDKs used in 5.8.
2. **Install 5.9 in a separate engine slot** so you can still open the 5.8 branch for comparison.
3. **Check the launcher install.** Installs of 5.8 or 5.9 made with an Epic Games Launcher older than 0.132.0 may contain only Core Components. Open the three-dot menu next to Launch > **Manage modules and plugins** and enable **Engine Source** and **Templates & Feature Packs**.
4. **Review the EULA and source terms.** Unreal Engine 5.9 ships under the EULA updated December 10, 2026. The new GitHub repository `UnrealEngine/UnrealEngine` hosts 5.9+ under that EULA and permits distribution of engine source, including modified versions, subject to its terms; the old repository remains under prior terms. This is not legal advice—read the official terms or consult counsel before redistributing source or content.

| Toolchain | 5.9 requirement |
|---|---|
| Windows compiler | Visual Studio 2026 recommended; minimum Visual Studio 2022 v17.14. MSVC 14.38 minimum, 14.50 recommended. |
| Windows SDK | Default 10.0.26100.0; minimum 10.0.22621.0. .NET 10 for Visual Studio 2026. |
| Clang / LLVM | Minimum 18.1.8; preferred 20.1.8. `bNoStaticDestructors` requires LLVM 20.1+ and refuses older compilers. |
| macOS / Apple | Xcode 26.1.1 recommended; 26.0 minimum for non-App-Store builds. |
| Web (Wasm) | Emscripten SDK 6.0.10 exactly; set `WASM_EMSDK_ROOT` or activate it with emsdk. |

## Upgrade Checklist

:::steps
1. **Switch a project copy to 5.9.** Repoint the `.uproject` or copy it into a 5.9 workspace, let the editor upgrade project files, and note plugin warnings.

2. **Audit plugins.** Keep 5.8 projects off Experimental plugins by default; 5.9 adds Lore, DebugDraw, Mass Animation/Movement, Mass Characters, WidgetFinder, Doodle, GaiA, and Unreal Canvas. Mutable leaves Beta; `MutablePopulation` is removed, Int becomes Enum, and Group Projector is deprecated.

3. **Regenerate project files and rebuild C++.** Build the Editor target and fix deprecated APIs:
   - Replace `HasReceivedEffectWithPredictedKey(PredictionKey)` with `HasReceivedEffectOfClassWithPredictedKey(PredictionKey, UMyGameplayEffect::StaticClass())`, using the exact effect class.
   - Replace cache `WaitForQuiescence` with `SetShuttingDown` and `WaitForIdle`.
   - Replace `FLogRecord::GetUtf8Format`/`SetUtf8Format` with `GetFormat`/`SetFormat`; move off deprecated `TIsArray`, `TIsBoundedArray`, and `TIsUnboundedArray`.
   - Drop reliance on `r.LumenScene.GPUDrivenUpdate` and per-subsystem Lumen HWRT toggles; `r.Lumen.HardwareRayTracing` is the only switch.
   - `UE_INSIGHTS_BACKWARD_COMPATIBILITY_UE54` is disabled by default.
   For build failures, see [Build Rules, Modules & Debugging](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/build-debugging/).

4. **Recompile Blueprints.** Open Blueprint-heavy maps and run a full compile. The compiler now notes reparented overrides that still point at the original parent; fix them. Recheck Widget Blueprints using `BindWidget`/`BindWidgetOptional`, view models, and in-world widgets.

5. **Migrate Python scripts.** Embedded Python is now 3.13.17 and 3.11 plus its packages is retired. Audit scripts for removed or changed APIs, especially Mutable scripting (Int becomes Enum; deprecated parameter functions removed) and custom `sys.path` logic—`IPythonScriptPlugin` now supports extra paths with optional owners and package mount points. Re-run each script before trusting a pipeline. See [Editor Automation with Python](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/python-scripting/).

6. **Validate Enhanced Input and Common UI.** In 5.9's Common UI beta, activatable widgets switch active Enhanced Input modes as they appear and disappear. Re-test input contexts, menu mode, input-type locks, and split-screen focus. The optional gamepad input thread is off by default. See [Enhanced Input in 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/).

7. **Update GAS code and tests.** Replace the deprecated call:
   ```cpp
   bool bReceived = ActiveEffects->HasReceivedEffectOfClassWithPredictedKey(
       PredictionKey, UMyGameplayEffect::StaticClass());
   ```
   A received effect of a different class sharing the same prediction key no longer counts. Update prediction tests and ability code; see [Gameplay Ability System](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/ability-system/).

8. **Review rendering settings and CVars.**
   - **Ray-traced shadows:** move lights to MegaLights where possible. If legacy passes must remain, set `r.RayTracing.AmbientOcclusion.Supported=1`, `r.RayTracing.Translucency.Supported=1`, and `r.RayTracing.Skylight.Supported=1` as needed; they default to off and are slated for removal. `r.RayTracing.Shadows.Supported` controls legacy RT shadow shaders.
   - **MegaLights:** rename `r.MegaLights.MinSampleWeight` to `r.LightCulling.MinSampleWeight` and `r.MegaLights.LightAttenuationFalloff` to `r.LightCulling.LightAttenuationFalloff`.
   - **Lumen:** keep only `r.Lumen.HardwareRayTracing` for HWRT/SWRT selection.
   - **Tone curve:** set the default under Project Settings > Engine > Rendering > Default Settings. Existing content keeps Filmic; new volumes and cameras default to Project Default.
   - **Vertex snapping:** 5.9 snaps to posed skeletal-mesh vertices. Set `Editor.VertexSnapping.UseSkinnedPositions=0` to restore reference-pose snapping.
   - **Shadow quality:** Low/Medium now uses Stochastic PCSS for directional VSM; compare lighting screenshots against 5.8.

9. **Migrate media pipelines.** The Process EXR panel and `ImgMedia.ProcessEXR.ProgressTimeoutSeconds` are removed. Replace automated EXR jobs with **Transcode to EXR** in the media source context menu or the TMV Transcoder, which writes tiled EXR sequences with mips. Multi-folder image sequences no longer generate mip pyramids; use TMV, multi-mip EXR, or DDS. Audit HDR precision and 4:4:4 SDI settings if used.

10. **Update DDC and build infrastructure.** File-system DDC is deprecated and file-system cache redirection is removed. Point shared caches at Unreal Zen Storage Server or Unreal Cloud DDC. Place a `ReadPak` node before read/write caches in cache graphs; `DDC.MountPak`/`DDC.UnmountPak` are removed. Use `FManualPipe`/`FTickingPipe` where you replaced the game-thread queue. `UnrealAssetStringify` now sends JSON to stdout and diagnostics to stderr. Teams can evaluate `UBACloud` for cloud build helpers.

11. **Update MCP clients and agent tooling.** Clients that send a progress token with `tools/call` and accept `text/event-stream` now receive an SSE stream rather than one JSON body; update parsing. Clients that do not accept SSE are unaffected. Configure the new **Local stdio** transport under Editor Preferences > Agentic Workflows > MCP Toolset Servers.

12. **Check web export prerequisites.** Web export is experimental: it needs an engine built with Wasm support, Emscripten SDK 6.0.10, and a C++ project (a Blueprint-only project needs one C++ class). Browser minimums are iOS 27 and Chromium 133; builds are wasm64 with a 4 GB heap; Nanite, virtual shadow maps, and hardware ray tracing are unsupported. The packaged launcher needs Python 3, and most phones need an ASTC texture set. See [Web Export](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/web-export/) and [Packaging, Cooking & Shipping](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/).
:::

## Validation Matrix

Run this matrix on a packaged Development build before merging the 5.9 branch.

| Area | What to test | Pass criteria |
|---|---|---|
| C++ build | Editor, Game, Server, and Shipping targets | No errors; deprecation warnings triaged. |
| Blueprints | Full compile; reparented overrides; Widget Blueprints | No errors or new notes; bindings resolve. |
| Gameplay / GAS | Prediction-key abilities; stackable effects with overflow | Matching-class effects detected; overflow and denial correct. |
| Enhanced Input | Keyboard/mouse, gamepad, menu mode, focus, split-screen | Input modes switch with activatable widgets; no stuck contexts. |
| Rendering / RT | Lumen scene, VSM, RT shadows/AO/translucency/skylight, MegaLights | No missing passes or lighting regressions against 5.8 screenshots. |
| Media | Playback, transcode, EXR sequence, NDI/Media I/O | Transcodes finish; EXR mips match; no removed-setting warnings. |
| Python & editor | Pipeline scripts, Mutable compile, custom `sys.path` | Scripts run on Python 3.13 and match 5.8 outputs. |
| AI / MCP | Agent connection, toolset calls, SSE progress | Sessions reconnect; tools return project data; streams parse. |
| DDC / cook | Clean and incremental cook with shared DDC/Zen | No file-system DDC warnings; pak caches mount via `ReadPak`. |
| Web export | Cook, package, load in Chrome, test on phone | Boots, UI visible, textures load, and `?compat=1` passes. |

## Rollback Plan

If validation fails and isn't quickly fixable, return to 5.8 rather than mixing engine versions in one working tree.

- **Code and config:** revert the upgrade branch, restore `Config/` and `Source/`, and switch back to 5.8. Keep 5.9-only edits on a separate branch.
- **Assets:** restore `.uasset` and `.umap` files from the 5.8 branch. Never copy 5.9-resaved assets into 5.8.
- **Plugins:** disable experimental plugins (Lore, Doodle, WidgetFinder, GaiA, Unreal Canvas, DebugDraw, Mass Characters) to isolate crashes before a full revert.
- **Rendering:** try compatibility switches first—legacy ray-tracing `.Supported` CVars, `Editor.VertexSnapping.UseSkinnedPositions=0`, and explicit tone curves—before reverting.
- **Web deployment:** keep the previous hosted build live while testing the wasm64/ASTC package; redeploy after validation passes.

## Mover projects

If your project uses the experimental **Mover** plugin, update its movement callbacks to the 5.9 parameter structs. Overrides that use only 5.8 callback signatures can compile with deprecation warnings, but Mover 5.9 does not call them. Clients and servers must use the same engine version because Mover's network data format changed. See [Mover: Modular Character Movement](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/mover/) for the required C++ and Blueprint changes.

## Where to Go Next

- [Release Notes Digest](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/release-notes/) — feature summary, upgrade notes, and known issues.
- [What's New in Unreal Engine 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/whats-new-5-9/) — the headline features in narrative form.
- [C++ Build Rules, Modules & Debugging](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/build-debugging/) — UBT, modules, and compile/debug failures.
- [Packaging, Cooking & Shipping](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/) — cook and package after the upgrade.
