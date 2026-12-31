// Wave 11 — Gameplay Abilities Attributes, Events & Effect Queries (10 classes)
export const WAVE11_GAMEPLAY_ABILITIES = [
  {
    "name": "FGameplayAttributeData",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "AttributeSet.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Storage for a Gameplay Ability System attribute, keeping a permanent base value separate from the current value after temporary effects.",
    "overview": "FGameplayAttributeData represents one numeric attribute inside a UAttributeSet, such as health, mana, or movement speed. BaseValue changes only through permanent changes, such as an instant damage effect. CurrentValue also includes temporary modifiers, such as a speed boost that lasts ten seconds. Epic strongly encourages using this struct instead of raw float attributes.",
    "whenToUse": "Declare FGameplayAttributeData fields on your UAttributeSet to create attributes. Use FGameplayAttribute to identify one of those fields when defining a gameplay effect modifier.",
    "properties": [
      {
        "name": "BaseValue",
        "type": "float",
        "desc": "Protected value that includes only permanent changes."
      },
      {
        "name": "CurrentValue",
        "type": "float",
        "desc": "Protected value that includes the base value and temporary effects."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FGameplayAttributeData",
        "signature": "FGameplayAttributeData(); FGameplayAttributeData(float DefaultValue)",
        "summary": "Creates an attribute whose base and current values are both zero, or both equal to the supplied default.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Initialize attributes before applying effects. For replicated attributes, also declare the property as replicated and register it in GetLifetimeReplicatedProps.",
        "snippetTitle": "Declare a health attribute",
        "snippet": "#include \"AttributeSet.h\"\n#include \"HeroAttributes.generated.h\"\n\nUCLASS()\nclass UHeroAttributes : public UAttributeSet\n{\n    GENERATED_BODY()\n\npublic:\n    UPROPERTY(BlueprintReadOnly, Category=\"Attributes\")\n    FGameplayAttributeData Health = FGameplayAttributeData(100.f);\n\n    ATTRIBUTE_ACCESSORS_BASIC(UHeroAttributes, Health)\n};"
      },
      {
        "name": "GetCurrentValue",
        "signature": "float GetCurrentValue() const",
        "summary": "Returns the current value, including temporary buffs and debuffs.",
        "params": [],
        "blueprint": "Current Value (Blueprint Read Only)",
        "snippetTitle": "Apply buffed speed to character movement",
        "snippet": "const float Speed = HeroAttributes->MoveSpeed.GetCurrentValue();\nGetCharacterMovement()->MaxWalkSpeed = Speed;"
      },
      {
        "name": "GetBaseValue",
        "signature": "float GetBaseValue() const",
        "summary": "Returns the base value, which includes only permanent changes.",
        "params": [],
        "blueprint": "Base Value (Blueprint Read Only)",
        "snippetTitle": "Show the temporary speed bonus",
        "snippet": "const float BaseSpeed = HeroAttributes->MoveSpeed.GetBaseValue();\nconst float Bonus = HeroAttributes->MoveSpeed.GetCurrentValue() - BaseSpeed;\nUE_LOG(LogTemp, Log, TEXT(\"Temporary speed bonus: %.1f\"), Bonus);"
      },
      {
        "name": "SetBaseValue",
        "signature": "virtual void SetBaseValue(float NewValue)",
        "summary": "Sets the permanent base value. Normally this is called by the ability system or during initialization.",
        "params": [
          [
            "NewValue (float)",
            "New permanent base value."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Setting BaseValue directly through this function does not also update CurrentValue. Apply gameplay effects to change attributes during play.",
        "snippetTitle": "Initialize health values",
        "snippet": "// During attribute initialization:\nHealth.SetBaseValue(150.f);\nHealth.SetCurrentValue(150.f);"
      },
      {
        "name": "SetCurrentValue",
        "signature": "virtual void SetCurrentValue(float NewValue)",
        "summary": "Sets the current value. Normally this is called by the ability system or during initialization.",
        "params": [
          [
            "NewValue (float)",
            "New current value."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Avoid writing current values from general gameplay code, because the ability system manages them as effects are added and removed.",
        "snippetTitle": "Initialize a mana attribute",
        "snippet": "// Initialize mana before the character enters play.\nMana.SetBaseValue(50.f);\nMana.SetCurrentValue(50.f);"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/FGameplayAttributeData?application_version=5.9",
    "related": [
      "UAttributeSet",
      "UAbilitySystemComponent",
      "FGameplayModifierInfo",
      "UGameplayEffect",
      "UAbilitySystemBlueprintLibrary"
    ]
  },
  {
    "name": "FGameplayModifierInfo",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayEffect.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "One attribute change defined by a gameplay effect, such as adding 25 health or multiplying speed by 1.5.",
    "overview": "FGameplayModifierInfo describes a single modifier in a UGameplayEffect's Modifiers array. It selects the attribute, the arithmetic operation, and the magnitude, and can restrict the modifier to cases where the source or target has certain gameplay tags. When several modifiers combine, Unreal calculates ((BaseValue + AddBase) * MultiplyAdditive / DivideAdditive * MultiplyCompound) + AddFinal.",
    "whenToUse": "Use FGameplayModifierInfo for straightforward attribute changes. Use UGameplayModMagnitudeCalculation when one modifier needs a custom magnitude, and UGameplayEffectExecutionCalculation when an instant effect must compute several changes together.",
    "properties": [
      {
        "name": "Attribute",
        "type": "FGameplayAttribute",
        "desc": "Attribute that this modifier changes."
      },
      {
        "name": "ModifierOp",
        "type": "TEnumAsByte<EGameplayModOp::Type>",
        "desc": "Arithmetic operation, such as additive, multiplicative, or override. Defaults to additive."
      },
      {
        "name": "ModifierMagnitude",
        "type": "FGameplayEffectModifierMagnitude",
        "desc": "Amount of the change: a fixed or scalable value, an attribute-based value, a custom calculation, or a value supplied by the caller."
      },
      {
        "name": "EvaluationChannelSettings",
        "type": "FGameplayModEvaluationChannelSettings",
        "desc": "Controls the evaluation channel in which the modifier is calculated."
      },
      {
        "name": "SourceTags",
        "type": "FGameplayTagRequirements",
        "desc": "Tag conditions the source must satisfy for this modifier to apply."
      },
      {
        "name": "TargetTags",
        "type": "FGameplayTagRequirements",
        "desc": "Tag conditions the target must satisfy for this modifier to apply."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "operator==",
        "signature": "bool operator==(const FGameplayModifierInfo& Other) const",
        "summary": "Compares two modifier definitions for equality. The != operator is also available.",
        "params": [
          [
            "Other (const FGameplayModifierInfo&)",
            "Modifier definition to compare with."
          ]
        ],
        "blueprint": "C++ only; modifiers are edited in the Gameplay Effect asset",
        "gotcha": "Epic marks the FGameplayEffectModifierMagnitude value constructors as intended for setting values in code for automation tests. For normal production effects, configure modifiers in the Gameplay Effect asset editor.",
        "snippetTitle": "Define a healing potion effect",
        "snippet": "#include \"GameplayEffect.h\"\n\nUHealingPotionEffect::UHealingPotionEffect(const FObjectInitializer& ObjectInitializer)\n    : Super(ObjectInitializer)\n{\n    FGameplayModifierInfo Healing;\n    Healing.Attribute = UHeroAttributes::GetHealthAttribute();\n    Healing.ModifierOp = EGameplayModOp::Additive;\n    Healing.ModifierMagnitude = FGameplayEffectModifierMagnitude(FScalableFloat(25.f));\n    Modifiers.Add(Healing);\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/FGameplayModifierInfo?application_version=5.9",
    "related": [
      "UGameplayEffect",
      "FGameplayAttributeData",
      "UAttributeSet",
      "UGameplayModMagnitudeCalculation",
      "UGameplayEffectExecutionCalculation"
    ]
  },
  {
    "name": "UGameplayEffectComponent",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayEffectComponent.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Reusable piece of behavior added to a gameplay effect, such as granting tags or deciding whether the effect can apply.",
    "overview": "UGameplayEffectComponent lets a UGameplayEffect gain features by composition. Each component is owned by its gameplay effect. Components can refuse an application, react when an effect is applied, and decide whether an added duration effect starts active or inhibited. All components must allow an application for the effect to apply.",
    "whenToUse": "Use built-in or custom gameplay effect components to extend a UGameplayEffect without writing a new effect class. Use attribute modifiers for simple numeric changes, and gameplay cues for visual or audio feedback.",
    "properties": [
      {
        "name": "EditorFriendlyName",
        "type": "FString",
        "desc": "Protected, editor-only friendly name used when displaying the component in the Gameplay Effect editor."
      }
    ],
    "lifecycle": [
      {
        "name": "CanGameplayEffectApply",
        "desc": "Checks whether the effect can be applied."
      },
      {
        "name": "OnActiveGameplayEffectAdded",
        "desc": "Called for added duration effects; determines whether the effect starts active."
      },
      {
        "name": "OnGameplayEffectExecuted",
        "desc": "Called for instant execution and periodic execution on the authority."
      },
      {
        "name": "OnGameplayEffectApplied",
        "desc": "Called on initial application and stacking."
      }
    ],
    "functions": [
      {
        "name": "CanGameplayEffectApply",
        "signature": "virtual bool CanGameplayEffectApply(const FActiveGameplayEffectsContainer& ActiveGEContainer, const FGameplayEffectSpec& GESpec) const",
        "summary": "Decides whether the owning effect may apply to the target ability system. Returning false from any one component prevents the application.",
        "params": [
          [
            "ActiveGEContainer",
            "Active effects container of the target."
          ],
          [
            "GESpec (const FGameplayEffectSpec&)",
            "Effect instance being applied."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Refusing an application is different from inhibiting an effect. A refused effect is never applied; an inhibited effect remains added but dormant.",
        "snippetTitle": "Start a custom application check",
        "snippet": "#include \"GameplayEffectComponent.h\"\n\nbool URequireBossTargetComponent::CanGameplayEffectApply(\n    const FActiveGameplayEffectsContainer& ActiveGEContainer,\n    const FGameplayEffectSpec& GESpec) const\n{\n    return Super::CanGameplayEffectApply(ActiveGEContainer, GESpec);\n}"
      },
      {
        "name": "OnGameplayEffectApplied",
        "signature": "virtual void OnGameplayEffectApplied(FActiveGameplayEffectsContainer& ActiveGEContainer, FGameplayEffectSpec& GESpec, FPredictionKey& PredictionKey) const",
        "summary": "Called when the effect is initially applied or stacked, for both duration and instant effects.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Epic recommends this callback over OnActiveGameplayEffectAdded and OnGameplayEffectExecuted for general reactions. It is not called for every period or through replication.",
        "snippetTitle": "Write applied effects to a battle log",
        "snippet": "void UBattleLogComponent::OnGameplayEffectApplied(\n    FActiveGameplayEffectsContainer& ActiveGEContainer,\n    FGameplayEffectSpec& GESpec,\n    FPredictionKey& PredictionKey) const\n{\n    Super::OnGameplayEffectApplied(ActiveGEContainer, GESpec, PredictionKey);\n    UE_LOG(LogTemp, Log, TEXT(\"Applied %s\"), *GetNameSafe(GetOwner()));\n}"
      },
      {
        "name": "OnActiveGameplayEffectAdded",
        "signature": "virtual bool OnActiveGameplayEffectAdded(FActiveGameplayEffectsContainer& ActiveGEContainer, FActiveGameplayEffect& ActiveGE) const",
        "summary": "Called when a duration effect is added to the active effects container, including when it is replicated to the owning client.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Returning false inhibits the effect without removing it. Components are shared by the owning effect asset, so do not store per-target state in unprotected component fields.",
        "snippetTitle": "Control whether an aura starts active",
        "snippet": "bool UAuraComponent::OnActiveGameplayEffectAdded(\n    FActiveGameplayEffectsContainer& ActiveGEContainer,\n    FActiveGameplayEffect& ActiveGE) const\n{\n    // Return false to add the aura in an inhibited state.\n    return Super::OnActiveGameplayEffectAdded(ActiveGEContainer, ActiveGE);\n}"
      },
      {
        "name": "OnGameplayEffectExecuted",
        "signature": "virtual void OnGameplayEffectExecuted(FActiveGameplayEffectsContainer& ActiveGEContainer, FGameplayEffectSpec& GESpec, FPredictionKey& PredictionKey) const",
        "summary": "Called when an instant effect executes and on each period of a periodic effect. Execution happens only on the authority.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Track poison ticks on the server",
        "snippet": "void UPoisonCounterComponent::OnGameplayEffectExecuted(\n    FActiveGameplayEffectsContainer& ActiveGEContainer,\n    FGameplayEffectSpec& GESpec,\n    FPredictionKey& PredictionKey) const\n{\n    Super::OnGameplayEffectExecuted(ActiveGEContainer, GESpec, PredictionKey);\n    UE_LOG(LogTemp, Verbose, TEXT(\"Poison tick\"));\n}"
      },
      {
        "name": "GetOwner",
        "signature": "UGameplayEffect* GetOwner() const",
        "summary": "Returns the gameplay effect that owns this component.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "AddComponent always creates a new component. Use FindOrAddComponent to reuse an existing component of the same type.",
        "snippetTitle": "Add and find an effect component",
        "snippet": "#include \"GameplayEffect.h\"\n#include \"GameplayEffectComponent.h\"\n\n// In a UGameplayEffect subclass constructor:\nUBattleLogEffect::UBattleLogEffect(const FObjectInitializer& ObjectInitializer)\n    : Super(ObjectInitializer)\n{\n    AddComponent<UBattleLogComponent>();\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/UGameplayEffectComponent?application_version=5.9",
    "related": [
      "UGameplayEffect",
      "UAbilitySystemComponent",
      "FGameplayEffectQuery",
      "FActiveGameplayEffectHandle"
    ]
  },
  {
    "name": "FGameplayEventData",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "Abilities/GameplayAbilityTypes.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Payload sent with a gameplay event to trigger or inform abilities, such as who hit whom and how hard.",
    "overview": "FGameplayEventData carries information about a gameplay event. A pickup can send an event to a character, a sword hit can identify the attacker and target, and an animation can pass along an object. UAbilitySystemBlueprintLibrary::SendGameplayEventToActor delivers the payload to the actor's ability system, where abilities and UAbilityTask_WaitGameplayEvent can receive it.",
    "whenToUse": "Use FGameplayEventData to trigger or notify abilities. Use UGameplayEffect to change attributes or grant lasting tags, and gameplay cues for cosmetic feedback.",
    "properties": [
      {
        "name": "EventTag",
        "type": "FGameplayTag",
        "desc": "Tag identifying the event."
      },
      {
        "name": "Instigator",
        "type": "TObjectPtr<const AActor>",
        "desc": "Actor that caused the event."
      },
      {
        "name": "Target",
        "type": "TObjectPtr<const AActor>",
        "desc": "Actor targeted by the event."
      },
      {
        "name": "OptionalObject",
        "type": "TObjectPtr<const UObject>",
        "desc": "Optional object specific to the ability."
      },
      {
        "name": "OptionalObject2",
        "type": "TObjectPtr<const UObject>",
        "desc": "Second optional object."
      },
      {
        "name": "ContextHandle",
        "type": "FGameplayEffectContextHandle",
        "desc": "Context information associated with the event."
      },
      {
        "name": "InstigatorTags",
        "type": "FGameplayTagContainer",
        "desc": "Tags belonging to the instigator."
      },
      {
        "name": "TargetTags",
        "type": "FGameplayTagContainer",
        "desc": "Tags belonging to the target."
      },
      {
        "name": "EventMagnitude",
        "type": "float",
        "desc": "Numeric magnitude of the event, such as damage or charge amount."
      },
      {
        "name": "TargetData",
        "type": "FGameplayAbilityTargetDataHandle",
        "desc": "Target information for the event."
      },
      {
        "name": "InstancedEventData",
        "type": "FInstancedStruct",
        "desc": "Custom networked instance data for abilities."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FGameplayEventData",
        "signature": "FGameplayEventData()",
        "summary": "Creates an empty payload with null actors and objects and an EventMagnitude of zero.",
        "params": [],
        "blueprint": "Make Gameplay Event Data / Send Gameplay Event to Actor",
        "gotcha": "The actor and object fields are const pointers. Retrieve a non-const actor separately if the receiving ability needs to modify it.",
        "snippetTitle": "Send a hit event to an enemy ability system",
        "snippet": "#include \"AbilitySystemBlueprintLibrary.h\"\n#include \"Abilities/GameplayAbilityTypes.h\"\n\nFGameplayEventData Payload;\nPayload.EventTag = HitEventTag;\nPayload.Instigator = this;\nPayload.Target = Enemy;\nPayload.EventMagnitude = 30.f;\n\nUAbilitySystemBlueprintLibrary::SendGameplayEventToActor(Enemy, HitEventTag, Payload);"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/FGameplayEventData?application_version=5.9",
    "related": [
      "UAbilitySystemBlueprintLibrary",
      "UAbilityTask_WaitGameplayEvent",
      "UGameplayAbility",
      "FGameplayEffectContextHandle",
      "FGameplayTag"
    ]
  },
  {
    "name": "FGameplayAbilityActorInfo",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "Abilities/GameplayAbilityTypes.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Cached information about the actors involved in running abilities: the owner, the avatar, controller, ability system, mesh, animation, and movement.",
    "overview": "FGameplayAbilityActorInfo connects an ability to the actors that use it. The owner is the actor that owns the abilities, which can be a PlayerState, while the avatar is the physical actor in the world, such as the character. Caching these references lets an ability find its animation or movement component without searching the actor every time it activates.",
    "whenToUse": "Read this struct inside UGameplayAbility to access the current avatar and its components. Use UAbilitySystemComponent to grant and activate abilities.",
    "properties": [
      {
        "name": "OwnerActor",
        "type": "TWeakObjectPtr<AActor>",
        "desc": "Actor that owns the abilities."
      },
      {
        "name": "AvatarActor",
        "type": "TWeakObjectPtr<AActor>",
        "desc": "Physical actor used for targeting and animation. May be null."
      },
      {
        "name": "PlayerController",
        "type": "TWeakObjectPtr<APlayerController>",
        "desc": "Player controller associated with the owner. May be null."
      },
      {
        "name": "AbilitySystemComponent",
        "type": "TWeakObjectPtr<UAbilitySystemComponent>",
        "desc": "Ability system component of the owner."
      },
      {
        "name": "SkeletalMeshComponent",
        "type": "TWeakObjectPtr<USkeletalMeshComponent>",
        "desc": "Skeletal mesh of the avatar. May be null."
      },
      {
        "name": "AnimInstance",
        "type": "TWeakObjectPtr<UAnimInstance>",
        "desc": "Animation instance of the avatar. May be null."
      },
      {
        "name": "MovementComponent",
        "type": "TWeakObjectPtr<UMovementComponent>",
        "desc": "Movement component of the avatar. May be null."
      },
      {
        "name": "AffectedAnimInstanceTag",
        "type": "FName",
        "desc": "Tag selecting the linked animation instance that plays montages. NAME_None selects the main animation instance."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetAnimInstance",
        "signature": "UAnimInstance* GetAnimInstance() const",
        "summary": "Returns the animation instance affected by the ability, taken from the skeletal mesh component.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "The avatar, and therefore its animation instance, can be null. Check the result before using it.",
        "snippetTitle": "Play an attack montage on the avatar",
        "snippet": "// Inside an instanced UGameplayAbility:\nconst FGameplayAbilityActorInfo* Info = GetCurrentActorInfo();\nif (Info)\n{\n    if (UAnimInstance* Anim = Info->GetAnimInstance())\n    {\n        Anim->Montage_Play(AttackMontage);\n    }\n}"
      },
      {
        "name": "IsLocallyControlled",
        "signature": "bool IsLocallyControlled() const",
        "summary": "Returns true when the actor is locally controlled.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Use IsLocallyControlledPlayer() when the check must specifically require a locally controlled player controller.",
        "snippetTitle": "Show a targeting reticle only for the local player",
        "snippet": "if (ActorInfo && ActorInfo->IsLocallyControlledPlayer())\n{\n    ShowTargetingReticle();\n}"
      },
      {
        "name": "IsLocallyControlledPlayer",
        "signature": "bool IsLocallyControlledPlayer() const",
        "summary": "Returns true if the actor has a player controller and that controller is local.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Decide whether to show an ability HUD",
        "snippet": "const bool bShowHUD = GetCurrentActorInfo() && GetCurrentActorInfo()->IsLocallyControlledPlayer();\nUE_LOG(LogTemp, Verbose, TEXT(\"Show ability HUD: %d\"), bShowHUD ? 1 : 0);"
      },
      {
        "name": "IsNetAuthority",
        "signature": "bool IsNetAuthority() const",
        "summary": "Returns true if the owning actor has network authority.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Spawn a projectile only on the server",
        "snippet": "if (ActorInfo && ActorInfo->IsNetAuthority())\n{\n    if (AActor* Avatar = ActorInfo->AvatarActor.Get())\n    {\n        SpawnFireball(Avatar->GetActorLocation());\n    }\n}"
      },
      {
        "name": "InitFromActor",
        "signature": "virtual void InitFromActor(AActor* OwnerActor, AActor* AvatarActor, UAbilitySystemComponent* InAbilitySystemComponent)",
        "summary": "Initializes the information from the owner, avatar, and ability system component.",
        "params": [
          [
            "OwnerActor (AActor*)",
            "Actor that owns the abilities."
          ],
          [
            "AvatarActor (AActor*)",
            "Physical representation of the owner."
          ],
          [
            "InAbilitySystemComponent (UAbilitySystemComponent*)",
            "Ability system belonging to the owner."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Normal characters initialize their ability system through UAbilitySystemComponent; the component maintains its own actor info.",
        "snippetTitle": "Build actor information for a custom system",
        "snippet": "FGameplayAbilityActorInfo Info;\nInfo.InitFromActor(PlayerStateActor, HeroCharacter, HeroAbilitySystem);"
      },
      {
        "name": "SetAvatarActor",
        "signature": "virtual void SetAvatarActor(AActor* AvatarActor)",
        "summary": "Changes the avatar while keeping the same owner and ability system component.",
        "params": [
          [
            "AvatarActor (AActor*)",
            "New avatar actor."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Change the avatar through the owning ability system when updating a live character, so the component and its abilities stay consistent.",
        "snippetTitle": "Attach ability information to a respawned character",
        "snippet": "// The player respawned into a new character body.\nActorInfoStruct.SetAvatarActor(NewHeroCharacter);"
      },
      {
        "name": "ClearActorInfo",
        "signature": "virtual void ClearActorInfo()",
        "summary": "Clears all stored actor information, including the owner and avatar.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Release actor information when a unit is removed",
        "snippet": "ActorInfoStruct.ClearActorInfo();",
        "gotcha": "UGameplayAbility actor information is normally managed by the owning ability system component."
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/FGameplayAbilityActorInfo?application_version=5.9",
    "related": [
      "UGameplayAbility",
      "UAbilitySystemComponent",
      "AActor",
      "UAnimInstance",
      "UMovementComponent"
    ]
  },
  {
    "name": "FGameplayEffectQuery",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayEffect.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Filter used to find or remove active gameplay effects by tags, attribute, source, or effect type.",
    "overview": "FGameplayEffectQuery describes which gameplay effects you are looking for. Pass it to UAbilitySystemComponent::GetActiveEffects to count matching buffs, or to RemoveActiveEffects to cleanse them. You can match tags granted by an effect, tags that identify the effect, the attribute it modifies, its source, or its effect class. An effect must satisfy every specified condition.",
    "whenToUse": "Use FGameplayEffectQuery to work with a group of effects. Use a stored FActiveGameplayEffectHandle when you already know the exact effect instance to remove.",
    "properties": [
      {
        "name": "OwningTagQuery",
        "type": "FGameplayTagQuery",
        "desc": "Matches tags granted by the gameplay effect."
      },
      {
        "name": "EffectTagQuery",
        "type": "FGameplayTagQuery",
        "desc": "Matches tags that the gameplay effect itself has."
      },
      {
        "name": "SourceTagQuery",
        "type": "FGameplayTagQuery",
        "desc": "Matches source tags stored on the effect spec."
      },
      {
        "name": "SourceAggregateTagQuery",
        "type": "FGameplayTagQuery",
        "desc": "Matches all tags of the effect source."
      },
      {
        "name": "ModifyingAttribute",
        "type": "FGameplayAttribute",
        "desc": "Matches effects that modify this attribute."
      },
      {
        "name": "EffectSource",
        "type": "TObjectPtr<const UObject>",
        "desc": "Matches effects that came from this source."
      },
      {
        "name": "EffectDefinition",
        "type": "TSubclassOf<UGameplayEffect>",
        "desc": "Matches effects of this gameplay effect definition."
      },
      {
        "name": "IgnoreHandles",
        "type": "TArray<FActiveGameplayEffectHandle>",
        "desc": "Effects to exclude even if they match the other criteria."
      },
      {
        "name": "CustomMatchDelegate",
        "type": "FActiveGameplayEffectQueryCustomMatch",
        "desc": "Native delegate for an additional custom matching condition."
      },
      {
        "name": "CustomMatchDelegate_BP",
        "type": "FActiveGameplayEffectQueryCustomMatch_Dynamic",
        "desc": "Blueprint-exposed delegate for custom matching."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "MakeQuery_MatchAnyOwningTags",
        "signature": "static FGameplayEffectQuery MakeQuery_MatchAnyOwningTags(const FGameplayTagContainer& InTags)",
        "summary": "Creates a query matching active effects that grant at least one of the given tags.",
        "params": [
          [
            "InTags (const FGameplayTagContainer&)",
            "Tags to look for among those granted by effects."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "RemoveActiveEffects removes every matching effect when StacksToRemove is left at its default of -1.",
        "snippetTitle": "Cleanse active debuffs",
        "snippet": "#include \"AbilitySystemComponent.h\"\n#include \"GameplayEffect.h\"\n\n// Cleanse every active effect that grants a debuff tag.\nconst FGameplayEffectQuery Query = FGameplayEffectQuery::MakeQuery_MatchAnyOwningTags(DebuffTags);\nconst int32 Removed = AbilitySystem->RemoveActiveEffects(Query);"
      },
      {
        "name": "MakeQuery_MatchAllOwningTags",
        "signature": "static FGameplayEffectQuery MakeQuery_MatchAllOwningTags(const FGameplayTagContainer& InTags)",
        "summary": "Creates a query matching active effects that grant all of the given tags.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Count effects that both burn and stun",
        "snippet": "FGameplayTagContainer FireStunTags;\nFireStunTags.AddTag(BurningTag);\nFireStunTags.AddTag(StunnedTag);\n\nconst FGameplayEffectQuery Query =\n    FGameplayEffectQuery::MakeQuery_MatchAllOwningTags(FireStunTags);\nconst int32 Count = AbilitySystem->GetActiveEffects(Query).Num();"
      },
      {
        "name": "MakeQuery_MatchAllEffectTags",
        "signature": "static FGameplayEffectQuery MakeQuery_MatchAllEffectTags(const FGameplayTagContainer& InTags)",
        "summary": "Creates a query matching effects whose own identifying tags contain all of the given tags.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Effect tags identify the effect itself; owning tags are the tags the effect grants to its target.",
        "snippetTitle": "Remove potion effects while keeping one shield",
        "snippet": "FGameplayEffectQuery Query = FGameplayEffectQuery::MakeQuery_MatchAllEffectTags(PotionEffectTags);\nQuery.IgnoreHandles.Add(ProtectedShieldHandle);\nAbilitySystem->RemoveActiveEffects(Query);"
      },
      {
        "name": "Matches",
        "signature": "bool Matches(const FActiveGameplayEffect& Effect) const",
        "summary": "Returns true if an active effect matches every specified condition, including any custom matching delegate.",
        "params": [
          [
            "Effect (const FActiveGameplayEffect&)",
            "Active effect to test."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The overload that takes an FGameplayEffectSpec does not evaluate the active-effect custom match delegate.",
        "snippetTitle": "Test one active effect",
        "snippet": "const bool bIsPoison = PoisonQuery.Matches(ActiveEffect);"
      },
      {
        "name": "IsEmpty",
        "signature": "bool IsEmpty() const",
        "summary": "Returns true if the query is the default, empty query with no criteria set.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Check that a player-configured filter is not empty before using it to remove effects.",
        "snippetTitle": "Find effects that modify movement speed",
        "snippet": "FGameplayEffectQuery SpeedQuery;\nSpeedQuery.ModifyingAttribute = UHeroAttributes::GetMoveSpeedAttribute();\n\nif (!SpeedQuery.IsEmpty())\n{\n    const TArray<FActiveGameplayEffectHandle> Effects = AbilitySystem->GetActiveEffects(SpeedQuery);\n    UE_LOG(LogTemp, Log, TEXT(\"%d effects modify speed\"), Effects.Num());\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/FGameplayEffectQuery?application_version=5.9",
    "related": [
      "UAbilitySystemComponent",
      "UGameplayEffect",
      "FActiveGameplayEffectHandle",
      "FGameplayTag"
    ]
  },
  {
    "name": "FActiveGameplayEffectHandle",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "ActiveGameplayEffectHandle.h",
    "kind": "Reflected struct",
    "inherits": [
      "FOwnerUniqueHandleBase"
    ],
    "children": [],
    "oneLiner": "Lightweight handle identifying a gameplay effect applied to an ability system, used to inspect or remove that effect later.",
    "overview": "Applying a gameplay effect through UAbilitySystemComponent returns an FActiveGameplayEffectHandle. Store the handle when a shield, buff, or aura must end in response to gameplay, such as removing a shield when the player leaves a safe zone. Instant effects return a special handle because they finish immediately and never become active effects.",
    "whenToUse": "Store this handle for one specific applied effect. Use FGameplayEffectQuery when you need to find or remove several effects that share tags or other properties.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "IsValid",
        "signature": "bool IsValid() const",
        "summary": "Returns whether the handle value identifies an active-effect handle. The inherited function is false for a default handle and for the special instant-effect handle.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "To find out whether an applied effect has since been removed, call GetOwningAbilitySystemComponent(), which then returns nullptr.",
        "snippetTitle": "Apply and track a shield",
        "snippet": "#include \"AbilitySystemComponent.h\"\n\nFActiveGameplayEffectHandle ShieldHandle =\n    AbilitySystem->ApplyGameplayEffectToSelf(ShieldEffect, 1.f, AbilitySystem->MakeEffectContext());\n\nif (ShieldHandle.IsValid())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Shield active\"));\n}"
      },
      {
        "name": "WasSuccessfullyApplied",
        "signature": "bool WasSuccessfullyApplied() const",
        "summary": "Returns true if the handle represents a successfully applied effect, including an instant effect that has already executed.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "An instant effect returns a handle for which WasSuccessfullyApplied() is true and IsValid() is false.",
        "snippetTitle": "Confirm that instant damage was applied",
        "snippet": "const FActiveGameplayEffectHandle HitHandle =\n    TargetAbilities->ApplyGameplayEffectToSelf(DamageEffect, 1.f, TargetAbilities->MakeEffectContext());\n\nif (HitHandle.WasSuccessfullyApplied())\n{\n    PlayHitSound();\n}"
      },
      {
        "name": "GetOwningAbilitySystemComponent",
        "signature": "UAbilitySystemComponent* GetOwningAbilitySystemComponent() const",
        "summary": "Returns the ability system component that currently owns the active effect, or nullptr if the effect has been removed.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Do not use this value on the special handle returned for an instant effect.",
        "snippetTitle": "Remove a safe-zone shield",
        "snippet": "void LeaveSafeZone(FActiveGameplayEffectHandle& ShieldHandle)\n{\n    if (UAbilitySystemComponent* OwnerAbilities = ShieldHandle.GetOwningAbilitySystemComponent())\n    {\n        OwnerAbilities->RemoveActiveGameplayEffect(ShieldHandle);\n    }\n    ShieldHandle.Invalidate();\n}"
      },
      {
        "name": "Invalidate",
        "signature": "void Invalidate()",
        "summary": "Resets this stored handle to an invalid handle.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Invalidating a stored handle only resets that handle; remove the active effect first if it should stop.",
        "snippetTitle": "Clear a stored buff handle",
        "snippet": "// Clear the local reference after the buff expires.\nBuffHandle.Invalidate();"
      },
      {
        "name": "GetInstantExecutedHandle",
        "signature": "static FActiveGameplayEffectHandle GetInstantExecutedHandle()",
        "summary": "Returns the special handle used to indicate that an instant gameplay effect executed.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Normal gameplay code receives handles from the ability system and does not need to create them.",
        "snippetTitle": "Represent a completed instant effect",
        "snippet": "// A custom effect implementation reports an instant execution.\nconst FActiveGameplayEffectHandle Result = FActiveGameplayEffectHandle::GetInstantExecutedHandle();\ncheck(Result.WasSuccessfullyApplied());"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/FActiveGameplayEffectHandle?application_version=5.9",
    "related": [
      "UAbilitySystemComponent",
      "UGameplayEffect",
      "FGameplayEffectQuery",
      "UAbilitySystemBlueprintLibrary",
      "FGameplayEffectContextHandle"
    ]
  },
  {
    "name": "UGameplayModMagnitudeCalculation",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayModMagnitudeCalculation.h",
    "kind": "UObject calculation class",
    "inherits": [
      "UObject",
      "UGameplayEffectCalculation"
    ],
    "children": [],
    "oneLiner": "Custom calculation that computes the magnitude of a single gameplay effect modifier from the effect, its tags, and captured attributes.",
    "overview": "UGameplayModMagnitudeCalculation supplies a custom number for one modifier. For example, a rage buff can grow as the character loses health, or a weapon upgrade can scale with the player's level. Set the modifier's magnitude to use a calculation class, and the ability system calls CalculateBaseMagnitude. The modifier can still apply a coefficient and pre- or post-multiplication additions to the returned value.",
    "whenToUse": "Use this class when one modifier needs a custom magnitude. Use UGameplayEffectExecutionCalculation for a formula that outputs changes to several attributes, such as damage after armor.",
    "properties": [
      {
        "name": "RelevantAttributesToCapture",
        "type": "TArray<FGameplayEffectAttributeCaptureDefinition>",
        "desc": "Protected array inherited from UGameplayEffectCalculation. Lists the attributes this calculation needs from the source or target."
      },
      {
        "name": "bAllowNonNetAuthorityDependencyRegistration",
        "type": "bool",
        "desc": "Advanced option allowing clients to recalculate the magnitude when external dependencies change. Leave it disabled unless the game needs it with network dormancy; it is incompatible with attribute capture."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "CalculateBaseMagnitude",
        "signature": "UFUNCTION(BlueprintNativeEvent) float CalculateBaseMagnitude(const FGameplayEffectSpec& Spec) const",
        "summary": "Computes the base magnitude for the modifier.",
        "params": [
          [
            "Spec (const FGameplayEffectSpec&)",
            "Gameplay effect instance used for the calculation."
          ]
        ],
        "blueprint": "Calculate Base Magnitude",
        "gotcha": "Native subclasses override CalculateBaseMagnitude_Implementation. The result is a base magnitude; the owning modifier may scale or offset it.",
        "snippetTitle": "Scale a shield with ability level",
        "snippet": "#include \"GameplayModMagnitudeCalculation.h\"\n#include \"GameplayEffect.h\"\n\nfloat ULevelScaledShieldCalculation::CalculateBaseMagnitude_Implementation(const FGameplayEffectSpec& Spec) const\n{\n    return 20.f + 5.f * Spec.GetLevel();\n}"
      },
      {
        "name": "GetCapturedAttributeMagnitude",
        "signature": "bool GetCapturedAttributeMagnitude(const FGameplayEffectAttributeCaptureDefinition& Def, const FGameplayEffectSpec& Spec, const FAggregatorEvaluateParameters& EvaluationParameters, float& Magnitude) const",
        "summary": "Protected helper that reads an attribute captured by this calculation.",
        "params": [
          [
            "Def",
            "Attribute capture definition."
          ],
          [
            "Spec",
            "Effect instance containing captured attributes."
          ],
          [
            "EvaluationParameters",
            "Tags and other conditions used to evaluate the attribute."
          ],
          [
            "Magnitude (float&)",
            "Receives the captured magnitude."
          ]
        ],
        "blueprint": "Get Captured Attribute Magnitude (K2_GetCapturedAttributeMagnitude)",
        "gotcha": "Add every attribute you read to Relevant Attributes to Capture.",
        "snippetTitle": "Calculate regeneration from maximum health",
        "snippet": "#include \"GameplayEffectAttributeCaptureDefinition.h\"\n\n// In the calculation constructor:\nRelevantAttributesToCapture.Add(\n    FGameplayEffectAttributeCaptureDefinition(\n        UHeroAttributes::GetMaxHealthAttribute(),\n        EGameplayEffectAttributeCaptureSource::Target, false));\n\n// In CalculateBaseMagnitude_Implementation:\nconst FGameplayEffectAttributeCaptureDefinition MaxHealthDef(\n    UHeroAttributes::GetMaxHealthAttribute(),\n    EGameplayEffectAttributeCaptureSource::Target, false);\nfloat MaxHealth = 0.f;\nif (GetCapturedAttributeMagnitude(MaxHealthDef, Spec, FAggregatorEvaluateParameters(), MaxHealth))\n{\n    return MaxHealth * 0.1f;\n}\nreturn 0.f;"
      },
      {
        "name": "GetSetByCallerMagnitudeByTag",
        "signature": "float GetSetByCallerMagnitudeByTag(const FGameplayEffectSpec& Spec, const FGameplayTag& Tag) const",
        "summary": "Returns a magnitude that the caller stored on the effect under a gameplay tag.",
        "params": [],
        "blueprint": "Get Set by Caller Magnitude by Tag",
        "snippetTitle": "Read weapon power supplied by the caller",
        "snippet": "const float WeaponPower = GetSetByCallerMagnitudeByTag(Spec, WeaponPowerTag);\nreturn WeaponPower * 2.f;"
      },
      {
        "name": "GetSetByCallerMagnitudeByName",
        "signature": "float GetSetByCallerMagnitudeByName(const FGameplayEffectSpec& Spec, const FName& MagnitudeName) const",
        "summary": "Returns a magnitude that the caller stored on the effect under a name.",
        "params": [],
        "blueprint": "Get Set by Caller Magnitude by Name",
        "snippetTitle": "Scale a bonus by combo count",
        "snippet": "const float StackBonus = GetSetByCallerMagnitudeByName(Spec, TEXT(\"ComboCount\"));\nreturn 1.f + 0.1f * StackBonus;"
      },
      {
        "name": "GetTargetAggregatedTags",
        "signature": "FGameplayTagContainer GetTargetAggregatedTags(const FGameplayEffectSpec& Spec) const",
        "summary": "Returns a copy of the combined tags captured for the target.",
        "params": [],
        "blueprint": "Get Target Aggregated Tags",
        "snippetTitle": "Increase damage against frozen targets",
        "snippet": "float Amount = 10.f;\nif (GetTargetAggregatedTags(Spec).HasTag(FrozenTag))\n{\n    Amount *= 1.5f;\n}\nreturn Amount;"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/UGameplayModMagnitudeCalculation?application_version=5.9",
    "related": [
      "UGameplayEffect",
      "UGameplayEffectExecutionCalculation",
      "FGameplayModifierInfo",
      "FGameplayAttributeData"
    ]
  },
  {
    "name": "UGameplayEffectExecutionCalculation",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayEffectExecutionCalculation.h",
    "kind": "UObject calculation class",
    "inherits": [
      "UObject",
      "UGameplayEffectCalculation"
    ],
    "children": [],
    "oneLiner": "Custom execution that runs when a gameplay effect executes and can output changes to several attributes, typically for a damage formula.",
    "overview": "UGameplayEffectExecutionCalculation is the place for a complete instant-effect formula. A damage execution can read the attacker's attack power and the defender's armor, calculate the result, and write a health change. Add the execution class to the Executions array of a UGameplayEffect. The ability system then calls Execute_Implementation whenever that effect executes.",
    "whenToUse": "Use an execution calculation for instant damage or other formulas that produce multiple attribute changes. Use UGameplayModMagnitudeCalculation to customize only the magnitude of one modifier.",
    "properties": [
      {
        "name": "bRequiresPassedInTags",
        "type": "bool",
        "desc": "Protected setting indicating whether this execution uses tags passed into it."
      },
      {
        "name": "RelevantAttributesToCapture",
        "type": "TArray<FGameplayEffectAttributeCaptureDefinition>",
        "desc": "Protected array inherited from UGameplayEffectCalculation, listing attributes the execution needs."
      },
      {
        "name": "InvalidScopedModifierAttributes",
        "type": "TArray<FGameplayEffectAttributeCaptureDefinition>",
        "desc": "Protected editor-only list of attributes that can be captured for internal calculations but cannot be changed by scoped modifiers."
      },
      {
        "name": "ValidTransientAggregatorIdentifiers",
        "type": "FGameplayTagContainer",
        "desc": "Protected editor-only tags identifying temporary values available to scoped modifiers."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Execute",
        "signature": "UFUNCTION(BlueprintNativeEvent) void Execute(const FGameplayEffectCustomExecutionParameters& ExecutionParams, FGameplayEffectCustomExecutionOutput& OutExecutionOutput) const",
        "summary": "Runs the custom execution. Native subclasses override Execute_Implementation and add resulting modifiers to OutExecutionOutput.",
        "params": [
          [
            "ExecutionParams (const FGameplayEffectCustomExecutionParameters&)",
            "Effect spec, source and target ability systems, and captured attributes."
          ],
          [
            "OutExecutionOutput (FGameplayEffectCustomExecutionOutput&)",
            "Output modifiers produced by the execution."
          ]
        ],
        "blueprint": "Execute",
        "gotcha": "Override Execute_Implementation, not Execute. Do not store references to ExecutionParams after the callback returns.",
        "snippetTitle": "Apply caller-supplied damage to health",
        "snippet": "#include \"GameplayEffectExecutionCalculation.h\"\n#include \"GameplayEffect.h\"\n#include \"GameplayEffectTypes.h\"\n\nvoid UBasicDamageExecution::Execute_Implementation(\n    const FGameplayEffectCustomExecutionParameters& ExecutionParams,\n    FGameplayEffectCustomExecutionOutput& OutExecutionOutput) const\n{\n    const FGameplayEffectSpec& Spec = ExecutionParams.GetOwningSpec();\n    const float Damage = Spec.GetSetByCallerMagnitude(TEXT(\"Damage\"), false, 0.f);\n\n    if (Damage > 0.f)\n    {\n        OutExecutionOutput.AddOutputModifier(FGameplayModifierEvaluatedData(\n            UHeroAttributes::GetHealthAttribute(),\n            EGameplayModOp::Additive,\n            -Damage));\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/UGameplayEffectExecutionCalculation?application_version=5.9",
    "related": [
      "UGameplayEffect",
      "UGameplayModMagnitudeCalculation",
      "FGameplayModifierInfo",
      "UAttributeSet",
      "UAbilitySystemComponent"
    ]
  },
  {
    "name": "UAbilitySystemBlueprintLibrary",
    "category": "Gameplay Abilities Attributes, Events & Effect Queries",
    "categoryId": "wave11-gameplay-abilities",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "AbilitySystemBlueprintLibrary.h",
    "kind": "Blueprint function library",
    "inherits": [
      "UObject",
      "UBlueprintFunctionLibrary"
    ],
    "children": [],
    "oneLiner": "Static helpers for finding ability systems, reading attributes, sending gameplay events, and creating effect and targeting data.",
    "overview": "UAbilitySystemBlueprintLibrary lets general gameplay code interact with the Gameplay Ability System without holding a direct reference to every component. A weapon pickup can send an event to whichever character overlaps it, an enemy health bar can read a target's attributes, and a trap can build an effect spec. Most functions are also available as Blueprint nodes.",
    "whenToUse": "Use this library when starting from a generic actor or when sharing logic between C++ and Blueprints. When you already have the UAbilitySystemComponent and need its full native API, call the component directly.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetAbilitySystemComponent",
        "signature": "static UAbilitySystemComponent* GetAbilitySystemComponent(AActor* Actor)",
        "summary": "Returns the ability system component associated with an actor, or nullptr if there is none.",
        "params": [
          [
            "Actor (AActor*)",
            "Actor to inspect."
          ]
        ],
        "blueprint": "Get Ability System Component",
        "snippetTitle": "Apply a burning trap to an overlapping actor",
        "snippet": "#include \"AbilitySystemBlueprintLibrary.h\"\n#include \"AbilitySystemComponent.h\"\n\nif (UAbilitySystemComponent* Abilities = UAbilitySystemBlueprintLibrary::GetAbilitySystemComponent(OtherActor))\n{\n    Abilities->ApplyGameplayEffectToSelf(BurningEffect, 1.f, Abilities->MakeEffectContext());\n}"
      },
      {
        "name": "SendGameplayEventToActor",
        "signature": "static void SendGameplayEventToActor(AActor* Actor, FGameplayTag EventTag, FGameplayEventData Payload)",
        "summary": "Sends a gameplay event and its payload to an actor.",
        "params": [
          [
            "Actor (AActor*)",
            "Actor receiving the event."
          ],
          [
            "EventTag (FGameplayTag)",
            "Gameplay event tag."
          ],
          [
            "Payload (FGameplayEventData)",
            "Data carried by the event."
          ]
        ],
        "blueprint": "Send Gameplay Event to Actor",
        "snippetTitle": "Notify a character about a collected item",
        "snippet": "FGameplayEventData Payload;\nPayload.Instigator = this;\nPayload.OptionalObject = CollectedItem;\nUAbilitySystemBlueprintLibrary::SendGameplayEventToActor(PlayerCharacter, PickupEventTag, Payload);"
      },
      {
        "name": "GetFloatAttribute",
        "signature": "static float GetFloatAttribute(const AActor* Actor, FGameplayAttribute Attribute, bool& bSuccessfullyFoundAttribute)",
        "summary": "Reads the current value of an actor's attribute.",
        "params": [
          [
            "Actor (const AActor*)",
            "Actor whose attribute is read."
          ],
          [
            "Attribute (FGameplayAttribute)",
            "Attribute to read."
          ],
          [
            "bSuccessfullyFoundAttribute (bool&)",
            "Set to whether the attribute was found."
          ]
        ],
        "blueprint": "Get Float Attribute",
        "gotcha": "Check bSuccessfullyFoundAttribute before displaying the value.",
        "snippetTitle": "Update an enemy health bar",
        "snippet": "bool bFound = false;\nconst float Health = UAbilitySystemBlueprintLibrary::GetFloatAttribute(\n    Enemy, UHeroAttributes::GetHealthAttribute(), bFound);\nif (bFound)\n{\n    SetEnemyHealthBar(Health);\n}"
      },
      {
        "name": "GetFloatAttributeBase",
        "signature": "static float GetFloatAttributeBase(const AActor* Actor, FGameplayAttribute Attribute, bool& bSuccessfullyFoundAttribute)",
        "summary": "Reads the base value of an actor's attribute.",
        "params": [],
        "blueprint": "Get Float Attribute Base",
        "snippetTitle": "Read permanent armor for a character screen",
        "snippet": "bool bFound = false;\nconst float BaseArmor = UAbilitySystemBlueprintLibrary::GetFloatAttributeBase(\n    Hero, UHeroAttributes::GetArmorAttribute(), bFound);"
      },
      {
        "name": "MakeSpecHandleByClass",
        "signature": "static FGameplayEffectSpecHandle MakeSpecHandleByClass(TSubclassOf<UGameplayEffect> GameplayEffect, AActor* Instigator, AActor* EffectCauser, float Level = 1.0f)",
        "summary": "Creates a gameplay effect spec from an effect class, recording the instigator and the actor causing the effect.",
        "params": [
          [
            "GameplayEffect",
            "Effect class to instantiate as a spec."
          ],
          [
            "Instigator (AActor*)",
            "Actor responsible for the effect."
          ],
          [
            "EffectCauser (AActor*)",
            "Physical actor causing the effect."
          ],
          [
            "Level (float)",
            "Effect level; defaults to 1."
          ]
        ],
        "blueprint": "Make Spec Handle by Class",
        "snippetTitle": "Prepare a grenade explosion effect",
        "snippet": "FGameplayEffectSpecHandle Spec = UAbilitySystemBlueprintLibrary::MakeSpecHandleByClass(\n    ExplosionEffect, GrenadeThrower, Grenade, 2.f);\nSpec = UAbilitySystemBlueprintLibrary::AssignSetByCallerMagnitude(Spec, TEXT(\"Damage\"), 80.f);"
      },
      {
        "name": "AssignSetByCallerMagnitude",
        "signature": "static FGameplayEffectSpecHandle AssignSetByCallerMagnitude(FGameplayEffectSpecHandle SpecHandle, FName DataName, float Magnitude)",
        "summary": "Stores a named magnitude on an effect spec and returns the spec handle.",
        "params": [],
        "blueprint": "Assign Set by Caller Magnitude",
        "gotcha": "Use AssignTagSetByCallerMagnitude when the effect reads its value by gameplay tag.",
        "snippetTitle": "Set healing amount on a potion effect",
        "snippet": "Spec = UAbilitySystemBlueprintLibrary::AssignSetByCallerMagnitude(\n    Spec, TEXT(\"Healing\"), PotionStrength);"
      },
      {
        "name": "AbilityTargetDataFromHitResult",
        "signature": "static FGameplayAbilityTargetDataHandle AbilityTargetDataFromHitResult(const FHitResult& HitResult)",
        "summary": "Wraps a hit result as ability target data.",
        "params": [],
        "blueprint": "Ability Target Data from Hit Result",
        "snippetTitle": "Attach a weapon trace hit to an ability event",
        "snippet": "FGameplayEventData Payload;\nPayload.Instigator = this;\nPayload.TargetData = UAbilitySystemBlueprintLibrary::AbilityTargetDataFromHitResult(Hit);\nUAbilitySystemBlueprintLibrary::SendGameplayEventToActor(this, ShootEventTag, Payload);"
      },
      {
        "name": "GetActiveGameplayEffectRemainingDuration",
        "signature": "static float GetActiveGameplayEffectRemainingDuration(UObject* WorldContextObject, FActiveGameplayEffectHandle ActiveHandle)",
        "summary": "Returns the remaining duration of an active gameplay effect.",
        "params": [],
        "blueprint": "Get Active Gameplay Effect Remaining Duration",
        "snippetTitle": "Display the remaining time of a shield",
        "snippet": "const float Remaining =\n    UAbilitySystemBlueprintLibrary::GetActiveGameplayEffectRemainingDuration(this, ShieldHandle);\nSetShieldTimer(Remaining);"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Ability System (GAS)",
        "slug": "gameplay/ability-system"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/UAbilitySystemBlueprintLibrary?application_version=5.9",
    "related": [
      "UAbilitySystemComponent",
      "FGameplayEventData",
      "FGameplayAttributeData",
      "UGameplayEffect",
      "FActiveGameplayEffectHandle",
      "FGameplayEffectContextHandle"
    ]
  }
];
