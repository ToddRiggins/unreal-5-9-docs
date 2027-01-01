# UNavArea — Unreal Engine 5.9 Class Reference

> Definition of a type of navigation surface, including how costly it is to enter and travel through.

- **Module:** `NavigationSystem` (`PublicDependencyModuleNames.Add("NavigationSystem");`)
- **Include:** `#include "NavAreas/NavArea.h"`
- **Category:** AI Movement Requests, Paths & Navigation Areas
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavArea/

## Overview

Navigation areas let level designers label parts of the NavMesh, such as roads, mud, or hazardous ground. Pathfinding multiplies travel distance by DefaultCost and can add a fixed cost when entering the area. Apply an area with a UNavModifierComponent or a Nav Modifier Volume. Built-in subclasses include UNavArea_Default for regular ground, UNavArea_Obstacle for high-cost ground, and UNavArea_Null for areas that cannot be traversed.

**When to use:** Use UNavArea to define costs shared by all agents. Use UNavigationQueryFilter to change those costs or exclude areas for a particular kind of agent.

## Key Properties

- `DefaultCost` (`float`): Multiplier applied to the distance traveled through this area.
- `FixedAreaEnteringCost` (`float`): Protected fixed cost added when a path enters the area. Read it with GetFixedAreaEnteringCost().
- `DrawColor` (`FColor`): Color of this area in the navigation debug view.
- `SupportedAgents` (`FNavAgentSelector`): Restricts the area to selected navigation agents.
- `AreaFlags` (`uint16`): Protected flags applied to navigation data together with the area identifier.

## Core Functions

### GetFixedAreaEnteringCost

```cpp
virtual float GetFixedAreaEnteringCost()
```

Returns the fixed cost of entering this area.

**Blueprint node:** C++ only

```cpp
#include "NavAreas/NavArea.h"

float ReadAreaEntryCost(TSubclassOf<UNavArea> AreaClass)
{
    UNavArea* Defaults = AreaClass ? AreaClass->GetDefaultObject<UNavArea>() : nullptr;
    return Defaults ? Defaults->GetFixedAreaEnteringCost() : 0.f;
}
```

### HasFlags

```cpp
inline bool HasFlags(uint16 InFlags) const
```

Returns true if the area has at least one of the given flags.

**Blueprint node:** C++ only

```cpp
#include "NavAreas/NavArea.h"

bool AreaMatchesFlags(const UNavArea* Area, uint16 Flags)
{
    return Area && Area->HasFlags(Flags);
}
```

### IsSupportingAgent

```cpp
inline bool IsSupportingAgent(int32 AgentIndex) const
```

Returns whether the area supports the navigation agent with the given index.

**Blueprint node:** C++ only

```cpp
#include "NavAreas/NavArea.h"

bool SupportsGuard(const UNavArea* Area, int32 GuardAgentIndex)
{
    return Area && Area->IsSupportingAgent(GuardAgentIndex);
}
```

### GetColor

```cpp
static FColor GetColor(UClass* AreaDefinitionClass)
```

Returns the debug color declared for an area class.

**Blueprint node:** C++ only

```cpp
#include "NavAreas/NavArea.h"
#include "NavAreas/NavArea_Obstacle.h"

FColor GetObstacleAreaColor()
{
    return UNavArea::GetColor(UNavArea_Obstacle::StaticClass());
}
```

### CopyFrom

```cpp
virtual void CopyFrom(TSubclassOf<UNavArea> AreaClass)
```

Copies properties from another navigation area class.

**Blueprint node:** C++ only

```cpp
#include "NavAreas/NavArea.h"
#include "NavModifierComponent.h"
#include "NavAreas/NavArea_Default.h"
#include "NavAreas/NavArea_Obstacle.h"

void CopyAreaDefaults(UNavArea* Area, TSubclassOf<UNavArea> Source)
{
    if (Area && Source)
    {
        Area->CopyFrom(Source);
    }
}

void MakeDoorwayCostly(UNavModifierComponent* DoorModifier, bool bCostly)
{
    if (DoorModifier)
    {
        if (bCostly)
        {
            DoorModifier->SetAreaClass(UNavArea_Obstacle::StaticClass());
        }
        else
        {
            DoorModifier->SetAreaClass(UNavArea_Default::StaticClass());
        }
    }
}
```
