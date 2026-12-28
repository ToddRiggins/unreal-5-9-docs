# UGeometryScriptLibrary_MeshNormalsFunctions — Unreal Engine 5.9 Class Reference

> Geometry Script library that recomputes, flips, and splits normals and tangents on dynamic meshes.

- **Module:** `GeometryScriptingCore` (`PublicDependencyModuleNames.Add("GeometryScriptingCore");`)
- **Include:** `#include "GeometryScript/MeshNormalsFunctions.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshNormalsFunctions/

## Overview

Generated meshes often have missing or wrong normals, which makes lighting look flat or black. This library recomputes smooth normals, sets hard per-face normals, computes split normals with a crease angle, flips normals, and generates tangents for normal mapping.

**When to use:** Call it after generating or editing mesh geometry, before the mesh is displayed or baked to a static mesh.

## Core Functions

### RecomputeNormals

```cpp
static UDynamicMesh* RecomputeNormals(UDynamicMesh* TargetMesh, FGeometryScriptCalculateNormalsOptions CalculateOptions, bool bDeferChangeNotifications = false, UGeometryScriptDebug* Debug = nullptr)
```

Recomputes smooth vertex normals for the whole mesh.

- `CalculateOptions (FGeometryScriptCalculateNormalsOptions)`: Area and angle weighting options.

**Blueprint node:** Recompute Normals

**Gotcha:** Smooth normals round off hard edges. Use split normals with a crease angle for shapes like boxes.

```cpp
#include "GeometryScript/MeshNormalsFunctions.h"

UGeometryScriptLibrary_MeshNormalsFunctions::RecomputeNormals(
    Mesh, FGeometryScriptCalculateNormalsOptions());
```

### SetPerFaceNormals

```cpp
static UDynamicMesh* SetPerFaceNormals(UDynamicMesh* TargetMesh, bool bDeferChangeNotifications = false, UGeometryScriptDebug* Debug = nullptr)
```

Sets flat, per-face normals so each triangle is shaded independently.

**Blueprint node:** Set Per Face Normals

**Gotcha:** Flat shading is ideal for voxel and low-poly styles but duplicates vertices at render time.

```cpp
UGeometryScriptLibrary_MeshNormalsFunctions::SetPerFaceNormals(Mesh);
```

### FlipNormals

```cpp
static UDynamicMesh* FlipNormals(UDynamicMesh* TargetMesh, bool bDeferChangeNotifications = false, UGeometryScriptDebug* Debug = nullptr)
```

Reverses triangle orientation and normals, turning the mesh inside out.

**Blueprint node:** Flip Normals

**Gotcha:** Use this for interior spaces such as sky domes or rooms viewed from inside.

```cpp
UGeometryScriptLibrary_MeshNormalsFunctions::FlipNormals(SkyDomeMesh);
```
