# UMorphTarget — Unreal Engine 5.9 Class Reference

> Stores per-vertex deltas for one morph target, or blend shape, on a skeletal mesh, including LOD data.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/MorphTarget.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMorphTarget/

## Overview

UMorphTarget holds vertex position and normal deltas for a blend shape such as a facial expression. Each morph target belongs to a skeletal mesh and can have data per LOD. At runtime, USkeletalMeshComponent drives morph weights. Morph targets deform vertices; pose assets move bones.

**When to use:** Use morph targets for blend-shape deformation, especially faces. Use pose assets or animation sequences when the change is skeletal.

## Key Properties

- `BaseSkelMesh` (`TObjectPtr<USkeletalMesh>`): Skeletal mesh this morph target belongs to.

## Core Functions

### GetMorphTargetDeltas

```cpp
virtual TConstArrayView<FMorphTargetDelta> GetMorphTargetDeltas(int32 LODIndex) const
```

Returns the vertex deltas for one LOD.

- `LODIndex (int32)`: LOD to read.

**Blueprint node:** C++ only

**Gotcha:** Check HasDataForLOD first; some LODs have no morph data.

```cpp
#include "Animation/MorphTarget.h"

if (MorphTarget->HasDataForLOD(0))
{
    TConstArrayView<FMorphTargetDelta> Deltas = MorphTarget->GetMorphTargetDeltas(0);
}
```

### HasDataForLOD

```cpp
virtual bool HasDataForLOD(int32 LODIndex) const
```

Returns whether this morph target has deltas for a LOD.

- `LODIndex (int32)`: LOD to test.

**Blueprint node:** C++ only

**Gotcha:** A morph can exist on LOD 0 and be missing on lower LODs.

```cpp
if (!MorphTarget->HasDataForLOD(LODIndex))
{
    return;
}
```

### GetNumDeltasForLOD

```cpp
virtual int32 GetNumDeltasForLOD(int32 LODIndex) const
```

Returns the number of vertex deltas stored for a LOD.

- `LODIndex (int32)`: LOD to query.

**Blueprint node:** C++ only

**Gotcha:** This counts affected vertices, not every vertex in the mesh.

```cpp
const int32 DeltaCount = MorphTarget->GetNumDeltasForLOD(0);
```
