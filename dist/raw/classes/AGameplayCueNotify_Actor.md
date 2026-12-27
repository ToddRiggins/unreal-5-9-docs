# AGameplayCueNotify_Actor — Unreal Engine 5.9 Class Reference

> Instanced, stateful GameplayCue actor for persistent looping effects like burning flames, poison clouds, shields, and timelines.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayCueNotify_Actor.h"`
- **Category:** Combat, Damage & GAS Execution
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameplayCueNotify_Actor/

## Overview

Unlike UGameplayCueNotify_Static, AGameplayCueNotify_Actor spawns an actual actor instance per target so it can attach Niagara components, drive timelines, track dynamic material parameters, and cleanly fade out and recycle itself when the status effect ends.

**When to use:** Use AGameplayCueNotify_Actor for duration or infinite GameplayEffects that need persistent looping VFX/SFX, dynamic material updates, or fade-out cleanup.

## Key Properties

- `GameplayCueTag` (`FGameplayTag`): GameplayCue.* tag that triggers spawning or recycling this cue actor.
- `bAutoDestroyOnRemove` (`bool`): When true, automatically destroys or recycles the actor after OnRemove finishes.
- `AutoDestroyDelay` (`float`): Seconds to wait after OnRemove before destroying/recycling so particle trails can fade out.
- `bUniqueInstancePerInstigator` (`bool`): Creates separate cue actor instances per instigator on the same target.

## Key Lifecycle Events

- `WhileActive(AActor* MyTarget, const FGameplayCueParameters& Parameters)`: Runs when the cue becomes active (including for late-joining network clients).
- `OnRemove(AActor* MyTarget, const FGameplayCueParameters& Parameters)`: Runs when the cue ends; deactivate looping Niagara/audio here.
- `Recycle()`: Resets actor state when pooled by the GameplayCueManager.

## Core Functions

### WhileActive

```cpp
virtual bool WhileActive_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters)
```

Starts persistent visuals and audio on the target, firing both on initial application and when a late-joining client receives the replicated tag.

- `MyTarget`: Actor wearing the looping status effect.
- `Parameters`: Cue parameters from the GameplayEffect.

**Blueprint node:** Event While Active (Override)

**Gotcha:** Put looping VFX attachment in WhileActive (not OnActive), because late-joining clients or players entering net relevancy receive WhileActive without OnActive.

```cpp
bool AGC_Burning::WhileActive_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters)
{
    if (MyTarget && BurnNiagaraComp)
    {
        AttachToActor(MyTarget, FAttachmentTransformRules::SnapToTargetNotIncludingScale);
        BurnNiagaraComp->Activate(true);
    }
    return true;
}
```

### OnRemove

```cpp
virtual bool OnRemove_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters)
```

Stops looping particles and audio when the status effect expires, allowing AutoDestroyDelay to let particles fade out cleanly.

- `MyTarget`: Actor whose status effect just ended.
- `Parameters`: Cue removal parameters.

**Blueprint node:** Event On Remove (Override)

**Gotcha:** If you leave bAutoDestroyOnRemove false, you must call GameplayCueFinishedCallback() manually or the cue actor leaks in the world.

```cpp
bool AGC_Burning::OnRemove_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters)
{
    if (BurnNiagaraComp)
    {
        BurnNiagaraComp->Deactivate();
    }
    return true;
}
```

### GameplayCueFinishedCallback

```cpp
virtual void GameplayCueFinishedCallback()
```

Signals the GameplayCueManager that custom fade-out work is finished and this actor can now be destroyed or returned to the pool.

**Blueprint node:** Gameplay Cue Finished Callback

**Gotcha:** Call this at the end of a fade-out timeline when bAutoDestroyOnRemove is disabled.

```cpp
void AGC_DissolveEffect::OnFadeTimelineFinished()
{
    GameplayCueFinishedCallback();
}
```

### Recycle

```cpp
virtual bool Recycle()
```

Resets actor state before returning to the GameplayCueManager's object pool for reuse on future targets.

**Blueprint node:** N/A (C++ pooling override)

**Gotcha:** Always reset custom member variables and detach from any parent actor in Recycle() to prevent visual artifacts on the next target.

```cpp
bool AGC_Burning::Recycle()
{
    DetachFromActor(FDetachmentTransformRules::KeepWorldTransform);
    if (BurnNiagaraComp) { BurnNiagaraComp->DeactivateImmediate(); }
    return Super::Recycle();
}
```
