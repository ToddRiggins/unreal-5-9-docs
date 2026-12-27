# UGameplayAbility — Unreal Engine 5.9 Class Reference

> Self-contained, replicated, latent gameplay action (attack, dash, spell, reload) managed by UAbilitySystemComponent.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "Abilities/GameplayAbility.h"`
- **Category:** GAS & Gameplay Tags
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayAbility/

## Overview

UGameplayAbility encapsulates everything a skill needs: activation tag rules (e.g. blocked while State.Stunned), resource Cost and Cooldown Gameplay Effects, instancing policy, network execution policy, and latent Ability Tasks (WaitMontageAndWait, WaitGameplayEvent, WaitTargetData).

**When to use:** Subclass UGameplayAbility for every active or passive player/AI skill in a GAS project. Keep shared C++ helpers in a base UMyGameplayAbility class and configure specific abilities as Blueprint subclasses.

## Key Properties

- `InstancingPolicy` (`TEnumAsByte<EGameplayAbilityInstancingPolicy::Type>`): Prefer InstancedPerActor (safe for member state and Ability Tasks) for almost all abilities.
- `CostGameplayEffectClass` (`TSubclassOf<UGameplayEffect>`): Instant GE applied by CommitAbility() to spend Mana/Stamina/Ammo.
- `CooldownGameplayEffectClass` (`TSubclassOf<UGameplayEffect>`): Duration GE granting a Cooldown.* tag that blocks re-activation until it expires.

## Key Lifecycle Events

- `ActivateAbility(...)`: Entry point when the ability starts. Call CommitAbility() and start tasks/montages here.
- `EndAbility(...)`: MUST be called on every exit path (normal finish or cancel) so tags clear and the ability can activate again.

## Core Functions

### ActivateAbility

```cpp
virtual void ActivateAbility(const FGameplayAbilitySpecHandle Handle, const FGameplayAbilityActorInfo* ActorInfo, const FGameplayAbilityActivationInfo ActivationInfo, const FGameplayEventData* TriggerEventData)
```

Override to implement the ability's behavior when activated by input, tag, or Gameplay Event.

- `Handle`: Spec handle for this granted ability instance.
- `ActorInfo`: Pointers to OwnerActor, AvatarActor, Controller, and ASC.
- `ActivationInfo`: Network authority and prediction key info.
- `TriggerEventData`: Optional event payload if triggered by a Gameplay Event.

**Blueprint node:** Event ActivateAbility

**Gotcha:** Do NOT call Super::ActivateAbility() if you implement the ability purely in C++ — Super only delegates to the Blueprint K2_ActivateAbility event.

```cpp
void UGA_Dash::ActivateAbility(const FGameplayAbilitySpecHandle Handle, const FGameplayAbilityActorInfo* ActorInfo, const FGameplayAbilityActivationInfo ActivationInfo, const FGameplayEventData* TriggerEventData)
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
}
```

### CommitAbility

```cpp
virtual bool CommitAbility(const FGameplayAbilitySpecHandle Handle, const FGameplayAbilityActorInfo* ActorInfo, const FGameplayAbilityActivationInfo ActivationInfo, OUT FGameplayTagContainer* OptionalRelevantTags = nullptr)
```

Atomically checks and applies both the ability's Cost Gameplay Effect (e.g. Mana) and Cooldown Gameplay Effect. Returns false if the player can no longer afford it.

- `Handle / ActorInfo / ActivationInfo`: Forwarded from ActivateAbility().

**Blueprint node:** Commit Ability

**Gotcha:** If CommitAbility() returns false, immediately call EndAbility(..., true) — otherwise the ability stays stuck active forever.

```cpp
if (!CommitAbility(Handle, ActorInfo, ActivationInfo))
{
    EndAbility(Handle, ActorInfo, ActivationInfo, /*bReplicateEndAbility=*/true, /*bWasCancelled=*/true);
    return;
}
```

### EndAbility

```cpp
virtual void EndAbility(const FGameplayAbilitySpecHandle Handle, const FGameplayAbilityActorInfo* ActorInfo, const FGameplayAbilityActivationInfo ActivationInfo, bool bReplicateEndAbility, bool bWasCancelled)
```

Terminates the ability, cleans up active Ability Tasks, removes ActivationOwnedTags, and notifies the server/client.

- `bReplicateEndAbility`: True to replicate the end signal across the network.
- `bWasCancelled`: True if interrupted/cancelled rather than completed normally.

**Blueprint node:** End Ability

**Gotcha:** Forgetting to call EndAbility() on a failure or cancel branch is the #1 GAS bug — the ability stays "active" and blocks future activations.

```cpp
EndAbility(CurrentSpecHandle, CurrentActorInfo, CurrentActivationInfo, /*bReplicateEndAbility=*/true, /*bWasCancelled=*/false);
```

### GetAvatarActorFromActorInfo

```cpp
AActor* GetAvatarActorFromActorInfo() const
```

Returns the physical world Actor (typically the player's ACharacter) executing this ability.

**Blueprint node:** Get Avatar Actor from Actor Info

**Gotcha:** Always prefer GetAvatarActorFromActorInfo() over GetOwningActorFromActorInfo() when you want the Character mesh/location — because OwnerActor is often the APlayerState!

```cpp
if (AActor* Avatar = GetAvatarActorFromActorInfo())
{
    const FVector SpawnLoc = Avatar->GetActorLocation() + Avatar->GetActorForwardVector() * 100.f;
}
```
