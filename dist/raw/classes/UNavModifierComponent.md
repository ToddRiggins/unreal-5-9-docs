# UNavModifierComponent — Unreal Engine 5.9 Class Reference

> Component that stamps a custom NavArea cost (Obstacle, Null/Blocked, Swamp, Hazard) onto the NavMesh around doors, traps, fire pools, or barricades.

- **Module:** `NavigationSystem` (`PublicDependencyModuleNames.Add("NavigationSystem");`)
- **Include:** `#include "NavModifierComponent.h"`
- **Category:** Custom AI Tasks, Senses & Dynamic Nav
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavModifierComponent/

## Overview

UNavModifierComponent marks a region of the NavMesh with a specific UNavArea class—such as UNavArea_Null to block AI completely behind a locked door, or a custom UNavArea_Hazard with high travel cost so AI steer around fire puddles unless forced through. With Dynamic Modifiers Only enabled on the NavMesh, runtime swaps are super fast.

**When to use:** Attach UNavModifierComponent to locked doors, destructible barricades, fire/acid hazards, mud patches, or dynamic cover props to steer AI cleanly.

## Key Properties

- `AreaClass` (`TSubclassOf<UNavArea>`): NavArea class stamped onto the NavMesh (e.g. UNavArea_Null, UNavArea_Obstacle, or custom hazard area).
- `FailsafeExtent` (`FVector`): Box half-extent used when the owning actor has no colliding primitive components.
- `bIncludeAgentHeight` (`uint8`): Expands the modifier vertically to cover the agent's full capsule height.

## Key Lifecycle Events

- `CalcAndCacheBounds()`: Computes the world bounding box stamped into the NavMesh.

## Core Functions

### SetAreaClass

```cpp
void SetAreaClass(TSubclassOf<UNavArea> NewAreaClass)
```

Swaps the NavArea class at runtime and marks the overlapping NavMesh tiles dirty so AI immediately re-route.

- `NewAreaClass`: New UNavArea subclass (e.g. UNavArea_Default when a door unlocks, UNavArea_Null when locked).

**Blueprint node:** Set Area Class

**Gotcha:** Set RecastNavMesh Runtime Generation to 'Dynamic Modifiers Only' (or 'Dynamic') in Project Settings, otherwise runtime SetAreaClass() calls have no effect.

```cpp
void AMyDoorActor::SetDoorLocked(bool bLocked)
{
    bIsLocked = bLocked;
    NavModifier->SetAreaClass(bLocked ? UNavArea_Null::StaticClass() : UNavArea_Default::StaticClass());
}
```

### RefreshNavigationModifiers

```cpp
void RefreshNavigationModifiers()
```

Recomputes cached bounds and pushes an updated navigation modifier entry to UNavigationSystemV1 after resizing or moving the actor.

**Blueprint node:** Refresh Navigation Modifiers

**Gotcha:** Call RefreshNavigationModifiers() after dynamically scaling a fire hazard or expanding a barricade mesh.

```cpp
void AFireHazard::SetRadius(float NewRadius)
{
    NavModifier->FailsafeExtent = FVector(NewRadius, NewRadius, 120.0f);
    NavModifier->RefreshNavigationModifiers();
}
```

### SetNavigationRelevancy

```cpp
void SetNavigationRelevancy(bool bRelevant)
```

Turns the modifier's effect on the NavMesh completely on or off without destroying the component.

- `bRelevant`: True to affect the NavMesh; false to ignore.

**Blueprint node:** Set Navigation Relevancy

**Gotcha:** Turning off relevancy when a hazard extinguishes is cleaner than leaving a UNavArea_Default stamp behind.

```cpp
NavModifier->SetNavigationRelevancy(false);
```

### GetNavigationBounds

```cpp
virtual FBox GetNavigationBounds() const override
```

Returns the world-space FBox currently being stamped onto the NavMesh.

**Blueprint node:** N/A (C++ debug/query)

**Gotcha:** Press 'P' in the viewport (or run 'show Navigation') to visualize NavModifier colors live—red for Null, custom colors for hazard areas.

```cpp
const FBox Bounds = NavModifier->GetNavigationBounds();
DrawDebugBox(GetWorld(), Bounds.GetCenter(), Bounds.GetExtent(), FColor::Red, false, 2.0f);
```
