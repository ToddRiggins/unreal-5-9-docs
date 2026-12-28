# UGeometryScriptLibrary_RemeshingFunctions — Unreal Engine 5.9 Class Reference

> Geometry Script remeshing functions that rebuild a dynamic mesh with evenly sized, well-shaped triangles.

- **Module:** `GeometryScriptingCore` (`PublicDependencyModuleNames.Add("GeometryScriptingCore");`)
- **Include:** `#include "GeometryScript/MeshRemeshFunctions.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_RemeshingFunctions/

## Overview

Remeshing replaces the triangles of a mesh with a new triangulation while keeping the shape. Uniform remeshing makes triangles roughly the same size, which helps deformation, simulation, and further editing. Voxel models and generated meshes often have uneven triangles, so remeshing is a common cleanup step.

**When to use:** Use remeshing after voxel solidify, booleans, or procedural generation when you need evenly sized triangles.

## Core Functions

### ApplyUniformRemesh

```cpp
static UDynamicMesh* ApplyUniformRemesh(UDynamicMesh* TargetMesh, FGeometryScriptRemeshOptions RemeshOptions, FGeometryScriptUniformRemeshOptions UniformOptions, UGeometryScriptDebug* Debug = nullptr)
```

Applies uniform remeshing to the target mesh.

- `TargetMesh (UDynamicMesh*)`: Mesh to remesh.
- `RemeshOptions (FGeometryScriptRemeshOptions)`: Smoothing, projection, and constraint options.
- `UniformOptions (FGeometryScriptUniformRemeshOptions)`: Target triangle size or count.

**Blueprint node:** Apply Uniform Remesh

**Gotcha:** Smaller target edge lengths create many more triangles.

```cpp
#include "GeometryScript/MeshRemeshFunctions.h"

void RemeshUniform(UDynamicMesh* Mesh)
{
    FGeometryScriptRemeshOptions RemeshOptions;
    FGeometryScriptUniformRemeshOptions UniformOptions;
    UniformOptions.TargetType = EGeometryScriptUniformRemeshTargetType::TriangleCount;
    UniformOptions.TargetTriangleCount = 5000;
    UGeometryScriptLibrary_RemeshingFunctions::ApplyUniformRemesh(Mesh, RemeshOptions, UniformOptions);
}
```
