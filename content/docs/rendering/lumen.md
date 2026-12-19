---
title: "Lumen Global Illumination & Reflections"
description: "How Lumen works in Unreal Engine 5.9: dynamic GI and reflections, software vs hardware ray tracing, Surface Cache, project and post-process settings, materials, performance, and limitations."
section: rendering
order: 2
level: Intermediate
tags: [lumen, global-illumination, reflections, ray-tracing, lighting, 5.9]
updated: "2026-12-18"
official:
  - title: "Lumen Global Illumination and Reflections in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine?application_version=5.9"
  - title: "Lumen Performance Guide for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-performance-guide-for-unreal-engine?application_version=5.9"
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
---

Lumen is Unreal Engine's fully dynamic global illumination and reflections system and the default GI and reflection path for new UE 5.9 projects. It renders diffuse interreflection with infinite bounces and indirect specular reflections across roughness values without baking: move the sun, open a door, change a light's color, or place an emissive object, and the scene relights itself over the next frames.

Lumen replaces Distance Field Ambient Occlusion (DFAO) and Screen Space Reflections (SSR). When enabled, precomputed static lighting contributions are disabled and lightmaps are hidden. Existing projects converted from UE 4 do not enable Lumen automatically; their lighting path stays intact until you opt in under **Project Settings > Engine > Rendering**.

## What Lumen solves

- **Diffuse GI and color bleed** — bounced light carries surface color to nearby surfaces; meshes block indirect light and produce indirect shadows.
- **Sky lighting** — solved in Final Gather, including sky shadowing, so interiors are naturally darker than outdoors.
- **Emissive lighting** — emissive materials propagate light through Final Gather at no extra cost, though tiny bright emitters cause noise.
- **Reflections** — indirect specular from mirrors to rough surfaces, with diffuse GI and shadowed skylight visible in them.
- **Low-quality GI for lit translucency and volumetric fog.**

## Methods: how Lumen renders

Lumen combines tracing strategies. Screen traces sample the current view's depth and scene color for cheap, accurate hits. When a ray misses on screen, Lumen falls back to one of two ray tracing modes:

| Mode | What it traces against | Project setting | Notes |
| --- | --- | --- | --- |
| **Software Ray Tracing (SWRT)** | Mesh Distance Fields — per-mesh Detail Tracing or lower-detail Global Distance Field | Software Ray Tracing Mode | Requires **Generate Mesh Distance Fields**; fast; works on supported GPUs |
| **Hardware Ray Tracing (HWRT)** | Ray tracing proxies / scene geometry | **Use Hardware Ray Tracing when available** plus **Support Hardware Ray Tracing** | Higher quality; significant scene update cost above 100,000 instances; falls back to SWRT |

The **Lumen Scene** is a low-resolution scene representation backed by the **Surface Cache**, which stores surface lighting and materials for ray hits. Lumen shades the main view at full resolution while computing indirect lighting at lower resolution.

### Ray Lighting Mode

When HWRT is active, **Ray Lighting Mode** controls how reflection rays are lit:

- **Surface Cache** — reuses cached surface lighting; cheapest and the default.
- **Hit Lighting for Reflections** — evaluates material lighting at reflection ray hit points for higher quality at a higher GPU cost.
- **Hit Lighting** — evaluates hit lighting for reflections and global illumination; highest quality and highest cost.

## Supported geometry and lighting

Lumen works with **Nanite** geometry at full detail. Non-Nanite and fallback meshes participate through distance fields or ray tracing proxies. For HWRT, **Generate Ray Tracing Proxies** builds dedicated proxies for Nanite meshes instead of using the fallback mesh, guaranteeing ray tracing LODs for streaming (enabled for new projects; restart required). The experimental `r.RayTracing.Nanite.Mode 1` path traces native Nanite geometry with more detail and less GPU memory than zero-error fallback meshes.

Lighting support:

- **All light types** are supported: Directional, Sky, Point, Spot, Rect.
- **Light Functions** are supported on all light types.
- **Static lights are not supported** — Static lights are stored entirely in lightmaps and their contribution is disabled when Lumen is enabled. Use Stationary or Movable lights for direct lighting.
- **Two-Sided Foliage** is solved by gathering lighting from the backface and scattering it through the leaf, attenuated by the material's Subsurface Color.
- **Single Layer Water** reflections are supported, with reflections forced to mirror.
- **Clear Coat** materials are supported with limits (see below).

## Project settings

Find Lumen settings under **Project Settings > Engine > Rendering**.

| Setting | Where | Effect |
| --- | --- | --- |
| **Dynamic Global Illumination Method** | Global Illumination | **Lumen** enables Lumen GI; also sets Reflection Method to Lumen. Replaces DFAO. |
| **Reflection Method** | Reflections | **Lumen** enables Lumen Reflections. Replaces SSR. |
| **Generate Mesh Distance Fields** | Software Ray Tracing | Enabled automatically if needed; required for SWRT and DFAO; restart required. |
| **Use Hardware Ray Tracing when available** | Lumen | Uses HWRT when GPU, RHI, and OS support it; otherwise falls back to SWRT. |
| **Ray Lighting Mode** | Lumen | **Surface Cache** (default, cheapest), **Hit Lighting for Reflections**, or **Hit Lighting** (highest cost). |
| **Software Ray Tracing Mode** | Lumen | **Detail Tracing** (per-mesh distance fields, higher quality) or **Global Tracing** (fastest). |
| **Screen Tracing Source** | Lumen | Scene Color (leaks less) or Anti-aliased Scene Color, with Translucency (less noise, includes translucency). |
| **High Quality Translucency Reflections** | Lumen | Mirror reflections on the frontmost translucent layer; other layers use glossy Radiance Cache reflections. |
| **Ray Traced Translucent Refractions** | Lumen | Traces refraction through translucency with HWRT and hit lighting; recompiles shaders and raises cost. |
| **Support Hardware Ray Tracing** | Hardware Ray Tracing | Enables ray tracing on supported hardware. |
| **Generate Ray Tracing Proxies** | Hardware Ray Tracing | Dedicated proxies for Nanite meshes; enabled for new projects; restart required. |
| **Distance Field Voxel Density** | Software Ray Tracing | Distance field resolution; changes rebuild all distance fields, and large values consume memory fast. |

Lumen GI and Reflections can be enabled independently. Lumen Reflections can run without Lumen GI with baked static lighting, but standalone Lumen Reflections require Lumen HWRT mode, which enables hit lighting for reflections automatically.

## Post Process Volume controls

Post Process Volumes hold per-area overrides for Lumen, in the **Global Illumination** and **Reflections** categories. Each category has a **Method** override (`None`, `Lumen`, or `SSGI`/`Screen Space`), so a volume can switch a small interior to cheaper GI or disable reflections entirely.

Key **Lumen Global Illumination** controls:

| Control | What it does |
| --- | --- |
| **Ray Lighting Mode** | Overrides the project's HWRT ray lighting mode inside the volume. |
| **Lumen Scene Lighting Quality** | Higher fidelity Lumen Scene lighting (visible in reflections) at higher GPU cost. |
| **Lumen Scene Detail** | Size of instances represented in Lumen Scene; larger values include smaller objects at higher cost. |
| **Lumen Scene View Distance** | Maximum view distance kept in Lumen Scene; larger values extend sky shadowing and GI range. |
| **Final Gather Quality** | Raises GI quality and reduces noise at higher GPU cost. |
| **Screen Traces** | Screen-space traces for GI; better quality but view-dependent lighting. |
| **Max Trace Distance** | Maximum trace distance; too small leaks light into large spaces like caves, large values cost more. |
| **Lumen Surface Cache Resolution** | Surface Cache resolution scale; lower values save GPU memory (defaults to 0.5 for Scene Captures). |
| **Lumen Scene / Final Gather Lighting Update Speed** | How much cached lighting Lumen may reuse; larger values propagate changes faster at higher GPU cost. |
| **Diffuse Color Boost** | Art knob: `pow(DiffuseColor, 1/DiffuseColorBoost)`. Above 1 is not physical; stay below 2 to avoid over-bright reflections. |
| **Ambient Occlusion Intensity** | Lumen's short-range AO strength, 0–1. |
| **Skylight Leaking / Tint / Full Skylight Leaking Distance** | Non-physical controls that leak sky light into interiors so rooms do not go black. |
| **Reflection Quality** | Raises reflection fidelity and reduces noise at higher GPU cost. |
| **High Quality Translucency Reflections** | Volume toggle; requires the project setting first. |
| **Max Roughness To Trace** | Maximum roughness traced with dedicated reflection rays; higher values improve quality and greatly raise cost. |
| **Max Reflection Bounces** | Recursive bounces; default 1 (single ray), up to 8 in post process. `r.Lumen.Reflections.MaxBounces` allows up to 64 and requires HWRT with hit lighting for reflections. |
| **Max Refraction Bounces** | Maximum refraction events; requires Ray Traced Translucent Refractions and raises cost above 0. |

## Material considerations

- **Two-sided foliage** — use the Two Sided Foliage shading model; Lumen scatters backface lighting through the leaf using Subsurface Color.
- **Translucent reflections** — glossy by default. For mirror reflections on the front layer of glass, enable **High Quality Translucency Reflections** in Project Settings and the Post Process Volume; rear layers stay glossy via the Radiance Cache. For refraction, enable **Ray Traced Translucent Refractions** and raise **Max Refraction Bounces**.
- **Water** — Single Layer Water materials receive Lumen Reflections with reflections forced to mirror.
- **Clear Coat** — only the top layer can have low roughness; the bottom layer is assumed rough, and one reflection ray per pixel prevents both layers from casting sharp reflections. This persists even when clear coat amount is 0.
- **Material Ambient Occlusion** — supported for skeletal mesh self-occlusion. Disable **Allow Static Lighting** to free GBuffer space, then output Ambient Occlusion from the material; it does not appear in the Buffer Visualization AO view mode.
- **Material Bent Normal Maps** — supported but significantly more expensive with little gain. Set `r.GBufferDiffuseSampleOcclusion=1` in `[SystemSettings]` in `DefaultEngine.ini`, restart, and use the Bent Normal custom output node.

![Mirror reflections using High Quality Translucency Reflections](media/lumen-10.png "Mirror reflections using High Quality Translucency Reflections")

![Water material using Single Layer Water with Lumen Reflections](media/lumen-11.png "Water material using Single Layer Water with Lumen Reflections")

![Comparison of two-sided foliage lit by Lumen](media/lumen-12.png "Comparison example of two-sided foliage lit by Lumen")

## Performance tuning and limitations

Lumen is built around temporal caches, so cost and latency trade off directly:

- **Global lighting changes take time.** Switching off the sun can take multiple seconds to settle. Raise **Lumen Scene Lighting Update Speed** and **Final Gather Lighting Update Speed** to shorten the delay at higher GPU cost.
- **Screen traces** improve quality but are view-dependent; disable them to diagnose light leaks or measure full ray-traced cost.
- **SWRT** — Global Tracing is cheapest; Detail Tracing improves contact detail. Lower **Lumen Scene Detail** and **Lumen Scene View Distance** for large exteriors.
- **HWRT** — expensive above 100,000 instances because of scene update costs. Surface Cache ray lighting is much cheaper than hit lighting.
- **Post Process Volume quality zones** — lower Lumen Scene Lighting Quality, Reflection Quality, and Max Roughness To Trace far from the player; keep full quality near the camera.
- **Disable static lighting** — set **Allow Static Lighting** off to save shader permutations and enable material AO. Existing levels keep lightmaps until **Force No Precomputed Lighting** in World Settings is applied, lighting is rebuilt, and the level saved.
- **Verified CVars:** `r.Lumen.Reflections.MaxBounces`, `r.GBufferDiffuseSampleOcclusion`, and `r.Lumen.HardwareRayTracing` (the only SWRT/HWRT toggle in 5.9).

### Scalability tiers and per-pass CVar reference

Epic's 5.9 Lumen Performance Guide targets **8 ms** (30 fps, **Epic**) and **4 ms** (60 fps, **High**) at 1080p internal resolution upsampled with TSR. Control quality via **Performance & Scalability > Viewport Scalability**, `GameUserSettings`, or `sg.GlobalIlluminationQuality` and `sg.ReflectionQuality`:

| Scalability level | Target | Behavior |
| --- | --- | --- |
| **Cinematic** | Movie Render Queue | Highest quality; not tuned for real-time console budgets. |
| **Epic** | 30 fps console budget | Full Lumen GI and Reflections. |
| **High** | 60 fps current-gen console budget | Lower trace/cache budgets; set in per-console `*DeviceProfiles.ini`. |
| **Medium** | 60 fps Switch 2 & medium-spec PC | **Lumen Lite**: GI uses **Irradiance Field Gather** (`r.Lumen.FinalGatherMethod 0`) via World Space Radiance Cache probes; Reflections (`sg.ReflectionQuality 1`) disable Lumen Reflections and fall back to SSR + Lumen GI rough specular. On platforms without Irradiance Fields, SSAO + DFAO replace Lumen GI. |
| **Low** | Low-spec fallback | Disables Lumen; uses an unshadowed skylight scaled by `r.SkylightIntensityMultiplier=0.8`. |

| Pass / Subsystem | Key 5.9 Console Variables | What they control |
| --- | --- | --- |
| **Lumen Scene Lighting** | `r.LumenScene.DirectLighting.UpdateFactor`, `r.LumenScene.Radiosity.UpdateFactor`, `r.LumenScene.DirectLighting.MaxLightsPerTile` | Fraction of the surface cache updated per frame for direct/indirect lighting and max lights evaluated per tile. |
| **World Space Radiance Cache** | `r.Lumen.ScreenProbeGather.RadianceCache.ProbeResolution`, `NumProbesToTraceBudget`, `GridResolution` (plus `r.Lumen.TranslucencyVolume.RadianceCache.*` & `GridPixelSize`) | Distant lighting probe resolution, per-frame probe update budget, and grid density. |
| **Screen Probe Gather** | `r.Lumen.ScreenProbeGather.DownsampleFactor`, `TracingOctahedronResolution`, `IntegrateDownsampleFactor 2` | Probe spacing, per-probe angular resolution, and optional half-res integration (faster, noisier). |
| **Lumen Reflections** | `r.Lumen.Reflections.MaxRoughnessToTraceClamp`, `MaxRoughnessToTraceForFoliage`, `DownsampleFactor` (1 or 2), `DownsampleCheckerboard`, `Allow=0` (fall back to SSR), `RadianceCache=1` | Roughness cutoffs (default 0.4; setting foliage to `0` often gives big wins), ray resolution, and SSR fallback. |
| **SWRT / HWRT** | `r.GlobalDistanceField.Debug.LogModifiedPrimitives` (SWRT); `r.RayTracing.Culling=3`, `r.RayTracing.Culling.Radius`, `r.RayTracing.Culling.Angle`, `r.Lumen.HardwareRayTracing.MaxIterations` (HWRT) | Catch static actors invalidating the Global Distance Field cache; cull ray-tracing instances and cap BVH traversal iterations. |
| **Profiling** | `Stat GPU`, `ProfileGPU`, `r.Lumen.AsyncCompute 0` | Lumen splits into **Lumen Scene Lighting**, **Lumen Screen Probe Gather**, and **Lumen Reflections**. Disable Async Compute while profiling so overlapping passes do not skew timings. |

## What changed in 5.9

- **Inline traces replace LumenMinimal**, removing shader-binding table overhead (about one third of hit-lighting shader binding CPU overhead); ray tracing now requires inline support, already implied by DXR 1.1.
- **`r.Lumen.HardwareRayTracing` is now the only CVar** toggling SWRT/HWRT; per-subsystem HWRT debug CVars were removed.
- **Translucency depth** is included during Lumen Reflection screen tracing.
- **LumenWorldCache** is a new fully GPU-driven approach; the experimental GPU-driven Lumen Scene update (`r.LumenScene.GPUDrivenUpdate`) was removed because of readback delay issues.
- **Hit lighting is ~10% faster** in Lumen Reflections via inlined light evaluation and a light atlas for light functions.
- **Unified light data** — `FForwardLightData` replaces `FRTLightingData`, unifying ray-traced, deferred, and MegaLights lighting behavior and light grids.
- Radiance Cache and Lumen Scene Lighting GPU optimizations and fixes, including reflection energy clamp fixes with strong sky leaking or fog.

:::note 5.9 upgrade check
Migrate scripts and console profiles from individual Lumen subsystem HWRT CVars to `r.Lumen.HardwareRayTracing`, and remove references to `r.LumenScene.GPUDrivenUpdate`.
:::

## Next steps

- [How Unreal Engine 5.9 Renders a Frame](doc:rendering/overview) — where Lumen sits in the frame pipeline.
- [Nanite Virtualized Geometry](doc:rendering/nanite) — how Nanite feeds Lumen and ray tracing proxies.
- [Lighting, Atmosphere & Post Process](doc:rendering/lighting-postprocess) — light mobility rules, MegaLights, sky lighting, and post-process grading.
