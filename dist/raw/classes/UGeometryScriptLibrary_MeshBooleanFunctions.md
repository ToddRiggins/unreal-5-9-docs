# UGeometryScriptLibrary_MeshBooleanFunctions — Unreal Engine 5.9 Class Reference

> Geometry Script library for boolean union, intersection, subtraction, plane cuts, slices, and mirrors on dynamic meshes.

- **Module:** `GeometryScriptingCore` (`PublicDependencyModuleNames.Add("GeometryScriptingCore");`)
- **Include:** `#include "GeometryScript/MeshBooleanFunctions.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshBooleanFunctions/

## Overview

Booleans combine or cut meshes like CSG modeling: subtract a cylinder from a wall to make a hole, union overlapping pieces, or slice a mesh with a plane. UGeometryScriptLibrary_MeshBooleanFunctions exposes these operations on UDynamicMesh objects, with separate transforms for the target and the tool mesh.

**When to use:** Use booleans for runtime destruction cuts, procedural windows and doorways, or combining generated primitives into one solid.

## Core Functions

### ApplyMeshBoolean

```cpp
static UDynamicMesh* ApplyMeshBoolean(UDynamicMesh* TargetMesh, FTransform TargetTransform, UDynamicMesh* ToolMesh, FTransform ToolTransform, EGeometryScriptBooleanOperation Operation, FGeometryScriptMeshBooleanOptions Options, UGeometryScriptDebug* Debug = nullptr)
```

Applies a union, intersection, or subtraction of the tool mesh to the target mesh.

- `TargetTransform (FTransform)`: World transform of the target mesh.
- `ToolMesh (UDynamicMesh*)`: Mesh used as the boolean tool.
- `ToolTransform (FTransform)`: World transform of the tool mesh.
- `Operation (EGeometryScriptBooleanOperation)`: Union, Intersection, or Subtract.

**Blueprint node:** Apply Mesh Boolean

**Gotcha:** Booleans expect closed meshes. Open surfaces or self-intersections can produce holes or fail.

```cpp
#include "GeometryScript/MeshBooleanFunctions.h"

UGeometryScriptLibrary_MeshBooleanFunctions::ApplyMeshBoolean(
    WallMesh, WallActor->GetActorTransform(),
    CutterMesh, CutterActor->GetActorTransform(),
    EGeometryScriptBooleanOperation::Subtract,
    FGeometryScriptMeshBooleanOptions());
WallActor->GetDynamicMeshComponent()->NotifyMeshUpdated();
```

### ApplyMeshPlaneCut

```cpp
static UDynamicMesh* ApplyMeshPlaneCut(UDynamicMesh* TargetMesh, FTransform CutFrame, FGeometryScriptMeshPlaneCutOptions Options, UGeometryScriptDebug* Debug = nullptr)
```

Cuts away the part of the mesh on one side of a plane, optionally filling the hole.

- `CutFrame (FTransform)`: Plane position and orientation; the plane normal is the frame Z axis.
- `Options (FGeometryScriptMeshPlaneCutOptions)`: Fill holes and flip cut side options.

**Blueprint node:** Apply Mesh Plane Cut

**Gotcha:** The cut removes geometry on one side. Use ApplyMeshPlaneSlice to keep both halves.

```cpp
const FTransform CutFrame(FRotator::ZeroRotator, FVector(0, 0, 100));
UGeometryScriptLibrary_MeshBooleanFunctions::ApplyMeshPlaneCut(
    Mesh, CutFrame, FGeometryScriptMeshPlaneCutOptions());
```

### ApplyMeshSelfUnion

```cpp
static UDynamicMesh* ApplyMeshSelfUnion(UDynamicMesh* TargetMesh, FGeometryScriptMeshSelfUnionOptions Options, UGeometryScriptDebug* Debug = nullptr)
```

Unions a mesh with itself to repair self-intersections and remove internal faces.

- `Options (FGeometryScriptMeshSelfUnionOptions)`: Options such as whether to fill holes and trim flakes.

**Blueprint node:** Apply Mesh Self Union

**Gotcha:** Self union can be slow on dense meshes; run it after generation, not every frame.

```cpp
UGeometryScriptLibrary_MeshBooleanFunctions::ApplyMeshSelfUnion(
    Mesh, FGeometryScriptMeshSelfUnionOptions());
```
