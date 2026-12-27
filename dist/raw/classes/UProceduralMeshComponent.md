# UProceduralMeshComponent — Unreal Engine 5.9 Class Reference

> Runtime mesh component that builds renderable geometry and Chaos collision directly from raw vertex, triangle, normal, and UV arrays.

- **Module:** `ProceduralMeshComponent` (`PublicDependencyModuleNames.Add("ProceduralMeshComponent");`)
- **Include:** `#include "ProceduralMeshComponent.h"`
- **Category:** Splines, Decals & Dynamic Meshes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UProceduralMeshComponent/

## Overview

UProceduralMeshComponent lets you generate custom 3D meshes from code at runtime — such as voxel chunks, marching-cubes terrain, ribbon trails, or sliced props — by passing TArrays of vertices, triangle indices, normals, UVs, and vertex colors into CreateMeshSection(). For heavy CSG/boolean modeling or UV unwrapping, prefer UDynamicMeshComponent. Add "ProceduralMeshComponent" to Build.cs.

**When to use:** Use UProceduralMeshComponent for fast, simple runtime mesh generation from raw vertex/index buffers (such as voxel chunks or custom terrain tiles) where you already compute your own triangles.

## Key Properties

- `bUseAsyncCooking` (`bool`): Cooks Chaos collision meshes asynchronously on a worker thread to avoid game-thread hitches.
- `bUseComplexAsSimpleCollision` (`bool`): Uses the exact triangle mesh for collision queries instead of convex hulls.

## Key Lifecycle Events

- `CreateMeshSection()`: Uploads a new mesh section (vertices, triangles, normals, UVs) and optionally builds collision.

## Core Functions

### CreateMeshSection_LinearColor

```cpp
void CreateMeshSection_LinearColor(int32 SectionIndex, const TArray<FVector>& Vertices, const TArray<int32>& Triangles, const TArray<FVector>& Normals, const TArray<FVector2D>& UV0, const TArray<FLinearColor>& VertexColors, const TArray<FProcMeshTangent>& Tangents, bool bCreateCollision)
```

Creates or replaces a mesh section from raw geometry arrays, with optional Chaos collision generation.

- `SectionIndex`: Zero-based section index (maps directly to material slot index).
- `Vertices`: Local-space vertex positions.
- `Triangles`: Index triples (counter-clockwise winding for outward-facing normals in Unreal).
- `Normals`: Per-vertex normal vectors (same length as Vertices, or empty).
- `UV0`: Primary texture coordinates.
- `VertexColors`: Per-vertex linear RGBA colors.
- `Tangents`: Per-vertex tangent vectors for normal mapping.
- `bCreateCollision`: If true, cooks Chaos collision for this section.

**Blueprint node:** Create Mesh Section (Linear Color)

**Gotcha:** Enable bUseAsyncCooking = true before calling CreateMeshSection with bCreateCollision = true on large voxel chunks to prevent frame drops.

```cpp
TArray<FVector> Verts = { {0,0,0}, {0,100,0}, {100,100,0}, {100,0,0} };
TArray<int32> Tris = { 0, 1, 2, 0, 2, 3 };
TArray<FVector> Normals(4, FVector::UpVector);
TArray<FVector2D> UVs = { {0,0}, {0,1}, {1,1}, {1,0} };
TArray<FLinearColor> Colors(4, FLinearColor::White);
TArray<FProcMeshTangent> Tangents;

ProcMesh->bUseAsyncCooking = true;
ProcMesh->CreateMeshSection_LinearColor(0, Verts, Tris, Normals, UVs, Colors, Tangents, true);
```

### UpdateMeshSection_LinearColor

```cpp
void UpdateMeshSection_LinearColor(int32 SectionIndex, const TArray<FVector>& Vertices, const TArray<FVector>& Normals, const TArray<FVector2D>& UV0, const TArray<FLinearColor>& VertexColors, const TArray<FProcMeshTangent>& Tangents)
```

Fast vertex-buffer update when topology (triangle indices and vertex count) has not changed — ideal for animated water or cloth.

- `SectionIndex`: Existing section index to update.
- `Vertices`: Updated vertex positions (must match original vertex count).
- `Normals`: Updated normals.
- `UV0`: Updated UVs.
- `VertexColors`: Updated vertex colors.
- `Tangents`: Updated tangents.

**Blueprint node:** Update Mesh Section (Linear Color)

**Gotcha:** UpdateMeshSection does NOT recook collision by default; if physics must match, recreate the section or throttle updates.

```cpp
ProcMesh->UpdateMeshSection_LinearColor(0, AnimatedVerts, AnimatedNormals, UVs, Colors, Tangents);
```

### ClearMeshSection

```cpp
void ClearMeshSection(int32 SectionIndex)
```

Removes geometry and collision for a single section without affecting other sections.

- `SectionIndex`: Section index to clear.

**Blueprint node:** Clear Mesh Section

**Gotcha:** Use ClearAllMeshSections() when recycling a pooled voxel chunk actor.

```cpp
ProcMesh->ClearMeshSection(SubChunkIndex);
```

### ClearAllMeshSections

```cpp
void ClearAllMeshSections()
```

Clears all mesh sections and releases their render and collision buffers.

**Blueprint node:** Clear All Mesh Sections

**Gotcha:** Does not clear material slot assignments automatically — call SetMaterial() if reusing slots for different materials.

```cpp
ProcMesh->ClearAllMeshSections();
```
