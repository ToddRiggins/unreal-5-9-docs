# ARecastNavMesh — Unreal Engine 5.9 Class Reference

> Navigation mesh that divides walkable level geometry into tiles and answers pathfinding and navigation queries.

- **Module:** `NavigationSystem` (`PublicDependencyModuleNames.Add("NavigationSystem");`)
- **Include:** `#include "NavMesh/RecastNavMesh.h"`
- **Category:** AI Movement Requests, Paths & Navigation Areas
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ARecastNavMesh/

## Overview

ARecastNavMesh is the navigation data actor generated for ordinary walking characters. Its settings describe the size of agents that can use it, the steepest walkable slope, and the size of its tiles. At runtime, gameplay code can project a position onto the mesh, choose a random nearby point for a wandering animal, or measure how close a character is to a wall.

**When to use:** Use ARecastNavMesh when you need details of a specific NavMesh. Use UNavigationSystemV1 to obtain navigation data and to run common queries that select the appropriate data for an agent.

## Key Properties

- `AgentRadius` (`float`): Radius of the agent used when generating this NavMesh; the engine describes it as the radius of the smallest agent to traverse this mesh.
- `AgentHeight` (`float`): Height of the tallest agent that will path on this NavMesh.
- `AgentMaxSlope` (`float`): Maximum slope angle, in degrees, that an agent can walk on.
- `TileSizeUU` (`float`): Size of a single NavMesh tile in world units. The minimum is 300.
- `MinRegionArea` (`float`): Minimum region area. Smaller areas are discarded during generation.
- `NavMeshResolutionParams` (`FNavMeshResolutionParam[]`): Per-resolution settings for cell size, cell height, and maximum step height.
- `CellSize` (`float`): Deprecated property. Use NavMeshResolutionParams to configure cell size for each resolution.
- `CellHeight` (`float`): Deprecated property. Use NavMeshResolutionParams to configure cell height for each resolution.
- `AgentMaxStepHeight` (`float`): Deprecated property. Use NavMeshResolutionParams to configure maximum step height for each resolution.

## Core Functions

### ProjectPoint

```cpp
virtual bool ProjectPoint(const FVector& Point, FNavLocation& OutLocation, const FVector& Extent, FSharedConstNavQueryFilter Filter = NULL, const UObject* Querier = NULL) const override
```

Finds a point on the NavMesh near the given point, searching within the specified extent.

- `Point`: World position to project.
- `OutLocation`: Receives the projected navigation location.
- `Extent`: Half-size of the search box.

**Blueprint node:** C++ only; use Project Point to Navigation in Blueprint

```cpp
#include "NavigationSystem.h"
#include "NavMesh/RecastNavMesh.h"

bool SnapToNavMesh(UWorld* World, const FVector& Point, FVector& OutPoint)
{
    UNavigationSystemV1* Nav = UNavigationSystemV1::GetCurrent(World);
    ARecastNavMesh* Mesh = Nav ? Cast<ARecastNavMesh>(Nav->GetDefaultNavDataInstance()) : nullptr;
    if (!Mesh) return false;
    FNavLocation Result;
    if (!Mesh->ProjectPoint(Point, Result, FVector(100.f, 100.f, 250.f))) return false;
    OutPoint = Result.Location;
    return true;
}
```

### GetRandomPointInNavigableRadius

```cpp
virtual bool GetRandomPointInNavigableRadius(const FVector& Origin, float Radius, FNavLocation& OutResult, FSharedConstNavQueryFilter Filter = NULL, const UObject* Querier = NULL) const override
```

Chooses a random navigable point within a radius of an origin.

**Blueprint node:** C++ only

```cpp
#include "NavMesh/RecastNavMesh.h"

bool PickWanderPoint(ARecastNavMesh* Mesh, const FVector& Home, FVector& OutPoint)
{
    if (!Mesh) return false;
    FNavLocation Result;
    if (!Mesh->GetRandomPointInNavigableRadius(Home, 800.f, Result)) return false;
    OutPoint = Result.Location;
    return true;
}
```

### FindDistanceToWall

```cpp
FVector::FReal FindDistanceToWall(const FVector& StartLoc, FSharedConstNavQueryFilter Filter = nullptr, FVector::FReal MaxDistance = TNumericLimits<FVector::FReal>::Max(), FVector* OutClosestPointOnWall = nullptr) const
```

Finds the distance to the closest wall and optionally returns the closest point on that wall.

**Blueprint node:** C++ only

**Gotcha:** If no wall is found within MaxDistance, the function leaves OutClosestPointOnWall unchanged and the engine comment states that it returns 0.

```cpp
#include "NavMesh/RecastNavMesh.h"

bool IsNearNavMeshEdge(ARecastNavMesh* Mesh, const FVector& Position)
{
    if (!Mesh) return false;
    FVector WallPoint = FVector::ZeroVector;
    const FVector::FReal Distance = Mesh->FindDistanceToWall(Position, nullptr, 200.f, &WallPoint);
    return Distance > 0.f && Distance < 150.f;
}
```

### GetNumActiveTiles

```cpp
int32 GetNumActiveTiles() const
```

Returns the number of tiles that contain active navigation data.

**Blueprint node:** C++ only

**Gotcha:** GetNavMeshTilesCount differs because it does not restrict the count to populated tiles.

```cpp
#include "NavMesh/RecastNavMesh.h"

void LogNavMeshTiles(const ARecastNavMesh* Mesh)
{
    if (Mesh)
    {
        UE_LOG(LogTemp, Log, TEXT("NavMesh: %d active tiles, %d total"),
            Mesh->GetNumActiveTiles(), Mesh->GetNavMeshTilesCount());
    }
}
```

### FindNearestPoly

```cpp
NavNodeRef FindNearestPoly(FVector const& Loc, FVector const& Extent, FSharedConstNavQueryFilter Filter = NULL, const UObject* Querier = NULL) const
```

Returns the nearest NavMesh polygon to a location, or INVALID_NAVNODEREF if none is found.

**Blueprint node:** C++ only

```cpp
#include "NavMesh/RecastNavMesh.h"

bool GetNearbyPolygonCenter(const ARecastNavMesh* Mesh, const FVector& Position, FVector& OutCenter)
{
    if (!Mesh) return false;
    const NavNodeRef Poly = Mesh->FindNearestPoly(Position, FVector(100.f, 100.f, 200.f));
    return Poly != INVALID_NAVNODEREF && Mesh->GetPolyCenter(Poly, OutCenter);
}
```
