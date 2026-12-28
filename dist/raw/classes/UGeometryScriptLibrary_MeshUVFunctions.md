# UGeometryScriptLibrary_MeshUVFunctions — Unreal Engine 5.9 Class Reference

> Geometry Script library for projecting, unwrapping, scaling, and packing UV channels on dynamic meshes.

- **Module:** `GeometryScriptingCore` (`PublicDependencyModuleNames.Add("GeometryScriptingCore");`)
- **Include:** `#include "GeometryScript/MeshUVFunctions.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshUVFunctions/

## Overview

Textures need UV coordinates. This library sets UVs from planar, box, or cylinder projections, generates automatic unwraps (PatchBuilder or XAtlas), repacks UV islands, and scales or translates existing UVs. It can operate on the whole mesh or a mesh selection.

**When to use:** Use it after generating geometry so materials tile correctly, or to prepare lightmap UVs before baking a dynamic mesh to a static mesh.

## Core Functions

### SetMeshUVsFromBoxProjection

```cpp
static UDynamicMesh* SetMeshUVsFromBoxProjection(UDynamicMesh* TargetMesh, int32 UVSetIndex, FTransform BoxTransform, FGeometryScriptMeshSelection Selection, int32 MinIslandTriCount = 2, UGeometryScriptDebug* Debug = nullptr)
```

Projects UVs from a box onto the mesh, a good default for blocky or voxel-like shapes.

- `UVSetIndex (int32)`: UV channel to write (0 is the main texture channel).
- `BoxTransform (FTransform)`: Position, rotation, and scale of the projection box.
- `Selection (FGeometryScriptMeshSelection)`: Optional subset of the mesh.

**Blueprint node:** Set Mesh UVs from Box Projection

**Gotcha:** Box scale controls texture tiling: a larger box scale stretches the texture over more units.

```cpp
#include "GeometryScript/MeshUVFunctions.h"

UGeometryScriptLibrary_MeshUVFunctions::SetMeshUVsFromBoxProjection(
    Mesh, 0, FTransform(FRotator::ZeroRotator, FVector::ZeroVector, FVector(100.f)),
    FGeometryScriptMeshSelection());
```

### SetMeshUVsFromPlanarProjection

```cpp
static UDynamicMesh* SetMeshUVsFromPlanarProjection(UDynamicMesh* TargetMesh, int32 UVSetIndex, FTransform PlaneTransform, FGeometryScriptMeshSelection Selection, UGeometryScriptDebug* Debug = nullptr)
```

Projects UVs from a plane, useful for floors, walls, and flat surfaces.

- `UVSetIndex (int32)`: UV channel to write.
- `PlaneTransform (FTransform)`: Plane placement and scale.

**Blueprint node:** Set Mesh UVs from Planar Projection

**Gotcha:** Faces perpendicular to the plane get heavily stretched UVs.

```cpp
UGeometryScriptLibrary_MeshUVFunctions::SetMeshUVsFromPlanarProjection(
    FloorMesh, 0, FTransform::Identity, FGeometryScriptMeshSelection());
```

### RepackMeshUVs

```cpp
static UDynamicMesh* RepackMeshUVs(UDynamicMesh* TargetMesh, int32 UVSetIndex, FGeometryScriptRepackUVsOptions RepackOptions, UGeometryScriptDebug* Debug = nullptr)
```

Packs existing UV islands into the 0–1 UV square without overlap.

- `UVSetIndex (int32)`: UV channel to repack.
- `RepackOptions (FGeometryScriptRepackUVsOptions)`: Target resolution and gutter spacing.

**Blueprint node:** Repack Mesh UVs

**Gotcha:** Repacking needs existing islands; unwrap first if the mesh has no UVs.

```cpp
UGeometryScriptLibrary_MeshUVFunctions::RepackMeshUVs(
    Mesh, 1, FGeometryScriptRepackUVsOptions());
```
