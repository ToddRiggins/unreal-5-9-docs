# UDynamicMeshComponent — Unreal Engine 5.9 Class Reference

> Modern UE 5 Geometry Scripting mesh component — supports runtime booleans, remeshing, UV projection, sculpting, and fast partial updates.

- **Module:** `GeometryFramework` (`PublicDependencyModuleNames.Add("GeometryFramework");`)
- **Include:** `#include "Components/DynamicMeshComponent.h"`
- **Category:** Splines, Decals & Dynamic Meshes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMeshComponent/

## Overview

UDynamicMeshComponent is Unreal Engine 5's modern successor to UProceduralMeshComponent. It wraps a UDynamicMesh (backed by FDynamicMesh3) and plugs directly into Geometry Script (UGeometryScriptLibrary_*), enabling boolean subtractions, extrusions, bevels, voxel remeshing, and automatic collision updates at runtime or in editor tools. Add "GeometryFramework" (and "GeometryScriptingCore" for Geometry Script) to Build.cs.

**When to use:** Use UDynamicMeshComponent whenever you want runtime boolean cuts, procedural architecture, destructible/carvable surfaces, or Geometry Script workflows.

## Key Properties

- `MeshObject` (`TObjectPtr<UDynamicMesh>`): The owned UDynamicMesh container holding the underlying FDynamicMesh3.
- `CollisionType` (`ECollisionTraceFlag`): Controls simple vs complex Chaos collision generation.
- `bEnableComplexCollision` (`bool`): Enables per-triangle complex collision queries on the dynamic mesh.

## Key Lifecycle Events

- `NotifyMeshUpdated()`: Pushes dirty geometry changes from UDynamicMesh to the GPU render proxy and collision.

## Core Functions

### GetDynamicMesh

```cpp
virtual UDynamicMesh* GetDynamicMesh() override
```

Returns the component's UDynamicMesh object so you can pass it into Geometry Script functions or edit its FDynamicMesh3 directly.

**Blueprint node:** Get Dynamic Mesh

**Gotcha:** After editing the underlying FDynamicMesh3 in C++, call NotifyMeshUpdated() (or use UDynamicMesh::EditMesh) so the viewport and collision refresh.

```cpp
if (UDynamicMesh* TargetMesh = DynamicMeshComp->GetDynamicMesh())
{
    TargetMesh->EditMesh([](FDynamicMesh3& Mesh)
    {
        // Direct FDynamicMesh3 edits here; NotifyMeshUpdated fires automatically
    });
    DynamicMeshComp->UpdateCollision(false);
}
```

### UpdateCollision

```cpp
void UpdateCollision(bool bOnlyIfPending = true)
```

Rebuilds Chaos simple/complex collision geometry to match the latest mesh edits.

- `bOnlyIfPending`: If true, only rebuilds when the mesh has been marked dirty since the last cook.

**Blueprint node:** Update Collision

**Gotcha:** Avoid calling UpdateCollision() every single frame during continuous sculpting — defer until mouse-up or throttle to ~5–10 Hz.

```cpp
DynamicMeshComp->UpdateCollision(false);
```

### ConfigureMaterialSet

```cpp
virtual void ConfigureMaterialSet(const TArray<UMaterialInterface*>& NewMaterialSet, bool bDeleteExtraSlots = true)
```

Assigns the full material array matching the mesh's polygon MaterialIDs.

- `NewMaterialSet`: Ordered list of materials indexed by triangle MaterialID.
- `bDeleteExtraSlots`: If true, trims unused trailing material slots.

**Blueprint node:** Configure Material Set

**Gotcha:** MaterialID attributes on the FDynamicMesh3 must stay within [0, NewMaterialSet.Num() - 1] or triangles fall back to the default checkerboard material.

```cpp
DynamicMeshComp->ConfigureMaterialSet({ ConcreteOuterMat, RebarInnerMat });
```

### NotifyMeshUpdated

```cpp
virtual void NotifyMeshUpdated() override
```

Marks the render proxy dirty and uploads modified vertex/triangle data to the GPU.

**Blueprint node:** Notify Mesh Updated

**Gotcha:** Geometry Script Blueprint nodes call this automatically; you only need to call it manually after direct raw FDynamicMesh3 pointer mutations.

```cpp
DynamicMeshComp->NotifyMeshUpdated();
```
