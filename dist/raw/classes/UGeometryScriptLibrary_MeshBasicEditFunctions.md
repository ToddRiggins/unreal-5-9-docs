# UGeometryScriptLibrary_MeshBasicEditFunctions — Unreal Engine 5.9 Class Reference

> Geometry Script library for adding, deleting, and appending vertices and triangles on a UDynamicMesh.

- **Module:** `GeometryScriptingCore` (`PublicDependencyModuleNames.Add("GeometryScriptingCore");`)
- **Include:** `#include "GeometryScript/MeshBasicEditFunctions.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshBasicEditFunctions/

## Overview

When primitives and booleans are not enough, this library lets you build a mesh triangle by triangle from C++ or Blueprints. It can add vertices and triangles, delete them, append one dynamic mesh onto another, and append raw buffers (vertex and triangle arrays) into a mesh.

**When to use:** Use it to convert custom data, such as voxel faces or generated heightfields, into a UDynamicMesh without touching FDynamicMesh3 directly.

## Core Functions

### AddVertexToMesh

```cpp
static UDynamicMesh* AddVertexToMesh(UDynamicMesh* TargetMesh, FVector NewPosition, int32& NewVertexIndex, bool bDeferChangeNotifications = false)
```

Adds a single vertex and returns its index.

- `NewPosition (FVector)`: Vertex position in mesh-local space.
- `NewVertexIndex (int32&)`: Receives the new vertex index.

**Blueprint node:** Add Vertex to Mesh

**Gotcha:** Set bDeferChangeNotifications to true inside big loops, then notify once at the end.

```cpp
#include "GeometryScript/MeshBasicEditFunctions.h"

int32 A, B, C;
UGeometryScriptLibrary_MeshBasicEditFunctions::AddVertexToMesh(Mesh, FVector(0, 0, 0), A, true);
UGeometryScriptLibrary_MeshBasicEditFunctions::AddVertexToMesh(Mesh, FVector(100, 0, 0), B, true);
UGeometryScriptLibrary_MeshBasicEditFunctions::AddVertexToMesh(Mesh, FVector(0, 100, 0), C, true);
```

### AddTriangleToMesh

```cpp
static UDynamicMesh* AddTriangleToMesh(UDynamicMesh* TargetMesh, FIntVector NewTriangle, int32& NewTriangleIndex, int32 NewTriangleGroupID = 0, bool bDeferChangeNotifications = false, UGeometryScriptDebug* Debug = nullptr)
```

Adds a triangle from three vertex indices.

- `NewTriangle (FIntVector)`: The three vertex indices.
- `NewTriangleIndex (int32&)`: Receives the new triangle index, or -1 on failure.

**Blueprint node:** Add Triangle to Mesh

**Gotcha:** Winding order decides the front face. Reverse two indices if the triangle is invisible from the expected side.

```cpp
int32 NewTri = -1;
UGeometryScriptLibrary_MeshBasicEditFunctions::AddTriangleToMesh(
    Mesh, FIntVector(A, B, C), NewTri, 0, false);
```

### AppendMesh

```cpp
static UDynamicMesh* AppendMesh(UDynamicMesh* TargetMesh, UDynamicMesh* AppendMesh, FTransform AppendTransform, bool bDeferChangeNotifications = false, FGeometryScriptAppendMeshOptions AppendOptions = FGeometryScriptAppendMeshOptions(), UGeometryScriptDebug* Debug = nullptr)
```

Appends a transformed copy of another dynamic mesh onto the target mesh.

- `AppendMesh (UDynamicMesh*)`: Mesh to copy from.
- `AppendTransform (FTransform)`: Transform applied to the appended copy.

**Blueprint node:** Append Mesh

**Gotcha:** Appending keeps both shells separate; it does not merge overlapping surfaces.

```cpp
UGeometryScriptLibrary_MeshBasicEditFunctions::AppendMesh(
    LevelMesh, TemplateMesh, FTransform(FVector(500, 0, 0)));
```
