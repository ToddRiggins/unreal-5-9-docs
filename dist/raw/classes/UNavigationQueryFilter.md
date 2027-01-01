# UNavigationQueryFilter — Unreal Engine 5.9 Class Reference

> Set of rules that changes navigation area costs or excludes areas for a particular pathfinding query.

- **Module:** `NavigationSystem` (`PublicDependencyModuleNames.Add("NavigationSystem");`)
- **Include:** `#include "NavFilters/NavigationQueryFilter.h"`
- **Category:** AI Movement Requests, Paths & Navigation Areas
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavigationQueryFilter/

## Overview

The same NavMesh can mean different things to different characters. A heavy vehicle may avoid mud, while a small scout ignores it, and a civilian may never enter a combat zone. UNavigationQueryFilter stores overrides per navigation area without changing the underlying NavMesh. Create a Blueprint or C++ subclass, configure its Areas, and pass the subclass to a movement request or a pathfinding query.

**When to use:** Use a query filter for agent-specific routing rules. Change UNavArea defaults when every agent should treat an area the same way.

## Key Properties

- `Areas` (`TArray<FNavigationFilterArea>`): Overrides for navigation areas. Each entry selects an AreaClass and can override TravelCostOverride or EnteringCostOverride, or mark the area excluded with bIsExcluded.
- `IncludeFlags` (`FNavigationFilterFlags`): Flags that navigation nodes must have to be used.
- `ExcludeFlags` (`FNavigationFilterFlags`): Flags that prevent navigation nodes from being used.
- `bInstantiateForQuerier` (`uint32`): Protected flag. When set, navigation data does not cache the filter, allowing it to be configured separately for each querier.
- `bIsMetaFilter` (`uint32`): Protected flag. When set, GetSimpleFilterForAgent determines which filter class is actually used.

## Core Functions

### GetQueryFilter

```cpp
static FSharedConstNavQueryFilter GetQueryFilter(const ANavigationData& NavData, TSubclassOf<UNavigationQueryFilter> FilterClass)
```

Returns the runtime filter for the given navigation data, creating it on first access when needed.

- `NavData`: Navigation data on which the query runs.
- `FilterClass`: Filter class to use.

**Blueprint node:** C++ only

```cpp
#include "NavFilters/NavigationQueryFilter.h"
#include "NavMesh/RecastNavMesh.h"

bool ProjectWithFilter(ARecastNavMesh* Mesh, TSubclassOf<UNavigationQueryFilter> FilterClass,
                       const FVector& Point, FVector& OutPoint)
{
    if (!Mesh) return false;
    FSharedConstNavQueryFilter Filter = UNavigationQueryFilter::GetQueryFilter(*Mesh, FilterClass);
    FNavLocation Result;
    if (!Mesh->ProjectPoint(Point, Result, FVector(100.f, 100.f, 200.f), Filter)) return false;
    OutPoint = Result.Location;
    return true;
}
```

### AddTravelCostOverride

```cpp
void AddTravelCostOverride(TSubclassOf<UNavArea> AreaClass, float TravelCost)
```

Protected helper for subclasses that adds or changes the travel-cost override for an area.

**Blueprint node:** C++ only

**Gotcha:** This helper is protected. In a Blueprint subclass, configure the same overrides through the Areas array in Class Defaults.

```cpp
#include "NavFilters/NavigationQueryFilter.h"
#include "NavigationSystem.h"
#include "NavigationPath.h"

// Inside the constructor of a UNavigationQueryFilter subclass:
// AddTravelCostOverride(UNavArea_Mud::StaticClass(), 8.f);

double MeasureFilteredRouteLength(AActor* Agent, const FVector& Goal,
                                  TSubclassOf<UNavigationQueryFilter> FilterClass)
{
    if (!Agent) return 0.0;
    UNavigationPath* Path = UNavigationSystemV1::FindPathToLocationSynchronously(
        Agent, Agent->GetActorLocation(), Goal, Agent, FilterClass);
    return Path && Path->IsValid() ? Path->GetPathLength() : 0.0;
}
```

### AddEnteringCostOverride

```cpp
void AddEnteringCostOverride(TSubclassOf<UNavArea> AreaClass, float EnteringCost)
```

Protected helper that overrides the fixed cost paid when entering an area.

**Blueprint node:** C++ only

```cpp
#include "NavFilters/NavigationQueryFilter.h"
#include "NavAreas/NavArea_Obstacle.h"

// Inside the constructor of a UNavigationQueryFilter subclass:
AddEnteringCostOverride(UNavArea_Obstacle::StaticClass(), 500.f);
```

### AddExcludedArea

```cpp
void AddExcludedArea(TSubclassOf<UNavArea> AreaClass)
```

Protected helper that prevents paths using this filter from entering an area.

**Blueprint node:** C++ only

**Gotcha:** Excluding an area can make a destination unreachable. Check UNavigationPath::IsPartial on the resulting path.

```cpp
#include "NavFilters/NavigationQueryFilter.h"
#include "NavAreas/NavArea_Obstacle.h"

// Inside the constructor of a UNavigationQueryFilter subclass:
AddExcludedArea(UNavArea_Obstacle::StaticClass());
```

### InitializeFilter

```cpp
virtual void InitializeFilter(const ANavigationData& NavData, const UObject* Querier, FNavigationQueryFilter& Filter) const
```

Protected virtual function that sets up the runtime filter for given navigation data. Override it in a C++ subclass to build a custom filter, calling Super::InitializeFilter to retain the configured behavior.

- `NavData`: Navigation data for which the filter is initialized.
- `Querier`: Object requesting the filter.
- `Filter`: Runtime filter to configure.

**Blueprint node:** C++ only

**Gotcha:** bInstantiateForQuerier prevents caching when the filter must differ for each querier.

```cpp
#include "NavFilters/NavigationQueryFilter.h"

void UScoutNavFilter::InitializeFilter(const ANavigationData& NavData, const UObject* Querier,
                                       FNavigationQueryFilter& Filter) const
{
    Super::InitializeFilter(NavData, Querier, Filter);
}
```
