---
title: "Procedural Content Generation (PCG)"
description: "Use the UE 5.9 PCG Framework: graphs, points, surfaces, splines, subgraphs, PCG Editor Mode, partitioned and runtime generation, debugging, and performance tips."
section: world
order: 3
level: Intermediate
tags: [pcg, procedural, graph, scatter, runtime-generation, hierarchical-generation]
updated: "2026-12-24"
official:
  - title: "Working with PCG and LLMs Using Unreal MCP"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/working-with-pcg-and-llms-using-unreal-mcp-in-unreal-engine?application_version=5.9"
  - title: "Procedural Content Generation Framework"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-framework-in-unreal-engine?application_version=5.9"
  - title: "PCG Editor Mode in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/pcg-editor-mode-in-unreal-engine?application_version=5.9"
  - title: "Using PCG Generation Modes in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-pcg-generation-modes-in-unreal-engine?application_version=5.9"
  - title: "Procedural Content Generation Framework Data Types Reference"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-framework-data-types-reference-in-unreal-engine?application_version=5.9"
---

The **Procedural Content Generation (PCG) Framework** lets artists and designers build graph-driven tools that generate points, attributes, and spawned content in the editor and at runtime. A **PCG Graph** asset describes the logic — sampling surfaces, filtering points, adding noise, spawning meshes or Actors — while a **PCG Component** on an Actor supplies the input domain and runs the graph.

PCG uses a Material Editor-style node graph over spatial data: surfaces, volumes, splines, and point clouds. Outputs can be instanced static meshes, Actors, splines, or data consumed by other graphs. 5.9 adds nodes including **NavMesh Sampler**, **Find Closest Point on Spline**, **Extract Landscape Grass Types**, **Trapezoidal Decomposition**, and **Editor Switch**, plus an overhauled **Execute Python Script** node.

## Core concepts

| Data group | Types | Use |
| --- | --- | --- |
| **Spatial** | Volumes, Surfaces (Landscape, texture, render target, texture array, virtual texture), Points, Lines (spline and Polygon 2D), Primitives, Dynamic Meshes | Sampled or transformed in space |
| **Composite** | Union, intersection, difference results | Chained set operations before converting back to data |
| **Attribute Sets** | User-defined variables / metadata | Drive node pins, weights, filters, and tags |
| **Resource** | Static Mesh references | Asset references without bounds |

**Points** carry a transform, bounds, color, density, steepness, and seed. **Density** (0–1, default 1) is a floating-point function in space used by samplers and filters; **steepness** controls how soft or hard the point volume is (0 ramps linearly, 1 is a binary box); **seed** drives randomness and derives from position at runtime for world-position consistency. Attribute selectors expose `$Position`, `$Rotation`, `$Scale`, `$Extents`, `$LocalCenter`, `$LocalSize`, `$ScaledLocalSize`, and native properties such as `$Density`. Static properties start with `$`; dynamic attributes are metadata shown in the **Attributes** panel, and PCG distinguishes the data domain from the per-element domain (`@Data.$NumElements`). Expand a node's advanced pins to drive settings from attributes.

**Surfaces and splines.** Surfaces are 2D data such as a Landscape or the output of a **Surface Sampler** projected onto a 3D shape; **Get Landscape Data** specializes Actor data for Landscapes. **Surface Sampler** places points on a regular grid: **Points Per Squared Meter** (default 0.1), **Point Extents** (default 50 cm), **Looseness** (default 1.0), and **Point Steepness** (default 0.5). It is limited to component bounds unless **Unbounded** is enabled, which is easy to misuse. **Get Spline Data** and **Spline Sampler** read splines (modes Subdivision, Distance, Number of Samples; dimensions OnSpline, OnHorizontal, OnVertical, OnVolume; interior sampling needs a closed spline); Landscape Spline samples stay at spline height even if the spline is offset. Polygon 2D supports boolean operations, offset, clip paths, and **Create Surface From Polygon 2D**.

**Subgraphs.** **Subgraph** executes another graph; **Loop** executes a subgraph once per input data item with feedback pins. Subgraphs enable reuse and recursion when control flow eventually culls further calls. In hierarchical generation, subgraphs use the input or parent grid size rather than their own.

## Building and running a graph

Create a graph with **Procedural > PCG > PCG Graph**, then place a **PCG Volume** (a volume with a PCG Component) or add a **PCG Component** to an existing Actor such as a Landscape or spline.

| Component setting | Meaning |
| --- | --- |
| **Graph / Graph Instance** | The graph asset; instances allow parameter overrides without duplicating graphs |
| **Seed** | Random seed (default 42) |
| **Generation Trigger** | `GenerateOnLoad` (default), `GenerateOnDemand`, or `GenerateAtRuntime` (scheduled by the Runtime Generation Scheduler) |
| **Is Partitioned** | Splits generation across the `PCGWorldActor` partition grid (25,600 cm default) |
| **Generation Radii / Debug** | Per-grid radii for runtime generation; editor regeneration and tracking options |

The graph editor shows the palette, Details, debug object tree, and Attributes panels, updating in real time for the component in the viewport. Use **Generate** and **Cleanup** to control the component lifecycle.

:::tabs
:::tab Blueprint
Call **Generate** (with or without force) and **Cleanup** (with Remove Components). React to **On Graph Generated**, **On Graph Started Generating**, **On Graph Cancelled**, **On Graph Cleaned**, and **On PCG Link Cleared**. **Get Generated Graph Output** returns the output collection, and **Clear PCG Link** promotes generated resources to a standalone Actor.
:::
:::tab C++
Add `"PCG"` to `PublicDependencyModuleNames` in `Build.cs`, include `PCGComponent.h`, and drive the component:

```cpp
#include "PCGComponent.h"

void AMyScatterActor::GenerateNow()
{
    if (UPCGComponent* PCG = FindComponentByClass<UPCGComponent>())
    {
        PCG->GenerateLocal(/*bForce*/ true); // non-replicated, delayed local generation
    }
}

void AMyScatterActor::CleanupNow()
{
    if (UPCGComponent* PCG = FindComponentByClass<UPCGComponent>())
    {
        PCG->CleanupLocal(/*bRemoveComponents*/ true);
    }
}
```

`Generate(bool bForce)` and `Cleanup(bool bRemoveComponents)` are the networked variants; `GenerateLocal` / `CleanupLocal` are local and non-replicated. The component exposes `OnPCGGraphGeneratedExternal` (the Blueprint **On Graph Generated** event) and other lifecycle delegates as bindable properties.
:::
:::

## Common graph patterns

- **Scatter on a Landscape**: **Get Landscape Data** or **PCG Volume** bounds → **Surface Sampler** (start around 0.1–1 points/m² depending on mesh size) → **Transform Points** (random rotation/scale, surface alignment) → **Static Mesh Spawner** → **Output**. Mesh Entries are picked by weight (three weight-1 entries = about 33% each), **By Attribute**, or **Weighted By Category**; the chosen mesh and bounds are written to the points. Spawned static meshes render as instances.
- **Filter by slope**: points sampled on a Landscape carry normals. **Normal To Density** compares each normal against a target **Normal** (default Up Vector), with Offset, Strength, and a **Density Mode** (Set, Minimum, Maximum, Add, Subtract, Multiply, Divide). Follow it with a **Density Filter** or **Attribute Filter** on `$Density` — for example keep trees on flat ground and rocks on steep faces.
- **Density noise**: **Spatial Noise** (Perlin2D, Caustic2D, Voronoi2D, FractionalBrownian2D, EdgeMask2D) writes spatially consistent noise to an attribute; combine it with density via **Match and Set Attributes**, **Density Remap**, or a filter for clearings and clumps. **Point Neighborhood** smooths density over a radius, and **Self Pruning** removes overlapping points before spawning large assets.
- **Spawn Actors**: use **Spawn Actor** when objects need components or gameplay logic. Merge modes are **Collapse Actors**, **Merge PCG only**, and **No Merging** (one Actor per point with attribute overrides). Attach mode matters in World Partition: **Attached** streams with the PCG owner, **In Folder** only organizes the Outliner, and **Not attached** is independent.
- **Spline road or fence**: draw with **Draw Spline**, or read a spline with **Get Spline Data** + **Spline Sampler** (Distance with 100 cm increment, or Subdivision) → **Transform Points** → **Static Mesh Spawner** or **Spawn Spline Mesh**. For grammar-based fences and walls, use Shape Grammar nodes (**Spline to Segment**, **Subdivide Spline**, **Duplicate Cross-Sections**) with weighted rules such as `{[A,P]:2,[BL,P]:1}*`.

```blueprint
{
  "id": "scatter",
  "graph": "PCG Graph",
  "gapX": 32,
  "title": "PCG graph: Get Landscape Data feeds Surface Sampler, then Normal To Density, Density Filter, Transform Points, and Static Mesh Spawner",
  "caption": "The Scatter on a Landscape and Filter by slope patterns in one graph. Surface Sampler makes points on the Landscape. Normal To Density turns slope into density (flat ground near 1), and Density Filter keeps the points between its bounds. Transform Points randomizes rotation and scale, and Static Mesh Spawner picks a weighted mesh entry per point and spawns instances. Node subtitles show the key Details settings. The Output node from the pattern above is left off to save width; add it when a parent graph or Get Generated Graph Output needs the points.",
  "nodes": [
    {"id":"gld","type":"pcg","color":["#2c5f8a","#1c3d59"],"title":"Get Landscape Data","col":0,"outputs":["surface:Out"]},
    {"id":"ss","type":"pcg","color":["#2e7d6b","#1d5246"],"title":"Surface Sampler","subtitle":"0.1 pts/m² · 50 cm","col":1,"inputs":["surface:Surface","pcgdata:Bounding Shape"],"outputs":["points:Out"]},
    {"id":"ntd","type":"pcg","color":["#7a3f8f","#4d2859"],"title":"Normal To Density","subtitle":"Normal (0,0,1) · Set","col":2,"inputs":["points:In"],"outputs":["points:Out"]},
    {"id":"df","type":"pcg","color":["#7a3f8f","#4d2859"],"title":"Density Filter","subtitle":"Lower 0.6 · Upper 1.0","col":3,"inputs":["points:In"],"outputs":["points:Out"]},
    {"id":"tp","type":"pcg","color":["#2c5f8a","#1c3d59"],"title":"Transform Points","subtitle":"Random yaw · scale","col":4,"inputs":["points:In"],"outputs":["points:Out"]},
    {"id":"sms","type":"pcg","color":["#8a5a1e","#593a13"],"title":"Static Mesh Spawner","subtitle":"Weighted meshes","col":5,"inputs":["points:In"],"outputs":["points:Out"]}
  ],
  "links": [
    "gld.out -> ss.surface",
    "ss.out -> ntd.in",
    "ntd.out -> df.in",
    "df.out -> tp.in",
    "tp.out -> sms.in"
  ]
}
```

```blueprint
{
  "id": "spline",
  "graph": "PCG Graph",
  "gapX": 44,
  "title": "PCG graph for a fence: Get Spline Data feeds Spline Sampler (Distance mode, 100 cm), then Transform Points, then Static Mesh Spawner, then Output",
  "caption": "The Spline road or fence pattern. Get Spline Data reads the spline from the actor, and Spline Sampler in Distance mode drops a point every 100 cm along it. Transform Points adds small offsets, and Static Mesh Spawner places a fence segment on each point. For grammar-based fences and walls, use the Shape Grammar nodes instead.",
  "nodes": [
    {"id":"gsd","type":"pcg","color":["#2c5f8a","#1c3d59"],"title":"Get Spline Data","subtitle":"Actor Filter: Self","col":0,"outputs":["spline:Out"]},
    {"id":"sps","type":"pcg","color":["#2e7d6b","#1d5246"],"title":"Spline Sampler","subtitle":"Distance · 100 cm · On Spline","col":1,"inputs":["spline:Spline","pcgdata:Bounding Shape"],"outputs":["points:Out"]},
    {"id":"tp","type":"pcg","color":["#2c5f8a","#1c3d59"],"title":"Transform Points","subtitle":"Small yaw jitter","col":2,"inputs":["points:In"],"outputs":["points:Out"]},
    {"id":"sms","type":"pcg","color":["#8a5a1e","#593a13"],"title":"Static Mesh Spawner","subtitle":"SM_FenceSegment","col":3,"inputs":["points:In"],"outputs":["points:Out"]},
    {"id":"out","type":"pcg","title":"Output","col":4,"inputs":["pcgdata:Out"]}
  ],
  "links": [
    "gsd.out -> sps.spline",
    "sps.out -> tp.in",
    "tp.out -> sms.in",
    "sms.out -> out.out"
  ]
}
```

## PCG Editor Mode

Select **PCG** in the Modes dropdown. The mode provides tools backed by PCG Graphs with tool tags and optional presets.

| Tool | Tag | What it does |
| --- | --- | --- |
| **Draw Spline** | `SplineTool` | Places objects along a spline projected on the environment; open and closed splines (fences, roads) |
| **Draw Spline Surface** | `SplineSurfaceTool` | Defines a closed spline-bounded area a graph populates inside (fields, grass) |
| **Paint** | `PaintTool` | Paints points where raycasts hit surfaces; Shift removes points (like Foliage mode) |
| **Volume** | `VolumeTool` | Drags out a footprint and height to create a PCG Volume; requires a volume or box component |

- With an **Actor selected**, a tool adds a PCG Component and tool data asset if needed; with **no selection**, it spawns an Actor using the graph's tool settings. Tools skip locked levels; in One File Per Actor levels the Actor saves to its own package on **Apply**.
- **Apply / Cancel** and preset buttons appear when a tool starts; presets are graphs or instances marked **Is Preset**, and incompatible presets are hidden.
- **Tool Instance Settings**: Tool Graph, **Parameter Overrides**, **Data Instance** (Paint layers via keys 1, 2, …), **Actor Label**, **Component Name**, and **Actor Class to Spawn**.
- **Raycast Rules**: Landscape, Meshes, Ignore PCG Components, Allowed Classes, Constrain to Actor.

To make a graph a tool, set **Graph Settings > Tool Data**: Display Name, Tooltip, **Compatible Tool Tags** (`SplineTool`, `SplineSurfaceTool`, `PaintTool`, `VolumeTool`), Initial Actor Class To Spawn, New Actor Label, and Is Preset. **Editor Preferences > PCG Editor Mode Settings** control Graph Refresh Rate, tool-button visibility, error toasts, Interactive Tool Settings, and default Actor/component/spline names; reset to defaults if settings predate a preview version.

:::five-nine New in 5.9
PCG Editor Mode tools spawn their working Actor in the **current level** instead of the PersistentLevel when levels use sublevels. New graph nodes include NavMesh Sampler, Editor Switch, Split (string into array attribute), Find Closest Point on Spline (with sampled metadata), Trapezoidal Decomposition, an Attract preset "Find Closest point", a node that extracts Landscape Grass Types, and the overhauled Execute Python Script node. The Semantic Search plugin can index PCG Graphs from their node/edge structure.
:::

## Partitioning, hierarchical, and runtime generation

| Mode | How it works | Use |
| --- | --- | --- |
| **Non-partitioned** (default) | One execution over the full domain | Small props, tools, utilities |
| **Partitioned** | **Is Partitioned** splits work across the `PCGWorldActor` grid (25,600 cm / 256 m default), one local PCG component per cell | Large scatters that stream with World Partition or Level Instancing |
| **Hierarchical** | Requires partitioning; enable **Use Hierarchical Generation**, set **HiGen Default Grid Size**, use **Grid Size** nodes | Multi-scale generation: trees on coarse grids, grass on fine grids |
| **Runtime** | **Generation Trigger = Generate at Runtime**; components generate and clean up near sources | Player-facing detail that cannot be baked |

**Hierarchical generation rules.** Nodes not downstream of a **Grid Size** node use **HiGen Default Grid Size**. Data cascades from larger grids (cached) to smaller grids, never the reverse; inputs from multiple grids use the smallest. **Unbounded** runs a node once outside the grid, after which Grid Size nodes reintroduce grids. Passing data from a large grid into a small grid can duplicate points per cell — use **Cull Points Outside Actor Bounds**. Subgraphs inherit the input or parent grid size.

**Runtime generation** uses generation sources: player controllers (on by default), World Partition streaming sources (opt-in via `bEnableWorldPartitionGenerationSources`, false by default), **PCG Generation Source** components, and the editor viewport when **Treat Editor Viewport as Generation Source** is enabled (off by default). Each grid size has a **Generation Radius**; components outside the radius times **Cleanup Radius Multiplier** are cleaned up, and radii should increase with grid size. **Scheduling Policy** prioritizes nearby components in front of the source (since 5.5's exponential grid sizing, Direction Weight matters more). **Use Frustum Culling** skips off-screen components, and **Generate / Cleanup Bounds Modifiers** pre-generate before entry.

| Runtime debug command | Effect |
| --- | --- |
| `pcg.RuntimeGeneration.Enable` / `EnableDebugging` | Toggle runtime generation / verbose scheduler logging |
| `pcg.RuntimeGeneration.EnablePooling` / `BasePoolSize` | Pool partition Actors (on by default; pool 100) |
| `pcg.RuntimeGeneration.NumGeneratingComponents` | Parallel generation limit (default 16) |
| `pcg.FrameTime` / `pcg.EditorFrameTime` | Per-frame PCG budget (16.667 ms / 50 ms default) |

The **Debug Object Tree** labels each local component with its grid size; selecting one shows grid sizes on all nodes and grays out branches on other grids.

## PCG with LLMs and Unreal MCP (5.9)

Unreal Engine 5.9 includes a dedicated **PCG Toolset** (`PCGToolset`) for driving PCG graph creation and inspection through [Unreal MCP](doc:editor/unreal-assistant-mcp).

- **Setup:** enable **Unreal MCP**, **PCGToolset**, and **EditorToolset** (so the LLM can read your current Content Browser and Level Editor selections directly instead of issuing chains of discovery calls). Optionally enable **Semantic Search** and **Semantic Search Toolset**, add an OpenAI-compatible embedding API key under **Editor Preferences > Plugins > Semantic Search**, and index assets via the Content Browser AI toggle.
- **Example graphs:** register your own reference folders under **Project Settings > Plugins > PCG Toolset > Example Graph Directories**, or point the LLM at the PCG plugin's `SampleContent` folder so it adapts verified graph patterns.
- **Inspecting attributes with Data View:** the LLM cannot read generated PCG point attributes directly; prompt it to use the **Data View** tool. The first request enables inspection on the target node, so the graph must run again before point data is returned. Ask for a specific attribute and point range to keep responses small; nodes that execute multiple times (such as inside loops) are not yet supported.
- **Supervised, narrow execution:** ask the LLM for a step-by-step plan before large edits, work on **one graph at a time**, and avoid broad multi-graph or full-dataset inspections through MCP.

### Built-in PCG agent skills

Ask your LLM to list available skills or load a specific skill directly (filter allowed/blocked skills under **Editor Preferences > Plugins > Toolset Registry**):

| Skill | When to use it |
| --- | --- |
| `Skill_PCGGraphGeneration` | Foundational PCG graph authoring and node/attribute conventions |
| `Skill_PCGShapeGrammarDefinition` | Rule-driven modular sequences along paths (facades, corridors, street furniture) |
| `Skill_PCGMeshPartition` | Authoring PCG graphs for Mesh Terrain (Mesh Partition) layer order and material weight channels |
| `Skill_PCGInstancingOnMeshActor` | Surface detail scatter via the `Scatter_points_onto_Mesh_Actor` Poisson template with point-count guardrails |
| `Skill_PCGBiomeCore` | Full biome creation chain (definition, assets, generator, filter); requires **PCG Biome Core** plugin |
| `Skill_PCGBiomeCoreRefinement` | Troubleshooting existing biomes that produce zero points or partial coverage |
| `Skill_PCGAssetZoo` | Generating an `Asset_grid_with_Frame` review grid for a set of meshes |
| `Skill_InstantLevelOperations` | One-off batch level scatter or alignment without creating a persistent PCG graph |

## Performance and limitations

- **Partition large graphs** and combine Hierarchical with Runtime Generation: large meshes on large grids, dense small meshes on small grids.
- **Bound the domain** (volumes or spline surfaces); avoid Unbounded sampling and use **Self Pruning** before spawning large assets.
- **Offload dense scatter to GPU nodes** where supported (the PCG Biome Core runtime graph is Epic's reference example).
- **Budget and profile** with `pcg.FrameTime`, `pcg.EditorFrameTime`, `pcg.RuntimeGeneration.NumGeneratingComponents`, and Unreal Insights ([Profiling with Unreal Insights](doc:build/profiling-insights)).

:::missing Can't find information
Epic's 5.9 PCG documentation does not publish fixed vertex, instance, or memory budgets for PCG graphs or a complete per-platform GPU-node support matrix; measure on target hardware with the runtime cvars and Unreal Insights.
:::

## Pitfalls and next steps

- **Cleanup omissions** leak generated Actors and components; **duplicate points** appear when cascading large-grid data into smaller grids unless you cull outside Actor bounds.
- **Runtime source confusion**: verify which sources are enabled; World Partition sources are opt-in in 5.9, and the editor viewport must be enabled for previews.
- **Sublevel placement**: in 5.9 Editor Mode tools place the working Actor in the current level; a graph only shows for tools whose tag is in **Compatible Tool Tags**.

Continue with [Landscape & Foliage](doc:world/landscape-foliage), [Instancing & Large Worlds](doc:world/instancing-large-worlds), and [World Partition, Streaming & Data Layers](doc:world/world-partition).
