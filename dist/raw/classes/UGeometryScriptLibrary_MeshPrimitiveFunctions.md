# UGeometryScriptLibrary_MeshPrimitiveFunctions — Unreal Engine 5.9 Class Reference

> Geometry Script library that appends boxes, spheres, cylinders, stairs, and extruded polygons to a UDynamicMesh.

- **Module:** `GeometryScriptingCore` (`PublicDependencyModuleNames.Add("GeometryScriptingCore");`)
- **Include:** `#include "GeometryScript/MeshPrimitiveFunctions.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshPrimitiveFunctions/

## Overview

This library is the starting point for building meshes from code. Each Append* function adds a primitive shape to an existing UDynamicMesh using a transform, so you can combine many shapes into one mesh. Options control polygroup assignment and UV generation. It works from both Blueprints and C++ and is the modern replacement for hand-filling UProceduralMeshComponent arrays for common shapes.

**When to use:** Use it to generate blockout shapes, modular pieces, stairs, or extruded 2D outlines at runtime or in editor utilities.

## Core Functions

### AppendBox

```cpp
static UDynamicMesh* AppendBox(UDynamicMesh* TargetMesh, FGeometryScriptPrimitiveOptions PrimitiveOptions, FTransform Transform, float DimensionX = 100, float DimensionY = 100, float DimensionZ = 100, int32 StepsX = 0, int32 StepsY = 0, int32 StepsZ = 0, EGeometryScriptPrimitiveOriginMode Origin = EGeometryScriptPrimitiveOriginMode::Base, UGeometryScriptDebug* Debug = nullptr)
```

Appends a 3D box to the target mesh and returns the target mesh.

- `TargetMesh (UDynamicMesh*)`: Mesh to add the box to.
- `Transform (FTransform)`: Placement of the box in mesh-local space.
- `DimensionX/Y/Z (float)`: Full size of the box along each axis.
- `Origin (EGeometryScriptPrimitiveOriginMode)`: Base puts the pivot at the bottom; Center centers it.

**Blueprint node:** Append Box

**Gotcha:** Dimensions are full sizes, unlike UKismetProceduralMeshLibrary::GenerateBoxMesh which takes half-extents.

```cpp
#include "GeometryScript/MeshPrimitiveFunctions.h"

UDynamicMesh* Mesh = MeshActor->GetDynamicMeshComponent()->GetDynamicMesh();
UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendBox(
    Mesh, FGeometryScriptPrimitiveOptions(), FTransform::Identity,
    200.f, 200.f, 200.f);
```

### AppendSphereLatLong

```cpp
static UDynamicMesh* AppendSphereLatLong(UDynamicMesh* TargetMesh, FGeometryScriptPrimitiveOptions PrimitiveOptions, FTransform Transform, float Radius = 50, int32 StepsPhi = 10, int32 StepsTheta = 16, EGeometryScriptPrimitiveOriginMode Origin = EGeometryScriptPrimitiveOriginMode::Center, UGeometryScriptDebug* Debug = nullptr)
```

Appends a latitude/longitude sphere to the target mesh.

- `Radius (float)`: Sphere radius.
- `StepsPhi / StepsTheta (int32)`: Vertical and horizontal tessellation.

**Blueprint node:** Append Sphere (Lat Long)

**Gotcha:** High step counts add many triangles; keep them modest for runtime generation.

```cpp
UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendSphereLatLong(
    Mesh, FGeometryScriptPrimitiveOptions(), FTransform(FVector(0, 0, 250)),
    60.f, 12, 18);
```

### AppendCylinder

```cpp
static UDynamicMesh* AppendCylinder(UDynamicMesh* TargetMesh, FGeometryScriptPrimitiveOptions PrimitiveOptions, FTransform Transform, float Radius = 50, float Height = 100, int32 RadialSteps = 12, int32 HeightSteps = 0, bool bCapped = true, EGeometryScriptPrimitiveOriginMode Origin = EGeometryScriptPrimitiveOriginMode::Base, UGeometryScriptDebug* Debug = nullptr)
```

Appends a cylinder (optionally capped) to the target mesh.

- `Radius / Height (float)`: Cylinder radius and height.
- `RadialSteps (int32)`: Number of sides around the cylinder.
- `bCapped (bool)`: Close the top and bottom.

**Blueprint node:** Append Cylinder

**Gotcha:** Appended primitives are separate shells; use a boolean union if you need one watertight surface.

```cpp
UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendCylinder(
    Mesh, FGeometryScriptPrimitiveOptions(), FTransform(FVector(300, 0, 0)),
    40.f, 300.f, 16, 0, true);
```
