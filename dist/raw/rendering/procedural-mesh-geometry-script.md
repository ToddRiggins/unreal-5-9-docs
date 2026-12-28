# Procedural Mesh & Geometry Script in UE 5.9

> Complete UE 5.9 C++ and Blueprint guide to runtime mesh generation: comparing UProceduralMeshComponent, UDynamicMesh / FDynamicMesh3, Geometry Script, and Instanced Static Meshes.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/procedural-mesh-geometry-script/
Section: Rendering & VFX
Updated: 2026-12-28

Unreal Engine 5.9 gives you four distinct ways to generate or assemble geometry at runtime—from raw vertex buffers in C++ to high-level CSG booleans, voxel remeshing, and instanced block rendering. Picking the right tool up front saves days of rewriting collision, normals, and memory management later.

Every Unreal Engine class below links directly to its [Class & Module Reference](../../../api/classes/index.html) page with headers, `Build.cs` modules, and signatures.

## 1. Choosing the Right Runtime Geometry Tool

| Approach | Core Classes | Best For | Collision & Performance Notes |
| --- | --- | --- | --- |
| **Raw Vertex/Index Buffers** | [UProceduralMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UProceduralMeshComponent/), [UKismetProceduralMeshLibrary](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UKismetProceduralMeshLibrary/) | Voxel chunks, custom heightfields, simple runtime quads/ribbons where you already compute exact vertices & triangles | Fast to build from flat `TArray` buffers; supports async Chaos cooking (`bUseAsyncCooking = true`). No built-in booleans or remeshing. |
| **Editable Half-Edge Mesh** | [UDynamicMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMeshComponent/), [UDynamicMesh](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMesh/), [FDynamicMesh3](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FDynamicMesh3/), [ADynamicMeshActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ADynamicMeshActor/) | Sculpting, CSG carving, runtime destruction, procedural props, mesh deformation, and editor/runtime tools | Stores rich topology & attribute overlays (UVs, normals, vertex colors, material IDs). Fast partial updates and full Geometry Script support. |
| **Geometry Script Libraries** | [UGeometryScriptLibrary_MeshPrimitiveFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshPrimitiveFunctions/), [UGeometryScriptLibrary_MeshBooleanFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshBooleanFunctions/), [UGeometryScriptLibrary_MeshVoxelFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshVoxelFunctions/) | High-level procedural modeling (primitives, booleans, voxelizing, remeshing, UV projection, convex collision) from Blueprints or C++ | Operates directly on [UDynamicMesh](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMesh/). Pair with [UDynamicMeshPool](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMeshPool/) to avoid GC spikes during rebuilds. |
| **Instanced Static Meshes** | [UInstancedStaticMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInstancedStaticMeshComponent/), [UHierarchicalInstancedStaticMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHierarchicalInstancedStaticMeshComponent/) | Thousands of repeated rigid shapes (cubes, foliage, modular tiles, debris) sharing one `UStaticMesh` | Lowest draw calls and Nanite-friendly; not suited for welded/face-culled smooth or greedy-meshed surfaces. |
| **Asset Authoring Pipeline** | [FMeshDescription](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FMeshDescription/) | Baking procedural geometry into a real `UStaticMesh` asset (with LODs, Nanite, and lightmap UVs) | Standard interchange format for `UStaticMesh::BuildFromMeshDescriptions`, primarily used in Editor tools and import pipelines. |

:::tip Rule of thumb for voxel & procedural worlds
If you are writing a greedy-meshed or face-culled voxel chunk generator from scratch, **[UProceduralMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UProceduralMeshComponent/)** gives you direct control over flat vertex/index arrays with minimal overhead, while **[UDynamicMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMeshComponent/)** + **[FDynamicMesh3](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FDynamicMesh3/)** shines when you also want booleans, smoothing, voxel SDF remeshing, or runtime UV/normal tools without writing your own geometry kernel.
:::

---

## 2. Module & Plugin Setup (`Build.cs`)

Enable the **Geometry Script** plugin in **Edit → Plugins** (or in your `.uproject` file) if you use `GeometryScriptingCore`. Then add only the modules you actually need in `YourProject.Build.cs`:

```cpp
PublicDependencyModuleNames.AddRange(new string[] {
    "Core",
    "CoreUObject",
    "Engine",
    "ProceduralMeshComponent", // UProceduralMeshComponent, UKismetProceduralMeshLibrary
    "GeometryCore",            // FDynamicMesh3
    "GeometryFramework",       // UDynamicMesh, UDynamicMeshComponent, ADynamicMeshActor, UDynamicMeshPool
    "GeometryScriptingCore",   // UGeometryScriptLibrary_*
    "MeshDescription"          // FMeshDescription (when building UStaticMesh assets)
});
```

---

## 3. Building a Mesh with `UProceduralMeshComponent` (C++)

[UProceduralMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UProceduralMeshComponent/) organizes geometry into numbered **sections** (one material slot per section). Triangles use **counter-clockwise winding when viewed from the front** in Unreal's left-handed Z-up coordinate system—if a face looks invisible from the outside, swap the second and third indices of its triangle.

```cpp
// ProceduralQuadActor.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "ProceduralMeshComponent.h"
#include "ProceduralQuadActor.generated.h"

UCLASS()
class MYGAME_API AProceduralQuadActor : public AActor
{
    GENERATED_BODY()

public:
    AProceduralQuadActor();

    UFUNCTION(BlueprintCallable, Category = "Procedural")
    void BuildChunkQuad(float Width = 200.f, float Height = 200.f);

protected:
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Procedural")
    TObjectPtr<UProceduralMeshComponent> ProcMesh;
};
```

```cpp
// ProceduralQuadActor.cpp
#include "ProceduralQuadActor.h"
#include "KismetProceduralMeshLibrary.h"

AProceduralQuadActor::AProceduralQuadActor()
{
    PrimaryActorTick.bCanEverTick = false;

    ProcMesh = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("ProcMesh"));
    SetRootComponent(ProcMesh);

    // Cook Chaos triangle collision off the Game Thread to prevent hitches
    ProcMesh->bUseAsyncCooking = true;
}

void AProceduralQuadActor::BuildChunkQuad(float Width, float Height)
{
    const float HalfW = Width * 0.5f;

    TArray<FVector> Vertices = {
        FVector(0.f, -HalfW, 0.f),
        FVector(0.f,  HalfW, 0.f),
        FVector(0.f,  HalfW, Height),
        FVector(0.f, -HalfW, Height)
    };

    // Front-facing triangles pointing along +X
    TArray<int32> Triangles = { 0, 2, 1, 0, 3, 2 };

    TArray<FVector2D> UVs = {
        FVector2D(0.f, 1.f),
        FVector2D(1.f, 1.f),
        FVector2D(1.f, 0.f),
        FVector2D(0.f, 0.f)
    };

    TArray<FLinearColor> VertexColors = {
        FLinearColor::White,
        FLinearColor::White,
        FLinearColor(0.2f, 0.8f, 1.f, 1.f),
        FLinearColor(0.2f, 0.8f, 1.f, 1.f)
    };

    TArray<FVector> Normals;
    TArray<FProcMeshTangent> Tangents;
    // Automatically compute smooth normals & tangents from vertex positions and UVs
    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(
        Vertices, Triangles, UVs, Normals, Tangents);

    constexpr int32 SectionIndex = 0;
    constexpr bool bCreateCollision = true;
    ProcMesh->CreateMeshSection_LinearColor(
        SectionIndex, Vertices, Triangles, Normals, UVs,
        VertexColors, Tangents, bCreateCollision);
}
```

:::warning Updating vs recreating sections
Use `UpdateMeshSection_LinearColor` when vertex positions/normals/colors change **without** changing the vertex count or triangle topology—it skips reallocating GPU index buffers and is much faster than calling `CreateMeshSection_LinearColor` every frame.
:::

[UKismetProceduralMeshLibrary](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UKismetProceduralMeshLibrary/) also includes `CopyProceduralMeshFromStaticMeshComponent` (remember to enable **Allow CPU Access** on the source `UStaticMesh`), `SliceProceduralMesh` for cutting meshes along a plane, and `GenerateBoxMesh`.

---

## 4. Direct Mesh Editing with `UDynamicMesh` & `FDynamicMesh3`

[UDynamicMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMeshComponent/) wraps a [UDynamicMesh](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMesh/) object, which in turn owns an [FDynamicMesh3](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FDynamicMesh3/). You mutate the underlying geometry through `EditMesh` so the component automatically marks its render proxy and collision dirty when your lambda finishes.

```cpp
#include "Components/DynamicMeshComponent.h"
#include "UDynamicMesh.h"
#include "DynamicMesh/DynamicMesh3.h"
#include "DynamicMesh/DynamicMeshAttributeSet.h"

void BuildDynamicPyramid(UDynamicMeshComponent* DynComp, float Size, float Height)
{
    if (!DynComp || !DynComp->GetDynamicMesh())
    {
        return;
    }

    DynComp->GetDynamicMesh()->EditMesh([Size, Height](UE::Geometry::FDynamicMesh3& Mesh)
    {
        Mesh.Clear();
        Mesh.EnableAttributes();
        Mesh.EnableVertexColors(FVector3f::One());

        const double H = Size * 0.5;
        const int32 V0 = Mesh.AppendVertex(FVector3d(-H, -H, 0.0));
        const int32 V1 = Mesh.AppendVertex(FVector3d( H, -H, 0.0));
        const int32 V2 = Mesh.AppendVertex(FVector3d( H,  H, 0.0));
        const int32 V3 = Mesh.AppendVertex(FVector3d(-H,  H, 0.0));
        const int32 Apex = Mesh.AppendVertex(FVector3d(0.0, 0.0, Height));

        // Base + 4 side faces
        Mesh.AppendTriangle(V0, V1, V2);
        Mesh.AppendTriangle(V0, V2, V3);
        Mesh.AppendTriangle(V0, Apex, V1);
        Mesh.AppendTriangle(V1, Apex, V2);
        Mesh.AppendTriangle(V2, Apex, V3);
        Mesh.AppendTriangle(V3, Apex, V0);
    }, EDynamicMeshChangeType::GeneralEdit, EDynamicMeshAttributeChangeFlags::Unknown, false);

    // Enable complex-as-simple or simple collision updates as needed
    DynComp->SetComplexAsSimpleCollisionEnabled(true, true);
}
```

### Avoiding GC Churn with `UDynamicMeshPool`

If you rebuild procedural meshes interactively (sliders, brushes, or CSG operations), never `NewObject<UDynamicMesh>()` every tick. Use [UDynamicMeshPool](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMeshPool/) (or subclass [ADynamicMeshActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ADynamicMeshActor/), which already owns a `ComputeMeshPool`):

```cpp
UDynamicMesh* TempCutter = MeshPool->RequestMesh();
// ... run Geometry Script operations on TempCutter ...
MeshPool->ReturnMesh(TempCutter);
// Or call MeshPool->ReturnAllMeshes() at the end of a rebuild pass
```

---

## 5. High-Level Modeling with Geometry Script

Geometry Script exposes dozens of battle-tested mesh algorithms as static functions callable from both Blueprints and C++. Every library takes a target [UDynamicMesh](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMesh/) and returns it for chaining:

| Library Class | What It Does |
| --- | --- |
| [UGeometryScriptLibrary_MeshPrimitiveFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshPrimitiveFunctions/) | Append boxes, spheres, cylinders, cones, capsules, grids, revolved/swept polygons |
| [UGeometryScriptLibrary_MeshBooleanFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshBooleanFunctions/) | CSG Union, Subtract, Intersect, and Plane Cut between two `UDynamicMesh` objects |
| [UGeometryScriptLibrary_MeshBasicEditFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshBasicEditFunctions/) | Append/merge meshes, discard attributes, delete triangles, flip orientation |
| [UGeometryScriptLibrary_MeshNormalsFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshNormalsFunctions/) | Compute split/smooth normals, flip normals, recompute tangents |
| [UGeometryScriptLibrary_MeshUVFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshUVFunctions/) | Box/planar/cylinder UV projection, auto-unwrap, UV transforms |
| [UGeometryScriptLibrary_MeshVoxelFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_MeshVoxelFunctions/) | Solidify/voxelize meshes into watertight SDFs and morphological offset/smooth |
| [UGeometryScriptLibrary_RemeshingFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_RemeshingFunctions/) | Uniform remeshing and triangle simplification for clean topology |
| [UGeometryScriptLibrary_CollisionFunctions](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryScriptLibrary_CollisionFunctions/) | Generate simple convex hulls / boxes / spheres from a `UDynamicMesh` for Chaos |

### C++ Example: Boolean Carve + Normals + Box UVs + Collision

```cpp
#include "GeometryScript/MeshPrimitiveFunctions.h"
#include "GeometryScript/MeshBooleanFunctions.h"
#include "GeometryScript/MeshNormalsFunctions.h"
#include "GeometryScript/MeshUVFunctions.h"
#include "GeometryScript/MeshCollisionFunctions.h"
#include "UDynamicMesh.h"
#include "Components/DynamicMeshComponent.h"

void BuildCarvedBlock(UDynamicMeshComponent* TargetComp, UDynamicMeshPool* Pool)
{
    UDynamicMesh* TargetMesh = TargetComp->GetDynamicMesh();
    UDynamicMesh* CutterMesh = Pool->RequestMesh();

    TargetMesh->Reset();
    CutterMesh->Reset();

    FGeometryScriptPrimitiveOptions PrimOpts;
    UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendBox(
        TargetMesh, PrimOpts, FTransform::Identity, 200.f, 200.f, 200.f);

    UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendSphereBox(
        CutterMesh, PrimOpts, FTransform(FVector(0.f, 0.f, 100.f)), 110.f);

    FGeometryScriptMeshBooleanOptions BoolOpts;
    UGeometryScriptLibrary_MeshBooleanFunctions::ApplyMeshBoolean(
        TargetMesh, FTransform::Identity,
        CutterMesh, FTransform::Identity,
        EGeometryScriptBooleanOperation::Subtract,
        BoolOpts);

    // Recompute crisp split normals and world-scale box UVs
    UGeometryScriptLibrary_MeshNormalsFunctions::ComputeSplitNormals(
        TargetMesh, FGeometryScriptSplitNormalsOptions(), FGeometryScriptCalculateNormalsOptions());

    UGeometryScriptLibrary_MeshUVFunctions::SetMeshUVsFromBoxProjection(
        TargetMesh, 0, FTransform(FRotator::ZeroRotator, FVector::ZeroVector, FVector(100.f)),
        FGeometryScriptMeshSelection());

    // Generate simple collision so the carved block can simulate physics
    UGeometryScriptLibrary_CollisionFunctions::SetDynamicMeshCollisionFromMesh(
        TargetMesh, TargetComp, FGeometryScriptCollisionFromMeshOptions());

    Pool->ReturnMesh(CutterMesh);
}
```

---

## 6. Baking to `UStaticMesh` via `FMeshDescription`

When procedural geometry only needs to be generated once (or in an Editor tool) and you want **Nanite**, **Lumen surface cache cards**, and **Static Mesh LODs**, convert your procedural data into an [FMeshDescription](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FMeshDescription/) and call `UStaticMesh::BuildFromMeshDescriptions`. For runtime-only worlds, keep geometry in [UProceduralMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UProceduralMeshComponent/) or [UDynamicMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDynamicMeshComponent/) and chunk it into spatial cells (for example, 16×16×16 or 32×32×32 voxels per component) so only edited chunks rebuild.

## 7. Performance Checklist for Runtime Mesh Generation

- **Batch by chunk, never per-voxel actor:** One actor per cube destroys frame rate; combine faces into a chunk mesh or use [UInstancedStaticMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInstancedStaticMeshComponent/).
- **Cull hidden interior faces:** In voxel grids, skip any face whose neighbor cell is opaque—this routinely cuts triangle counts by 80–95%.
- **Generate mesh data off the Game Thread:** Build your `TArray<FVector>` / `FDynamicMesh3` inside a `UE::Tasks::Launch` worker task, then hand the finished buffers back to the Game Thread via `AsyncTask(ENamedThreads::GameThread, ...)` to upload to the component.
- **Keep collision simple:** Prefer `bUseAsyncCooking = true` on `UProceduralMeshComponent`, or generate coarse simple collision / separate collision meshes instead of cooking complex per-triangle collision every frame.

## Where to go next

- [Async Loading, Asset Streaming & Multithreading in C++](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/async-loading-multithreading/) — offload chunk generation onto worker threads safely.
- [Instancing & Large Worlds](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/world/instancing-large-worlds/) — scaling millions of repeated meshes with ISM/HISM and Nanite.
- [Physics & Collision](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/physics-collision/) — simple vs complex collision and Chaos performance tuning.
