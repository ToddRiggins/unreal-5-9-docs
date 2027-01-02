# FDetachmentTransformRules — Unreal Engine 5.9 Class Reference

> Rules that determine the transform of an actor or component when it separates from its parent.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/EngineTypes.h"`
- **Category:** Actor Spawning, Attachment, Timers & Levels
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FDetachmentTransformRules/

## Overview

FDetachmentTransformRules controls what happens when a child is detached. A dropped sword should normally remain where the character released it, which means keeping its world transform. The structure also controls whether Unreal calls Modify on the affected components, which records changes for editor transactions.

**When to use:** Use FDetachmentTransformRules with AActor::DetachFromActor or USceneComponent::DetachFromComponent.

## Key Properties

- `LocationRule` (`EDetachmentRule`): How to handle location: KeepRelative or KeepWorld.
- `RotationRule` (`EDetachmentRule`): How to handle rotation: KeepRelative or KeepWorld.
- `ScaleRule` (`EDetachmentRule`): How to handle scale: KeepRelative or KeepWorld.
- `bCallModify` (`bool`): Whether to call Modify on the components involved in the detachment.
- `KeepWorldTransform` (`FDetachmentTransformRules`): Static preset that preserves the world transform when detaching.
- `KeepRelativeTransform` (`FDetachmentTransformRules`): Static preset that retains the current relative transform when detaching.

## Core Functions

### FDetachmentTransformRules

```cpp
FDetachmentTransformRules(EDetachmentRule InRule, bool bInCallModify)
```

Creates detachment rules with the same behavior for location, rotation, and scale.

**Blueprint node:** Detach From Actor

**Gotcha:** KeepRelative can make an object jump when it loses its parent, because the same relative values are then interpreted without that parent. Use KeepWorld to leave a dropped item in place.

```cpp
#include "GameFramework/Actor.h"
#include "Engine/EngineTypes.h"

void DropHeldItem(AActor* Item)
{
    if (!Item) return;
    Item->DetachFromActor(FDetachmentTransformRules::KeepWorldTransform);
}
```

### FDetachmentTransformRules

```cpp
FDetachmentTransformRules(EDetachmentRule InLocationRule, EDetachmentRule InRotationRule, EDetachmentRule InScaleRule, bool bInCallModify)
```

Creates separate detachment rules for each part of the transform.

**Blueprint node:** Detach From Component

```cpp
#include "Components/PrimitiveComponent.h"
#include "Engine/EngineTypes.h"

void ReleaseArmorPlate(UPrimitiveComponent* Plate)
{
    if (!Plate) return;
    const FDetachmentTransformRules Rules(
        EDetachmentRule::KeepWorld,
        EDetachmentRule::KeepWorld,
        EDetachmentRule::KeepWorld,
        false);
    Plate->DetachFromComponent(Rules);
    Plate->SetSimulatePhysics(true);
}
```

### FDetachmentTransformRules

```cpp
FDetachmentTransformRules(const FAttachmentTransformRules& AttachmentRules, bool bInCallModify)
```

Converts attachment rules into detachment rules. KeepRelative remains KeepRelative; every other attachment rule becomes KeepWorld.

**Blueprint node:** C++ only

```cpp
#include "Components/SceneComponent.h"
#include "Engine/EngineTypes.h"

void DetachLikeAttachment(USceneComponent* Component, const FAttachmentTransformRules& UsedRules)
{
    if (Component)
    {
        const FDetachmentTransformRules Rules(UsedRules, true);
        Component->DetachFromComponent(Rules);
    }
}
```
