# UHierarchicalInstancedStaticMeshComponent — Unreal Engine 5.9 Class Reference

> GPU-instanced static mesh renderer with per-cluster frustum culling and smooth per-instance LOD transitions for tens of thousands of trees, rocks, and props.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/HierarchicalInstancedStaticMeshComponent.h"`
- **Category:** Rendering, Materials, Capture & Foliage
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHierarchicalInstancedStaticMeshComponent/

## Overview

UHierarchicalInstancedStaticMeshComponent (HISM) extends UInstancedStaticMeshComponent by organizing instances into a spatial BVH cluster tree. Unlike a plain ISM—which forces all instances to share a single LOD and culls only as one giant bounding box—HISM culls off-screen clusters and smoothly swaps LODs by distance, making it ideal for dense forests, city props, and procedural worlds.

**When to use:** Use HISM instead of plain ISM whenever you render hundreds or thousands of instanced meshes spread across a large area that need distance LODs and frustum culling (or use Nanite meshes with ISM/HISM).

## Key Properties

- `bAutoRebuildTreeOnInstanceChanges` (`bool`): When true, automatically rebuilds the spatial cluster tree after adding/removing instances (disable during batch adds!).
- `InstanceStartCullDistance` (`int32`): Distance in cm where instances begin fading out.
- `InstanceEndCullDistance` (`int32`): Distance in cm beyond which instances are completely culled.

## Key Lifecycle Events

- `BuildTreeIfOutdated()`: Rebuilds the BVH cluster tree for culling and LOD selection after bulk instance edits.

## Core Functions

### AddInstances

```cpp
TArray<int32> AddInstances(const TArray<FTransform>& InstanceTransforms, bool bShouldReturnIndices, bool bWorldSpace = false, bool bUpdateNavigation = true)
```

Batch-inserts many mesh instances in a single tree update—orders of magnitude faster than calling AddInstance() in a loop.

- `InstanceTransforms`: Array of transforms for all new instances.
- `bShouldReturnIndices`: True to return the newly assigned instance indices.
- `bWorldSpace`: True if transforms are in world space, false for component-local space.
- `bUpdateNavigation`: Whether to dirty navmesh bounds around new instances.

**Blueprint node:** Add Instances

**Gotcha:** Calling AddInstance() 5,000 times with bAutoRebuildTreeOnInstanceChanges = true rebuilds the BVH 5,000 times! Always batch with AddInstances() instead.

```cpp
TArray<FTransform> RockTransforms;
RockTransforms.Reserve(2000);
for (int32 i = 0; i < 2000; ++i)
{
    RockTransforms.Emplace(FRotator(0.f, FMath::FRandRange(0.f, 360.f), 0.f), SampleTerrainPoint());
}
RockHISM->AddInstances(RockTransforms, false, true, false);
```

### RemoveInstance

```cpp
virtual bool RemoveInstance(int32 InstanceIndex)
```

Removes a single instance (e.g., a chopped tree or mined rock) by its index.

- `InstanceIndex`: Zero-based index of the instance (from FHitResult::Item).

**Blueprint node:** Remove Instance

**Gotcha:** Removing an instance swaps the LAST instance into the removed slot! If you need to remove multiple indices, sort them in DESCENDING order or use RemoveInstances(Indices).

```cpp
if (UHierarchicalInstancedStaticMeshComponent* HISM = Cast<UHierarchicalInstancedStaticMeshComponent>(Hit.GetComponent()))
{
    if (Hit.Item != INDEX_NONE)
    {
        HISM->RemoveInstance(Hit.Item);
    }
}
```

### GetInstancesOverlappingSphere

```cpp
virtual TArray<int32> GetInstancesOverlappingSphere(const FVector& Center, float Radius, bool bSphereInWorldSpace = true) const
```

Fast BVH-accelerated query returning indices of all instances overlapping a 3D sphere.

- `Center`: Sphere center position.
- `Radius`: Sphere radius in cm.
- `bSphereInWorldSpace`: True if Center is in world coordinates.

**Blueprint node:** Get Instances Overlapping Sphere

**Gotcha:** Uses the HISM's spatial tree directly, making explosion tree-clearing or building footprint flattening super fast.

```cpp
TArray<int32> Overlapped = TreeHISM->GetInstancesOverlappingSphere(BuildCenter, 450.f, true);
TreeHISM->RemoveInstances(Overlapped);
```

### BuildTreeIfOutdated

```cpp
void BuildTreeIfOutdated(bool Async, bool ForceUpdate)
```

Triggers an immediate or background rebuild of the HISM's spatial culling and LOD cluster tree.

- `Async`: True to build the BVH on a worker thread.
- `ForceUpdate`: True to rebuild even if not flagged dirty.

**Blueprint node:** N/A (C++ optimization)

**Gotcha:** If you temporarily set bAutoRebuildTreeOnInstanceChanges = false during procedural generation, call BuildTreeIfOutdated(true, false) once you finish.

```cpp
RockHISM->bAutoRebuildTreeOnInstanceChanges = true;
RockHISM->BuildTreeIfOutdated(true, false);
```
