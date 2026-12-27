# UAbilityTask — Unreal Engine 5.9 Class Reference

> Latent asynchronous task base class that runs inside a Gameplay Ability to wait for montages, timers, network sync points, or gameplay events.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "Abilities/Tasks/AbilityTask.h"`
- **Category:** Combat, Damage & GAS Execution
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAbilityTask/

## Overview

UAbilityTask extends UGameplayTask with direct awareness of the owning UGameplayAbility and UAbilitySystemComponent. Tasks automatically cancel and clean up their delegates when the owning ability ends, preventing dangling callbacks and memory leaks in complex multi-stage combat skills.

**When to use:** Subclass UAbilityTask whenever a Gameplay Ability needs custom latent behavior—such as channeling a beam, sweeping for targets over multiple frames, or waiting on a custom subsystem event.

## Key Properties

- `Ability` (`TObjectPtr<UGameplayAbility>`): The owning Gameplay Ability that spawned and governs this task's lifetime.
- `AbilitySystemComponent` (`TWeakObjectPtr<UAbilitySystemComponent>`): Weak reference to the owning actor's AbilitySystemComponent.
- `bTickingTask` (`uint32`): Set true in the constructor if the task overrides TickTask() for per-frame updates.

## Key Lifecycle Events

- `Activate()`: Called when ReadyForActivation() runs; bind delegates or start timers here.
- `TickTask(float DeltaTime)`: Per-frame update if bTickingTask is enabled.
- `OnDestroy(bool bInOwnerFinished)`: Always called on task end or ability cancellation; unbind all delegates here.

## Core Functions

### NewAbilityTask

```cpp
template<class T> static T* NewAbilityTask(UGameplayAbility* ThisAbility, FName InstanceName = FName())
```

Factory helper used inside static Blueprint-callable creation functions to instantiate a task bound to an owning ability.

- `ThisAbility`: The UGameplayAbility that owns this task.
- `InstanceName`: Optional debug name to distinguish multiple tasks of the same class.

**Blueprint node:** Exposed via custom BlueprintInternalUseOnly factory UFUNCTION

**Gotcha:** Never create an AbilityTask with NewObject directly; NewAbilityTask wires the Ability and AbilitySystemComponent pointers properly.

```cpp
UMyChannelTask* UMyChannelTask::CreateChannelTask(UGameplayAbility* OwningAbility, float Duration)
{
    UMyChannelTask* Task = NewAbilityTask<UMyChannelTask>(OwningAbility);
    Task->ChannelDuration = Duration;
    return Task;
}
```

### ReadyForActivation

```cpp
void ReadyForActivation()
```

Triggers Activate() on the task after the caller finishes binding output delegates in C++.

**Blueprint node:** Called automatically by latent Blueprint nodes

**Gotcha:** In C++, forgetting to call ReadyForActivation() after binding delegates leaves the task dormant forever.

```cpp
UMyChannelTask* Task = UMyChannelTask::CreateChannelTask(this, 2.5f);
Task->OnCompleted.AddDynamic(this, &UMyBeamAbility::HandleChannelFinished);
Task->ReadyForActivation();
```

### ShouldBroadcastAbilityTaskDelegates

```cpp
bool ShouldBroadcastAbilityTaskDelegates() const
```

Returns true only if the owning ability is still active and valid, guarding against firing delegates during teardown.

**Blueprint node:** N/A (C++ task author guard)

**Gotcha:** Always wrap every dynamic multicast delegate broadcast in if (ShouldBroadcastAbilityTaskDelegates()) to avoid crashes when an ability ends mid-callback.

```cpp
if (ShouldBroadcastAbilityTaskDelegates())
{
    OnCompleted.Broadcast();
}
EndTask();
```

### EndTask

```cpp
void EndTask()
```

Marks the task finished, invokes OnDestroy(), and detaches it from the ability's active task list.

**Blueprint node:** End Task

**Gotcha:** Calling EndTask() ends only the task, not the owning Gameplay Ability; call EndAbility() from your ability callback when the whole skill is done.

```cpp
ElapsedTime += DeltaTime;
if (ElapsedTime >= ChannelDuration)
{
    if (ShouldBroadcastAbilityTaskDelegates()) { OnCompleted.Broadcast(); }
    EndTask();
}
```
