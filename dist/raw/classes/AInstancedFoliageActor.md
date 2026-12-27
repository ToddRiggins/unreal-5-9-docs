# AInstancedFoliageActor — Unreal Engine 5.9 Class Reference

> World-partitioned container actor that owns all painted foliage HISM components and lets gameplay interact with or harvest painted trees and bushes.

- **Module:** `Foliage` (`PublicDependencyModuleNames.Add("Foliage");`)
- **Include:** `#include "InstancedFoliageActor.h"`
- **Category:** Rendering, Materials, Capture & Foliage
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AInstancedFoliageActor/

## Overview

AInstancedFoliageActor manages the UFoliageInstancedStaticMeshComponent buckets created by Unreal's Foliage Paint tool and Procedural Foliage Volumes. In World Partition levels, Unreal automatically partitions foliage into grid cells of AInstancedFoliageActors so forests stream cleanly as the player explores.

**When to use:** Use AInstancedFoliageActor when inspecting, harvesting, burning, or converting painted foliage instances into physics/destructible actors at runtime.

## Key Properties

- `FoliageInfos` (`TMap<UFoliageType*, TUniqueObj<FFoliageInfo>>`): Map of UFoliageType assets to their runtime instanced mesh components and instance metadata.

## Core Functions

### GetInstancedFoliageActorForCurrentLevel

```cpp
static AInstancedFoliageActor* GetInstancedFoliageActorForCurrentLevel(const UWorld* InWorld, bool bCreateIfNone = false)
```

Retrieves the level's AInstancedFoliageActor (optionally creating one in editor tools).

- `InWorld`: Target UWorld.
- `bCreateIfNone`: Pass false at runtime to avoid spawning empty actors.

**Blueprint node:** N/A (C++ Foliage module)

**Gotcha:** In World Partition levels there are MULTIPLE AInstancedFoliageActors (one per grid cell)—use Hit.GetComponent() on a line trace or iterate with TActorIterator<AInstancedFoliageActor> instead of assuming a single actor.

```cpp
if (UFoliageInstancedStaticMeshComponent* FoliageISM = Cast<UFoliageInstancedStaticMeshComponent>(Hit.GetComponent()))
{
    FTransform TreeXf;
    if (FoliageISM->GetInstanceTransform(Hit.Item, TreeXf, true))
    {
        FoliageISM->RemoveInstance(Hit.Item);
        GetWorld()->SpawnActor<AFallingTreeActor>(FallingTreeClass, TreeXf);
    }
}
```

### GetFoliageInfos

```cpp
const TMap<UFoliageType*, TUniqueObj<FFoliageInfo>>& GetFoliageInfos() const
```

Returns the map of all UFoliageType assets and their backing components stored inside this foliage actor.

**Blueprint node:** N/A (C++ Foliage module)

**Gotcha:** Check Pair.Value->GetComponent() for nullptr before accessing instances, as some foliage types spawn actors instead of HISMs.

```cpp
int32 TotalInstances = 0;
for (const auto& Pair : FoliageActor->GetFoliageInfos())
{
    if (UHierarchicalInstancedStaticMeshComponent* Comp = Pair.Value->GetComponent())
    {
        TotalInstances += Comp->GetInstanceCount();
    }
}
```

### FindInfo

```cpp
FFoliageInfo* FindInfo(const UFoliageType* InType)
```

Looks up the FFoliageInfo bucket (and its HISM component) for a specific UFoliageType asset.

- `InType`: The UFoliageType asset to find.

**Blueprint node:** N/A (C++ Foliage module)

**Gotcha:** Returns nullptr if that foliage type was never painted in this actor's grid cell.

```cpp
if (FFoliageInfo* Info = FoliageActor->FindInfo(PineTreeFoliageType))
{
    if (UHierarchicalInstancedStaticMeshComponent* Comp = Info->GetComponent())
    {
        TArray<int32> Burned = Comp->GetInstancesOverlappingSphere(FireCenter, FireRadius, true);
    }
}
```

### AddInstances

```cpp
static void AddInstances(UWorld* InWorld, UFoliageType* InFoliageType, const TArray<FTransform>& InTransforms)
```

Adds new foliage instances of a UFoliageType into the appropriate world/partitioned AInstancedFoliageActor.

- `InWorld`: Target UWorld.
- `InFoliageType`: Foliage type asset to spawn.
- `InTransforms`: World-space transforms for each instance.

**Blueprint node:** N/A (C++ Foliage module)

**Gotcha:** Primarily intended for editor/procedural world-building tools; for runtime-spawned foliage, prefer your own HISM component.

```cpp
AInstancedFoliageActor::AddInstances(GetWorld(), FernFoliageType, GeneratedFernTransforms);
```
