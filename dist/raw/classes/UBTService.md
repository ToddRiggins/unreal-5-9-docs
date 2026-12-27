# UBTService — Unreal Engine 5.9 Class Reference

> Periodic background updater attached to a Behavior Tree branch that refreshes Blackboard values (target distance, threat score, line of sight) at a configurable interval.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "BehaviorTree/BTService.h"`
- **Category:** Custom AI Tasks, Senses & Dynamic Nav
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBTService/

## Overview

UBTService runs on a timer (with optional RandomDeviation to stagger AI agents across frames) only while its parent branch is active. Instead of ticking expensive AI perception or target-selection logic every frame on AAIController::Tick, Services let you update Blackboard keys every 0.25–0.5 seconds solely during relevant states like Combat.

**When to use:** Subclass UBTService for periodic AI perception/evaluation jobs—such as picking the highest-threat enemy, updating distance to target, or checking flanking cover availability.

## Key Properties

- `Interval` (`float`): Seconds between TickNode() executions (e.g. 0.5f).
- `RandomDeviation` (`float`): Random +/- seconds added to Interval to prevent all AI from ticking on the exact same frame.
- `bCallTickOnSearchStart` (`uint32`): When true, runs TickNode() immediately when the branch starts instead of waiting one full Interval.

## Key Lifecycle Events

- `TickNode(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds)`: Runs at the configured Interval while the parent branch is active.
- `OnBecomeRelevant(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)`: Called when the parent branch activates.

## Core Functions

### TickNode

```cpp
virtual void TickNode(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds) override
```

Periodic callback that evaluates world state and writes updated values to the agent's Blackboard.

- `OwnerComp`: Running BehaviorTreeComponent.
- `NodeMemory`: Per-agent node memory block.
- `DeltaSeconds`: Elapsed time since the previous service tick.

**Blueprint node:** Event Receive Tick AI (on BTService_BlueprintBase)

**Gotcha:** Always call Super::TickNode(OwnerComp, NodeMemory, DeltaSeconds) so the internal interval scheduler stays intact.

```cpp
void UBTService_UpdateTargetDist::TickNode(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds)
{
    Super::TickNode(OwnerComp, NodeMemory, DeltaSeconds);
    UBlackboardComponent* BB = OwnerComp.GetBlackboardComponent();
    const APawn* SelfPawn = OwnerComp.GetAIOwner() ? OwnerComp.GetAIOwner()->GetPawn() : nullptr;
    const AActor* Target = Cast<AActor>(BB->GetValueAsObject(TargetKey.SelectedKeyName));
    const float Dist = (SelfPawn && Target) ? FVector::Dist(SelfPawn->GetActorLocation(), Target->GetActorLocation()) : BIG_NUMBER;
    BB->SetValueAsFloat(DistanceKey.SelectedKeyName, Dist);
}
```

### OnSearchStart

```cpp
virtual void OnSearchStart(FBehaviorTreeSearchData& SearchData)
```

Runs as the Behavior Tree begins searching down the composite branch this service is attached to.

- `SearchData`: Current Behavior Tree search context.

**Blueprint node:** Event Receive Search Start AI

**Gotcha:** Set bCallTickOnSearchStart = true in your constructor if Decorators inside the branch depend on fresh Blackboard values immediately on entry.

```cpp
UBTService_UpdateTargetDist::UBTService_UpdateTargetDist()
{
    NodeName = TEXT("Update Target Distance");
    Interval = 0.25f;
    RandomDeviation = 0.05f;
    bCallTickOnSearchStart = true;
}
```

### ScheduleNextTick

```cpp
void ScheduleNextTick(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)
```

Resets the service's interval timer using Interval and RandomDeviation.

- `OwnerComp`: Owning BehaviorTreeComponent.
- `NodeMemory`: Per-agent node memory block.

**Blueprint node:** N/A (C++ scheduler)

**Gotcha:** Only call manually if you override custom timer scheduling; normal services schedule automatically.

```cpp
Interval = 0.5f;
RandomDeviation = 0.15f; // Spreads service updates across 0.35s - 0.65s
```

### GetStaticTickIntervalDescription

```cpp
FString GetStaticTickIntervalDescription() const
```

Formats the service's tick interval and random deviation for display inside the Behavior Tree editor.

**Blueprint node:** N/A (Editor display helper)

**Gotcha:** Include this in GetStaticDescription() so designers immediately see how often the service runs.

```cpp
FString UBTService_UpdateTargetDist::GetStaticDescription() const
{
    return FString::Printf(TEXT("Update %s (%s)"), *DistanceKey.SelectedKeyName.ToString(), *GetStaticTickIntervalDescription());
}
```
