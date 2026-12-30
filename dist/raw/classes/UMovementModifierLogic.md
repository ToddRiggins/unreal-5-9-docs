# UMovementModifierLogic — Unreal Engine 5.9 Class Reference

> Shared behavior for Unreal Engine 5.9 Mover instanced movement modifiers, such as dashes, launches, and stance changes.

- **Module:** `Mover` (`PublicDependencyModuleNames.Add("Mover");`)
- **Include:** `#include "MovementModifierLogic.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovementModifierLogic/

## Overview

UMovementModifierLogic defines the behavior of an instanced Mover movement modifier. One logic object is shared by all activations of its type; each activation stores its own state in data derived from FMovementModifierInstancedData. Mover replicates that data and includes it in rollbacks. Implement IMoveProposer as well when the modifier should generate movement. For setup and migration steps, see the Mover: Modular Character Movement guide.

**When to use:** Use it for new Mover effects in UE 5.9, after checking whether a built-in subclass already provides the behavior. Older struct-based modifiers and layered moves remain for compatibility but receive no new features.

## Key Lifecycle Events

- `OnRegistered`: Called on the simulation thread when registration takes effect, at the start of the next simulation tick.
- `OnActivated / OnDeactivated`: Called when an activation starts and ends. Skip side effects when the reason is StateApplied, because the applied state already includes them.
- `OnPreMovement / OnPostMovement`: Called each substep before movement is generated and after movement.

## Core Functions

### SetInstancedDataType

```cpp
void SetInstancedDataType(UScriptStruct* InDataType)
```

Sets the data struct type used by this modifier logic.

**Blueprint node:** C++ only

**Gotcha:** Call this protected function from the logic class constructor so the logic knows which data to read.

```cpp
// Inside a custom UMovementModifierLogic subclass constructor:
SetInstancedDataType(FMyModifierData::StaticStruct());
```

### AccessExecutionData

```cpp
DataType& AccessExecutionData()
```

Returns the data of the activation currently being processed.

**Blueprint node:** Get Active Modifier Data, Set Active Modifier Data

**Gotcha:** Use this protected function inside an activation callback. Store per-activation values in the data, not in the shared logic object.

```cpp
// Inside a callback of a custom modifier logic:
FMyModifierData& Data = AccessExecutionData<FMyModifierData>();
```

### SupportsAsync

```cpp
virtual bool SupportsAsync()
```

Reports whether the logic's callbacks are safe to run off the game thread.

**Blueprint node:** C++ only

**Gotcha:** Async-safe callbacks must not access actors, components, or other game-thread-only objects. ChaosMover requires async support.

```cpp
#include "MovementModifierLogic.h"

const bool bAsync = ModifierLogic && ModifierLogic->SupportsAsync();
```

### CanRunAsync

```cpp
bool CanRunAsync()
```

Returns true when the logic supports asynchronous execution and no callback is dispatched to a Blueprint event.

**Blueprint node:** C++ only

**Gotcha:** A logic object with any Blueprint-implemented callback event cannot run off the game thread. UMovementModifierLogic itself is NotBlueprintable; Blueprint-only logic derives from UBlueprintMovementModifierLogic.

```cpp
const bool bCanRunAsync = ModifierLogic && ModifierLogic->CanRunAsync();
```
