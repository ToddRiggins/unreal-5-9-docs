// Wave 1 — Components Part 2 (6 classes)
export const COMPONENTS_EXTRA = [
  {
    name: 'UBoxComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/BoxComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent', 'USceneComponent', 'UPrimitiveComponent'],
    children: [],
    oneLiner: 'A rectangular box collision/trigger volume defined by half-extents (X, Y, Z).',
    overview: 'UBoxComponent is the go-to trigger volume for doorways, checkpoints, boss arenas, melee hitboxes, and rectangular blocking colliders. It is invisible in packaged games (rendered as a wireframe in the editor) and extremely fast for Chaos physics queries.',
    whenToUse: 'Use UBoxComponent for doorways, rooms, checkpoints, and melee hitboxes. Use USphereComponent for radial sensors or pickups.',
    properties: [
      { name: 'BoxExtent', type: 'FVector', desc: 'Half-size along X, Y, Z in cm (so FVector(100, 100, 100) makes a 2m × 2m × 2m box).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'InitBoxExtent',
        signature: 'void InitBoxExtent(FVector InBoxExtent)',
        summary: 'Constructor helper that sets the box\'s half-extents along X, Y, and Z.',
        params: [
          ['InBoxExtent', 'Half-dimensions in centimeters.'],
        ],
        blueprint: 'Box Extent property',
        snippetTitle: 'Create a doorway trigger zone in an Actor constructor',
        snippet: `DoorTrigger = CreateDefaultSubobject<UBoxComponent>(TEXT("DoorTrigger"));
DoorTrigger->InitBoxExtent(FVector(120.f, 150.f, 120.f));
DoorTrigger->SetCollisionProfileName(TEXT("Trigger"));
DoorTrigger->SetupAttachment(RootComponent);`,
      },
      {
        name: 'SetBoxExtent',
        signature: 'void SetBoxExtent(FVector InBoxExtent, bool bUpdateOverlaps = true)',
        summary: 'Resizes the box volume at runtime and optionally refreshes overlapping actors.',
        params: [
          ['InBoxExtent', 'New half-extents in cm.'],
          ['bUpdateOverlaps', 'If true, immediately fires begin/end overlap events for newly touched actors.'],
        ],
        blueprint: 'Set Box Extent',
        snippetTitle: 'Expand a melee hitbox during a heavy attack',
        snippet: `MeleeHitbox->SetBoxExtent(FVector(140.f, 80.f, 60.f), /*bUpdateOverlaps=*/true);`,
      },
      {
        name: 'GetScaledBoxExtent',
        signature: 'FVector GetScaledBoxExtent() const',
        summary: 'Returns the box half-extents multiplied by the component\'s current world scale.',
        params: [],
        blueprint: 'Get Scaled Box Extent',
        snippetTitle: 'Pick a random spawn point inside a spawner box',
        snippet: `const FVector Extent = SpawnBox->GetScaledBoxExtent();
const FVector LocalPt(FMath::FRandRange(-Extent.X, Extent.X), FMath::FRandRange(-Extent.Y, Extent.Y), 0.f);
const FVector WorldSpawn = SpawnBox->GetComponentTransform().TransformPosition(LocalPt);`,
      },
      {
        name: 'GetOverlappingActors',
        signature: 'void GetOverlappingActors(TArray<AActor*>& OverlappingActors, TSubclassOf<AActor> ClassFilter = nullptr) const',
        summary: 'Fills an array with every actor currently overlapping this box (optionally filtered to a specific class).',
        params: [
          ['OverlappingActors', 'Output array populated with overlapping actors.'],
          ['ClassFilter', 'Optional class filter, e.g. ACharacter::StaticClass().'],
        ],
        blueprint: 'Get Overlapping Actors',
        snippetTitle: 'Count how many players are standing on a capture point',
        snippet: `TArray<AActor*> PlayersInside;
CaptureZone->GetOverlappingActors(PlayersInside, ACharacter::StaticClass());
const int32 Count = PlayersInside.Num();`,
      },
    ],
    relatedGuides: [
      { title: 'Physics & Chaos', slug: 'gameplay/physics-collision' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Components/UBoxComponent?application_version=5.9',
  },
  {
    name: 'USphereComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/SphereComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent', 'USceneComponent', 'UPrimitiveComponent'],
    children: [],
    oneLiner: 'A lightweight spherical collision/overlap volume defined by a single radius.',
    overview: 'USphereComponent is the fastest primitive collider in Chaos physics. It is the standard root collider for projectiles (fireballs, bullets, rockets), pickup magnet radii, interaction prompts, and proximity sensors.',
    whenToUse: 'Use USphereComponent for projectiles, proximity triggers, and radial pickup zones. Use UBoxComponent when your trigger needs flat walls or rectangular bounds.',
    properties: [
      { name: 'SphereRadius', type: 'float', desc: 'Radius of the sphere in centimeters.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'InitSphereRadius',
        signature: 'void InitSphereRadius(float InSphereRadius)',
        summary: 'Constructor helper that sets the sphere\'s initial radius.',
        params: [
          ['InSphereRadius', 'Radius in centimeters.'],
        ],
        blueprint: 'Sphere Radius property',
        snippetTitle: 'Set up a projectile collision sphere as the actor root',
        snippet: `CollisionSphere = CreateDefaultSubobject<USphereComponent>(TEXT("CollisionSphere"));
CollisionSphere->InitSphereRadius(16.f);
CollisionSphere->SetCollisionProfileName(TEXT("Projectile"));
RootComponent = CollisionSphere;`,
      },
      {
        name: 'SetSphereRadius',
        signature: 'void SetSphereRadius(float InSphereRadius, bool bUpdateOverlaps = true)',
        summary: 'Changes the sphere\'s radius at runtime (e.g. upgrading a pickup magnet or expanding a shockwave).',
        params: [
          ['InSphereRadius', 'New radius in cm.'],
          ['bUpdateOverlaps', 'Recalculate overlaps immediately.'],
        ],
        blueprint: 'Set Sphere Radius',
        snippetTitle: 'Increase loot magnet radius when a perk is unlocked',
        snippet: `MagnetSphere->SetSphereRadius(450.f, /*bUpdateOverlaps=*/true);`,
      },
      {
        name: 'GetScaledSphereRadius',
        signature: 'float GetScaledSphereRadius() const',
        summary: 'Returns the effective sphere radius after applying component scale.',
        params: [],
        blueprint: 'Get Scaled Sphere Radius',
        snippetTitle: 'Read the active interaction radius for UI display',
        snippet: `const float RadiusMeters = InteractSphere->GetScaledSphereRadius() / 100.f;`,
      },
      {
        name: 'OnComponentHit.AddDynamic',
        signature: 'FComponentHitSignature OnComponentHit',
        summary: 'Binds a UFUNCTION callback when the sphere hits blocking world geometry or another actor.',
        params: [],
        blueprint: 'On Component Hit',
        snippetTitle: 'Detonate a rocket when its sphere hits a wall or enemy',
        snippet: `CollisionSphere->OnComponentHit.AddDynamic(this, &ARocketProjectile::OnRocketHit);`,
      },
    ],
    relatedGuides: [
      { title: 'Physics & Chaos', slug: 'gameplay/physics-collision' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Components/USphereComponent?application_version=5.9',
  },
  {
    name: 'UCharacterMovementComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/CharacterMovementComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent'],
    children: [],
    oneLiner: 'Full-featured, multiplayer-predicted movement engine attached to every ACharacter.',
    overview: 'UCharacterMovementComponent (CMC) is one of Unreal\'s crown jewels: it handles walking, acceleration, braking, slopes, stair stepping, jumping, air control, crouching, swimming, flying, root motion, and full client-side prediction with server reconciliation out of the box.',
    whenToUse: 'Always used automatically on ACharacter. Tune its properties in your character constructor or Blueprint defaults to dial in responsive game feel without rewriting physics from scratch.',
    properties: [
      { name: 'MaxWalkSpeed', type: 'float', desc: 'Top walking speed in cm/s (default 600 = 6 m/s).' },
      { name: 'JumpZVelocity', type: 'float', desc: 'Initial upward velocity when Jump() is called (cm/s).' },
      { name: 'AirControl', type: 'float', desc: '0.0–1.0 fraction of lateral control allowed while falling.' },
      { name: 'GravityScale', type: 'float', desc: 'Multiplier on world gravity (1.5–2.2 often feels snappier than 1.0 for action games).' },
      { name: 'bOrientRotationToMovement', type: 'uint8', desc: 'When true, smoothly rotates the character to face its travel direction (classic 3rd-person feel).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetMovementMode',
        signature: 'virtual void SetMovementMode(EMovementMode NewMovementMode, uint8 NewCustomMode = 0)',
        summary: 'Switches the character between MOVE_Walking, MOVE_Falling, MOVE_Swimming, MOVE_Flying, MOVE_None, or MOVE_Custom (e.g. climbing/wall-running).',
        params: [
          ['NewMovementMode', 'Target EMovementMode enum value.'],
          ['NewCustomMode', 'Optional sub-mode ID when using MOVE_Custom.'],
        ],
        blueprint: 'Set Movement Mode',
        snippetTitle: 'Enter flying mode when the player activates a jetpack',
        snippet: `GetCharacterMovement()->SetMovementMode(MOVE_Flying);`,
      },
      {
        name: 'IsFalling / IsMovingOnGround / IsSwimming',
        signature: 'bool IsFalling() const',
        summary: 'Fast state queries for whether the character is airborne, grounded, or swimming — ideal for AnimBPs and ability preconditions.',
        params: [],
        blueprint: 'Is Falling / Is Moving On Ground',
        snippetTitle: 'Allow an air-dash only while airborne',
        snippet: `if (GetCharacterMovement()->IsFalling() && bHasAirDash)
{
    bHasAirDash = false;
    LaunchCharacter(GetActorForwardVector() * 1100.f, true, true);
}`,
      },
      {
        name: 'StopMovementImmediately',
        signature: 'virtual void StopMovementImmediately()',
        summary: 'Zeros out Velocity and Acceleration immediately (useful when entering a cutscene, stun, or ledge grab).',
        params: [],
        blueprint: 'Stop Movement Immediately',
        snippetTitle: 'Freeze player momentum when a cinematic starts',
        snippet: `GetCharacterMovement()->StopMovementImmediately();`,
      },
      {
        name: 'DisableMovement',
        signature: 'virtual void DisableMovement()',
        summary: 'Stops all movement and switches MovementMode to MOVE_None until SetMovementMode(MOVE_Walking) is called again.',
        params: [],
        blueprint: 'Disable Movement',
        snippetTitle: 'Lock a character in place during a respawn countdown',
        snippet: `GetCharacterMovement()->DisableMovement();`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Networking & Multiplayer', slug: 'gameplay/networking' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/UCharacterMovementComponent?application_version=5.9',
  },
  {
    name: 'UProjectileMovementComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/ProjectileMovementComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent'],
    children: [],
    oneLiner: 'Moves an Actor along a ballistic, bouncing, or homing trajectory without needing rigid-body physics.',
    overview: 'UProjectileMovementComponent updates its owning Actor\'s root component every frame with swept collision, optional gravity arc, ricochet bouncing, velocity rotation alignment, and target homing — making arrows, rockets, grenades, and magic bolts trivial to implement.',
    whenToUse: 'Use UProjectileMovementComponent for physical projectiles (rockets, arrows, grenades, plasma bolts). For instant hitscan weapons, use UWorld::LineTraceSingleByChannel instead.',
    properties: [
      { name: 'InitialSpeed / MaxSpeed', type: 'float', desc: 'Launch speed and maximum speed cap in cm/s.' },
      { name: 'bRotationFollowsVelocity', type: 'uint8', desc: 'Automatically rotates the projectile so its forward axis points along its flight arc (great for arrows).' },
      { name: 'bShouldBounce', type: 'uint8', desc: 'When true, bounces off surfaces using Bounciness instead of stopping on first impact.' },
      { name: 'ProjectileGravityScale', type: 'float', desc: '0.0 for laser/rocket straight flight; 1.0 for realistic grenade/arrow drop.' },
      { name: 'OnProjectileStop / OnProjectileBounce', type: 'Delegate', desc: 'Events fired when the projectile stops or bounces off a surface.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetVelocityInLocalSpace',
        signature: 'virtual void SetVelocityInLocalSpace(FVector NewVelocity)',
        summary: 'Sets the projectile\'s velocity relative to the actor\'s current rotation (e.g. FVector(InitialSpeed, 0, 0) to fly forward).',
        params: [
          ['NewVelocity', 'Local-space velocity vector in cm/s.'],
        ],
        blueprint: 'Set Velocity in Local Space',
        snippetTitle: 'Configure a bouncing grenade in the constructor',
        snippet: `ProjectileMovement = CreateDefaultSubobject<UProjectileMovementComponent>(TEXT("ProjectileMovement"));
ProjectileMovement->InitialSpeed = 1600.f;
ProjectileMovement->MaxSpeed = 1600.f;
ProjectileMovement->bShouldBounce = true;
ProjectileMovement->Bounciness = 0.45f;
ProjectileMovement->ProjectileGravityScale = 1.0f;`,
      },
      {
        name: 'HomingTargetComponent',
        signature: 'TWeakObjectPtr<USceneComponent> HomingTargetComponent',
        summary: 'When bIsHomingProjectile is true, steers the projectile toward this target scene component using HomingAccelerationMagnitude.',
        params: [],
        blueprint: 'Set Homing Target Component',
        snippetTitle: 'Lock a homing missile onto an enemy\'s root component',
        snippet: `ProjectileMovement->bIsHomingProjectile = true;
ProjectileMovement->HomingAccelerationMagnitude = 6000.f;
ProjectileMovement->HomingTargetComponent = EnemyActor->GetRootComponent();`,
      },
      {
        name: 'StopSimulating',
        signature: 'virtual void StopSimulating(const FHitResult& HitResult)',
        summary: 'Halts projectile movement and broadcasts OnProjectileStop (useful for sticking an arrow into a wall).',
        params: [
          ['HitResult', 'The impact FHitResult that stopped the projectile.'],
        ],
        blueprint: 'Stop Simulating',
        snippetTitle: 'Stick an arrow into a hit target',
        snippet: `void AArrow::OnArrowHit(const FHitResult& Impact)
{
    ProjectileMovement->StopSimulating(Impact);
    if (Impact.GetComponent())
    {
        AttachToComponent(Impact.GetComponent(), FAttachmentTransformRules::KeepWorldTransform, Impact.BoneName);
    }
}`,
      },
      {
        name: 'IsVelocityUnderSimulationThreshold',
        signature: 'bool IsVelocityUnderSimulationThreshold() const',
        summary: 'Returns true once a bouncing projectile has slowed down below BounceVelocityStopSimulatingThreshold.',
        params: [],
        blueprint: 'Is Velocity Under Simulation Threshold',
        snippetTitle: 'Arm a bouncing mine once it comes to rest',
        snippet: `if (ProjectileMovement->IsVelocityUnderSimulationThreshold())
{
    ArmProximityMine();
}`,
      },
    ],
    relatedGuides: [
      { title: 'Physics & Chaos', slug: 'gameplay/physics-collision' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/UProjectileMovementComponent?application_version=5.9',
  },
  {
    name: 'UCameraComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Camera/CameraComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent', 'USceneComponent'],
    children: [],
    oneLiner: 'Defines a viewpoint (FOV, projection, post-process settings) that a PlayerController can render through.',
    overview: 'UCameraComponent is the lens through which the player sees the world. Attach it to a USpringArmComponent for third-person games, directly to a character head/capsule for first-person games, or to a standalone ACameraActor for cutscenes and security cameras.',
    whenToUse: 'Use UCameraComponent on any Pawn, vehicle, or cutscene actor that should serve as a playable or switchable camera view.',
    properties: [
      { name: 'FieldOfView', type: 'float', desc: 'Horizontal field of view in degrees (default 90°).' },
      { name: 'bUsePawnControlRotation', type: 'uint8', desc: 'When true (typical in 1st-person), pitches/yaws the camera directly with the PlayerController\'s ControlRotation.' },
      { name: 'PostProcessSettings', type: 'FPostProcessSettings', desc: 'Per-camera color grading, vignette, depth of field, and motion blur overrides.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetFieldOfView',
        signature: 'void SetFieldOfView(float InFieldOfView)',
        summary: 'Changes the camera\'s horizontal FOV at runtime — great for Aim-Down-Sights (ADS) zoom or sprint speed lines.',
        params: [
          ['InFieldOfView', 'Target FOV in degrees (e.g. 60.f for ADS, 100.f for sprint).'],
        ],
        blueprint: 'Set Field Of View',
        snippetTitle: 'Smoothly zoom FOV when aiming down sights',
        snippet: `const float TargetFOV = bIsAiming ? 60.f : 90.f;
const float NewFOV = FMath::FInterpTo(FollowCamera->FieldOfView, TargetFOV, DeltaSeconds, 12.f);
FollowCamera->SetFieldOfView(NewFOV);`,
      },
      {
        name: 'GetCameraView',
        signature: 'virtual void GetCameraView(float DeltaTime, FMinimalViewInfo& DesiredView)',
        summary: 'Populates an FMinimalViewInfo struct with this camera\'s current location, rotation, FOV, and post-process state.',
        params: [
          ['DeltaTime', 'Frame delta time.'],
          ['DesiredView', 'Output FMinimalViewInfo struct.'],
        ],
        blueprint: 'Get Camera View',
        snippetTitle: 'Read the active camera\'s exact aim ray for a weapon trace',
        snippet: `const FVector Start = FollowCamera->GetComponentLocation();
const FVector End = Start + FollowCamera->GetForwardVector() * 10000.f;`,
      },
      {
        name: 'SetProjectionMode',
        signature: 'void SetProjectionMode(ECameraProjectionMode::Type InProjectionMode)',
        summary: 'Switches between Perspective (3D) and Orthographic (2D/isometric/tactical map) rendering.',
        params: [
          ['InProjectionMode', 'ECameraProjectionMode::Perspective or ECameraProjectionMode::Orthographic.'],
        ],
        blueprint: 'Set Projection Mode',
        snippetTitle: 'Configure an orthographic top-down tactical camera',
        snippet: `TacticalCam->SetProjectionMode(ECameraProjectionMode::Orthographic);
TacticalCam->SetOrthoWidth(2400.f);`,
      },
      {
        name: 'AddOrUpdateBlendable',
        signature: 'void AddOrUpdateBlendable(TScriptInterface<IBlendableInterface> InBlendableObject, float InWeight = 1.0f)',
        summary: 'Applies or blends a post-process material (like night vision, underwater tint, or low-health vignette) directly on this camera.',
        params: [
          ['InBlendableObject', 'A post-process UMaterialInterface.'],
          ['InWeight', 'Blend weight from 0.0 (off) to 1.0 (full).'],
        ],
        blueprint: 'Add Or Update Blendable',
        snippetTitle: 'Toggle a night-vision post-process material on the player camera',
        snippet: `FirstPersonCamera->AddOrUpdateBlendable(NightVisionMID, bNightVisionOn ? 1.0f : 0.0f);`,
      },
    ],
    relatedGuides: [
      { title: 'Post Processing & Cameras', slug: 'rendering/lighting-postprocess' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Camera/UCameraComponent?application_version=5.9',
  },
  {
    name: 'USpringArmComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/SpringArmComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent', 'USceneComponent'],
    children: [],
    oneLiner: 'A collision-aware camera boom that keeps a third-person camera from clipping through walls and adds smooth lag.',
    overview: 'USpringArmComponent acts like a selfie stick for your UCameraComponent. It places child components TargetArmLength cm behind its pivot, automatically pulls the camera inward when a wall gets in the way (bDoCollisionTest), and optionally adds silky position and rotation lag.',
    whenToUse: 'Use USpringArmComponent for third-person action/adventure, racing, and top-down cameras. Always attach your UCameraComponent to USpringArmComponent::SocketName.',
    properties: [
      { name: 'TargetArmLength', type: 'float', desc: 'Desired distance from pivot to camera in cm (e.g. 350.f).' },
      { name: 'bUsePawnControlRotation', type: 'uint8', desc: 'Rotates the boom with the PlayerController\'s ControlRotation (standard for 3rd-person orbit cameras).' },
      { name: 'bDoCollisionTest', type: 'uint8', desc: 'Runs a sphere sweep each frame to pull the camera in front of walls.' },
      { name: 'bEnableCameraLag', type: 'uint8', desc: 'Smoothly trails behind the character using CameraLagSpeed.' },
      { name: 'SocketOffset', type: 'FVector', desc: 'Over-the-shoulder offset (e.g. FVector(0, 60, 20) for right-shoulder aiming).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetupAttachment(..., USpringArmComponent::SocketName)',
        signature: 'static const FName SocketName',
        summary: 'Attach your UCameraComponent to USpringArmComponent::SocketName so it sits at the end of the boom.',
        params: [],
        blueprint: 'Camera attached as child of SpringArm in Components panel',
        snippetTitle: 'Wire up a classic third-person SpringArm + Camera in a constructor',
        snippet: `CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
CameraBoom->SetupAttachment(RootComponent);
CameraBoom->TargetArmLength = 350.f;
CameraBoom->bUsePawnControlRotation = true;
CameraBoom->bEnableCameraLag = true;
CameraBoom->CameraLagSpeed = 10.f;

FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
FollowCamera->bUsePawnControlRotation = false;`,
      },
      {
        name: 'IsCollisionFixApplied',
        signature: 'bool IsCollisionFixApplied() const',
        summary: 'Returns true when the spring arm is currently pulled inward because a wall or ceiling is blocking the full arm length.',
        params: [],
        blueprint: 'Is Collision Fix Applied',
        snippetTitle: 'Fade the character mesh if the camera is squeezed too close',
        snippet: `if (CameraBoom->IsCollisionFixApplied())
{
    const float Dist = FVector::Dist(CameraBoom->GetComponentLocation(), FollowCamera->GetComponentLocation());
    GetMesh()->SetVisibility(Dist > 60.f);
}`,
      },
      {
        name: 'GetTargetRotation',
        signature: 'FRotator GetTargetRotation() const',
        summary: 'Returns the desired boom rotation before camera rotation lag is applied.',
        params: [],
        blueprint: 'Get Target Rotation',
        snippetTitle: 'Read the un-lagged aim rotation of the spring arm',
        snippet: `const FRotator AimRot = CameraBoom->GetTargetRotation();`,
      },
      {
        name: 'GetUnfixedCameraPosition',
        signature: 'FVector GetUnfixedCameraPosition() const',
        summary: 'Returns where the camera would be if wall collision had not pulled it inward.',
        params: [],
        blueprint: 'Get Unfixed Camera Position',
        snippetTitle: 'Measure how far a wall pushed the camera forward',
        snippet: `const double PullInCm = FVector::Dist(CameraBoom->GetUnfixedCameraPosition(), FollowCamera->GetComponentLocation());`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/USpringArmComponent?application_version=5.9',
  },
];
