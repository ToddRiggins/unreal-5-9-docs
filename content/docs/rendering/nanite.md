---
title: "Nanite Virtualized Geometry"
description: "Enable and use Nanite in Unreal Engine 5.9: cluster streaming, supported geometry and materials, displacement, tessellation, Nanite Foliage with the experimental Dynamic Wind plugin, and 5.9 fixes."
section: rendering
order: 3
level: Intermediate
tags: [nanite, geometry, displacement, tessellation, foliage, dynamic-wind, 5.9]
updated: "2026-12-21"
official:
  - title: "Nanite Virtualized Geometry in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine?application_version=5.9"
  - title: "Nanite in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-in-unreal-engine?application_version=5.9"
  - title: "Dynamic Wind for Nanite Foliage in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/dynamic-wind-for-nanite-foliage-in-unreal-engine?application_version=5.9"
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
---

Nanite is Unreal Engine's virtualized geometry system. It stores meshes in a compressed internal format and renders pixel-scale detail and very high object counts while doing work only for visible detail. Triangle and draw-call budgets stop being the main constraint for static geometry, and you can import film-quality source art such as ZBrush sculpts and photogrammetry scans instead of baking detail into normal maps.

Nanite meshes are still triangle meshes with materials, UVs, and vertex colors; the difference is how they are stored, streamed, and rasterized. Practical limits remain — instance counts, triangles per mesh, material complexity, output resolution, and hardware — so measure rather than assuming Nanite is free to use.

## How Nanite works

- **Import/build:** the mesh is analyzed and broken into hierarchical clusters of triangle groups.
- **Rendering:** clusters swap on the fly at different LODs based on camera view and connect without cracks to neighbors. Data streams on demand, so only visible detail must be in memory; SSDs are recommended.
- **Own pass:** Nanite bypasses traditional draw calls and produces a compact visibility buffer for material shading. Static Nanite meshes have no manual LOD chain.

![Example scenes rendered with Nanite](media/nanite-00.png "Example Scenes with Nanite")

## Enabling Nanite

Nanite can be enabled on supported geometry in three ways:

![Nanite FBX import options](media/nanite-01.png "Nanite FBX Import Options")

![Enable Nanite on batches of assets in the Content Browser](media/nanite-02.png "Enable Nanite on Batches of Asset in the Content Browser")

1. **On import** — check **Build Nanite** in the mesh import options. If you do not use Lightmass for baked lighting, also disable **Generate Lightmap UVs**: it adds a dense UV channel and significant import/build time for high-detail meshes.
2. **In batches** — select Static or Skeletal Mesh assets in the Content Browser, right-click, and choose **Nanite > Enable**.
3. **Per mesh** — open the Static Mesh Editor, Skeletal Mesh Editor, or Geometry Collections Editor, find the **Nanite Settings** (or **Nanite** section), and check **Enable Nanite Support** (or **Enable Nanite**).

Converting geometry costs processing time per mesh; on large projects a shared Derived Data Cache (DDC) saves substantial rebuild time.

![Enable Nanite in the Static Mesh Editor](media/nanite-03.png "Enable Nanite in the Static Mesh Editor")

Project-wide Nanite rendering is controlled under **Project Settings > Engine > Rendering > Nanite** (`r.Nanite.ProjectEnabled`), with per-asset Nanite settings in each asset editor.

## What Nanite supports

### Geometry and components

Nanite can be enabled on **Static Meshes** and **Geometry Collections**, and works with Static Mesh, Skeletal Mesh, Instanced Static Mesh, Spline Mesh, Hierarchical Instanced Static Mesh, Geometry Collection, Foliage Painter, and Landscape Grass components.

Important constraints:

- **Instance limit:** the maximum number of Nanite instances present in a scene is hard-locked to 16 million, counting all streamed-in instances, not only Nanite-enabled ones.
- **Tangents:** per-vertex tangents are not stored; tangent space is derived in the pixel shader to save data. Edge discontinuities are possible but have not proven significant.
- **Deformation:** Nanite supports dynamic translation, rotation, and non-uniform scale of rigid meshes. World Position Offset is supported with limits: WPO-displaced Nanite meshes split into smaller clusters with individual bounds that are culled separately, so clamp displacement with **Max World Position Offset Displacement** to control how many clusters get culled. Morph targets are not supported.

### Materials

Nanite supports **Opaque** and **Masked** blend modes only. If an unsupported material is detected, a default material is assigned and a warning is written to the Output Log. Additional notes:

- Nanite meshes receive projected decals but **do not support Mesh Decals**, which require Translucent.
- The Wireframe checkbox is not supported.
- Vertex Interpolator and Custom UVs are supported but evaluated three times per pixel; Custom UV0 and UV1 are hardware-interpolated in hardware rasterization.
- Custom expression nodes (and functions that use them, such as Parallax Occlusion Mapping) can produce artifacts because Nanite does not yet have analytic derivative support.
- Materials can be swapped dynamically and do not need to be baked down. Virtual textures are optional but strongly recommended.

### Rendering features not supported

The 5.9 Nanite page lists these rendering features as unsupported: view-specific filtering with **Minimum Screen Radius** or **Distance culling**, **Forward Rendering**, **stereo rendering for VR**, **MSAA**, and **Lighting Channels**. Ray tracing against Nanite meshes also falls back by default: the Nanite fallback mesh is used, and lowering **Fallback Relative Error** in the Static Mesh Editor uses more source triangles. The experimental `r.RayTracing.Nanite.Mode 1` path traces native Nanite geometry with less GPU memory than a zero-error fallback mesh.

Supported platforms are current console and desktop platforms with the latest drivers using **DirectX 12 with Shader Model 6 (SM6)**.

## Features of Nanite

### Nanite Skeletal Mesh

Nanite Skeletal Meshes provide a simpler skeletal mesh rendering API, one draw call for an entire mesh, Virtual Shadow Map shadowing, and instancing with animation banks. They have no geometry LODs; they use animation LODs instead.

### Nanite with Landscapes and splines

Nanite can be enabled on landscape terrain to improve performance with Nanite rendering, especially together with virtual shadows. Spline meshes (Landscape Splines and Blueprint Splines) work with Nanite-enabled meshes by default for roads, paths, and similar deformed meshes.

### Static Displacement Mapping and Tessellation

Two different tools add detail beyond the source mesh:

| Feature | How it works | When to use it |
| --- | --- | --- |
| **Nanite Static Displacement Mapping** | An offline adaptive tessellator generates an optimized Nanite mesh with displacement maps baked in. Non-destructive, with scalar parameters controlling tessellation and displacement. | Baked, deterministic surface detail; no runtime material cost |
| **Nanite Tessellation** | Dynamic, programmable displacement at runtime using a displacement map or procedural material. Supports material-driven and animated displacement, lower-detail source meshes, and detailed Nanite landscapes. | Animated or material-driven displacement; reusable source meshes |

![Examples with and without Nanite Static Displacement mapping](media/nanite-10.png "Examples with and without Nanite Static Displacement mapping")

### Nanite Foliage

Nanite Foliage is a set of systems that uses Nanite virtualized geometry to render dense, highly detailed foliage at scale. It combines instancing, skinned meshes, voxelization, animation, and material characteristics to produce animated foliage at a fraction of the original frame cost. Landscape Grass and Foliage Painter components can feed Nanite foliage.

### Dynamic Wind and Nanite Foliage (experimental, 5.9)

The **Dynamic Wind** plugin (Experimental, disabled by default) simulates wind on Nanite Foliage by driving the bones of skeletal plant meshes on the GPU via Nanite Skinning rather than World Position Offset. Each bone's mass and wind-catching area are analyzed from the mesh's source geometry and skin weights, producing two combined motions per bone: slow, springy **sway** (from drag) and fast **flutter** (from vortex shedding).

#### Enabling and project setup

1. Open **Edit > Plugins**, enable **Dynamic Wind** under the **Rendering** category, and restart (enabling **Procedural Vegetation Editor** also enables Dynamic Wind and brings Interchange, Interchange OpenUSD, and USD Core in the editor).
2. Ensure the project runs at **Shader Model 6 (SM6)** (disabled on ES3.1 platforms) and enable **Project Settings > Engine > Rendering > Nanite Foliage (Experimental)** (`r.Nanite.Foliage`), then restart. Without it, PVE Nanite Assembly meshes fall back to non-Nanite rendering and Dynamic Wind skips them.
3. For non-Nanite skeletal meshes, enable **Optimize For Instancing** in the mesh's LOD build settings.
4. On each **Instanced Skinned Mesh** component that uses the mesh, set **Transform Provider** to a **Dynamic Wind Data** asset so it registers with the wind system.

#### Authoring skeletal wind data

Bones are assigned to simulation groups **only by import** (you cannot author the bone-to-group mapping by hand in the editor):

- **Procedural Vegetation Editor (PVE):** choose a preset in the export's **Wind Settings** property when exporting a skeletal mesh.
- **USD:** import through Interchange with the Dynamic Wind schema applied. Controlled by **Project Settings > Plugins > Dynamic Wind (Foliage) > Enable USD Import** (on by default; changing it requires a restart). Meshes imported before setup must be imported fresh rather than reimported.
- **JSON:** right-click a Skeletal Mesh in the Content Browser and run the plugin's scripted asset action to import a Dynamic Wind JSON file (also callable from Blueprint and Python).

The resulting **Dynamic Wind Skeletal Data** (`UDynamicWindSkeletalData`) lives in the skeletal mesh's **Asset User Data** and exposes **Is Enabled**, **Include Assembly Geometry** (default on), **Density (Bake)** (default `700` kg/m³), **Leaf Areal Density (Bake)** (default `0.6`), **Leaf Optical Depth (Bake)** (default `0.4`), **Max Active Instances** (overrides the project default of `256`), and **Simulation Groups**. Each simulation group overrides project defaults per bone chain with **Is Trunk?**, **Base/Tip Frequency Scale**, **Base/Tip Settling Time Scale**, **Base/Tip Max Bend Angle** (default `90`°), **Tip Falloff Power**, **Length Frequency Variation**, **Stiffness Compensation Scale**, **Flutter Frequency Scale**, and **Wind Response Scale** (default `1`). Changing any Bake property reanalyzes the mesh.

#### Two-tier simulation, world wind, and local forces

- **Shared vs. promoted instances:** plants feeling only global wind share a small set of simulations per wind direction. When a force source, push capsule, or external velocity volume reaches a plant, it is promoted to its own simulation track (up to **Max Active Instances**), then blends back after `DynamicWind.DemoteGracePeriod` (default `3` s).
- **World wind:** from Blueprint, get the Dynamic Wind subsystem and call **Update Wind Parameters** with a **Dynamic Wind Parameters** struct (**Wind Direction**, **Wind Speed** default `5` m/s, **Wind Amplitude** default `1`, **Wind Texture**, **Flutter Wind Ramp Start/End** defaults `3`/`20` m/s, and **Flutter Frequency/Amplitude Scale Start/End**).
- **Dynamic Wind Force Component** (`UDynamicWindForceComponent`): sphere-based air pressure (**Strength** in pascals, radius in centimeters) with four **Basis** shapes — **Radial** (**Lobe Amount**), **Directional**, **Swirl** (**Swirl Core Radius**), and **Cone** (**Cone Angle Degrees**). Blows continuously by default, or set **Base Strength Mode** to **Event Only** for bursts (**Event Type**: `Friedlander`, `Pulse`, or `Burst`; requires **Propagation History Samples** ≥ 2; trigger via **Emit Event** in Details or Blueprint `Emit Event` / `Trigger Shockwave`).
- **Dynamic Wind Push Capsule Component** (`UDynamicWindPushCapsuleComponent`): direct contact deflection with no air (for characters or vehicles brushing foliage). **Strength** defaults to `1000` (direct force, not pressure) and **Penetration Falloff** defaults to `1` (linear; `2` quadratic).
- **External Velocity Volumes:** register up to 4 active 3D velocity volume textures on the Dynamic Wind subsystem via **Register External Volume** and call **Update External Volume** when they move.

#### Wind Mass Viewer and key CVars

Open **Window > Dynamic Wind Mass Viewer** in the Skeletal Mesh Editor (opens automatically for meshes with enabled wind data) to inspect each bone's analyzed mass, drag area, resolved sway frequency/settling time, centers of mass/pressure, bone heat maps, and chain graphs.

| Console Variable | Purpose |
| --- | --- |
| `DynamicWind.Mode` | `1` (default) runs force-based GPU simulation; `0` runs stateless parametric wind for low-end hardware. |
| `DynamicWind.OverrideSpeed` / `OverrideAmplitude` | Override wind speed or amplitude for testing (values `< 0` disable the override). |
| `DynamicWind.DemoteGracePeriod` | Seconds a promoted plant keeps simulating after the last force leaves (default `3`). |
| `DynamicWind.Flutter.DebugIsolate` | `0` (default) shows both; `1` isolates flutter; `2` isolates sway. |
| `DynamicWind.Debug.Ring.Enable` / `Bone.Enable` / `Arrow.Enable` / `Tracks` | Visualize promoted-plant rings, per-bone sway/flutter (red at bend limit), force-field arrows, and instance budget fill. |

:::experimental Dynamic Wind is not a shipping system
The plugin is marked experimental and disabled by default. Each bone simulates independently as a spring (no full inter-bone constraint solver). Expect API and asset changes; enable it only in projects that can absorb churn, and test on target SM6 hardware.
:::

## Performance and debugging

- **Good candidates:** meshes with many or tiny-on-screen triangles, many instances, major occluders, and shadow casters using VSM. A sky sphere is a poor candidate, but the penalty is usually small.
- **Visualization:** Nanite view modes inspect cluster, instance, and triangle behavior. Some modes do not support Nanite; viewing Normals or UVs on very dense meshes in the Static Mesh Editor can be slow.
- **Fallback mesh:** ray tracing and some non-Nanite systems use the fallback mesh. Lower **Fallback Relative Error** to keep more source triangles.
- **DDC:** conversion is per mesh; shared DDC is the main lever for large Nanite projects.

## What changed in 5.9

The 5.9 release notes list these Nanite improvements and fixes:

- **Culling performance** improved, especially in large scenes: culling runs in multiple passes that split simple and complex work into separate shaders, adapts traversal fanout to the scene, and stores candidate clusters as compact ranges.
- **VRS compute-shading exports** use write compaction, typically 5–20% faster depending on content and platform.
- **Tighter scissor rectangle** for Nanite hardware rasterization when dynamic resolution is active.
- **Faster scene stencil pass** that no longer exports depth or fetches the visibility buffer again.
- **Nanite Assemblies** warn on-screen when the maximum visible Assembly parts is exceeded; build assertions with **Keep Triangle Percent** below 100 or **Trim Relative Error** above 0 were fixed, as were async-build shutdown issues.
- **Fixes:** material rendering above 2^14 shading bins, Nanite Tessellation on wavesize above 32 and holes at extreme amplification, **Max World Position Offset Displacement** on proxies created with runtime WPO disabled, depth block indexing, bindless material merging for pixel-programmable or tessellating materials, proxies with no mesh sections, and collision view modes.

## Pitfalls checklist

- Unsupported blend mode on a Nanite mesh? Check the Output Log; Nanite silently falls back to a default material with a warning.
- WPO displacement causing clusters to pop? Clamp it with **Max World Position Offset Displacement** and inspect with the Out of Bounds Pixels visualization.
- Material using POM or Heavy Custom nodes? Expect derivative artifacts on Nanite; simplify the graph or move the detail into static displacement.
- Project using Forward Shading, VR, MSAA, or Lighting Channels? Nanite does not support those combinations.
- Very large scene with ray tracing? Use **Generate Ray Tracing Proxies** or `r.RayTracing.Nanite.Mode 1` instead of zero-error fallback meshes.

## Where to go next

- [How Unreal Engine 5.9 Renders a Frame](doc:rendering/overview) — where Nanite sits in the frame.
- [Lumen Global Illumination & Reflections](doc:rendering/lumen) — how Nanite interacts with Lumen and ray tracing proxies.
- [Materials & Substrate](doc:rendering/materials) — material rules that Nanite enforces.
- [Landscape & Foliage](doc:world/landscape-foliage) — placing foliage with Foliage Mode and landscape tools.
