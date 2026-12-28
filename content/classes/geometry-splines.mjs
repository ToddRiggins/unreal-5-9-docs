// Wave 4 — Splines, Decals & Procedural/Dynamic Meshes (7 classes)
export const GEOMETRY_SPLINES = [
  {
    name: 'USplineComponent',
    category: 'Splines, Decals & Dynamic Meshes',
    categoryId: 'geometry-splines',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/SplineComponent.h',
    kind: 'UPrimitiveComponent class',
    inherits: ['UPrimitiveComponent', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Editable 3D Bezier/Catmull-Rom curve component for roads, rails, camera tracks, AI patrol routes, cables, and PCG path sampling.',
    overview: 'USplineComponent stores an ordered array of control points with positions, tangents, rotations, and scales, and evaluates smooth 3D curves at any distance or time along the spline. It is the backbone for spline-following cameras, roller coasters, race tracks, river meshes, and PCG road/fence generators.',
    whenToUse: 'Use USplineComponent whenever an actor, camera, projectile, mesh chain, or PCG graph needs to follow or sample a smooth 3D path.',
    properties: [
      { name: 'bClosedLoop', type: 'bool', desc: 'Connects the last spline point smoothly back to point 0.' },
      { name: 'ReparamStepsPerSegment', type: 'int32', desc: 'Subdivision resolution used for accurate distance-to-time lookup tables.' },
      { name: 'EditorUnselectedSplineSegmentColor', type: 'FLinearColor', desc: 'Viewport wireframe color for visualizing the spline in the editor.' },
    ],
    lifecycle: [
      { name: 'UpdateSpline()', desc: 'Rebuilds internal distance lookup tables after modifying points in C++.' },
    ],
    functions: [
      {
        name: 'GetLocationAtDistanceAlongSpline',
        signature: 'FVector GetLocationAtDistanceAlongSpline(float Distance, ESplineCoordinateSpace::Type CoordinateSpace) const',
        summary: 'Returns the exact 3D point on the spline at a given arc-length distance (in centimeters) from the start.',
        params: [
          ['Distance', 'Distance along the spline in cm (0 to GetSplineLength()).'],
          ['CoordinateSpace', 'ESplineCoordinateSpace::World or ESplineCoordinateSpace::Local.'],
        ],
        blueprint: 'Get Location at Distance Along Spline',
        gotcha: 'Always use Distance-based queries (not InputKey/Time) when moving objects at constant speed — InputKey speed varies with segment length.',
        snippetTitle: 'Move a rail-cart actor smoothly along a spline at constant speed',
        snippet: `DistanceTraveled = FMath::Fmod(DistanceTraveled + SpeedCmPerSec * DeltaTime, TrackSpline->GetSplineLength());
const FVector NewLoc = TrackSpline->GetLocationAtDistanceAlongSpline(DistanceTraveled, ESplineCoordinateSpace::World);
const FRotator NewRot = TrackSpline->GetRotationAtDistanceAlongSpline(DistanceTraveled, ESplineCoordinateSpace::World);
SetActorLocationAndRotation(NewLoc, NewRot);`,
      },
      {
        name: 'GetTransformAtDistanceAlongSpline',
        signature: 'FTransform GetTransformAtDistanceAlongSpline(float Distance, ESplineCoordinateSpace::Type CoordinateSpace, bool bUseScale = false) const',
        summary: 'Returns location, rotation, and optionally scale at a distance along the spline in a single call.',
        params: [
          ['Distance', 'Distance along the spline in cm.'],
          ['CoordinateSpace', 'World or Local coordinate space.'],
          ['bUseScale', 'If true, includes interpolated spline point scale.'],
        ],
        blueprint: 'Get Transform at Distance Along Spline',
        gotcha: 'Set bUseScale = false when placing rigid props like fence posts so spline stretching does not distort them.',
        snippetTitle: 'Place evenly spaced lamp posts along a road spline',
        snippet: `const float Len = RoadSpline->GetSplineLength();
for (float D = 0.f; D < Len; D += 600.f)
{
    const FTransform Xf = RoadSpline->GetTransformAtDistanceAlongSpline(D, ESplineCoordinateSpace::World, false);
    LampISM->AddInstance(Xf, true);
}`,
      },
      {
        name: 'FindLocationClosestToWorldLocation',
        signature: 'FVector FindLocationClosestToWorldLocation(const FVector& WorldLocation, ESplineCoordinateSpace::Type CoordinateSpace) const',
        summary: 'Projects an arbitrary world position onto the nearest point on the spline.',
        params: [
          ['WorldLocation', 'Query point in world space (e.g. the player\'s current position).'],
          ['CoordinateSpace', 'Coordinate space for the returned closest point.'],
        ],
        blueprint: 'Find Location Closest to World Location',
        gotcha: 'Great for snapping a grind-rail character or constraining a 2.5D side-scroller camera to a curved track.',
        snippetTitle: 'Snap a player to the nearest point on a grind rail',
        snippet: `const FVector SnapPoint = RailSpline->FindLocationClosestToWorldLocation(
    PlayerChar->GetActorLocation(), ESplineCoordinateSpace::World);`,
      },
      {
        name: 'AddSplinePoint',
        signature: 'void AddSplinePoint(const FVector& Position, ESplineCoordinateSpace::Type CoordinateSpace, bool bUpdateSpline = true)',
        summary: 'Appends a new control point to the spline at runtime or in Construction Script.',
        params: [
          ['Position', 'Point position in the specified coordinate space.'],
          ['CoordinateSpace', 'World or Local space.'],
          ['bUpdateSpline', 'Set false while adding many points in a loop, then call UpdateSpline() once at the end.'],
        ],
        blueprint: 'Add Spline Point',
        gotcha: 'Passing bUpdateSpline = true inside a 100-point loop rebuilds the lookup table 100 times; batch with false and call UpdateSpline() once.',
        snippetTitle: 'Build a procedural lightning-arc spline in a single update',
        snippet: `ArcSpline->ClearSplinePoints(false);
for (const FVector& Pt : PathPoints)
{
    ArcSpline->AddSplinePoint(Pt, ESplineCoordinateSpace::World, false);
}
ArcSpline->UpdateSpline();`,
      },
    ],
    related: ['USplineMeshComponent', 'UInstancedStaticMeshComponent', 'UPCGComponent'],
  },
  {
    name: 'USplineMeshComponent',
    category: 'Splines, Decals & Dynamic Meshes',
    categoryId: 'geometry-splines',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/SplineMeshComponent.h',
    kind: 'UStaticMeshComponent class',
    inherits: ['UStaticMeshComponent', 'UMeshComponent', 'UPrimitiveComponent', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Deforms a UStaticMesh smoothly between a start point/tangent and an end point/tangent — ideal for curved roads, pipes, cables, and bridges.',
    overview: 'USplineMeshComponent takes a regular Static Mesh and bends its vertices along a cubic Hermite spline defined by StartPos/StartTangent and EndPos/EndTangent. In UE 5.9, Nanite Spline Meshes are supported directly, enabling high-detail curved roads, pipes, and trim sheets without manual LOD hand-authoring.',
    whenToUse: 'Use USplineMeshComponent in Construction Scripts or procedural builders to stretch modular Static Meshes smoothly along a USplineComponent.',
    properties: [
      { name: 'ForwardAxis', type: 'ESplineMeshAxis::Type', desc: 'Which local mesh axis (X, Y, or Z) bends along the spline direction.' },
      { name: 'SplineParams', type: 'FSplineMeshParams', desc: 'Struct holding StartPos, StartTangent, EndPos, EndTangent, StartScale, EndScale, and Roll.' },
      { name: 'bSmoothInterpRollScale', type: 'bool', desc: 'Uses smooth Hermite interpolation for roll and scale instead of linear.' },
    ],
    lifecycle: [
      { name: 'UpdateMesh()', desc: 'Recomputes collision and render deformation after changing start/end positions or tangents.' },
    ],
    functions: [
      {
        name: 'SetStartAndEnd',
        signature: 'void SetStartAndEnd(FVector StartPos, FVector StartTangent, FVector EndPos, FVector EndTangent, bool bUpdateMesh = true)',
        summary: 'Sets the local-space start and end positions and tangents that deform the mesh.',
        params: [
          ['StartPos', 'Start position in component-local space.'],
          ['StartTangent', 'Start tangent vector in local space.'],
          ['EndPos', 'End position in component-local space.'],
          ['EndTangent', 'End tangent vector in local space.'],
          ['bUpdateMesh', 'If true, immediately updates deformed rendering and collision.'],
        ],
        blueprint: 'Set Start and End',
        gotcha: 'Positions and tangents must be in LOCAL space of the SplineMeshComponent — passing world-space coordinates from USplineComponent will offset the mesh wildly.',
        snippetTitle: 'Deform one road segment between two consecutive spline points',
        snippet: `FVector StartPos, StartTan, EndPos, EndTan;
RoadSpline->GetLocationAndTangentAtSplinePoint(i, StartPos, StartTan, ESplineCoordinateSpace::Local);
RoadSpline->GetLocationAndTangentAtSplinePoint(i + 1, EndPos, EndTan, ESplineCoordinateSpace::Local);

USplineMeshComponent* Seg = NewObject<USplineMeshComponent>(this);
Seg->SetStaticMesh(RoadSegmentMesh);
Seg->SetForwardAxis(ESplineMeshAxis::X);
Seg->SetStartAndEnd(StartPos, StartTan, EndPos, EndTan, true);
Seg->AttachToComponent(RoadSpline, FAttachmentTransformRules::KeepRelativeTransform);
Seg->RegisterComponent();`,
      },
      {
        name: 'SetStartScale',
        signature: 'void SetStartScale(FVector2D StartScale, bool bUpdateMesh = true)',
        summary: 'Scales the cross-section (width/height) of the mesh at the start point.',
        params: [
          ['StartScale', '2D cross-section scale perpendicular to ForwardAxis.'],
          ['bUpdateMesh', 'Whether to rebuild deformation immediately.'],
        ],
        blueprint: 'Set Start Scale',
        gotcha: 'Pair with SetEndScale() to taper vines, tentacles, or narrowing riverbeds smoothly.',
        snippetTitle: 'Taper a vine segment from thick base to thin tip',
        snippet: `VineSeg->SetStartScale(FVector2D(1.5f, 1.5f), false);
VineSeg->SetEndScale(FVector2D(0.4f, 0.4f), true);`,
      },
      {
        name: 'SetStartRoll',
        signature: 'void SetStartRoll(float StartRoll, bool bUpdateMesh = true)',
        summary: 'Sets the twist angle (in radians) around ForwardAxis at the start of the segment.',
        params: [
          ['StartRoll', 'Roll angle in radians.'],
          ['bUpdateMesh', 'Whether to rebuild deformation immediately.'],
        ],
        blueprint: 'Set Start Roll',
        gotcha: 'Takes RADIANS (not degrees) — use FMath::DegreesToRadians() when converting from designer inputs.',
        snippetTitle: 'Bank a curved racetrack segment by 15 degrees',
        snippet: `TrackSeg->SetStartRoll(FMath::DegreesToRadians(15.f), false);
TrackSeg->SetEndRoll(FMath::DegreesToRadians(15.f), true);`,
      },
      {
        name: 'SetForwardAxis',
        signature: 'void SetForwardAxis(ESplineMeshAxis::Type InForwardAxis, bool bUpdateMesh = true)',
        summary: 'Defines which local axis of the Static Mesh stretches along the spline.',
        params: [
          ['InForwardAxis', 'ESplineMeshAxis::X, Y, or Z.'],
          ['bUpdateMesh', 'Whether to rebuild deformation immediately.'],
        ],
        blueprint: 'Set Forward Axis',
        gotcha: 'If your modular pipe or road mesh stretches sideways, its authored forward axis is likely Y instead of X.',
        snippetTitle: 'Configure a Y-forward pipe mesh for spline bending',
        snippet: `PipeSeg->SetForwardAxis(ESplineMeshAxis::Y, true);`,
      },
    ],
    related: ['USplineComponent', 'UStaticMeshComponent', 'UInstancedStaticMeshComponent'],
  },
  {
    name: 'UDecalComponent',
    category: 'Splines, Decals & Dynamic Meshes',
    categoryId: 'geometry-splines',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/DecalComponent.h',
    kind: 'USceneComponent class',
    inherits: ['USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Projects a Deferred Decal material (bullet holes, scorch marks, puddles, graffiti, AoE indicators) onto any world geometry inside its box volume.',
    overview: 'UDecalComponent projects a Material whose Material Domain is set to Deferred Decal along its local -X axis onto static meshes, skeletal meshes, and landscapes within DecalSize. Supports automatic timed fade-out (SetFadeOut), sort ordering for layered decals, and dynamic material instances for animated AoE telegraph rings.',
    whenToUse: 'Use UDecalComponent for bullet impacts, blood/scorch splatters, tire tracks, ground AoE spell indicators, and environmental weathering.',
    properties: [
      { name: 'DecalMaterial', type: 'TObjectPtr<UMaterialInterface>', desc: 'Material with Material Domain = Deferred Decal.' },
      { name: 'DecalSize', type: 'FVector', desc: 'Half-extents of the projection box (X = projection depth, Y/Z = width/height).' },
      { name: 'SortOrder', type: 'int32', desc: 'Higher SortOrder decals draw on top of lower ones when overlapping.' },
      { name: 'FadeScreenSize', type: 'float', desc: 'Screen-space size threshold below which the decal culls out for performance.' },
    ],
    lifecycle: [
      { name: 'SetFadeOut(StartDelay, Duration, bDestroyOwner)', desc: 'Starts a smooth alpha fade-out and optionally destroys the owning actor when done.' },
    ],
    functions: [
      {
        name: 'CreateDynamicMaterialInstance',
        signature: 'UMaterialInstanceDynamic* CreateDynamicMaterialInstance()',
        summary: 'Creates and assigns a runtime UMaterialInstanceDynamic from DecalMaterial so you can animate scalar/vector parameters.',
        params: [],
        blueprint: 'Create Dynamic Material Instance',
        gotcha: 'Cache the returned UMaterialInstanceDynamic* once at spawn; calling this every tick leaks material instances.',
        snippetTitle: 'Animate a ground AoE telegraph ring filling up before an explosion',
        snippet: `UMaterialInstanceDynamic* AoEDMI = AoEDecal->CreateDynamicMaterialInstance();
if (AoEDMI)
{
    AoEDMI->SetScalarParameterValue(TEXT("ChargeProgress"), ChargeAlpha);
    AoEDMI->SetVectorParameterValue(TEXT("RingColor"), FLinearColor::Red);
}`,
      },
      {
        name: 'SetFadeOut',
        signature: 'void SetFadeOut(float StartDelay, float Duration, bool bDestroyOwnerAfterFade = true)',
        summary: 'Fades the decal out smoothly over Duration seconds after StartDelay, optionally destroying its owning actor.',
        params: [
          ['StartDelay', 'Seconds to remain fully visible before fading.'],
          ['Duration', 'Fade-out duration in seconds.'],
          ['bDestroyOwnerAfterFade', 'If true, destroys the owning actor once fade completes (set false if attached to a character!).'],
        ],
        blueprint: 'Set Fade Out',
        gotcha: 'NEVER leave bDestroyOwnerAfterFade = true when a decal is attached to a player or enemy character — it will destroy the character when the decal fades!',
        snippetTitle: 'Spawn a bullet scorch mark that fades out after 10 seconds',
        snippet: `UDecalComponent* Decal = UGameplayStatics::SpawnDecalAttached(
    ScorchMaterial, FVector(12.f, 24.f, 24.f), Hit.GetComponent(), Hit.BoneName,
    Hit.ImpactPoint, Hit.ImpactNormal.Rotation(), EAttachLocation::KeepWorldPosition, 12.f);
if (Decal)
{
    Decal->SetFadeOut(10.f, 2.f, false);
}`,
      },
      {
        name: 'SetDecalMaterial',
        signature: 'void SetDecalMaterial(UMaterialInterface* NewDecalMaterial)',
        summary: 'Swaps the projected Deferred Decal material at runtime.',
        params: [
          ['NewDecalMaterial', 'A material whose Material Domain is set to Deferred Decal.'],
        ],
        blueprint: 'Set Decal Material',
        gotcha: 'Assigning a Surface-domain material to a DecalComponent renders nothing and logs a warning.',
        snippetTitle: 'Swap a capture-zone decal material when ownership changes',
        snippet: `ZoneDecal->SetDecalMaterial(bOwnedByTeamA ? TeamADecalMat : TeamBDecalMat);`,
      },
      {
        name: 'SetSortOrder',
        signature: 'void SetSortOrder(int32 Value)',
        summary: 'Sets the draw priority when multiple decals overlap on the same surface.',
        params: [
          ['Value', 'Integer priority; higher values render on top.'],
        ],
        blueprint: 'Set Sort Order',
        gotcha: 'Keep SortOrder values in a small intentional range (0–10) to avoid sorting surprises across levels.',
        snippetTitle: 'Ensure UI ground selection rings always draw above puddles and scorch marks',
        snippet: `SelectionRingDecal->SetSortOrder(5);`,
      },
    ],
    related: ['UMaterialInstanceDynamic', 'UGameplayStatics', 'USceneComponent'],
  },
  {
    name: 'UProceduralMeshComponent',
    category: 'Splines, Decals & Dynamic Meshes',
    categoryId: 'geometry-splines',
    accent: 'emerald',
    module: 'ProceduralMeshComponent',
    buildCs: 'ProceduralMeshComponent',
    include: 'ProceduralMeshComponent.h',
    kind: 'UMeshComponent class',
    inherits: ['UMeshComponent', 'UPrimitiveComponent', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Runtime mesh component that builds renderable geometry and Chaos collision directly from raw vertex, triangle, normal, and UV arrays.',
    overview: 'UProceduralMeshComponent lets you generate custom 3D meshes from code at runtime — such as voxel chunks, marching-cubes terrain, ribbon trails, or sliced props — by passing TArrays of vertices, triangle indices, normals, UVs, and vertex colors into CreateMeshSection(). For heavy CSG/boolean modeling or UV unwrapping, prefer UDynamicMeshComponent. Add "ProceduralMeshComponent" to Build.cs.',
    whenToUse: 'Use UProceduralMeshComponent for fast, simple runtime mesh generation from raw vertex/index buffers (such as voxel chunks or custom terrain tiles) where you already compute your own triangles.',
    properties: [
      { name: 'bUseAsyncCooking', type: 'bool', desc: 'Cooks Chaos collision meshes asynchronously on a worker thread to avoid game-thread hitches.' },
      { name: 'bUseComplexAsSimpleCollision', type: 'bool', desc: 'Uses the exact triangle mesh for collision queries instead of convex hulls.' },
    ],
    lifecycle: [
      { name: 'CreateMeshSection()', desc: 'Uploads a new mesh section (vertices, triangles, normals, UVs) and optionally builds collision.' },
    ],
    functions: [
      {
        name: 'CreateMeshSection_LinearColor',
        signature: 'void CreateMeshSection_LinearColor(int32 SectionIndex, const TArray<FVector>& Vertices, const TArray<int32>& Triangles, const TArray<FVector>& Normals, const TArray<FVector2D>& UV0, const TArray<FLinearColor>& VertexColors, const TArray<FProcMeshTangent>& Tangents, bool bCreateCollision)',
        summary: 'Creates or replaces a mesh section from raw geometry arrays, with optional Chaos collision generation.',
        params: [
          ['SectionIndex', 'Zero-based section index (maps directly to material slot index).'],
          ['Vertices', 'Local-space vertex positions.'],
          ['Triangles', 'Index triples (counter-clockwise winding for outward-facing normals in Unreal).'],
          ['Normals', 'Per-vertex normal vectors (same length as Vertices, or empty).'],
          ['UV0', 'Primary texture coordinates.'],
          ['VertexColors', 'Per-vertex linear RGBA colors.'],
          ['Tangents', 'Per-vertex tangent vectors for normal mapping.'],
          ['bCreateCollision', 'If true, cooks Chaos collision for this section.'],
        ],
        blueprint: 'Create Mesh Section (Linear Color)',
        gotcha: 'Enable bUseAsyncCooking = true before calling CreateMeshSection with bCreateCollision = true on large voxel chunks to prevent frame drops.',
        snippetTitle: 'Build a textured quad mesh section with collision in C++',
        snippet: `TArray<FVector> Verts = { {0,0,0}, {0,100,0}, {100,100,0}, {100,0,0} };
TArray<int32> Tris = { 0, 1, 2, 0, 2, 3 };
TArray<FVector> Normals(4, FVector::UpVector);
TArray<FVector2D> UVs = { {0,0}, {0,1}, {1,1}, {1,0} };
TArray<FLinearColor> Colors(4, FLinearColor::White);
TArray<FProcMeshTangent> Tangents;

ProcMesh->bUseAsyncCooking = true;
ProcMesh->CreateMeshSection_LinearColor(0, Verts, Tris, Normals, UVs, Colors, Tangents, true);`,
      },
      {
        name: 'UpdateMeshSection_LinearColor',
        signature: 'void UpdateMeshSection_LinearColor(int32 SectionIndex, const TArray<FVector>& Vertices, const TArray<FVector>& Normals, const TArray<FVector2D>& UV0, const TArray<FLinearColor>& VertexColors, const TArray<FProcMeshTangent>& Tangents)',
        summary: 'Fast vertex-buffer update when topology (triangle indices and vertex count) has not changed — ideal for animated water or cloth.',
        params: [
          ['SectionIndex', 'Existing section index to update.'],
          ['Vertices', 'Updated vertex positions (must match original vertex count).'],
          ['Normals', 'Updated normals.'],
          ['UV0', 'Updated UVs.'],
          ['VertexColors', 'Updated vertex colors.'],
          ['Tangents', 'Updated tangents.'],
        ],
        blueprint: 'Update Mesh Section (Linear Color)',
        gotcha: 'UpdateMeshSection does NOT recook collision by default; if physics must match, recreate the section or throttle updates.',
        snippetTitle: 'Animate wave heights on an existing procedural water grid',
        snippet: `ProcMesh->UpdateMeshSection_LinearColor(0, AnimatedVerts, AnimatedNormals, UVs, Colors, Tangents);`,
      },
      {
        name: 'ClearMeshSection',
        signature: 'void ClearMeshSection(int32 SectionIndex)',
        summary: 'Removes geometry and collision for a single section without affecting other sections.',
        params: [
          ['SectionIndex', 'Section index to clear.'],
        ],
        blueprint: 'Clear Mesh Section',
        gotcha: 'Use ClearAllMeshSections() when recycling a pooled voxel chunk actor.',
        snippetTitle: 'Clear an empty voxel sub-chunk section',
        snippet: `ProcMesh->ClearMeshSection(SubChunkIndex);`,
      },
      {
        name: 'ClearAllMeshSections',
        signature: 'void ClearAllMeshSections()',
        summary: 'Clears all mesh sections and releases their render and collision buffers.',
        params: [],
        blueprint: 'Clear All Mesh Sections',
        gotcha: 'Does not clear material slot assignments automatically — call SetMaterial() if reusing slots for different materials.',
        snippetTitle: 'Reset a pooled procedural mesh actor before returning it to the pool',
        snippet: `ProcMesh->ClearAllMeshSections();`,
      },
    ],
    related: ['UDynamicMeshComponent', 'UDynamicMesh', 'UStaticMeshComponent', 'UKismetProceduralMeshLibrary', 'UGeometryScriptLibrary_MeshPrimitiveFunctions'],
  },
  {
    name: 'UDynamicMeshComponent',
    category: 'Splines, Decals & Dynamic Meshes',
    categoryId: 'geometry-splines',
    accent: 'emerald',
    module: 'GeometryFramework',
    buildCs: 'GeometryFramework',
    include: 'Components/DynamicMeshComponent.h',
    kind: 'UBaseDynamicMeshComponent class',
    inherits: ['UBaseDynamicMeshComponent', 'UMeshComponent', 'UPrimitiveComponent', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Modern UE 5 Geometry Scripting mesh component — supports runtime booleans, remeshing, UV projection, sculpting, and fast partial updates.',
    overview: 'UDynamicMeshComponent is Unreal Engine 5\'s modern successor to UProceduralMeshComponent. It wraps a UDynamicMesh (backed by FDynamicMesh3) and plugs directly into Geometry Script (UGeometryScriptLibrary_*), enabling boolean subtractions, extrusions, bevels, voxel remeshing, and automatic collision updates at runtime or in editor tools. Add "GeometryFramework" (and "GeometryScriptingCore" for Geometry Script) to Build.cs.',
    whenToUse: 'Use UDynamicMeshComponent whenever you want runtime boolean cuts, procedural architecture, destructible/carvable surfaces, or Geometry Script workflows.',
    properties: [
      { name: 'MeshObject', type: 'TObjectPtr<UDynamicMesh>', desc: 'The owned UDynamicMesh container holding the underlying FDynamicMesh3.' },
      { name: 'CollisionType', type: 'ECollisionTraceFlag', desc: 'Controls simple vs complex Chaos collision generation.' },
      { name: 'bEnableComplexCollision', type: 'bool', desc: 'Enables per-triangle complex collision queries on the dynamic mesh.' },
    ],
    lifecycle: [
      { name: 'NotifyMeshUpdated()', desc: 'Pushes dirty geometry changes from UDynamicMesh to the GPU render proxy and collision.' },
    ],
    functions: [
      {
        name: 'GetDynamicMesh',
        signature: 'virtual UDynamicMesh* GetDynamicMesh() override',
        summary: 'Returns the component\'s UDynamicMesh object so you can pass it into Geometry Script functions or edit its FDynamicMesh3 directly.',
        params: [],
        blueprint: 'Get Dynamic Mesh',
        gotcha: 'After editing the underlying FDynamicMesh3 in C++, call NotifyMeshUpdated() (or use UDynamicMesh::EditMesh) so the viewport and collision refresh.',
        snippetTitle: 'Carve a boolean crater into a Dynamic Mesh at runtime',
        snippet: `if (UDynamicMesh* TargetMesh = DynamicMeshComp->GetDynamicMesh())
{
    TargetMesh->EditMesh([](FDynamicMesh3& Mesh)
    {
        // Direct FDynamicMesh3 edits here; NotifyMeshUpdated fires automatically
    });
    DynamicMeshComp->UpdateCollision(false);
}`,
      },
      {
        name: 'UpdateCollision',
        signature: 'void UpdateCollision(bool bOnlyIfPending = true)',
        summary: 'Rebuilds Chaos simple/complex collision geometry to match the latest mesh edits.',
        params: [
          ['bOnlyIfPending', 'If true, only rebuilds when the mesh has been marked dirty since the last cook.'],
        ],
        blueprint: 'Update Collision',
        gotcha: 'Avoid calling UpdateCollision() every single frame during continuous sculpting — defer until mouse-up or throttle to ~5–10 Hz.',
        snippetTitle: 'Rebuild Chaos collision immediately after a boolean cut',
        snippet: `DynamicMeshComp->UpdateCollision(false);`,
      },
      {
        name: 'ConfigureMaterialSet',
        signature: 'virtual void ConfigureMaterialSet(const TArray<UMaterialInterface*>& NewMaterialSet, bool bDeleteExtraSlots = true)',
        summary: 'Assigns the full material array matching the mesh\'s polygon MaterialIDs.',
        params: [
          ['NewMaterialSet', 'Ordered list of materials indexed by triangle MaterialID.'],
          ['bDeleteExtraSlots', 'If true, trims unused trailing material slots.'],
        ],
        blueprint: 'Configure Material Set',
        gotcha: 'MaterialID attributes on the FDynamicMesh3 must stay within [0, NewMaterialSet.Num() - 1] or triangles fall back to the default checkerboard material.',
        snippetTitle: 'Assign exterior and interior cut-face materials to a carvable wall',
        snippet: `DynamicMeshComp->ConfigureMaterialSet({ ConcreteOuterMat, RebarInnerMat });`,
      },
      {
        name: 'NotifyMeshUpdated',
        signature: 'virtual void NotifyMeshUpdated() override',
        summary: 'Marks the render proxy dirty and uploads modified vertex/triangle data to the GPU.',
        params: [],
        blueprint: 'Notify Mesh Updated',
        gotcha: 'Geometry Script Blueprint nodes call this automatically; you only need to call it manually after direct raw FDynamicMesh3 pointer mutations.',
        snippetTitle: 'Flush manual mesh edits to the renderer',
        snippet: `DynamicMeshComp->NotifyMeshUpdated();`,
      },
    ],
    related: ['UDynamicMesh', 'UProceduralMeshComponent', 'UStaticMeshComponent', 'ADynamicMeshActor', 'FDynamicMesh3', 'UGeometryScriptLibrary_MeshBooleanFunctions'],
  },
  {
    name: 'UDynamicMesh',
    category: 'Splines, Decals & Dynamic Meshes',
    categoryId: 'geometry-splines',
    accent: 'emerald',
    module: 'GeometryFramework',
    buildCs: 'GeometryFramework',
    include: 'UDynamicMesh.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'UObject wrapper around Unreal\'s FDynamicMesh3 half-edge triangle mesh — the core data object passed through all Geometry Script operations.',
    overview: 'UDynamicMesh holds a mutable FDynamicMesh3 triangle mesh with attributes (normals, UVs, polygroups, material IDs, vertex colors) and exposes thread-safe ProcessMesh/EditMesh callbacks plus Blueprint-friendly Geometry Script integration. You can pool temporary UDynamicMesh instances via UDynamicMeshPool for zero-GC runtime boolean cuts.',
    whenToUse: 'Use UDynamicMesh as the working mesh object for Geometry Script operations, procedural asset builders, or runtime mesh boolean/deform pipelines.',
    properties: [
      { name: 'MeshModifiedBPEvent', type: 'FOnDynamicMeshModifiedBP', desc: 'Blueprint-assignable delegate fired whenever the mesh is edited.' },
    ],
    lifecycle: [
      { name: 'Reset()', desc: 'Clears all vertices, triangles, and attributes back to an empty mesh.' },
    ],
    functions: [
      {
        name: 'EditMesh',
        signature: 'void EditMesh(TFunctionRef<void(FDynamicMesh3&)> EditFunc, EDynamicMeshChangeType ChangeType = EDynamicMeshChangeType::GeneralEdit, EDynamicMeshAttributeChangeFlags ChangeFlags = EDynamicMeshAttributeChangeFlags::Unknown, bool bDeferChangeEvents = false)',
        summary: 'Safely mutates the internal FDynamicMesh3 inside a lambda and automatically broadcasts mesh-changed notifications.',
        params: [
          ['EditFunc', 'Lambda receiving mutable FDynamicMesh3& reference.'],
          ['ChangeType', 'Hint describing what changed (GeneralEdit, DeformEdit, AttributeEdit) for faster GPU updates.'],
          ['ChangeFlags', 'Bitmask of modified attributes.'],
          ['bDeferChangeEvents', 'If true, suppresses immediate component notifications until batched edits finish.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Pass EDynamicMeshChangeType::DeformEdit when only moving vertex positions — it avoids rebuilding the entire index buffer on the GPU.',
        snippetTitle: 'Displace every vertex upward using a sine wave in EditMesh',
        snippet: `DynMesh->EditMesh([Time](FDynamicMesh3& Mesh)
{
    for (int32 Vid : Mesh.VertexIndicesItr())
    {
        FVector3d Pos = Mesh.GetVertex(Vid);
        Pos.Z += FMath::Sin(Pos.X * 0.05 + Time) * 10.0;
        Mesh.SetVertex(Vid, Pos);
    }
}, EDynamicMeshChangeType::DeformEdit);`,
      },
      {
        name: 'ProcessMesh',
        signature: 'void ProcessMesh(TFunctionRef<void(const FDynamicMesh3&)> ProcessFunc) const',
        summary: 'Reads the internal FDynamicMesh3 safely via a const lambda without triggering dirty/rebuild events.',
        params: [
          ['ProcessFunc', 'Lambda receiving const FDynamicMesh3& for read-only inspection.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Prefer ProcessMesh() over EditMesh() whenever you are only querying bounds, vertex counts, or ray intersections.',
        snippetTitle: 'Read the bounding box and triangle count of a UDynamicMesh',
        snippet: `int32 TriCount = 0;
DynMesh->ProcessMesh([&TriCount](const FDynamicMesh3& Mesh)
{
    TriCount = Mesh.TriangleCount();
});`,
      },
      {
        name: 'Reset',
        signature: 'UDynamicMesh* Reset()',
        summary: 'Empties all geometry and attributes from the mesh so it can be rebuilt cleanly from scratch.',
        params: [],
        blueprint: 'Reset',
        gotcha: 'Resetting a UDynamicMesh reuses its allocated object without creating GC pressure — ideal for Construction Script rebuilds.',
        snippetTitle: 'Clear a UDynamicMesh before regenerating a procedural pillar',
        snippet: `DynamicMeshComp->GetDynamicMesh()->Reset();`,
      },
      {
        name: 'GetTriangleCount',
        signature: 'int32 GetTriangleCount() const',
        summary: 'Returns the current number of triangles stored in the mesh.',
        params: [],
        blueprint: 'Get Triangle Count',
        gotcha: 'Quick way to verify a boolean operation did not produce an empty mesh before cooking collision.',
        snippetTitle: 'Skip collision cooking if a procedural mesh is empty',
        snippet: `if (DynMesh->GetTriangleCount() > 0)
{
    DynamicMeshComp->UpdateCollision(false);
}`,
      },
    ],
    related: ['UDynamicMeshComponent', 'UProceduralMeshComponent', 'FDynamicMesh3', 'UDynamicMeshPool', 'UGeometryScriptLibrary_MeshBasicEditFunctions', 'FMeshDescription'],
  },
  {
    name: 'UInstancedStaticMeshComponent',
    category: 'Splines, Decals & Dynamic Meshes',
    categoryId: 'geometry-splines',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/InstancedStaticMeshComponent.h',
    kind: 'UStaticMeshComponent class',
    inherits: ['UStaticMeshComponent', 'UMeshComponent', 'UPrimitiveComponent', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: ['UHierarchicalInstancedStaticMeshComponent'],
    oneLiner: 'Renders thousands of copies of a single Static Mesh in one GPU draw call, with per-instance transforms and custom float data.',
    overview: 'UInstancedStaticMeshComponent (ISM) batches many identical Static Meshes (trees, rocks, fence posts, bullets, voxel blocks) into a single GPU-instanced draw call. With Nanite enabled in UE 5.9, ISM handles per-instance culling and LOD automatically without needing HISM. You can also pass per-instance float values (color tint, wear, emissive glow) straight to the material via SetCustomDataValue().',
    whenToUse: 'Use UInstancedStaticMeshComponent whenever you need dozens to tens of thousands of repeated static props, foliage, tiles, or modular parts with minimal draw calls.',
    properties: [
      { name: 'NumCustomDataFloats', type: 'int32', desc: 'Number of extra per-instance float values accessible in Materials via the PerInstanceCustomData node.' },
      { name: 'InstanceStartCullDistance', type: 'int32', desc: 'Distance (cm) at which instances begin fading/culling out.' },
      { name: 'InstanceEndCullDistance', type: 'int32', desc: 'Distance (cm) beyond which all instances are culled (0 = no distance cull).' },
    ],
    lifecycle: [
      { name: 'MarkRenderStateDirty()', desc: 'Triggers GPU instance buffer upload after batched transforms/custom data updates.' },
    ],
    functions: [
      {
        name: 'AddInstance',
        signature: 'virtual int32 AddInstance(const FTransform& InstanceTransform, bool bWorldSpace = false)',
        summary: 'Adds a new mesh instance and returns its zero-based instance index.',
        params: [
          ['InstanceTransform', 'Transform of the new instance.'],
          ['bWorldSpace', 'If true, InstanceTransform is interpreted in world space rather than component-local space.'],
        ],
        blueprint: 'Add Instance',
        gotcha: 'When adding thousands of instances at once, use AddInstances(TArray<FTransform>, ...) instead of calling AddInstance() in a loop for much faster buffer allocation.',
        snippetTitle: 'Scatter 500 asteroid instances with randomized scale and per-instance tint',
        snippet: `AsteroidISM->NumCustomDataFloats = 1;
for (int32 i = 0; i < 500; ++i)
{
    FTransform Xf(FRotator(FMath::FRand() * 360.f, FMath::FRand() * 360.f, 0.f),
                  FMath::VRand() * 8000.f,
                  FVector(FMath::FRandRange(0.5f, 2.5f)));
    const int32 Idx = AsteroidISM->AddInstance(Xf, true);
    AsteroidISM->SetCustomDataValue(Idx, 0, FMath::FRand(), false);
}
AsteroidISM->MarkRenderStateDirty();`,
      },
      {
        name: 'UpdateInstanceTransform',
        signature: 'virtual bool UpdateInstanceTransform(int32 InstanceIndex, const FTransform& NewInstanceTransform, bool bWorldSpace = false, bool bMarkRenderStateDirty = false, bool bTeleport = false)',
        summary: 'Moves, rotates, or scales an existing instance by index.',
        params: [
          ['InstanceIndex', 'Index of the instance to update.'],
          ['NewInstanceTransform', 'New transform.'],
          ['bWorldSpace', 'True if NewInstanceTransform is in world space.'],
          ['bMarkRenderStateDirty', 'Set false inside loops and true only on the final update.'],
          ['bTeleport', 'If true, skips physics velocity calculation for the move.'],
        ],
        blueprint: 'Update Instance Transform',
        gotcha: 'Leaving bMarkRenderStateDirty = true inside a per-frame loop over 1,000 instances stalls the render thread; pass false and call MarkRenderStateDirty() once after the loop.',
        snippetTitle: 'Animate floating crystal instances smoothly in Tick',
        snippet: `for (int32 i = 0; i < CrystalISM->GetInstanceCount(); ++i)
{
    FTransform Xf;
    CrystalISM->GetInstanceTransform(i, Xf, true);
    Xf.AddToTranslation(FVector(0, 0, FMath::Sin(Time + i) * 0.5f));
    CrystalISM->UpdateInstanceTransform(i, Xf, true, false, true);
}
CrystalISM->MarkRenderStateDirty();`,
      },
      {
        name: 'RemoveInstance',
        signature: 'virtual bool RemoveInstance(int32 InstanceIndex)',
        summary: 'Removes an instance from the component.',
        params: [
          ['InstanceIndex', 'Index of the instance to remove.'],
        ],
        blueprint: 'Remove Instance',
        gotcha: 'RemoveInstance() uses swap-remove internally — the last instance moves into InstanceIndex! Remove indices in descending order (or use RemoveInstances()) when deleting multiple.',
        snippetTitle: 'Remove a mined ore node instance hit by a line trace',
        snippet: `if (Hit.Component == OreISM && Hit.Item != INDEX_NONE)
{
    OreISM->RemoveInstance(Hit.Item);
}`,
      },
      {
        name: 'SetCustomDataValue',
        signature: 'bool SetCustomDataValue(int32 InstanceIndex, int32 CustomDataIndex, float CustomDataValue, bool bMarkRenderStateDirty = false)',
        summary: 'Writes a per-instance float readable in the Material Graph via PerInstanceCustomData.',
        params: [
          ['InstanceIndex', 'Target instance index.'],
          ['CustomDataIndex', 'Zero-based float slot (< NumCustomDataFloats).'],
          ['CustomDataValue', 'Float value passed to the shader.'],
          ['bMarkRenderStateDirty', 'Set true on the last call to flush to GPU.'],
        ],
        blueprint: 'Set Custom Data Value',
        gotcha: 'You must set NumCustomDataFloats > CustomDataIndex BEFORE adding instances, otherwise SetCustomDataValue silently returns false.',
        snippetTitle: 'Highlight a hovered tile instance via PerInstanceCustomData',
        snippet: `TileISM->SetCustomDataValue(HoveredTileIndex, 0, 1.0f, true);`,
      },
    ],
    related: ['UStaticMeshComponent', 'USplineComponent', 'UPCGComponent'],
  },
];
