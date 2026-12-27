# UAbilityTask_WaitGameplayEvent — Unreal Engine 5.9 Class Reference

> Listens for a specific GameplayTag event (such as a melee hit-frame AnimNotify or projectile impact) and delivers its FGameplayEventData payload to the ability.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "Abilities/Tasks/AbilityTask_WaitGameplayEvent.h"`
- **Category:** Combat, Damage & GAS Execution
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAbilityTask_WaitGameplayEvent/

## Overview

UAbilityTask_WaitGameplayEvent pairs naturally with PlayMontageAndWait: an AnimNotify on the attack montage calls UAbilitySystemBlueprintLibrary::SendGameplayEventToActor with a tag like Event.Combat.HitFrame, and this task wakes up inside the ability to run traces, spawn projectiles, or apply GameplayEffects.

**When to use:** Use UAbilityTask_WaitGameplayEvent whenever an animation notify, weapon collider, or another ability needs to send structured event data into an active Gameplay Ability.

## Key Properties

- `EventReceived` (`FWaitGameplayEventDelegate`): Multicast delegate fired with the FGameplayEventData payload whenever a matching tag arrives.
- `Tag` (`FGameplayTag`): GameplayTag (or parent tag when OnlyMatchExact is false) that triggers EventReceived.
- `OnlyTriggerOnce` (`bool`): If true, automatically ends the task after the first matching event.

## Key Lifecycle Events

- `Activate()`: Registers a GameplayEventMulticastDelegate on the target AbilitySystemComponent.
- `OnDestroy(bool bInOwnerFinished)`: Removes the delegate handle from the AbilitySystemComponent so no stale callbacks fire.

## Core Functions

### WaitGameplayEvent

```cpp
static UAbilityTask_WaitGameplayEvent* WaitGameplayEvent(UGameplayAbility* OwningAbility, FGameplayTag EventTag, AActor* OptionalExternalTarget = nullptr, bool OnlyTriggerOnce = false, bool OnlyMatchExact = true)
```

Creates a task that waits for Gameplay Events matching EventTag on the owning actor or an optional external target.

- `OwningAbility`: The active Gameplay Ability listening for the event.
- `EventTag`: FGameplayTag to listen for (e.g. Event.Montage.SpawnProjectile).
- `OptionalExternalTarget`: Optional other actor whose ASC to listen on; defaults to the ability's owner.
- `OnlyTriggerOnce`: Set true to end the task after the first received event.
- `OnlyMatchExact`: Set false to match child tags under EventTag as well.

**Blueprint node:** Wait Gameplay Event

**Gotcha:** Create and activate WaitGameplayEvent BEFORE calling ReadyForActivation() on PlayMontageAndWait so early-frame AnimNotifies are never missed.

```cpp
auto* WaitEvent = UAbilityTask_WaitGameplayEvent::WaitGameplayEvent(
    this, FGameplayTag::RequestGameplayTag(FName("Event.Combat.ReleaseProjectile")), nullptr, true, true);
WaitEvent->EventReceived.AddDynamic(this, &UMyFireballAbility::OnReleaseFrame);
WaitEvent->ReadyForActivation();
```

### GameplayEventCallback

```cpp
virtual void GameplayEventCallback(const FGameplayEventData* Payload)
```

Internal callback invoked by the AbilitySystemComponent when an exact-matching event arrives, forwarding the payload to EventReceived.

- `Payload`: Event data struct containing Instigator, Target, EventMagnitude, and OptionalObject.

**Blueprint node:** Fires EventReceived pin

**Gotcha:** Events sent via SendGameplayEventToActor are local to the machine that called it; call on the server (or replicate via TargetData) for authoritative hits.

```cpp
void UMyMeleeAbility::OnHitEventReceived(FGameplayEventData Payload)
{
    if (const AActor* HitActor = Payload.Target.Get())
    {
        ApplyDamageEffectToTarget(HitActor, Payload.EventMagnitude);
    }
}
```

### SetExternalTarget

```cpp
void SetExternalTarget(AActor* Actor)
```

Redirects the listener to watch Gameplay Events on another actor's AbilitySystemComponent instead of the ability owner.

- `Actor`: External actor implementing IAbilitySystemInterface.

**Blueprint node:** OptionalExternalTarget pin on Wait Gameplay Event

**Gotcha:** If the external actor is destroyed while the task is waiting, the weak ASC pointer becomes invalid—handle actor teardown gracefully.

```cpp
auto* WatchParry = UAbilityTask_WaitGameplayEvent::WaitGameplayEvent(
    this, FGameplayTag::RequestGameplayTag(FName("Event.Combat.Parried")), LockedTargetActor, true);
WatchParry->EventReceived.AddDynamic(this, &UMyMeleeAbility::HandleParried);
WatchParry->ReadyForActivation();
```

### ReadyForActivation

```cpp
void ReadyForActivation()
```

Registers the tag callback on the AbilitySystemComponent so incoming events trigger EventReceived.

**Blueprint node:** Automatic on Blueprint node execution

**Gotcha:** When OnlyMatchExact is false, listening to a broad parent tag like Event.Combat lets one handler route multiple sub-events via Payload.EventTag.

```cpp
auto* WaitCombo = UAbilityTask_WaitGameplayEvent::WaitGameplayEvent(
    this, FGameplayTag::RequestGameplayTag(FName("Event.Combo")), nullptr, false, false);
WaitCombo->EventReceived.AddDynamic(this, &UMyComboAbility::HandleComboTag);
WaitCombo->ReadyForActivation();
```
