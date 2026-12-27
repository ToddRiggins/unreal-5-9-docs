# UDynamicMesh — Unreal Engine 5.9 Class Reference

> UObject wrapper around Unreal's FDynamicMesh3 half-edge triangle mesh — the core data object passed through all Geometry Script operations.

- **Module:** `GeometryFramework` (`PublicDependencyModuleNames.Add("GeometryFramework");`)
- **Include:** `#include "UDynamicMesh.h"`
- **Category:** Splines, Decals & Dynamic Meshes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMesh/

## Overview

UDynamicMesh holds a mutable FDynamicMesh3 triangle mesh with attributes (normals, UVs, polygroups, material IDs, vertex colors) and exposes thread-safe ProcessMesh/EditMesh callbacks plus Blueprint-friendly Geometry Script integration. You can pool temporary UDynamicMesh instances via UDynamicMeshPool for zero-GC runtime boolean cuts.

**When to use:** Use UDynamicMesh as the working mesh object for Geometry Script operations, procedural asset builders, or runtime mesh boolean/deform pipelines.

## Key Properties

- `MeshModifiedBPEvent` (`FOnDynamicMeshModifiedBP`): Blueprint-assignable delegate fired whenever the mesh is edited.

## Key Lifecycle Events

- `Reset()`: Clears all vertices, triangles, and attributes back to an empty mesh.

## Core Functions

### EditMesh

```cpp
void EditMesh(TFunctionRef<void(FDynamicMesh3&)> EditFunc, EDynamicMeshChangeType ChangeType = EDynamicMeshChangeType::GeneralEdit, EDynamicMeshAttributeChangeFlags ChangeFlags = EDynamicMeshAttributeChangeFlags::Unknown, bool bDeferChangeEvents = false)
```

Safely mutates the internal FDynamicMesh3 inside a lambda and automatically broadcasts mesh-changed notifications.

- `EditFunc`: Lambda receiving mutable FDynamicMesh3& reference.
- `ChangeType`: Hint describing what changed (GeneralEdit, DeformEdit, AttributeEdit) for faster GPU updates.
- `ChangeFlags`: Bitmask of modified attributes.
- `bDeferChangeEvents`: If true, suppresses immediate component notifications until batched edits finish.

**Blueprint node:** C++ only

**Gotcha:** Pass EDynamicMeshChangeType::DeformEdit when only moving vertex positions — it avoids rebuilding the entire index buffer on the GPU.

```cpp
DynMesh->EditMesh([Time](FDynamicMesh3& Mesh)
{
    for (int32 Vid : Mesh.VertexIndicesItr())
    {
        FVector3d Pos = Mesh.GetVertex(Vid);
        Pos.Z += FMath::Sin(Pos.X * 0.05 + Time) * 10.0;
        Mesh.SetVertex(Vid, Pos);
    }
}, EDynamicMeshChangeType::DeformEdit);
```

### ProcessMesh

```cpp
void ProcessMesh(TFunctionRef<void(const FDynamicMesh3&)> ProcessFunc) const
```

Reads the internal FDynamicMesh3 safely via a const lambda without triggering dirty/rebuild events.

- `ProcessFunc`: Lambda receiving const FDynamicMesh3& for read-only inspection.

**Blueprint node:** C++ only

**Gotcha:** Prefer ProcessMesh() over EditMesh() whenever you are only querying bounds, vertex counts, or ray intersections.

```cpp
int32 TriCount = 0;
DynMesh->ProcessMesh([&TriCount](const FDynamicMesh3& Mesh)
{
    TriCount = Mesh.TriangleCount();
});
```

### Reset

```cpp
UDynamicMesh* Reset()
```

Empties all geometry and attributes from the mesh so it can be rebuilt cleanly from scratch.

**Blueprint node:** Reset

**Gotcha:** Resetting a UDynamicMesh reuses its allocated object without creating GC pressure — ideal for Construction Script rebuilds.

```cpp
DynamicMeshComp->GetDynamicMesh()->Reset();
```

### GetTriangleCount

```cpp
int32 GetTriangleCount() const
```

Returns the current number of triangles stored in the mesh.

**Blueprint node:** Get Triangle Count

**Gotcha:** Quick way to verify a boolean operation did not produce an empty mesh before cooking collision.

```cpp
if (DynMesh->GetTriangleCount() > 0)
{
    DynamicMeshComp->UpdateCollision(false);
}
```
