// Wave 1 — Core Math & Hits (4 classes/structs)
export const MATH_HITS = [
  {
    name: 'FVector',
    category: 'Math & Spatial',
    categoryId: 'math-spatial',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'Math/Vector.h',
    kind: 'Struct',
    inherits: [],
    children: [],
    oneLiner: 'A 3D point or direction (X, Y, Z) in double precision (UE 5.x Large World Coordinates).',
    overview: 'FVector represents a 3D position, direction, velocity, or scale in Unreal\'s left-handed Z-up coordinate system (X = Forward, Y = Right, Z = Up; 1 unit = 1 cm). Since Unreal Engine 5, FVector stores double-precision components (FVector3d) so large open worlds stay accurate kilometers from the origin.',
    whenToUse: 'Use FVector for world locations, movement directions, velocities, and offsets. Use FVector2D for 2D UI or stick axes, and FRotator / FQuat for orientations.',
    properties: [
      { name: 'X, Y, Z', type: 'double', desc: 'Coordinate components (X = Forward, Y = Right, Z = Up).' },
      { name: 'FVector::ZeroVector', type: 'static const FVector', desc: '(0, 0, 0) constant.' },
      { name: 'FVector::ForwardVector / UpVector / RightVector', type: 'static const FVector', desc: 'Unit axis constants: (1,0,0), (0,0,1), and (0,1,0).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'FVector::Dist / DistSquared',
        signature: 'static double Dist(const FVector& V1, const FVector& V2)',
        summary: 'Computes the Euclidean distance between two points. Use DistSquared when only comparing against a threshold to skip the square root.',
        params: [
          ['V1, V2', 'The two 3D points to measure between.'],
        ],
        blueprint: 'Distance (Vector)',
        snippetTitle: 'Check if an enemy is within melee range',
        snippet: `const double Range = 200.0;
if (FVector::DistSquared(GetActorLocation(), Enemy->GetActorLocation()) <= Range * Range)
{
    TriggerMeleeHit(Enemy);
}`,
      },
      {
        name: 'GetSafeNormal',
        signature: 'FVector GetSafeNormal(double Tolerance = UE_SMALL_NUMBER) const',
        summary: 'Returns a unit-length (length 1.0) copy of the vector, safely returning ZeroVector if the vector is too small to normalize.',
        params: [
          ['Tolerance', 'Minimum squared length below which ZeroVector is returned instead of NaN.'],
        ],
        blueprint: 'Normalize',
        gotcha: 'Prefer GetSafeNormal() over GetUnsafeNormal() so zero-length input never produces NaN positions.',
        snippetTitle: 'Compute the unit direction from a turret to its target',
        snippet: `const FVector AimDir = (Target->GetActorLocation() - TurretLoc).GetSafeNormal();
SpawnProjectile(TurretLoc, AimDir.Rotation());`,
      },
      {
        name: 'DotProduct / CrossProduct',
        signature: 'static double DotProduct(const FVector& A, const FVector& B)',
        summary: 'DotProduct measures alignment (+1 same direction, 0 perpendicular, -1 opposite). CrossProduct returns a vector perpendicular to both inputs.',
        params: [
          ['A, B', 'Input vectors (normalize both first when testing angles with DotProduct).'],
        ],
        blueprint: 'Dot Product / Cross Product',
        snippetTitle: 'Detect whether an enemy is in front of the player\'s view cone',
        snippet: `const FVector ToEnemy = (Enemy->GetActorLocation() - GetActorLocation()).GetSafeNormal();
const double FacingDot = FVector::DotProduct(GetActorForwardVector(), ToEnemy);
const bool bInFrontCone = FacingDot > 0.707; // Within ~45 degrees`,
      },
      {
        name: 'Size / Size2D',
        signature: 'double Size() const',
        summary: 'Returns the vector\'s length (magnitude) in 3D (Size) or horizontally ignoring Z (Size2D — great for ground speed).',
        params: [],
        blueprint: 'Vector Length / Vector Length XY',
        snippetTitle: 'Read a character\'s horizontal ground speed for an AnimBP',
        snippet: `const double GroundSpeed = Character->GetVelocity().Size2D();`,
      },
      {
        name: 'Rotation',
        signature: 'FRotator Rotation() const',
        summary: 'Converts a direction vector into an FRotator pointing along that direction (Roll = 0).',
        params: [],
        blueprint: 'Rotation from XVector',
        snippetTitle: 'Face an NPC toward the player',
        snippet: `FVector ToPlayer = Player->GetActorLocation() - GetActorLocation();
ToPlayer.Z = 0.0;
SetActorRotation(ToPlayer.Rotation());`,
      },
    ],
    relatedGuides: [
      { title: 'C++ Core Recipes', slug: 'cpp/cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Core/Math/TVector?application_version=5.9',
  },
  {
    name: 'FRotator',
    category: 'Math & Spatial',
    categoryId: 'math-spatial',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'Math/Rotator.h',
    kind: 'Struct',
    inherits: [],
    children: [],
    oneLiner: 'An Euler rotation stored in degrees as Pitch (Y), Yaw (Z), and Roll (X).',
    overview: 'FRotator is the human-friendly rotation type used throughout Unreal\'s Actor and Controller APIs. Notice the constructor parameter order is (Pitch, Yaw, Roll) — Pitch looks up/down, Yaw turns left/right, and Roll tilts sideways.',
    whenToUse: 'Use FRotator for camera angles, character turning, and editor-exposed rotation properties. Convert to FQuat (via .Quaternion()) when composing arbitrary 3D rotations or interpolating smoothly without gimbal lock.',
    properties: [
      { name: 'Pitch', type: 'double', desc: 'Rotation around the Right (Y) axis in degrees (looking up/down).' },
      { name: 'Yaw', type: 'double', desc: 'Rotation around the Up (Z) axis in degrees (turning left/right).' },
      { name: 'Roll', type: 'double', desc: 'Rotation around the Forward (X) axis in degrees (tilting/banking).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'Vector',
        signature: 'FVector Vector() const',
        summary: 'Returns the unit forward direction vector pointing where this rotator faces.',
        params: [],
        blueprint: 'Get Forward Vector',
        snippetTitle: 'Fire a line trace in the camera\'s facing direction',
        snippet: `const FVector Start = Camera->GetComponentLocation();
const FVector End = Start + Camera->GetComponentRotation().Vector() * 5000.0;`,
      },
      {
        name: 'Quaternion',
        signature: 'FQuat Quaternion() const',
        summary: 'Converts this Euler rotator into a gimbal-lock-free FQuat for 3D rotation math or FTransform construction.',
        params: [],
        blueprint: 'To Quaternion',
        snippetTitle: 'Combine two rotations cleanly with quaternions',
        snippet: `const FQuat Combined = BaseRot.Quaternion() * LocalOffsetRot.Quaternion();
SetActorRotation(Combined);`,
      },
      {
        name: 'RotateVector',
        signature: 'FVector RotateVector(const FVector& V) const',
        summary: 'Rotates a local-space vector by this rotator into world space.',
        params: [
          ['V', 'Vector to rotate (e.g. a local muzzle offset).'],
        ],
        blueprint: 'Rotate Vector',
        snippetTitle: 'Compute a world-space muzzle offset from actor rotation',
        snippet: `const FVector MuzzleWorld = GetActorLocation() + GetActorRotation().RotateVector(FVector(80.0, 15.0, 40.0));`,
      },
      {
        name: 'GetNormalized',
        signature: 'FRotator GetNormalized() const',
        summary: 'Wraps Pitch, Yaw, and Roll into the [-180, 180] degree range — essential before comparing or clamping angle differences.',
        params: [],
        blueprint: 'Normalize Axis',
        gotcha: 'Raw subtraction (TargetRot - CurrentRot) can yield +350° instead of -10° unless you call GetNormalized()!',
        snippetTitle: 'Find the shortest signed yaw delta to a target',
        snippet: `const FRotator Delta = (TargetRot - GetActorRotation()).GetNormalized();
const double SignedYawError = Delta.Yaw; // Always in [-180, 180]`,
      },
    ],
    relatedGuides: [
      { title: 'C++ Core Recipes', slug: 'cpp/cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Core/Math/TRotator?application_version=5.9',
  },
  {
    name: 'FTransform',
    category: 'Math & Spatial',
    categoryId: 'math-spatial',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'Math/Transform.h',
    kind: 'Struct',
    inherits: [],
    children: [],
    oneLiner: 'Combines Rotation (FQuat), Translation (FVector), and 3D Scale (FVector) into one spatial transform.',
    overview: 'FTransform represents an object\'s complete pose in 3D space. It is used when spawning actors, reading socket transforms on skeletal meshes, converting points between local and world space, and positioning instanced meshes.',
    whenToUse: 'Use FTransform whenever you need position + rotation + scale together (such as SpawnActorDeferred, socket transforms, or local-to-world conversions).',
    properties: [
      { name: 'FTransform::Identity', type: 'static const FTransform', desc: 'Zero translation, identity rotation, and (1, 1, 1) scale.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetLocation / GetRotation / GetScale3D',
        signature: 'FVector GetLocation() const',
        summary: 'Reads the translation, quaternion rotation (or Rotator()), or 3D scale stored in the transform.',
        params: [],
        blueprint: 'Break Transform',
        snippetTitle: 'Read a weapon socket\'s world position and rotation',
        snippet: `const FTransform SocketTM = GetMesh()->GetSocketTransform(TEXT("MuzzleSocket"));
const FVector MuzzleLoc = SocketTM.GetLocation();
const FRotator MuzzleRot = SocketTM.Rotator();`,
      },
      {
        name: 'TransformPosition / InverseTransformPosition',
        signature: 'FVector TransformPosition(const FVector& V) const',
        summary: 'Converts a point from local space to world space (TransformPosition) or from world space into this transform\'s local space (InverseTransformPosition).',
        params: [
          ['V', 'Point to convert (affected by translation, rotation, and scale).'],
        ],
        blueprint: 'Transform Location / Inverse Transform Location',
        snippetTitle: 'Convert a world hit point into an actor\'s local space',
        snippet: `const FVector LocalHit = HitActor->GetActorTransform().InverseTransformPosition(Hit.ImpactPoint);`,
      },
      {
        name: 'TransformVectorNoScale',
        signature: 'FVector TransformVectorNoScale(const FVector& V) const',
        summary: 'Rotates a direction vector from local space to world space without applying translation or scale.',
        params: [
          ['V', 'Local-space direction vector.'],
        ],
        blueprint: 'Transform Direction',
        snippetTitle: 'Convert a local launch direction into world space',
        snippet: `const FVector WorldDir = GetActorTransform().TransformVectorNoScale(FVector(1.0, 0.0, 0.25)).GetSafeNormal();`,
      },
      {
        name: 'GetRelativeTransform',
        signature: 'FTransform GetRelativeTransform(const FTransform& Other) const',
        summary: 'Computes this transform expressed relative to another transform (useful for saving attachment offsets or IK targets).',
        params: [
          ['Other', 'The parent/reference transform.'],
        ],
        blueprint: 'Make Relative Transform',
        snippetTitle: 'Save a grabbed object\'s offset relative to the player\'s hand',
        snippet: `const FTransform HandOffset = GrabbedActor->GetActorTransform().GetRelativeTransform(HandTransform);`,
      },
    ],
    relatedGuides: [
      { title: 'C++ Core Recipes', slug: 'cpp/cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Core/Math/TTransform?application_version=5.9',
  },
  {
    name: 'FHitResult',
    category: 'Math & Spatial',
    categoryId: 'math-spatial',
    accent: 'cyan',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/HitResult.h',
    kind: 'Struct',
    inherits: [],
    children: [],
    oneLiner: 'Detailed output struct describing a collision, line trace, or sweep impact.',
    overview: 'Whenever you run a line trace, sphere sweep, or receive an OnComponentHit callback, Unreal fills an FHitResult with everything you need to react: which actor and component were hit, the exact impact point, surface normal, bone name (for headshots!), physical material (for footsteps/bullet sparks), and distance.',
    whenToUse: 'Pass an FHitResult by reference to UWorld::LineTraceSingleByChannel, SweepSingleByChannel, or SetActorLocation(bSweep=true).',
    properties: [
      { name: 'bBlockingHit', type: 'uint8', desc: 'True if the trace or sweep encountered a blocking collision.' },
      { name: 'ImpactPoint', type: 'FVector_NetQuantize', desc: 'Exact world-space point where the surface was touched (best for spawning decals/sparks).' },
      { name: 'ImpactNormal', type: 'FVector_NetQuantizeNormal', desc: 'Surface normal at ImpactPoint (best for orienting decals or ricochets).' },
      { name: 'Distance', type: 'float', desc: 'Distance in centimeters from TraceStart to Location.' },
      { name: 'BoneName', type: 'FName', desc: 'Name of the skeletal bone hit (e.g. "head") when hitting a USkeletalMeshComponent.' },
      { name: 'PhysMaterial', type: 'TWeakObjectPtr<UPhysicalMaterial>', desc: 'Physical material of the hit surface (requires bReturnPhysicalMaterial = true in FCollisionQueryParams).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetActor',
        signature: 'AActor* GetActor() const',
        summary: 'Safely returns the AActor that was hit, or nullptr if the hit was world geometry with no owning actor or the actor was destroyed.',
        params: [],
        blueprint: 'Break Hit Result → Hit Actor',
        snippetTitle: 'Apply headshot multiplier using BoneName and GetActor()',
        snippet: `FHitResult Hit;
if (GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility))
{
    if (AActor* Target = Hit.GetActor())
    {
        const float Mult = (Hit.BoneName == TEXT("head")) ? 2.0f : 1.0f;
        UGameplayStatics::ApplyPointDamage(Target, 25.f * Mult, (End - Start).GetSafeNormal(), Hit, GetController(), this, nullptr);
    }
}`,
      },
      {
        name: 'GetComponent',
        signature: 'UPrimitiveComponent* GetComponent() const',
        summary: 'Returns the specific UPrimitiveComponent that was hit (e.g. a physics crate mesh to apply an impulse to).',
        params: [],
        blueprint: 'Break Hit Result → Hit Component',
        snippetTitle: 'Push a physics-simulating prop at the exact impact point',
        snippet: `if (UPrimitiveComponent* HitComp = Hit.GetComponent(); HitComp && HitComp->IsSimulatingPhysics())
{
    HitComp->AddImpulseAtLocation(ShotDir * 50000.f, Hit.ImpactPoint);
}`,
      },
      {
        name: 'IsValidBlockingHit',
        signature: 'bool IsValidBlockingHit() const',
        summary: 'Returns true if bBlockingHit is set and the trace did not start already penetrating solid geometry.',
        params: [],
        blueprint: 'Break Hit Result (Blocking Hit && !Initial Overlap)',
        snippetTitle: 'Spawn a bullet-hole decal oriented to the surface normal',
        snippet: `if (Hit.IsValidBlockingHit())
{
    const FRotator DecalRot = Hit.ImpactNormal.Rotation();
    UGameplayStatics::SpawnDecalAtLocation(this, BulletDecalMat, FVector(8.f), Hit.ImpactPoint, DecalRot, 15.f);
}`,
      },
      {
        name: 'Reset',
        signature: 'void Reset(float InTime = 1.f, bool bPreserveTraceData = true)',
        summary: 'Clears the FHitResult back to a clean no-hit state so you can reuse the struct across multiple traces.',
        params: [
          ['InTime', 'Default 1.f (no hit along trace).'],
          ['bPreserveTraceData', 'Keep TraceStart/TraceEnd if true.'],
        ],
        blueprint: 'N/A (C++ struct helper)',
        snippetTitle: 'Reuse one FHitResult across a burst of traces',
        snippet: `FHitResult Hit;
for (const FVector& RayEnd : PelletEnds)
{
    Hit.Reset();
    if (GetWorld()->LineTraceSingleByChannel(Hit, Muzzle, RayEnd, ECC_Visibility))
    {
        ProcessPelletHit(Hit);
    }
}`,
      },
    ],
    relatedGuides: [
      { title: 'Physics & Chaos', slug: 'gameplay/physics-collision' },
      { title: 'Blueprint ↔ C++ Pattern Cookbook', slug: 'gameplay/blueprint-cpp-cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/FHitResult?application_version=5.9',
  },
];
