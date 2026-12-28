# FStateTreeExecutionContext — Unreal Engine 5.9 Class Reference

> Runtime context that starts, ticks, and stops a StateTree for one owner, and sends events into it.

- **Module:** `StateTreeModule` (`PublicDependencyModuleNames.Add("StateTreeModule");`)
- **Include:** `#include "StateTreeExecutionContext.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FStateTreeExecutionContext/

## Overview

A UStateTree asset is shared data. When a component runs it for a specific owner (an AI controller, actor, or Mass entity), it creates an FStateTreeExecutionContext that holds the instance data and drives execution. The context collects external data such as the owner actor and AI controller, then Start(), Tick(), and Stop() run the tree. You can also send events that trigger transitions. UStateTreeComponent and UStateTreeAIComponent create and use this context internally.

**When to use:** Use FStateTreeExecutionContext directly when running a StateTree from custom C++ code, such as a custom component, a Mass processor, or an editor test, instead of using the built-in StateTree components.

## Core Functions

### Start

```cpp
EStateTreeRunStatus Start(const FInstancedPropertyBag* InitialParameters = nullptr, int32 RandomSeed = -1)
```

Starts executing the StateTree and selects the initial state.

- `InitialParameters (const FInstancedPropertyBag*)`: Optional initial values for the tree's global parameters.
- `RandomSeed (int32)`: Seed for random transitions; -1 uses a default seed.

**Blueprint node:** C++ only (component: Start Logic)

**Gotcha:** The context must have valid context data (owner, and any required schema data) before Start().

```cpp
#include "StateTreeExecutionContext.h"

FStateTreeExecutionContext Context(*OwnerActor, *StateTreeAsset, InstanceData);
if (Context.IsValid())
{
    Context.Start();
}
```

### Tick

```cpp
EStateTreeRunStatus Tick(float DeltaTime)
```

Ticks active evaluators and tasks and evaluates transitions.

- `DeltaTime (float)`: Time since the last tick.

**Blueprint node:** C++ only

**Gotcha:** Returns Succeeded or Failed when the tree finishes; restart it if it should loop.

```cpp
const EStateTreeRunStatus Status = Context.Tick(DeltaTime);
if (Status != EStateTreeRunStatus::Running)
{
    Context.Stop();
}
```

### Stop

```cpp
EStateTreeRunStatus Stop(EStateTreeRunStatus CompletionStatus = EStateTreeRunStatus::Stopped)
```

Stops the tree and exits active states.

- `CompletionStatus (EStateTreeRunStatus)`: Status reported to exiting tasks.

**Blueprint node:** C++ only (component: Stop Logic)

**Gotcha:** Stopping calls ExitState on active tasks so they can clean up.

```cpp
Context.Stop();
```

### GetMutableEventQueue

```cpp
FStateTreeEventQueue& GetMutableEventQueue()
```

Returns the context's event queue so C++ code can add gameplay tag events that trigger event-based transitions.

**Blueprint node:** Send State Tree Event (via UStateTreeComponent)

**Gotcha:** Queued events are processed on the next tick, not immediately. From gameplay code, prefer the component's SendStateTreeEvent().

```cpp
Context.GetMutableEventQueue().SendEvent(
    OwnerActor,
    FGameplayTag::RequestGameplayTag(TEXT("AI.Event.HeardNoise")));
```
