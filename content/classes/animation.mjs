// Wave 2 — Animation (5 classes)
export const ANIMATION = [
  {
    name: 'UAnimInstance',
    category: 'Animation',
    categoryId: 'animation',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Animation/AnimInstance.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Runtime animation state controller attached to a USkeletalMeshComponent that drives AnimGraphs, state machines, and AnimMontage playback.',
    overview: 'UAnimInstance is the C++ base class behind every Animation Blueprint (ABP). It reads locomotion variables (speed, direction, falling state, aim pitch) from the owning Pawn/Character in NativeUpdateAnimation() or thread-safe NativeThreadSafeUpdateAnimation(), exposes them to your AnimGraph state machines, and plays one-shot action montages (attacks, reloads, hit reactions).',
    whenToUse: 'Subclass UAnimInstance in C++ for your main characters so expensive velocity/acceleration calculations run in native C++ (and ideally on worker threads via NativeThreadSafeUpdateAnimation) while artists keep authoring state machines and blend graphs visually in the Animation Blueprint.',
    properties: [
      { name: 'RootMotionMode', type: 'TEnumAsByte<ERootMotionMode::Type>', desc: 'Controls whether root motion is extracted from montages only, everywhere, or ignored.' },
      { name: 'OnMontageEnded', type: 'FOnMontageEndedMCDelegate', desc: 'Broadcast when an AnimMontage finishes or is interrupted.' },
      { name: 'OnPlayMontageNotifyBegin', type: 'FPlayMontageAnimNotifyDelegate', desc: 'Fires when a PlayMontageNotify event triggers during playback.' },
    ],
    lifecycle: [
      { name: 'NativeInitializeAnimation()', desc: 'Runs once when the AnimInstance is created. Cache your owning ACharacter and UCharacterMovementComponent pointers here.' },
      { name: 'NativeUpdateAnimation(float DeltaSeconds)', desc: 'Runs on the game thread each frame to snapshot gameplay data.' },
      { name: 'NativeThreadSafeUpdateAnimation(float DeltaSeconds)', desc: 'Runs on worker threads (UE5 fast path) — compute derived blend variables here without touching non-thread-safe world APIs.' },
    ],
    functions: [
      {
        name: 'Montage_Play',
        signature: 'float Montage_Play(UAnimMontage* MontageToPlay, float InPlayRate = 1.f, EMontagePlayReturnType ReturnValueType = EMontagePlayReturnType::MontageLength, float InTimeToStartMontageAt = 0.f, bool bStopAllMontages = true)',
        summary: 'Plays an AnimMontage on the character\'s skeletal mesh and returns its duration in seconds (or 0.f if playback failed).',
        params: [
          ['MontageToPlay', 'UAnimMontage asset to play.'],
          ['InPlayRate', 'Speed multiplier (1.0 = normal; negative plays backwards).'],
          ['ReturnValueType', 'Return total MontageLength or Duration scaled by PlayRate.'],
          ['InTimeToStartMontageAt', 'Optional start offset in seconds.'],
          ['bStopAllMontages', 'True to blend out other montages on the same slot group.'],
        ],
        blueprint: 'Montage Play',
        gotcha: 'Your Animation Blueprint\'s AnimGraph MUST contain a Slot node matching the montage\'s Slot name (usually DefaultSlot), otherwise Montage_Play returns a duration but nothing visually plays.',
        snippetTitle: 'Play a melee swing montage and bind an end callback',
        snippet: `if (UAnimInstance* AnimInst = GetMesh()->GetAnimInstance())
{
    if (AttackMontage && AnimInst->Montage_Play(AttackMontage, 1.15f) > 0.f)
    {
        FOnMontageEnded EndDelegate;
        EndDelegate.BindUObject(this, &AMyCharacter::OnAttackMontageEnded);
        AnimInst->Montage_SetEndDelegate(EndDelegate, AttackMontage);
    }
}`,
      },
      {
        name: 'Montage_Stop',
        signature: 'void Montage_Stop(float InBlendOutTime, const UAnimMontage* Montage = nullptr)',
        summary: 'Smoothly blends out a playing AnimMontage (or all active montages if Montage is nullptr).',
        params: [
          ['InBlendOutTime', 'Blend-out duration in seconds (pass 0.15f–0.25f for smooth cancels).'],
          ['Montage', 'Specific montage to stop, or nullptr to stop all.'],
        ],
        blueprint: 'Montage Stop',
        gotcha: 'Stopping a montage invokes its EndDelegate with bInterrupted = true — check that flag so interrupted attacks do not deal late damage.',
        snippetTitle: 'Cancel an attack montage when the player dodges',
        snippet: `if (UAnimInstance* AnimInst = GetMesh()->GetAnimInstance())
{
    AnimInst->Montage_Stop(0.15f, AttackMontage);
}`,
      },
      {
        name: 'Montage_JumpToSection',
        signature: 'void Montage_JumpToSection(FName SectionName, const UAnimMontage* Montage = nullptr)',
        summary: 'Jumps playback immediately to a named section inside an active montage (ideal for combo chains or bow draw/release loops).',
        params: [
          ['SectionName', 'Exact FName of the montage section (e.g. "Combo2", "Release").'],
          ['Montage', 'Optional target montage (nullptr targets the active montage).'],
        ],
        blueprint: 'Montage Jump to Section',
        gotcha: 'Ensure the montage is already playing before jumping; otherwise call Montage_Play() first and then Montage_JumpToSection().',
        snippetTitle: 'Advance a melee combo to the second swing section',
        snippet: `if (AnimInst->Montage_IsPlaying(ComboMontage))
{
    AnimInst->Montage_JumpToSection(FName("Swing_02"), ComboMontage);
}`,
      },
      {
        name: 'Montage_IsPlaying',
        signature: 'bool Montage_IsPlaying(const UAnimMontage* Montage) const',
        summary: 'Returns true if the specified AnimMontage (or any montage when nullptr) is actively playing and not blending out.',
        params: [
          ['Montage', 'Montage to test, or nullptr to check if any montage is playing.'],
        ],
        blueprint: 'Montage Is Playing',
        gotcha: 'During blend-out, Montage_IsPlaying() returns false even though Montage_IsActive() is still true — pick the one matching your cancel window.',
        snippetTitle: 'Prevent starting a reload while another reload is playing',
        snippet: `if (AnimInst && !AnimInst->Montage_IsPlaying(ReloadMontage))
{
    AnimInst->Montage_Play(ReloadMontage);
}`,
      },
      {
        name: 'TryGetPawnOwner',
        signature: 'APawn* TryGetPawnOwner() const',
        summary: 'Safely retrieves the APawn that owns the skeletal mesh running this AnimInstance (returns nullptr in the Persona preview editor).',
        params: [],
        blueprint: 'Try Get Pawn Owner',
        gotcha: 'Always null-check TryGetPawnOwner() — the Animation Blueprint preview viewport runs your AnimInstance without a real Pawn!',
        snippetTitle: 'Cache owning Character in NativeInitializeAnimation',
        snippet: `void UMyAnimInstance::NativeInitializeAnimation()
{
    Super::NativeInitializeAnimation();
    OwningCharacter = Cast<ACharacter>(TryGetPawnOwner());
}`,
      },
    ],
  },
  {
    name: 'UAnimMontage',
    category: 'Animation',
    categoryId: 'animation',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Animation/AnimMontage.h',
    kind: 'UObject class',
    inherits: ['UAnimCompositeBase', 'UAnimSequenceBase', 'UAnimationAsset', 'UObject'],
    children: [],
    oneLiner: 'Programmable animation asset combining sequences, named sections, AnimNotifies, blend curves, and root motion for gameplay actions.',
    overview: 'UAnimMontage is how Unreal triggers imperative, event-driven actions from gameplay code — melee combos, weapon reloads, hit reactions, climbing mantles, and finishers. Unlike locomotion state machines, Montages let C++ or Blueprints play, branch between named sections, react to AnimNotifies, and cleanly blend back into locomotion.',
    whenToUse: 'Use UAnimMontage for any one-shot or branching gameplay action triggered by code or GAS abilities. Use UAnimSequence + UBlendSpace inside an AnimGraph state machine for continuous locomotion (idle, walk, run, crouch).',
    properties: [
      { name: 'BlendIn / BlendOut', type: 'FAlphaBlend', desc: 'Default blend-in and blend-out times and easing curves.' },
      { name: 'CompositeSections', type: 'TArray<FCompositeSection>', desc: 'Named jumpable sections (e.g. Start, Loop, End, Combo1, Combo2).' },
      { name: 'SlotAnimTracks', type: 'TArray<FSlotAnimationTrack>', desc: 'Animation tracks routed to named AnimGraph slots (e.g. DefaultSlot, UpperBody).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetPlayLength',
        signature: 'virtual float GetPlayLength() const override',
        summary: 'Returns the total unscaled length of the montage in seconds.',
        params: [],
        blueprint: 'Get Play Length',
        gotcha: 'Divide by your PlayRate if you need the actual wall-clock duration when playing faster or slower than 1.0x.',
        snippetTitle: 'Match a cooldown timer to a montage duration',
        snippet: `const float PlayRate = 1.2f;
const float ActualDuration = HeavyAttackMontage->GetPlayLength() / PlayRate;
GetWorldTimerManager().SetTimer(CooldownTimer, this, &AMyCharacter::ResetCooldown, ActualDuration, false);`,
      },
      {
        name: 'GetSectionIndex / GetSectionLength',
        signature: 'int32 GetSectionIndex(FName InSectionName) const',
        summary: 'Looks up the numeric index of a named section (INDEX_NONE if missing) and lets you query that individual section\'s duration.',
        params: [
          ['InSectionName', 'FName of the section authored in the Montage editor.'],
        ],
        blueprint: 'Get Section Length',
        gotcha: 'Always verify SectionIndex != INDEX_NONE before calling GetSectionLength(SectionIndex).',
        snippetTitle: 'Measure the duration of a specific combo swing section',
        snippet: `const int32 SecIdx = ComboMontage->GetSectionIndex(FName("Swing_01"));
if (SecIdx != INDEX_NONE)
{
    const float SwingDuration = ComboMontage->GetSectionLength(SecIdx);
}`,
      },
      {
        name: 'IsValidSectionName',
        signature: 'bool IsValidSectionName(FName InSectionName) const',
        summary: 'Checks whether a montage contains a section with the given FName before jumping to it.',
        params: [
          ['InSectionName', 'Section name to validate.'],
        ],
        blueprint: 'Is Valid Section Name',
        gotcha: 'Use IsValidSectionName when building data-driven combo systems so missing artist sections log a clear warning instead of silently resetting.',
        snippetTitle: 'Safely jump to a randomized hit-reaction section',
        snippet: `const FName ReactionName = FName(*FString::Printf(TEXT("Hit_%d"), FMath::RandRange(1, 3)));
if (HitReactMontage->IsValidSectionName(ReactionName))
{
    AnimInst->Montage_Play(HitReactMontage);
    AnimInst->Montage_JumpToSection(ReactionName, HitReactMontage);
}`,
      },
      {
        name: 'GetDefaultBlendInTime / GetDefaultBlendOutTime',
        signature: 'float GetDefaultBlendOutTime() const',
        summary: 'Returns the montage\'s configured blend-in or blend-out time in seconds.',
        params: [],
        blueprint: 'Get Default Blend Out Time',
        gotcha: 'Useful when scheduling an early gameplay handoff right as a montage starts blending back into locomotion.',
        snippetTitle: 'Schedule combo window right before blend-out',
        snippet: `const float ActiveTime = FMath::Max(0.1f, AttackMontage->GetPlayLength() - AttackMontage->GetDefaultBlendOutTime());`,
      },
    ],
  },
  {
    name: 'UAnimSequence',
    category: 'Animation',
    categoryId: 'animation',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Animation/AnimSequence.h',
    kind: 'UObject class',
    inherits: ['UAnimSequenceBase', 'UAnimationAsset', 'UObject'],
    children: [],
    oneLiner: 'Single keyframed skeletal animation clip asset (idle, run, jump, reload) targeting a USkeleton.',
    overview: 'UAnimSequence stores compressed bone transforms, animation curves, sync markers, root motion, and AnimNotifies for one clip. It is the raw building block used inside AnimGraph state machines, BlendSpaces, Motion Matching databases, and AnimMontages.',
    whenToUse: 'Reference UAnimSequence when driving Dynamic Montage creation (PlaySlotAnimationAsDynamicMontage), sampling root motion or clip length, or feeding AnimGraph sequence players via data assets.',
    properties: [
      { name: 'bEnableRootMotion', type: 'bool', desc: 'Extracts root bone delta movement to drive character physics/capsule movement.' },
      { name: 'RateScale', type: 'float', desc: 'Default playback speed multiplier authored on the asset.' },
      { name: 'AdditiveAnimType', type: 'TEnumAsByte<EAdditiveAnimationType>', desc: 'Whether this clip is a normal full pose or an additive delta (LocalSpace / MeshSpace).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetPlayLength',
        signature: 'virtual float GetPlayLength() const override',
        summary: 'Returns the clip\'s duration in seconds.',
        params: [],
        blueprint: 'Get Play Length',
        gotcha: 'Does not automatically divide by RateScale — account for RateScale if the asset overrides it.',
        snippetTitle: 'Play a raw AnimSequence as a one-shot dynamic montage',
        snippet: `if (UAnimInstance* AnimInst = GetMesh()->GetAnimInstance())
{
    if (InteractAnim)
    {
        AnimInst->PlaySlotAnimationAsDynamicMontage(InteractAnim, FName("DefaultSlot"), 0.15f, 0.2f);
        const float Duration = InteractAnim->GetPlayLength();
    }
}`,
      },
      {
        name: 'ExtractRootMotion',
        signature: 'FTransform ExtractRootMotion(float StartTime, float DeltaTime, bool bAllowLooping) const',
        summary: 'Computes the root-bone displacement and rotation over a time window, useful for predicting dash/vault landing spots before playing the animation.',
        params: [
          ['StartTime', 'Start time in seconds within the sequence.'],
          ['DeltaTime', 'Window length in seconds to integrate root motion over.'],
          ['bAllowLooping', 'Whether to wrap past GetPlayLength() back to 0.'],
        ],
        blueprint: 'Extract Root Motion',
        gotcha: 'Only returns non-identity transforms when bEnableRootMotion is enabled and the root bone actually moves in the clip.',
        snippetTitle: 'Predict total forward distance of a dodge roll animation',
        snippet: `const FTransform TotalRootDelta = DodgeAnim->ExtractRootMotion(0.f, DodgeAnim->GetPlayLength(), false);
const float RollDistanceCm = TotalRootDelta.GetTranslation().Size();`,
      },
      {
        name: 'GetNumberOfSampledKeys',
        signature: 'int32 GetNumberOfSampledKeys() const',
        summary: 'Returns the total number of sampled frames in the animation sequence.',
        params: [],
        blueprint: 'Get Number of Frames',
        gotcha: 'Preferred over older GetNumberOfFrames() helpers in UE5.',
        snippetTitle: 'Inspect animation frame count in a tooling check',
        snippet: `UE_LOG(LogTemp, Log, TEXT("%s has %d keys (%.2fs)"), *Clip->GetName(), Clip->GetNumberOfSampledKeys(), Clip->GetPlayLength());`,
      },
      {
        name: 'GetTimeAtFrame',
        signature: 'float GetTimeAtFrame(const int32 Frame) const',
        summary: 'Converts a 0-based frame index into the exact playback timestamp in seconds.',
        params: [
          ['Frame', 'Zero-based frame index.'],
        ],
        blueprint: 'Get Time at Frame',
        gotcha: 'Useful for syncing gameplay hitboxes or VFX directly to an animator\'s exact contact frame.',
        snippetTitle: 'Compute the exact impact timestamp for frame 14',
        snippet: `const float ImpactDelay = PunchClip->GetTimeAtFrame(14);`,
      },
    ],
  },
  {
    name: 'UBlendSpace',
    category: 'Animation',
    categoryId: 'animation',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Animation/BlendSpace.h',
    kind: 'UObject class',
    inherits: ['UAnimationAsset', 'UObject'],
    children: [],
    oneLiner: '1D or 2D parameter grid that smoothly blends multiple AnimSequences based on continuous gameplay inputs like Speed and Strafe Direction.',
    overview: 'UBlendSpace interpolates between sampled animations placed along one or two axes (for example, Speed 0–600 on Y and Direction -180° to +180° on X). It is the classic way to build smooth directional locomotion, aim offsets, and vehicle steering blends without snapping between discrete states.',
    whenToUse: 'Use UBlendSpace (or UBlendSpace1D / UAimOffsetBlendSpace) for continuous locomotion and aiming blends driven by 1–2 floats. For large libraries of realistic human movement with pivots and stops, consider UE 5.9 Motion Matching.',
    properties: [
      { name: 'BlendParameters', type: 'FBlendParameter[3]', desc: 'Axis names, min/max ranges, and grid divisions for X and Y blend inputs.' },
      { name: 'TargetWeightInterpolationSpeedPerSec', type: 'float', desc: 'Smoothing speed when transitioning between blend samples.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetBlendParameter',
        signature: 'const FBlendParameter& GetBlendParameter(int32 Index) const',
        summary: 'Reads the configured axis metadata (DisplayName, Min, Max) for axis 0 (Horizontal/X) or axis 1 (Vertical/Y).',
        params: [
          ['Index', 'Axis index (0 = Horizontal X, 1 = Vertical Y).'],
        ],
        blueprint: 'Blend Space Axis Settings',
        gotcha: 'Reading Min/Max from GetBlendParameter(0) lets C++ clamp locomotion inputs to the exact range artists authored.',
        snippetTitle: 'Clamp movement speed to the BlendSpace axis bounds',
        snippet: `if (LocomotionBlendSpace)
{
    const FBlendParameter& SpeedAxis = LocomotionBlendSpace->GetBlendParameter(0);
    ClampedSpeed = FMath::Clamp(CurrentSpeed, SpeedAxis.Min, SpeedAxis.Max);
}`,
      },
      {
        name: 'GetSamplesFromBlendInput',
        signature: 'void GetSamplesFromBlendInput(const FVector& BlendInput, TArray<FBlendSampleData>& OutSampleDataList, int32& InOutCachedTriangulationIndex, bool bCombineAssets = true) const',
        summary: 'Evaluates which animation clips and blend weights are active for a given (X, Y, 0) blend input coordinate.',
        params: [
          ['BlendInput', 'FVector(AxisX, AxisY, 0.f) blend coordinates.'],
          ['OutSampleDataList', 'Populated with active sample weights summing to 1.0.'],
          ['InOutCachedTriangulationIndex', 'Pass a persistent int32 initialized to INDEX_NONE for fast triangle lookup caching.'],
        ],
        blueprint: 'BlendSpace Player Node',
        gotcha: 'Keep InOutCachedTriangulationIndex as a member variable if calling this repeatedly so Unreal skips scanning every triangle.',
        snippetTitle: 'Query active blend weights for a speed/direction input',
        snippet: `TArray<FBlendSampleData> Samples;
int32 CachedTri = INDEX_NONE;
LocomotionBlendSpace->GetSamplesFromBlendInput(FVector(StrafeAngle, GroundSpeed, 0.f), Samples, CachedTri);`,
      },
      {
        name: 'GetNumberOfBlendSamples',
        signature: 'int32 GetNumberOfBlendSamples() const',
        summary: 'Returns how many animation sample points are placed inside the BlendSpace.',
        params: [],
        blueprint: 'Get Number of Blend Samples',
        gotcha: 'Handy for asset validation tests to ensure no designer left an empty BlendSpace referenced in a character blueprint.',
        snippetTitle: 'Validate a BlendSpace asset has samples before use',
        snippet: `ensureMsgf(LocomotionBlendSpace && LocomotionBlendSpace->GetNumberOfBlendSamples() > 0, TEXT("Empty BlendSpace!"));`,
      },
      {
        name: 'IsValidAdditive',
        signature: 'virtual bool IsValidAdditive() const',
        summary: 'Returns true if all samples in the BlendSpace are valid additive animations (such as an Aim Offset).',
        params: [],
        blueprint: 'Is Valid Additive',
        gotcha: 'Mixing additive and non-additive sequences in the same BlendSpace breaks pose blending — keep them consistent.',
        snippetTitle: 'Verify an Aim Offset asset is additive',
        snippet: `if (AimOffsetAsset && !AimOffsetAsset->IsValidAdditive())
{
    UE_LOG(LogTemp, Warning, TEXT("%s contains non-additive animations!"), *AimOffsetAsset->GetName());
}`,
      },
    ],
  },
  {
    name: 'UControlRigComponent',
    category: 'Animation',
    categoryId: 'animation',
    accent: 'violet',
    module: 'ControlRig',
    buildCs: 'ControlRig',
    include: 'ControlRigComponent.h',
    kind: 'UPrimitiveComponent class',
    inherits: ['UPrimitiveComponent', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Runtime component that drives procedural skeletal rigs, IK foot/hand placement, and mechanical assemblies directly in-game via Control Rig.',
    overview: 'UControlRigComponent lets you run a UControlRig asset directly on an Actor (add "ControlRig" to Build.cs) to drive procedural bones, robotic arms, look-at heads, or multi-mesh rigs from C++ or Blueprint without even needing a full Animation Blueprint.',
    whenToUse: 'Use UControlRigComponent for procedural mechanical rigs, doors/turrets/cranes with bones, or standalone Control Rig actors. For full character locomotion + IK foot/hand placement inside a character\'s AnimGraph, use the Control Rig node inside your Animation Blueprint.',
    properties: [
      { name: 'ControlRigClass', type: 'TSubclassOf<UControlRig>', desc: 'The Control Rig Blueprint class to instantiate and evaluate.' },
      { name: 'bResetTransformBeforeTick', type: 'bool', desc: 'Resets bone transforms to initial pose before each Control Rig solve.' },
      { name: 'OnPostForwardsSolveDelegate', type: 'FControlRigComponentDelegate', desc: 'Fires right after the Control Rig finishes its Forward Solve pass.' },
    ],
    lifecycle: [
      { name: 'OnPreForwardsSolveDelegate', desc: 'Bind here to push dynamic gameplay targets (like look-at locations or IK hand targets) into controls right before solving.' },
    ],
    functions: [
      {
        name: 'SetControlTransform',
        signature: 'void SetControlTransform(FName ControlName, FTransform Value, EControlRigComponentSpace Space = EControlRigComponentSpace::RigSpace)',
        summary: 'Sets the position, rotation, and scale of a named Transform Control on the rig in WorldSpace, ComponentSpace, RigSpace, or LocalSpace.',
        params: [
          ['ControlName', 'Exact FName of the Control authored in the Control Rig hierarchy.'],
          ['Value', 'Target FTransform to assign.'],
          ['Space', 'Coordinate space of Value (WorldSpace is easiest when targeting another Actor).'],
        ],
        blueprint: 'Set Control Transform',
        gotcha: 'Passing EControlRigComponentSpace::WorldSpace lets you pass a world-space target transform directly without manual InverseTransform math.',
        snippetTitle: 'Aim a procedural robot arm IK effector at a world target',
        snippet: `if (ControlRigComp && TargetActor)
{
    ControlRigComp->SetControlTransform(
        FName("Hand_IK_Ctrl"),
        TargetActor->GetActorTransform(),
        EControlRigComponentSpace::WorldSpace);
}`,
      },
      {
        name: 'GetControlTransform',
        signature: 'FTransform GetControlTransform(FName ControlName, EControlRigComponentSpace Space = EControlRigComponentSpace::RigSpace)',
        summary: 'Reads the current transform of a Control in the requested coordinate space (e.g. to attach VFX or check muzzle alignment).',
        params: [
          ['ControlName', 'Name of the Control to read.'],
          ['Space', 'Desired output space (WorldSpace, RigSpace, LocalSpace).'],
        ],
        blueprint: 'Get Control Transform',
        gotcha: 'Read solved transforms after the forward solve (for example inside OnPostForwardsSolveDelegate) so they reflect the latest frame.',
        snippetTitle: 'Read the world transform of a solved turret muzzle control',
        snippet: `const FTransform MuzzleWorld = ControlRigComp->GetControlTransform(FName("Muzzle_Ctrl"), EControlRigComponentSpace::WorldSpace);`,
      },
      {
        name: 'SetControlVector',
        signature: 'void SetControlVector(FName ControlName, FVector Value, EControlRigComponentSpace Space = EControlRigComponentSpace::RigSpace)',
        summary: 'Drives a Vector/Position control (such as a LookAt target or Pole Vector) directly from gameplay code.',
        params: [
          ['ControlName', 'Name of the Vector control.'],
          ['Value', '3D vector value in the specified space.'],
          ['Space', 'Coordinate space (WorldSpace, ComponentSpace, RigSpace).'],
        ],
        blueprint: 'Set Control Vector',
        gotcha: 'Make sure the control type in the Control Rig asset is Position or Vector (not full Transform), otherwise use SetControlTransform.',
        snippetTitle: 'Point a security camera\'s LookAt control at the player',
        snippet: `ControlRigComp->SetControlVector(FName("LookAt_Ctrl"), PlayerPawn->GetActorLocation(), EControlRigComponentSpace::WorldSpace);`,
      },
      {
        name: 'GetControlRig',
        signature: 'UControlRig* GetControlRig()',
        summary: 'Returns the live UControlRig instance owned by this component for advanced inspection or hierarchy queries.',
        params: [],
        blueprint: 'Get Control Rig',
        gotcha: 'Returns nullptr if ControlRigClass is unset or before initialization completes — always null-check.',
        snippetTitle: 'Check if the Control Rig instance is initialized',
        snippet: `if (UControlRig* Rig = ControlRigComp->GetControlRig())
{
    UE_LOG(LogTemp, Log, TEXT("Active Control Rig: %s"), *Rig->GetName());
}`,
      },
    ],
  },
];
