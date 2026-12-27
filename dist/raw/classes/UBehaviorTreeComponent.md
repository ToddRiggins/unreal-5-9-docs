# UBehaviorTreeComponent — Unreal Engine 5.9 Class Reference

> Runtime component that executes a Behavior Tree asset, handles pause/resume, and injects dynamic subtrees at runtime.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "BehaviorTree/BehaviorTreeComponent.h"`
- **Category:** AI & Navigation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBehaviorTreeComponent/

## Overview

UBehaviorTreeComponent is created automatically when you call AAIController::RunBehaviorTree(). It ticks active BT tasks and services, responds to Blackboard decorator aborts, and lets you pause AI logic (for cutscenes or stuns) or swap dynamic subtrees by Gameplay Tag.

**When to use:** Use UBehaviorTreeComponent when you need runtime control over a running Behavior Tree (pausing during cinematics, stopping on death, or injecting combat phase subtrees). For new UE 5.9 projects, also evaluate UStateTreeComponent as a lighter-weight hierarchical alternative.

## Key Properties

- `DefaultBehaviorTreeAsset` (`TObjectPtr<UBehaviorTree>`): The root Behavior Tree asset currently executing.

## Key Lifecycle Events

- `StartTree() / StopTree()`: Explicitly starts or stops Behavior Tree execution.

## Core Functions

### StartTree

```cpp
void StartTree(UBehaviorTree& Asset, EBTExecutionMode::Type ExecuteMode = EBTExecutionMode::Looped)
```

Starts executing a Behavior Tree asset in either Looped (normal AI) or SingleRun mode.

- `Asset`: Reference to the UBehaviorTree to run.
- `ExecuteMode`: Looped (restarts from root) or SingleRun (stops after one pass).

**Blueprint node:** Run Behavior Tree

**Gotcha:** AAIController::RunBehaviorTree() is the higher-level wrapper that also creates the component and initializes its Blackboard.

```cpp
if (UBehaviorTreeComponent* BTComp = Cast<UBehaviorTreeComponent>(AIController->GetBrainComponent()))
{
    if (PhaseTwoTree)
    {
        BTComp->StartTree(*PhaseTwoTree, EBTExecutionMode::Looped);
    }
}
```

### StopTree

```cpp
void StopTree(EBTStopMode::Type StopMode = EBTStopMode::Safe)
```

Stops the running Behavior Tree, aborting active latent tasks cleanly (Safe) or immediately (Forced).

- `StopMode`: Safe lets latent tasks run OnTaskFinished/AbortTask; Forced tears down immediately.

**Blueprint node:** Stop Logic

**Gotcha:** Always call StopTree() when an enemy dies so active MoveTo or attack tasks stop firing.

```cpp
if (UBehaviorTreeComponent* BTComp = Cast<UBehaviorTreeComponent>(GetBrainComponent()))
{
    BTComp->StopTree(EBTStopMode::Safe);
}
```

### PauseLogic / ResumeLogic

```cpp
virtual void PauseLogic(const FString& Reason) override
```

Temporarily suspends Behavior Tree evaluation and logs the reason for the AI Visual Logger.

- `Reason`: Human-readable string shown in the Gameplay Debugger and Visual Logger (e.g. "Stunned", "Cutscene").

**Blueprint node:** Pause Logic / Resume Logic

**Gotcha:** Pausing does not automatically cancel an active MoveTo — call AIController->StopMovement() too if the character should freeze.

```cpp
BTComp->PauseLogic(TEXT("Stunned"));
// When stun ends:
BTComp->ResumeLogic(TEXT("StunExpired"));
```

### SetDynamicSubtree

```cpp
virtual void SetDynamicSubtree(FGameplayTag InjectTag, UBehaviorTree* BehaviorAsset)
```

Injects or replaces a modular Behavior Tree inside a "Run Behavior Dynamic" node matching InjectTag.

- `InjectTag`: FGameplayTag configured on the Run Behavior Dynamic node in the root tree.
- `BehaviorAsset`: Subtree asset to run in that slot (or nullptr to clear).

**Blueprint node:** Set Dynamic Subtree

**Gotcha:** Great for letting one shared enemy root tree swap weapon-specific combat subtrees (sword vs. bow) when the enemy switches weapons.

```cpp
const FGameplayTag CombatTag = FGameplayTag::RequestGameplayTag(TEXT("AI.Behavior.Combat"));
BTComp->SetDynamicSubtree(CombatTag, RangedCombatSubtree);
```
