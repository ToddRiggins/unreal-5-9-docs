# FNavAgentProperties — Unreal Engine 5.9 Class Reference

> Size, movement capabilities, and preferred navigation data of a character that uses navigation.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "AI/Navigation/NavigationTypes.h"`
- **Category:** AI Movement Requests, Paths & Navigation Areas
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FNavAgentProperties/

## Overview

FNavAgentProperties describes an agent to the navigation system. Its radius and height help the system choose suitable navigation data, so a large monster and a small human can use different NavMeshes. Inherited movement flags say whether the agent can walk, jump, swim, or fly. Pass these properties to UNavigationSystemV1 when a navigation query must match a particular character.

**When to use:** Use FNavAgentProperties to describe an individual agent or query. Use ARecastNavMesh settings to control how a NavMesh itself is generated.

## Key Properties

- `AgentRadius` (`float`): Radius, in centimeters, of the capsule used for navigation and pathfinding.
- `AgentHeight` (`float`): Total height, in centimeters, of the capsule used for navigation and pathfinding.
- `AgentStepHeight` (`float`): Step height for this agent. A value of -1 uses the default from the navigation data configuration.
- `PreferredNavData` (`FSoftClassPath`): Preferred navigation data class. Null means any navigation data.
- `NavWalkingSearchHeightScale` (`float`): Scale applied to the height of the bounds searched when projecting onto the NavMesh during nav walking.
- `bCanWalk` (`uint8`): Inherited flag indicating that the agent can walk or move on the ground.
- `bCanSwim` (`uint8`): Inherited flag indicating that the agent can swim.
- `bCanFly` (`uint8`): Inherited flag indicating that the agent can fly. By default, the agent can use only navigation data with a matching flying capability.

## Core Functions

### FNavAgentProperties

```cpp
FNavAgentProperties(float Radius = -1.f, float Height = -1.f)
```

Creates agent properties with the given radius and height. The default values of -1 produce an invalid description until dimensions are set.

**Blueprint node:** Make Nav Agent Properties

```cpp
#include "AI/Navigation/NavigationTypes.h"
#include "NavigationSystem.h"

ANavigationData* FindMonsterNavData(UWorld* World)
{
    UNavigationSystemV1* Nav = UNavigationSystemV1::GetCurrent(World);
    if (!Nav) return nullptr;
    FNavAgentProperties Monster(90.f, 260.f);
    Monster.bCanWalk = true;
    return Nav->GetNavDataForProps(Monster);
}
```

### IsValid

```cpp
inline bool IsValid() const
```

Returns true if both AgentRadius and AgentHeight are greater than or equal to zero.

**Blueprint node:** C++ only

```cpp
#include "AI/Navigation/NavigationTypes.h"

void LogAgent(const FNavAgentProperties& Agent)
{
    UE_LOG(LogTemp, Log, TEXT("Agent valid=%d radius=%.1f height=%.1f"),
        Agent.IsValid(), Agent.AgentRadius, Agent.AgentHeight);
}
```

### UpdateWithCollisionComponent

```cpp
void UpdateWithCollisionComponent(class UShapeComponent* CollisionComponent)
```

Updates the agent properties from a collision shape component.

- `CollisionComponent`: Shape component whose dimensions describe the agent.

**Blueprint node:** C++ only

```cpp
#include "AI/Navigation/NavigationTypes.h"
#include "Components/CapsuleComponent.h"

FNavAgentProperties MakeAgentFromCapsule(UCapsuleComponent* Capsule)
{
    FNavAgentProperties Agent;
    if (Capsule)
    {
        Agent.UpdateWithCollisionComponent(Capsule);
        Agent.bCanWalk = true;
    }
    return Agent;
}
```

### HasStepHeightOverride

```cpp
inline bool HasStepHeightOverride() const
```

Returns true if AgentStepHeight is zero or greater, meaning this agent overrides the default step height.

**Blueprint node:** C++ only

```cpp
#include "AI/Navigation/NavigationTypes.h"

float GetEffectiveStepHeight(const FNavAgentProperties& Agent, float DefaultStepHeight)
{
    return Agent.HasStepHeightOverride() ? Agent.AgentStepHeight : DefaultStepHeight;
}
```

### IsEquivalent

```cpp
inline bool IsEquivalent(const FNavAgentProperties& Other, float Precision = 5.f) const
```

Compares two agent descriptions, allowing a tolerance in their dimensions and requiring matching navigation data.

**Blueprint node:** C++ only

```cpp
#include "AI/Navigation/NavigationTypes.h"

bool SameNavigationSize(const FNavAgentProperties& A, const FNavAgentProperties& B)
{
    return A.IsEquivalent(B, 5.f);
}
```

### IsNavDataMatching

```cpp
bool IsNavDataMatching(const FNavAgentProperties& Other) const
```

Checks whether the navigation data requirements of two agent descriptions match.

**Blueprint node:** C++ only

```cpp
#include "AI/Navigation/NavigationTypes.h"

bool CanShareNavData(const FNavAgentProperties& Agent, const FNavAgentProperties& MeshAgent)
{
    return Agent.IsNavDataMatching(MeshAgent);
}
```
