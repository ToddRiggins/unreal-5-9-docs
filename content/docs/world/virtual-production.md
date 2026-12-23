---
title: "Virtual Production & Movie Render Graph"
description: "UE 5.9 virtual production guide: LED volume in-camera VFX, nDisplay and Switchboard, Composure real-time compositing, virtual cameras, and Movie Render Graph."
section: world
order: 5
level: Intermediate
tags: [virtual-production, ndisplay, composure, movie-render-graph, in-camera-vfx, live-link, sequencer]
updated: "2026-12-23"
badge: "5.9"
official:
  - title: "In-Camera VFX Overview in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/in-camera-vfx-overview-in-unreal-engine?application_version=5.9"
  - title: "nDisplay Overview for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/ndisplay-overview-for-unreal-engine?application_version=5.9"
  - title: "Composure"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/composure?application_version=5.9"
  - title: "Movie Render Graph Nodes in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/movie-render-graph-nodes-in-unreal-engine?application_version=5.9"
  - title: "DisplayClusterMoviePipeline API Reference (5.9)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/DisplayClusterMoviePipeline?application_version=5.9"
---

Virtual production in Unreal Engine 5.9 spans **real-time stage work** — LED-volume in-camera VFX, nDisplay clusters, camera tracking, and live compositing — and **offline finishing** through the Movie Render Pipeline. In 5.9, Epic highlights nDisplay ICVFX prerendering in **Movie Render Graph (MRG)**, nDisplay seamless bloom, Composure (Beta) improvements, and MRG additions such as Photoshop PSD output, 180° panoramas, an integrated queue, and much faster graph evaluation.

## In-camera VFX and the LED volume

In-camera VFX places live-action actors in front of an LED volume showing the virtual world tracked to the physical camera, aiming for final pixels in camera or cleaner composites.

- The **inner frustum** — the LED area inside the camera FOV — renders from the tracked camera's viewpoint with off-axis projection and correct focal length, preserving parallax.
- The **outer frustum** — everything outside the camera FOV — stays fixed to the stage and acts as a dynamic light and reflection source for actors, props, and vehicles.

A typical stage adds **nDisplay render nodes** (sync-capable GPUs), **UE Record** (Take Recorder), an optional **UE Composite** machine, camera tracking, **Remote Control**, and Video Village around the **UE Primary** workstation, all synced by a **master clock/genlock**.

**Tracking and Live Link.** **Live Link** ingests live data and nDisplay distributes tracked camera data to cluster nodes; Epic supports vendors such as Vicon, Stype, Mo-Sys, and Ncam, often combining optical, feature, and inertial tracking. **Camera Calibration** produces a **Lens File** whose distortion pipeline applies lens distortion to a Cine Camera Actor or Composure CG layers.

**Stage collaboration.** **Multi-User Editing** shares transactions across machines; **Level Snapshots** reset the set between takes; **Timed Data Monitor** aligns live camera and tracking data with engine time. Use **OpenColorIO (OCIO)** for consistent color and disable the tonemapper for LED output (`ShowFlag.Tonemapper 0`).

:::note nDisplay screen-space caveat
Screen-space effects such as SSGI, SSAO, SSR, vignette, and eye adaptation can create visible seams across nDisplay viewports. 5.9's **Seamless Bloom** removes bloom seams by rendering bloom consistently across viewports.
:::

## nDisplay (Beta) and Switchboard

**nDisplay** renders a synchronized multi-display cluster. Every setup has one **primary node** and any number of **secondary nodes**, each running one or more project instances (`-game` or packaged) whose viewports map to physical displays, projectors, or LED panels. The **nDisplay Config Asset** (`.uasset`, `.ndisplay`, or legacy `.cfg`) defines **Components** (displays, cameras, light cards, transforms), **Cluster** (PCs, viewports, GPU IDs), and **Output Mapping** (viewports to windows and projection policies).

:::steps
1. Create an **nDisplay Config Asset** and configure it in the **nDisplay 3D Config Editor**.
2. Drag the asset into the level to create an **nDisplay Root Actor** and preview the cluster view (the actor is optional; Switchboard or command line can launch from an external config).
3. Launch on the physical cluster with **Switchboard**.
:::

nDisplay supports **failover** (`Drop S-node on fail`), **multi-GPU** rendering (`Multi GPU Mode = Enabled`, then set a viewport or ICVFX camera's `GPUIndex`), runtime camera control from a **DisplayClusterRoot** attached to the active camera, Blueprint cluster APIs (**Display Cluster Module API**), and C++ extension points for projection, post-process, and sync policies. Windows has full support; Linux is preliminary and lacks ray tracing.

**Switchboard** is a Python app controlling remote machines through **SwitchboardListener** (a C++ TCP/JSON companion on each device). It launches nDisplay clusters and Multi-User instances, controls Take Recorder via OSC, syncs/builds from Perforce, shows the **nDisplay Monitor** (connectivity, driver, sync, refresh rate, utilization, temperature), and runs console commands across the cluster. Users take **VP Roles**; with multiple roles set Multi-User **Validation Mode** to Soft.

:::five-nine 5.9 nDisplay and SDI
- **Render nDisplay ICVFX content in Movie Render Graph**: prerender nDisplay-based ICVFX shots (inner frustum, light cards) for LED volume playback, and use MRG Render Layers for external compositing.
- **Seamless Bloom** across viewports; fixed an nDisplay startup crash with cached OpenColorIO shaders plus OCIO config fixes.
- **AJA and Blackmagic 4:4:4 SDI**: 10-bit RGB 4:4:4 over SDI, GPU conversion, GPUDirect updates, and Blackmagic r210 support.
:::

## Composure (Beta) in 5.9

Composure is Unreal Engine's real-time compositing framework. The **new Composure plugin** (Experimental in 5.7, **Beta in 5.9**) replaces Legacy Composure, which remains in the Virtual Production menu but is unmaintained. A **Composite Actor** orchestrates **layers** (what to merge) and **passes** (image processors) and manages scene captures or custom render passes from the main camera's viewpoint. Layers include **Main Render**, **Plate**, **Scene Capture**, **Shadow Reflection Catcher**, and **Single Light Shadow**; depth meshes, composite meshes, and sky spheres project live-action plates into the scene.

| Pass | Purpose |
| --- | --- |
| **Color Keyer** (`UCompositePassColorKeyer`) | Chroma keying with key color or clean plate, despill, de-vignette, denoise; opt-in Chroma Projection via `Composite.ColorKeyer.UseChromaProjection` |
| **Centered Scale / Color Grade / OpenColorIO** | Reframe letterboxed footage and uncrop overscan; grading; OCIO transforms |
| **Transform 2D** | Move, rotate, scale, mirror, crop with a viewport gizmo and Sequencer auto-key |
| **Resample / Sharpen / Chromatic Aberration** | Resolution remapping, unsharp-mask or edge-aware sharpening, lens-style aberration |
| **Render Target Extraction / FXAA / SMAA / Distortion / Segmentation** | Extract a pass-stack point to a render target; non-temporal AA; lens distortion; ML segmentation (RF-DETR in 5.9) |

Python and Editor Utility Blueprints script Composure through the **Composite Editor Library** (`Composite | Editor`): create a Composite Actor, add/remove layers and passes, create mesh and sky sphere Actors, capture clean plates, and bind to an open Level Sequence.

:::five-nine Composure highlights in 5.9
- New passes: **Resample**, **Sharpen**, **Chromatic Aberration**, **Segmentation** (RF-DETR), **Render Target Extraction**; Depth Mesh preprocessing inherits the Composite camera, pass stack, material, and distortion.
- **Direct pass editing** in the layer tree; **Transform 2D gizmo** edits are single undo steps and support Sequencer auto-key.
- **Live editing in PIE** (`Composite.Editor.ReflectPIEWorld` disables it) and scripting helpers; better keying, blur, and holdout edges; `r.TSR.PrefilteredAlpha` during holdout plates.
:::

:::warning Beta feature
Epic labels Composure Beta in 5.9 and Legacy Composure unmaintained. Start new work with the new plugin, but validate pass and scripting behavior in your build before committing a pipeline.
:::

## Virtual cameras and Live Link

The **Virtual Camera** plugin pilots a Cine Camera through UMG widgets and a device via Live Link: a **Cine Camera Actor** with a **VCam Component** parented directly under the CameraComponent.

- **Modifiers** are the model: Blueprint assets whose logic changes Cine Camera properties (focus, shake, axis limits, look-at tracking); they evaluate top to bottom in the **Modifier Stack**.
- **Output Providers** are the view: **Viewport**, **Pixel Streaming**, **Unreal Remote**, **Media** (capture cards), and **Composure** (Render Targets / comp stacks). Enhanced Input maps device controls through an Input Profile; `UVCameraSubsystem` (including `InputVCamSubsystem`) lives while a VCam Component is enabled.

The VCam Component reads its **Live Link Subject** from a connected device, typically the **Unreal VCam app** on iOS (ARKit, iOS 15+) or Android (ARCore, Android 24+) over Pixel Streaming. **Update Frequency** for multi-user sends has an 11 ms minimum (below 30 ms is discouraged; use Live Link Rebroadcast for higher rates). Enable **Disable Component when Spawned by Sequencer** to avoid conflicts with sequence cameras.

:::missing Can't find information
Epic's 5.9 release notes do not list feature-level changes for the Virtual Camera (VCam) plugin, and the VCam documentation remains marked Experimental; verify behavior in your 5.9 build.
:::

## Movie Render Graph vs Movie Render Queue

The **Movie Render Pipeline** is the offline renderer for final images and movies:

- **Movie Render Graph (MRG)** — a node graph defining render logic with explicit render layers and pipeline hooks; successor to MRQ's config system.
- **Movie Render Queue (MRQ)** — the preset/queue workflow (plugin must be enabled); queues and executors are shared with MRG.
- **Quick Render** — one-click rendering from Sequencer, with access to legacy Movie Scene Capture and MRQ/MRG.

| MRQ concept | MRG node |
| --- | --- |
| Temporal Samples / Warm Up | **Sampling Method** and **Warm Up Settings** on the Globals chain (Temporal Samples apply per job) |
| Spatial Samples, AA method, render path, show flags, post-process materials, Write All Samples | **Deferred Renderer**, **Path Traced Renderer**, or **Panoramic Deferred Renderer** per render layer |
| High-resolution tiling | Renderer node: **Enable High Resolution Tiling**, Tile Count, Overlap Percentage, Allocate History Per Tile, Page to System Memory |
| Output resolution, frame range, timecode | **Global Output Settings** (Adaptive Resolution, Custom Timecode Start) |
| File naming, format, OCIO, compression | **Output File Type** per layer |
| Game overrides, camera settings, CVars, burn-in, UI | **Global Game Overrides**, **Camera Settings**, **Apply CVar Preset** / **Set CVar Value**, **Burn-In**, **UI Renderer** |
| Debug, Insights trace, RenderDoc capture; per-layer visibility/holdouts | **Debug Settings**; **Collection** and **Modifier** nodes |

MRG evaluates from the Output backward (right to left); nodes closest to the Output have highest precedence. A **Render Layer** node signals that a chain renders; **Branch** and **Select** choose paths conditionally. Node properties can be exposed as pins, promoted to variables, and overridden per job in the queue (5.9 adds **Restrict to Job**). **Subgraphs** keep shared logic in source-controlled assets; **Remove Render Setting** strips inherited nodes. **Outputs** include PNG, JPG, BMP, EXR, EXR Multilayer, WAV, Apple ProRes, Avid DNxHR, H.264, APV MP4/TMV, and new **PSD** output; only EXR supports **Set Metadata Attributes**.

### 5.9 Movie Render Pipeline changes

- **PSD output** (single and multi-layer) via the **Movie Render Graph PSD Support** plugin; Windows only initially.
- **Graph evaluation**: a ~40-variable graph improved from ~231 ms (457 ms with every variable wired) to **7–8 ms**.
- **APV and panorama**: Quality/QP on the APV TMV node, a new **APV MP4** node (default suffix `.apv.mp4`), and **180° panoramas** alongside 360°.
- **Queue in the graph editor**: queue management, rendering, and graph editing in one window, with an **Initializing** screen while loading and compiling shaders. Quick Render adds a **Basic** configuration, separate Custom Start/End Frames, and Author/Comment properties.
- **Debug node**: **RHI Resource Snapshot** of VRAM for a frame (or on OOM), a **memreport** on a frame, and end-of-shot/frame memory summaries logged and written to EXR metadata.
- **Authoring**: string CVars, a multi-CVar **Console Variable** node, **Collection** node paste of selected Actor names, **ADOF Write All Samples**, **nDisplay ICVFX in MRG** via Render Layers, and **Unreal Assistant/MCP** support for graph setup and starting jobs.

:::warning Conflicting documentation
Epic's older "Transitioning to Movie Render Graph from Movie Render Queue" page still lists nDisplay rendering, high-resolution rendering, the Apple ProRes plugin, and 32-bit post-process materials as unsupported in MRG. The 5.9 What's New and MRG node reference document ProRes outputs, renderer high-resolution tiling, and nDisplay ICVFX support. Treat the transition page as historical and verify in your 5.9 build.
:::

### nDisplay ICVFX nodes in Movie Render Graph

The **nDisplay** plugin's `DisplayClusterMoviePipeline` runtime module exposes two dedicated Movie Render Graph render pass nodes for prerendering LED-volume and ICVFX shots:

- **`UDisplayClusterMovieGraphDeferredRenderPassNode`** (inherits `UMovieGraphDeferredRenderPassNode`) — nDisplay deferred render pass for MRG.
- **`UDisplayClusterMovieGraphPathTracerRenderPassNode`** (inherits `UMovieGraphPathTracerRenderPassNode`) — nDisplay Path Tracer render pass for MRG.

Both nodes expose the same nDisplay override properties (each guarded by a `bOverride_*` toggle so graphs can override per Render Layer or job):

| Property (DisplayName) | Type / Values | Purpose |
| --- | --- | --- |
| `RootActorRef` (*Override nDisplay Actor*) / `RootActorClassRef` | `TSoftObjectPtr` / `TSoftClassPtr<ADisplayClusterRootActor>` | Selects the Display Cluster Root Actor (or class across multiple scenes) to render |
| `AllowedNodeNamesList` (*Render Selected Nodes Only*) & `AllowedViewportNamesList` (*Render Selected Viewports Only*) | `TArray<FString>` | Restricts rendering to named cluster nodes or viewports |
| `bApplyWarpBlend` (*Apply Warp Blend and Composite ICVFX*) | `bool` | Enables Warp Blend and ICVFX compositing in output (replaces the deprecated `EDisplayClusterMoviePipelineWarpBlendMode` enum) |
| `bIncludeICVFXCameras` (*Include ICVFX Cameras*) | `bool` | Renders ICVFX inner-frustum cameras |
| `bIncludeLightCardsAndChromakey` (*Include Light Cards and Chromakey*) | `bool` | Renders ICVFX light cards and chromakey elements |
| `bIncludeOCIO` (*Include OCIO*) | `bool` | Applies the OpenColorIO configuration from nDisplay |
| `OutputMethod` (*nDisplay Output Method*) | `EDisplayClusterMoviePipelineOutputMethod`: `PerViewportOutput`, `PerNodeOutputMapping`, `FullClusterOutputMapping`, `FrontProjection` (180° equirectangular), `FullProjection` (360° equirectangular), `CustomMeshProjection` | Chooses per-viewport textures, DCRA output-mapping layouts, or equirectangular / custom-mesh UV projection |
| `OutputResolution` (*Override Output Resolution*) & `ResolutionScale` (*Resolution Scale*) | `FIntPoint`, `float` | Overrides output dimensions or uniformly scales viewport resolution before rendering |
| `OverscanMode` (*Overscan Mode*) | `EDisplayClusterMoviePipelineOverscanMode`: `Default` (MRP overscan), `Viewport` (per-nDisplay-viewport overscan) | Selects which overscan configuration drives the render |
| `StereoMode` (*Stereo Mode*) | `EDisplayClusterMoviePipelineStereoMode`: `None`, `Stereo`, `LeftEye`, `RightEye` | Configures mono, dual-eye stereo, or single-eye output |
| `EXRLayerGrouping` (*EXR Layer Grouping*) | `EDisplayClusterMoviePipelineEXRLayerGrouping`: `None`, `Viewport`, `Node`, `Cluster` | Groups viewports into multi-layer EXR files (per viewport, per cluster node, or whole cluster) when the output node supports multi-layer EXR |

## Python automation and MCP

Example scripts ship in `/Engine/Plugins/MovieScene/MovieRenderPipeline/Content/Python/` (`MovieGraphCreateConfigExample.py`, `MovieGraphEditorExample.py`, `MovieGraphEditorExampleHelpers.py`).

```python
import unreal

queue = unreal.get_editor_subsystem(unreal.MoviePipelineQueueSubsystem).get_queue()
job = queue.get_jobs()[0]

graph = job.get_graph_preset()
for variable in graph.get_variables():
    unreal.log(f"Graph variable: {variable.get_name()}")
```

Use the graph preset to modify exposed variables (see `MovieGraphCreateConfigExample.py`) or edit node defaults by traversing from the output pin. Helpers include `get_all_nodes()`, `get_graph_topology()`, `get_output_node()`, and `duplicate_nodes()`; pin traversal must handle named pins such as Branch True/False. The **Execute Script** node runs a Python class derived from `MovieGraphScriptBase` for pre/post shot and job callbacks, and custom executors override `on_executor_finished_impl()`, which must be called even after fatal errors. See [Editor Automation with Python](doc:editor/python-scripting) and [Unreal Assistant & Unreal MCP](doc:editor/unreal-assistant-mcp).

## Workflow checklist and pitfalls

- **Stage**: calibrate camera and LEDs, verify tracking latency across a viewport seam, establish genlock/timecode, and disable the tonemapper for LED output.
- **nDisplay**: avoid screen-space effects across viewport borders (5.9 fixes bloom seams only); check sync/GPU status in Switchboard; preview ICVFX shots in MRG.
- **Composure**: keep a linear color workflow (add OCIO before keying log footage), verify holdouts and depth meshes in PIE, and script repetitive setup.
- **Virtual camera**: parent the VCam Component directly under the CameraComponent, give each Pixel Streaming provider a unique Streamer Id, and disable VCam on Sequencer spawnables.
- **MRG**: Temporal Samples are global while Spatial Samples and Anti-Aliasing are per layer; every rendering chain needs a Render Layer node; use Warm Up for Lumen, enable high-resolution tiling for huge frames, and expose per-shot settings as variables.

Related guides: [Sequencer & Cinematics](doc:animation/sequencer), [Lumen Global Illumination & Reflections](doc:rendering/lumen), and [How Unreal Engine 5.9 Renders a Frame](doc:rendering/overview).
