// Wave 1 — Actors & Pawns (3 classes)
export const CORE_ACTORS = [
  {
    name: 'AActor',
    category: 'Actors & Pawns',
    categoryId: 'actors-pawns',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/Actor.h',
    kind: 'AActor class',
    inherits: ['UObject'],
    children: ['APawn', 'APlayerController', 'AGameModeBase', 'AGameStateBase', 'APlayerState'],
    oneLiner: 'Base class for anything that can be placed in or spawned into a level.',
    overview: 'AActor is the fundamental world object in Unreal Engine — similar to a GameObject in Unity or a Node3D in Godot, except an Actor owns a collection of Components (meshes, colliders, lights, audio, custom logic). Actors participate in the level lifecycle (BeginPlay, Tick, EndPlay), network replication, damage events, and level streaming.',
    whenToUse: 'Use AActor for props, pickups, doors, triggers, projectiles, and interactive level objects. If a player or AI needs to possess and drive it, subclass APawn or ACharacter instead. If it does not exist in the 3D world at all (like a save file or config asset), use UObject or UDataAsset.',
    properties: [
      { name: 'RootComponent', type: 'TObjectPtr<USceneComponent>', desc: 'The top-level scene component that defines this actor\'s world location, rotation, and scale.' },
      { name: 'PrimaryActorTick', type: 'FActorTickFunction', desc: 'Controls whether Tick() runs every frame (set bCanEverTick = true in the constructor only when needed).' },
      { name: 'Tags', type: 'TArray<FName>', desc: 'Simple actor-level tags for quick checks like ActorHasTag(TEXT("Enemy")).' },
      { name: 'bReplicates', type: 'uint8', desc: 'When true, the server replicates this actor to connected clients in multiplayer games.' },
    ],
    lifecycle: [
      { name: 'BeginPlay()', desc: 'Runs once when play starts or right after the actor is spawned. Put runtime setup, delegate bindings, and timers here.' },
      { name: 'Tick(float DeltaSeconds)', desc: 'Runs every frame if PrimaryActorTick.bCanEverTick is true. Disable ticking on static props to save CPU.' },
      { name: 'EndPlay(const EEndPlayReason::Type Reason)', desc: 'Runs when the actor is destroyed, unloaded, or the level ends. Clear handles or external listeners here.' },
    ],
    functions: [
      {
        name: 'GetActorLocation / SetActorLocation',
        signature: 'bool SetActorLocation(const FVector& NewLocation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)',
        summary: 'Reads or moves the actor\'s RootComponent to a world-space position (in centimeters), optionally sweeping to stop at blocking collisions.',
        params: [
          ['NewLocation', 'Target world-space position in centimeters.'],
          ['bSweep', 'When true, stops at the first blocking collider instead of passing through walls.'],
          ['OutSweepHitResult', 'Optional FHitResult filled with hit details when bSweep is blocked.'],
          ['Teleport', 'Pass ETeleportType::TeleportPhysics to avoid physics velocity spikes.'],
        ],
        blueprint: 'Get Actor Location / Set Actor Location',
        gotcha: 'If RootComponent is null, SetActorLocation returns false and does nothing.',
        snippetTitle: 'Dash an actor forward while respecting walls',
        snippet: `FHitResult Hit;
const FVector DashTarget = GetActorLocation() + GetActorForwardVector() * 400.f;
if (!SetActorLocation(DashTarget, /*bSweep=*/true, &Hit))
{
    UE_LOG(LogTemp, Log, TEXT("Dash blocked by %s"), *GetNameSafe(Hit.GetActor()));
}`,
      },
      {
        name: 'AddActorWorldOffset / AddActorLocalOffset',
        signature: 'void AddActorWorldOffset(FVector DeltaLocation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)',
        summary: 'Moves the actor incrementally relative to world axes (WorldOffset) or its own facing direction (LocalOffset).',
        params: [
          ['DeltaLocation', 'Offset vector to add (usually scaled by DeltaSeconds in Tick).'],
          ['bSweep', 'Enable collision sweep along the movement delta.'],
          ['OutSweepHitResult', 'Optional hit result if blocked.'],
        ],
        blueprint: 'Add Actor World Offset / Add Actor Local Offset',
        snippetTitle: 'Bob a floating pickup up and down smoothly',
        snippet: `void APickupActor::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    const float BobDelta = FMath::Sin(GetWorld()->GetTimeSeconds() * 3.f) * 20.f * DeltaSeconds;
    AddActorWorldOffset(FVector(0.f, 0.f, BobDelta));
}`,
      },
      {
        name: 'FindComponentByClass<T>',
        signature: 'template<class T> T* FindComponentByClass() const',
        summary: 'Searches the actor\'s components and returns the first one matching type T (or nullptr if none exists).',
        params: [
          ['T', 'Component class to look for, such as UStaticMeshComponent or UHealthComponent.'],
        ],
        blueprint: 'Get Component by Class',
        gotcha: 'Always null-check the returned pointer, and avoid calling this inside Tick — cache it in BeginPlay instead.',
        snippetTitle: 'Look up a custom HealthComponent on a hit actor',
        snippet: `if (UHealthComponent* Health = HitActor->FindComponentByClass<UHealthComponent>())
{
    Health->ApplyDamage(25.f);
}`,
      },
      {
        name: 'AttachToComponent',
        signature: 'bool AttachToComponent(USceneComponent* Parent, const FAttachmentTransformRules& AttachmentRules, FName SocketName = NAME_None)',
        summary: 'Attaches this actor\'s root component to another component (or a named skeletal mesh socket) so it moves with the parent.',
        params: [
          ['Parent', 'Target USceneComponent (e.g. a character\'s USkeletalMeshComponent).'],
          ['AttachmentRules', 'Usually FAttachmentTransformRules::SnapToTargetNotIncludingScale for weapons/items.'],
          ['SocketName', 'Optional socket or bone name on the parent mesh.'],
        ],
        blueprint: 'Attach Actor To Component',
        snippetTitle: 'Equip a weapon actor onto a character\'s hand socket',
        snippet: `WeaponActor->AttachToComponent(
    Character->GetMesh(),
    FAttachmentTransformRules::SnapToTargetNotIncludingScale,
    TEXT("hand_r_weapon")
);`,
      },
      {
        name: 'Destroy / SetLifeSpan',
        signature: 'bool Destroy(bool bNetForce = false, bool bShouldModifyLevel = false)',
        summary: 'Removes the actor from the world immediately (Destroy) or schedules automatic destruction after a number of seconds (SetLifeSpan).',
        params: [
          ['bNetForce', 'Force destruction even if normally blocked on non-authority clients (rarely needed).'],
          ['InLifespan', 'For SetLifeSpan(float): seconds until automatic Destroy() (0 cancels the timer).'],
        ],
        blueprint: 'Destroy Actor / Set Life Span',
        gotcha: 'In multiplayer, call Destroy() on the server (HasAuthority()) so destruction replicates cleanly to all clients.',
        snippetTitle: 'Auto-despawn a shell casing after 5 seconds',
        snippet: `void AShellCasing::BeginPlay()
{
    Super::BeginPlay();
    SetLifeSpan(5.0f); // Calls Destroy() automatically after 5 seconds
}`,
      },
      {
        name: 'HasAuthority',
        signature: 'bool HasAuthority() const',
        summary: 'Returns true on the server (or in single-player) and false on remote clients. Use this to guard authoritative gameplay changes.',
        params: [],
        blueprint: 'Switch Has Authority',
        snippetTitle: 'Guard pickup collection so only the server awards points',
        snippet: `void ACoinPickup::OnOverlap(AActor* OtherActor)
{
    if (!HasAuthority()) return;
    AwardCoins(OtherActor, 10);
    Destroy();
}`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Object Model & Lifecycle', slug: 'cpp/architecture-and-lifecycle' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/AActor?application_version=5.9',
  },
  {
    name: 'APawn',
    category: 'Actors & Pawns',
    categoryId: 'actors-pawns',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/Pawn.h',
    kind: 'AActor class',
    inherits: ['UObject', 'AActor'],
    children: ['ACharacter'],
    oneLiner: 'An Actor that can be possessed and controlled by a player or AI controller.',
    overview: 'APawn extends AActor with the concept of possession: an APlayerController (human) or AAIController (AI) takes ownership of a Pawn and sends it input, camera orientation, and movement commands. Unlike ACharacter, APawn makes zero assumptions about shape or movement — making it ideal for vehicles, spaceships, drones, turrets, RTS cameras, or rolling balls.',
    whenToUse: 'Use APawn for non-humanoid controllable entities (ships, cars, birds, turrets, top-down cameras). If you need a walking, jumping, swimming, networked bipedal character out of the box, use ACharacter instead.',
    properties: [
      { name: 'Controller', type: 'TObjectPtr<AController>', desc: 'The PlayerController or AIController currently possessing this pawn.' },
      { name: 'AutoPossessPlayer', type: 'TEnumAsByte<EAutoReceiveInput::Type>', desc: 'Optionally auto-possess a level-placed pawn at Play start (e.g. Player0).' },
      { name: 'bUseControllerRotationYaw', type: 'uint8', desc: 'When true, the pawn rotates its Yaw to match the controller\'s ControlRotation.' },
    ],
    lifecycle: [
      { name: 'SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)', desc: 'Called when a PlayerController possesses this pawn. Cast to UEnhancedInputComponent here to bind Input Actions.' },
      { name: 'PossessedBy(AController* NewController)', desc: 'Server-side hook called when a controller takes over this pawn.' },
      { name: 'UnPossessed()', desc: 'Called when the controller releases this pawn (e.g. exiting a vehicle).' },
    ],
    functions: [
      {
        name: 'AddMovementInput',
        signature: 'virtual void AddMovementInput(FVector WorldDirection, float ScaleValue = 1.0f, bool bForce = false)',
        summary: 'Queues directional movement input for the pawn\'s UPawnMovementComponent to consume on the next movement step.',
        params: [
          ['WorldDirection', 'Normalized world-space direction to move (e.g. GetActorForwardVector()).'],
          ['ScaleValue', 'Signed input magnitude, typically from an Enhanced Input axis (-1.0 to 1.0).'],
          ['bForce', 'If true, applies input even when IsMoveInputIgnored() is true.'],
        ],
        blueprint: 'Add Movement Input',
        gotcha: 'AddMovementInput does nothing unless the pawn has a UPawnMovementComponent (like UFloatingPawnMovement or UCharacterMovementComponent).',
        snippetTitle: 'Drive a hovering drone pawn from a 2D input vector',
        snippet: `void ADronePawn::Move(const FInputActionValue& Value)
{
    const FVector2D Axis = Value.Get<FVector2D>();
    AddMovementInput(GetActorForwardVector(), Axis.Y);
    AddMovementInput(GetActorRightVector(), Axis.X);
}`,
      },
      {
        name: 'AddControllerYawInput / AddControllerPitchInput',
        signature: 'virtual void AddControllerYawInput(float Val)',
        summary: 'Rotates the owning PlayerController\'s ControlRotation horizontally (Yaw) or vertically (Pitch) for mouse/gamepad look.',
        params: [
          ['Val', 'Turn delta from mouse X/Y or right-stick input.'],
        ],
        blueprint: 'Add Controller Yaw Input / Add Controller Pitch Input',
        snippetTitle: 'Bind mouse/stick look on a pawn',
        snippet: `void ADronePawn::Look(const FInputActionValue& Value)
{
    const FVector2D LookAxis = Value.Get<FVector2D>();
    AddControllerYawInput(LookAxis.X);
    AddControllerPitchInput(LookAxis.Y);
}`,
      },
      {
        name: 'GetController<T>',
        signature: 'template<class T> T* GetController() const',
        summary: 'Returns the controller currently possessing this pawn, cast safely to T (such as APlayerController or AAIController).',
        params: [
          ['T', 'Target controller class to cast to.'],
        ],
        blueprint: 'Get Controller',
        snippetTitle: 'Access the possessing PlayerController safely',
        snippet: `if (APlayerController* PC = GetController<APlayerController>())
{
    PC->ClientStartCameraShake(ImpactShakeClass);
}`,
      },
      {
        name: 'GetControlRotation',
        signature: 'FRotator GetControlRotation() const',
        summary: 'Returns the aim/view rotation of the possessing controller (where the player or AI is looking, independent of mesh rotation).',
        params: [],
        blueprint: 'Get Control Rotation',
        snippetTitle: 'Move relative to the camera\'s horizontal yaw',
        snippet: `const FRotator YawOnly(0.f, GetControlRotation().Yaw, 0.f);
const FVector Forward = FRotationMatrix(YawOnly).GetUnitAxis(EAxis::X);
AddMovementInput(Forward, MoveAxis.Y);`,
      },
      {
        name: 'IsLocallyControlled',
        signature: 'virtual bool IsLocallyControlled() const',
        summary: 'Returns true if this pawn is controlled by the local player on this machine (useful for spawning HUDs or playing local-only feedback).',
        params: [],
        blueprint: 'Is Locally Controlled',
        snippetTitle: 'Show a vehicle HUD only for the local driver',
        snippet: `if (IsLocallyControlled())
{
    ShowCockpitHUD();
}`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Enhanced Input', slug: 'gameplay/enhanced-input' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/APawn?application_version=5.9',
  },
  {
    name: 'ACharacter',
    category: 'Actors & Pawns',
    categoryId: 'actors-pawns',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/Character.h',
    kind: 'AActor class',
    inherits: ['UObject', 'AActor', 'APawn'],
    children: [],
    oneLiner: 'A specialized Pawn with a capsule collider, skeletal mesh, and networked walking/jumping movement.',
    overview: 'ACharacter is Unreal\'s ready-to-use humanoid (or bipedal/creature) pawn. It comes pre-wired with three core components: a UCapsuleComponent as its root collider, a USkeletalMeshComponent for animations, and a UCharacterMovementComponent that handles walking, slopes, steps, jumping, crouching, swimming, flying, and full client-predicted multiplayer replication.',
    whenToUse: 'Use ACharacter for any player or NPC that walks on floors, climbs stairs, jumps, or plays skeletal animations. Use APawn instead for vehicles, spaceships, or physics-driven spheres where a vertical capsule collider would get in the way.',
    properties: [
      { name: 'CapsuleComponent', type: 'TObjectPtr<UCapsuleComponent>', desc: 'Root collision capsule (access via GetCapsuleComponent()).' },
      { name: 'Mesh', type: 'TObjectPtr<USkeletalMeshComponent>', desc: 'Character skeletal mesh attached to the capsule (access via GetMesh()).' },
      { name: 'CharacterMovement', type: 'TObjectPtr<UCharacterMovementComponent>', desc: 'Drives walking, jumping, gravity, and networked movement (access via GetCharacterMovement()).' },
      { name: 'JumpMaxCount', type: 'int32', desc: 'Number of jumps allowed before landing (set to 2 for double-jump).' },
    ],
    lifecycle: [
      { name: 'Landed(const FHitResult& Hit)', desc: 'Called automatically when the character touches the ground after falling. Great for landing VFX, sounds, or fall damage.' },
      { name: 'OnMovementModeChanged(EMovementMode PrevMode, uint8 PrevCustomMode)', desc: 'Fires whenever movement switches between Walking, Falling, Swimming, Flying, or Custom.' },
    ],
    functions: [
      {
        name: 'Jump / StopJumping',
        signature: 'virtual void Jump()',
        summary: 'Triggers a jump on the next movement update; call StopJumping() on button release for variable jump height when JumpMaxHoldTime > 0.',
        params: [],
        blueprint: 'Jump / Stop Jumping',
        snippetTitle: 'Bind Jump and StopJumping with Enhanced Input',
        snippet: `EnhancedInput->BindAction(JumpAction, ETriggerEvent::Started, this, &ACharacter::Jump);
EnhancedInput->BindAction(JumpAction, ETriggerEvent::Completed, this, &ACharacter::StopJumping);`,
      },
      {
        name: 'LaunchCharacter',
        signature: 'virtual void LaunchCharacter(FVector LaunchVelocity, bool bXYOverride, bool bZOverride)',
        summary: 'Applies an immediate launch velocity — ideal for jump pads, knockback, or dashes.',
        params: [
          ['LaunchVelocity', 'World-space velocity vector in cm/s.'],
          ['bXYOverride', 'If true, replaces horizontal velocity instead of adding to it.'],
          ['bZOverride', 'If true, replaces vertical velocity (great for consistent jump-pad height).'],
        ],
        blueprint: 'Launch Character',
        snippetTitle: 'Launch a player off a bounce pad with consistent height',
        snippet: `void ABouncePad::OnPadOverlap(AActor* OtherActor)
{
    if (ACharacter* Char = Cast<ACharacter>(OtherActor))
    {
        Char->LaunchCharacter(FVector(0.f, 0.f, 1200.f), /*bXYOverride=*/false, /*bZOverride=*/true);
    }
}`,
      },
      {
        name: 'Crouch / UnCrouch',
        signature: 'virtual void Crouch(bool bClientSimulation = false)',
        summary: 'Shrinks the character\'s collision capsule to CrouchedHalfHeight and slows movement to MaxWalkSpeedCrouched.',
        params: [
          ['bClientSimulation', 'Leave false in gameplay code; used internally for multiplayer replication.'],
        ],
        blueprint: 'Crouch / Un Crouch',
        gotcha: 'You must enable GetCharacterMovement()->NavAgentProps.bCanCrouch = true; in your constructor or Crouch() will be ignored.',
        snippetTitle: 'Toggle crouch on button press',
        snippet: `void AHeroCharacter::ToggleCrouch()
{
    if (bIsCrouched) UnCrouch();
    else Crouch();
}`,
      },
      {
        name: 'PlayAnimMontage',
        signature: 'virtual float PlayAnimMontage(UAnimMontage* AnimMontage, float InPlayRate = 1.f, FName StartSectionName = NAME_None)',
        summary: 'Plays an animation montage on the character\'s skeletal mesh and returns its duration in seconds.',
        params: [
          ['AnimMontage', 'The UAnimMontage asset to play (e.g. sword swing, reload, roll).'],
          ['InPlayRate', 'Playback speed multiplier (1.0 = normal).'],
          ['StartSectionName', 'Optional montage section name to jump straight to.'],
        ],
        blueprint: 'Play Anim Montage',
        snippetTitle: 'Play a melee attack montage',
        snippet: `if (AttackMontage)
{
    const float Duration = PlayAnimMontage(AttackMontage, 1.15f, TEXT("Combo1"));
}`,
      },
      {
        name: 'GetCharacterMovement / GetMesh / GetCapsuleComponent',
        signature: 'UCharacterMovementComponent* GetCharacterMovement() const',
        summary: 'Fast inline getters for the character\'s built-in movement, skeletal mesh, and capsule components.',
        params: [],
        blueprint: 'Get Character Movement / Get Mesh / Get Capsule Component',
        snippetTitle: 'Adjust sprint speed on the character movement component',
        snippet: `void AHeroCharacter::SetSprinting(bool bSprinting)
{
    GetCharacterMovement()->MaxWalkSpeed = bSprinting ? 750.f : 450.f;
}`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Animation Blueprints', slug: 'animation/animation-blueprints' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/ACharacter?application_version=5.9',
  },
];
