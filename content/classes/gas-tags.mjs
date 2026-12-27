// Wave 2 — GAS & Gameplay Tags (6 classes)
export const GAS_TAGS = [
  {
    name: 'UAbilitySystemComponent',
    category: 'GAS & Gameplay Tags',
    categoryId: 'gas-tags',
    accent: 'fuchsia',
    module: 'GameplayAbilities',
    buildCs: 'GameplayAbilities',
    include: 'AbilitySystemComponent.h',
    kind: 'UActorComponent class',
    inherits: ['UGameplayTasksComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'The central hub of Unreal\'s Gameplay Ability System (GAS) — grants and activates abilities, applies Gameplay Effects, owns Attribute Sets, and tracks Gameplay Tags.',
    overview: 'UAbilitySystemComponent (ASC) lives on your Character (for AI/simple actors) or on APlayerState (for player characters that respawn without losing buffs/cooldowns). It replicates abilities, attributes, active buffs/debuffs, and gameplay tags across server and clients with built-in client-side prediction. Add "GameplayAbilities", "GameplayTags", and "GameplayTasks" to Build.cs.',
    whenToUse: 'Use GAS and UAbilitySystemComponent for action RPGs, hero shooters, MOBAs, or multiplayer games with complex abilities, buffs, cooldowns, status effects, and damage formulas. For tiny single-player prototypes with 1–2 simple skills, a lightweight custom component may be faster to set up.',
    properties: [
      { name: 'AbilityActorInfo', type: 'TSharedPtr<FGameplayAbilityActorInfo>', desc: 'Caches the OwnerActor (e.g. PlayerState), AvatarActor (Character), PlayerController, and AnimInstance.' },
      { name: 'ReplicationMode', type: 'EGameplayEffectReplicationMode', desc: 'Use Mixed for player-controlled characters, Minimal for AI mobs, and Full for single-player.' },
    ],
    lifecycle: [
      { name: 'InitAbilityActorInfo(AActor* InOwnerActor, AActor* InAvatarActor)', desc: 'MUST be called on both server (PossessedBy) and client (OnRep_PlayerState / AcknowledgePossession) before activating abilities.' },
    ],
    functions: [
      {
        name: 'InitAbilityActorInfo',
        signature: 'virtual void InitAbilityActorInfo(AActor* InOwnerActor, AActor* InAvatarActor)',
        summary: 'Binds the ASC\'s logical OwnerActor (PlayerState or Character) to its physical AvatarActor (Character in the world) and caches controller/mesh pointers.',
        params: [
          ['InOwnerActor', 'Actor that actually owns the ASC (APlayerState for players, or this for AI).'],
          ['InAvatarActor', 'Physical world Pawn/Character executing animations and movement.'],
        ],
        blueprint: 'C++ Setup (PossessedBy / OnRep_PlayerState)',
        gotcha: 'Forgetting to call InitAbilityActorInfo on BOTH the server and the owning client is the #1 reason multiplayer GAS abilities fail to activate or predict.',
        snippetTitle: 'Initialize an ASC living on PlayerState in PossessedBy',
        snippet: `void AMyHeroCharacter::PossessedBy(AController* NewController)
{
    Super::PossessedBy(NewController);
    if (AMyPlayerState* PS = GetPlayerState<AMyPlayerState>())
    {
        AbilitySystemComp = PS->GetAbilitySystemComponent();
        AbilitySystemComp->InitAbilityActorInfo(PS, this);
    }
}`,
      },
      {
        name: 'GiveAbility',
        signature: 'FGameplayAbilitySpecHandle GiveAbility(const FGameplayAbilitySpec& AbilitySpec)',
        summary: 'Grants a UGameplayAbility class to this actor on the server and returns a handle used to clear or query it later.',
        params: [
          ['AbilitySpec', 'FGameplayAbilitySpec(AbilityClass, Level, InputID, SourceObject).'],
        ],
        blueprint: 'Give Ability',
        gotcha: 'Only call GiveAbility() on the server (HasAuthority()); the ASC replicates granted abilities to the owning client automatically.',
        snippetTitle: 'Grant starting abilities on the server',
        snippet: `if (HasAuthority() && AbilitySystemComp)
{
    for (TSubclassOf<UGameplayAbility> AbilityClass : StartupAbilities)
    {
        if (AbilityClass)
        {
            AbilitySystemComp->GiveAbility(FGameplayAbilitySpec(AbilityClass, /*Level=*/1));
        }
    }
}`,
      },
      {
        name: 'TryActivateAbilitiesByTag',
        signature: 'bool TryActivateAbilitiesByTag(const FGameplayTagContainer& GameplayTagContainer, bool bAllowRemoteActivation = true)',
        summary: 'Attempts to activate every granted ability whose AbilityTags match GameplayTagContainer (checking cost, cooldown, and tag requirements automatically).',
        params: [
          ['GameplayTagContainer', 'Tag(s) identifying the ability to trigger (e.g. Ability.Combat.Dash).'],
          ['bAllowRemoteActivation', 'Allows client prediction to request server activation.'],
        ],
        blueprint: 'Try Activate Abilities by Tag',
        gotcha: 'Make sure the GameplayAbility asset has the matching tag added to its Ability Tags (Asset Tags) in Blueprint defaults.',
        snippetTitle: 'Trigger a Dash ability from Enhanced Input using a Gameplay Tag',
        snippet: `const FGameplayTag DashTag = FGameplayTag::RequestGameplayTag(TEXT("Ability.Movement.Dash"));
AbilitySystemComp->TryActivateAbilitiesByTag(FGameplayTagContainer(DashTag));`,
      },
      {
        name: 'ApplyGameplayEffectSpecToTarget',
        signature: 'FActiveGameplayEffectHandle ApplyGameplayEffectSpecToTarget(const FGameplayEffectSpec& GameplayEffect, UAbilitySystemComponent* Target, FPredictionKey PredictionKey = FPredictionKey())',
        summary: 'Applies a constructed FGameplayEffectSpec (damage, heal, buff, or cooldown) to a target\'s UAbilitySystemComponent.',
        params: [
          ['GameplayEffect', 'FGameplayEffectSpec created via MakeOutgoingSpec().'],
          ['Target', 'Target actor\'s UAbilitySystemComponent.'],
          ['PredictionKey', 'Optional prediction key for lag-free client prediction.'],
        ],
        blueprint: 'Apply Gameplay Effect Spec to Target',
        gotcha: 'Always check SpecHandle.IsValid() before dereferencing *SpecHandle.Data.Get().',
        snippetTitle: 'Apply a SetByCaller damage Gameplay Effect to an enemy',
        snippet: `FGameplayEffectContextHandle Ctx = SourceASC->MakeEffectContext();
Ctx.AddSourceObject(this);
FGameplayEffectSpecHandle Spec = SourceASC->MakeOutgoingSpec(DamageEffectClass, 1.f, Ctx);
if (Spec.IsValid())
{
    Spec.Data->SetSetByCallerMagnitude(FGameplayTag::RequestGameplayTag(TEXT("Data.Damage")), 35.f);
    SourceASC->ApplyGameplayEffectSpecToTarget(*Spec.Data.Get(), TargetASC);
}`,
      },
      {
        name: 'GetGameplayAttributeValueChangeDelegate',
        signature: 'FOnGameplayAttributeValueChange& GetGameplayAttributeValueChangeDelegate(FGameplayAttribute Attribute)',
        summary: 'Returns a delegate that fires whenever the specified GAS attribute (such as Health or Mana) changes — ideal for driving HUD progress bars.',
        params: [
          ['Attribute', 'FGameplayAttribute getter (e.g. UMyAttributeSet::GetHealthAttribute()).'],
        ],
        blueprint: 'Wait for Attribute Change (Ability Task)',
        gotcha: 'Bind this delegate from your HUD controller or ViewModel instead of polling attributes in Tick.',
        snippetTitle: 'React to Health attribute changes for HUD updates',
        snippet: `AbilitySystemComp->GetGameplayAttributeValueChangeDelegate(UMyAttributeSet::GetHealthAttribute())
    .AddLambda([this](const FOnAttributeChangeData& Data)
    {
        OnHealthChanged.Broadcast(Data.NewValue);
    });`,
      },
    ],
  },
  {
    name: 'UGameplayAbility',
    category: 'GAS & Gameplay Tags',
    categoryId: 'gas-tags',
    accent: 'fuchsia',
    module: 'GameplayAbilities',
    buildCs: 'GameplayAbilities',
    include: 'Abilities/GameplayAbility.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Self-contained, replicated, latent gameplay action (attack, dash, spell, reload) managed by UAbilitySystemComponent.',
    overview: 'UGameplayAbility encapsulates everything a skill needs: activation tag rules (e.g. blocked while State.Stunned), resource Cost and Cooldown Gameplay Effects, instancing policy, network execution policy, and latent Ability Tasks (WaitMontageAndWait, WaitGameplayEvent, WaitTargetData).',
    whenToUse: 'Subclass UGameplayAbility for every active or passive player/AI skill in a GAS project. Keep shared C++ helpers in a base UMyGameplayAbility class and configure specific abilities as Blueprint subclasses.',
    properties: [
      { name: 'InstancingPolicy', type: 'TEnumAsByte<EGameplayAbilityInstancingPolicy::Type>', desc: 'Prefer InstancedPerActor (safe for member state and Ability Tasks) for almost all abilities.' },
      { name: 'CostGameplayEffectClass', type: 'TSubclassOf<UGameplayEffect>', desc: 'Instant GE applied by CommitAbility() to spend Mana/Stamina/Ammo.' },
      { name: 'CooldownGameplayEffectClass', type: 'TSubclassOf<UGameplayEffect>', desc: 'Duration GE granting a Cooldown.* tag that blocks re-activation until it expires.' },
    ],
    lifecycle: [
      { name: 'ActivateAbility(...)', desc: 'Entry point when the ability starts. Call CommitAbility() and start tasks/montages here.' },
      { name: 'EndAbility(...)', desc: 'MUST be called on every exit path (normal finish or cancel) so tags clear and the ability can activate again.' },
    ],
    functions: [
      {
        name: 'ActivateAbility',
        signature: 'virtual void ActivateAbility(const FGameplayAbilitySpecHandle Handle, const FGameplayAbilityActorInfo* ActorInfo, const FGameplayAbilityActivationInfo ActivationInfo, const FGameplayEventData* TriggerEventData)',
        summary: 'Override to implement the ability\'s behavior when activated by input, tag, or Gameplay Event.',
        params: [
          ['Handle', 'Spec handle for this granted ability instance.'],
          ['ActorInfo', 'Pointers to OwnerActor, AvatarActor, Controller, and ASC.'],
          ['ActivationInfo', 'Network authority and prediction key info.'],
          ['TriggerEventData', 'Optional event payload if triggered by a Gameplay Event.'],
        ],
        blueprint: 'Event ActivateAbility',
        gotcha: 'Do NOT call Super::ActivateAbility() if you implement the ability purely in C++ — Super only delegates to the Blueprint K2_ActivateAbility event.',
        snippetTitle: 'Implement a C++ Dash ability with CommitAbility and EndAbility',
        snippet: `void UGA_Dash::ActivateAbility(const FGameplayAbilitySpecHandle Handle, const FGameplayAbilityActorInfo* ActorInfo, const FGameplayAbilityActivationInfo ActivationInfo, const FGameplayEventData* TriggerEventData)
{
    if (!CommitAbility(Handle, ActorInfo, ActivationInfo))
    {
        EndAbility(Handle, ActorInfo, ActivationInfo, true, true);
        return;
    }
    if (ACharacter* Char = Cast<ACharacter>(GetAvatarActorFromActorInfo()))
    {
        Char->LaunchCharacter(Char->GetActorForwardVector() * 1400.f, true, false);
    }
    EndAbility(Handle, ActorInfo, ActivationInfo, true, false);
}`,
      },
      {
        name: 'CommitAbility',
        signature: 'virtual bool CommitAbility(const FGameplayAbilitySpecHandle Handle, const FGameplayAbilityActorInfo* ActorInfo, const FGameplayAbilityActivationInfo ActivationInfo, OUT FGameplayTagContainer* OptionalRelevantTags = nullptr)',
        summary: 'Atomically checks and applies both the ability\'s Cost Gameplay Effect (e.g. Mana) and Cooldown Gameplay Effect. Returns false if the player can no longer afford it.',
        params: [
          ['Handle / ActorInfo / ActivationInfo', 'Forwarded from ActivateAbility().'],
        ],
        blueprint: 'Commit Ability',
        gotcha: 'If CommitAbility() returns false, immediately call EndAbility(..., true) — otherwise the ability stays stuck active forever.',
        snippetTitle: 'Check and spend cost + cooldown safely',
        snippet: `if (!CommitAbility(Handle, ActorInfo, ActivationInfo))
{
    EndAbility(Handle, ActorInfo, ActivationInfo, /*bReplicateEndAbility=*/true, /*bWasCancelled=*/true);
    return;
}`,
      },
      {
        name: 'EndAbility',
        signature: 'virtual void EndAbility(const FGameplayAbilitySpecHandle Handle, const FGameplayAbilityActorInfo* ActorInfo, const FGameplayAbilityActivationInfo ActivationInfo, bool bReplicateEndAbility, bool bWasCancelled)',
        summary: 'Terminates the ability, cleans up active Ability Tasks, removes ActivationOwnedTags, and notifies the server/client.',
        params: [
          ['bReplicateEndAbility', 'True to replicate the end signal across the network.'],
          ['bWasCancelled', 'True if interrupted/cancelled rather than completed normally.'],
        ],
        blueprint: 'End Ability',
        gotcha: 'Forgetting to call EndAbility() on a failure or cancel branch is the #1 GAS bug — the ability stays "active" and blocks future activations.',
        snippetTitle: 'Finish an ability cleanly when its montage completes',
        snippet: `EndAbility(CurrentSpecHandle, CurrentActorInfo, CurrentActivationInfo, /*bReplicateEndAbility=*/true, /*bWasCancelled=*/false);`,
      },
      {
        name: 'GetAvatarActorFromActorInfo',
        signature: 'AActor* GetAvatarActorFromActorInfo() const',
        summary: 'Returns the physical world Actor (typically the player\'s ACharacter) executing this ability.',
        params: [],
        blueprint: 'Get Avatar Actor from Actor Info',
        gotcha: 'Always prefer GetAvatarActorFromActorInfo() over GetOwningActorFromActorInfo() when you want the Character mesh/location — because OwnerActor is often the APlayerState!',
        snippetTitle: 'Read the casting character\'s location and forward vector',
        snippet: `if (AActor* Avatar = GetAvatarActorFromActorInfo())
{
    const FVector SpawnLoc = Avatar->GetActorLocation() + Avatar->GetActorForwardVector() * 100.f;
}`,
      },
    ],
  },
  {
    name: 'UGameplayEffect',
    category: 'GAS & Gameplay Tags',
    categoryId: 'gas-tags',
    accent: 'fuchsia',
    module: 'GameplayAbilities',
    buildCs: 'GameplayAbilities',
    include: 'GameplayEffect.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Data-only GAS asset that modifies Attributes (damage, healing, stat buffs), grants Gameplay Tags, applies cooldowns, and triggers Gameplay Cues.',
    overview: 'UGameplayEffect is never instantiated per-application; instead, you author Blueprint data assets (Instant, HasDuration, or Infinite) and apply lightweight FGameplayEffectSpec structs via UAbilitySystemComponent. In UE 5.9, Gameplay Effects use modular UGameplayEffectComponent pieces (like UTargetTagsGameplayEffectComponent and UAssetTagsGameplayEffectComponent).',
    whenToUse: 'Use UGameplayEffect for every stat change, damage hit, heal, buff, debuff, poison DoT, passive stat boost, ability cost, and cooldown in a GAS project — never mutate AttributeSet base values directly from gameplay code.',
    properties: [
      { name: 'DurationPolicy', type: 'EGameplayEffectDurationType', desc: 'Instant (permanent base change like damage), HasDuration (timed buff/cooldown), or Infinite (equipped gear).' },
      { name: 'Modifiers', type: 'TArray<FGameplayModifierInfo>', desc: 'Attribute modifications (Add, Multiply, Override) driven by ScalableFloats, Attribute captures, or SetByCaller tags.' },
      { name: 'Period', type: 'FScalableFloat', desc: 'Tick interval in seconds for periodic effects (e.g. burn damage every 0.5s).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'MakeOutgoingSpec (via ASC)',
        signature: 'FGameplayEffectSpecHandle MakeOutgoingSpec(TSubclassOf<UGameplayEffect> GameplayEffectClass, float Level, FGameplayEffectContextHandle Context) const',
        summary: 'Builds a runtime FGameplayEffectSpec from a UGameplayEffect Blueprint class, ready to attach SetByCaller values before applying.',
        params: [
          ['GameplayEffectClass', 'TSubclassOf<UGameplayEffect> asset (e.g. GE_Damage or GE_HasteBuff).'],
          ['Level', 'Effect level used to look up CurveTable scaling values.'],
          ['Context', 'FGameplayEffectContextHandle containing instigator, causer, and optional FHitResult.'],
        ],
        blueprint: 'Make Outgoing Spec',
        gotcha: 'Pass your FHitResult into Context.AddHitResult(Hit) so damage calculations and Gameplay Cues know exact impact location and surface normal.',
        snippetTitle: 'Create an outgoing damage spec with HitResult context',
        snippet: `FGameplayEffectContextHandle Context = SourceASC->MakeEffectContext();
Context.AddHitResult(HitResult);
FGameplayEffectSpecHandle SpecHandle = SourceASC->MakeOutgoingSpec(BurnEffectClass, AbilityLevel, Context);`,
      },
      {
        name: 'SetSetByCallerMagnitude (on FGameplayEffectSpec)',
        signature: 'void SetSetByCallerMagnitude(FGameplayTag DataTag, float Magnitude)',
        summary: 'Injects a dynamic runtime number (such as weapon damage or shield amount) into a Gameplay Effect modifier configured with SetByCaller.',
        params: [
          ['DataTag', 'FGameplayTag configured on the GE modifier (e.g. Data.Damage.Fire).'],
          ['Magnitude', 'Runtime float value (negative for Health reduction, positive for Damage meta-attribute).'],
        ],
        blueprint: 'Assign Tag Set by Caller Magnitude',
        gotcha: 'If the DataTag does not match the tag configured on the GE modifier, GAS logs a warning and uses 0.0.',
        snippetTitle: 'Pass weapon damage dynamically into a shared GE_Damage asset',
        snippet: `if (SpecHandle.IsValid())
{
    SpecHandle.Data->SetSetByCallerMagnitude(FGameplayTag::RequestGameplayTag(TEXT("Data.Damage")), WeaponDamage);
    SourceASC->ApplyGameplayEffectSpecToTarget(*SpecHandle.Data.Get(), TargetASC);
}`,
      },
      {
        name: 'GetAssetTags',
        signature: 'const FGameplayTagContainer& GetAssetTags() const',
        summary: 'Returns the Gameplay Tags identifying this Gameplay Effect asset (e.g. Effect.Debuff.Burn) — updated UE 5.9 accessor replacing legacy InheritableGameplayEffectTags.',
        params: [],
        blueprint: 'Get Asset Tags',
        gotcha: 'In UE 5.9, author asset/granted tags via UAssetTagsGameplayEffectComponent and UTargetTagsGameplayEffectComponent rather than deprecated direct tag containers.',
        snippetTitle: 'Check if an incoming Gameplay Effect is a fire debuff',
        snippet: `const FGameplayTag BurnTag = FGameplayTag::RequestGameplayTag(TEXT("Effect.Debuff.Burn"));
if (EffectSpec.Def && EffectSpec.Def->GetAssetTags().HasTag(BurnTag))
{
    PlayBurnReaction();
}`,
      },
      {
        name: 'RemoveActiveGameplayEffect (via ASC)',
        signature: 'bool RemoveActiveGameplayEffect(FActiveGameplayEffectHandle Handle, int32 StacksToRemove = -1)',
        summary: 'Removes an active Infinite or HasDuration Gameplay Effect (such as unequipping an armor buff or cleansing a debuff).',
        params: [
          ['Handle', 'FActiveGameplayEffectHandle returned when the effect was applied.'],
          ['StacksToRemove', '-1 removes all stacks; positive number removes only that many stacks.'],
        ],
        blueprint: 'Remove Active Gameplay Effect',
        gotcha: 'Always save the FActiveGameplayEffectHandle when applying Infinite effects (like equipment stats) so you can cleanly remove them later.',
        snippetTitle: 'Remove an equipped ring\'s Infinite stat buff on unequip',
        snippet: `if (EquippedBuffHandle.IsValid())
{
    AbilitySystemComp->RemoveActiveGameplayEffect(EquippedBuffHandle);
    EquippedBuffHandle.Invalidate();
}`,
      },
    ],
  },
  {
    name: 'UAttributeSet',
    category: 'GAS & Gameplay Tags',
    categoryId: 'gas-tags',
    accent: 'fuchsia',
    module: 'GameplayAbilities',
    buildCs: 'GameplayAbilities',
    include: 'AttributeSet.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Container for replicated gameplay stats (Health, MaxHealth, Stamina, AttackPower) modified by Gameplay Effects.',
    overview: 'UAttributeSet declares FGameplayAttributeData properties (each holding both a BaseValue and a CurrentValue) and intercepts every change via PreAttributeChange() and PostGameplayEffectExecute() so you can clamp Health between 0 and MaxHealth, convert incoming Damage meta-attributes into HP loss, and broadcast death events.',
    whenToUse: 'Subclass UAttributeSet to define your game\'s numeric stats (Health, Shield, Mana, MoveSpeed, CritChance). Attach one or more AttributeSets as subobjects on the same Actor that owns your UAbilitySystemComponent.',
    properties: [
      { name: 'FGameplayAttributeData', type: 'struct', desc: 'Stores BaseValue (permanent) and CurrentValue (after temporary buffs/debuffs).' },
    ],
    lifecycle: [
      { name: 'PreAttributeChange(const FGameplayAttribute& Attribute, float& NewValue)', desc: 'Runs right before CurrentValue changes — ideal for clamping.' },
      { name: 'PostGameplayEffectExecute(const FGameplayEffectModCallbackData& Data)', desc: 'Runs on the server after an Instant/Periodic GE modifies BaseValue — ideal for processing incoming Damage and triggering death.' },
    ],
    functions: [
      {
        name: 'PreAttributeChange',
        signature: 'virtual void PreAttributeChange(const FGameplayAttribute& Attribute, float& NewValue) override',
        summary: 'Clamps an attribute\'s CurrentValue before it is applied (for example, keeping Health within [0, GetMaxHealth()]).',
        params: [
          ['Attribute', 'The FGameplayAttribute about to change.'],
          ['NewValue', 'In/out reference you can clamp directly.'],
        ],
        blueprint: 'C++ Override',
        gotcha: 'PreAttributeChange only clamps CurrentValue — also clamp BaseValue inside PostGameplayEffectExecute() so Instant effects cannot push BaseValue below 0.',
        snippetTitle: 'Clamp Health between 0 and MaxHealth in PreAttributeChange',
        snippet: `void UMyAttributeSet::PreAttributeChange(const FGameplayAttribute& Attribute, float& NewValue)
{
    Super::PreAttributeChange(Attribute, NewValue);
    if (Attribute == GetHealthAttribute())
    {
        NewValue = FMath::Clamp(NewValue, 0.f, GetMaxHealth());
    }
}`,
      },
      {
        name: 'PostGameplayEffectExecute',
        signature: 'virtual void PostGameplayEffectExecute(const struct FGameplayEffectModCallbackData& Data) override',
        summary: 'Server-side hook called after an Instant or Periodic Gameplay Effect mutates an attribute\'s BaseValue. Standard place to consume a Damage meta-attribute and handle death.',
        params: [
          ['Data', 'Contains EvaluatedData.Attribute, EvaluatedData.Magnitude, EffectSpec, and Target ASC.'],
        ],
        blueprint: 'C++ Override',
        gotcha: 'Only fires for Instant and Periodic Gameplay Effects (not Duration/Infinite modifiers).',
        snippetTitle: 'Convert a Damage meta-attribute into clamped Health loss',
        snippet: `void UMyAttributeSet::PostGameplayEffectExecute(const FGameplayEffectModCallbackData& Data)
{
    Super::PostGameplayEffectExecute(Data);
    if (Data.EvaluatedData.Attribute == GetIncomingDamageAttribute())
    {
        const float LocalDamage = GetIncomingDamage();
        SetIncomingDamage(0.f);
        if (LocalDamage > 0.f)
        {
            SetHealth(FMath::Clamp(GetHealth() - LocalDamage, 0.f, GetMaxHealth()));
        }
    }
}`,
      },
      {
        name: 'ATTRIBUTE_ACCESSORS (Standard Macro Pattern)',
        signature: 'GAMEPLAYATTRIBUTE_PROPERTY_GETTER / VALUE_GETTER / VALUE_SETTER / VALUE_INITTER',
        summary: 'Generates GetHealthAttribute(), GetHealth(), SetHealth(), and InitHealth() cleanly for each FGameplayAttributeData property.',
        params: [
          ['ClassName', 'Your UAttributeSet subclass name.'],
          ['PropertyName', 'Exact UPROPERTY name of the FGameplayAttributeData field.'],
        ],
        blueprint: 'C++ Header Macro',
        gotcha: 'Define the 4-line ATTRIBUTE_ACCESSORS macro once in your AttributeSet header so every stat gets identical, typo-proof accessors.',
        snippetTitle: 'Declare a replicated Health attribute with accessors',
        snippet: `#define ATTRIBUTE_ACCESSORS(ClassName, PropertyName) \
    GAMEPLAYATTRIBUTE_PROPERTY_GETTER(ClassName, PropertyName) \
    GAMEPLAYATTRIBUTE_VALUE_GETTER(PropertyName) \
    GAMEPLAYATTRIBUTE_VALUE_SETTER(PropertyName) \
    GAMEPLAYATTRIBUTE_VALUE_INITTER(PropertyName)

UPROPERTY(BlueprintReadOnly, ReplicatedUsing = OnRep_Health)
FGameplayAttributeData Health;
ATTRIBUTE_ACCESSORS(UMyAttributeSet, Health)`,
      },
      {
        name: 'GAMEPLAYATTRIBUTE_REPNOTIFY',
        signature: 'GAMEPLAYATTRIBUTE_REPNOTIFY(ClassName, PropertyName, OldValue)',
        summary: 'Standard macro called inside OnRep_* callbacks so GAS\'s client prediction system reconciles replicated attribute updates properly.',
        params: [
          ['ClassName', 'Your UAttributeSet subclass.'],
          ['PropertyName', 'Replicated attribute name.'],
          ['OldValue', 'const FGameplayAttributeData& parameter passed to OnRep_*.'],
        ],
        blueprint: 'C++ Replication Callback',
        gotcha: 'Use COND_None + REPNOTIFY_Always in DOREPLIFETIME_CONDITION_NOTIFY so clients always reconcile predicted attribute changes even when values match.',
        snippetTitle: 'Implement OnRep_Health with GAS prediction support',
        snippet: `void UMyAttributeSet::OnRep_Health(const FGameplayAttributeData& OldHealth)
{
    GAMEPLAYATTRIBUTE_REPNOTIFY(UMyAttributeSet, Health, OldHealth);
}`,
      },
    ],
  },
  {
    name: 'FGameplayTag',
    category: 'GAS & Gameplay Tags',
    categoryId: 'gas-tags',
    accent: 'amber',
    module: 'GameplayTags',
    buildCs: 'GameplayTags',
    include: 'GameplayTagContainer.h',
    kind: 'UStruct',
    inherits: [],
    children: [],
    oneLiner: 'Hierarchical, typo-proof dot-separated label (e.g. State.Combat.Stunned) used across GAS, StateTree, Enhanced Input, and general gameplay.',
    overview: 'FGameplayTag replaces error-prone FName/FString state checks with a registered hierarchy (Parent.Child.Grandchild). Checking MatchesTag(State.Combat) returns true for State.Combat.Stunned, State.Combat.Blocking, and State.Combat itself — with fast integer/FName comparison and native editor dropdown pickers.',
    whenToUse: 'Use FGameplayTag everywhere you need semantic labels: character states, damage types, item categories, UI layers, ability IDs, and StateTree events — even in projects that do NOT use GAS!',
    properties: [
      { name: 'TagName', type: 'FName', desc: 'The registered hierarchical FName (e.g. "Damage.Type.Fire").' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'UE_DEFINE_GAMEPLAY_TAG / RequestGameplayTag',
        signature: 'static FGameplayTag RequestGameplayTag(FName TagName, bool ErrorIfNotFound = true)',
        summary: 'Looks up a registered FGameplayTag by name at runtime, or better yet, declares a compile-time native tag with UE_DECLARE_GAMEPLAY_TAG_EXTERN / UE_DEFINE_GAMEPLAY_TAG (from NativeGameplayTags.h).',
        params: [
          ['TagName', 'Dot-separated tag string registered in Project Settings > GameplayTags.'],
          ['ErrorIfNotFound', 'Logs an error if the tag is missing when true.'],
        ],
        blueprint: 'Make Literal Gameplay Tag',
        gotcha: 'For tags referenced in C++, prefer UE_DEFINE_GAMEPLAY_TAG in NativeGameplayTags.h — it auto-registers the tag and avoids repeated runtime lookups.',
        snippetTitle: 'Declare and use a native C++ Gameplay Tag',
        snippet: `// In .h:  #include "NativeGameplayTags.h"
//         UE_DECLARE_GAMEPLAY_TAG_EXTERN(TAG_State_Stunned);
// In .cpp:
UE_DEFINE_GAMEPLAY_TAG(TAG_State_Stunned, "State.Combat.Stunned");

// Runtime lookup alternative:
const FGameplayTag FireTag = FGameplayTag::RequestGameplayTag(FName("Damage.Type.Fire"));`,
      },
      {
        name: 'MatchesTag',
        signature: 'bool MatchesTag(const FGameplayTag& TagToCheck) const',
        summary: 'Returns true if this tag equals TagToCheck OR is a child beneath it in the hierarchy ("Damage.Fire".MatchesTag("Damage") == true).',
        params: [
          ['TagToCheck', 'Parent or exact tag to test against.'],
        ],
        blueprint: 'Matches Tag',
        gotcha: 'Notice the direction: Child.MatchesTag(Parent) is TRUE, while Parent.MatchesTag(Child) is FALSE.',
        snippetTitle: 'Check if any elemental damage type matches Damage.Elemental',
        snippet: `const FGameplayTag ElementalRoot = FGameplayTag::RequestGameplayTag(TEXT("Damage.Elemental"));
if (IncomingDamageTag.MatchesTag(ElementalRoot))
{
    ApplyElementalResistance(IncomingDamage);
}`,
      },
      {
        name: 'MatchesTagExact',
        signature: 'bool MatchesTagExact(const FGameplayTag& TagToCheck) const',
        summary: 'Returns true ONLY when both tags are strictly identical (ignores parent/child hierarchy).',
        params: [
          ['TagToCheck', 'Exact tag to compare against.'],
        ],
        blueprint: 'Matches Tag (Exact)',
        gotcha: 'Use MatchesTagExact when you want to distinguish Damage.Fire specifically from Damage.Fire.Blue.',
        snippetTitle: 'Match an exact ability tag',
        snippet: `if (AbilityTag.MatchesTagExact(TAG_Ability_Parry))
{
    OpenParryWindow();
}`,
      },
      {
        name: 'IsValid / GetTagName',
        signature: 'bool IsValid() const',
        summary: 'Checks whether the tag holds a real registered tag (not EmptyTag) and retrieves its FName for logging.',
        params: [],
        blueprint: 'Is Gameplay Tag Valid / Get Tag Name',
        gotcha: 'Always check IsValid() on designer-configured UPROPERTY FGameplayTag fields before querying.',
        snippetTitle: 'Validate a designer-assigned item category tag',
        snippet: `if (ItemCategoryTag.IsValid())
{
    UE_LOG(LogTemp, Log, TEXT("Picked up item category: %s"), *ItemCategoryTag.GetTagName().ToString());
}`,
      },
    ],
  },
  {
    name: 'FGameplayTagContainer',
    category: 'GAS & Gameplay Tags',
    categoryId: 'gas-tags',
    accent: 'amber',
    module: 'GameplayTags',
    buildCs: 'GameplayTags',
    include: 'GameplayTagContainer.h',
    kind: 'UStruct',
    inherits: [],
    children: [],
    oneLiner: 'Set of FGameplayTags with fast hierarchical HasTag, HasAll, HasAny, and container matching queries.',
    overview: 'FGameplayTagContainer stores a collection of unique FGameplayTags plus a cached list of all their parent tags so hierarchical checks like Container.HasTag(State.Debuff) run in O(1)/near-constant time. It is used everywhere in GAS, StateTree, Loot Tables, and Actor state flags.',
    whenToUse: 'Use FGameplayTagContainer whenever an Actor, Item, Ability, or Query needs multiple tags (e.g. an enemy with Faction.Undead + Immunity.Poison + State.Enraged).',
    properties: [
      { name: 'GameplayTags', type: 'TArray<FGameplayTag>', desc: 'Explicitly added tags in this container.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'AddTag / RemoveTag',
        signature: 'void AddTag(const FGameplayTag& TagToAdd)',
        summary: 'Adds or removes a tag from the container while maintaining its cached parent tag set.',
        params: [
          ['TagToAdd', 'Valid FGameplayTag to insert (empty tags are ignored).'],
        ],
        blueprint: 'Add Gameplay Tag / Remove Gameplay Tag',
        gotcha: 'Duplicate tags are ignored automatically — FGameplayTagContainer behaves like a set, not a list.',
        snippetTitle: 'Add and remove status tags on an inventory item',
        snippet: `ItemTags.AddTag(FGameplayTag::RequestGameplayTag(TEXT("Item.Enchanted.Fire")));
ItemTags.RemoveTag(FGameplayTag::RequestGameplayTag(TEXT("Item.Broken")));`,
      },
      {
        name: 'HasTag / HasTagExact',
        signature: 'bool HasTag(const FGameplayTag& TagToCheck) const',
        summary: 'Returns true if the container holds TagToCheck or any child tag beneath it (HasTagExact requires an exact match).',
        params: [
          ['TagToCheck', 'Tag to search for.'],
        ],
        blueprint: 'Has Tag',
        gotcha: 'Calling HasTag(FGameplayTag::EmptyTag) returns false.',
        snippetTitle: 'Check if a character has any crowd-control debuff',
        snippet: `const FGameplayTag CCRoot = FGameplayTag::RequestGameplayTag(TEXT("State.Debuff.CrowdControl"));
if (ActiveTags.HasTag(CCRoot))
{
    return; // Cannot move or cast while CC'd
}`,
      },
      {
        name: 'HasAll / HasAny',
        signature: 'bool HasAll(const FGameplayTagContainer& ContainerToCheck) const',
        summary: 'Checks whether this container satisfies every tag in ContainerToCheck (HasAll) or at least one tag (HasAny).',
        params: [
          ['ContainerToCheck', 'Requirement or blocker tag container to test against.'],
        ],
        blueprint: 'Has All Tags / Has Any Tags',
        gotcha: 'HasAll(EmptyContainer) returns true, whereas HasAny(EmptyContainer) returns false — matching standard requirement/blocker semantics.',
        snippetTitle: 'Evaluate ability requirement and blocker tag containers',
        snippet: `const bool bCanUse = ActorTags.HasAll(RequiredTags) && !ActorTags.HasAny(BlockedTags);`,
      },
      {
        name: 'IsEmpty / Num',
        signature: 'bool IsEmpty() const',
        summary: 'Returns true if no tags are stored, or returns the count of explicitly added tags via Num().',
        params: [],
        blueprint: 'Get Num Gameplay Tags',
        gotcha: 'Num() counts explicit tags only, not implied parent tags.',
        snippetTitle: 'Log active tags only when container is non-empty',
        snippet: `if (!ActiveTags.IsEmpty())
{
    UE_LOG(LogTemp, Log, TEXT("Active tags (%d): %s"), ActiveTags.Num(), *ActiveTags.ToStringSimple());
}`,
      },
    ],
  },
];
