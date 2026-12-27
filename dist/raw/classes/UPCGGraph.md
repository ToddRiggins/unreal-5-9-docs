# UPCGGraph — Unreal Engine 5.9 Class Reference

> The reusable Procedural Content Generation node-graph asset that defines samplers, filters, boolean operations, and mesh/actor spawners.

- **Module:** `PCG` (`PublicDependencyModuleNames.Add("PCG");`)
- **Include:** `#include "PCGGraph.h"`
- **Category:** World Partition & PCG
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPCGGraph/

## Overview

UPCGGraph stores the node topology (Input, Surface Sampler, Density Filter, Bounds Modifier, Static Mesh Spawner, Subgraphs, and exposed Graph Parameters) evaluated by UPCGComponent. Designers can create lightweight UPCGGraphInstance overrides with different parameters without duplicating the graph.

**When to use:** Reference UPCGGraph (or UPCGGraphInterface) as a UPROPERTY on Biome Data Assets, World Spawners, or Editor Tools to drive procedural level building.

## Key Properties

- `bLandscapeUsesMetadata` (`bool`): Enables sampling Landscape layer weights as PCG point attributes.
- `bUseHierarchicalGeneration` (`bool`): Splits graph execution across multiple World Partition grid sizes (large trees vs small pebbles).

## Key Lifecycle Events

- `GetInputNode() / GetOutputNode()`: Returns the entry and exit nodes of the PCG graph topology.

## Core Functions

### GetNodes

```cpp
const TArray<UPCGNode*>& GetNodes() const
```

Returns all nodes currently inside this PCG Graph for editor inspection or procedural graph validation.

**Blueprint node:** C++ / Editor Utility

**Gotcha:** Never mutate graph nodes at runtime in packaged builds; use UPCGGraphInstance parameter overrides instead.

```cpp
if (UPCGGraph* Graph = PCGComp->GetGraph())
{
    UE_LOG(LogTemp, Log, TEXT("PCG Graph %s has %d nodes"), *Graph->GetName(), Graph->GetNodes().Num());
}
```

### AddNodeOfType

```cpp
UPCGNode* AddNodeOfType(TSubclassOf<UPCGSettings> InSettingsClass, UPCGSettings*& DefaultNodeSettings)
```

Programmatically adds a new node of the specified UPCGSettings subclass into the graph (used in Editor tools).

- `InSettingsClass`: Subclass of UPCGSettings (e.g., UPCGStaticMeshSpawnerSettings::StaticClass()).
- `DefaultNodeSettings`: Out pointer to the newly created settings object so you can configure its properties.

**Blueprint node:** Editor Utility / C++

**Gotcha:** Wrap programmatic graph edits in Modify() so Unreal's undo/redo and asset dirtying work properly.

```cpp
UPCGSettings* NewSettings = nullptr;
UPCGNode* SpawnerNode = Graph->AddNodeOfType(UPCGStaticMeshSpawnerSettings::StaticClass(), NewSettings);
```

### AddEdge

```cpp
UPCGNode* AddEdge(UPCGNode* From, const FName& FromPinLabel, UPCGNode* To, const FName& ToPinLabel)
```

Connects an output pin on one PCG node to an input pin on another node.

- `From`: Upstream source node.
- `FromPinLabel`: Output pin name (often PCGPinConstants::DefaultOutputLabel).
- `To`: Downstream target node.
- `ToPinLabel`: Input pin name (often PCGPinConstants::DefaultInputLabel).

**Blueprint node:** Editor Utility / C++

**Gotcha:** Pin labels are case-sensitive FNames; use PCGPinConstants when connecting default In/Out pins.

```cpp
Graph->AddEdge(Graph->GetInputNode(), TEXT("In"), MyNode, TEXT("In"));
```

### IsHierarchicalGenerationEnabled

```cpp
bool IsHierarchicalGenerationEnabled() const
```

Returns true if the graph uses multi-grid Hierarchical Generation for large open worlds.

**Blueprint node:** C++ Helper

**Gotcha:** Hierarchical Generation requires Partitioned PCG Components and World Partition to stream grid cells efficiently.

```cpp
const bool bHiGen = Graph->IsHierarchicalGenerationEnabled();
```
