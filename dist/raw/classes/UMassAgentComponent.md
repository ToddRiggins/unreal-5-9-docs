# UMassAgentComponent — Unreal Engine 5.9 Class Reference

> Bridges a regular Unreal Actor (like the Player Character or a hero NPC) into the Mass Entity simulation so crowds can see, avoid, and react to it.

- **Module:** `MassActors` (`PublicDependencyModuleNames.Add("MassActors");`)
- **Include:** `#include "MassAgentComponent.h"`
- **Category:** Mass Entity & Large-Scale Systems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMassAgentComponent/

## Overview

UMassAgentComponent registers an existing AActor as a "puppet" entity inside Mass Entity, syncing its world transform, velocity, and capsule radius into Mass Fragments via Translators. Add it to your Player Character so thousands of Mass pedestrians automatically steer around the player without needing full actor collisions. Add "MassActors" to Build.cs.

**When to use:** Add UMassAgentComponent to Player Characters, vehicles, or high-detail hero NPCs that need to interact with (or be avoided by) Mass Entity crowds.

## Key Properties

- `EntityConfig` (`FMassEntityConfig`): Defines the Mass Traits (e.g., Agent Movement Sync, Avoidance Collider) attached to this actor.
- `bAutoRegisterInEditorMode` (`bool`): Controls whether the agent registers with Mass outside Play-in-Editor.

## Key Lifecycle Events

- `Enable() / Disable()`: Registers or unregisters the owning actor with the Mass Entity simulation at runtime.

## Core Functions

### Enable

```cpp
void Enable()
```

Activates this component and registers its owning Actor with the Mass Entity simulation.

**Blueprint node:** Enable

**Gotcha:** Ensure the component has a valid EntityConfig (or Parent Asset) with an Agent Sync trait so Mass knows what fragments to create.

```cpp
MassAgentComp->Enable();
```

### Disable

```cpp
void Disable()
```

Unregisters the Actor from Mass Entity (useful when pooling or hiding actors).

**Blueprint node:** Disable

**Gotcha:** Disabling removes the backing Mass entity handle until Enable() is called again.

```cpp
MassAgentComp->Disable();
```

### GetEntityHandle

```cpp
FMassEntityHandle GetEntityHandle() const
```

Returns the FMassEntityHandle representing this Actor inside the Mass Entity Manager.

**Blueprint node:** C++ Mass Bridge

**Gotcha:** Always verify Handle.IsSet() — the entity handle is created asynchronously once the Mass Agent Subsystem registers the component.

```cpp
const FMassEntityHandle PlayerMassHandle = MassAgentComp->GetEntityHandle();
if (PlayerMassHandle.IsSet())
{
    UE_LOG(LogTemp, Log, TEXT("Player registered in Mass: %s"), *PlayerMassHandle.DebugGetDescription());
}
```

### KillEntity

```cpp
void KillEntity(const bool bDestroyActor)
```

Destroys the backing Mass entity and optionally destroys the owning Actor as well.

- `bDestroyActor`: If true, also calls Destroy() on the owning AActor.

**Blueprint node:** Kill Entity

**Gotcha:** Use KillEntity() when an actor spawned by Mass Representation dies so Mass does not try to respawn or recycle it.

```cpp
MassAgentComp->KillEntity(/*bDestroyActor=*/true);
```
