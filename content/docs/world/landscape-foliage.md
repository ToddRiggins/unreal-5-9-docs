---
title: "Landscape & Foliage"
description: "Create and sculpt UE 5.9 Landscapes with edit layers, materials, and splines, then paint scalable Foliage with culling, LODs, and World Partition support."
section: world
order: 2
level: Intermediate
tags: [landscape, foliage, terrain, sculpt, paint, edit-layers, splines, world-partition]
updated: "2026-12-17"
official:
  - title: "Creating Landscapes in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-landscapes-in-unreal-engine?application_version=5.9"
  - title: "Landscape Technical Guide"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/landscape-technical-guide-in-unreal-engine?application_version=5.9"
  - title: "Landscape Edit Layers in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/landscape-edit-layers-in-unreal-engine?application_version=5.9"
  - title: "Foliage Mode in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/foliage-mode-in-unreal-engine?application_version=5.9"
---

**Landscape** is Unreal Engine's heightmap terrain system for large outdoor environments, with Manage, Sculpt, and Paint tools, non-destructive edit layers, layered materials, and native World Partition streaming. **Foliage Mode** paints Static Mesh or Actor instances onto Landscapes and other filter-enabled geometry; Static Mesh Foliage batches instances into hardware-instanced clusters, making it the fastest way to add grass, bushes, rocks, and trees.

## Landscape structure and sizing

A Landscape Actor (`ALandscape`) is divided into square **Landscape Components**, the base unit for rendering, visibility, and collision. Each component's height data lives in one texture and can be split into **1 or 4 (2×2) sections** — the base unit of LOD calculation. Neighboring components and sections duplicate shared edge vertices.

Vertex resolution per axis is:

```text
(Components × SectionsPerComponent × QuadsPerSection) + 1
```

The default Landscape is 8×8 components with 63×63 quads per section and 1 section per component, giving **505 × 505** vertices. Epic recommends 63×63 quads per section and about **1024 components** maximum; the Number of Components field is capped at 32×32 because every component adds CPU cost.

| Overall size (vertices) | Quads/section | Sections/component | Component size | Total components |
| --- | --- | --- | --- | --- |
| 4033 × 4033 | 63 | 4 (2×2) | 126 × 126 | 1024 (32×32) |
| 2017 × 2017 | 63 | 4 (2×2) | 126 × 126 | 256 (16×16) |
| 505 × 505 | 63 | 1 | 63 × 63 | 64 (8×8) |

Smaller components give faster LOD transitions and occlusion at the cost of more draw calls; larger sections reduce CPU overhead but can render too many vertices at once. **Height range and Z scale:** heightmap values use 16-bit precision across roughly −256 to 255.992, multiplied by the importer's **Z Scale**. Scale 1 gives about ±256 cm; the default 100 gives about ±256 m. To represent a real elevation, convert to centimeters and multiply by `1 / 512` (`0.001953125`) — Mauna Kea at 4207 m gives a Z scale of **821.68**. In World Partition worlds, Landscape splits into **Landscape Streaming Proxies** via **World Partition Grid Size** and **Region Size**; you still edit the terrain as one object.

## Creating and importing a Landscape

Press **Shift + 2** or choose **Landscape** in the Modes dropdown; **Foliage** is **Shift + 3** on the same menu.

![Modes dropdown highlighting Foliage (Shift+3), with Landscape (Shift+2) above it](media/foliage-01.png "Landscape mode is Shift+2 and Foliage mode is Shift+3 in the Modes dropdown.")

:::steps
1. Open **Landscape** mode (Manage tab) and choose **Create New** or **Import from File**. You can assign a **Material** and **Default Layer Asset Path** here.
2. Set **Location**, **Rotation**, and **Scale** (X/Y = quad size in cm; Z = height range).
3. Set **Section Size**, **Sections Per Component**, and **Number of Components**; the panel previews **Overall Resolution** and **Total Components**. In World Partition levels, also set **World Partition Grid Size** and **Region Size**.
4. Click **Create**. The flat Landscape appears; assign target layers and start sculpting or painting.
:::

**Import formats** are 16-bit grayscale PNG, 8-bit grayscale r8, and 16-bit grayscale r16. RAW heightmaps need a same-named JSON sidecar with `width`, `height`, and bit depth (`bbp`). Tiled heightmaps named like `filename_x0_y0.png` are detected and can be imported as tiles. Heightmaps can be applied to an existing Landscape with the Manage mode **Import** tool; **Export** writes them back out.

:::five-nine 5.9 Landscape updates
- `ULandscapeEditorSubsystem` is an experimental Python-callable API for creating landscapes and managing edit layers (create, rename, delete, move, show/hide, lock, select, set alpha), plus heightmap/weightmap import and export. Each mutation is one undo transaction; World Partition landscapes are limited to 16 components per axis in this API.
- Foliage snapping fixes make SnapEverywhere undoable and ForceAll faster.
:::

## Sculpting tools

Sculpt mode edits the active edit layer non-destructively. **LMB** raises or applies the tool, **Shift + LMB** lowers or subtracts, and **Ctrl + Z / Ctrl + Y** undo/redo. Brush size, strength, and falloff are in the Landscape panel or viewport toolbar.

| Tool | What it does | Key settings / tips |
| --- | --- | --- |
| **Sculpt** | Raises/lowers vertices | Tool Strength; Use Target Value |
| **Smooth** | Softens features by averaging heights | Use lightly so detail survives |
| **Flatten** | Levels the brush area to the first clicked height | For plateaus and building pads |
| **Ramp** | Creates a flat tilted path between two points | Ramp Width, Side Falloff |
| **Erosion** | Thermal erosion: soil moves from high to low, faster on steep slopes | Threshold, Surface Thickness, Iterations, Noise Mode/Scale, Use Layer Hardness |
| **Hydro Erosion** | Hydraulic simulation of rain, flow, sediment, evaporation | Rain Amount, Sediment Cap, Iterations, Rain Distribution, Rain Dist Scale, Detail Smooth |
| **Noise** | Randomly displaces vertices up, down, or both | Break up surfaces before smoothing |
| **Visibility** | Paints holes in the Landscape | Requires the **Landscape Visibility Mask** node on Opacity Mask |
| **Mirror / Region Select / Copy** | Mirror strokes; paint a selection mask; copy terrain with the Gizmo | Region Select masks layers, fits the gizmo, or limits copy/paste |

- **Visibility** holes only switch affected components to masked rendering; keep the master material Opaque and avoid visibility data across the whole terrain where possible.

### Landscape Splines

Splines build roads, rivers, and conforming meshes. In Manage mode select **Spline**, then **Ctrl + Click** or Alt + drag to place control points; Ctrl + click splits or joins splines, **End** snaps points to the Landscape, **R** auto-rotates, and **T** / **F** flip tangents or segment meshes.

A spline changes terrain only after you add a **Spline edit layer**. Terrain rises or lowers to the spline with a cosine-blended falloff, and the segment's **Layer Name** paints a target layer along it. Control points expose Half-Width, Side Falloff, Raise/Lower Terrain, and End Falloff; spline meshes can scale to width, use multiple meshes with a random seed, and cull by Max Draw Distance. Spline edit layers hold procedural data only.

## Edit layers

Edit layers (on by default for new Landscapes) split heightmap, weightmap, visibility, and Blueprint-brush data into a non-destructive stack. The default layer is **Layer**; add more with **+**. **Project Settings > Landscape > Max Number of Layers** defaults to **8**.

- Drag to **reorder**. **Lock** prevents edits; the **eye icon** hides a layer from blending.
- **Alpha** controls blending: negative heightmap alpha subtracts; zero alpha makes the layer contribute nothing.
- The layer context menu offers **Collapse**, **Collapse All Layers** (destructive), clear-layer commands, and visibility shortcuts. **Layer Contribution** (Lit > Visualizers) highlights the active layer's data.
- Splines and Landscape Patches use special procedural edit layers; **Blueprint Brushes** generate custom edits inside the stack.

:::five-nine Scripting edit layers in 5.9
`ULandscapeEditorSubsystem` addresses edit layers by name from Python. Every mutating call is one undo transaction except `SetActiveEditLayer`; failures raise a script error and leave the Landscape unchanged. The API is marked experimental and may change without deprecation.
:::

## Landscape materials

Landscape materials are standard Unreal materials blended by painted **target layer weights**. Layer names are case-insensitive and shared between material and target layers. A layer is paintable only after it has a **Landscape Layer Info** asset storing its blend method, physical material, and hardness.

- **Weight Blending** normalizes weight-blended layers to 100%; painting one layer to 100% drives others to 0%.
- **Alpha Blending** overlays layers independently or in order, so snow or moss sits on grass and erasing reveals what is underneath.

| Node | Role |
| --- | --- |
| **Landscape Layer Blend** | Blends layers using **LB Weight Blend** (order-independent), **LB Alpha Blend** (ordered overlay), or **LB Height Blend** (weight blend plus height map) |
| **Landscape Layer Sample / Coords** | Outputs one layer's painted weight (0–1); generates UVs with Mapping Type (Auto/XY/XZ/YZ), Scale, Rotation, and Pan |
| **Landscape Layer Switch / Weight** | Skips material work for unused layers; outputs `Base + Layer × LayerWeight` for custom blends |
| **Landscape Visibility Mask** | Outputs visibility (0 transparent, 1 visible) to Opacity Mask |

Layer Blend behaves like a static switch: each component gets its own Material Instance Constant and unused layer branches are stripped, keeping shader cost bounded. Each weightmap texture holds 4 target layers.

:::warning Black patches with height blends
If every layer uses **LB Height Blend**, overlapping layers can all hit zero height at transitions, producing black patches or bad normals. Make the base layer **LB Alpha Blend** or **LB Weight Blend**, and paint non-zero weight over the area.
:::

To paint: assign the material, enter **Paint** mode, click **Create Layers From Assigned Materials**, and use **Auto-Fill Target Layer Assets** to create Layer Info assets. Paint with **LMB**, reduce with **Shift + LMB**, or use **Fill Layer**; inspect results with **Lit > Visualizers > Layer Usage** or **Layer Debug**.

## Foliage Mode

Open Foliage Mode with **Shift + 3**. Choose foliage types from **Add Foliage Type**:

| Foliage type | Behavior |
| --- | --- |
| **Static Mesh Foliage** | Mesh instancing; painted instances batch into hardware-instanced HISM clusters, so many instances cost one draw call. Best for vegetation and scatter. |
| **Actor Foliage** | Places Blueprint or native Actor instances at normal Actor rendering cost; high densities hurt performance. Use when instances need gameplay behavior. |

![Dense painted foliage surrounding a wooden cabin in a lit environment](media/foliage-00.webp "Foliage can quickly add detail to any outdoor environment; Static Mesh Foliage is batched into instanced clusters.")

| Tool | Use |
| --- | --- |
| **Select / All / Deselect / Invalid / Lasso** | Select instances (Ctrl for multiple, or Lasso inside the brush), select all, deselect, find invalid instances |
| **Paint / Single / Fill** | Paint instances (hold **Shift** to erase), paint one per click, or fill a target |
| **Reapply** | Re-apply changed Details parameters to existing instances |
| **Erase / Remove / Move** | Erase with the brush, remove selected instances, or move them to another level/Data Layer |

Brush options: **Brush Size**, **Paint Density** (multiplier of the type's Density), **Erase Density**, **Single Instance Mode**, and **Place in Current Level**. Filters toggle surface types (Landscape, Static Mesh, BSP, Foliage, Translucent) and foliage types in the Mesh List.

![Foliage Paint brush options: Brush Size 128, Paint Density 0.3, Erase Density 0](media/foliage-05.png "Foliage Brush Options: Paint Density multiplies the foliage type's Density, and Place in Current Level overrides where instances are stored.")

### Adding foliage to a Landscape

:::steps
1. Create or open a Landscape and sculpt some variation.
2. Open **Foliage** mode (**Shift + 3**).
3. Drag a Static Mesh from the Content Browser into the Mesh List.
4. Select **Paint** and set Brush Size (for example 128) and Paint Density (for example 0.3).
5. In **Foliage Details**, set **Radius** (for example 100) for spacing and Scale ranges such as Min 0.4 / Max 0.8 for variation.
6. Click and hold **LMB** on the Landscape to paint; hold **Shift** to thin instances.
7. If instances detach after terrain changes, select them, move them above the component, and press **End** to snap and reparent them (following **Align to Normal** if enabled).
:::

### Culling, LODs, lighting, and scalability

- **Culling**: clusters are culled together. **End Cull Distance** removes clusters abruptly; add **Start Cull Distance** and multiply the material mask by **PerInstanceFadeAmount** to fade per instance (**FadeMultiplier** controls speed; 0 makes foliage invisible). Nanite meshes ignore cull distance and instance fading.
- **LODs**: Static Mesh LODs work when the mesh has a single LOD0 element and all LODs share the same lightmap UV unwrap; the whole cluster changes LOD at once.
- **Lighting**: Lightmass tiles per-instance shadow maps per precomputed cluster (100 instances default). Set a valid **Light Map Coordinate Index** (use **Generate Unique UVs**) and a **Lightmap Resolution** that fits within 4096 × 4096, or instances can turn black after a rebuild.
- **Scalability**: enable **Enable Density Scaling** in the foliage type, then scale rendered density with `foliage.DensityScale` (0.1–1.0).

### Foliage with World Partition

In World Partition maps, foliage uses its own **Instanced Foliage Grid Size** (**256 m** default), separate from the World Partition grid. Change the default in **Project Settings > Foliage > Instanced Foliage Grid Size** (cm), and rebuild an existing map with:

```text
UnrealEditor.exe QAGame MapName -run=WorldPartitionBuilderCommandlet -Builder=WorldPartitionFoliageBuilder -NewGridSize=51200
```

`51200` cm = 512 m. Use the Foliage Move tool to move instances between Data Layers. Partitioned Actors such as Landscape and Foliage only receive Data Layers from the Actor Editor Context active when they were created.

For rule-based scattering and runtime vegetation, use [Procedural Content Generation (PCG)](doc:world/pcg). See [World Partition, Streaming & Data Layers](doc:world/world-partition) for streaming and [Instancing & Large Worlds](doc:world/instancing-large-worlds) for batching.

:::tip Practical checklist
- Match component/section sizes to platform and streaming needs; stay within 1024 components.
- Keep base terrain, detail sculpting, paint, and spline data in separate edit layers.
- Use Static Mesh Foliage for vegetation and Actor Foliage only for interactive instances; set cull distances and scaling for low-end platforms.
:::
