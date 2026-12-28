# UGeometryScriptLibrary_CollisionFunctions — Unreal Engine 5.9 Class Reference

> Geometry Script functions that generate and assign simple collision (convex hulls, boxes, spheres) for dynamic mesh components and static meshes.

- **Module:** `GeometryScriptingCore` (`PublicDependencyModuleNames.Add("GeometryScriptingCore");`)
- **Include:** `#include "GeometryScript/CollisionFunctions.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_CollisionFunctions/

## Overview

Procedural meshes need collision to block players and physics objects. UGeometryScriptLibrary_CollisionFunctions builds simple collision shapes from a dynamic mesh, such as convex hulls, and applies them to a UDynamicMeshComponent or a static mesh. It can also combine and simplify collision shapes.

**When to use:** Use it after generating or editing a procedural mesh at runtime so the mesh has collision that matches its shape.

## Core Functions

### SetSimpleCollisionOfDynamicMeshComponent

```cpp
static void SetSimpleCollisionOfDynamicMeshComponent(const FGeometryScriptSimpleCollision& SimpleCollision, UDynamicMeshComponent* DynamicMeshComponent, FGeometryScriptSetSimpleCollisionOptions Options, UGeometryScriptDebug* Debug = nullptr)
```

Assigns a set of simple collision shapes to a dynamic mesh component.

- `SimpleCollision (const FGeometryScriptSimpleCollision&)`: Collision shapes to assign.
- `DynamicMeshComponent (UDynamicMeshComponent*)`: Component that receives the collision.
- `Options (FGeometryScriptSetSimpleCollisionOptions)`: Options such as emitting an editor transaction.

**Blueprint node:** Set Simple Collision Of Dynamic Mesh Component

**Gotcha:** The component still needs collision enabled (for example Query and Physics) before the shapes block anything.

```cpp
#include "GeometryScript/CollisionFunctions.h"

void ApplyCollision(UDynamicMeshComponent* MeshComp, const FGeometryScriptSimpleCollision& Shapes)
{
    FGeometryScriptSetSimpleCollisionOptions Options;
    UGeometryScriptLibrary_CollisionFunctions::SetSimpleCollisionOfDynamicMeshComponent(Shapes, MeshComp, Options);
    MeshComp->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
}
```

### ResetDynamicMeshCollision

```cpp
static void ResetDynamicMeshCollision(UDynamicMeshComponent* Component, bool bEmitTransaction = false, UGeometryScriptDebug* Debug = nullptr)
```

Clears the simple collision shapes from a dynamic mesh component.

- `Component (UDynamicMeshComponent*)`: Component to clear.
- `bEmitTransaction (bool)`: Record an editor transaction.

**Blueprint node:** Reset Dynamic Mesh Collision

**Gotcha:** Regenerate collision after changing the mesh, otherwise the old shapes no longer match.

```cpp
UGeometryScriptLibrary_CollisionFunctions::ResetDynamicMeshCollision(MeshComp);
```

### CombineSimpleCollision

```cpp
static void CombineSimpleCollision(FGeometryScriptSimpleCollision& CollisionToUpdate, const FGeometryScriptSimpleCollision& AppendCollision, UGeometryScriptDebug* Debug = nullptr)
```

Adds the simple collision shapes from one collision set to another.

- `CollisionToUpdate (FGeometryScriptSimpleCollision&)`: Collision set that receives the shapes.
- `AppendCollision (const FGeometryScriptSimpleCollision&)`: Shapes to add.

**Blueprint node:** Combine Simple Collision

**Gotcha:** Combining many shapes increases physics cost; simplify convex hulls when possible.

```cpp
UGeometryScriptLibrary_CollisionFunctions::CombineSimpleCollision(BodyCollision, WheelCollision);
```
