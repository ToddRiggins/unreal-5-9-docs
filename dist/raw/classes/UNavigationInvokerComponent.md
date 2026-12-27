# UNavigationInvokerComponent — Unreal Engine 5.9 Class Reference

> Streaming navmesh generator component that dynamically builds NavMesh tiles only around active players and AI in large open worlds.

- **Module:** `NavigationSystem` (`PublicDependencyModuleNames.Add("NavigationSystem");`)
- **Include:** `#include "NavigationInvokerComponent.h"`
- **Category:** Custom AI Tasks, Senses & Dynamic Nav
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavigationInvokerComponent/

## Overview

Baking a static NavMesh across a multi-kilometer open world consumes gigabytes of memory and takes forever to rebuild. Enabling 'Generate Navigation Only Around Navigation Invokers' in Project Settings and attaching UNavigationInvokerComponent to players and active AI dynamically generates navmesh tiles within TileGenerationRadius and evicts them outside TileRemovalRadius.

**When to use:** Attach UNavigationInvokerComponent to players, AI characters, or dynamic encounter spawners in World Partition open worlds or procedurally generated levels.

## Key Properties

- `TileGenerationRadius` (`float`): Radius in cm around this actor within which NavMesh tiles are generated (default 3000).
- `TileRemovalRadius` (`float`): Radius in cm beyond which generated tiles are evicted when no other invoker overlaps them (default 5000).
- `SupportedAgents` (`FNavAgentSelector`): Which NavMesh agent sizes this invoker generates tiles for.

## Key Lifecycle Events

- `Activate()`: Registers the owning actor with UNavigationSystemV1 as a live navigation invoker.
- `Deactivate()`: Unregisters the invoker so tiles around it can be freed.

## Core Functions

### SetGenerationRadii

```cpp
void SetGenerationRadii(const float GenerationRadius, const float RemovalRadius)
```

Configures the inner generation radius and outer eviction radius in centimeters.

- `GenerationRadius`: Radius around the actor where navmesh tiles are built.
- `RemovalRadius`: Larger radius beyond which tiles are removed (must exceed GenerationRadius to avoid thrashing).

**Blueprint node:** Set Generation Radii

**Gotcha:** Always keep RemovalRadius significantly larger than GenerationRadius (e.g. 3500 vs 5500) so moving back and forth does not constantly rebuild and discard tiles.

```cpp
NavInvoker = CreateDefaultSubobject<UNavigationInvokerComponent>(TEXT("NavInvoker"));
NavInvoker->SetGenerationRadii(3500.0f, 5500.0f);
```

### RegisterWithNavigationSystem

```cpp
void RegisterWithNavigationSystem(UNavigationSystemV1& NavSys)
```

Explicitly registers this invoker with the world's navigation system (called automatically on Activate).

- `NavSys`: Active UNavigationSystemV1 reference.

**Blueprint node:** Automatic when component is active

**Gotcha:** Remember to enable Project Settings -> Navigation System -> Generate Navigation Only Around Navigation Invokers AND set RecastNavMesh Runtime Generation to Dynamic.

```cpp
void AMyOpenWorldAI::SetAISleeping(bool bSleep)
{
    NavInvoker->SetActive(!bSleep);
}
```

### GetGenerationRadius

```cpp
float GetGenerationRadius() const
```

Returns the current tile generation radius in centimeters.

**Blueprint node:** Get Generation Radius

**Gotcha:** Ensure GenerationRadius is larger than your AI's patrol or combat engagement distance so paths never terminate at an ungenerated tile edge.

```cpp
const float SafePatrolRadius = NavInvoker->GetGenerationRadius() * 0.75f;
```

### GetRemovalRadius

```cpp
float GetRemovalRadius() const
```

Returns the current tile eviction radius in centimeters.

**Blueprint node:** Get Removal Radius

**Gotcha:** In multiplayer, attach Navigation Invokers to every player character on the server so AI around each player have valid navmesh.

```cpp
void AMyHero::OnMountVehicle()
{
    NavInvoker->SetGenerationRadii(6000.0f, 9000.0f);
}
```
