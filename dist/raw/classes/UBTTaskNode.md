# UBTTaskNode — Unreal Engine 5.9 Class Reference

> Leaf action node in a Behavior Tree where AI executes concrete gameplay actions like attacking, taking cover, reloading, or patrolling.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "BehaviorTree/BTTaskNode.h"`
- **Category:** Custom AI Tasks, Senses & Dynamic Nav
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBTTaskNode/

## Overview

UBTTaskNode (and its common subclass UBTTask_BlackboardBase) is the C++ base class for custom Behavior Tree actions. Tasks are instanced once per Behavior Tree asset by default (shared across all AI agents using that tree!), so per-agent runtime state should live in node memory structs or Blackboard keys rather than plain member variables.

**When to use:** Subclass UBTTaskNode (or UBTTask_BlackboardBase) whenever your AI needs a custom C++ leaf action—such as firing a burst, choosing a flank point, or activating a Gameplay Ability.

## Key Properties

- `bNotifyTick` (`uint32`): Set true in the constructor if the task overrides TickTask() while InProgress.
- `bNotifyTaskFinished` (`uint32`): Set true to receive OnTaskFinished() cleanup callbacks.
- `bCreateNodeInstance` (`uint32`): Optional flag to instantiate one UObject per AI agent (slower; prefer node memory structs).

## Key Lifecycle Events

- `ExecuteTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)`: Runs when the tree enters this task; returns Succeeded, Failed, or InProgress.
- `TickTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds)`: Runs each frame while the task is InProgress.
- `AbortTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)`: Runs when a higher-priority branch aborts this task mid-execution.

## Core Functions

### ExecuteTask

```cpp
virtual EBTNodeResult::Type ExecuteTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)
```

Entry point for the AI action; returns Succeeded/Failed immediately for instant tasks or InProgress for latent multi-frame actions.

- `OwnerComp`: Running BehaviorTreeComponent (provides GetAIOwner() and GetBlackboardComponent()).
- `NodeMemory`: Per-agent scratchpad memory block allocated by the Behavior Tree.

**Blueprint node:** Event Receive Execute AI (on BTTask_BlueprintBase)

**Gotcha:** Do NOT store per-AI state in regular C++ member variables unless bCreateNodeInstance = true, because all AI agents share the same UBTTaskNode instance.

```cpp
EBTNodeResult::Type UBTTask_MeleeAttack::ExecuteTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)
{
    AAIController* AICon = OwnerComp.GetAIOwner();
    AMyEnemyCharacter* Enemy = AICon ? Cast<AMyEnemyCharacter>(AICon->GetPawn()) : nullptr;
    if (!Enemy) return EBTNodeResult::Failed;

    return Enemy->TryStartMeleeAttack() ? EBTNodeResult::Succeeded : EBTNodeResult::Failed;
}
```

### FinishLatentTask

```cpp
void FinishLatentTask(UBehaviorTreeComponent& OwnerComp, EBTNodeResult::Type TaskResult) const
```

Completes an InProgress task from TickTask() or an async callback with either Succeeded or Failed.

- `OwnerComp`: The BehaviorTreeComponent running this task.
- `TaskResult`: Final result (EBTNodeResult::Succeeded or EBTNodeResult::Failed).

**Blueprint node:** Finish Execute

**Gotcha:** Forgetting to call FinishLatentTask() when ExecuteTask returns InProgress permanently stalls the AI agent's Behavior Tree.

```cpp
void UBTTask_ReloadWeapon::TickTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds)
{
    if (AMyEnemyCharacter* Enemy = Cast<AMyEnemyCharacter>(OwnerComp.GetAIOwner()->GetPawn()))
    {
        if (!Enemy->IsReloading()) { FinishLatentTask(OwnerComp, EBTNodeResult::Succeeded); }
    }
}
```

### AbortTask

```cpp
virtual EBTNodeResult::Type AbortTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)
```

Cancels an InProgress task when a Decorator aborts the branch, stopping animations or timers and returning EBTNodeResult::Aborted.

- `OwnerComp`: Owning BehaviorTreeComponent.
- `NodeMemory`: Per-agent node memory block.

**Blueprint node:** Event Receive Abort AI

**Gotcha:** If abort cleanup is async, return EBTNodeResult::InProgress and call FinishLatentAbort() once cleanup completes.

```cpp
EBTNodeResult::Type UBTTask_Charge::AbortTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)
{
    if (AMyEnemyCharacter* Enemy = Cast<AMyEnemyCharacter>(OwnerComp.GetAIOwner()->GetPawn()))
    {
        Enemy->CancelCharge();
    }
    return EBTNodeResult::Aborted;
}
```

### GetStaticDescription

```cpp
virtual FString GetStaticDescription() const override
```

Returns concise summary text displayed directly inside the Behavior Tree editor graph node (e.g. target Blackboard key and range).

**Blueprint node:** N/A (Editor node label)

**Gotcha:** Implementing GetStaticDescription() makes complex Behavior Trees dramatically easier for designers to read at a glance.

```cpp
FString UBTTask_MeleeAttack::GetStaticDescription() const
{
    return FString::Printf(TEXT("Melee Attack (Range: %.0f cm)"), AttackRange);
}
```
