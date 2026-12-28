# FStateTreeEvaluatorCommonBase — Unreal Engine 5.9 Class Reference

> Base struct for StateTree evaluators that compute and expose data for tasks and conditions to bind to.

- **Module:** `StateTreeModule` (`PublicDependencyModuleNames.Add("StateTreeModule");`)
- **Include:** `#include "StateTreeEvaluatorBase.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FStateTreeEvaluatorCommonBase/

## Overview

Evaluators run while their state (or the whole tree, for global evaluators) is active and update output data, such as distance to the target or whether the AI can see the player. Tasks and conditions bind to evaluator outputs instead of recomputing the same values. FStateTreeEvaluatorCommonBase is the common base for C++ evaluators, with TreeStart(), TreeStop(), and Tick() callbacks.

**When to use:** Write a custom evaluator when several tasks or conditions need the same computed value each tick.

## Key Lifecycle Events

- `TreeStart()`: Called when the tree starts.
- `Tick()`: Called every tick while the evaluator is active.
- `TreeStop()`: Called when the tree stops.

## Core Functions

### Tick

```cpp
virtual void Tick(FStateTreeExecutionContext& Context, float DeltaTime) const
```

Updates the evaluator's output data.

- `Context (FStateTreeExecutionContext&)`: Execution context.
- `DeltaTime (float)`: Frame delta time.

**Blueprint node:** C++ only

**Gotcha:** Write results into instance data so bindings can read them.

```cpp
#include "StateTreeEvaluatorBase.h"

virtual void Tick(FStateTreeExecutionContext& Context, float DeltaTime) const override
{
    FInstanceDataType& Data = Context.GetInstanceData<FInstanceDataType>(*this);
    if (Data.TargetActor)
    {
        Data.DistanceToTarget = FVector::Dist(Data.OwnerActor->GetActorLocation(), Data.TargetActor->GetActorLocation());
    }
}
```

### TreeStart

```cpp
virtual void TreeStart(FStateTreeExecutionContext& Context) const
```

Called once when the StateTree starts, to initialize evaluator data.

- `Context (FStateTreeExecutionContext&)`: Execution context.

**Blueprint node:** C++ only

**Gotcha:** Cache references here rather than looking them up every tick.

```cpp
virtual void TreeStart(FStateTreeExecutionContext& Context) const override
{
    Context.GetInstanceData<FInstanceDataType>(*this).DistanceToTarget = 0.f;
}
```
