---
title: "World Partition, Streaming & Data Layers"
description: "Build large UE 5.9 worlds with World Partition: runtime grids, streaming sources, HLODs, One File Per Actor, Data Layers, builder commandlets, and Level Streaming compared."
section: world
order: 1
level: Intermediate
tags: [world-partition, streaming, data-layers, open-world, hlod, one-file-per-actor]
updated: "2026-12-17"
official:
  - title: "World Partition in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine?application_version=5.9"
  - title: "World Partition - Data Layers in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-data-layers-in-unreal-engine?application_version=5.9"
  - title: "Level Streaming in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/level-streaming-in-unreal-engine?application_version=5.9"
---

**World Partition** is Unreal Engine 5's automatic data-management and distance-based streaming system for large worlds. Instead of manually dividing a map into sublevels, it stores the world in a single persistent level, splits spatially loaded Actors into grid cells, and loads or unloads those cells as streaming sources move.

It works with **One File Per Actor (OFPA)**, **Data Layers**, **Level Instancing**, and **Hierarchical Levels of Detail (HLODs)**, and is the default for the Open World template. Adding it to small levels where streaming is not needed can add cost, so enable it when the world is genuinely large or shared.

## How World Partition stores a world

- A **persistent level** holds all non-spatially loaded Actors (managers and backdrops).
- **Runtime partitions** define the grid used to generate streamable cells.
- **Streamable cells** hold spatially loaded Actors generated from that grid.

| Cell state | In memory | Visible | Ticks and collides |
| --- | --- | --- | --- |
| **Unloaded** | No | No | No |
| **Loaded** | Yes | No | No |
| **Activated** | Yes | Yes | Yes |

The Loaded state lets you stage content and pay loading costs before activation. Disabling **Is Spatially Loaded** makes an Actor load regardless of streaming sources whenever its Data Layer conditions are met; **Data Layers** filter cell streaming, so an Actor on an Unloaded Runtime Data Layer stays out of memory even in an activated cell. Actor Details also expose **Runtime Grid**, **HLOD Layer**, **Include Actor in HLOD**, **Data Layer Assets**, and **Is Main World Only**.

## Enabling World Partition

- **Games templates**: many enable World Partition, with streaming toggled by **Enable Streaming** in World Settings. Blank, First Person, Third Person, Top Down, and Vehicle Advanced ship with streaming disabled; exceeding `wp.Editor.WorldExtentToEnableStreaming` (400,000 cm) shows a *Streaming Disabled* warning that **Hide Enable Streaming Warning** hides.
- **Open World level**: **File > New Level > Open World** enables World Partition, OFPA, Data Layers, and HLODs, with a sample 2 km × 2 km landscape and outdoor lighting setup.
- **Convert an existing level** with **Tools > Convert Level...** or `UnrealEditor.exe Project -run=WorldPartitionConvertCommandlet Map.umap -AllowCommandletRendering`.

- **Project defaults**: **Edit > Project Settings > Engine > World Partition** sets **New Maps Enable World Partition**, **New Maps Enable World Partition Streaming**, **New Maps Data Layers Logic Operator**, and **Runtime Hash Default Class**.

![World Partition grid over a top-down world map with a streaming source radius overlay](media/world-partition-00.webp "World Partition divides a persistent level into runtime grid cells and streams them around streaming sources.")

## Runtime grids and streaming sources

New worlds use the **World Partition Runtime Hash Set** runtime hash class. Its main partition uses a **Loose Hierarchical Grid** with **12,800 cm** cells and a **25,600 cm** loading range in 2D; each grid level above level 0 doubles cell size. The legacy Runtime Spatial Hash remains available via the **Runtime Hash Class** dropdown. Start with one partition; multiple partitions can hurt performance.

| Partition setting | Meaning / default |
| --- | --- |
| **Cell Size / Loading Range** | Smallest cell size (12,800 cm) and load radius around sources (25,600 cm) |
| **Is 2D** | Cells span full world height; enabled by default, disable for 3D placement |
| **Origin / Bounds Method** | Grid origin; **Use Content** (default), **Use Cell Bounds**, or **Use Min Content Cell Bounds** |
| **Block on Slow Streaming** | Stalls loading when cells fall behind (off by default) |
| **Client Only Visible / Priority** | Client-only streaming; cell sort priority (higher loads first) |
| **Debug - Show Grid Preview** | Draws the partition grid in the viewport |

When streaming is generated (PIE or cook), each Actor goes to the lowest grid level whose cell size fits its largest bound dimension, in the cell containing its bounds center (X/Y only in 2D). Because placement uses the center, an Actor can overhang its cell by up to half a cell — hence the *loose* grid. Actors that hard-reference each other bundle using combined bounds, so one far reference can push a group to a larger, longer-lived grid level; prefer soft references.

**Streaming sources** trigger cell loading around their position. Every **Player Controller** is a source when **Enable Streaming Source** is on (default), with settings for **Should Activate**, **Should Block On Slow Streaming**, **Priority**, **Debug Color**, and **Shapes** (otherwise a sphere with the partition's loading range). Sources follow the pawn by default; `wp.Runtime.PlayerController.ForceUsingCameraAsStreamingSource 1` uses the camera instead.

The **World Partition Streaming Source** component adds sources anywhere (Target Grids, Include/Exclude, Shapes, Priority, Target State, and Blueprint calls to enable/disable streaming). Overlapping sources combine by highest priority and highest requested state.

![World Settings showing World Partition Setup with runtime hash class and runtime partitions](media/world-partition-02.png "World Settings > World Partition Setup: Enable Streaming, Runtime Hash Class, Runtime Partitions, the Runtime Cells Transformer Stack, and the Default HLOD Layer.")

## Editing regions, OFPA, and minimap

Large worlds open mostly unloaded in the editor. **Edit > Editor Preferences > Level Editor > World Partition > Enable Loading In Editor** controls region loading, and the Outliner's pin column keeps Actors loaded.

Open **Window > World Partition > World Partition Editor** to drag-select a region and **Load Region from Selection**. **Location Volume** Actors appear as named regions, and **World Bookmarks** capture/restore loaded regions.

![World Partition Editor window with minimap beside a large level viewport](media/world-partition-03.webp "The World Partition Editor shows the minimap, loaded regions, and streaming grid alongside the level viewport.")

With **One File Per Actor**, each Actor saves to its own package, so editing Actors does not require checking out the level file — the key to concurrent editing of one world.

Build the window minimap with **Build > Build World Partition Editor Minimap** or:

```text
UnrealEditor.exe <Project> <Map> -run=WorldPartitionBuilderCommandlet -Builder=WorldPartitionMiniMapBuilder -AllowCommandletRendering
```

Save modified packages first: building the minimap unloads and reopens the map. If it does not appear, enable virtual texture support. The **World Partition Subsystem** exposes editor-side helpers (`Check For Errors`, `Repair Errors`, `Build Mini Map`, and development-only runtime-partition editing).

## Runtime cell transformers and HLODs

When streaming is generated for PIE or cook, the **Runtime Cells Transformer Stack** runs top to bottom on every runtime cell, rewriting contents before saving streaming levels to reduce loaded Actors and components. Built-ins include the **World Partition Runtime Cell Transformer ISM** (merges eligible static mesh Actors into ISM components using class allow/deny lists and a minimum instance count) and the **FastGeo Runtime Cell Transformer** (converts eligible Actors into lightweight FastGeo data with direct render proxies).

Actors that reference other Actors and Blueprint actors containing logic are not transformed; keep gameplay logic in Blueprint classes, prefer soft references, and avoid Level Blueprint references (they mark Actors always loaded).

Generate **HLODs** with **Build > Build HLODs** or the HLOD builder commandlet. On Runtime Hash Set worlds, HLOD streaming settings live on each runtime partition's **HLOD Partitions**, not on the HLOD Layer asset. Show HLODs in unloaded regions with **Show > HLODs**. Runtime Data Layers get their own HLODs that follow layer state.

## Data Layers

Data Layers organize Actors for editing and runtime toggling. They require World Partition (convert the map first) and also work with streaming disabled, where each layer streams globally as a single level.

| Concept | Purpose |
| --- | --- |
| **Data Layer Asset** | Project-level asset; **Editor** or **Runtime** type; holds name, debug color, Load Filter, and Supports Actor Filters |
| **Data Layer Instance** | World-specific instance (`DataLayer_{GUID}`) storing Initial Runtime State and per-world settings; a **Private Data Layer** is an editor-only instance with no asset |
| **External Data Layer** | Root instance owned by a Game Feature Plugin that injects content at runtime (experimental; requires Game Features plugin and Enable World Partition External Data Layers) |
| **WorldDataLayers** | Actor storing instances; can keep each instance in its own external package |

**Runtime Data Layers** are Unloaded, Loaded, or Activated. The per-world **Data Layers Logic Operator** combines layers on one Actor: **Or** requires any active layer, **And** requires all. In a hierarchy, a child's state is the minimum of its own and its Runtime ancestors' states; Editor layers cannot be children of Runtime layers, Client/Server Only layers cannot be in hierarchies, and External layers must be roots. **Load Filter** is None (default, replicated), Client Only, or Server Only.

- Open **Window > World Partition > Data Layers Outliner**. Create an asset (**Miscellaneous > Data Layer** in the Content Browser) and then **Create New Data Layer With Asset** in the Outliner, or drag the asset in.
- Assign selected Actors from the Outliner context menu or the **Data Layers** section of Details. To auto-assign Actors, set layers as **Current** in the **Actor Editor Context**, then use **Data Layer > Apply Actor Editor Context**.
- **Partitioned Actors** (Landscape, Foliage) only receive Data Layers from the Actor Editor Context active at creation; foliage can later be moved between layers with the Foliage Move tool.

### Runtime control in Blueprint and C++

In Blueprint, use **Get Data Layer Manager** and **Set Data Layer Runtime State** with Unloaded, Loaded, or Activated. In C++:

```cpp
#include "WorldPartition/DataLayer/DataLayerManager.h"
#include "WorldPartition/DataLayer/DataLayerAsset.h"
#include "WorldPartition/DataLayer/DataLayerInstance.h"

UCLASS()
class MYGAME_API ADataLayerActivator : public AActor
{
    GENERATED_BODY()

public:
    UPROPERTY(EditInstanceOnly, Category = "Data Layers")
    TObjectPtr<UDataLayerAsset> QuestLayer;

    virtual void BeginPlay() override
    {
        Super::BeginPlay();

        // Only the server changes replicated layers; client calls are ignored and logged.
        if (!HasAuthority() || !QuestLayer)
        {
            return;
        }

        if (UDataLayerManager* Manager = UDataLayerManager::GetDataLayerManager(this))
        {
            Manager->SetDataLayerRuntimeState(QuestLayer, EDataLayerRuntimeState::Activated);
        }
    }
};
```

```blueprint
{
  "id": "data-layer",
  "graph": "Event Graph",
  "gapX": 52,
  "rowGap": 60,
  "title": "BP_DataLayerActivator: Event BeginPlay runs Switch Has Authority; on the server, Get Data Layer Manager feeds Set Data Layer Runtime State with the Quest Layer asset and the Activated state",
  "caption": "This is the Blueprint version of the C++ ADataLayerActivator. Switch Has Authority keeps the call on the server, because replicated Data Layer state changes made on clients are ignored. Set the state to Loaded to preload content without showing it, or Activated to load and show it.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"swa","type":"flow","title":"Switch Has Authority","col":1,"row":0,"inputs":["exec"],"outputs":["exec:Authority","exec:Remote"]},
    {"id":"ql","type":"variable","title":"Quest Layer","col":1,"row":0,"dy":40,"outputs":["object"]},
    {"id":"dlm","type":"pure","title":"Get Data Layer Manager","col":1,"row":0,"dy":20,"inputs":[],"outputs":["object:Return Value"]},
    {"id":"set","type":"function","title":"Set Data Layer Runtime State","subtitle":"Target is Data Layer Manager","col":2,"row":0,"inputs":["exec","object:Target","object:Data Layer Asset","enum:State=Activated","bool:Is Recursive=false"],"outputs":["exec","bool:Return Value"]}
  ],
  "links": ["bp -> swa","swa.authority -> set","dlm.returnvalue -> set.target","ql.out -> set.datalayerasset"],
  "comments": [
    {"title":"Server only · activate the quest Data Layer","nodes":["bp","swa","dlm","ql","set"],"color":"#d19a2a"}
  ]
}
```

Layers with a Client Only or Server Only filter are local to their side and are not replicated. A Sequencer **Data Layer track** drives layers per section with **Desired State** and **Preroll State** (to preload content); **Flush On Activated/Unload** waits for streaming and layers return to their previous state when a section ends.

### Data Layer performance and debugging

- Loading many Actors through a Data Layer costs roughly a new level. Preload early, hide the transition behind a cinematic, or switch in a cheap region; in Sequencer prefer Preroll State and possessable Actors over spawnables.
- Each unique combination of Runtime Data Layers on Actors in a cell creates its own streaming level; reusing assets across many layers multiplies streaming levels and degrades performance.
- Tune with **Streaming Priority** (lower number = higher priority relative to cells) and **Override Block On Slow Streaming**. On shared maps, enable **Use External Package Data Layer Instances** on WorldDataLayers.
- Debug with `wp.Runtime.DumpDataLayers`, `wp.Runtime.DebugFilterByDataLayer`, `wp.Runtime.SetDataLayerRuntimeState [state] [layer]`, and `wp.Runtime.ToggleDrawDataLayers`. If an activated layer is inactive in `DumpDataLayers`, a parent layer may be blocking it.

## World Partition vs Level Streaming

Classic **Level Streaming** still loads and unloads map files via volumes or Blueprint/C++ calls; **World Composition** is the legacy grid streamer, and Epic recommends World Partition for UE5 projects.

| Concern | World Partition | Level Streaming (sublevels) |
| --- | --- | --- |
| Structure | One persistent level; cells generated from a runtime grid | Persistent level plus hand-authored streaming levels |
| Trigger | Distance from streaming sources within the loading range | Volumes, Blueprint/C++ calls, or World Composition |
| Collaboration | One File Per Actor avoids level-file contention | Sublevel `.umap` files remain shared units |
| Runtime toggles | Data Layers, Data Layer tracks, streaming source components | Level visibility and streaming calls |
| Best fit | Large shared open worlds and live-service maps | Small/mid maps, linear chunks, hand-tuned transitions |

## Cooking, builder commandlets, and debugging

Cooking generates World Partition streaming, including the transformer stack: `UnrealEditor.exe QAGame -run=cook -targetplatform=Windows -Unversioned -map=Playground`. The builder framework (`UWorldPartitionBuilderCommandlet` / `UWorldPartitionBuilder`) automates batch work without loading the whole world at once. Shipped builders cover HLODs, the minimap, navigation, foliage, landscape, static lighting, runtime virtual textures, and actor resaving.

Debug with `wp.Runtime.ToggleDrawRuntimeHash2D`/`3D`, `wp.Runtime.OverrideRuntimeLoadingRange`, `wp.Runtime.MaxLoadingStreamingCells`, and `wp.Runtime.HLOD 0`.

## 5.9 notes and pitfalls

In 5.9, **Unreal MCP** adds a World Partition and Data Layers toolset, exposing editor-supported operations to connected agents. A fix prevents a **server crash when a Data Layer track starts during level streaming**, controllable with `MovieScene.DataLayer.SkipFlushDuringLevelStreamingUpdate`; the Data Layer track asset picker no longer lists External Data Layers from inactive Game Feature Plugins.

Avoid these recurring mistakes:

- **Multiple runtime partitions** without measuring, or **hard references** that bundle streaming and exclude Actors from transformers.
- **Too many Data Layer combinations** — every unique combination in a cell creates a streaming level.
- **Relying on the Level Blueprint** — referenced Actors become always loaded; remember Actor Editor Context for partitioned Actors.

Next: [Landscape & Foliage](doc:world/landscape-foliage), [Procedural Content Generation (PCG)](doc:world/pcg), and [Instancing & Large Worlds](doc:world/instancing-large-worlds).
