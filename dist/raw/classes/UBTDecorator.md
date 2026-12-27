# UBTDecorator — Unreal Engine 5.9 Class Reference

> Conditional gate attached to Behavior Tree branches that allows or blocks execution—and can abort lower-priority branches reactively when conditions flip.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "BehaviorTree/BTDecorator.h"`
- **Category:** Custom AI Tasks, Senses & Dynamic Nav
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBTDecorator/

## Overview

UBTDecorator acts as an if-statement on any Behavior Tree composite or task node. Beyond simple entry checks via CalculateRawConditionValue(), Decorators support FlowAbortMode (Self, LowerPriority, Both) so an AI patrol branch can immediately abort the instant a player enters line of sight.

**When to use:** Subclass UBTDecorator for reusable C++ AI conditions—such as checking if a target is within melee range, whether ammo is low, or whether a GameplayTag is present.

## Key Properties

- `FlowAbortMode` (`TEnumAsByte<EBTFlowAbortMode::Type>`): Determines whether condition changes abort Self, LowerPriority, Both, or None.
- `bInverseCondition` (`uint32`): Flips the boolean result of CalculateRawConditionValue() right in the Behavior Tree editor.

## Key Lifecycle Events

- `CalculateRawConditionValue(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)`: Evaluates the boolean condition.
- `OnBecomeRelevant(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)`: Subscribe to delegates or Blackboard observers when the branch becomes active.

## Core Functions

### CalculateRawConditionValue

```cpp
virtual bool CalculateRawConditionValue(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory) const
```

Evaluates whether the attached Behavior Tree branch is permitted to run (before bInverseCondition is applied).

- `OwnerComp`: Running BehaviorTreeComponent.
- `NodeMemory`: Per-agent node memory block.

**Blueprint node:** Perform Condition Check AI (on BTDecorator_BlueprintBase)

**Gotcha:** Keep CalculateRawConditionValue() fast and side-effect free because it may be evaluated multiple times per branch switch.

```cpp
bool UBTDecorator_InMeleeRange::CalculateRawConditionValue(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory) const
{
    const APawn* SelfPawn = OwnerComp.GetAIOwner() ? OwnerComp.GetAIOwner()->GetPawn() : nullptr;
    const AActor* Target = Cast<AActor>(OwnerComp.GetBlackboardComponent()->GetValueAsObject(TargetKey.SelectedKeyName));
    if (!SelfPawn || !Target) return false;
    return FVector::DistSquared(SelfPawn->GetActorLocation(), Target->GetActorLocation()) <= FMath::Square(MeleeRange);
}
```

### ConditionalFlowAbort

```cpp
void ConditionalFlowAbort(UBehaviorTreeComponent& OwnerComp, EBTDecoratorAbortRequest RequestMode) const
```

Requests the Behavior Tree to re-evaluate and abort Self or LowerPriority branches when an event-driven condition changes.

- `OwnerComp`: Owning BehaviorTreeComponent.
- `RequestMode`: Whether to abort on condition passing or failing.

**Blueprint node:** Automatic on Observer Aborts setting

**Gotcha:** Calling OwnerComp.RequestExecution(this) from a delegate or TickNode triggers clean event-driven aborts without polling every frame.

```cpp
void UBTDecorator_HasTag::OnTagChanged(UBehaviorTreeComponent* OwnerComp)
{
    if (OwnerComp)
    {
        OwnerComp->RequestExecution(this);
    }
}
```

### IsInversed

```cpp
bool IsInversed() const
```

Returns true if the designer checked Inverse Condition on this decorator node in the Behavior Tree editor.

**Blueprint node:** Inverse Condition checkbox

**Gotcha:** You do not need to negate your return value inside CalculateRawConditionValue(); the engine applies bInverseCondition automatically.

```cpp
FString UBTDecorator_InMeleeRange::GetStaticDescription() const
{
    return FString::Printf(TEXT("%sWithin %.0f cm of %s"), IsInversed() ? TEXT("NOT ") : TEXT(""), MeleeRange, *TargetKey.SelectedKeyName.ToString());
}
```

### GetFlowAbortMode

```cpp
EBTFlowAbortMode::Type GetFlowAbortMode() const
```

Returns the decorator's configured abort policy (None, LowerPriority, Self, or Both).

**Blueprint node:** Observer Aborts dropdown

**Gotcha:** Only enable Observer Aborts on decorators that actually need reactive interruption; excessive ticking observers waste CPU in large AI crowds.

```cpp
void UBTDecorator_HasTag::OnBecomeRelevant(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)
{
    if (GetFlowAbortMode() != EBTFlowAbortMode::None)
    {
        BindTagDelegate(OwnerComp);
    }
}
```
