---
title: "Gaussian Splats in 5.9"
description: "Experimental Gaussian Splats in Unreal Engine 5.9: enable the plugin, import PLY and SPZ files, place splats, rendering behavior, Niagara integration, and limitations."
section: rendering
order: 7
level: Intermediate
tags: [gaussian-splats, 3dgs, experimental, niagara, rendering, 5.9]
updated: "2026-12-17"
badge: "Experimental · 5.9"
official:
  - title: "Gaussian Splats in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/gaussian-splats-in-unreal-engine?application_version=5.9"
  - title: "Gaussian Splats and Niagara in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/gaussian-splats-and-niagara-in-unreal-engine?application_version=5.9"
---

Unreal Engine 5.9 adds experimental **Gaussian Splats** (3D Gaussian Splatting, 3DGS): photoreal scenes and objects made of millions of semi-transparent colored 3D blobs instead of polygon meshes. Each splat stores position, size, orientation, opacity, and view-dependent color. Captured places, props, foliage, hair, and reflective surfaces can be imported as `.ply` or `.spz` and placed like actors.

Splats are **unlit**, have no collision, and do not appear in Lumen or reflections.

## Enable and import

Enable the **Gaussian Splat** plugin under **Edit > Plugins** (**Built-In > Rendering**, Experimental, disabled by default) and restart the editor. The plugin description is "Gaussian Splat asset and ES3.1+ rendering"; Niagara features also need the Niagara plugin (enabled by default).

| Format | Notes |
| --- | --- |
| **`.ply`** | Common 3DGS output; must be **binary little-endian** with 32-bit float properties (ASCII unsupported) |
| **`.spz`** | Compressed splat format; versions **2, 3, and 4** supported |

Clean the splat in your capture tool first: Unreal imports every splat and removes none. Drag a `.ply` or `.spz` into the Content Browser and set:

| Import option | Description |
| --- | --- |
| **Coordinate Space** | Default **Automatic** treats `.spz` as Right-Handed Y-Up and `.ply` as COLMAP-style Right-Handed Y-Down; also None, RH X=Right Y=Up Z=Back, or RH X=Right Y=Down Z=Forward |
| **Import Scale** | Default **100** converts meters to centimeters (0.01–1000) |
| **SHMax Degree** | Spherical harmonics degree limit, 0–3; only lowers the file's degree |

SH stores view-dependent color: degree 0 is one flat color per splat; degree 3 is richest but uses about four times the memory. Assets use about 65% of degree-3 memory at degree 2, 40% at degree 1, and 25% at degree 0. Each asset must fit in **4 GiB** of runtime data across all LODs or import fails. **Reimport** reuses default import options; to change Scale, SHMax Degree, or Coordinate Space, import the file again as a new asset.

## Place and configure

Drag the asset into the viewport to create a **Gaussian Splat actor**; move, rotate, and scale it (including non-uniform scale). Transform and visibility changes apply at runtime.

**GaussianSplatComponent** settings: **Point Scale Factor** (0–1, default 1; lower values look sparser), **Opacity Scale** (0–1, default 1), **Invert UE Tone Curve** (off; preserves captured colors via a pre-baked LUT), **Inverse Tone Curve Strength** (0–1), and **Invert Default Expand Gamut** (on).

Asset settings (double-click the asset):

| Setting | Effect |
| --- | --- |
| **Min LOD** | Finest LOD kept when cooked per platform; 0 (default) keeps full resolution, each step roughly halves splats and memory |
| **Max SH Degree** | Highest SH degree kept when cooked, 0–3, default 3 |
| **Use Quantized Format** | Compresses runtime data; on by default; changing it rebuilds derived data |
| **Max Splats Per Cluster** | 16–1024, default 64 (Sequential cluster grouping) |
| **LOD Aggregation** | Average or **Moment Preserving** (default, weighted by opacity and footprint) |

Min LOD and Max SH Degree affect **cooked builds only**; the viewport shows full resolution. Use **Preview Settings** in the asset editor to preview a cooked look.

## Use a splat as an environment

- **Collision:** import a matching collision mesh, align and attach it to the splat actor, and enable **Actor Hidden In Game** so it collides without drawing. Use **Collision Complexity: Use Complex Collision As Simple** (exact, costlier, no physics), or **Mesh To Collision** (Convex Decompositions, Per Input Object, Volumetric Error, Max Hulls Per Shape around 2048). Check with the **Player Collision** view mode. Without a mesh, align a hidden floor and add Blocking Volumes.
- **Sky:** if the splat includes the sky you want, remove Sky Atmosphere, Volumetric Cloud, and Exponential Height Fog; keep a Directional Light and Sky Light for characters and props. Splat lighting does not follow time of day, so fix the sun angle to match.
- **Exposure:** set fixed exposure with an unbound Post Process Volume (**Lens > Exposure > Metering Mode = Manual**) and/or enable **Invert UE Tone Curve** if colors look off.

## How splats render

- **When:** drawn during post-processing, after opaque geometry, lighting, fog, and translucency, but **before** DOF, TAA/upscaling, motion blur, bloom, exposure, and tonemapping; those effects apply to splats.
- **Depth:** depth-tested against the scene, but splats **do not write depth**, so they draw on top of translucent glass and water.
- **Blending and sorting:** back-to-front premultiplied alpha, sorted on the GPU per actor every frame; different actors are not sorted against each other, so overlapping actors can draw through one another.
- **Motion blur:** no velocity is written, so a moving splat gets no motion blur from its own motion.
- **Culling and LOD:** frustum culling skips clusters and splats outside view; each cluster picks the coarsest LOD whose projected error is under about one pixel. There is **no distance or occlusion culling** and no cull distance volume support.
- **Lighting:** unlit, SH degree up to 3, no shadows, not in Lumen, reflections, or GI.
- **Memory:** one GPU buffer per asset, up to 4 GiB; if too large, finest LODs are dropped. Quantized splats use 20–80 bytes for SH degrees 0–3 (unquantized 56–236); all LODs are stored, so an asset uses roughly twice that per source splat.

## Niagara integration

| Feature | Behavior |
| --- | --- |
| **Splat Renderer** | Draws particles as soft 3D Gaussians with flat color; CPU and GPU sims; no materials; no view-dependent color; no LOD |
| **Gaussian Splat Reader** | Data interface reading splat position, rotation, scale, opacity, SH, bounds, and color on CPU or GPU; reads only the finest LOD the asset loads |
| **Gaussian Splat Writer** | Stores and draws splats written by a GPU simulation without particles; Set functions GPU-only, Clear CPU-only; up to 4,194,304 splats, SH degree 0–3 |

Each splat is a particle: limits are 1,000,000 particles per CPU emitter, 2,000,000 spawned per frame by a GPU emitter, and 4,194,304 splats per emitter from the Splat Renderer. For large assets, spawn a subset and scale the splat index; exceeding limits clips part of the object. Expose Reader assets as user parameters to swap splat assets on placed actors.

## Performance, platforms, and 5.9 changes

- Cost scales with visible splats and screen coverage. Import only needed parts, lower SHMax Degree when view-dependent color is unnecessary, prefer a few large actors over many overlapping ones, and test early.
- Splats render on **ES3.1 or higher**, including mobile. On lower-end platforms keep each asset around **1 million splats or fewer** as a rough guide for 30 fps and use per-platform Min LOD/Max SH Degree; splats look softer there than in the editor.
- 5.9: the Gaussian Splats category moved near the top of Details panels; rasterization cut median GPU time by about **11%** by compiling SH degree (0–3) as a shader permutation; added **Invert UE Tone Curve**, **Invert Default Expand Gamut** with strength slider, **Point Scale Factor**, and **Opacity Scale**.

:::warning Known limitations
No collision; unlit; no shadows; not in Lumen/reflections/GI; draws over translucency; no cross-actor blending when actors overlap; no motion blur from own movement; no distance/occlusion culling; no LOD in the Niagara Splat Renderer.
:::

:::missing Can't find information
The 5.9 docs list platform support only as ES3.1+; a detailed per-platform buffer matrix and any material-based rendering integration for splat actors (they are unlit and do not use Unreal materials) were not found.
:::

## Where to go next

- [Niagara Visual Effects](doc:rendering/niagara) — Splat Renderer, Reader, Writer, and Scratch Pad workflows.
- [How Unreal Engine 5.9 Renders a Frame](doc:rendering/overview) — where splats sit relative to lighting, translucency, and post process.
- [Lighting, Atmosphere & Post Process](doc:rendering/lighting-postprocess) — matching splat exposure and color with Post Process Volumes.
