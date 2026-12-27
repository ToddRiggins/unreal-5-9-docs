# UBlackboardComponent — Unreal Engine 5.9 Class Reference

> Typed key-value memory store that Behavior Trees, AI controllers, and perception systems read and write to coordinate AI state.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "BehaviorTree/BlackboardComponent.h"`
- **Category:** AI & Navigation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlackboardComponent/

## Overview

UBlackboardComponent acts as an AI agent's short-term memory. Instead of coupling Behavior Tree tasks directly to your C++ Enemy class, your AIController writes facts like TargetActor, LastKnownLocation, or bIsAlerted into the Blackboard, and Behavior Tree decorators react automatically the instant a key changes.

**When to use:** Use UBlackboardComponent alongside Behavior Trees whenever AI state needs to drive decorator aborts or be shared across BT tasks and services. If you use StateTrees instead of Behavior Trees, prefer StateTree Parameters and Evaluators.

## Key Properties

- `BlackboardAsset` (`TObjectPtr<UBlackboardData>`): The UBlackboardData asset defining valid key names and their types.

## Core Functions

### SetValueAsObject / GetValueAsObject

```cpp
void SetValueAsObject(const FName& KeyName, UObject* ObjectValue)
```

Stores or retrieves a UObject/AActor reference (such as the current TargetActor) under KeyName.

- `KeyName`: Exact FName of the Object key defined in your Blackboard asset.
- `ObjectValue`: Pointer to store (must match the key's Base Class filter, or nullptr to clear).

**Blueprint node:** Set Value as Object / Get Value as Object

**Gotcha:** If KeyName has a typo or the wrong type in the Blackboard asset, SetValueAsObject silently does nothing — define static const FName constants in a shared header.

```cpp
static const FName BB_TargetActor(TEXT("TargetActor"));
if (UBlackboardComponent* BB = GetBlackboardComponent())
{
    BB->SetValueAsObject(BB_TargetActor, SpottedActor);
}
```

### SetValueAsVector / GetValueAsVector

```cpp
void SetValueAsVector(const FName& KeyName, FVector VectorValue)
```

Writes or reads a world-space FVector key (such as PatrolPoint or LastHeardLocation).

- `KeyName`: Name of the Vector key in the Blackboard asset.
- `VectorValue`: 3D world coordinate to store.

**Blueprint node:** Set Value as Vector / Get Value as Vector

**Gotcha:** An unset Vector key returns FAISystem::InvalidLocation — check IsVectorValueSet(KeyName) before moving to it.

```cpp
static const FName BB_LastKnownPos(TEXT("LastKnownLocation"));
BB->SetValueAsVector(BB_LastKnownPos, TargetActor->GetActorLocation());
```

### SetValueAsBool / GetValueAsBool

```cpp
void SetValueAsBool(const FName& KeyName, bool BoolValue)
```

Writes or reads a boolean flag (such as bHasLineOfSight or bInAttackRange).

- `KeyName`: Name of the Bool key.
- `BoolValue`: True or false state.

**Blueprint node:** Set Value as Bool / Get Value as Bool

**Gotcha:** Changing a Bool key immediately notifies any Behavior Tree Blackboard decorator observing that key.

```cpp
BB->SetValueAsBool(FName("bIsAlerted"), true);
```

### ClearValue

```cpp
void ClearValue(const FName& KeyName)
```

Resets a Blackboard key back to its unset/invalid state so "Is Set" decorators fail cleanly.

- `KeyName`: Name of the key to clear.

**Blueprint node:** Clear Value

**Gotcha:** Prefer ClearValue() over setting a Vector to FVector::ZeroVector — otherwise the AI may walk to the world origin (0,0,0)!

```cpp
BB->ClearValue(FName("TargetActor"));
```
