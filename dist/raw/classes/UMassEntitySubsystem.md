# UMassEntitySubsystem — Unreal Engine 5.9 Class Reference

> World subsystem owning Unreal's Mass Entity (ECS) manager — simulates tens of thousands of crowd pedestrians, traffic cars, or swarm enemies in cache-friendly chunks.

- **Module:** `MassEntity` (`PublicDependencyModuleNames.Add("MassEntity");`)
- **Include:** `#include "MassEntitySubsystem.h"`
- **Category:** Mass Entity & Large-Scale Systems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMassEntitySubsystem/

## Overview

UMassEntitySubsystem exposes the FMassEntityManager for the current UWorld. Instead of spawning heavy ACharacter actors for 10,000 city pedestrians or zombie hordes, Mass stores lightweight data structs (Fragments) in contiguous archetype chunks and processes them in parallel with UMassProcessor. Add "MassEntity" to Build.cs.

**When to use:** Use Mass Entity and UMassEntitySubsystem when you need hundreds or thousands of simultaneous agents (city crowds, traffic, flocks, RTS armies, bullet-hell swarms) at 60+ FPS.

## Key Properties

- `EntityManager` (`TSharedPtr<FMassEntityManager>`): The underlying ECS database storing entity handles, archetypes, fragments, and tags.

## Key Lifecycle Events

- `GetEntityManager() / GetMutableEntityManager()`: Accesses the live FMassEntityManager for creating, querying, or destroying Mass entities.

## Core Functions

### GetMutableEntityManager

```cpp
FMassEntityManager& GetMutableEntityManager()
```

Returns a mutable reference to the FMassEntityManager so you can spawn entities, add/remove fragments, or flush deferred commands.

**Blueprint node:** C++ Mass ECS API

**Gotcha:** Never mutate entity structure (add/remove fragments or destroy entities) directly inside a parallel processor loop — queue structural changes via Context.Defer() instead!

```cpp
if (UMassEntitySubsystem* MassSub = GetWorld()->GetSubsystem<UMassEntitySubsystem>())
{
    FMassEntityManager& EntityMgr = MassSub->GetMutableEntityManager();
    const int32 ActiveArchetypes = EntityMgr.DebugGetEntityCount();
}
```

### GetEntityManager

```cpp
const FMassEntityManager& GetEntityManager() const
```

Returns a read-only reference to the FMassEntityManager for inspecting entity validity or reading fragment data safely.

**Blueprint node:** C++ Mass ECS API

**Gotcha:** Always check EntityMgr.IsEntityValid(EntityHandle) before reading fragments from a cached FMassEntityHandle.

```cpp
const FMassEntityManager& EntityMgr = MassSub->GetEntityManager();
if (EntityMgr.IsEntityValid(AgentHandle))
{
    const FTransformFragment& Xform = EntityMgr.GetFragmentDataChecked<FTransformFragment>(AgentHandle);
    const FVector AgentPos = Xform.GetTransform().GetLocation();
}
```

### GetSharedEntityManager

```cpp
TSharedRef<FMassEntityManager> GetSharedEntityManager()
```

Returns a TSharedRef to the FMassEntityManager when passing ownership or weak references to async tasks or Mass utilities.

**Blueprint node:** C++ Mass ECS API

**Gotcha:** Prefer GetMutableEntityManager() for synchronous game-thread code.

```cpp
FMassEntityManager& EntityMgr = MassSub->GetMutableEntityManager();
EntityMgr.Defer().DestroyEntity(DeadAgentHandle);
```

### OnWorldBeginPlay

```cpp
virtual void OnWorldBeginPlay(UWorld& InWorld) override
```

Lifecycle hook invoked when the world starts playing and the Mass simulation pipeline comes online.

- `InWorld`: Reference to the starting UWorld.

**Blueprint node:** Subsystem Lifecycle

**Gotcha:** Mass Entity is a plugin-backed architecture — make sure the MassEntity (and MassGameplay/MassCrowd) plugins are enabled in your .uproject.

```cpp
if (GetWorld()->GetSubsystem<UMassEntitySubsystem>())
{
    UE_LOG(LogTemp, Log, TEXT("Mass ECS is ready in this world."));
}
```
