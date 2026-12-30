# FMoverSimContext — Unreal Engine 5.9 Class Reference

> Context passed to Mover simulation functions, providing access to the active simulation, its owner, and rollback-aware data.

- **Module:** `Mover` (`PublicDependencyModuleNames.Add("Mover");`)
- **Include:** `#include "MoverSyncState.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FMoverSimContext/

## Overview

FMoverSimContext describes the systems supporting an active Mover simulation. In UE 5.9, layered move, movement modifier, and instant effect callbacks receive parameter structs carrying this context instead of a UMoverComponent pointer. Mover's core simulation does not assume that every simulation has an Actor owner.

**When to use:** Use it inside custom Mover modes, transitions, and modifiers to access simulation information.

## Key Properties

- `Blackboard` (`FRollbackBlackboardSimWrapper`): Rollback blackboard for simulation data.
- `Simulation` (`TObjectPtr<UMoverSimulation>`): The active Mover simulation.
- `SimulationOwner` (`TObjectPtr<UObject>`): Owner of the simulation.

## Core Functions

### UMovementUtils::GetMovingComponentSet

```cpp
static FMovingComponentSet GetMovingComponentSet(const FMoverSimContext& SimContext)
```

Retrieves the components moved by the simulation from its context.

**Blueprint node:** Get Moving Component Set

**Gotcha:** The returned set is empty when the owner has no components. Check UpdatedComponent.IsValid() before using it.

```cpp
#include "MoveLibrary/MovementUtils.h"

const FMovingComponentSet MovingComps = UMovementUtils::GetMovingComponentSet(Params.SimContext);
if (MovingComps.UpdatedComponent.IsValid())
{
    // Use MovingComps.
}
```
