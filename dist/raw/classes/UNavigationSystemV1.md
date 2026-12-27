# UNavigationSystemV1 — Unreal Engine 5.9 Class Reference

> World-level NavMesh query service for picking random reachable patrol points, projecting coordinates to the floor, and computing synchronous paths.

- **Module:** `NavigationSystem` (`PublicDependencyModuleNames.Add("NavigationSystem");`)
- **Include:** `#include "NavigationSystem.h"`
- **Category:** AI & Navigation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavigationSystemV1/

## Overview

UNavigationSystemV1 manages every NavMesh in the active UWorld. Anytime you need to pick a random reachable wander destination, snap a spawn position onto walkable ground, or inspect path length before sending an AI, you query UNavigationSystemV1::GetCurrent(GetWorld()).

**When to use:** Use UNavigationSystemV1 for spatial NavMesh queries (random patrol points, spawn projection, path cost/reachability tests). For actually moving a Pawn along a path, call AAIController::MoveToLocation/MoveToActor.

## Key Properties

- `MainNavData` (`TObjectPtr<ANavigationData>`): The default Recast NavMesh actor for the world.

## Core Functions

### GetCurrent

```cpp
static UNavigationSystemV1* GetCurrent(UWorld* World)
```

Returns the active UNavigationSystemV1 instance for the given UWorld.

- `World`: Current UWorld* (typically GetWorld()).

**Blueprint node:** Get Navigation System

**Gotcha:** Always null-check the returned pointer — worlds without navigation enabled return nullptr.

```cpp
UNavigationSystemV1* NavSys = UNavigationSystemV1::GetCurrent(GetWorld());
if (!NavSys) return;
```

### GetRandomReachablePointInRadius

```cpp
bool GetRandomReachablePointInRadius(const FVector& Origin, float Radius, FNavLocation& ResultLocation, ANavigationData* NavData = nullptr, FSharedConstNavQueryFilter QueryFilter = nullptr) const
```

Picks a random walkable NavMesh point within Radius cm that is actually reachable by walking from Origin (won't pick points across locked doors or cliffs).

- `Origin`: Center point on or near the NavMesh.
- `Radius`: Search radius in centimeters.
- `ResultLocation`: Output FNavLocation whose .Location is the chosen world point.

**Blueprint node:** Get Random Reachable Point in Radius

**Gotcha:** Prefer GetRandomReachablePointInRadius over GetRandomPointInNavigableRadius so AI does not pick unreachable rooftops or closed rooms.

```cpp
if (UNavigationSystemV1* NavSys = UNavigationSystemV1::GetCurrent(GetWorld()))
{
    FNavLocation Dest;
    if (NavSys->GetRandomReachablePointInRadius(GetActorLocation(), 900.f, Dest))
    {
        AIController->MoveToLocation(Dest.Location);
    }
}
```

### ProjectPointToNavigation

```cpp
bool ProjectPointToNavigation(const FVector& Point, FNavLocation& OutLocation, const FVector& Extent = INVALID_NAVEXTENT, const FNavAgentProperties* AgentProperties = nullptr, FSharedConstNavQueryFilter QueryFilter = nullptr) const
```

Snaps an arbitrary 3D world point onto the nearest walkable NavMesh polygon within the given search box Extent.

- `Point`: Input 3D point (e.g. a procedural loot or enemy spawn location).
- `OutLocation`: Output FNavLocation on the NavMesh.
- `Extent`: Half-size of the search box (X, Y, Z in cm).

**Blueprint node:** Project Point to Navigation

**Gotcha:** If Extent is too small vertically, points slightly above steep slopes may fail to project — pass something like FVector(150.f, 150.f, 300.f).

```cpp
FNavLocation ValidSpawn;
if (NavSys->ProjectPointToNavigation(RawSpawnPos, ValidSpawn, FVector(150.f, 150.f, 300.f)))
{
    GetWorld()->SpawnActor<AEnemyCharacter>(EnemyClass, ValidSpawn.Location, FRotator::ZeroRotator);
}
```

### FindPathToLocationSynchronously

```cpp
static UNavigationPath* FindPathToLocationSynchronously(UObject* WorldContextObject, const FVector& PathStart, const FVector& PathEnd, AActor* PathfindingContext = nullptr, TSubclassOf<UNavigationQueryFilter> FilterClass = nullptr)
```

Computes a complete NavMesh path immediately and returns a UNavigationPath you can inspect for validity, partiality, waypoints, or total path length.

- `WorldContextObject`: Any UObject with a valid World (typically this).
- `PathStart / PathEnd`: Start and goal coordinates in world space.
- `PathfindingContext`: Optional Actor/Controller whose nav agent size is used.

**Blueprint node:** Find Path to Location Synchronously

**Gotcha:** Avoid calling synchronous pathfinding for dozens of agents in the same frame — use it sparingly for UI path previews or reachability checks.

```cpp
UNavigationPath* Path = UNavigationSystemV1::FindPathToLocationSynchronously(this, StartPos, GoalPos, this);
const bool bFullyReachable = Path && Path->IsValid() && !Path->IsPartial();
```
