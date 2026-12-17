---
title: "Nanite Virtualized Geometry"
description: "Enable and use Nanite in Unreal Engine 5.9: cluster streaming, supported geometry and materials, displacement, tessellation, Nanite Foliage with the experimental Dynamic Wind plugin, and 5.9 fixes."
section: rendering
order: 3
level: Intermediate
tags: [nanite, geometry, displacement, tessellation, foliage, dynamic-wind, 5.9]
updated: "2026-12-17"
official:
  - title: "Nanite Virtualized Geometry in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine?application_version=5.9"
  - title: "Nanite in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-in-unreal-engine?application_version=5.9"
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

The **Dynamic Wind** plugin (Experimental, disabled by default, category Rendering) describes itself as "extremely experimental dynamic wind support for Nanite foliage." It requires **Shader Model 6** and drives foliage through a GPU-only transform provider, so the simulation stays on the GPU and feeds skinning buffers directly.

Key pieces verified from the plugin headers and the 5.9 release notes:

- **Two wind modes** — `DynamicWind.Mode` selects parametric cardinal wind (`0`) or a force-based GPU spring-mass integrator (`1`). The force pipeline is gated by `DynamicWind.Force.Enable` and costs nothing when disabled.
- **Two GPU compute dispatches per frame** — an integration pass evaluates drag and per-instance forces per bone with a closed-form damped-harmonic solver; a concatenation pass walks the bone hierarchy and scatters transforms into the skinning buffer.
- **Shared ambient animation plus promoted instances** — instances share asset-level cardinal animation by default. A force overlapping an instance promotes it to a dedicated simulation track; when the force moves away, it demotes back after a configurable grace period. Only promoted instances pay per-instance cost.
- **Bone analysis** — an editor-time analyzer derives per-bone mass, drag area, inertia, and center of pressure from source geometry (including Nanite assembly geometry); trunk bones aggregate descendants' properties. Results are DDC-cached through an async compile pipeline.
- **Simulation groups** on `UDynamicWindSkeletalData` expose Base/Tip frequency, settling time, max bend angle, and falloff power, tapering along the bone chain.
- **`UDynamicWindForceComponent`** is a sphere-based force with Blueprint setters for strength, falloff, basis, swirl, cone angle, turbulence, and propagation history/speed/compression.
- **`UDynamicWindPushCapsuleComponent`** registers a capsule that follows the component transform and `CapsuleHalfHeight`; push capsules deflect bones outward when a foliage instance overlaps the capsule volume. `Strength` defaults to `1000.0` and `PenetrationFalloff` to `1.0`; use `SetStrength` and `SetPenetrationFalloff` (or Details) so the subsystem is notified.
- **Import and platforms** — skeletal wind data imports automatically from USD, with Blueprint/Python import APIs; the subsystem and compute shaders are disabled on ES31 platforms.

:::experimental Dynamic Wind is not a shipping system
The plugin is marked experimental and disabled by default. Expect API and asset changes; enable it only in projects that can absorb churn, and test the wind simulation on target hardware, not just in the editor.
:::

:::missing Can't find information
Epic has not published a dedicated 5.9 documentation page for the Dynamic Wind plugin; the details above come from the local 5.9 plugin headers and the 5.9 release notes. Exact editor UI labels for authoring simulation groups and USD import steps are therefore not documented here.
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
