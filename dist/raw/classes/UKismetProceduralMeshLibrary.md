# UKismetProceduralMeshLibrary — Unreal Engine 5.9 Class Reference

> Helper library that copies mesh sections out of static or procedural meshes and slices procedural meshes with a plane.

- **Module:** `ProceduralMeshComponent` (`PublicDependencyModuleNames.Add("ProceduralMeshComponent");`)
- **Include:** `#include "KismetProceduralMeshLibrary.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UKismetProceduralMeshLibrary/

## Overview

UKismetProceduralMeshLibrary is the companion library of UProceduralMeshComponent. Its functions read triangle data (vertices, triangles, normals, UVs, tangents) from a static mesh or procedural mesh section into plain arrays, generate simple shapes such as boxes into those arrays, compute tangents, and slice a procedural mesh along a plane. It is the classic route for runtime slicing effects.

**When to use:** Use it with UProceduralMeshComponent when you want to convert an existing static mesh into editable vertex arrays, or cut a procedural mesh into pieces at runtime.

## Core Functions

### GetSectionFromStaticMesh

```cpp
static void GetSectionFromStaticMesh(UStaticMesh* InMesh, int32 LODIndex, int32 SectionIndex, TArray<FVector>& Vertices, TArray<int32>& Triangles, TArray<FVector>& Normals, TArray<FVector2D>& UVs, TArray<FProcMeshTangent>& Tangents)
```

Copies one section of a static mesh LOD into vertex, triangle, normal, UV, and tangent arrays.

- `InMesh (UStaticMesh*)`: Source static mesh. It must allow CPU access.
- `LODIndex (int32)`: LOD to read (usually 0).
- `SectionIndex (int32)`: Section within that LOD.

**Blueprint node:** Copy Procedural Mesh From Static Mesh Component (related) / Get Section From Static Mesh

**Gotcha:** Enable Allow CPU Access on the static mesh, otherwise cooked builds return empty arrays.

```cpp
TArray<FVector> Vertices, Normals;
TArray<int32> Triangles;
TArray<FVector2D> UVs;
TArray<FProcMeshTangent> Tangents;
UKismetProceduralMeshLibrary::GetSectionFromStaticMesh(SourceMesh, 0, 0, Vertices, Triangles, Normals, UVs, Tangents);
ProcMesh->CreateMeshSection(0, Vertices, Triangles, Normals, UVs, TArray<FColor>(), Tangents, true);
```

### GenerateBoxMesh

```cpp
static void GenerateBoxMesh(FVector BoxRadius, TArray<FVector>& Vertices, TArray<int32>& Triangles, TArray<FVector>& Normals, TArray<FVector2D>& UVs, TArray<FProcMeshTangent>& Tangents)
```

Fills vertex arrays describing a box, ready to pass to CreateMeshSection().

- `BoxRadius (FVector)`: Half-size of the box along X, Y, and Z.

**Blueprint node:** Generate Box Mesh

**Gotcha:** BoxRadius is a half-extent: FVector(50) makes a 100 x 100 x 100 box.

```cpp
TArray<FVector> Vertices, Normals;
TArray<int32> Triangles;
TArray<FVector2D> UVs;
TArray<FProcMeshTangent> Tangents;
UKismetProceduralMeshLibrary::GenerateBoxMesh(FVector(50.f), Vertices, Triangles, Normals, UVs, Tangents);
ProcMesh->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, TArray<FLinearColor>(), Tangents, true);
```

### SliceProceduralMesh

```cpp
static void SliceProceduralMesh(UProceduralMeshComponent* InProcMesh, FVector PlanePosition, FVector PlaneNormal, bool bCreateOtherHalf, UProceduralMeshComponent*& OutOtherHalfProcMesh, EProcMeshSliceCapOption CapOption, UMaterialInterface* CapMaterial)
```

Cuts a procedural mesh along a plane, optionally creating a second component for the other half and capping the cut.

- `PlanePosition (FVector)`: A point on the cutting plane, in world space.
- `PlaneNormal (FVector)`: Normal of the cutting plane.
- `bCreateOtherHalf (bool)`: Create a new component containing the other side of the cut.
- `CapOption (EProcMeshSliceCapOption)`: Whether to fill the cut surface.

**Blueprint node:** Slice Procedural Mesh

**Gotcha:** The mesh needs collision and a closed shape for caps to look right. Slicing every frame is expensive.

```cpp
UProceduralMeshComponent* OtherHalf = nullptr;
UKismetProceduralMeshLibrary::SliceProceduralMesh(
    ProcMesh, ProcMesh->GetComponentLocation(), FVector::UpVector, true,
    OtherHalf, EProcMeshSliceCapOption::CreateNewSectionForCap, CapMaterial);
```
