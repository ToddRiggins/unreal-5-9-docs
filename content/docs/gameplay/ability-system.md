---
title: "Gameplay Ability System (GAS)"
description: "Build abilities, attributes, effects, and tags with Unreal Engine 5.9's Gameplay Ability System: plugin setup, ASC initialization, attribute sets, prediction, and pitfalls."
section: gameplay
order: 3
level: Advanced
tags: [gas, gameplay-abilities, attributes, gameplay-effects, multiplayer, cpp]
updated: "2026-12-17"
official:
  - title: "Gameplay Ability System for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-ability-system-for-unreal-engine?application_version=5.9"
---

The **Gameplay Ability System (GAS)** is a framework for building abilities, stats, status effects, and resource costs that works the same in single-player and in server-authoritative multiplayer. Instead of scattering damage numbers and cooldown timers across actors, GAS centralizes them in data-driven assets: abilities describe what can happen, attributes describe numeric state, and Gameplay Effects describe how values change over time.

GAS has a reputation for a steep setup cost, but that cost is front-loaded: once the Ability System Component (ASC) is initialized correctly on server and client, adding an ability or status effect is mostly asset work plus a few lines of code. This page covers the architecture, a minimal real setup (health, damage, one ability with cost and cooldown), and the prediction rules that decide whether it behaves correctly online.

## Architecture at a glance

| Piece | Type | Responsibility |
| --- | --- | --- |
| **Ability System Component** (`UAbilitySystemComponent`) | Actor component | Hub that owns abilities, active effects, attribute sets, tags, and prediction. Implements `IAbilitySystemInterface`. |
| **Attribute Set** (`UAttributeSet`) | `UObject` subobject | Declares `FGameplayAttributeData` fields such as Health, MaxHealth, Mana. Clamps and reacts to changes. |
| **Gameplay Ability** (`UGameplayAbility`) | `UObject` / Blueprint class | One activatable action: dash, fireball, heal. Runs on granting actors, calls `CommitAbility`, ends with `EndAbility`. |
| **Gameplay Effect** (`UGameplayEffect`) | Data asset / Blueprint class | Declarative change to attributes: instant damage, timed buffs, infinite auras, periodic ticks, stacking. |
| **Gameplay Tags** (`FGameplayTag`) | Hierarchical tags | Identity and conditions: `Ability.Dash`, `State.Stunned`, `Cooldown.Fireball`, `Damage.Fire`. |
| **Gameplay Cues** | `UGameplayCueNotify_Burst` / `_Actor` | Cosmetic response (VFX, SFX, camera shake) to cue tags, fired on clients from replicated effects. |
| **Ability Tasks** (`UAbilityTask`) | Async helper objects | Latent work inside an ability: play montage, wait for event, apply root motion. |

```text
Actor (Character or PlayerState)
├── UAbilitySystemComponent
│   ├── FGameplayAbilitySpec[]      granted abilities (class, level, input ID)
│   ├── FActiveGameplayEffect[]     active timed/infinite effects
│   ├── Granted / owned tags
│   └── AttributeSets → UMyHealthSet (Health, MaxHealth, ...)
└── IAbilitySystemInterface::GetAbilitySystemComponent() returns the ASC
```

## Setup

### 1. Enable the plugin and add module dependencies

Enable the **Gameplay Abilities** plugin (Edit > Plugins > Gameplay > Gameplay Abilities) and restart the editor. Gameplay Tags is an engine runtime module already available to every project; its editor integration (`GameplayTagsEditor`) ships with the Gameplay Abilities plugin. In 5.9, tags are configured in **Project Settings > Gameplay Tags** and saved to `Config/DefaultGameplayTags.ini`.

:::tabs
:::tab C++
```csharp
// MyGame.Build.cs
PublicDependencyModuleNames.AddRange(new string[]
{
    "Core", "CoreUObject", "Engine", "InputCore",
    "GameplayAbilities", "GameplayTags", "GameplayTasks"
});
```
:::
:::tab Blueprint
No build file is needed. After restarting, **Gameplay Effect**, **Gameplay Ability Blueprint**, and **Attribute Set** appear in the Content Browser's Add menu (right-click > Blueprint Class, then search their parent classes), and Gameplay Tags appear in the details panel for ability/effect fields and in Project Settings.
:::
:::

### 2. Choose who owns the ASC

Two patterns are common:

- **ASC on the Character (simplest).** Good for single-player, prototypes, and AI actors. The Character owns the ASC and attribute sets as default subobjects.
- **ASC on the PlayerState (recommended for multiplayer).** The PlayerState survives pawn respawns and already replicates to all clients. The Character implements `IAbilitySystemInterface` and forwards to the PlayerState's ASC. Attribute sets must be subobjects of the **owner actor** (PlayerState), not the character.

The example puts the ASC on the Character for brevity; the same calls apply with `OwnerActor = PlayerState` and `AvatarActor = Character`.

### 3. Implement `IAbilitySystemInterface` and create components

```cpp
// MyCharacter.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "AbilitySystemInterface.h"
#include "MyCharacter.generated.h"

class UAbilitySystemComponent;
class UMyAttributeSet;

UCLASS()
class MYGAME_API AMyCharacter : public ACharacter, public IAbilitySystemInterface
{
    GENERATED_BODY()

public:
    AMyCharacter();

    virtual UAbilitySystemComponent* GetAbilitySystemComponent() const override;
    virtual void PossessedBy(AController* NewController) override;
    virtual void OnRep_PlayerState() override;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "GAS")
    TObjectPtr<UAbilitySystemComponent> AbilitySystemComponent;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "GAS")
    TObjectPtr<UMyAttributeSet> AttributeSet;
};
```

```cpp
// MyCharacter.cpp
#include "MyCharacter.h"
#include "AbilitySystemComponent.h"
#include "MyAttributeSet.h"
#include "MyAbility.h"

AMyCharacter::AMyCharacter()
{
    AbilitySystemComponent = CreateDefaultSubobject<UAbilitySystemComponent>(TEXT("AbilitySystemComponent"));
    AbilitySystemComponent->SetIsReplicated(true);
    AbilitySystemComponent->SetReplicationMode(EGameplayEffectReplicationMode::Mixed);

    AttributeSet = CreateDefaultSubobject<UMyAttributeSet>(TEXT("AttributeSet"));
}

UAbilitySystemComponent* AMyCharacter::GetAbilitySystemComponent() const
{
    return AbilitySystemComponent;
}

void AMyCharacter::PossessedBy(AController* NewController)
{
    Super::PossessedBy(NewController);
    // Server side: Owner is the character (which controls the ASC), avatar is the character.
    AbilitySystemComponent->InitAbilityActorInfo(this, this);
    // Grant default abilities only on the authority.
    if (HasAuthority())
    {
        AbilitySystemComponent->GiveAbility(FGameplayAbilitySpec(AMyAbility::StaticClass(), 1));
    }
}

void AMyCharacter::OnRep_PlayerState()
{
    Super::OnRep_PlayerState();
    // Client side: actor info becomes valid when the PlayerState arrives.
    AbilitySystemComponent->InitAbilityActorInfo(this, this);
}
```

`InitAbilityActorInfo(OwnerActor, AvatarActor)` **must run on both server and client**. Initializing only in `PossessedBy` (server only) leaves clients with `AbilityActorInfo` unset, so abilities never activate locally. `SetReplicationMode` controls effect replication: `Full` sends everything to everyone, `Mixed` (typical for player characters) sends effects only to the owner while attributes replicate to all, and `Minimal` is for non-player actors where only cues need to reach clients.

### 4. Define attributes

```cpp
// MyAttributeSet.h
#pragma once

#include "CoreMinimal.h"
#include "AttributeSet.h"
#include "AbilitySystemComponent.h"
#include "MyAttributeSet.generated.h"

UCLASS()
class MYGAME_API UMyAttributeSet : public UAttributeSet
{
    GENERATED_BODY()

public:
    UPROPERTY(BlueprintReadOnly, Category = "Attributes", ReplicatedUsing = OnRep_Health)
    FGameplayAttributeData Health;
    ATTRIBUTE_ACCESSORS_BASIC(UMyAttributeSet, Health)

    UPROPERTY(BlueprintReadOnly, Category = "Attributes", ReplicatedUsing = OnRep_MaxHealth)
    FGameplayAttributeData MaxHealth;
    ATTRIBUTE_ACCESSORS_BASIC(UMyAttributeSet, MaxHealth)

    virtual void PreAttributeChange(const FGameplayAttribute& Attribute, float& NewValue) override;
    virtual void PostGameplayEffectExecute(const FGameplayEffectModCallbackData& Data) override;

protected:
    UFUNCTION()
    void OnRep_Health(const FGameplayAttributeData& OldHealth);

    UFUNCTION()
    void OnRep_MaxHealth(const FGameplayAttributeData& OldMaxHealth);
};
```

`ATTRIBUTE_ACCESSORS_BASIC(ClassName, PropertyName)` (provided by `AttributeSet.h` in 5.9) generates `GetHealthAttribute()`, `GetHealth()`, `SetHealth()`, and `InitHealth()`. Implement `PreAttributeChange` to clamp current values (for example, `NewValue = FMath::Clamp(NewValue, 0.f, GetMaxHealth())` when the attribute is Health), and `PostGameplayEffectExecute` to react to executed effects (`Data.EvaluatedData.Attribute`) — that is where you usually check for death after damage, because instant effects execute there rather than in an active effect list.

In the `.cpp`, set defaults with the generated initializers in the constructor (`InitHealth(100.f); InitMaxHealth(100.f);`). `UAttributeSet` is a plain `UObject`, not an `AActor`: you do **not** write `GetLifetimeReplicatedProps`/`DOREPLIFETIME` for it. The owning Ability System Component replicates attribute set properties automatically, and each `ReplicatedUsing` function just forwards to the replication helper macro:

```cpp
void UMyAttributeSet::OnRep_Health(const FGameplayAttributeData& OldHealth)
{
    GAMEPLAYATTRIBUTE_REPNOTIFY(UMyAttributeSet, Health, OldHealth);
}

void UMyAttributeSet::OnRep_MaxHealth(const FGameplayAttributeData& OldMaxHealth)
{
    GAMEPLAYATTRIBUTE_REPNOTIFY(UMyAttributeSet, MaxHealth, OldMaxHealth);
}
```

### 5. Create a damage effect

In the Content Browser, create a Gameplay Effect Blueprint named `GE_Damage`. Set:

- **Duration Policy:** `Instant` (a one-shot change that immediately executes).
- **Modifiers:** one entry — Attribute `MyAttributeSet.Health`, Modifier Op `Add`, Magnitude: **Set By Caller** with a data tag such as `Data.Damage`.
- Optionally add **Granted Tags** via the asset's tag component (for example, `State.Hit`).

To apply it from C++ with a caller-supplied amount:

```cpp
void AMyCharacter::ApplyDamageThroughGAS(float DamageAmount, AActor* DamageCauser)
{
    if (!HasAuthority() || !AbilitySystemComponent)
    {
        return;
    }

    FGameplayEffectContextHandle Context = AbilitySystemComponent->MakeEffectContext();
    Context.AddSourceObject(DamageCauser ? DamageCauser : this);

    const FGameplayEffectSpecHandle Spec =
        AbilitySystemComponent->MakeOutgoingSpec(DamageEffectClass, 1.f, Context);

    if (Spec.IsValid())
    {
        Spec.Data->SetSetByCallerMagnitude(TEXT("Data.Damage"), DamageAmount);
        AbilitySystemComponent->ApplyGameplayEffectSpecToSelf(*Spec.Data.Get());
    }
}
```

`UGameplayEffect` duration types are `Instant`, `Infinite`, and `HasDuration`; infinite and timed effects can be periodic, stackable, and grant tags while active. Modifier operations combine as `((Base + Add) * MultiplyAdditive / DivideAdditive * MultiplyCompound) + AddFinal`.

### 6. Grant and activate an ability

```cpp
// Server only: grant the ability once, typically in PossessedBy or BeginPlay.
FGameplayAbilitySpec Spec(ADashAbility::StaticClass(), 1, /*InputID*/ INDEX_NONE, this);
FGameplayAbilitySpecHandle DashHandle = AbilitySystemComponent->GiveAbility(Spec);
```

```cpp
// A minimal C++ ability
// DashAbility.h
#pragma once

#include "CoreMinimal.h"
#include "Abilities/GameplayAbility.h"
#include "DashAbility.generated.h"

UCLASS()
class MYGAME_API UDashAbility : public UGameplayAbility
{
    GENERATED_BODY()

public:
    UDashAbility();

    virtual void ActivateAbility(const FGameplayAbilitySpecHandle Handle,
                                 const FGameplayAbilityActorInfo* ActorInfo,
                                 const FGameplayAbilityActivationInfo ActivationInfo,
                                 const FGameplayEventData* TriggerEventData) override;
};
```

```cpp
#include "DashAbility.h"
#include "AbilitySystemComponent.h"
#include "MyCharacter.h"

UDashAbility::UDashAbility()
{
    InstancingPolicy = EGameplayAbilityInstancingPolicy::InstancedPerActor;
    NetExecutionPolicy = EGameplayAbilityNetExecutionPolicy::LocalPredicted;
}

void UDashAbility::ActivateAbility(const FGameplayAbilitySpecHandle Handle,
                                   const FGameplayAbilityActorInfo* ActorInfo,
                                   const FGameplayAbilityActivationInfo ActivationInfo,
                                   const FGameplayEventData* TriggerEventData)
{
    // Spend cost and start cooldown; fails if either check fails.
    if (!CommitAbility(Handle, ActorInfo, ActivationInfo))
    {
        EndAbility(Handle, ActorInfo, ActivationInfo, true, true);
        return;
    }

    if (AMyCharacter* Character = Cast<AMyCharacter>(ActorInfo->AvatarActor.Get()))
    {
        Character->LaunchCharacter(Character->GetActorForwardVector() * 1200.f, true, true);
    }

    EndAbility(Handle, ActorInfo, ActivationInfo, true, false);
}
```

To fire it from input, either bind an Input Action handler that calls `AbilitySystemComponent->AbilityLocalInputPressed(InputID)` for an ability granted with that `InputID`, or call `AbilitySystemComponent->TryActivateAbility(Handle)`, or `TryActivateAbilitiesByTag(TagContainer)`.

In Blueprint, create a child of **Gameplay Ability**, then on the **ActivateAbility** event call **CommitAbility**, perform the work (often an Ability Task such as Play Montage), and call **End Ability**. The **Instancing Policy** choices are `Instanced Per Actor` (default, keeps state between activations), `Instanced Per Execution` (fresh instance each activation), and `Non Instanced` (deprecated in 5.5). **Net Execution Policy** options are `Local Predicted`, `Local Only`, `Server Initiated`, and `Server Only`.

### 7. Costs, cooldowns, and tags

- **Cost:** assign a Gameplay Effect to `CostGameplayEffectClass` (commonly an Instant effect with a negative modifier on `Mana`). `CommitAbility` checks and applies it; `CheckCost` fails if the attribute is insufficient.
- **Cooldown:** assign a `HasDuration` Gameplay Effect (~2 seconds) to `CooldownGameplayEffectClass` that grants a tag such as `Cooldown.Dash`. While the tag is present, `CheckCooldown` blocks reactivation.
- **Tags on abilities:** `ActivationRequiredTags` and `ActivationBlockedTags` gate activation, `ActivationOwnedTags` are granted while active, `CancelAbilitiesWithTag` and `BlockAbilitiesWithTag` interrupt or suppress other abilities, and `AbilityTags` identify the ability.
- **Loose tags:** for quick state flags, use `AbilitySystemComponent->AddLooseGameplayTag(FGameplayTag::RequestGameplayTag(TEXT("State.Rooted")))`. Prefer native tags (`UE_DECLARE_GAMEPLAY_TAG_EXTERN` / `UE_DEFINE_GAMEPLAY_TAG` in `NativeGameplayTags.h`) or `DefaultGameplayTags.ini` over raw strings.

## Prediction and multiplayer caveats

GAS is built around server authority with optional client prediction:

- **Abilities with `Local Predicted`** run on the owning client immediately and on the server when the server RPC arrives. The client's changes are speculative; the server can reject them, and the ASC rolls back predicted effects. Keep gameplay logic deterministic and side-effect free on the predicted path.
- **Attribute changes must go through the ASC** (Gameplay Effects or attribute setters), never direct field writes, or clients and server will diverge and prediction cannot reconcile.
- **Replicated data:** `SetReplicationMode(EGameplayEffectReplicationMode::Mixed)` is the usual choice for player-owned ASCs. With the ASC on the PlayerState, initialize actor info in both `PossessedBy` (server) and the character's `OnRep_PlayerState` (client), because the ASC's owner (PlayerState) arrives after the character in some flows.
- **Gameplay Cues** are the sanctioned way to play predicted cosmetics. Use `GameplayCueNotify_Burst` for one-shots (override `OnExecute_Implementation(AActor* Target, const FGameplayCueParameters& Parameters) const`) and `GameplayCueNotify_Actor` for looping effects. Cue tags conventionally start with `GameplayCue.`.
- **`UAbilitySystemGlobals`** loads global curve tables, the cue manager, and tag data on first use (`InitGlobalData()` is called once on first use per its header), so a manual startup call is optional.
- **Only the server grants abilities and applies gameplay effects.** Clients request activation through predicted `TryActivateAbility`; the server's ASC decides.

:::missing Can't find information
The official 5.9 GAS page retrieved for this manual is a topic directory rather than a step-by-step guide, and the exact Details-panel labels for every `UGameplayEffectComponent` (such as granted-tags and immunity components) were not verified against 5.9 screenshots; rely on the `GameplayEffectComponents` class list and API reference for property names.
:::

## Common pitfalls

- **Client never calls `InitAbilityActorInfo`.** Abilities do nothing on the owning client. Initialize on possession on the server and when the PlayerState/ASC arrives on the client.
- **AttributeSet attached to the wrong actor.** With the ASC on the PlayerState, attribute sets belong on the PlayerState. `GetSet<UMyAttributeSet>()` searches the owner actor's subobjects.
- **Direct attribute writes.** Setting `Health = 0` or calling `SetHealth` outside the ASC bypasses prediction, clamping, and listeners; prefer Gameplay Effects and use `SetNumericAttributeBase` only for initialization.
- **No clamping.** Without `PreAttributeChange` / `PostGameplayEffectExecute`, health can go negative or exceed max through stacked effects.
- **Granting on clients.** `GiveAbility` is server-authoritative; guard it with `HasAuthority()`.
- **Activating before `CommitAbility`.** An ability that skips `CommitAbility` ignores costs and cooldowns; end the ability if it returns false.
- **Manually replicating attributes.** Do not add `GetLifetimeReplicatedProps` or `DOREPLIFETIME` to a `UAttributeSet`; the ASC handles replication. Mark fields `ReplicatedUsing` and forward `OnRep` to `GAMEPLAYATTRIBUTE_REPNOTIFY`.
- **Using GAS for tiny one-off state.** A single door flag does not need an ASC; reserve GAS for actors with real stats, abilities, and effects.

## Where to go next

- [Enhanced Input](doc:gameplay/enhanced-input) for routing Input Actions into ASC ability activation.
- [Multiplayer & Networking](doc:gameplay/networking) for authority, RPCs, and replicated properties that underpin GAS.
- [AI, Behavior Trees & Navigation](doc:gameplay/ai-navigation) and [StateTree, Mass & Mass Characters](doc:gameplay/state-tree-mass) for driving abilities from AI logic.
- [Saving & Loading](doc:gameplay/save-load) for persisting ability unlocks and attribute values.
