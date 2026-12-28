# UGeometryScriptLibrary_MeshVoxelFunctions — Unreal Engine 5.9 Class Reference

> Geometry Script functions that rebuild a dynamic mesh through voxels: solidify (voxel wrap) and morphology (offset, dilate, contract).

- **Module:** `GeometryScriptingCore` (`PublicDependencyModuleNames.Add("GeometryScriptingCore");`)
- **Include:** `#include "GeometryScript/MeshVoxelFunctions.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshVoxelFunctions/

## Overview

UGeometryScriptLibrary_MeshVoxelFunctions converts a mesh into a voxel grid (a signed distance field) and back into a mesh. Apply Mesh Solidify (Voxel Wrap) replaces the mesh with a watertight voxelized approximation, which is great for cleaning messy or self-intersecting geometry. Apply Mesh Morphology offsets the surface outward or inward, closing gaps or shrinking the shape. This is close to voxel remeshing in sculpting tools and useful for voxel-built models exported from editors.

**When to use:** Enable the Geometry Script plugin. Use these functions on a UDynamicMesh to make a watertight version of a model, merge overlapping parts into one shell, or thicken or shrink a shape.

## Core Functions

### ApplyMeshSolidify

```cpp
static UDynamicMesh* ApplyMeshSolidify(UDynamicMesh* TargetMesh, FGeometryScriptSolidifyOptions Options, UGeometryScriptDebug* Debug = nullptr)
```

Replaces the mesh with a voxelized-and-meshed approximation (VoxWrap).

- `TargetMesh (UDynamicMesh*)`: Mesh to rebuild.
- `Options (FGeometryScriptSolidifyOptions)`: Grid resolution, voxel size, and smoothing options.

**Blueprint node:** Apply Mesh Solidify (Voxel Wrap)

**Gotcha:** Higher grid resolution keeps more detail but costs more memory and time.

```cpp
#include "GeometryScript/MeshVoxelFunctions.h"

void SolidifyVoxelModel(UDynamicMesh* Mesh)
{
    FGeometryScriptSolidifyOptions Options;
    Options.GridParameters.SizeMethod = EGeometryScriptGridSizingMethod::GridResolution;
    Options.GridParameters.GridResolution = 128;
    UGeometryScriptLibrary_MeshVoxelFunctions::ApplyMeshSolidify(Mesh, Options);
}
```

### ApplyMeshMorphology

```cpp
static UDynamicMesh* ApplyMeshMorphology(UDynamicMesh* TargetMesh, FGeometryScriptMorphologyOptions Options, UGeometryScriptDebug* Debug = nullptr)
```

Replaces the mesh with an SDF-based offset mesh (VoxOffset): dilate, contract, close, or open.

- `TargetMesh (UDynamicMesh*)`: Mesh to modify.
- `Options (FGeometryScriptMorphologyOptions)`: Operation type, distance, and grid settings.

**Blueprint node:** Apply Mesh Morphology (Voxel Offset)

**Gotcha:** Large offsets can remove thin details.

```cpp
FGeometryScriptMorphologyOptions Morph;
Morph.Operation = EGeometryScriptMorphologicalOpType::Dilate;
Morph.Distance = 2.0f;
UGeometryScriptLibrary_MeshVoxelFunctions::ApplyMeshMorphology(Mesh, Morph);
```
