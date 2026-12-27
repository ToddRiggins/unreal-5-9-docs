# UInstancedStaticMeshComponent — Unreal Engine 5.9 Class Reference

> Renders thousands of copies of a single Static Mesh in one GPU draw call, with per-instance transforms and custom float data.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/InstancedStaticMeshComponent.h"`
- **Category:** Splines, Decals & Dynamic Meshes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInstancedStaticMeshComponent/

## Overview

UInstancedStaticMeshComponent (ISM) batches many identical Static Meshes (trees, rocks, fence posts, bullets, voxel blocks) into a single GPU-instanced draw call. With Nanite enabled in UE 5.9, ISM handles per-instance culling and LOD automatically without needing HISM. You can also pass per-instance float values (color tint, wear, emissive glow) straight to the material via SetCustomDataValue().

**When to use:** Use UInstancedStaticMeshComponent whenever you need dozens to tens of thousands of repeated static props, foliage, tiles, or modular parts with minimal draw calls.

## Key Properties

- `NumCustomDataFloats` (`int32`): Number of extra per-instance float values accessible in Materials via the PerInstanceCustomData node.
- `InstanceStartCullDistance` (`int32`): Distance (cm) at which instances begin fading/culling out.
- `InstanceEndCullDistance` (`int32`): Distance (cm) beyond which all instances are culled (0 = no distance cull).

## Key Lifecycle Events

- `MarkRenderStateDirty()`: Triggers GPU instance buffer upload after batched transforms/custom data updates.

## Core Functions

### AddInstance

```cpp
virtual int32 AddInstance(const FTransform& InstanceTransform, bool bWorldSpace = false)
```

Adds a new mesh instance and returns its zero-based instance index.

- `InstanceTransform`: Transform of the new instance.
- `bWorldSpace`: If true, InstanceTransform is interpreted in world space rather than component-local space.

**Blueprint node:** Add Instance

**Gotcha:** When adding thousands of instances at once, use AddInstances(TArray<FTransform>, ...) instead of calling AddInstance() in a loop for much faster buffer allocation.

```cpp
AsteroidISM->NumCustomDataFloats = 1;
for (int32 i = 0; i < 500; ++i)
{
    FTransform Xf(FRotator(FMath::FRand() * 360.f, FMath::FRand() * 360.f, 0.f),
                  FMath::VRand() * 8000.f,
                  FVector(FMath::FRandRange(0.5f, 2.5f)));
    const int32 Idx = AsteroidISM->AddInstance(Xf, true);
    AsteroidISM->SetCustomDataValue(Idx, 0, FMath::FRand(), false);
}
AsteroidISM->MarkRenderStateDirty();
```

### UpdateInstanceTransform

```cpp
virtual bool UpdateInstanceTransform(int32 InstanceIndex, const FTransform& NewInstanceTransform, bool bWorldSpace = false, bool bMarkRenderStateDirty = false, bool bTeleport = false)
```

Moves, rotates, or scales an existing instance by index.

- `InstanceIndex`: Index of the instance to update.
- `NewInstanceTransform`: New transform.
- `bWorldSpace`: True if NewInstanceTransform is in world space.
- `bMarkRenderStateDirty`: Set false inside loops and true only on the final update.
- `bTeleport`: If true, skips physics velocity calculation for the move.

**Blueprint node:** Update Instance Transform

**Gotcha:** Leaving bMarkRenderStateDirty = true inside a per-frame loop over 1,000 instances stalls the render thread; pass false and call MarkRenderStateDirty() once after the loop.

```cpp
for (int32 i = 0; i < CrystalISM->GetInstanceCount(); ++i)
{
    FTransform Xf;
    CrystalISM->GetInstanceTransform(i, Xf, true);
    Xf.AddToTranslation(FVector(0, 0, FMath::Sin(Time + i) * 0.5f));
    CrystalISM->UpdateInstanceTransform(i, Xf, true, false, true);
}
CrystalISM->MarkRenderStateDirty();
```

### RemoveInstance

```cpp
virtual bool RemoveInstance(int32 InstanceIndex)
```

Removes an instance from the component.

- `InstanceIndex`: Index of the instance to remove.

**Blueprint node:** Remove Instance

**Gotcha:** RemoveInstance() uses swap-remove internally — the last instance moves into InstanceIndex! Remove indices in descending order (or use RemoveInstances()) when deleting multiple.

```cpp
if (Hit.Component == OreISM && Hit.Item != INDEX_NONE)
{
    OreISM->RemoveInstance(Hit.Item);
}
```

### SetCustomDataValue

```cpp
bool SetCustomDataValue(int32 InstanceIndex, int32 CustomDataIndex, float CustomDataValue, bool bMarkRenderStateDirty = false)
```

Writes a per-instance float readable in the Material Graph via PerInstanceCustomData.

- `InstanceIndex`: Target instance index.
- `CustomDataIndex`: Zero-based float slot (< NumCustomDataFloats).
- `CustomDataValue`: Float value passed to the shader.
- `bMarkRenderStateDirty`: Set true on the last call to flush to GPU.

**Blueprint node:** Set Custom Data Value

**Gotcha:** You must set NumCustomDataFloats > CustomDataIndex BEFORE adding instances, otherwise SetCustomDataValue silently returns false.

```cpp
TileISM->SetCustomDataValue(HoveredTileIndex, 0, 1.0f, true);
```
