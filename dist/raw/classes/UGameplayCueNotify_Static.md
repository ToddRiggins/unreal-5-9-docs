# UGameplayCueNotify_Static — Unreal Engine 5.9 Class Reference

> Zero-allocation, CDO-driven GameplayCue handler ideal for one-shot bursts like gunshots, hit sparks, footsteps, and damage flashes.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayCueNotify_Static.h"`
- **Category:** Combat, Damage & GAS Execution
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayCueNotify_Static/

## Overview

UGameplayCueNotify_Static executes directly on its Class Default Object without spawning an actor in the world. This makes it far cheaper than AGameplayCueNotify_Actor for high-frequency combat effects where you just want to spawn a Niagara burst, play a sound, or trigger a camera shake at the hit location.

**When to use:** Use UGameplayCueNotify_Static for every instant, fire-and-forget cosmetic effect (impacts, explosions, heals, footsteps) that does not need to persist over time.

## Key Properties

- `GameplayCueTag` (`FGameplayTag`): GameplayCue.* tag that binds this notify class to the GameplayCueManager.
- `GameplayCueName` (`FName`): Cached FName version of GameplayCueTag used for fast internal lookup.

## Key Lifecycle Events

- `OnExecute(AActor* MyTarget, const FGameplayCueParameters& Parameters)`: Main override for one-shot burst effects.
- `HandleGameplayCue(AActor* MyTarget, EGameplayCueEvent::Type EventType, const FGameplayCueParameters& Parameters)`: Low-level dispatcher that routes to OnExecute, OnActive, WhileActive, and OnRemove.

## Core Functions

### OnExecute

```cpp
virtual bool OnExecute_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const
```

Called when a one-shot GameplayCue executes; spawn Niagara systems, sounds, or decals at Parameters.Location.

- `MyTarget`: Target actor receiving the cue.
- `Parameters`: Cue payload containing Location, Normal, RawMagnitude, and EffectContext.

**Blueprint node:** Event On Execute (Override)

**Gotcha:** OnExecute is const because it runs on the CDO—never store per-hit mutable state on member variables of a Static notify.

```cpp
bool UGC_MeleeHit::OnExecute_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const
{
    if (!MyTarget) return false;
    UNiagaraFunctionLibrary::SpawnSystemAtLocation(
        MyTarget->GetWorld(), HitVFX, FVector(Parameters.Location), Parameters.Normal.Rotation());
    UGameplayStatics::PlaySoundAtLocation(MyTarget, HitSound, FVector(Parameters.Location));
    return true;
}
```

### OnActive

```cpp
virtual bool OnActive_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const
```

Called once when a duration-based GameplayCue first activates on the target.

- `MyTarget`: Target actor receiving the cue.
- `Parameters`: Cue payload for the activation event.

**Blueprint node:** Event On Active (Override)

**Gotcha:** If you need to keep a looping audio/Niagara component alive and destroy it on OnRemove, use AGameplayCueNotify_Actor instead.

```cpp
bool UGC_ShieldBuff::OnActive_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const
{
    if (MyTarget && BuffStartSound)
    {
        UGameplayStatics::PlaySoundAttached(BuffStartSound, MyTarget->GetRootComponent());
    }
    return true;
}
```

### OnRemove

```cpp
virtual bool OnRemove_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const
```

Called when a duration-based GameplayCue is removed from the target.

- `MyTarget`: Target actor losing the cue.
- `Parameters`: Cue payload for the removal event.

**Blueprint node:** Event On Remove (Override)

**Gotcha:** OnRemove still runs on the CDO, so you cannot reference variables created in OnActive.

```cpp
bool UGC_ShieldBuff::OnRemove_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const
{
    if (MyTarget && BuffEndSound)
    {
        UGameplayStatics::PlaySoundAtLocation(MyTarget, BuffEndSound, MyTarget->GetActorLocation());
    }
    return true;
}
```

### HandlesEvent

```cpp
virtual bool HandlesEvent(EGameplayCueEvent::Type EventType) const
```

Returns whether this notify responds to a given EGameplayCueEvent type.

- `EventType`: Cue lifecycle event to test.

**Blueprint node:** N/A (C++ optimization hook)

**Gotcha:** Override HandlesEvent to return true only for Executed if you want to skip unnecessary calls for WhileActive or Removed.

```cpp
bool UGC_MeleeHit::HandlesEvent(EGameplayCueEvent::Type EventType) const
{
    return EventType == EGameplayCueEvent::Executed;
}
```
