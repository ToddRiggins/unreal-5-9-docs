# FDynamicMesh3 — Unreal Engine 5.9 Class Reference

> The low-level triangle mesh data structure behind UDynamicMesh, Geometry Script, and the Modeling tools.

- **Module:** `GeometryCore` (`PublicDependencyModuleNames.Add("GeometryCore");`)
- **Include:** `#include "DynamicMesh/DynamicMesh3.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FDynamicMesh3/

## Overview

FDynamicMesh3 stores vertices, triangles, edges, and optional attribute layers (normals, UVs, colors, triangle groups) in compact index arrays. Unlike a static mesh asset, it is built for editing: you can append vertices and triangles, split or flip edges, delete triangles, and query neighborhoods. UDynamicMesh is the UObject wrapper that owns an FDynamicMesh3, and UDynamicMeshComponent renders it. Think of FDynamicMesh3 as the "pixel buffer" of procedural geometry: the thing you actually mutate when generating or modifying meshes in C++.

**When to use:** Use FDynamicMesh3 directly when you need fast, fine-grained mesh generation or editing in C++ (voxel-to-mesh output, runtime destruction cuts, custom Geometry Script nodes). For Blueprint or simple gameplay use, call Geometry Script functions on UDynamicMesh instead.

## Key Properties

- `VertexCount()` (`int32`): Number of valid vertices currently in the mesh.
- `TriangleCount()` (`int32`): Number of valid triangles currently in the mesh.
- `HasAttributes()` (`bool`): True when normal, UV, color, or material ID attribute layers are enabled.

## Core Functions

### AppendVertex

```cpp
int32 AppendVertex(const FVector3d& Position)
```

Adds a vertex at the given position and returns its vertex ID.

- `Position (const FVector3d&)`: Vertex position in mesh-local space (double precision).

**Blueprint node:** C++ only (Geometry Script: Add Vertex to Mesh)

**Gotcha:** FDynamicMesh3 uses double-precision FVector3d. Convert from FVector with FVector3d(MyVector) when mixing gameplay and geometry code.

```cpp
#include "DynamicMesh/DynamicMesh3.h"

using namespace UE::Geometry;

void BuildQuadCorners(FDynamicMesh3& Mesh, int32 OutIDs[4])
{
    OutIDs[0] = Mesh.AppendVertex(FVector3d(0, 0, 0));
    OutIDs[1] = Mesh.AppendVertex(FVector3d(100, 0, 0));
    OutIDs[2] = Mesh.AppendVertex(FVector3d(100, 100, 0));
    OutIDs[3] = Mesh.AppendVertex(FVector3d(0, 100, 0));
}
```

### AppendTriangle

```cpp
int32 AppendTriangle(int32 A, int32 B, int32 C, int32 GroupID = 0)
```

Adds a triangle connecting three existing vertex IDs and returns the new triangle ID (or a negative error code).

- `A, B, C (int32)`: Vertex IDs in counter-clockwise order as seen from the front face.
- `GroupID (int32)`: Optional triangle group (PolyGroup) ID.

**Blueprint node:** C++ only (Geometry Script: Add Triangle to Mesh)

**Gotcha:** Returns a negative EMeshResult value if the triangle is invalid (duplicate vertex, non-manifold edge). Check the result before using the ID.

```cpp
int32 T0 = Mesh.AppendTriangle(OutIDs[0], OutIDs[1], OutIDs[2]);
int32 T1 = Mesh.AppendTriangle(OutIDs[0], OutIDs[2], OutIDs[3]);
if (T0 < 0 || T1 < 0)
{
    UE_LOG(LogTemp, Warning, TEXT("Quad triangle rejected"));
}
```

### EnableAttributes

```cpp
void EnableAttributes()
```

Turns on the standard attribute set (per-corner normals and UVs, plus material IDs) so the mesh can carry shading and texture data.

**Blueprint node:** C++ only

**Gotcha:** Attributes are stored per vertex instance (corner), not per vertex. Set them with the overlay objects such as Mesh.Attributes()->PrimaryNormals().

```cpp
Mesh.EnableAttributes();
if (Mesh.HasAttributes())
{
    // Geometry Script normal and UV functions can now write to this mesh.
}
```

### GetBounds

```cpp
FAxisAlignedBox3d GetBounds(bool bParallel = true) const
```

Computes the axis-aligned bounding box of all vertices.

- `bParallel (bool)`: Use parallel evaluation for large meshes (default true).

**Blueprint node:** C++ only (Geometry Script: Get Mesh Bounding Box)

**Gotcha:** Returns an empty box for a mesh with no vertices.

```cpp
const FAxisAlignedBox3d Bounds = Mesh.GetBounds();
const FVector3d Center = Bounds.Center();
for (int32 VID : Mesh.VertexIndicesItr())
{
    Mesh.SetVertex(VID, Mesh.GetVertex(VID) - Center);
}
```
