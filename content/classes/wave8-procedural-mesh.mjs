// Wave 8 — Procedural Mesh & Geometry Scripting (10 classes)
export const WAVE8_PROCEDURAL_MESH = [
  {
    name: 'FDynamicMesh3',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'GeometryCore',
    buildCs: 'GeometryCore',
    include: 'DynamicMesh/DynamicMesh3.h',
    kind: 'Plain C++ mesh class (not a UObject)',
    inherits: [],
    children: [],
    oneLiner: 'The low-level triangle mesh data structure behind UDynamicMesh, Geometry Script, and the Modeling tools.',
    overview: 'FDynamicMesh3 stores vertices, triangles, edges, and optional attribute layers (normals, UVs, colors, triangle groups) in compact index arrays. Unlike a static mesh asset, it is built for editing: you can append vertices and triangles, split or flip edges, delete triangles, and query neighborhoods. UDynamicMesh is the UObject wrapper that owns an FDynamicMesh3, and UDynamicMeshComponent renders it. Think of FDynamicMesh3 as the "pixel buffer" of procedural geometry: the thing you actually mutate when generating or modifying meshes in C++.',
    whenToUse: 'Use FDynamicMesh3 directly when you need fast, fine-grained mesh generation or editing in C++ (voxel-to-mesh output, runtime destruction cuts, custom Geometry Script nodes). For Blueprint or simple gameplay use, call Geometry Script functions on UDynamicMesh instead.',
    properties: [
      { name: 'VertexCount()', type: 'int32', desc: 'Number of valid vertices currently in the mesh.' },
      { name: 'TriangleCount()', type: 'int32', desc: 'Number of valid triangles currently in the mesh.' },
      { name: 'HasAttributes()', type: 'bool', desc: 'True when normal, UV, color, or material ID attribute layers are enabled.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'AppendVertex',
        signature: 'int32 AppendVertex(const FVector3d& Position)',
        summary: 'Adds a vertex at the given position and returns its vertex ID.',
        params: [['Position (const FVector3d&)', 'Vertex position in mesh-local space (double precision).']],
        blueprint: 'C++ only (Geometry Script: Add Vertex to Mesh)',
        gotcha: 'FDynamicMesh3 uses double-precision FVector3d. Convert from FVector with FVector3d(MyVector) when mixing gameplay and geometry code.',
        snippetTitle: 'Add the four corners of a quad',
        snippet: `#include "DynamicMesh/DynamicMesh3.h"

using namespace UE::Geometry;

void BuildQuadCorners(FDynamicMesh3& Mesh, int32 OutIDs[4])
{
    OutIDs[0] = Mesh.AppendVertex(FVector3d(0, 0, 0));
    OutIDs[1] = Mesh.AppendVertex(FVector3d(100, 0, 0));
    OutIDs[2] = Mesh.AppendVertex(FVector3d(100, 100, 0));
    OutIDs[3] = Mesh.AppendVertex(FVector3d(0, 100, 0));
}`,
      },
      {
        name: 'AppendTriangle',
        signature: 'int32 AppendTriangle(int32 A, int32 B, int32 C, int32 GroupID = 0)',
        summary: 'Adds a triangle connecting three existing vertex IDs and returns the new triangle ID (or a negative error code).',
        params: [
          ['A, B, C (int32)', 'Vertex IDs in counter-clockwise order as seen from the front face.'],
          ['GroupID (int32)', 'Optional triangle group (PolyGroup) ID.'],
        ],
        blueprint: 'C++ only (Geometry Script: Add Triangle to Mesh)',
        gotcha: 'Returns a negative EMeshResult value if the triangle is invalid (duplicate vertex, non-manifold edge). Check the result before using the ID.',
        snippetTitle: 'Turn four corners into two triangles',
        snippet: `int32 T0 = Mesh.AppendTriangle(OutIDs[0], OutIDs[1], OutIDs[2]);
int32 T1 = Mesh.AppendTriangle(OutIDs[0], OutIDs[2], OutIDs[3]);
if (T0 < 0 || T1 < 0)
{
    UE_LOG(LogTemp, Warning, TEXT("Quad triangle rejected"));
}`,
      },
      {
        name: 'EnableAttributes',
        signature: 'void EnableAttributes()',
        summary: 'Turns on the standard attribute set (per-corner normals and UVs, plus material IDs) so the mesh can carry shading and texture data.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Attributes are stored per vertex instance (corner), not per vertex. Set them with the overlay objects such as Mesh.Attributes()->PrimaryNormals().',
        snippetTitle: 'Prepare a generated mesh for normals and UVs',
        snippet: `Mesh.EnableAttributes();
if (Mesh.HasAttributes())
{
    // Geometry Script normal and UV functions can now write to this mesh.
}`,
      },
      {
        name: 'GetBounds',
        signature: 'FAxisAlignedBox3d GetBounds(bool bParallel = true) const',
        summary: 'Computes the axis-aligned bounding box of all vertices.',
        params: [['bParallel (bool)', 'Use parallel evaluation for large meshes (default true).']],
        blueprint: 'C++ only (Geometry Script: Get Mesh Bounding Box)',
        gotcha: 'Returns an empty box for a mesh with no vertices.',
        snippetTitle: 'Center a generated mesh on its bounds',
        snippet: `const FAxisAlignedBox3d Bounds = Mesh.GetBounds();
const FVector3d Center = Bounds.Center();
for (int32 VID : Mesh.VertexIndicesItr())
{
    Mesh.SetVertex(VID, Mesh.GetVertex(VID) - Center);
}`,
      },
    ],
    related: ['UDynamicMesh', 'UDynamicMeshComponent', 'ADynamicMeshActor', 'UDynamicMeshPool', 'FMeshDescription'],
  },
  {
    name: 'ADynamicMeshActor',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'GeometryFramework',
    buildCs: 'GeometryFramework',
    include: 'DynamicMeshActor.h',
    kind: 'AActor subclass',
    inherits: ['AActor', 'UObject'],
    children: ['AGeneratedDynamicMeshActor'],
    oneLiner: 'Ready-made actor that owns a UDynamicMeshComponent, ideal for spawning procedurally generated meshes at runtime.',
    overview: 'ADynamicMeshActor is a simple actor whose root component is a UDynamicMeshComponent. Instead of creating an actor and adding a dynamic mesh component yourself, spawn an ADynamicMeshActor and edit its mesh through GetDynamicMeshComponent()->GetDynamicMesh(). It also owns a compute mesh pool used by editor tools for temporary meshes.',
    whenToUse: 'Spawn ADynamicMeshActor when gameplay needs a new mesh object in the world that is generated or modified at runtime, such as a destructible chunk, a drawn shape, or a voxel model converted to triangles.',
    properties: [
      { name: 'DynamicMeshComponent', type: 'TObjectPtr<UDynamicMeshComponent>', desc: 'The root component that holds and renders the dynamic mesh.' },
      { name: 'bEnableComputeMeshPool', type: 'bool', desc: 'Whether the actor keeps a pool of temporary meshes for compute operations.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetDynamicMeshComponent',
        signature: 'UDynamicMeshComponent* GetDynamicMeshComponent() const',
        summary: 'Returns the actor\'s dynamic mesh component so you can edit or configure the mesh.',
        params: [],
        blueprint: 'Get Dynamic Mesh Component',
        gotcha: 'The component owns a UDynamicMesh; edit that object, then call NotifyMeshUpdated() on the component if you changed the raw mesh yourself.',
        snippetTitle: 'Spawn a dynamic mesh actor and grab its mesh',
        snippet: `ADynamicMeshActor* MeshActor = GetWorld()->SpawnActor<ADynamicMeshActor>(Location, FRotator::ZeroRotator);
UDynamicMeshComponent* MeshComp = MeshActor->GetDynamicMeshComponent();
UDynamicMesh* Mesh = MeshComp->GetDynamicMesh();
MeshComp->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);`,
      },
      {
        name: 'GetComputeMeshPool',
        signature: 'UDynamicMeshPool* GetComputeMeshPool()',
        summary: 'Returns the actor\'s pool of reusable temporary UDynamicMesh objects, creating it on first use.',
        params: [],
        blueprint: 'Get Compute Mesh Pool',
        gotcha: 'Meshes taken from the pool should be returned with ReleaseAllComputeMeshes() when the operation finishes.',
        snippetTitle: 'Borrow a scratch mesh for a boolean cut',
        snippet: `UDynamicMeshPool* Pool = MeshActor->GetComputeMeshPool();
UDynamicMesh* Scratch = Pool->RequestMesh();
// ... fill Scratch and use it as a boolean tool ...
Pool->ReturnMesh(Scratch);`,
      },
      {
        name: 'ReleaseAllComputeMeshes',
        signature: 'void ReleaseAllComputeMeshes()',
        summary: 'Returns every checked-out compute mesh to the actor\'s pool.',
        params: [],
        blueprint: 'Release All Compute Meshes',
        gotcha: 'Any pointer to a pooled mesh is invalid for further use after it has been released.',
        snippetTitle: 'Clean up pooled meshes after a generation pass',
        snippet: `MeshActor->ReleaseAllComputeMeshes();`,
      },
    ],
    related: ['UDynamicMeshComponent', 'UDynamicMesh', 'UDynamicMeshPool', 'FDynamicMesh3'],
  },
  {
    name: 'UDynamicMeshPool',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'GeometryFramework',
    buildCs: 'GeometryFramework',
    include: 'UDynamicMesh.h',
    kind: 'UObject mesh pool',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Pool of reusable UDynamicMesh objects that avoids repeated allocation during frequent mesh operations.',
    overview: 'Creating and destroying UDynamicMesh UObjects every frame adds garbage-collection pressure. UDynamicMeshPool keeps a list of spare meshes: RequestMesh() hands one out (reset to empty), and ReturnMesh() puts it back for reuse. ADynamicMeshActor and geometry tools use it internally for temporary "tool" meshes.',
    whenToUse: 'Use a pool when you generate or cut meshes repeatedly, for example every time a player carves terrain or a weapon slices a prop.',
    properties: [
      { name: 'CachedMeshes', type: 'TArray<TObjectPtr<UDynamicMesh>>', desc: 'Meshes currently available in the pool.' },
      { name: 'AllCreatedMeshes', type: 'TArray<TObjectPtr<UDynamicMesh>>', desc: 'Every mesh the pool has created, kept referenced so GC does not collect them.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'RequestMesh',
        signature: 'UDynamicMesh* RequestMesh()',
        summary: 'Returns an empty UDynamicMesh from the pool, allocating a new one if the pool is empty.',
        params: [],
        blueprint: 'Request Mesh',
        gotcha: 'The returned mesh is reset, so do not expect previous contents to survive.',
        snippetTitle: 'Borrow a mesh for a temporary cutter shape',
        snippet: `UDynamicMesh* Cutter = MeshPool->RequestMesh();
UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendBox(
    Cutter, FGeometryScriptPrimitiveOptions(), FTransform::Identity, 50.f, 50.f, 200.f);`,
      },
      {
        name: 'ReturnMesh',
        signature: 'void ReturnMesh(UDynamicMesh* Mesh)',
        summary: 'Gives a previously requested mesh back to the pool.',
        params: [['Mesh (UDynamicMesh*)', 'A mesh that was returned by RequestMesh().']],
        blueprint: 'Return Mesh',
        gotcha: 'Only return meshes that came from this pool.',
        snippetTitle: 'Return the cutter after the boolean',
        snippet: `MeshPool->ReturnMesh(Cutter);
Cutter = nullptr;`,
      },
      {
        name: 'FreeAllMeshes',
        signature: 'void FreeAllMeshes()',
        summary: 'Drops all pooled meshes so garbage collection can reclaim them.',
        params: [],
        blueprint: 'Free All Meshes',
        gotcha: 'Call this when leaving a level or finishing a tool, not while meshes are still checked out.',
        snippetTitle: 'Release pooled memory at the end of a level',
        snippet: `if (MeshPool)
{
    MeshPool->FreeAllMeshes();
}`,
      },
    ],
    related: ['ADynamicMeshActor', 'UDynamicMesh', 'UDynamicMeshComponent'],
  },
  {
    name: 'UKismetProceduralMeshLibrary',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'ProceduralMeshComponent',
    buildCs: 'ProceduralMeshComponent',
    include: 'KismetProceduralMeshLibrary.h',
    kind: 'UBlueprintFunctionLibrary',
    inherits: ['UBlueprintFunctionLibrary', 'UObject'],
    children: [],
    oneLiner: 'Helper library that copies mesh sections out of static or procedural meshes and slices procedural meshes with a plane.',
    overview: 'UKismetProceduralMeshLibrary is the companion library of UProceduralMeshComponent. Its functions read triangle data (vertices, triangles, normals, UVs, tangents) from a static mesh or procedural mesh section into plain arrays, generate simple shapes such as boxes into those arrays, compute tangents, and slice a procedural mesh along a plane. It is the classic route for runtime slicing effects.',
    whenToUse: 'Use it with UProceduralMeshComponent when you want to convert an existing static mesh into editable vertex arrays, or cut a procedural mesh into pieces at runtime.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'GetSectionFromStaticMesh',
        signature: 'static void GetSectionFromStaticMesh(UStaticMesh* InMesh, int32 LODIndex, int32 SectionIndex, TArray<FVector>& Vertices, TArray<int32>& Triangles, TArray<FVector>& Normals, TArray<FVector2D>& UVs, TArray<FProcMeshTangent>& Tangents)',
        summary: 'Copies one section of a static mesh LOD into vertex, triangle, normal, UV, and tangent arrays.',
        params: [
          ['InMesh (UStaticMesh*)', 'Source static mesh. It must allow CPU access.'],
          ['LODIndex (int32)', 'LOD to read (usually 0).'],
          ['SectionIndex (int32)', 'Section within that LOD.'],
        ],
        blueprint: 'Copy Procedural Mesh From Static Mesh Component (related) / Get Section From Static Mesh',
        gotcha: 'Enable Allow CPU Access on the static mesh, otherwise cooked builds return empty arrays.',
        snippetTitle: 'Extract a static mesh section into arrays',
        snippet: `TArray<FVector> Vertices, Normals;
TArray<int32> Triangles;
TArray<FVector2D> UVs;
TArray<FProcMeshTangent> Tangents;
UKismetProceduralMeshLibrary::GetSectionFromStaticMesh(SourceMesh, 0, 0, Vertices, Triangles, Normals, UVs, Tangents);
ProcMesh->CreateMeshSection(0, Vertices, Triangles, Normals, UVs, TArray<FColor>(), Tangents, true);`,
      },
      {
        name: 'GenerateBoxMesh',
        signature: 'static void GenerateBoxMesh(FVector BoxRadius, TArray<FVector>& Vertices, TArray<int32>& Triangles, TArray<FVector>& Normals, TArray<FVector2D>& UVs, TArray<FProcMeshTangent>& Tangents)',
        summary: 'Fills vertex arrays describing a box, ready to pass to CreateMeshSection().',
        params: [['BoxRadius (FVector)', 'Half-size of the box along X, Y, and Z.']],
        blueprint: 'Generate Box Mesh',
        gotcha: 'BoxRadius is a half-extent: FVector(50) makes a 100 x 100 x 100 box.',
        snippetTitle: 'Build a procedural crate',
        snippet: `TArray<FVector> Vertices, Normals;
TArray<int32> Triangles;
TArray<FVector2D> UVs;
TArray<FProcMeshTangent> Tangents;
UKismetProceduralMeshLibrary::GenerateBoxMesh(FVector(50.f), Vertices, Triangles, Normals, UVs, Tangents);
ProcMesh->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, TArray<FLinearColor>(), Tangents, true);`,
      },
      {
        name: 'SliceProceduralMesh',
        signature: 'static void SliceProceduralMesh(UProceduralMeshComponent* InProcMesh, FVector PlanePosition, FVector PlaneNormal, bool bCreateOtherHalf, UProceduralMeshComponent*& OutOtherHalfProcMesh, EProcMeshSliceCapOption CapOption, UMaterialInterface* CapMaterial)',
        summary: 'Cuts a procedural mesh along a plane, optionally creating a second component for the other half and capping the cut.',
        params: [
          ['PlanePosition (FVector)', 'A point on the cutting plane, in world space.'],
          ['PlaneNormal (FVector)', 'Normal of the cutting plane.'],
          ['bCreateOtherHalf (bool)', 'Create a new component containing the other side of the cut.'],
          ['CapOption (EProcMeshSliceCapOption)', 'Whether to fill the cut surface.'],
        ],
        blueprint: 'Slice Procedural Mesh',
        gotcha: 'The mesh needs collision and a closed shape for caps to look right. Slicing every frame is expensive.',
        snippetTitle: 'Slice a procedural mesh in half',
        snippet: `UProceduralMeshComponent* OtherHalf = nullptr;
UKismetProceduralMeshLibrary::SliceProceduralMesh(
    ProcMesh, ProcMesh->GetComponentLocation(), FVector::UpVector, true,
    OtherHalf, EProcMeshSliceCapOption::CreateNewSectionForCap, CapMaterial);`,
      },
    ],
    related: ['UProceduralMeshComponent', 'UDynamicMesh', 'UGeometryScriptLibrary_MeshBooleanFunctions'],
  },
  {
    name: 'UGeometryScriptLibrary_MeshPrimitiveFunctions',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'GeometryScriptingCore',
    buildCs: 'GeometryScriptingCore',
    include: 'GeometryScript/MeshPrimitiveFunctions.h',
    kind: 'UBlueprintFunctionLibrary (Geometry Script)',
    inherits: ['UBlueprintFunctionLibrary', 'UObject'],
    children: [],
    oneLiner: 'Geometry Script library that appends boxes, spheres, cylinders, stairs, and extruded polygons to a UDynamicMesh.',
    overview: 'This library is the starting point for building meshes from code. Each Append* function adds a primitive shape to an existing UDynamicMesh using a transform, so you can combine many shapes into one mesh. Options control polygroup assignment and UV generation. It works from both Blueprints and C++ and is the modern replacement for hand-filling UProceduralMeshComponent arrays for common shapes.',
    whenToUse: 'Use it to generate blockout shapes, modular pieces, stairs, or extruded 2D outlines at runtime or in editor utilities.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'AppendBox',
        signature: 'static UDynamicMesh* AppendBox(UDynamicMesh* TargetMesh, FGeometryScriptPrimitiveOptions PrimitiveOptions, FTransform Transform, float DimensionX = 100, float DimensionY = 100, float DimensionZ = 100, int32 StepsX = 0, int32 StepsY = 0, int32 StepsZ = 0, EGeometryScriptPrimitiveOriginMode Origin = EGeometryScriptPrimitiveOriginMode::Base, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Appends a 3D box to the target mesh and returns the target mesh.',
        params: [
          ['TargetMesh (UDynamicMesh*)', 'Mesh to add the box to.'],
          ['Transform (FTransform)', 'Placement of the box in mesh-local space.'],
          ['DimensionX/Y/Z (float)', 'Full size of the box along each axis.'],
          ['Origin (EGeometryScriptPrimitiveOriginMode)', 'Base puts the pivot at the bottom; Center centers it.'],
        ],
        blueprint: 'Append Box',
        gotcha: 'Dimensions are full sizes, unlike UKismetProceduralMeshLibrary::GenerateBoxMesh which takes half-extents.',
        snippetTitle: 'Append a 200-unit cube to a dynamic mesh',
        snippet: `#include "GeometryScript/MeshPrimitiveFunctions.h"

UDynamicMesh* Mesh = MeshActor->GetDynamicMeshComponent()->GetDynamicMesh();
UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendBox(
    Mesh, FGeometryScriptPrimitiveOptions(), FTransform::Identity,
    200.f, 200.f, 200.f);`,
      },
      {
        name: 'AppendSphereLatLong',
        signature: 'static UDynamicMesh* AppendSphereLatLong(UDynamicMesh* TargetMesh, FGeometryScriptPrimitiveOptions PrimitiveOptions, FTransform Transform, float Radius = 50, int32 StepsPhi = 10, int32 StepsTheta = 16, EGeometryScriptPrimitiveOriginMode Origin = EGeometryScriptPrimitiveOriginMode::Center, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Appends a latitude/longitude sphere to the target mesh.',
        params: [
          ['Radius (float)', 'Sphere radius.'],
          ['StepsPhi / StepsTheta (int32)', 'Vertical and horizontal tessellation.'],
        ],
        blueprint: 'Append Sphere (Lat Long)',
        gotcha: 'High step counts add many triangles; keep them modest for runtime generation.',
        snippetTitle: 'Add a sphere on top of a box',
        snippet: `UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendSphereLatLong(
    Mesh, FGeometryScriptPrimitiveOptions(), FTransform(FVector(0, 0, 250)),
    60.f, 12, 18);`,
      },
      {
        name: 'AppendCylinder',
        signature: 'static UDynamicMesh* AppendCylinder(UDynamicMesh* TargetMesh, FGeometryScriptPrimitiveOptions PrimitiveOptions, FTransform Transform, float Radius = 50, float Height = 100, int32 RadialSteps = 12, int32 HeightSteps = 0, bool bCapped = true, EGeometryScriptPrimitiveOriginMode Origin = EGeometryScriptPrimitiveOriginMode::Base, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Appends a cylinder (optionally capped) to the target mesh.',
        params: [
          ['Radius / Height (float)', 'Cylinder radius and height.'],
          ['RadialSteps (int32)', 'Number of sides around the cylinder.'],
          ['bCapped (bool)', 'Close the top and bottom.'],
        ],
        blueprint: 'Append Cylinder',
        gotcha: 'Appended primitives are separate shells; use a boolean union if you need one watertight surface.',
        snippetTitle: 'Build a pillar from a cylinder',
        snippet: `UGeometryScriptLibrary_MeshPrimitiveFunctions::AppendCylinder(
    Mesh, FGeometryScriptPrimitiveOptions(), FTransform(FVector(300, 0, 0)),
    40.f, 300.f, 16, 0, true);`,
      },
    ],
    related: ['UDynamicMesh', 'UDynamicMeshComponent', 'UGeometryScriptLibrary_MeshBooleanFunctions', 'UGeometryScriptLibrary_MeshNormalsFunctions'],
  },
  {
    name: 'UGeometryScriptLibrary_MeshBooleanFunctions',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'GeometryScriptingCore',
    buildCs: 'GeometryScriptingCore',
    include: 'GeometryScript/MeshBooleanFunctions.h',
    kind: 'UBlueprintFunctionLibrary (Geometry Script)',
    inherits: ['UBlueprintFunctionLibrary', 'UObject'],
    children: [],
    oneLiner: 'Geometry Script library for boolean union, intersection, subtraction, plane cuts, slices, and mirrors on dynamic meshes.',
    overview: 'Booleans combine or cut meshes like CSG modeling: subtract a cylinder from a wall to make a hole, union overlapping pieces, or slice a mesh with a plane. UGeometryScriptLibrary_MeshBooleanFunctions exposes these operations on UDynamicMesh objects, with separate transforms for the target and the tool mesh.',
    whenToUse: 'Use booleans for runtime destruction cuts, procedural windows and doorways, or combining generated primitives into one solid.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'ApplyMeshBoolean',
        signature: 'static UDynamicMesh* ApplyMeshBoolean(UDynamicMesh* TargetMesh, FTransform TargetTransform, UDynamicMesh* ToolMesh, FTransform ToolTransform, EGeometryScriptBooleanOperation Operation, FGeometryScriptMeshBooleanOptions Options, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Applies a union, intersection, or subtraction of the tool mesh to the target mesh.',
        params: [
          ['TargetTransform (FTransform)', 'World transform of the target mesh.'],
          ['ToolMesh (UDynamicMesh*)', 'Mesh used as the boolean tool.'],
          ['ToolTransform (FTransform)', 'World transform of the tool mesh.'],
          ['Operation (EGeometryScriptBooleanOperation)', 'Union, Intersection, or Subtract.'],
        ],
        blueprint: 'Apply Mesh Boolean',
        gotcha: 'Booleans expect closed meshes. Open surfaces or self-intersections can produce holes or fail.',
        snippetTitle: 'Subtract a cutter mesh from a wall',
        snippet: `#include "GeometryScript/MeshBooleanFunctions.h"

UGeometryScriptLibrary_MeshBooleanFunctions::ApplyMeshBoolean(
    WallMesh, WallActor->GetActorTransform(),
    CutterMesh, CutterActor->GetActorTransform(),
    EGeometryScriptBooleanOperation::Subtract,
    FGeometryScriptMeshBooleanOptions());
WallActor->GetDynamicMeshComponent()->NotifyMeshUpdated();`,
      },
      {
        name: 'ApplyMeshPlaneCut',
        signature: 'static UDynamicMesh* ApplyMeshPlaneCut(UDynamicMesh* TargetMesh, FTransform CutFrame, FGeometryScriptMeshPlaneCutOptions Options, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Cuts away the part of the mesh on one side of a plane, optionally filling the hole.',
        params: [
          ['CutFrame (FTransform)', 'Plane position and orientation; the plane normal is the frame Z axis.'],
          ['Options (FGeometryScriptMeshPlaneCutOptions)', 'Fill holes and flip cut side options.'],
        ],
        blueprint: 'Apply Mesh Plane Cut',
        gotcha: 'The cut removes geometry on one side. Use ApplyMeshPlaneSlice to keep both halves.',
        snippetTitle: 'Cut the top off a generated mesh',
        snippet: `const FTransform CutFrame(FRotator::ZeroRotator, FVector(0, 0, 100));
UGeometryScriptLibrary_MeshBooleanFunctions::ApplyMeshPlaneCut(
    Mesh, CutFrame, FGeometryScriptMeshPlaneCutOptions());`,
      },
      {
        name: 'ApplyMeshSelfUnion',
        signature: 'static UDynamicMesh* ApplyMeshSelfUnion(UDynamicMesh* TargetMesh, FGeometryScriptMeshSelfUnionOptions Options, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Unions a mesh with itself to repair self-intersections and remove internal faces.',
        params: [['Options (FGeometryScriptMeshSelfUnionOptions)', 'Options such as whether to fill holes and trim flakes.']],
        blueprint: 'Apply Mesh Self Union',
        gotcha: 'Self union can be slow on dense meshes; run it after generation, not every frame.',
        snippetTitle: 'Clean up overlapping appended primitives',
        snippet: `UGeometryScriptLibrary_MeshBooleanFunctions::ApplyMeshSelfUnion(
    Mesh, FGeometryScriptMeshSelfUnionOptions());`,
      },
    ],
    related: ['UGeometryScriptLibrary_MeshPrimitiveFunctions', 'UDynamicMesh', 'UDynamicMeshPool', 'UKismetProceduralMeshLibrary'],
  },
  {
    name: 'UGeometryScriptLibrary_MeshBasicEditFunctions',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'GeometryScriptingCore',
    buildCs: 'GeometryScriptingCore',
    include: 'GeometryScript/MeshBasicEditFunctions.h',
    kind: 'UBlueprintFunctionLibrary (Geometry Script)',
    inherits: ['UBlueprintFunctionLibrary', 'UObject'],
    children: [],
    oneLiner: 'Geometry Script library for adding, deleting, and appending vertices and triangles on a UDynamicMesh.',
    overview: 'When primitives and booleans are not enough, this library lets you build a mesh triangle by triangle from C++ or Blueprints. It can add vertices and triangles, delete them, append one dynamic mesh onto another, and append raw buffers (vertex and triangle arrays) into a mesh.',
    whenToUse: 'Use it to convert custom data, such as voxel faces or generated heightfields, into a UDynamicMesh without touching FDynamicMesh3 directly.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'AddVertexToMesh',
        signature: 'static UDynamicMesh* AddVertexToMesh(UDynamicMesh* TargetMesh, FVector NewPosition, int32& NewVertexIndex, bool bDeferChangeNotifications = false)',
        summary: 'Adds a single vertex and returns its index.',
        params: [
          ['NewPosition (FVector)', 'Vertex position in mesh-local space.'],
          ['NewVertexIndex (int32&)', 'Receives the new vertex index.'],
        ],
        blueprint: 'Add Vertex to Mesh',
        gotcha: 'Set bDeferChangeNotifications to true inside big loops, then notify once at the end.',
        snippetTitle: 'Add vertices for a custom triangle',
        snippet: `#include "GeometryScript/MeshBasicEditFunctions.h"

int32 A, B, C;
UGeometryScriptLibrary_MeshBasicEditFunctions::AddVertexToMesh(Mesh, FVector(0, 0, 0), A, true);
UGeometryScriptLibrary_MeshBasicEditFunctions::AddVertexToMesh(Mesh, FVector(100, 0, 0), B, true);
UGeometryScriptLibrary_MeshBasicEditFunctions::AddVertexToMesh(Mesh, FVector(0, 100, 0), C, true);`,
      },
      {
        name: 'AddTriangleToMesh',
        signature: 'static UDynamicMesh* AddTriangleToMesh(UDynamicMesh* TargetMesh, FIntVector NewTriangle, int32& NewTriangleIndex, int32 NewTriangleGroupID = 0, bool bDeferChangeNotifications = false, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Adds a triangle from three vertex indices.',
        params: [
          ['NewTriangle (FIntVector)', 'The three vertex indices.'],
          ['NewTriangleIndex (int32&)', 'Receives the new triangle index, or -1 on failure.'],
        ],
        blueprint: 'Add Triangle to Mesh',
        gotcha: 'Winding order decides the front face. Reverse two indices if the triangle is invisible from the expected side.',
        snippetTitle: 'Create the triangle from the three vertices',
        snippet: `int32 NewTri = -1;
UGeometryScriptLibrary_MeshBasicEditFunctions::AddTriangleToMesh(
    Mesh, FIntVector(A, B, C), NewTri, 0, false);`,
      },
      {
        name: 'AppendMesh',
        signature: 'static UDynamicMesh* AppendMesh(UDynamicMesh* TargetMesh, UDynamicMesh* AppendMesh, FTransform AppendTransform, bool bDeferChangeNotifications = false, FGeometryScriptAppendMeshOptions AppendOptions = FGeometryScriptAppendMeshOptions(), UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Appends a transformed copy of another dynamic mesh onto the target mesh.',
        params: [
          ['AppendMesh (UDynamicMesh*)', 'Mesh to copy from.'],
          ['AppendTransform (FTransform)', 'Transform applied to the appended copy.'],
        ],
        blueprint: 'Append Mesh',
        gotcha: 'Appending keeps both shells separate; it does not merge overlapping surfaces.',
        snippetTitle: 'Stamp a template mesh into a level mesh',
        snippet: `UGeometryScriptLibrary_MeshBasicEditFunctions::AppendMesh(
    LevelMesh, TemplateMesh, FTransform(FVector(500, 0, 0)));`,
      },
    ],
    related: ['UDynamicMesh', 'FDynamicMesh3', 'UGeometryScriptLibrary_MeshPrimitiveFunctions'],
  },
  {
    name: 'UGeometryScriptLibrary_MeshNormalsFunctions',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'GeometryScriptingCore',
    buildCs: 'GeometryScriptingCore',
    include: 'GeometryScript/MeshNormalsFunctions.h',
    kind: 'UBlueprintFunctionLibrary (Geometry Script)',
    inherits: ['UBlueprintFunctionLibrary', 'UObject'],
    children: [],
    oneLiner: 'Geometry Script library that recomputes, flips, and splits normals and tangents on dynamic meshes.',
    overview: 'Generated meshes often have missing or wrong normals, which makes lighting look flat or black. This library recomputes smooth normals, sets hard per-face normals, computes split normals with a crease angle, flips normals, and generates tangents for normal mapping.',
    whenToUse: 'Call it after generating or editing mesh geometry, before the mesh is displayed or baked to a static mesh.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'RecomputeNormals',
        signature: 'static UDynamicMesh* RecomputeNormals(UDynamicMesh* TargetMesh, FGeometryScriptCalculateNormalsOptions CalculateOptions, bool bDeferChangeNotifications = false, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Recomputes smooth vertex normals for the whole mesh.',
        params: [['CalculateOptions (FGeometryScriptCalculateNormalsOptions)', 'Area and angle weighting options.']],
        blueprint: 'Recompute Normals',
        gotcha: 'Smooth normals round off hard edges. Use split normals with a crease angle for shapes like boxes.',
        snippetTitle: 'Smooth the normals of a generated mesh',
        snippet: `#include "GeometryScript/MeshNormalsFunctions.h"

UGeometryScriptLibrary_MeshNormalsFunctions::RecomputeNormals(
    Mesh, FGeometryScriptCalculateNormalsOptions());`,
      },
      {
        name: 'SetPerFaceNormals',
        signature: 'static UDynamicMesh* SetPerFaceNormals(UDynamicMesh* TargetMesh, bool bDeferChangeNotifications = false, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Sets flat, per-face normals so each triangle is shaded independently.',
        params: [],
        blueprint: 'Set Per Face Normals',
        gotcha: 'Flat shading is ideal for voxel and low-poly styles but duplicates vertices at render time.',
        snippetTitle: 'Give a voxel-style mesh crisp flat faces',
        snippet: `UGeometryScriptLibrary_MeshNormalsFunctions::SetPerFaceNormals(Mesh);`,
      },
      {
        name: 'FlipNormals',
        signature: 'static UDynamicMesh* FlipNormals(UDynamicMesh* TargetMesh, bool bDeferChangeNotifications = false, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Reverses triangle orientation and normals, turning the mesh inside out.',
        params: [],
        blueprint: 'Flip Normals',
        gotcha: 'Use this for interior spaces such as sky domes or rooms viewed from inside.',
        snippetTitle: 'Flip a dome so it is visible from inside',
        snippet: `UGeometryScriptLibrary_MeshNormalsFunctions::FlipNormals(SkyDomeMesh);`,
      },
    ],
    related: ['UGeometryScriptLibrary_MeshUVFunctions', 'UDynamicMesh', 'UGeometryScriptLibrary_MeshPrimitiveFunctions'],
  },
  {
    name: 'UGeometryScriptLibrary_MeshUVFunctions',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'GeometryScriptingCore',
    buildCs: 'GeometryScriptingCore',
    include: 'GeometryScript/MeshUVFunctions.h',
    kind: 'UBlueprintFunctionLibrary (Geometry Script)',
    inherits: ['UBlueprintFunctionLibrary', 'UObject'],
    children: [],
    oneLiner: 'Geometry Script library for projecting, unwrapping, scaling, and packing UV channels on dynamic meshes.',
    overview: 'Textures need UV coordinates. This library sets UVs from planar, box, or cylinder projections, generates automatic unwraps (PatchBuilder or XAtlas), repacks UV islands, and scales or translates existing UVs. It can operate on the whole mesh or a mesh selection.',
    whenToUse: 'Use it after generating geometry so materials tile correctly, or to prepare lightmap UVs before baking a dynamic mesh to a static mesh.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'SetMeshUVsFromBoxProjection',
        signature: 'static UDynamicMesh* SetMeshUVsFromBoxProjection(UDynamicMesh* TargetMesh, int32 UVSetIndex, FTransform BoxTransform, FGeometryScriptMeshSelection Selection, int32 MinIslandTriCount = 2, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Projects UVs from a box onto the mesh, a good default for blocky or voxel-like shapes.',
        params: [
          ['UVSetIndex (int32)', 'UV channel to write (0 is the main texture channel).'],
          ['BoxTransform (FTransform)', 'Position, rotation, and scale of the projection box.'],
          ['Selection (FGeometryScriptMeshSelection)', 'Optional subset of the mesh.'],
        ],
        blueprint: 'Set Mesh UVs from Box Projection',
        gotcha: 'Box scale controls texture tiling: a larger box scale stretches the texture over more units.',
        snippetTitle: 'Box-project UVs onto a generated block',
        snippet: `#include "GeometryScript/MeshUVFunctions.h"

UGeometryScriptLibrary_MeshUVFunctions::SetMeshUVsFromBoxProjection(
    Mesh, 0, FTransform(FRotator::ZeroRotator, FVector::ZeroVector, FVector(100.f)),
    FGeometryScriptMeshSelection());`,
      },
      {
        name: 'SetMeshUVsFromPlanarProjection',
        signature: 'static UDynamicMesh* SetMeshUVsFromPlanarProjection(UDynamicMesh* TargetMesh, int32 UVSetIndex, FTransform PlaneTransform, FGeometryScriptMeshSelection Selection, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Projects UVs from a plane, useful for floors, walls, and flat surfaces.',
        params: [
          ['UVSetIndex (int32)', 'UV channel to write.'],
          ['PlaneTransform (FTransform)', 'Plane placement and scale.'],
        ],
        blueprint: 'Set Mesh UVs from Planar Projection',
        gotcha: 'Faces perpendicular to the plane get heavily stretched UVs.',
        snippetTitle: 'Planar-project UVs onto a generated floor',
        snippet: `UGeometryScriptLibrary_MeshUVFunctions::SetMeshUVsFromPlanarProjection(
    FloorMesh, 0, FTransform::Identity, FGeometryScriptMeshSelection());`,
      },
      {
        name: 'RepackMeshUVs',
        signature: 'static UDynamicMesh* RepackMeshUVs(UDynamicMesh* TargetMesh, int32 UVSetIndex, FGeometryScriptRepackUVsOptions RepackOptions, UGeometryScriptDebug* Debug = nullptr)',
        summary: 'Packs existing UV islands into the 0–1 UV square without overlap.',
        params: [
          ['UVSetIndex (int32)', 'UV channel to repack.'],
          ['RepackOptions (FGeometryScriptRepackUVsOptions)', 'Target resolution and gutter spacing.'],
        ],
        blueprint: 'Repack Mesh UVs',
        gotcha: 'Repacking needs existing islands; unwrap first if the mesh has no UVs.',
        snippetTitle: 'Pack lightmap UVs into channel 1',
        snippet: `UGeometryScriptLibrary_MeshUVFunctions::RepackMeshUVs(
    Mesh, 1, FGeometryScriptRepackUVsOptions());`,
      },
    ],
    related: ['UGeometryScriptLibrary_MeshNormalsFunctions', 'UDynamicMesh', 'UStaticMesh'],
  },
  {
    name: 'FMeshDescription',
    category: 'Procedural Mesh & Geometry Scripting',
    categoryId: 'wave8-procedural-mesh',
    accent: 'emerald',
    module: 'MeshDescription',
    buildCs: 'MeshDescription',
    include: 'MeshDescription.h',
    kind: 'Plain C++ mesh struct',
    inherits: [],
    children: [],
    oneLiner: 'The polygon mesh format used by static mesh assets, supporting n-gons, polygon groups, and multiple UV channels.',
    overview: 'FMeshDescription is the interchange mesh representation inside Unreal. Static meshes store their source geometry as mesh descriptions, and importers (FBX, glTF) fill one in. It models vertices, vertex instances (corners), edges, triangles, polygons that can have more than three sides, and polygon groups that map to material slots. UDynamicMesh can convert to and from FMeshDescription.',
    whenToUse: 'Use FMeshDescription when building or modifying static mesh assets in editor tools or import pipelines. For runtime editing, FDynamicMesh3 / UDynamicMesh is usually faster and simpler.',
    properties: [
      { name: 'Vertices()', type: 'FVertexArray&', desc: 'Container of all vertices in the mesh.' },
      { name: 'Polygons()', type: 'FPolygonArray&', desc: 'Container of polygons (which may be n-gons).' },
      { name: 'VertexAttributes()', type: 'TAttributesSet<FVertexID>&', desc: 'Per-vertex attributes such as position.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'CreateVertex',
        signature: 'FVertexID CreateVertex()',
        summary: 'Creates a new vertex and returns its ID.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Set the position afterwards through the vertex position attribute.',
        snippetTitle: 'Create vertices and assign positions',
        snippet: `#include "MeshDescription.h"
#include "StaticMeshAttributes.h"

FMeshDescription Desc;
FStaticMeshAttributes Attributes(Desc);
Attributes.Register();
TVertexAttributesRef<FVector3f> Positions = Attributes.GetVertexPositions();

const FVertexID V0 = Desc.CreateVertex();
Positions[V0] = FVector3f(0, 0, 0);`,
      },
      {
        name: 'CreatePolygonGroup',
        signature: 'FPolygonGroupID CreatePolygonGroup()',
        summary: 'Creates a polygon group, which corresponds to a material slot on a static mesh.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Polygons must belong to a polygon group; create at least one before adding polygons.',
        snippetTitle: 'Create a polygon group for material slot 0',
        snippet: `const FPolygonGroupID Group = Desc.CreatePolygonGroup();
TPolygonGroupAttributesRef<FName> SlotNames = Attributes.GetPolygonGroupMaterialSlotNames();
SlotNames[Group] = FName(TEXT("Default"));`,
      },
      {
        name: 'CreateTriangle',
        signature: 'FTriangleID CreateTriangle(const FPolygonGroupID PolygonGroup, TArrayView<const FVertexInstanceID> VertexInstanceIDs, TArray<FEdgeID>* OutEdgeIDs = nullptr)',
        summary: 'Creates a triangle (and its polygon) from three vertex instances.',
        params: [
          ['PolygonGroup (const FPolygonGroupID)', 'Group (material slot) for the triangle.'],
          ['VertexInstanceIDs (TArrayView<const FVertexInstanceID>)', 'Three vertex instances forming the triangle.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Triangles reference vertex instances, not vertices directly. Create a vertex instance for each corner.',
        snippetTitle: 'Commit the description to a static mesh (editor)',
        snippet: `// After filling Desc with vertices, instances, and triangles:
UStaticMesh::FBuildMeshDescriptionsParams Params;
Params.bFastBuild = true;
NewStaticMesh->BuildFromMeshDescriptions({ &Desc }, Params);`,
      },
    ],
    related: ['FDynamicMesh3', 'UStaticMesh', 'UDynamicMesh'],
  },
];
