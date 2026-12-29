---
title: "Instancing & Large Worlds"
description: "Optimize repeated geometry in UE 5.9 with ISM and HISM components, per-instance custom data, culling, LODs, Nanite, and Large World Coordinates for huge maps."
section: world
order: 4
level: Intermediate
tags: [instancing, ism, hism, large-world-coordinates, performance, nanite, world-partition]
updated: "2026-12-28"
official:
  - title: "Instanced Static Mesh Component in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/instanced-static-mesh-component-in-unreal-engine?application_version=5.9"
  - title: "Large World Coordinates in Unreal Engine 5"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/large-world-coordinates-in-unreal-engine-5?application_version=5.9"
  - title: "Large World Coordinates Project Conversion Guidelines in Unreal Engine 5"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/large-world-coordinates-project-conversion-guidelines-in-unreal-engine-5?application_version=5.9"
---

Large worlds repeat geometry thousands of times: walls, props, rocks, trees, and roadside objects. Every separate Static Mesh Actor adds transform updates, draw calls, and UObject memory, so UE5 provides **instanced static mesh components** to render many copies of one mesh through one component. Large worlds also push coordinates far from the origin; **Large World Coordinates (LWC)** make core types such as `FVector` double precision, and C++ and shaders must respect the float/double split.

## ISM vs HISM

An **Instanced Static Mesh (ISM)** component holds instances of one Static Mesh asset. Instances share the component's material, collision, shadows, and other component-level properties; each stores its own transform and optional custom data. An ISM collapses draw calls and memory — a GPU primitive costs roughly ten times more than an instance (672 versus 64 bytes for 200 non-Nanite books).

A **Hierarchical Instanced Static Mesh (HISM)** adds a static cluster hierarchy to accelerate culling and LOD selection for large sets of instances. Traditionally HISM applied LODs per instance while ISM applied LODs to the component's bounds; ISM components can now use per-instance LODs too. Choose by behavior:

| Consideration | ISM (`UInstancedStaticMeshComponent`) | HISM (`UHierarchicalInstancedStaticMeshComponent`) |
| --- | --- | --- |
| Culling / LOD | No static hierarchy; culls and LODs per instance on the GPU, which can be costly on low-end platforms | Static hierarchy accelerates culling and LOD for thousands of static instances |
| Best count | Small/medium sets, dynamic instances, Nanite content | Thousands of static instances that never move |
| Moving instances | Safe to update transforms | Non-static or moving instances can cause errors |
| LOD behavior | Per-instance LOD support | LODs change in groups; best where individual LOD matters little (few triangles) |
| Nanite | **Always choose ISM for Nanite-only projects** since Nanite has its own culling and LOD | Use HISM when Nanite meshes coexist with non-Nanite fallback meshes |

Related systems: **Dynamic Instancing**, **Nanite**, **PCG**, and **Niagara**.

## Creating ISMs in the editor

| Workflow | Result |
| --- | --- |
| **Actor > Merge Actors > Merge Actors Settings > Batch** | Groups selected Static Mesh Actors into ISM components, one per unique mesh asset |
| **Foliage Mode** (Static Mesh Foliage) | Paints instances batched into HISM clusters |
| **Level > Create Packed Level Actor** | Builds a Blueprint prefab whose meshes group into a HISM |
| **Modeling Mode > Harvest Instances** | Batches selected Static Mesh Actors into an ISM or HISM |
| **Modeling Mode > Pattern Tool** | Tiles meshes along lines, grids, or circles with jitter; can output an ISM |
| **ISM Editor** (Modeling Mode > XForm) | Selects, transforms, adds, replaces, and removes ISM instances; replacing with a new mesh adds a second component |
| **Blueprint Actor** | Add an Instanced or Hierarchical Instanced component, assign the mesh, and add instances in Details or at runtime |
| **World Partition Runtime Cell Transformer ISM** | Merges eligible static mesh Actors per cell when streaming is generated |

When you batch multiple unique static meshes in one Actor, Unreal creates one ISM component per unique mesh.

## Driving ISM components from code

### The C++ way

`UInstancedStaticMeshComponent` is in the Engine module (`#include "Components/InstancedStaticMeshComponent.h"`). Key Blueprint-callable API in 5.9:

| Method | Notes |
| --- | --- |
| `int32 AddInstance(const FTransform& InstanceTransform, bool bWorldSpace = false)` | Adds one instance, returns its index |
| `TArray<int32> AddInstances(const TArray<FTransform>& InstanceTransforms, bool bShouldReturnIndices, bool bWorldSpace = false, bool bUpdateNavigation = true)` | Batch add; set `bWorldSpace` to place in world space |
| `bool UpdateInstanceTransform(int32 InstanceIndex, const FTransform& NewInstanceTransform, bool bWorldSpace = false, bool bMarkRenderStateDirty = false, bool bTeleport = false)` | Moves one instance |
| `bool BatchUpdateInstancesTransforms(int32 StartInstanceIndex, const TArray<FTransform>& NewTransforms, bool bWorldSpace = false, bool bMarkRenderStateDirty = false, bool bTeleport = false)` | Updates a contiguous range; `BatchUpdateInstancesTransform` repeats one transform across a range |
| `bool RemoveInstance(int32 InstanceIndex)` / `bool RemoveInstances(const TArray<int32>& InstancesToRemove)` | Removes instances; indices shift, so track your mapping or use the ID API |
| `void ClearInstances()` / `int32 GetInstanceCount() const` / `bool IsValidInstance(int32) const` | Clear, count, validate |
| `void SetNumCustomDataFloats(int32 InNumCustomDataFloats)` / `bool SetCustomDataValue(int32 InstanceIndex, int32 CustomDataIndex, float CustomDataValue, bool bMarkRenderStateDirty = false)` | Set floats per instance, then write one custom float |
| `void SetCullDistances(int32 StartCullDistance, int32 EndCullDistance)` | Per-component cull/fade distances; `PreAllocateInstancesMemory` reserves memory before batch adds |

For runtime instances that live across removals, the ID-based API (`AddInstanceById`, `AddInstancesById`, `SetCustomDataValueById`, `UpdateInstanceTransformById`, `RemoveInstancesById`) returns `FPrimitiveInstanceId` handles that stay valid as the backing array changes.

**`MyPropScatterComponent.h`**

```cpp
// MyPropScatterComponent.h
#pragma once

#include "CoreMinimal.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "MyPropScatterComponent.generated.h"

UCLASS(ClassGroup = (Custom), meta = (BlueprintSpawnableComponent))
class MYGAME_API UMyPropScatterComponent : public UInstancedStaticMeshComponent
{
    GENERATED_BODY()

public:
    UMyPropScatterComponent();

    UFUNCTION(BlueprintCallable, Category = "Scatter")
    void ScatterAlongLine(const FVector& Start, const FVector& End, int32 Count, int32 Seed);
};
```

**`MyPropScatterComponent.cpp`**

```cpp
// MyPropScatterComponent.cpp
#include "MyPropScatterComponent.h"

UMyPropScatterComponent::UMyPropScatterComponent()
{
    SetNumCustomDataFloats(2); // color variation and wind phase
}

void UMyPropScatterComponent::ScatterAlongLine(const FVector& Start, const FVector& End, int32 Count, int32 Seed)
{
    if (!GetStaticMesh() || Count <= 0)
    {
        return;
    }

    const FVector Step = (End - Start) / FMath::Max(1, Count - 1);
    FRandomStream Random(Seed);

    TArray<FTransform> Transforms;
    Transforms.Reserve(Count);
    for (int32 Index = 0; Index < Count; ++Index)
    {
        const float S = Random.FRandRange(0.8f, 1.2f);
        const FRotator Rotation(0.0, Random.FRandRange(0.0f, 360.0f), 0.0);
        Transforms.Add(FTransform(Rotation, Start + Step * Index, FVector(S, S, S)));
    }

    ClearInstances();
    SetNumCustomDataFloats(2);
    AddInstances(Transforms, /*bShouldReturnIndices*/ false, /*bWorldSpace*/ true);

    for (int32 Index = 0; Index < Transforms.Num(); ++Index)
    {
        SetCustomDataValue(Index, 0, Random.FRandRange(0.0f, 1.0f), false);
        SetCustomDataValue(Index, 1, Random.FRandRange(0.0f, 1.0f), true); // mark dirty once
    }
}
```

Prefer `AddInstances` and `BatchUpdateInstancesTransforms` over loops of single-instance calls for large sets, and avoid structural changes inside `Tick`.

### The Blueprint way

Add an **Instanced Static Mesh** or **Hierarchical Instanced Static Mesh** component to a Blueprint Actor, assign the **Static Mesh**, then:

1. Call **Add Instance** (enable **World Space** for world transforms) or **Add Instances**, keeping returned indices if you need to update or remove instances later.
2. Call **Set Num Custom Data Floats** before **Set Custom Data Value**.
3. Use **Update Instance Transform** / **Batch Update Instances Transforms** for movement and **Remove Instance** / **Clear Instances** to delete.
4. Use **Get Instance Count**, **Is Valid Instance**, and **Set Cull Distances** for bookkeeping and fading.

## Custom data and materials

Two data channels reach materials without creating a Dynamic Material Instance per mesh:

- **Custom Primitive Data** stores extra floats on the primitive, shared by the whole ISM component.
- **Per Instance Custom Data** stores floats per instance. Set `NumCustomDataFloats`, write values with `SetCustomDataValue`, and read them in the material with the **PerInstanceCustomData** expression (`UMaterialExpressionPerInstanceCustomData`) at the matching data index.

Use custom data for tint, wind phase, or deterministic replacements for `Material Per Instance Random` (Epic's docs point to a deterministic replacement tutorial for nDisplay). Keeping the material shared preserves batching; per-instance material instances defeat much of the benefit. Pack variation into channels — the per-instance float budget is small.

## Culling, LODs, lighting, and Nanite

| Topic | Behavior and guidance |
| --- | --- |
| **Distance culling** | `SetCullDistances(Start, End)`. Foliage exposes End/Start Cull Distance plus the **PerInstanceFadeAmount** node; Nanite meshes ignore cull distance and fading |
| **Culling / LODs** | ISM culls and LODs on the GPU and supports per-instance LODs; HISM's static hierarchy accelerates culling and changes LOD per cluster. `SetLODDistanceScale` biases switching; Nanite owns its LOD and culling |
| **Lighting** | Dynamic lighting (Lumen, Nanite) avoids static-lightmap constraints. With Lightmass, instances need a valid unique **Light Map Coordinate Index** and lightmap resolution small enough that a cluster's shadow maps tile within 4096 × 4096, or instances can render black |
| **Shadows / collision** | Component-level and shared by all instances; test physics cost on dense sets |
| **Nanite** | ISM and HISM can reference Nanite meshes; choose ISM for Nanite-only projects and HISM when mixing Nanite with fallback meshes |

Foliage Mode's Static Mesh Foliage renders as HISM clusters, following HISM cluster LOD and culling plus material-driven fading.

## Foliage vs ISM vs HISM vs PCG

| Tool | Best for | How it batches | Watch out for |
| --- | --- | --- | --- |
| **Foliage Mode** | Hand-painted vegetation and rocks | HISM clusters; own 256 m instanced foliage grid in World Partition | Nanite ignores cull/fade; cluster LOD; Actor Foliage is not instanced |
| **ISM component** | Props, architecture, runtime-added or moving instances, Nanite meshes | One component per mesh; per-instance transforms and custom data | No static hierarchy; GPU cull/LOD cost; component-level material/collision |
| **HISM component** | Thousands of static instances with complex LODs or fallback meshes | Static cluster hierarchy over ISM | Moving instances cause errors; group LOD changes |
| **PCG Graph** | Rule-based scatter, slope/density filters, spline roads, runtime generation | Static Mesh Spawner outputs instanced meshes; Spawn Actor for gameplay Actors | Partition and budget generation; runtime needs sources and radii |
| **Packed Level Actor / Merge Actors** | Reusable prefabs, or baking a single mesh asset | Packed Level Actor auto-groups into HISM; Merge Mesh produces one asset | Merged meshes lose per-instance editability |
| **WP Runtime Cell Transformer ISM** | Automatic per-cell batching | Merges static mesh Actors into ISMs during streaming generation | Blueprint-logic and referenced Actors are not transformed |

## Large World Coordinates (LWC)

UE5's default math types are double-precision variants with explicit single-precision counterparts:

| Default (double) | Float variant | Double variant |
| --- | --- | --- |
| `FVector` | `FVector3f` | `FVector3d` |
| `FVector2D` | `FVector2f` | `FVector2d` |
| `FVector4` | `FVector4f` | `FVector4d` |
| `FRotator` | `FRotator3f` | `FRotator3d` |
| `FTransform` | `FTransform3f` | `FTransform3d` |
| `FBox` | `FBox3f` | `FBox3d` |
| `FMatrix` | `FMatrix44f` | `FMatrix44d` |
| `FQuat` | `FQuat4f` | `FQuat4d` |
| `FPlane` | `FPlane4f` | `FPlane4d` |

Use the default alias types (`FVector`, not `FVector3d`) and fall back to explicit width variants only when required. Conversions between variants must be explicit:

```cpp
FVector WorldLocation = GetActorLocation();        // double components in UE5
FVector3f RenderCopy(WorldLocation);              // explicit narrowing
float Narrow = (float)WorldLocation.X;            // avoid: precision loss far from origin
FVector::FReal Delta = WorldLocation.X - OtherActor->GetActorLocation().X; // tracks double/float
```

- **World size**: UE5's default `WORLD_MAX` is about 88 million kilometers, with world-bounds checks enabled (the legacy ~21 km limit requires changing `UE_USE_UE4_WORLD_MAX` and recompiling). Blueprint Float pins are precision-aware; C++ `float` and `double` are distinct, and a Blueprint-accessible `float` parameter narrows values, so audit exposed world-coordinate functions.
- **Shaders have no doubles**: use float variants instead of `FVector`/`FMatrix` for `SHADER_PARAMETER`. On the GPU, LWC uses the **DoubleFloat** library (`FDFVector3`, `FDFMatrix`, `DFMultiply`, `DFTransformToTranslatedWorld`) or older `FLWC*` tile-offset types. Prefer translated world space (`PrimaryView.LocalToTranslatedWorld`); material nodes reading world position can set **World Position Origin Type** to Camera Relative World Position.
- **Niagara** stores particle positions as a `Position` type with tile information; custom HLSL and modules assuming `float3` world positions may need conversion helpers.
- **Serialization/casting**: handle the LWC archive version when bulk-serializing variant structs, and enable `UnsafeTypeCastWarningLevel = WarningLevel.Warning` in `Build.cs` to surface narrowing casts.

**LWC and World Partition cell sizing.** LWC keeps distant coordinates accurate, but streaming still depends on World Partition sizing. The default Runtime Hash Set main partition uses **12,800 cm** cells and a **25,600 cm** loading range on a Loose Hierarchical Grid that doubles cell size per level. Actors land on the lowest grid level whose cell fits their largest bound dimension, so landmarks occupy large, long-lived cells while props stay cheap. Tune cell size and loading range for very large worlds ([World Partition, Streaming & Data Layers](doc:world/world-partition)), keep world positions in `FVector`, and use `FVector3f` only for GPU-facing or local-space data.

:::warning Common instancing traps
Changing a material on an ISM changes every instance — split components or use custom data. Never move thousands of HISM instances, and never store world coordinates in `float` or `FVector3f` variables: precision loss appears only far from the origin.
:::

## Performance checklist

- Use HISM for thousands of static instances and ISM for Nanite-only, small, or dynamic sets; batch adds/transforms and preallocate; keep materials shared and use custom data; track indices or `FPrimitiveInstanceId`; let the WP Runtime Cell Transformer ISM and PCG's Static Mesh Spawner produce instanced output; audit LWC conversions.

Related: [Procedural Content Generation (PCG)](doc:world/pcg), [Landscape & Foliage](doc:world/landscape-foliage), [Nanite Virtualized Geometry](doc:rendering/nanite), and [World Partition, Streaming & Data Layers](doc:world/world-partition).
