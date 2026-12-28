# FMeshDescription — Unreal Engine 5.9 Class Reference

> The polygon mesh format used by static mesh assets, supporting n-gons, polygon groups, and multiple UV channels.

- **Module:** `MeshDescription` (`PublicDependencyModuleNames.Add("MeshDescription");`)
- **Include:** `#include "MeshDescription.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FMeshDescription/

## Overview

FMeshDescription is the interchange mesh representation inside Unreal. Static meshes store their source geometry as mesh descriptions, and importers (FBX, glTF) fill one in. It models vertices, vertex instances (corners), edges, triangles, polygons that can have more than three sides, and polygon groups that map to material slots. UDynamicMesh can convert to and from FMeshDescription.

**When to use:** Use FMeshDescription when building or modifying static mesh assets in editor tools or import pipelines. For runtime editing, FDynamicMesh3 / UDynamicMesh is usually faster and simpler.

## Key Properties

- `Vertices()` (`FVertexArray&`): Container of all vertices in the mesh.
- `Polygons()` (`FPolygonArray&`): Container of polygons (which may be n-gons).
- `VertexAttributes()` (`TAttributesSet<FVertexID>&`): Per-vertex attributes such as position.

## Core Functions

### CreateVertex

```cpp
FVertexID CreateVertex()
```

Creates a new vertex and returns its ID.

**Blueprint node:** C++ only

**Gotcha:** Set the position afterwards through the vertex position attribute.

```cpp
#include "MeshDescription.h"
#include "StaticMeshAttributes.h"

FMeshDescription Desc;
FStaticMeshAttributes Attributes(Desc);
Attributes.Register();
TVertexAttributesRef<FVector3f> Positions = Attributes.GetVertexPositions();

const FVertexID V0 = Desc.CreateVertex();
Positions[V0] = FVector3f(0, 0, 0);
```

### CreatePolygonGroup

```cpp
FPolygonGroupID CreatePolygonGroup()
```

Creates a polygon group, which corresponds to a material slot on a static mesh.

**Blueprint node:** C++ only

**Gotcha:** Polygons must belong to a polygon group; create at least one before adding polygons.

```cpp
const FPolygonGroupID Group = Desc.CreatePolygonGroup();
TPolygonGroupAttributesRef<FName> SlotNames = Attributes.GetPolygonGroupMaterialSlotNames();
SlotNames[Group] = FName(TEXT("Default"));
```

### CreateTriangle

```cpp
FTriangleID CreateTriangle(const FPolygonGroupID PolygonGroup, TArrayView<const FVertexInstanceID> VertexInstanceIDs, TArray<FEdgeID>* OutEdgeIDs = nullptr)
```

Creates a triangle (and its polygon) from three vertex instances.

- `PolygonGroup (const FPolygonGroupID)`: Group (material slot) for the triangle.
- `VertexInstanceIDs (TArrayView<const FVertexInstanceID>)`: Three vertex instances forming the triangle.

**Blueprint node:** C++ only

**Gotcha:** Triangles reference vertex instances, not vertices directly. Create a vertex instance for each corner.

```cpp
// After filling Desc with vertices, instances, and triangles:
UStaticMesh::FBuildMeshDescriptionsParams Params;
Params.bFastBuild = true;
NewStaticMesh->BuildFromMeshDescriptions({ &Desc }, Params);
```
