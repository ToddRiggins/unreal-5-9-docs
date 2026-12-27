# What's New in Unreal Engine 5.9

> Every headline feature in Unreal Engine 5.9 — Unreal Assistant and MCP, Python automation, Unreal Canvas, WebGPU web export, Gaussian Splats, UAF, GaiA, MetaHuman, and the updated EULA.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/whats-new-5-9/
Section: 5.9 Release
Updated: 2026-12-24

**Unreal Engine 5.9** was released on **December 10, 2026** for the Epic Games Launcher, GitHub, and Linux. Epic describes it as a release that brings more of the workflow **into the editor**: AI agents work inside Unreal through Unreal Assistant and Unreal MCP, Python can automate much more of the editor, Unreal Canvas generates assets in a card-based workspace, and projects can be built and shipped for the web with WebAssembly and WebGPU.

This page is the guided tour of the release. For the exhaustive list of fixes, new features, and upgrade notes, read the [5.9 Release Notes Digest](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/release-notes/); for upgrading an existing project, use [Migrating 5.8 → 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/migration-5-8-to-5-9/).

:::five-nine 5.9 at a glance
The release is broad rather than a single headline: **AI agent workflows**, **browser export**, **asset generation**, **animation runtime work**, **Gaussian Splats**, **quad-preserving skeletal meshes**, **Lore version control**, and a large set of rendering, audio, UI, and virtual production improvements.
:::

## 1. AI agents move into the editor

### Unreal Assistant

Unreal Assistant — previously called the Epic Developer Assistant — connects your preferred coding agent to Unreal Editor. In 5.9 it supports external agents through the **Agent Client Protocol**, letting developers bring tools such as Claude Code, Codex, Cursor, or OpenCode into the editor rather than switching to a separate terminal.

Key behaviors from the 5.9 release notes:

- The external-agent mode is **off by default** and is selected in **Editor Preferences**.
- Agents are supported once they pass Epic’s integration suite. Because the suite tests protocol behavior, capabilities still vary by harness — for example, **image replay is not supported everywhere**.
- The agent receives access to editor tools and scene context, and deep links take you to the Material or Blueprint nodes it edited.
- A UI toolset lets Unreal Assistant and `unreal-mcp` build widget trees, view-model bindings, and widget animations from a description or design document; explain how an existing widget works; and drive UI input in a running game to trace focus and input routing.

![External AI agents connected to Unreal Editor in 5.9](media/release-04.png "External agents in Unreal Assistant, connected to the editor through Unreal MCP. Official Epic documentation image.")

### Unreal MCP

**Unreal MCP** is the Model Context Protocol surface that exposes editor capabilities to agents. In 5.9 it launches automatically with the editor, improves connection reliability, keeps agent sessions connected across restarts, and adds toolsets across the engine.

| Area | What changed in 5.9 |
| --- | --- |
| **Rendering, level building, profiling, debugging, gameplay testing** | Expanded toolsets let agents render scenes, profile performance, debug and test gameplay, inspect UI, audio, and build levels |
| **Production toolsets (Experimental)** | Source control, World Partition and Data Layers, Game Features, Input, Navigation, MetaSounds, Texture graphs, Media, and editor data storage |
| **Performance toolset (`PerfToolSet`)** | Exposes CPU cycle statistics and the GPU profiler to MCP and maps telemetry back to the project’s assets |
| **Unreal Insights MCP** | A separate MCP server for Unreal Insights that lets AI clients start/stop traces on a live session, list recent traces, keep loaded traces across reconnects, and analyze captures |
| **Fab Agent API and MCP** | Search the Fab catalog, read asset details, manage your library, and download free or previously purchased assets with license acceptance in the flow |
| **Protocol reliability** | `tools/call` progress can stream over `text/event-stream` (SSE) when a client sends a progress token and accepts SSE; other calls still return JSON |

:::warning Review agent actions
An agent connected through MCP can change project data. Treat it like a new team member with repository access: review diffs, keep source control enabled, use a dedicated branch, and do not connect agents you do not trust. Epic’s notes list exact tool reach per toolset; this manual covers the workflow in [Unreal Assistant & Unreal MCP](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/unreal-assistant-mcp/).
:::

## 2. Expanded Python scripting

Python was already the editor’s automation language, but 5.9 significantly widens the API surface. Epic describes expanded Python APIs covering **audio, MetaSounds, modeling, physics, Niagara, materials, PCG, networking, UI, Sequencer, and animation**, with the same functions available to AI agents connected through Unreal MCP.

- Longer-running operations can be awaited so the editor remains responsive while Python waits.
- The release notes describe automation work that previously required manual editor UI steps: for example, MetaHuman Animator stages — importing footage, processing video/depth/audio performances, exporting animation — can be driven by Python scripts or AI agents.
- Automation should account for undo/transaction boundaries and should be tested on a project copy before running across a production project.

See [Editor Automation with Python](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/python-scripting/) for setup, common APIs, and examples.

## 3. Unreal Canvas

**Unreal Canvas** (Experimental) is a card-based generative workspace where artists create **images, videos, and 3D meshes** with help from AI agents. It is available directly inside Unreal Editor or as the standalone **Unreal Canvas App**.

- Generate from **text prompts, reference images, or your own scenes**; preserve your composition and camera perspective while iterating, then bring results directly into the project.
- Generation graphs connect prompts and outputs so you can trace how an asset was produced.
- Unreal Canvas uses **your own model provider keys and CLI agents**. Epic does not supply or subsidize models, and generation does not route through Epic services — cost and provider choice rest with the developer.

:::missing Can't find information
The set of supported model providers, per-generation pricing, and copyright/indemnification terms for generated assets are not fixed by the 5.9 release notes; they depend on the provider and your agreement with it. Check provider terms before using generated content in a commercial project.
:::

See [Unreal Canvas](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/unreal-canvas/) for the workflow and open questions.

## 4. Web export with WebAssembly and WebGPU

The experimental **Web platform (`Wasm`)** is the release’s platform headline. Projects ship to the browser from the same editor and content pipeline using **WebAssembly + WebGPU**.

| Capability | 5.9 state |
| --- | --- |
| Target | `Wasm` target alongside other platforms in the editor |
| Hosting | Page template for hosting builds plus deployment tools |
| Rendering tiers | **Desktop** tier using UE’s mobile deferred renderer; **Mobile** tier using mobile forward |
| Input | Mouse and keyboard, controller, and touch |
| Build hosts | Windows, macOS, and Linux |
| Project type | **Code-based (C++) projects only** at this time; requires a **source build** in 5.9 |
| Browser | Chrome gives the best experience per Epic |
| Known issue | Web builds on **iOS 26.0.1** draw no UI (3D and input work) due to a missing WebGPU vertex format; fixed in 5.9.1. Workaround: update iOS or set `ue-min-apple-version` meta to 26.3 |

“Full desktop deferred” rendering is under investigation. Expect longer cook times and performance that is still maturing — this is an experimental target.

![Lyra running in a web browser with WebGPU on Unreal Engine 5.9](media/release-03.png "Lyra running on the 5.9 web platform. Official Epic documentation image.")

Read [Packaging for WebAssembly](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/web-export/) and [Web Export & the WebGPU Renderer](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/web-rendering/).

## 5. Rendering: Gaussian Splats, Nanite, and foliage

- **Gaussian Splats (Experimental)** add an efficient way to display photorealistic captured 3D content. Import Gaussian Splats authored in other applications as **PLY or SPZ** data and place them into the world. Cluster-based culling and dynamic level of detail keep large captures manageable, and **Niagara integration** supports creative manipulation. See [Gaussian Splats in 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/gaussian-splats/).
- **Nanite** received ongoing fixes and improvements in the 5.9 notes, including continued maturation of Nanite Foliage and experimental **Dynamic Wind** (GPU bone simulation for skinned foliage using Shader Model 6, with shared ambient simulation and local forces). See [Nanite](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/nanite/).
- **Lumen, ray tracing, path tracing, TSR, and post processing** receive a long list of fixes and tuning in the release notes; see the [Release Notes Digest](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/release-notes/) for the itemized list.
- **Substrate materials**, virtual textures, and lighting workflows continue to receive fixes; see [Materials & Substrate](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/materials/).

## 6. Animation, MetaHuman, and GaiA

### Unreal Animation Framework (Experimental)

UAF is a **new node-based animation runtime** giving developers an early look at the next generation of character animation in Unreal Engine. In 5.9:

- **Motion Matching, Choosers, State Tree, Montages, and Layer Stacks** were rebuilt on the new runtime.
- **RigLogic** support brings MetaHuman facial animation onto the framework.
- A new **Animation Tree Editor**, deeper **Rewind Debugger** integration, a **Variable Watch** window, and a new **StateTree graph view** support authoring and debugging.

### GaiA — AI animation generation in Sequencer (Experimental)

The **GaiA** plugin brings AI-assisted animation into Sequencer. **NVIDIA Kimodo** is the first available pose generator. You can guide generation with:

- a **text prompt** describing the motion or style,
- a **spline** for the character to follow, or
- **target key poses** at specific frames.

You then refine the result by hand in Sequencer, and you can write custom generators that plug into the system. See [Sequencer & Cinematics](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/sequencer/) and [Control Rig, MetaHuman & GaiA](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/control-rig-metahuman/).

### Skeletal mesh quads

The Skeletal Mesh Modeling Tools now support **quad meshes**:

- Import meshes with quad topology using the new **Retain Polygons** option.
- Most mesh-element selection tools now use a **GPU-based selection backend** supporting edge-loop selection, live marquee preview, and crisp vertex/edge rendering.
- Quads can be selected and painted in the Skeletal Mesh Editor and **exported back to FBX**.

### MetaHuman

- **MetaHuman Animator** can now be automated end-to-end with an AI agent or Python script — importing footage, processing performances from video, depth, or audio, and exporting animation.
- **Markerless Motion Capture** (the free MetaHuman Animator plugin on Fab) improves single-camera full-body capture:
  - **Tilt correction** fixes estimated camera pitch/roll so performers do not appear to lean on low-texture backgrounds.
  - A **SMPL-FN** performer skeleton replaces SMPL-X, with better-aligned finger joints and cleaner retargeting; the default retargeter is `RTG_SMPLFN_MH`.
  - `MHA_UEFN_preview` previews motion on the Fortnite skeleton without a custom retarget.
  - Markerless Motion Capture remains in **Beta**, supports one performer and a static camera, and is **Windows only**.

:::missing Can't find information
The 5.9 `ControlRigPhysics` C++ API and RigVM units are now documented in [Control Rig, Modular Rigs & MetaHuman](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/control-rig-metahuman/), but Epic has not yet published a dedicated narrative walkthrough for authoring physics modules in Modular Control Rigs. See [Sources & Coverage Gaps](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/sources-and-gaps/).
:::

## 7. Framework: Mass, StateTree, DebugDraw, Common UI, and UMG

| System | What is new in 5.9 |
| --- | --- |
| **Mass Animation and Movement (Experimental)** | Mass representation supports layered animation on instanced skinned meshes; large agent groups can blend and layer animation instead of playing a single clip. Blend spaces and manual layers are supported, and movement adds optional minimum speed clamps (off by default) |
| **Mass Characters (Experimental)** | Replicated character support for Mass entities. Replication is significance-driven: the few most significant characters per client replicate as full Pawns, and the rest replicate as lightweight Mass entities drawn with instanced skeletal meshes. Includes a Game Feature setup action, animation handling, LOD/significance handling, and debug tools |
| **StateTree** | Reports completion status of each state and task at runtime; forced transitions jump directly to a state without evaluating entry conditions; completion API reports whether a task counts toward state completion; global evaluators and tasks keep data across root-to-root transitions |
| **DebugDraw (Experimental)** | Draws debug shapes and text after tonemapping through a lock-free pipeline, keeping massive debug visualizations legible and inexpensive. Used by the Rewind Debugger’s visual recorder track |
| **Common UI & Input Routing (Beta)** | Activatable widgets change active Enhanced Input modes as they appear and disappear; editor keybind pass-through, menu-mode input, input type lock console commands, focus diagnostics for Blueprints, and an optional gamepad input thread (off by default) |
| **UMG ViewModel & In-World Widgets (Experimental)** | View models declared on a parent widget are inherited by child Widget Blueprints; unrelated widgets can share a view-model context; `BindWidget`/`BindWidgetOptional` can be toggled on Blueprint widget variables; in-world widgets output depth and velocity and use separate world, render, and layout sizes to composite with the scene |

![Common UI activatable widgets and input routing](media/release-00.png "Common UI and input routing improvements in 5.9. Official Epic documentation image.")

Read [StateTree, Mass & Mass Characters](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/state-tree-mass/), [UMG, Slate & Common UI](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-slate/), and [UMG ViewModel & In-World Widgets](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/viewmodel-commonui/).

## 8. Editor and developer iteration

- **Doodle — viewport annotation (Experimental).** Sketch over the viewport with a mouse or stylus to share notes with collaborators and AI agents. Drawings are saved as **world bookmarks**; the tool includes pen size, shape, color, eraser, and shape brushes. Enable the Doodle plugin.
- **Lore version control plugin (Experimental).** Epic’s open-source version control system, previously only in UEFN, comes to Unreal Engine. Connect to a local or self-hosted Lore server, track and submit changes in-editor, and script workflows through Python and Unreal MCP. See [Lore Version Control](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/lore-version-control/).
- **Memory Snapshot Actor Attribution.** Memory snapshots in Unreal Insights now report every actor that directly or indirectly references a package, revealing shared ownership. A new resolver is faster on large maps, enabled by default, and can be toggled back with a console variable. Memory Insights query rules gain a public API.
- **Production toolsets for Unreal MCP.** Source control, World Setup (World Partition/Data Layers), Game Features, Input, Navigation, MetaSounds, Texture graphs, Media, and editor data storage become available to agents.
- **Fab Agent API and MCP.** Agents can search Fab, inspect asset details, search your library, and download free or purchased assets into the project with license acceptance handled in the flow.

## 9. Production rendering and virtual production

- **nDisplay (Beta):** render nDisplay ICVFX content in **Movie Render Graph** for prerendering Inner Frustum, Light Cards, and other layers in an LED volume; **Seamless Bloom** removes viewport-boundary seams.
- **Movie Render Graph:** Unreal Assistant and MCP support for faster graph setup and starting render jobs, per-render memory statistics, **multilayer Photoshop PSD output in-editor**, **180° panoramic renders** alongside 360°, and **Quick Render** with a built-in Basic configuration.
- **Composure (Beta):** improved Python and MCP integration, new passes (Resample, Sharpen, Chromatic Aberration, Segmentation, Render Target Extraction), direct pass editing, a Transform 2D viewport gizmo, live editing in PIE, depth-texture preprocessing, and 4:4:4 SDI support for AJA and Blackmagic devices.

Read [Virtual Production & Movie Render Graph](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/world/virtual-production/).

## 10. Platform, XR, and SDKs

- **OpenXR Extensions Support (Beta):** build mixed-reality experiences with persistent spatial anchors so content stays anchored to real-world locations.
- **OpenXR Render Model plugin (Experimental):** renders 3D controller models at runtime.
- **Platform SDK upgrades:** 5.9 updates recommended SDK and IDE versions across Windows, Linux, macOS, iOS/iPadOS/tvOS/visionOS, Android, EOS, Steam, Nintendo Switch and Switch 2, PlayStation, ARCore, ARKit, OpenXR, and Web (Wasm). Check the release notes for exact versions before building for a platform.

## 11. EULA, source distribution, and the road to UE6

The 5.9 release ships with an updated **End User License Agreement dated December 10, 2026**. Epic’s forum announcement states that the new GitHub repository (`UnrealEngine/UnrealEngine`) hosts versions starting with UE 5.9 under the updated EULA and enables distribution of Unreal Engine source code to anyone, including modified versions; the old repository remains available under previous terms. Read the official EULA for the exact rules — this summary is orientation, not legal advice.

Epic has also stated that **UE6 projects will not include Blueprints or the Actor Gameplay Framework** and will build gameplay in **Verse** on the **Scene Graph** framework. 5.9 remains part of the UE5 line; this manual documents 5.9, not UE6 or Verse. If you are starting a multi-year project, track Epic’s official roadmap and UE6 communications closely.

## 12. Known issues at launch

Epic called out two known issues in the [5.9 release announcement](https://forums.unrealengine.com/t/unreal-engine-5-9-released/2880274):

| Issue | Impact | Workaround / status |
| --- | --- | --- |
| **UE-419831** — Web builds on iPhone with **iOS 26.0.1** draw no UI | 3D scene renders and input works, but menus, text boxes, and virtual joysticks do not draw; missing WebGPU vertex format in that WebKit version | Update iOS, or set the `ue-min-apple-version` meta in `index.html` to **26.3** so older devices receive the compatibility card. Fixed in **5.9.1** |
| **Launcher installs before 0.132.0** of 5.8/5.9 include only Core Components | Missing Engine Source, templates, and feature packs | In the launcher: three-dot menu next to Launch → **Manage modules and plugins** → enable **Engine Source** and **Templates & Feature Packs** |

Community forum threads also reported issues such as Niagara FX System Toggle Track behavior in Sequencer, foliage shadow problems, and forward-renderer flicker under certain visibility changes. Those are community reports, not confirmed entries in Epic’s known-issues list; search Epic’s bug-reporting category and the release notes before assuming a cause.

## Where to go next

- [5.9 Release Notes Digest](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/release-notes/) — every category of changes, condensed.
- [Migrating 5.8 → 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/migration-5-8-to-5-9/) — a safe upgrade checklist.
- [Unreal Assistant & Unreal MCP](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/unreal-assistant-mcp/) — put the new agent workflow to work.
- [Packaging for WebAssembly](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/web-export/) — build your first browser target.
- [Sources, Methodology & Coverage Gaps](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/sources-and-gaps/) — what we could not verify.
