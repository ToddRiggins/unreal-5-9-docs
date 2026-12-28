# FStateTreeTaskCommonBase — Unreal Engine 5.9 Class Reference

> Base struct for built-in and custom StateTree tasks that do work while a state is active.

- **Module:** `StateTreeModule` (`PublicDependencyModuleNames.Add("StateTreeModule");`)
- **Include:** `#include "StateTreeTaskBase.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FStateTreeTaskCommonBase/

## Overview

StateTree tasks are lightweight structs, not UObjects. FStateTreeTaskCommonBase is the common base used by engine tasks and a convenient base for custom C++ tasks. A task overrides EnterState() when the state starts, Tick() while it runs, and ExitState() when it ends. Tasks return EStateTreeRunStatus to report Running, Succeeded, or Failed.

**When to use:** Derive from FStateTreeTaskCommonBase to write custom C++ tasks such as "Move to target", "Play animation", or "Wait for event". Blueprint users can derive from UStateTreeTaskBlueprintBase instead.

## Key Properties

- `bTaskEnabled` (`bool`): Whether the task is enabled.
- `TransitionHandlingPriority` (`EStateTreeTransitionPriority`): Priority used when the task requests transitions.

## Key Lifecycle Events

- `EnterState()`: Called when the state containing the task becomes active.
- `Tick()`: Called every tick while the state is active.
- `ExitState()`: Called when the state ends or the tree stops.

## Core Functions

### EnterState

```cpp
virtual EStateTreeRunStatus EnterState(FStateTreeExecutionContext& Context, const FStateTreeTransitionResult& Transition) const
```

Called when the task's state is entered. Return Running to keep ticking, or Succeeded/Failed to finish immediately.

- `Context (FStateTreeExecutionContext&)`: Execution context with instance and external data.
- `Transition (const FStateTreeTransitionResult&)`: Information about the transition that entered the state.

**Blueprint node:** C++ only (Blueprint task: Enter State)

**Gotcha:** Tasks are const; mutable per-instance data lives in the task's instance data struct.

```cpp
#include "StateTreeTaskBase.h"

USTRUCT()
struct FWaitTaskInstanceData
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere) float Duration = 2.f;
    float Elapsed = 0.f;
};

USTRUCT(meta = (DisplayName = "Wait"))
struct FStateTreeWaitTask : public FStateTreeTaskCommonBase
{
    GENERATED_BODY()
    using FInstanceDataType = FWaitTaskInstanceData;

    virtual const UStruct* GetInstanceDataType() const override { return FInstanceDataType::StaticStruct(); }

    virtual EStateTreeRunStatus EnterState(FStateTreeExecutionContext& Context, const FStateTreeTransitionResult& Transition) const override
    {
        Context.GetInstanceData<FInstanceDataType>(*this).Elapsed = 0.f;
        return EStateTreeRunStatus::Running;
    }
};
```

### Tick

```cpp
virtual EStateTreeRunStatus Tick(FStateTreeExecutionContext& Context, float DeltaTime) const
```

Called each tick while the task is running.

- `Context (FStateTreeExecutionContext&)`: Execution context.
- `DeltaTime (float)`: Frame delta time.

**Blueprint node:** C++ only (Blueprint task: Tick)

**Gotcha:** Return Succeeded when the task is done so transitions on completion can fire.

```cpp
virtual EStateTreeRunStatus Tick(FStateTreeExecutionContext& Context, float DeltaTime) const override
{
    FInstanceDataType& Data = Context.GetInstanceData<FInstanceDataType>(*this);
    Data.Elapsed += DeltaTime;
    return Data.Elapsed >= Data.Duration ? EStateTreeRunStatus::Succeeded : EStateTreeRunStatus::Running;
}
```

### ExitState

```cpp
virtual void ExitState(FStateTreeExecutionContext& Context, const FStateTreeTransitionResult& Transition) const
```

Called when the task's state is exited, for cleanup.

- `Context (FStateTreeExecutionContext&)`: Execution context.
- `Transition (const FStateTreeTransitionResult&)`: Transition information.

**Blueprint node:** C++ only (Blueprint task: Exit State)

**Gotcha:** Release claimed resources here, such as movement or animation locks.

```cpp
virtual void ExitState(FStateTreeExecutionContext& Context, const FStateTreeTransitionResult& Transition) const override
{
    // Stop any movement or effects started by this task.
}
```
