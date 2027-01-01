# UNavigationPath — Unreal Engine 5.9 Class Reference

> Object representing a calculated navigation path, with its world-space points, length, cost, and validity.

- **Module:** `NavigationSystem` (`PublicDependencyModuleNames.Add("NavigationSystem");`)
- **Include:** `#include "NavigationPath.h"`
- **Category:** AI Movement Requests, Paths & Navigation Areas
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavigationPath/

## Overview

UNavigationSystemV1 returns a UNavigationPath from functions such as FindPathToLocationSynchronously. PathPoints lists the corners of the route. A squad leader can compare path lengths to choose the closer of two exits, and a HUD can reject a partial path that does not reach the destination. The path can also report changes through PathUpdatedNotifier.

**When to use:** Use UNavigationPath to calculate or inspect a route before moving. Use AAIController to make a character actually walk along a route.

## Key Properties

- `PathPoints` (`TArray<FVector>`): World-space points along the path.
- `PathUpdatedNotifier` (`FOnNavigationPathUpdated`): Dynamic multicast delegate broadcast when the path changes, with the affected path and the path event.
- `RecalculateOnInvalidation` (`ENavigationOptionFlag`): Whether the path requests recalculation when underlying navigation changes invalidate it.
- `SharedPath` (`FNavPathSharedPtr`): Protected shared reference to the underlying native navigation path. Read it with GetPath().

## Core Functions

### IsValid

```cpp
bool IsValid() const
```

Returns whether this path is valid.

**Blueprint node:** Is Valid

**Gotcha:** Check both that the returned pointer is non-null and that IsValid() is true.

```cpp
#include "NavigationSystem.h"
#include "NavigationPath.h"

UNavigationPath* FindRoute(AActor* Enemy, const FVector& Goal)
{
    if (!Enemy) return nullptr;
    UNavigationPath* Path = UNavigationSystemV1::FindPathToLocationSynchronously(
        Enemy, Enemy->GetActorLocation(), Goal, Enemy);
    return Path && Path->IsValid() ? Path : nullptr;
}
```

### IsPartial

```cpp
bool IsPartial() const
```

Returns true if the path leads toward the destination but does not reach it.

**Blueprint node:** Is Partial

**Gotcha:** A partial path can still be valid. Check IsPartial separately when the character must reach the exact goal.

```cpp
#include "NavigationPath.h"

bool CanReachExit(const UNavigationPath* Path)
{
    return Path && Path->IsValid() && !Path->IsPartial();
}
```

### GetPathLength

```cpp
double GetPathLength() const
```

Returns the length of the path.

**Blueprint node:** Get Path Length

**Gotcha:** Path length measures travel around obstacles, so it is usually longer than the straight-line distance.

```cpp
#include "NavigationPath.h"

double DistanceAlongPath(const UNavigationPath* Path)
{
    return Path && Path->IsValid() ? Path->GetPathLength() : TNumericLimits<double>::Max();
}
```

### GetLengthFromPosition

```cpp
double GetLengthFromPosition(FVector Position, int32 NextPathPointIndex) const
```

Returns the remaining path length from a position, including the distance from that position to the next path point.

- `Position`: Current position of the character.
- `NextPathPointIndex`: Index of the next point in PathPoints.

**Blueprint node:** Get Length from Position

```cpp
#include "NavigationPath.h"

double RemainingRoute(const UNavigationPath* Path, const FVector& Position, int32 NextIndex)
{
    if (!Path || !Path->IsValid() || !Path->PathPoints.IsValidIndex(NextIndex)) return 0.0;
    return Path->GetLengthFromPosition(Position, NextIndex);
}
```

### GetPathCost

```cpp
double GetPathCost() const
```

Returns the navigation cost of the path, which includes the costs assigned to the navigation areas it crosses.

**Blueprint node:** Get Path Cost

```cpp
#include "NavigationPath.h"

const UNavigationPath* ChooseCheaperRoute(const UNavigationPath* A, const UNavigationPath* B)
{
    const bool bA = A && A->IsValid() && !A->IsPartial();
    const bool bB = B && B->IsValid() && !B->IsPartial();
    if (!bA) return bB ? B : nullptr;
    if (!bB) return A;
    return A->GetPathCost() <= B->GetPathCost() ? A : B;
}
```

### EnableDebugDrawing

```cpp
void EnableDebugDrawing(bool bShouldDrawDebugData, FLinearColor PathColor = FLinearColor::White)
```

Turns debug drawing of this path on or off and sets its color.

**Blueprint node:** Enable Debug Drawing

```cpp
#include "NavigationPath.h"

void ShowPatrolRoute(UNavigationPath* Path, bool bShow)
{
    if (Path)
    {
        Path->EnableDebugDrawing(bShow, FLinearColor::Green);
    }
}
```

### EnableRecalculationOnInvalidation

```cpp
void EnableRecalculationOnInvalidation(ENavigationOptionFlag DoRecalculation)
```

Sets whether the path requests a new calculation if changes to the navigation data invalidate it.

**Blueprint node:** Enable Recalculation on Invalidation

```cpp
#include "NavigationPath.h"

void KeepRouteUpdated(UNavigationPath* Path)
{
    if (Path)
    {
        Path->EnableRecalculationOnInvalidation(ENavigationOptionFlag::Enable);
    }
}
```
