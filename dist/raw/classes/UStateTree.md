# UStateTree — Unreal Engine 5.9 Class Reference

> UE 5.9's unified hierarchical state machine + Behavior Tree asset — drives both individual AI/Gameplay actors and massive Mass Entity crowds.

- **Module:** `StateTreeModule` (`PublicDependencyModuleNames.Add("StateTreeModule");`)
- **Include:** `#include "StateTree.h"`
- **Category:** Mass Entity & Large-Scale Systems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStateTree/

## Overview

UStateTree is the compiled asset executed by UStateTreeComponent (for Actors/AI) and Mass StateTree processors (for thousands of Mass entities). It combines hierarchical states, enter conditions, tasks, evaluators, property bindings, and event-driven transitions in one fast, data-driven asset. Add "StateTreeModule" to Build.cs.

**When to use:** Use UStateTree as your primary modern UE 5.9 state-machine/AI asset for NPCs, Smart Objects, Mass crowd behaviors, boss phases, and interactive world puzzles.

## Key Properties

- `Schema` (`TObjectPtr<UStateTreeSchema>`): Defines which context data, tasks, and evaluators are valid in this StateTree (e.g., Actor, AI, or Mass).

## Key Lifecycle Events

- `IsReadyToRun()`: Returns true if the StateTree asset compiled cleanly and is valid for runtime execution.

## Core Functions

### IsReadyToRun

```cpp
bool IsReadyToRun() const
```

Verifies that the StateTree asset has valid compiled state data and can be started safely at runtime.

**Blueprint node:** C++ StateTree Check

**Gotcha:** Always check IsReadyToRun() before starting a dynamically swapped UStateTree asset — an uncompiled or broken asset will fail silently otherwise.

```cpp
if (CombatStateTree && CombatStateTree->IsReadyToRun())
{
    StateTreeComp->SetStateTree(CombatStateTree);
    StateTreeComp->StartLogic();
}
```

### GetSchema

```cpp
const UStateTreeSchema* GetSchema() const
```

Returns the UStateTreeSchema asset governing this StateTree (for checking whether it targets AI, Mass, or SmartObjects).

**Blueprint node:** C++ StateTree Inspection

**Gotcha:** A StateTree authored with a Mass schema cannot run on a regular Actor UStateTreeComponent, and vice versa.

```cpp
const UStateTreeSchema* Schema = CombatStateTree->GetSchema();
```

### GetDefaultParameters

```cpp
const FInstancedPropertyBag& GetDefaultParameters() const
```

Returns the root parameter property bag defining configurable inputs exposed on this StateTree asset.

**Blueprint node:** StateTree Parameters

**Gotcha:** Override per-instance parameters via FStateTreeReference on your component rather than mutating the shared UStateTree asset.

```cpp
UPROPERTY(EditAnywhere, Category="AI")
FStateTreeReference BehaviorTreeRef;
```

### GetStates

```cpp
TConstArrayView<FCompactStateTreeState> GetStates() const
```

Returns a read-only view of all compiled states inside the StateTree for debugging or automated testing.

**Blueprint node:** C++ Debug Helper

**Gotcha:** Compiled compact states are read-only at runtime; edit states via UStateTreeEditorData in editor tools.

```cpp
UE_LOG(LogTemp, Log, TEXT("StateTree %s has %d compiled states"), *CombatStateTree->GetName(), CombatStateTree->GetStates().Num());
```
