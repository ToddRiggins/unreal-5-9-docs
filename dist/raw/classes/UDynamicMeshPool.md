# UDynamicMeshPool — Unreal Engine 5.9 Class Reference

> Pool of reusable UDynamicMesh objects that avoids repeated allocation during frequent mesh operations.

- **Module:** `GeometryFramework` (`PublicDependencyModuleNames.Add("GeometryFramework");`)
- **Include:** `#include "UDynamicMesh.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMeshPool/

## Overview

Creating and destroying UDynamicMesh UObjects every frame adds garbage-collection pressure. UDynamicMeshPool keeps a list of spare meshes: RequestMesh() hands one out (reset to empty), and ReturnMesh() puts it back for reuse. ADynamicMeshActor and geometry tools use it internally for temporary "tool" meshes.

**When to use:** Use a pool when you generate or cut meshes repeatedly, for example every time a player carves terrain or a weapon slices a prop.

## Key Properties

- `CachedMeshes` (`TArray<TObjectPtr<UDynamicMesh>>`): Meshes currently available in the pool.
- `AllCreatedMeshes` (`TArray<TObjectPtr<UDynamicMesh>>`): Every mesh the pool has created, kept referenced so GC does not collect them.

## Core Functions

### RequestMesh

```cpp
UDynamicMesh* RequestMesh()
```

Returns an empty UDynamicMesh from the pool, allocating a new one if the pool is empty.

**Blueprint node:** Request Mesh

**Gotcha:** The returned mesh is reset, so do not expect previous contents to survive.

```cpp
UDynamicMesh* Cutter = MeshPool->RequestMesh();
UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendBox(
    Cutter, FGeometryScriptPrimitiveOptions(), FTransform::Identity, 50.f, 50.f, 200.f);
```

### ReturnMesh

```cpp
void ReturnMesh(UDynamicMesh* Mesh)
```

Gives a previously requested mesh back to the pool.

- `Mesh (UDynamicMesh*)`: A mesh that was returned by RequestMesh().

**Blueprint node:** Return Mesh

**Gotcha:** Only return meshes that came from this pool.

```cpp
MeshPool->ReturnMesh(Cutter);
Cutter = nullptr;
```

### FreeAllMeshes

```cpp
void FreeAllMeshes()
```

Drops all pooled meshes so garbage collection can reclaim them.

**Blueprint node:** Free All Meshes

**Gotcha:** Call this when leaving a level or finishing a tool, not while meshes are still checked out.

```cpp
if (MeshPool)
{
    MeshPool->FreeAllMeshes();
}
```
