# Unreal Engine 5.9 Release Notes Digest

> A navigable digest of the Unreal Engine 5.9 release notes: AI and MCP, animation, audio, editor, framework, rendering, platforms, upgrade notes, and known issues.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/release-notes/
Section: 5.9 Release
Updated: 2026-12-17

Unreal Engine 5.9 (5.9.0, released December 10, 2026) is a workflow-heavy release. Epic's official notes center on moving production work into the editor: AI agents through Unreal Assistant and Unreal MCP, a broadened Python API, Unreal Canvas generation, and experimental WebAssembly/WebGPU export. Animation, rendering, media, and virtual production also receive substantial updates.

This digest condenses the release notes by discipline. Named features, CVars, and APIs come from those notes; deeper coverage in this manual is linked where it exists. For upgrade steps, see [Migrating to 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/migration-5-8-to-5-9/) and [What's New in 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/whats-new-5-9/). Experimental and Beta labels follow Epic's wording.

## Headline Features at a Glance

| Feature | Status | What shipped in 5.9 | Start here |
|---|---|---|---|
| Unreal Assistant external agents | Experimental | Connect Claude Code, Codex, Cursor, or OpenCode over the Agent Client Protocol; off by default. | [Unreal Assistant & MCP](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/unreal-assistant-mcp/) |
| Unreal MCP | Experimental | Auto-launches with the editor, persists sessions, adds production, performance, UI, Fab, and Insights toolsets. | [Unreal Assistant & MCP](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/unreal-assistant-mcp/) |
| Expanded Python | Experimental | Broader editor APIs across audio, MetaSounds, modeling, physics, Niagara, materials, PCG, networking, UI, Sequencer, and animation. | [Python Scripting](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/python-scripting/) |
| Unreal Canvas | Experimental | Card-based workspace for images, video, and 3D meshes using your own provider keys and CLI agents. | [Unreal Canvas](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/unreal-canvas/) |
| Web export (Wasm) | Experimental | WebAssembly/WebGPU target with desktop and mobile rendering tiers; no Nanite, VSM, or hardware ray tracing. | [Web Export](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/web-export/) |
| Lore plugin | Experimental | Epic's open-source Lore VCS connected to a local or self-hosted server, with Python and MCP integration. | [Lore Version Control](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/lore-version-control/) |

## AI/ML, MCP, Python & Editor Tools

In AI/ML, the experimental Semantic Search plugin now indexes PCG Graph assets from their node/edge structure instead of a thumbnail, and `FGraphAssetProcessorBase` provides a base class for processors describing graph assets from structural JSON.

Unreal MCP is the connective layer. It streams `tools/call` progress over `text/event-stream` when a client accepts SSE and sends a progress token, groups its settings under "MCP Server", fixes an editor-exit crash during server initialization, and adds a **Local stdio** transport for the MCP Client Toolset plugin: the editor launches an executable and exchanges newline-delimited JSON-RPC 2.0 over stdin/stdout, set under Editor Preferences > Agentic Workflows > MCP Toolset Servers.

| MCP / agent surface | Capabilities added in 5.9 |
|---|---|
| Production Toolsets | Source control, World Partition/Data Layers, Game Features, Input, Navigation, MetaSounds, texture graphs, Media, and editor data storage. |
| Performance Toolsets (`PerfToolset`) | Exposes CPU cycle stats and the GPU profiler to MCP and maps telemetry back to project assets. |
| Unreal Insights MCP | Starts/stops traces on a running client, lists recent traces, and keeps loaded traces across reconnects with less memory. |
| UI Toolsets | Builds and explains UMG, MVVM, and Common UI widgets, bindings, and animations; traces focus and input in a running game. |
| Fab Agent API and MCP | Searches the catalog, reads asset details, browses your library, and downloads/installs assets with license acceptance. |

Editor-side changes:

- **Doodle** (Experimental) is a viewport sketch mode for mouse or stylus; drawings save as world bookmarks.
- **External agents in Unreal Assistant** use the Agent Client Protocol, are off by default, and vary in capability by harness (image replay is not universal).
- **Unreal Canvas** generates images, videos, and meshes with your own provider keys and CLI agents; Epic does not supply models, and generation does not route through Epic services.
- **Python** moves to 3.13.17 and retires 3.11 and its packages. `IPythonScriptPlugin` accepts extra `sys.path` entries with optional owners and package mount points. Mutable scripting APIs also changed; check scripts before upgrading.
- **Editor UX**: Proxy Table gains grouping, comments, search, multi-select, and clipboard operations; UV visualization improves; vertex snapping targets posed vertices (`Editor.VertexSnapping.UseSkinnedPositions`).

![External agents in Unreal Assistant](media/release-04.png "External agents connect Claude Code, Codex, Cursor, and OpenCode to Unreal Editor.")

![Unreal Canvas](media/release-06.png "Unreal Canvas is a card-based generative workspace using your own provider keys and CLI agents.")

## Rendering

Rendering work spans architecture, lighting, Lumen, materials, MegaLights, Nanite, Niagara, post-processing, and ray tracing. The most consequential shift is moving ray-traced shadows to MegaLights and deprecating legacy ray-tracing passes.

| Area | Notable 5.9 changes |
|---|---|
| Lumen | `LumenMinimal` is replaced by inline traces (HWRT requires DXR 1.1). `r.Lumen.HardwareRayTracing` is the only HWRT toggle; per-subsystem CVars are removed. Adds translucency depth in reflection screen tracing, removes `r.LumenScene.GPUDrivenUpdate`, and unifies lighting data with `FForwardLightData`. |
| Lighting & shadows | Stochastic PCSS becomes the default directional VSM soft shadow at Low/Medium quality. Adds `r.Shadow.Virtual.ProjectionResolutionScale`, `r.Shadow.Virtual.AsyncProjection`, and CSM depth reuse via `r.Shadow.CSMShadowDepthReuse` (`.Interval`, `.FarInterval`, `.SeparateDynamic`, `.DynamicCascadeMask`, `.DynamicInterval`). Debug views: `ShowFlag.VisualizeFarShadowCasters 1`, `r.Shadow.VisualizeCSMOverlay 1`, `r.Shadow.VisualizeCSMDepthBuffers 1`. |
| MegaLights | Culling moves to shared `LightCulling`; `r.MegaLights.MinSampleWeight` and `r.MegaLights.LightAttenuationFalloff` become `r.LightCulling.*`. Global SDF tracing is removed; light sorting is about 10–15% faster; subsurface transmission is disabled at low/medium scalability. |
| Nanite | Multi-pass culling splits simple/complex work, adapts fanout, and compacts clusters. VRS compute-shading exports are 5–20% faster; tighter scissor rectangles help dynamic resolution; exceeding the visible Nanite Assembly parts limit now warns. |
| Materials & shaders | `CustomHLSL` adds a verbatim `Preamble` property; HLSL Code panel gains Find. Masked/PDO materials are excluded only from hardware VRS (not Nanite software VRS). |
| Post-processing | New **Tone Curve** under Project Settings > Engine > Rendering > Default Settings; volumes and cameras default to Project Default while existing content keeps Filmic. |
| Ray tracing | Legacy RT shadows are deprecated in favor of MegaLights; `r.RayTracing.Shadows.Supported` blocks compiling legacy shadow raygen shaders. Legacy RT AO, translucency, and skylight passes sit behind `.Supported` CVars that default to off and are slated for removal. `FPackedMaterialClosestHitPayload` drops from 64 to 32 bytes. |
| Gaussian Splats | Spherical-harmonic degree compiles as a permutation, cutting median GPU time about 11%. Adds Invert UE Tone Curve, strength, and Invert Default Expand Gamut; Point Scale Factor; Opacity Scale; Niagara integration. |
| Architecture, TSR & RHI | GPU Breakdown labels `GPUSkinCache` and `SubmitBufferUploads` segments of Unaccounted for CSV Profiler. Opt-in prefiltered fractional alpha; `r.TSR.AlphaChannel` cuts TSR history memory about 37%; `UChaosClothComponent` gets PSO precaching. |
| Niagara | Module and dynamic-input descriptions now explain modes and options for users and agents; geometry-collection and water data-interface safety fixes. |

See [Gaussian Splats](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/gaussian-splats/), [Lumen](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/lumen/), [Nanite](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/nanite/), and [Materials & Substrate](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/materials/).

## Character, Animation & MetaHuman

**Unreal Animation Framework (Experimental).** UAF is a node-based runtime previewing next-generation character animation. Motion Matching, Choosers, State Tree, Montages, and Layer Stacks are rebuilt on it; RigLogic supports MetaHuman facial animation. The release adds an Anim Tree editor, Variable Watch window, deeper Rewind Debugger integration, and a StateTree graph view.

**GaiA (Experimental).** GaiA adds AI animation generation to Sequencer. NVIDIA Kimodo is the first pose generator: make characters follow a spline, describe style in text, or supply key poses at specific frames, then refine by hand. Custom generators can be plugged in.

**Animation and Sequencer.** Motion Warping accepts socket names as warp-point offsets (`WarpPointAnimBoneName`), adds `VectorFromTargetToOwner2D`, caches targets at the notify, and supports negative offsets. Control Rig adds `a.AnimNode.ControlRig.LODThreshold` and AND/OR/NOT search; ML Deformer adds Python/agent support. Sequencer adds a UAF anim-node AnimMixer form (`Sequencer.AnimMixer.UseAnimOps`, off by default), Blueprint `RestorePreAnimatedState`/`GetCurrentSequencer`, `Sequencer.DisableSaveAutoThumbnail`, and broader Python/MCP toolsets.

**Skeletal Mesh Modeling Tools.** Quad-topology meshes import with **Retain Polygons**, select and paint as quads, and export back to FBX. Most element-selection tools move to a GPU backend with edge-loop selection, live marquee preview, and crisp vertices/edges. The Morph Target Sculpt Move brush honors Strength.

**Mutable leaves Beta.** Character Customization gains Python/MCP Customizable Object scripting, `MutableAgentSkills`, Anim Class and Bool/Conditional nodes, new skeletal operations (Clamp LODs, Remap UVs, Reshape, Morph, Transform With Bone), primitive clipping, material/texture nodes, per-slot overlay materials, and deterministic cooks. `MutablePopulation` is removed, Int parameter type becomes Enum, and Group Projector is deprecated.

**MetaHuman.** Every MetaHuman Animator stage—footage import, performance processing from video/depth/audio, and animation export—can run from an AI agent or Python script, including batch takes. Markerless Motion Capture (Beta; one performer, static camera, Windows only) adds **Enable Tilt Correction** on the Performance asset (default on for mono footage), outputs an **SMPL-FN** performer skeleton with default retargeter `RTG_SMPLFN_MH`, and previews on the Fortnite skeleton via `MHA_UEFN_preview`.

## Audio, UI & Virtual Production

**Audio.** Platforms without threading can still create one audio rendering thread (needed for Wasm). Sequencer's bulk audio attach actor gains component/socket pickers, deleting control bus sections directly is removed, and subtitle queue timers are fixed.

**UI and Input.**

- **Common UI and Input Routing (Beta):** activatable widgets switch active Enhanced Input modes; projects choose which editor keybinds pass through during play; adds menu-mode input, input-type locks via console commands, Blueprint focus diagnostics, and an optional dedicated gamepad input thread (off by default).
- **UMG View Models and In-World Widgets (Experimental):** child Widget Blueprints inherit parent view models, unrelated widgets can share a view-model context, `BindWidget`/`BindWidgetOptional` toggle on Blueprint variables, and in-world widgets output depth/velocity with separate world size, resolution, and layout size.
- **Slate WidgetFinder (Experimental):** mirrors the running widget tree to TEDS or SQLite storage with a query syntax, runtime panel, auto-generated term docs, observers, and `UWidgetFinderSubsystem` (MCP toolset `WidgetFinder.WidgetFinderSubsystem`); use `WidgetFinder.Open` and `WidgetFinder.Start`.

![Common UI and input routing](media/release-00.png "Common UI and Input Routing links activatable widgets to Enhanced Input modes.")

**Virtual Production.**

- **nDisplay (Beta):** seamless bloom across viewports; nDisplay ICVFX renders via Movie Render Graph Render Layers.
- **Movie Render Graph:** PSD single/multi-layer output via the new `MovieRenderGraphPSD` plugin (Windows only), 180° panoramas, queue inside the graph editor, an RHI Resource Snapshot in the Debug node, 40-variable graph evaluation dropping from 231 ms to 7–8 ms, and Quick Render "Basic" support.
- **Composure (Beta):** Resample, Sharpen, Chromatic Aberration, RF-DETR Segmentation, Render Target Extraction, and depth-mesh preprocessing passes; Transform 2D gizmo improvements; PIE editing (`Composite.Editor.ReflectPIEWorld`); Python/Blueprint helpers; 10-bit RGB 4:4:4 SDI over AJA and Blackmagic.

## Foundation, Framework, World Building & Media

| Area | Changes |
|---|---|
| Build & core | Minimum Visual Studio 2022 v17.14; VS 2026 recommended. Generated `UStruct` max size rises from 64 KB to 12 MB. New `TStringLiteral`, `FManualPipe`/`FTickingPipe`, `UE_FOR_EACH_IN_TUPLE`, and `UE_ADD_OPTIONAL_PARENS`. File-system DDC is deprecated; use Zen/Cloud DDC and a `ReadPak` node in cache graphs. `WaitForQuiescence` gives way to `SetShuttingDown`/`WaitForIdle`. `UBACloud` (Experimental) runs UBA helpers on AWS/GCP spot VMs. |
| Blueprints & gameplay | `Set Cast Far Shadow` is Blueprint-callable on primitive components; Details panel adds **Browse to Blueprint**; the compiler notes reparented overrides still pointing at the original parent. GAS deprecates `HasReceivedEffectWithPredictedKey` for `HasReceivedEffectOfClassWithPredictedKey`; stackable Gameplay Effect overflow is fixed. |
| Mass & StateTree | **Mass Animation and Movement (Experimental)** adds layered animation on instanced skinned meshes (blend spaces, manual layers) and optional minimum speed clamps. **Mass Characters (Experimental)** adds significance-driven replication—a few full Pawns, the rest lightweight Mass entities with instanced skeletal meshes—plus Game Feature setup, LOD/significance handling, debug tools, and scalability CVars. **StateTree** reports state/task completion, supports forced transitions that skip entry conditions, and preserves global data across root-to-root transitions. |
| Networking & AI | `net.SupportsListenServers`, `QueuedActorChannel` (queue reliable bunches instead of overflowing), dual-stack IPv6/IPv4 binding when `net.DisableIPv6=0`, and `CollectNetReferences`. Navigation gains `GetProjectSettingsNavigationSystemCDO()` and `GetSupportedAgentNames()`. `UE_VLOG_WORLDTEXT` adds world-anchored debug text; Visual Logger shapes render immediately via `IVisualLoggerImmediateRenderSink`; the **DebugDraw** plugin (Experimental) draws post-tonemap shapes through a lock-free pipeline. |
| Level design & art tools | `ULandscapeEditorSubsystem` exposes Python-callable edit-layer management (create, rename, delete, move, show/hide, lock, select, alpha; one undo per mutating call except `SetActiveEditLayer`). Geometry Script gains bulk BVH nearest-point/ray queries and inspection/health queries. PCG adds NavMesh Sampler, Editor Switch, Split attribute string, Trapezoidal Decomposition, Find Closest Point on Spline, Landscape Grass Types extraction, and an overhauled Execute Python Script node with dynamic pins; PCG Editor Mode spawns its actor in the current level. |
| Media & simulation | TMV transcodes decode in the background; Media Metadata Component exposes metadata to Blueprint; NDI gains metadata/tally/counts; HDR BC6H DDS sequences decode on GPU (~6x smaller than EXR). Process EXR panel and multi-folder mip pyramids are removed. Cloth data creation from cloth assets via utility Blueprint; triangle-mesh ghost collisions are fixed (`p.Chaos.MeshContactGenerator.GuaranteeEdgeContactClassification 0` disables). |
| Mobile | `r.VT.FeedbackCompaction` disables GPU compaction for virtual-texture feedback; ETC sRGB precision and mobile deferred/lighting/material fixes; eye-adaptation histogram memory drops from 32 KB to 256 bytes. |
| Platforms & online | **Web Platform (Experimental)** adds the Wasm target, page template, deploy tools, desktop ("mobile deferred") and mobile ("mobile forward") tiers, and mouse/keyboard/controller/touch input; it supports only code-based projects. Wasm uses wasm64 with `MEMORY64=2` (4 GB heap), Emscripten SDK 6.0.10, browser minimums iOS 27 and Chromium 133, no Nanite/VSM/HWRT, and Python 3 for packaging. **OpenXR Extensions (Beta)** adds persistent spatial anchors; OpenXR, Android, iOS, and Pixel Streaming fixes are included. |

![Lyra running on the web platform](media/release-03.png "Lyra on the WebAssembly/WebGPU web platform using the mobile deferred tier.")

See [Web Export](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/web-export/), [PCG](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/world/pcg/), [StateTree, Mass & Mass Characters](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/state-tree-mass/), and [Multiplayer & Networking](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/networking/).

## Upgrade Notes

| Area | Change and required action |
|---|---|
| AI/ML — MCP | Clients that send a progress token with `tools/call` and accept `text/event-stream` now receive an SSE stream instead of one JSON body. Update client parsing; clients that do not accept `text/event-stream` are unaffected. |
| Editor | Vertex snapping now snaps to skinned (posed) positions. Set `Editor.VertexSnapping.UseSkinnedPositions` to `0` to restore reference-pose snapping. |
| Foundation | File-system DDC is deprecated; migrate to Zen/Cloud DDC. Mount pak caches with a `ReadPak` node in the cache graph, before read/write caches. Use `FManualPipe`/`FTickingPipe` for manual task placement. `FLogRecord::GetUtf8Format`/`SetUtf8Format` become `GetFormat`/`SetFormat`; `TIsArray`, `TIsBoundedArray`, and `TIsUnboundedArray` are deprecated. |
| Framework — GAS | `FActiveGameplayEffectsContainer::HasReceivedEffectWithPredictedKey(FPredictionKey)` is deprecated. Use `HasReceivedEffectOfClassWithPredictedKey(FPredictionKey, TSubclassOf<UGameplayEffect> EffectToCheck)`, which also matches the effect class. |
| Media | The Process EXR panel and `ImgMedia.ProcessEXR.ProgressTimeoutSeconds` are removed. Use **Transcode to EXR** in the media source context menu or the TMV Transcoder for tiled EXR sequences with mips. |
| Rendering — ray tracing | Adopt MegaLights for ray-traced shadows. Projects relying on legacy passes that cannot move to Lumen should set `r.RayTracing.AmbientOcclusion.Supported`, `r.RayTracing.Translucency.Supported`, and/or `r.RayTracing.Skylight.Supported`; these passes will be removed in future releases. `r.RayTracing.Shadows.Supported` controls legacy RT shadow shader compilation. |

## Known Issues at Launch

Epic's launch announcement listed two known issues:

- **UE-419831 — iOS 26.0.1 web builds draw no UI.** Web games render and accept input, but menus, text boxes, and virtual joysticks are invisible on iOS 26.0.1 missing a WebKit WebGPU vertex format. iOS 26.3/26.5/27 work; Android is unaffected. Update iOS or set `ue-min-apple-version` to `26.3` in `index.html` for the compatibility card. Fix planned for 5.9.1.
- **Launcher installs made before 0.132.0 may be incomplete.** On the new Epic Games Launcher, 5.8/5.9 installed with launcher < 0.132.0 includes only Core Components; fresh installs get normal defaults. Existing installs: three-dot menu next to Launch > **Manage modules and plugins**; enable **Engine Source** and **Templates & Feature Packs**.

Forum users also reported: a Niagara FX System Toggle Track (including `AutoActivate`) failed in Sequencer, forward-renderer meshes flickered when visibility was toggled, and foliage shadows were broken. Treat these as community reports, not Epic-confirmed.

:::important
Before opening a production project in 5.9, read the upgrade table and keep a 5.8 branch available. The [Migration Checklist](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/migration-5-8-to-5-9/) turns these notes into an ordered validation plan.
:::

## Where to Go Next

- [What's New in Unreal Engine 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/whats-new-5-9/) — narrative release overview.
- [Migrating to 5.9: Upgrade Checklist & Breaking Changes](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/migration-5-8-to-5-9/) — ordered upgrade, validation matrix, and rollback advice.
- [Unreal Assistant & Unreal MCP](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/unreal-assistant-mcp/) and [Lore Version Control & Workflow](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/lore-version-control/) — agent and source-control setup.
