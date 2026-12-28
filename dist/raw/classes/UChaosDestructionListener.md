# UChaosDestructionListener — Unreal Engine 5.9 Class Reference

> Scene component that collects Chaos break, collision, trailing, and removal events from nearby Geometry Collections and reports them to Blueprint or C++.

- **Module:** `GeometryCollectionEngine` (`PublicDependencyModuleNames.Add("GeometryCollectionEngine");`)
- **Include:** `#include "ChaosBlueprint.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosDestructionListener/

## Overview

UChaosDestructionListener gathers destruction events from the Chaos solver and forwards them as sorted arrays. Think of it as a central event hub for breakable objects: instead of every fractured wall reporting separately, the listener collects breaks, collisions, trailing debris, and removals within its settings, sorts them (for example by size), and fires one event per type. It is useful for playing sounds, spawning particles, or scoring destruction.

**When to use:** Add a Chaos Destruction Listener component to an actor, enable the event types you care about, register Geometry Collection components if you want to limit the sources, and bind the OnChaosBreakEvent, OnChaosCollisionEvents, OnChaosTrailingEvents, or OnChaosRemovalEvents delegates.

## Key Properties

- `bIsCollisionEventListeningEnabled` (`bool`): Collect collision events.
- `bIsBreakingEventListeningEnabled` (`bool`): Collect break events.
- `bIsTrailingEventListeningEnabled` (`bool`): Collect trailing (debris) events.
- `bIsRemovalEventListeningEnabled` (`bool`): Collect removal events.
- `CollisionEventRequestSettings` (`FChaosCollisionEventRequestSettings`): Filters and sorting for collision events.

## Core Functions

### AddGeometryCollectionActor

```cpp
void AddGeometryCollectionActor(AGeometryCollectionActor* GeometryCollectionActor)
```

Limits listening to events from the given Geometry Collection actor.

- `GeometryCollectionActor (AGeometryCollectionActor*)`: Actor to listen to.

**Blueprint node:** Add Geometry Collection Actor

**Gotcha:** If no actors or components are registered, the listener can receive events from all Geometry Collections depending on its settings.

```cpp
#include "ChaosBlueprint.h"

void AMyDestructionManager::WatchWall(AGeometryCollectionActor* Wall)
{
    DestructionListener->AddGeometryCollectionActor(Wall);
}
```

### SetBreakingEventEnabled

```cpp
void SetBreakingEventEnabled(bool bIsEnabled)
```

Turns break event collection on or off.

- `bIsEnabled (bool)`: Whether to collect break events.

**Blueprint node:** Set Breaking Event Enabled

**Gotcha:** Enable only the event types you use; collecting every event has a cost in heavy destruction scenes.

```cpp
DestructionListener->SetBreakingEventEnabled(true);
DestructionListener->SetTrailingEventEnabled(false);
```

### IsEventListening

```cpp
bool IsEventListening() const
```

Returns whether any event type is currently enabled.

**Blueprint node:** Is Event Listening

**Gotcha:** Use it to skip work when the listener is idle.

```cpp
if (DestructionListener->IsEventListening())
{
    // Break events arrive through OnChaosBreakEvent.
}
```
