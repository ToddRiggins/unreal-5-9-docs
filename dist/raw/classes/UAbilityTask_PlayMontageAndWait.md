# UAbilityTask_PlayMontageAndWait — Unreal Engine 5.9 Class Reference

> Built-in GAS task that plays a replicated AnimMontage on the avatar and fires clean delegates for blend-out, completion, interruption, and cancellation.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "Abilities/Tasks/AbilityTask_PlayMontageAndWait.h"`
- **Category:** Combat, Damage & GAS Execution
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAbilityTask_PlayMontageAndWait/

## Overview

UAbilityTask_PlayMontageAndWait bridges Gameplay Abilities with Unreal's skeletal animation system. It plays the montage through the AbilitySystemComponent so it replicates efficiently to simulated proxies, stops the montage automatically if the ability is cancelled, and exposes four outcome delegates so your ability always ends cleanly.

**When to use:** Use UAbilityTask_PlayMontageAndWait for melee combos, spell casts, reloads, dodges, and hit-react abilities driven by an AnimMontage.

## Key Properties

- `OnCompleted` (`FMontageWaitSimpleDelegate`): Fires when the montage finishes playing to the very end without interruption.
- `OnBlendOut` (`FMontageWaitSimpleDelegate`): Fires as the montage begins blending out—the usual place to call EndAbility().
- `OnInterrupted` (`FMontageWaitSimpleDelegate`): Fires when another montage overrides this one on the same animation slot.
- `OnCancelled` (`FMontageWaitSimpleDelegate`): Fires when the owning Gameplay Ability is cancelled externally.

## Key Lifecycle Events

- `Activate()`: Calls AbilitySystemComponent->PlayMontage() and registers montage end/blend-out delegates.
- `ExternalCancel()`: Stops the active montage if bStopWhenAbilityEnds is true and broadcasts OnCancelled.

## Core Functions

### CreatePlayMontageAndWaitProxy

```cpp
static UAbilityTask_PlayMontageAndWait* CreatePlayMontageAndWaitProxy(UGameplayAbility* OwningAbility, FName TaskInstanceName, UAnimMontage* MontageToPlay, float Rate = 1.0f, FName StartSection = NAME_None, bool bStopWhenAbilityEnds = true, float AnimRootMotionTranslationScale = 1.0f, float StartTimeSeconds = 0.0f, bool bAllowInterruptAfterBlendOut = false)
```

Creates and configures a PlayMontageAndWait task for the given montage, playback rate, and starting section.

- `OwningAbility`: The active Gameplay Ability starting the montage.
- `TaskInstanceName`: Debug name for this task instance.
- `MontageToPlay`: UAnimMontage asset to play on the avatar's AnimInstance.
- `Rate`: Playback speed multiplier (e.g. attack speed stat).
- `StartSection`: Optional montage section name to jump to immediately.

**Blueprint node:** Play Montage and Wait

**Gotcha:** Bind OnBlendOut, OnInterrupted, AND OnCancelled to end your ability—if you only bind OnCompleted, an interrupted montage leaves the ability stuck active forever.

```cpp
auto* MontageTask = UAbilityTask_PlayMontageAndWait::CreatePlayMontageAndWaitProxy(
    this, NAME_None, AttackMontage, AttackSpeedRate, FName("Combo1"));
MontageTask->OnBlendOut.AddDynamic(this, &UMyAttackAbility::OnMontageEnded);
MontageTask->OnInterrupted.AddDynamic(this, &UMyAttackAbility::OnMontageEnded);
MontageTask->OnCancelled.AddDynamic(this, &UMyAttackAbility::OnMontageEnded);
MontageTask->ReadyForActivation();
```

### ReadyForActivation

```cpp
void ReadyForActivation()
```

Starts playing the montage through the AbilitySystemComponent and begins listening for montage completion.

**Blueprint node:** Automatic on Blueprint node execution

**Gotcha:** Ensure the owning ability is InstancedPerActor or InstancedPerExecution; non-instanced abilities cannot run AbilityTasks.

```cpp
if (MontageTask)
{
    MontageTask->ReadyForActivation();
}
```

### ExternalCancel

```cpp
virtual void ExternalCancel() override
```

Invoked when the ability is cancelled (for example by a stun tag), stopping the montage and notifying OnCancelled.

**Blueprint node:** Triggered by CancelAbility

**Gotcha:** If bStopWhenAbilityEnds is false, the montage continues visually even after the ability ends—useful for follow-through animations.

```cpp
auto* Task = UAbilityTask_PlayMontageAndWait::CreatePlayMontageAndWaitProxy(
    this, NAME_None, CastMontage, 1.0f, NAME_None, /*bStopWhenAbilityEnds=*/false);
Task->OnBlendOut.AddDynamic(this, &UMySpellAbility::FinishAbility);
Task->ReadyForActivation();
```

### GetDebugString

```cpp
virtual FString GetDebugString() const override
```

Returns a formatted string showing the currently playing montage for the Gameplay Debugger and AbilitySystem debug HUD.

**Blueprint node:** N/A (Debug HUD / ShowDebug AbilitySystem)

**Gotcha:** Run 'showdebug abilitysystem' in PIE to inspect active tasks and verify montages are not leaking.

```cpp
if (ActiveMontageTask)
{
    UE_LOG(LogTemp, Verbose, TEXT("Active montage task: %s"), *ActiveMontageTask->GetDebugString());
}
```
