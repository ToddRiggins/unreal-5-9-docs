---
title: "How Unreal Engine 5.9 Renders a Frame"
description: "Follow a frame through Unreal Engine 5.9 from game thread to GPU: visibility, Nanite, Lumen, shadows, translucency, post process, TSR, and the deferred, forward, mobile, and web renderers."
section: rendering
order: 1
level: Intermediate
tags: [rendering, frame-pipeline, rhi, scalability, nanite, lumen, 5.9]
updated: "2026-12-17"
official:
  - title: "Nanite Virtualized Geometry in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine?application_version=5.9"
  - title: "Lumen Global Illumination and Reflections in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine?application_version=5.9"
  - title: "Shadowing in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/shadowing-in-unreal-engine?application_version=5.9"
---

A rendered frame in Unreal Engine 5.9 is produced by four cooperating stages: the **game thread** decides what happens, the **render thread** turns that into a scene and drawing work, the **RHI** (Rendering Hardware Interface) submits commands, and the **GPU** executes passes that produce the image. Knowing where frame time goes — and which renderer path is active — is the fastest way to make good rendering decisions.

UE 5.9 is a hybrid renderer. New desktop and console projects use the **deferred renderer** with **Nanite**, **Lumen**, and **Virtual Shadow Maps** by default; mobile and the experimental web target use the mobile renderer. Features are independent: Nanite works without Lumen, Lumen works without hardware ray tracing, and forward projects can use traditional shadow maps.

## Frame pipeline at a glance

| Stage | Runs on | What happens |
| --- | --- | --- |
| Gameplay and scene update | Game thread | Tick actors and components, animation, physics, particles, camera; mark transforms and primitives dirty |
| Scene and visibility preparation | Render thread | Build view state, update scene proxies and GPU scene data, cull by frustum and occlusion, prepare Nanite clusters |
| Command submission | RHI thread / RHI | Translate commands to the platform API, bind PSOs and resources, schedule async compute |
| Visibility and depth | GPU | Depth prepass / visibility buffer, Nanite software and hardware rasterization, resolve |
| Base pass and GBuffer | GPU | Shade opaque surfaces and write material attributes for deferred lighting |
| Shadows | GPU | Virtual Shadow Maps (or shadow maps) render page data for shadow-casting lights |
| Direct lighting | GPU | Evaluate lights against the GBuffer; optionally stochastic MegaLights for many local lights |
| Indirect lighting and reflections | GPU | Lumen Surface Cache, screen traces, distance-field or hardware ray tracing, Final Gather and reflections |
| Atmosphere and volumes | GPU | Sky Atmosphere, volumetric clouds, height/volumetric fog, lit translucency |
| Translucency | GPU | Blend translucent surfaces; Lumen lights translucency at lower quality |
| Post processing | GPU | Exposure, bloom, depth of field, motion blur, lens effects, color grading, tonemapping |
| Upscaling and anti-aliasing | GPU | TSR or another anti-aliasing method reconstructs the output |
| UI composite | GPU | Slate/UMG and debug overlays are composited over the scene |

The exact ordering is pass-dependent and overlaps. Async compute can run shadow projection or Lumen work alongside other queues, so treat the table as a map of responsibilities, not a literal command list.

### Game thread to render thread

The game thread owns gameplay and the scene graph: transforms, animation, physics, visual effects, and render commands. The render thread owns the renderer's representation of the world — primitive scene proxies, view state, light lists, transient GPU resources. Because the threads run in parallel, a frame in flight is pipelined; `stat unit` reports **Frame**, **Game**, **Draw**, and **GPU** times separately.

### RHI and GPU queues

The RHI abstracts DirectX 12, Vulkan, Metal, and the WebGPU path used by web builds, translating the render graph into command lists, handling PSO caching, and submitting work. Heavy jobs such as Lumen software tracing and some VSM projection can use async compute.

## What the GPU does each frame

### Visibility, culling, and Nanite

Visible primitives are culled by frustum and occlusion. With **Nanite** enabled, the renderer bypasses traditional per-object draw calls: meshes are stored as hierarchical clusters, culling selects clusters and cluster LODs on the fly based on the camera view, and visible detail streams in on demand. A dedicated Nanite visibility pass feeds material shading through a compact visibility buffer, and Nanite integrates with Lumen and Virtual Shadow Maps.

![Example scenes rendered with Nanite](media/nanite-00.png "Example Scenes with Nanite")

### Base pass and GBuffer

The base pass evaluates materials for opaque and masked surfaces and writes the GBuffer: base color, normals, roughness, specular, metallic, ambient occlusion, and other attributes depending on the GBuffer format. Deferred lighting reads those attributes per light. Forward-rendered content such as some translucency, water, and volumetric fog evaluates lighting inside the forward pass.

### Lumen lighting, GI, and reflections

Lumen computes fully dynamic indirect diffuse lighting and indirect specular reflections. It builds a low-resolution Lumen Scene and Surface Cache, traces lighting with screen traces first, then software ray tracing against mesh distance fields or hardware ray tracing when enabled, and finishes with Final Gather. Lumen supports diffuse interreflection, shadowed sky lighting, emissive surfaces, and reflections across roughness values. Static lights are not part of Lumen because their contribution lives in lightmaps.

### Virtual Shadow Maps

**Virtual Shadow Maps (VSM)** virtualize shadow storage into a page pool shared by all shadow-casting lights. They are the default for new projects and are designed to work with Nanite; Nanite geometry always renders into the VSM regardless of distance. VSM replaces cascaded shadow maps, per-object/inset shadows, pre-shadows, and movable dynamic shadows for local lights. Forward shading cannot use VSM and automatically falls back to Shadow Maps.

### Atmosphere, translucency, and post process

Sky Atmosphere, Volumetric Cloud, Exponential Height Fog, and Volumetric Fog evaluate sky, aerial perspective, clouds, and participating media; the sky light adds ambient lighting, and Lumen contributes lower-quality GI to lit translucency and volumetric fog. Translucent surfaces blend after opaque lighting. Post processing applies non-destructive camera effects from Post Process Volumes and the camera: exposure, bloom, depth of field, motion blur, lens flares, color grading, tonemapping, and post-process materials inserted at blendable locations (for example Scene Color Before DOF or After Tonemapping).

### TSR, upscaling, and UI

Temporal Super-Resolution (TSR) reconstructs a high-resolution anti-aliased image from a lower internal resolution plus motion vectors; FXAA, TAA, MSAA (where supported), SMAA, and none are alternatives. The UI pass composites Slate and UMG over the tonemapped scene, so UI is unaffected by scene exposure or color grading.

## Renderer paths

| Path | How to select it | Best for | Key constraints |
| --- | --- | --- | --- |
| **Deferred** | Default desktop/console path | Nanite, Lumen, VSM, complex lighting | Higher memory/bandwidth; MSAA unavailable |
| **Forward Shading** | Project Settings > Engine > Rendering > Forward Shading (`r.ForwardShading`) | VR, MSAA, simple lighting | Nanite unsupported; VSM unsupported, so Shadow Maps are used |
| **Mobile** | Mobile targets and web tiers; `r.Mobile.ShadingPath` | Phones, tablets, web | Reduced feature set; mobile forward lacks DBuffer/GBuffer decals, mobile deferred supports GBuffer decals except AO |
| **Web (Wasm + WebGPU)** | Platforms > Package Project > Wasm; `?tier=forward`/`?tier=deferred` | Browser | Experimental; mobile renderer; no Nanite, VSM, or hardware ray tracing |
| **Path Tracer** | Project Settings > Engine > Rendering > Path Tracing; Path Tracing view mode | Offline-quality stills and comparisons | Progressive; hardware ray tracing and SM6 required |

## Scalability and quality settings

**Engine Scalability Settings** drive independent groups: Resolution Quality, Anti-Aliasing, Shadows, Global Illumination, Reflections, Post Processing, Textures, Effects, Foliage, and Shading. They map to `sg.*` console variables in `BaseScalability.ini` and can be overridden per platform with Device Profiles. In 5.9, Low and Medium shadow scalability use Stochastic PCSS for directional lights by default, while higher tiers use Shadow Map Ray Tracing (SMRT). Post Process Volumes are the local quality knob: override Lumen Scene Lighting Quality, Reflection Quality, Screen Traces, and GI/reflection methods for the area around the player.

## Project rendering settings

Project Settings > Engine > Rendering controls the renderer. Key settings for a new 5.9 project:

- **Global Illumination > Dynamic Global Illumination Method** (`Lumen`) and **Reflections > Reflection Method** (`Lumen`).
- **Lumen:** Use Hardware Ray Tracing when available, Ray Lighting Mode, High Quality Translucency Reflections, Software Ray Tracing Mode, Screen Tracing Source.
- **Hardware Ray Tracing:** Support Hardware Ray Tracing, Generate Ray Tracing Proxies, Path Tracing.
- **Software Ray Tracing:** Generate Mesh Distance Fields, Distance Field Voxel Density.
- **Direct Lighting:** Shadow Map Method (Virtual Shadow Maps or Shadow Maps), MegaLights (`r.MegaLights.EnableForProject`), deprecated Ray Traced Shadows.
- **Nanite:** `r.Nanite.ProjectEnabled`. **Substrate:** `r.Substrate`, project GBuffer format, closures per pixel.
- **Default Settings:** Tone Curve (new in 5.9; projects default to Project Default, existing content keeps Filmic), Bloom, Ambient Occlusion, Auto Exposure, Motion Blur, Lens Flares, Temporal Upsampling.
- **Misc Lighting:** Allow Static Lighting (disable for fully dynamic Lumen projects to save shader permutations and free GBuffer space for material AO).

## Tools for measuring a frame

- `stat unit` — frame, game, draw, and GPU times.
- `stat gpu` — per-pass GPU breakdown.
- `ProfileGPU` — captures a detailed GPU trace of one frame (default binding **Ctrl+Shift+Comma**).
- **Unreal Insights** — CPU, GPU, and bookmark traces (see [Profiling with Unreal Insights](doc:build/profiling-insights)).
- **View modes** — Lit, Unlit, Nanite Triangles, Lumen, and Visualization modes; some visualization modes do not support Nanite meshes.
- `r.Shadow.Virtual.Stats 1` — Virtual Shadow Map page-pool statistics.

## Choosing features

- **Dense environments and scans:** enable Nanite, keep materials Opaque or Masked, and pair with VSM and Lumen on DX12/SM6 desktop and console hardware.
- **Dynamic time of day:** use Lumen (default in new projects; converted UE4 projects keep their old path until opted in).
- **Many shadow-casting local lights:** use MegaLights, which renders many dynamic shadowed area lights at consistent cost. It is off by default and can be enabled in Project Settings or a Post Process Volume.
- **Mobile or web:** design for the mobile renderer from the start; web tiers have no Nanite, VSM, or hardware ray tracing.
- **VR:** forward shading with MSAA is the traditional path; Nanite and VSM are unsupported.

:::note Measure before tuning
Practical limits apply to every feature: instance counts, triangles per mesh, material complexity, output resolution, and hardware. Use `stat gpu` and a representative camera view to find whether shadows, Lumen, translucency, or material shading is the bottleneck before changing project-wide settings.
:::

## Where to go next

- [Lumen Global Illumination & Reflections](doc:rendering/lumen) — methods, settings, post-process overrides, and 5.9 changes.
- [Nanite Virtualized Geometry](doc:rendering/nanite) — enabling Nanite, supported content, displacement, tessellation, and Dynamic Wind.
- [Lighting, Atmosphere & Post Process](doc:rendering/lighting-postprocess) — light types, mobility, shadows, sky lighting, and color grading.
- [Procedural Mesh & Geometry Script](doc:rendering/procedural-mesh-geometry-script) — runtime mesh generation with `UProceduralMeshComponent`, `UDynamicMesh`, and Geometry Script.
