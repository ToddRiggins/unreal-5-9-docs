# FAttachmentTransformRules — Unreal Engine 5.9 Class Reference

> Rules that determine the location, rotation, and scale of an actor or component when it is attached to a parent.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/EngineTypes.h"`
- **Category:** Actor Spawning, Attachment, Timers & Levels
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAttachmentTransformRules/

## Overview

FAttachmentTransformRules tells Unreal what to do with a child transform when you attach it. A sword snapped to a character hand socket usually snaps to the socket, while an item picked up by a magnetic field may need to keep its current world position. Each of location, rotation, and scale can keep the relative value, preserve the world value, or snap to the target. Four ready-made presets cover the common combinations.

**When to use:** Pass a preset or a custom rule set to AActor::AttachToActor, AActor::AttachToComponent, or USceneComponent::AttachToComponent. Use FDetachmentTransformRules when separating the objects again.

## Key Properties

- `LocationRule` (`EAttachmentRule`): How to handle location: KeepRelative, KeepWorld, or SnapToTarget.
- `RotationRule` (`EAttachmentRule`): How to handle rotation, using the same EAttachmentRule values.
- `ScaleRule` (`EAttachmentRule`): How to handle scale, using the same EAttachmentRule values.
- `bWeldSimulatedBodies` (`bool`): Whether to weld simulated physics bodies together during attachment. The default presets do not weld bodies.
- `KeepRelativeTransform` (`FAttachmentTransformRules`): Static preset that keeps the child current relative transform as its relative transform to the new parent.
- `KeepWorldTransform` (`FAttachmentTransformRules`): Static preset that calculates a new relative transform so the child stays in the same place in the world.
- `SnapToTargetNotIncludingScale` (`FAttachmentTransformRules`): Static preset that snaps location and rotation to the attachment point while preserving the child scale.
- `SnapToTargetIncludingScale` (`FAttachmentTransformRules`): Static preset that snaps location, rotation, and scale to the attachment point.

## Core Functions

### FAttachmentTransformRules

```cpp
FAttachmentTransformRules(EAttachmentRule InRule, bool bInWeldSimulatedBodies)
```

Creates rules that apply the same attachment behavior to location, rotation, and scale. For most attachments, use one of the static presets.

- `InRule`: Rule applied to location, rotation, and scale.
- `bInWeldSimulatedBodies`: Whether to weld simulated bodies.

**Blueprint node:** Attach Actor To Component

**Gotcha:** Make sure the named socket exists on the parent component, and check the boolean returned by the attachment call.

```cpp
#include "GameFramework/Actor.h"
#include "Components/SceneComponent.h"
#include "Engine/EngineTypes.h"

bool EquipSword(AActor* Sword, USceneComponent* CharacterMesh)
{
    if (!Sword || !CharacterMesh) return false;
    return Sword->AttachToComponent(
        CharacterMesh,
        FAttachmentTransformRules::SnapToTargetNotIncludingScale,
        FName(TEXT("Hand_R")));
}
```

### FAttachmentTransformRules

```cpp
FAttachmentTransformRules(EAttachmentRule InLocationRule, EAttachmentRule InRotationRule, EAttachmentRule InScaleRule, bool bInWeldSimulatedBodies)
```

Creates separate rules for location, rotation, and scale.

**Blueprint node:** Attach Component To Component

```cpp
#include "Components/SceneComponent.h"
#include "Engine/EngineTypes.h"

bool MountTurret(USceneComponent* Turret, USceneComponent* VehicleSocket)
{
    if (!Turret || !VehicleSocket) return false;

    // Snap the position, but preserve the turret's world rotation and relative scale.
    const FAttachmentTransformRules Rules(
        EAttachmentRule::SnapToTarget,
        EAttachmentRule::KeepWorld,
        EAttachmentRule::KeepRelative,
        false);
    return Turret->AttachToComponent(VehicleSocket, Rules, FName(TEXT("TurretMount")));
}
```

### KeepWorldTransform

```cpp
static FAttachmentTransformRules KeepWorldTransform
```

Preset for attaching an object while preserving its current world position, rotation, and scale.

**Blueprint node:** Attach Actor To Actor

```cpp
#include "GameFramework/Actor.h"
#include "Engine/EngineTypes.h"

bool PlaceCrateOnPlatform(AActor* Crate, AActor* Platform)
{
    if (!Crate || !Platform) return false;
    return Crate->AttachToActor(Platform, FAttachmentTransformRules::KeepWorldTransform);
}
```
