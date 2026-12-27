# UStateTreeComponent — Unreal Engine 5.9 Class Reference

> Modern UE 5.9 hierarchical state-machine + Behavior Tree hybrid component for AI, interactive props, and gameplay logic.

- **Module:** `GameplayStateTreeModule` (`PublicDependencyModuleNames.Add("GameplayStateTreeModule");`)
- **Include:** `#include "Components/StateTreeComponent.h"`
- **Category:** AI & Navigation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStateTreeComponent/

## Overview

UStateTreeComponent runs a UStateTree asset on any Actor or AAIController (add "GameplayStateTreeModule" and "StateTreeModule" to Build.cs and enable the GameplayStateTree plugin). StateTree combines the clean transitions of a Finite State Machine with the prioritized selectors of a Behavior Tree, with minimal memory overhead and strong property binding.

**When to use:** Use UStateTreeComponent in UE 5.9 for new AI agents, boss phases, smart objects, and stateful level actors (doors, turrets, puzzles). Choose Behavior Trees only if you rely heavily on legacy BT/EQS assets or team familiarity.

## Key Properties

- `StateTreeRef` (`FStateTreeReference`): Reference to the UStateTree asset and its overridden root parameters.
- `bStartLogicAutomatically` (`bool`): When true, starts the StateTree automatically on BeginPlay.

## Key Lifecycle Events

- `StartLogic() / StopLogic()`: Starts or stops StateTree execution.
- `OnStateTreeRunStatusChanged`: Delegate broadcast when the StateTree transitions to Running, Succeeded, Failed, or Stopped.

## Core Functions

### StartLogic

```cpp
virtual void StartLogic() override
```

Validates the configured UStateTree asset and enters the root state.

**Blueprint node:** Start Logic

**Gotcha:** If bStartLogicAutomatically is true, you do not need to call StartLogic() manually unless you stopped it earlier.

```cpp
void ATurretActor::OnPowerRestored()
{
    if (StateTreeComp && !StateTreeComp->IsRunning())
    {
        StateTreeComp->StartLogic();
    }
}
```

### StopLogic

```cpp
virtual void StopLogic(const FString& Reason) override
```

Exits all active states cleanly (calling ExitState on each active task) and halts execution.

- `Reason`: Diagnostic reason string (e.g. "Destroyed", "Disabled").

**Blueprint node:** Stop Logic

**Gotcha:** Always prefer StopLogic() over SetComponentTickEnabled(false) so active StateTree tasks can clean up timers and delegates.

```cpp
StateTreeComp->StopLogic(TEXT("CharacterDied"));
```

### SendStateTreeEvent

```cpp
void SendStateTreeEvent(const FStateTreeEvent& Event)
```

Pushes a GameplayTag-keyed event (optionally carrying a typed FInstancedStruct payload) into the StateTree to trigger event-driven transitions.

- `Event`: FStateTreeEvent constructed with an FGameplayTag (and optional payload struct).

**Blueprint node:** Send StateTree Event

**Gotcha:** Event-driven transitions avoid per-frame polling — pair SendStateTreeEvent with OnEvent transitions in your StateTree asset.

```cpp
const FGameplayTag HitTag = FGameplayTag::RequestGameplayTag(TEXT("AI.Event.TookDamage"));
StateTreeComp->SendStateTreeEvent(FStateTreeEvent(HitTag));
```

### GetStateTreeRunStatus

```cpp
EStateTreeRunStatus GetStateTreeRunStatus() const
```

Returns the current execution status: Running, Failed, Succeeded, Stopped, or Unset.

**Blueprint node:** Get StateTree Run Status

**Gotcha:** Useful in automated tests and encounter managers to check whether a scripted NPC sequence finished.

```cpp
if (StateTreeComp->GetStateTreeRunStatus() == EStateTreeRunStatus::Succeeded)
{
    AdvanceQuestStage();
}
```
