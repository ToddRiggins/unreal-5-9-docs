# UAbilitySystemComponent — Unreal Engine 5.9 Class Reference

> The central hub of Unreal's Gameplay Ability System (GAS) — grants and activates abilities, applies Gameplay Effects, owns Attribute Sets, and tracks Gameplay Tags.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "AbilitySystemComponent.h"`
- **Category:** GAS & Gameplay Tags
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAbilitySystemComponent/

## Overview

UAbilitySystemComponent (ASC) lives on your Character (for AI/simple actors) or on APlayerState (for player characters that respawn without losing buffs/cooldowns). It replicates abilities, attributes, active buffs/debuffs, and gameplay tags across server and clients with built-in client-side prediction. Add "GameplayAbilities", "GameplayTags", and "GameplayTasks" to Build.cs.

**When to use:** Use GAS and UAbilitySystemComponent for action RPGs, hero shooters, MOBAs, or multiplayer games with complex abilities, buffs, cooldowns, status effects, and damage formulas. For tiny single-player prototypes with 1–2 simple skills, a lightweight custom component may be faster to set up.

## Key Properties

- `AbilityActorInfo` (`TSharedPtr<FGameplayAbilityActorInfo>`): Caches the OwnerActor (e.g. PlayerState), AvatarActor (Character), PlayerController, and AnimInstance.
- `ReplicationMode` (`EGameplayEffectReplicationMode`): Use Mixed for player-controlled characters, Minimal for AI mobs, and Full for single-player.

## Key Lifecycle Events

- `InitAbilityActorInfo(AActor* InOwnerActor, AActor* InAvatarActor)`: MUST be called on both server (PossessedBy) and client (OnRep_PlayerState / AcknowledgePossession) before activating abilities.

## Core Functions

### InitAbilityActorInfo

```cpp
virtual void InitAbilityActorInfo(AActor* InOwnerActor, AActor* InAvatarActor)
```

Binds the ASC's logical OwnerActor (PlayerState or Character) to its physical AvatarActor (Character in the world) and caches controller/mesh pointers.

- `InOwnerActor`: Actor that actually owns the ASC (APlayerState for players, or this for AI).
- `InAvatarActor`: Physical world Pawn/Character executing animations and movement.

**Blueprint node:** C++ Setup (PossessedBy / OnRep_PlayerState)

**Gotcha:** Forgetting to call InitAbilityActorInfo on BOTH the server and the owning client is the #1 reason multiplayer GAS abilities fail to activate or predict.

```cpp
void AMyHeroCharacter::PossessedBy(AController* NewController)
{
    Super::PossessedBy(NewController);
    if (AMyPlayerState* PS = GetPlayerState<AMyPlayerState>())
    {
        AbilitySystemComp = PS->GetAbilitySystemComponent();
        AbilitySystemComp->InitAbilityActorInfo(PS, this);
    }
}
```

### GiveAbility

```cpp
FGameplayAbilitySpecHandle GiveAbility(const FGameplayAbilitySpec& AbilitySpec)
```

Grants a UGameplayAbility class to this actor on the server and returns a handle used to clear or query it later.

- `AbilitySpec`: FGameplayAbilitySpec(AbilityClass, Level, InputID, SourceObject).

**Blueprint node:** Give Ability

**Gotcha:** Only call GiveAbility() on the server (HasAuthority()); the ASC replicates granted abilities to the owning client automatically.

```cpp
if (HasAuthority() && AbilitySystemComp)
{
    for (TSubclassOf<UGameplayAbility> AbilityClass : StartupAbilities)
    {
        if (AbilityClass)
        {
            AbilitySystemComp->GiveAbility(FGameplayAbilitySpec(AbilityClass, /*Level=*/1));
        }
    }
}
```

### TryActivateAbilitiesByTag

```cpp
bool TryActivateAbilitiesByTag(const FGameplayTagContainer& GameplayTagContainer, bool bAllowRemoteActivation = true)
```

Attempts to activate every granted ability whose AbilityTags match GameplayTagContainer (checking cost, cooldown, and tag requirements automatically).

- `GameplayTagContainer`: Tag(s) identifying the ability to trigger (e.g. Ability.Combat.Dash).
- `bAllowRemoteActivation`: Allows client prediction to request server activation.

**Blueprint node:** Try Activate Abilities by Tag

**Gotcha:** Make sure the GameplayAbility asset has the matching tag added to its Ability Tags (Asset Tags) in Blueprint defaults.

```cpp
const FGameplayTag DashTag = FGameplayTag::RequestGameplayTag(TEXT("Ability.Movement.Dash"));
AbilitySystemComp->TryActivateAbilitiesByTag(FGameplayTagContainer(DashTag));
```

### ApplyGameplayEffectSpecToTarget

```cpp
FActiveGameplayEffectHandle ApplyGameplayEffectSpecToTarget(const FGameplayEffectSpec& GameplayEffect, UAbilitySystemComponent* Target, FPredictionKey PredictionKey = FPredictionKey())
```

Applies a constructed FGameplayEffectSpec (damage, heal, buff, or cooldown) to a target's UAbilitySystemComponent.

- `GameplayEffect`: FGameplayEffectSpec created via MakeOutgoingSpec().
- `Target`: Target actor's UAbilitySystemComponent.
- `PredictionKey`: Optional prediction key for lag-free client prediction.

**Blueprint node:** Apply Gameplay Effect Spec to Target

**Gotcha:** Always check SpecHandle.IsValid() before dereferencing *SpecHandle.Data.Get().

```cpp
FGameplayEffectContextHandle Ctx = SourceASC->MakeEffectContext();
Ctx.AddSourceObject(this);
FGameplayEffectSpecHandle Spec = SourceASC->MakeOutgoingSpec(DamageEffectClass, 1.f, Ctx);
if (Spec.IsValid())
{
    Spec.Data->SetSetByCallerMagnitude(FGameplayTag::RequestGameplayTag(TEXT("Data.Damage")), 35.f);
    SourceASC->ApplyGameplayEffectSpecToTarget(*Spec.Data.Get(), TargetASC);
}
```

### GetGameplayAttributeValueChangeDelegate

```cpp
FOnGameplayAttributeValueChange& GetGameplayAttributeValueChangeDelegate(FGameplayAttribute Attribute)
```

Returns a delegate that fires whenever the specified GAS attribute (such as Health or Mana) changes — ideal for driving HUD progress bars.

- `Attribute`: FGameplayAttribute getter (e.g. UMyAttributeSet::GetHealthAttribute()).

**Blueprint node:** Wait for Attribute Change (Ability Task)

**Gotcha:** Bind this delegate from your HUD controller or ViewModel instead of polling attributes in Tick.

```cpp
AbilitySystemComp->GetGameplayAttributeValueChangeDelegate(UMyAttributeSet::GetHealthAttribute())
    .AddLambda([this](const FOnAttributeChangeData& Data)
    {
        OnHealthChanged.Broadcast(Data.NewValue);
    });
```
