# FAIMoveRequest — Unreal Engine 5.9 Class Reference

> Description of an AI movement request: where to go, how close to get, and which pathfinding rules to follow.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "AITypes.h"`
- **Category:** AI Movement Requests, Paths & Navigation Areas
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAIMoveRequest/

## Overview

FAIMoveRequest describes a move toward either a world location or an actor. Its setter functions return the request itself, so calls can be chained before passing the request to AAIController::MoveTo. A melee enemy can chase the player and stop within attack range, while an archer can back away while strafing and facing its target.

**When to use:** Use FAIMoveRequest when you need control over pathfinding options. Use AAIController::MoveToLocation or MoveToActor, or UAIBlueprintHelperLibrary::SimpleMoveToLocation, for simpler moves.

## Key Properties

- `GoalActor` (`TWeakObjectPtr<AActor>`): Protected weak reference to the actor being pursued. Read it with GetGoalActor().
- `GoalLocation` (`FVector`): Protected destination when moving to a fixed location.
- `AcceptanceRadius` (`float`): Protected distance to the goal at which the move counts as complete.
- `bUsePathfinding` (`uint32`): Protected flag. When disabled, the request uses a direct path between the two points.
- `bAllowPartialPath` (`uint32`): Protected flag allowing a path that goes toward the goal without fully reaching it.
- `bProjectGoalOnNavigation` (`uint32`): Protected flag that projects the goal location onto navigation data before use.
- `bCanStrafe` (`uint32`): Protected flag that keeps the focal point at the move goal while moving.
- `FilterClass` (`TSubclassOf<UNavigationQueryFilter>`): Protected navigation filter used to calculate the path.

## Core Functions

### FAIMoveRequest

```cpp
FAIMoveRequest(const AActor* InGoalActor)
FAIMoveRequest(const FVector& InGoalLocation)
```

Creates a request to move toward an actor or toward a fixed location. The default constructor creates an uninitialized request.

**Blueprint node:** C++ only

```cpp
#include "AIController.h"
#include "AITypes.h"

void SendGuardToPost(AAIController* Guard, const FVector& Post)
{
    if (!Guard) return;
    FAIMoveRequest Request(Post);
    Request.SetAcceptanceRadius(50.f).SetProjectGoalLocation(true);
    Guard->MoveTo(Request);
}
```

### SetAcceptanceRadius

```cpp
FAIMoveRequest& SetAcceptanceRadius(float Radius)
```

Sets how close the agent must get to the destination for the movement to finish.

- `Radius`: Arrival distance in centimeters.

**Blueprint node:** C++ only

**Gotcha:** SetReachTestIncludesAgentRadius and SetReachTestIncludesGoalRadius add the agent’s and goal’s radii to the arrival test. Take that into account when choosing the distance.

```cpp
#include "AIController.h"
#include "AITypes.h"

void ChasePlayer(AAIController* Enemy, const AActor* Player)
{
    if (!Enemy || !Player) return;
    FAIMoveRequest Request(Player);
    Request.SetAcceptanceRadius(120.f)
           .SetReachTestIncludesAgentRadius(true)
           .SetReachTestIncludesGoalRadius(true);
    Enemy->MoveTo(Request);
}
```

### SetCanStrafe

```cpp
FAIMoveRequest& SetCanStrafe(bool bStrafe)
```

Controls whether the agent keeps its focal point at the move goal while moving.

**Blueprint node:** C++ only

```cpp
#include "AIController.h"
#include "AITypes.h"

void ApproachFacingTarget(AAIController* Archer, const AActor* Player)
{
    if (!Archer || !Player) return;
    FAIMoveRequest Request(Player);
    Request.SetCanStrafe(true).SetAcceptanceRadius(600.f);
    Archer->MoveTo(Request);
}
```

### SetAllowPartialPath

```cpp
FAIMoveRequest& SetAllowPartialPath(bool bAllowPartial)
```

Controls whether the AI may follow an incomplete path that leads toward an unreachable goal.

**Blueprint node:** C++ only

```cpp
#include "AIController.h"
#include "AITypes.h"

void MoveOnlyIfReachable(AAIController* Guard, const FVector& DoorLocation)
{
    if (!Guard) return;
    FAIMoveRequest Request(DoorLocation);
    Request.SetAllowPartialPath(false);
    Guard->MoveTo(Request);
}
```

### SetNavigationFilter

```cpp
FAIMoveRequest& SetNavigationFilter(TSubclassOf<UNavigationQueryFilter> Filter)
```

Chooses the navigation query filter for this move, allowing different characters to prefer or avoid different areas.

**Blueprint node:** C++ only

```cpp
#include "AIController.h"
#include "AITypes.h"
#include "NavFilters/NavigationQueryFilter.h"

void MoveWithFilter(AAIController* Guard, const FVector& Goal, TSubclassOf<UNavigationQueryFilter> Filter)
{
    if (!Guard) return;
    FAIMoveRequest Request(Goal);
    Request.SetNavigationFilter(Filter);
    Guard->MoveTo(Request);
}
```

### IsValid

```cpp
bool IsValid() const
```

Returns true if the request has been initialized and, for an actor request, the goal actor is still valid.

**Blueprint node:** C++ only

```cpp
#include "AITypes.h"

FVector ReadDestination(const FAIMoveRequest& Request, const FVector& Fallback)
{
    return Request.IsValid() ? Request.GetDestination() : Fallback;
}
```
