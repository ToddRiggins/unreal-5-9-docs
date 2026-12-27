// Wave 1 — Components Part 1 (6 classes)
export const COMPONENTS_BASE = [
  {
    name: 'UActorComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/ActorComponent.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: ['USceneComponent', 'UCharacterMovementComponent', 'UProjectileMovementComponent', 'UEnhancedInputComponent'],
    oneLiner: 'Reusable non-spatial behavior attached to an Actor (health, inventory, status effects, stamina).',
    overview: 'UActorComponent is the base class for modular behaviors you attach to any Actor — similar to MonoBehaviour scripts in Unity. It has no 3D position or rotation of its own, which keeps it lightweight and ideal for pure logic systems like Health, Inventory, Interaction, or Quest Tracking.',
    whenToUse: 'Subclass UActorComponent for logic that does NOT need a 3D transform (health, stats, inventory, saving, cooldowns). If the component needs a location, rotation, or child attachments in the world, subclass USceneComponent instead.',
    properties: [
      { name: 'PrimaryComponentTick', type: 'FActorComponentTickFunction', desc: 'Controls per-frame TickComponent(). Set bCanEverTick = false when you only react to events.' },
      { name: 'bAutoActivate', type: 'uint8', desc: 'Whether this component starts active automatically on BeginPlay.' },
    ],
    lifecycle: [
      { name: 'BeginPlay()', desc: 'Runs when the owning actor begins play. Cache references and bind delegates here.' },
      { name: 'TickComponent(float DeltaTime, ELevelTick TickType, FActorComponentTickFunction* ThisTickFunction)', desc: 'Per-frame update if PrimaryComponentTick.bCanEverTick is true.' },
      { name: 'EndPlay(const EEndPlayReason::Type Reason)', desc: 'Cleanup hook when the owning actor leaves the world.' },
    ],
    functions: [
      {
        name: 'GetOwner',
        signature: 'AActor* GetOwner() const',
        summary: 'Returns the AActor that owns this component (always null-check in editor/preview contexts).',
        params: [],
        blueprint: 'Get Owner',
        snippetTitle: 'Destroy the owning actor when health reaches zero',
        snippet: `void UHealthComponent::ApplyDamage(float Amount)
{
    CurrentHealth = FMath::Max(0.f, CurrentHealth - Amount);
    if (CurrentHealth <= 0.f && GetOwner())
    {
        GetOwner()->Destroy();
    }
}`,
      },
      {
        name: 'Activate / Deactivate / IsActive',
        signature: 'virtual void Activate(bool bReset = false)',
        summary: 'Turns a component\'s active state on or off (firing OnComponentActivated / OnComponentDeactivated).',
        params: [
          ['bReset', 'When true, re-activates the component even if it is already active.'],
        ],
        blueprint: 'Activate / Deactivate / Is Active',
        snippetTitle: 'Disable a regenerating shield component while stunned',
        snippet: `ShieldRegenComp->Deactivate();
// Later, after stun expires:
ShieldRegenComp->Activate(/*bReset=*/true);`,
      },
      {
        name: 'SetComponentTickEnabled',
        signature: 'virtual void SetComponentTickEnabled(bool bEnabled)',
        summary: 'Dynamically turns TickComponent on or off at runtime so idle components cost zero CPU.',
        params: [
          ['bEnabled', 'True to start ticking; false to pause ticking.'],
        ],
        blueprint: 'Set Component Tick Enabled',
        snippetTitle: 'Only tick a stamina component while regenerating',
        snippet: `void UStaminaComponent::SpendStamina(float Cost)
{
    Stamina = FMath::Max(0.f, Stamina - Cost);
    SetComponentTickEnabled(true); // Wake up TickComponent to regenerate
}`,
      },
      {
        name: 'RegisterComponent',
        signature: 'void RegisterComponent()',
        summary: 'Registers a component created dynamically at runtime via NewObject<> so it enters the world and starts ticking/rendering.',
        params: [],
        blueprint: 'Add Component by Class (handled automatically)',
        gotcha: 'Components created in a constructor via CreateDefaultSubobject are registered automatically; only runtime NewObject components need RegisterComponent().',
        snippetTitle: 'Dynamically attach a status-effect component at runtime',
        snippet: `UBurnEffectComponent* Burn = NewObject<UBurnEffectComponent>(TargetActor);
Burn->RegisterComponent();`,
      },
    ],
    relatedGuides: [
      { title: 'Object Model & Lifecycle', slug: 'cpp/architecture-and-lifecycle' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Components/UActorComponent?application_version=5.9',
  },
  {
    name: 'USceneComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/SceneComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent'],
    children: ['UPrimitiveComponent', 'UCameraComponent', 'USpringArmComponent'],
    oneLiner: 'An ActorComponent with a 3D transform (location, rotation, scale) and parent/child attachment hierarchy.',
    overview: 'USceneComponent adds a 3D transform and parent-child tree to UActorComponent. Every mesh, collider, light, camera, and spring arm inherits from USceneComponent. You can also use a plain USceneComponent as a lightweight empty pivot or muzzle point inside an Actor.',
    whenToUse: 'Use USceneComponent directly as a dummy pivot, spawn point, or socket anchor inside an Actor. If you need visible geometry or physics collision, use UPrimitiveComponent subclasses like UStaticMeshComponent or UBoxComponent.',
    properties: [
      { name: 'Mobility', type: 'TEnumAsByte<EComponentMobility::Type>', desc: 'Static, Stationary, or Movable — movable components can move at runtime.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetupAttachment',
        signature: 'void SetupAttachment(USceneComponent* InParent, FName InSocketName = NAME_None)',
        summary: 'Constructor-only helper that parents this component under another USceneComponent (or named socket).',
        params: [
          ['InParent', 'Parent component (often RootComponent or GetMesh()).'],
          ['InSocketName', 'Optional socket name on the parent.'],
        ],
        blueprint: 'Components hierarchy tree in Blueprint Editor',
        gotcha: 'Only call SetupAttachment() inside a C++ constructor. At runtime (BeginPlay or later), use AttachToComponent() instead.',
        snippetTitle: 'Build a clean component hierarchy in an Actor constructor',
        snippet: `ATurretActor::ATurretActor()
{
    RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
    TurretHead = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("TurretHead"));
    TurretHead->SetupAttachment(RootComponent);
    MuzzlePoint = CreateDefaultSubobject<USceneComponent>(TEXT("MuzzlePoint"));
    MuzzlePoint->SetupAttachment(TurretHead);
}`,
      },
      {
        name: 'GetComponentLocation / SetWorldLocation',
        signature: 'void SetWorldLocation(FVector NewLocation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)',
        summary: 'Reads or sets this component\'s absolute world-space position.',
        params: [
          ['NewLocation', 'World-space position in cm.'],
          ['bSweep', 'When true, stops at blocking collisions.'],
        ],
        blueprint: 'Get World Location / Set World Location',
        snippetTitle: 'Spawn a projectile at a MuzzlePoint scene component',
        snippet: `const FVector SpawnLoc = MuzzlePoint->GetComponentLocation();
const FRotator SpawnRot = MuzzlePoint->GetComponentRotation();
GetWorld()->SpawnActor<AProjectile>(ProjectileClass, SpawnLoc, SpawnRot);`,
      },
      {
        name: 'SetRelativeLocation / SetRelativeRotation',
        signature: 'void SetRelativeRotation(FRotator NewRotation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)',
        summary: 'Moves or rotates this component relative to its parent component — ideal for swinging doors, turret barrels, or radar dishes.',
        params: [
          ['NewRotation', 'Local rotation relative to the parent component.'],
        ],
        blueprint: 'Set Relative Location / Set Relative Rotation',
        snippetTitle: 'Open a hinged door smoothly around its local pivot',
        snippet: `DoorMesh->SetRelativeRotation(FRotator(0.f, CurrentOpenAngle, 0.f));`,
      },
      {
        name: 'SetVisibility',
        signature: 'void SetVisibility(bool bNewVisibility, bool bPropagateToChildren = false)',
        summary: 'Shows or hides this scene component (and optionally all attached child components).',
        params: [
          ['bNewVisibility', 'True to render, false to hide.'],
          ['bPropagateToChildren', 'If true, also updates all child scene components.'],
        ],
        blueprint: 'Set Visibility',
        snippetTitle: 'Hide a weapon mesh and all its attached sights/silencers',
        snippet: `WeaponRoot->SetVisibility(false, /*bPropagateToChildren=*/true);`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Components/USceneComponent?application_version=5.9',
  },
  {
    name: 'UPrimitiveComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/PrimitiveComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent', 'USceneComponent'],
    children: ['UStaticMeshComponent', 'USkeletalMeshComponent', 'UCapsuleComponent', 'UBoxComponent', 'USphereComponent'],
    oneLiner: 'Base class for all components that render geometry or participate in Chaos physics & collision.',
    overview: 'UPrimitiveComponent is the common parent of meshes and collision shapes. It owns collision profiles, overlap and hit events (OnComponentBeginOverlap, OnComponentHit), physics simulation, impulses, forces, and material slots.',
    whenToUse: 'You rarely instantiate UPrimitiveComponent directly — instead you interact with it as the common base type returned by FHitResult::GetComponent() or when writing generic collision/physics helpers that work on any mesh or collider.',
    properties: [
      { name: 'OnComponentBeginOverlap', type: 'FComponentBeginOverlapSignature', desc: 'Delegate fired when another overlapping primitive enters this component.' },
      { name: 'OnComponentEndOverlap', type: 'FComponentEndOverlapSignature', desc: 'Delegate fired when an overlapping primitive leaves.' },
      { name: 'OnComponentHit', type: 'FComponentHitSignature', desc: 'Delegate fired on a blocking impact (requires bNotifyRigidBodyCollision / Simulation Generates Hit Events).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetCollisionProfileName',
        signature: 'virtual void SetCollisionProfileName(FName InCollisionProfileName, bool bUpdateOverlaps = true)',
        summary: 'Applies a named collision preset from Project Settings (e.g. "BlockAll", "OverlapAllDynamic", "NoCollision", "Pawn").',
        params: [
          ['InCollisionProfileName', 'Exact preset name defined in Project Settings → Collision.'],
          ['bUpdateOverlaps', 'Recalculates overlaps immediately when true.'],
        ],
        blueprint: 'Set Collision Profile Name',
        snippetTitle: 'Switch a trap box to OverlapAllDynamic',
        snippet: `TriggerBox->SetCollisionProfileName(TEXT("OverlapAllDynamic"));`,
      },
      {
        name: 'SetSimulatePhysics',
        signature: 'virtual void SetSimulatePhysics(bool bSimulate)',
        summary: 'Enables or disables Chaos rigid-body physics simulation on this component.',
        params: [
          ['bSimulate', 'True to let Chaos gravity and forces drive this component.'],
        ],
        blueprint: 'Set Simulate Physics',
        gotcha: 'The component must have a collision preset that allows Physics (QueryAndPhysics or PhysicsOnly) and Mobility set to Movable.',
        snippetTitle: 'Turn a crate into a falling physics object when shot',
        snippet: `CrateMesh->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
CrateMesh->SetSimulatePhysics(true);`,
      },
      {
        name: 'AddImpulse / AddImpulseAtLocation',
        signature: 'virtual void AddImpulse(FVector Impulse, FName BoneName = NAME_None, bool bVelChange = false)',
        summary: 'Applies an instantaneous velocity kick (explosions, shotgun blasts, knocks). Set bVelChange = true to ignore mass.',
        params: [
          ['Impulse', 'Impulse vector in kg·cm/s (or cm/s if bVelChange is true).'],
          ['BoneName', 'Optional bone name for ragdoll skeletal meshes.'],
          ['bVelChange', 'If true, treats Impulse as a direct velocity change regardless of object mass.'],
        ],
        blueprint: 'Add Impulse / Add Impulse at Location',
        snippetTitle: 'Blast a physics barrel away from an explosion',
        snippet: `const FVector BlastDir = (BarrelMesh->GetComponentLocation() - ExplosionCenter).GetSafeNormal();
BarrelMesh->AddImpulse(BlastDir * 900.f, NAME_None, /*bVelChange=*/true);`,
      },
      {
        name: 'SetMaterial / CreateAndSetMaterialInstanceDynamic',
        signature: 'UMaterialInstanceDynamic* CreateAndSetMaterialInstanceDynamic(int32 ElementIndex)',
        summary: 'Creates a runtime-editable dynamic material instance on a material slot so you can animate parameters like Glow, Damage, or Dissolve.',
        params: [
          ['ElementIndex', 'Zero-based material slot index on the mesh.'],
        ],
        blueprint: 'Create Dynamic Material Instance',
        snippetTitle: 'Flash a hit enemy\'s material red at runtime',
        snippet: `if (UMaterialInstanceDynamic* MID = MeshComp->CreateAndSetMaterialInstanceDynamic(0))
{
    MID->SetScalarParameterValue(TEXT("HitFlash"), 1.0f);
}`,
      },
      {
        name: 'IgnoreActorWhenMoving',
        signature: 'void IgnoreActorWhenMoving(AActor* Actor, bool bShouldIgnore)',
        summary: 'Tells this component to ignore collisions with a specific actor (essential so a fired projectile does not immediately hit the shooter!).',
        params: [
          ['Actor', 'Actor to ignore (e.g. GetInstigator()).'],
          ['bShouldIgnore', 'True to ignore, false to re-enable collision.'],
        ],
        blueprint: 'Ignore Actor when Moving',
        snippetTitle: 'Prevent a newly spawned rocket from colliding with its shooter',
        snippet: `CollisionSphere->IgnoreActorWhenMoving(GetInstigator(), true);`,
      },
    ],
    relatedGuides: [
      { title: 'Physics & Chaos', slug: 'gameplay/physics-collision' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Components/UPrimitiveComponent?application_version=5.9',
  },
  {
    name: 'UStaticMeshComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/StaticMeshComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent', 'USceneComponent', 'UPrimitiveComponent'],
    children: [],
    oneLiner: 'Renders a non-deforming 3D mesh asset (UStaticMesh), supporting Nanite, Lumen, and Chaos collision.',
    overview: 'UStaticMeshComponent is the workhorse visual component for environment props, buildings, pickups, weapons, vehicles, and Nanite geometry. It inherits all physics, collision, and material-slot capabilities from UPrimitiveComponent.',
    whenToUse: 'Use UStaticMeshComponent for any rigid 3D mesh. If you have hundreds or thousands of identical static meshes (trees, bolts, grass), use UInstancedStaticMeshComponent. If the mesh deforms with bones/animations, use USkeletalMeshComponent.',
    properties: [
      { name: 'StaticMesh', type: 'TObjectPtr<UStaticMesh>', desc: 'The UStaticMesh asset rendered by this component (prefer GetStaticMesh() / SetStaticMesh()).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetStaticMesh',
        signature: 'virtual bool SetStaticMesh(UStaticMesh* NewMesh)',
        summary: 'Swaps the displayed UStaticMesh asset at runtime (e.g. changing a destructible prop to a broken mesh, or swapping weapon attachments).',
        params: [
          ['NewMesh', 'The UStaticMesh asset to assign (or nullptr to clear).'],
        ],
        blueprint: 'Set Static Mesh',
        snippetTitle: 'Swap a crate to its smashed mesh variant on destruction',
        snippet: `if (SmashedMesh)
{
    CrateMeshComp->SetStaticMesh(SmashedMesh);
}`,
      },
      {
        name: 'GetSocketTransform / DoesSocketExist',
        signature: 'FTransform GetSocketTransform(FName InSocketName, ERelativeTransformSpace TransformSpace = RTS_World) const',
        summary: 'Reads the world or local transform of a named socket authored in the Static Mesh Editor (like a weapon muzzle or lamp bulb point).',
        params: [
          ['InSocketName', 'Socket name configured on the UStaticMesh asset.'],
          ['TransformSpace', 'RTS_World (default), RTS_Actor, or RTS_Component.'],
        ],
        blueprint: 'Get Socket Transform',
        snippetTitle: 'Spawn a muzzle flash at the gun\'s static mesh socket',
        snippet: `if (GunMesh->DoesSocketExist(TEXT("Muzzle")))
{
    const FTransform MuzzleTM = GunMesh->GetSocketTransform(TEXT("Muzzle"));
    UNiagaraFunctionLibrary::SpawnSystemAtLocation(this, MuzzleVFX, MuzzleTM.GetLocation(), MuzzleTM.Rotator());
}`,
      },
      {
        name: 'GetLocalBounds',
        signature: 'void GetLocalBounds(FVector& Min, FVector& Max) const',
        summary: 'Outputs the unscaled local-space bounding box corners of the static mesh — handy for snapping objects cleanly onto floors.',
        params: [
          ['Min, Max', 'Output FVectors for the minimum and maximum local corners.'],
        ],
        blueprint: 'Get Local Bounds',
        snippetTitle: 'Compute a prop\'s height to place a floating label above it',
        snippet: `FVector Min, Max;
PropMesh->GetLocalBounds(Min, Max);
const double TopOffsetZ = Max.Z * PropMesh->GetComponentScale().Z;`,
      },
      {
        name: 'SetRenderCustomDepth',
        signature: 'void SetRenderCustomDepth(bool bValue)',
        summary: 'Toggles Custom Depth rendering on this mesh so post-process outline shaders can highlight interactable items.',
        params: [
          ['bValue', 'True to include in the Custom Depth buffer (used for selection outlines).'],
        ],
        blueprint: 'Set Render Custom Depth',
        snippetTitle: 'Highlight a loot chest when the player aims at it',
        snippet: `void ALootChest::SetHighlighted(bool bHighlight)
{
    ChestMesh->SetRenderCustomDepth(bHighlight);
    ChestMesh->SetCustomDepthStencilValue(bHighlight ? 1 : 0);
}`,
      },
    ],
    relatedGuides: [
      { title: 'Nanite Virtualized Geometry', slug: 'rendering/nanite' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Components/UStaticMeshComponent?application_version=5.9',
  },
  {
    name: 'USkeletalMeshComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/SkeletalMeshComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent', 'USceneComponent', 'UPrimitiveComponent'],
    children: [],
    oneLiner: 'Renders a rigged, bone-animated 3D mesh driven by an Animation Blueprint, Montages, or ragdoll physics.',
    overview: 'USkeletalMeshComponent drives characters, creatures, animated weapons, and MetaHumans. It runs your UAnimInstance (Animation Blueprint), plays Animation Montages, exposes bone/socket transforms for equipping gear, and supports Chaos ragdoll physics via its Physics Asset.',
    whenToUse: 'Use USkeletalMeshComponent for anything with a skeleton, animations, morph targets, or ragdoll physics. Use UStaticMeshComponent for rigid non-deforming props.',
    properties: [
      { name: 'AnimClass', type: 'TSubclassOf<UAnimInstance>', desc: 'The Animation Blueprint class driving this skeletal mesh.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetAnimInstance',
        signature: 'UAnimInstance* GetAnimInstance() const',
        summary: 'Returns the live UAnimInstance running on this skeletal mesh so you can play montages or set animation state.',
        params: [],
        blueprint: 'Get Anim Instance',
        snippetTitle: 'Play a reload montage and bind a completion callback',
        snippet: `if (UAnimInstance* AnimInst = GetMesh()->GetAnimInstance())
{
    AnimInst->Montage_Play(ReloadMontage, 1.0f);
}`,
      },
      {
        name: 'GetSocketLocation / GetBoneLocation',
        signature: 'FVector GetSocketLocation(FName InSocketName) const',
        summary: 'Returns the world-space location of a socket or skeleton bone (great for spawning spells from hands or tracing from the head).',
        params: [
          ['InSocketName', 'Socket or bone name on the skeleton.'],
        ],
        blueprint: 'Get Socket Location',
        snippetTitle: 'Spawn a fireball from the character\'s right hand bone',
        snippet: `const FVector HandPos = GetMesh()->GetSocketLocation(TEXT("hand_r"));
GetWorld()->SpawnActor<AFireball>(FireballClass, HandPos, GetControlRotation());`,
      },
      {
        name: 'SetAllBodiesSimulatePhysics',
        signature: 'void SetAllBodiesSimulatePhysics(bool bNewSimulate)',
        summary: 'Turns the character\'s Physics Asset into a full Chaos ragdoll (commonly called on death).',
        params: [
          ['bNewSimulate', 'True to activate ragdoll physics across all physics bodies.'],
        ],
        blueprint: 'Set All Bodies Simulate Physics',
        gotcha: 'Switch the mesh collision profile to "Ragdoll" and disable the capsule collider first so the capsule does not block the fallen body.',
        snippetTitle: 'Enable ragdoll physics on character death',
        snippet: `GetCapsuleComponent()->SetCollisionEnabled(ECollisionEnabled::NoCollision);
GetMesh()->SetCollisionProfileName(TEXT("Ragdoll"));
GetMesh()->SetAllBodiesSimulatePhysics(true);`,
      },
      {
        name: 'SetMorphTarget',
        signature: 'void SetMorphTarget(FName MorphTargetName, float Value, bool bRemoveZeroWeight = true)',
        summary: 'Drives a blendshape / morph target weight (0.0 to 1.0) for facial expressions, damage dents, or character customization.',
        params: [
          ['MorphTargetName', 'Exact morph target name imported with the skeletal mesh.'],
          ['Value', 'Weight, typically 0.0 to 1.0.'],
        ],
        blueprint: 'Set Morph Target',
        snippetTitle: 'Blend a character\'s facial expression morph target',
        snippet: `GetMesh()->SetMorphTarget(TEXT("Smile_Wide"), 0.85f);`,
      },
    ],
    relatedGuides: [
      { title: 'Animation Blueprints', slug: 'animation/animation-blueprints' },
      { title: 'Skeletal Meshes & Physics', slug: 'animation/skeletal-mesh' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Components/USkeletalMeshComponent?application_version=5.9',
  },
  {
    name: 'UCapsuleComponent',
    category: 'Components',
    categoryId: 'components',
    accent: 'emerald',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/CapsuleComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent', 'USceneComponent', 'UPrimitiveComponent'],
    children: [],
    oneLiner: 'A pill-shaped collision volume used as the default root collider for ACharacter.',
    overview: 'UCapsuleComponent is a vertical cylinder capped with two hemispheres. Because its rounded bottom slides smoothly up stairs, ramps, and uneven ground without snagging, it is the standard collider for characters and creatures.',
    whenToUse: 'Use UCapsuleComponent for bipedal/upright characters and narrow rounded triggers. Use UBoxComponent for rooms/doorways/crates and USphereComponent for radial pickups or blast zones.',
    properties: [
      { name: 'CapsuleHalfHeight', type: 'float', desc: 'Half the total height from center to top tip (always >= CapsuleRadius).' },
      { name: 'CapsuleRadius', type: 'float', desc: 'Radius of the cylinder and end hemispheres in cm.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'InitCapsuleSize',
        signature: 'void InitCapsuleSize(float InRadius, float InHalfHeight)',
        summary: 'Constructor helper that sets the capsule\'s initial radius and half-height without triggering runtime physics updates.',
        params: [
          ['InRadius', 'Capsule radius in cm (e.g. 42.f for a humanoid).'],
          ['InHalfHeight', 'Half total height in cm (e.g. 96.f for a 192cm tall character).'],
        ],
        blueprint: 'Capsule Radius / Capsule Half Height properties',
        snippetTitle: 'Size a character\'s collision capsule in the constructor',
        snippet: `GetCapsuleComponent()->InitCapsuleSize(42.f, 96.f);`,
      },
      {
        name: 'SetCapsuleSize',
        signature: 'void SetCapsuleSize(float InRadius, float InHalfHeight, bool bUpdateOverlaps = true)',
        summary: 'Resizes the capsule dynamically at runtime (e.g. shrinking for a slide or prone stance).',
        params: [
          ['InRadius', 'New radius in cm.'],
          ['InHalfHeight', 'New half-height in cm.'],
          ['bUpdateOverlaps', 'Recalculate overlapping actors immediately.'],
        ],
        blueprint: 'Set Capsule Size',
        snippetTitle: 'Shrink the capsule during a combat slide',
        snippet: `GetCapsuleComponent()->SetCapsuleSize(42.f, 48.f, true);`,
      },
      {
        name: 'GetScaledCapsuleRadius / GetScaledCapsuleHalfHeight',
        signature: 'float GetScaledCapsuleHalfHeight() const',
        summary: 'Returns the effective radius or half-height after accounting for the component\'s world scale.',
        params: [],
        blueprint: 'Get Scaled Capsule Half Height',
        snippetTitle: 'Trace straight down from the bottom of the character\'s feet',
        snippet: `const FVector Feet = GetActorLocation() - FVector(0.f, 0.f, GetCapsuleComponent()->GetScaledCapsuleHalfHeight());`,
      },
      {
        name: 'OnComponentBeginOverlap.AddDynamic',
        signature: 'FComponentBeginOverlapSignature OnComponentBeginOverlap',
        summary: 'Binds a UFUNCTION callback whenever another overlapping collider enters the capsule.',
        params: [],
        blueprint: 'On Component Begin Overlap',
        snippetTitle: 'Detect when a character touches a hazard capsule',
        snippet: `HazardCapsule->OnComponentBeginOverlap.AddDynamic(this, &AHazard::HandleOverlap);`,
      },
    ],
    relatedGuides: [
      { title: 'Physics & Chaos', slug: 'gameplay/physics-collision' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Components/UCapsuleComponent?application_version=5.9',
  },
];
