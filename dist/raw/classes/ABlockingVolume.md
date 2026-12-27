# ABlockingVolume — Unreal Engine 5.9 Class Reference

> Invisible solid collision brush used for arena walls, cliff boundaries, boss fog gates, and smoothing jagged decorative geometry.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/BlockingVolume.h"`
- **Category:** Match Flow, Volumes, Cameras & Platforms
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ABlockingVolume/

## Overview

ABlockingVolume creates an invisible, zero-render-cost solid barrier with custom collision presets. Level designers use it to keep players inside playable map bounds, prevent characters from getting snagged on detailed trim meshes, or toggle boss arena gates open and closed during encounters.

**When to use:** Use ABlockingVolume for invisible playable boundaries, smooth wall colliders over detailed art, and toggleable arena gates or locked corridors.

## Key Properties

- `BrushComponent` (`TObjectPtr<UBrushComponent>`): Solid collision brush blocking configured object channels.

## Key Lifecycle Events

- `PostLoad()`: Initializes collision profile on the brush component.

## Core Functions

### SetActorEnableCollision

```cpp
void SetActorEnableCollision(bool bNewActorEnableCollision)
```

Enables or disables the invisible barrier at runtime—for example sealing a boss arena when the fight begins and opening it on victory.

- `bNewActorEnableCollision`: True to block passage, false to allow actors through.

**Blueprint node:** Set Actor Enable Collision

**Gotcha:** If your BlockingVolume affects AI navigation, make sure its BrushComponent has bCanEverAffectNavigation = true and RecastNavMesh uses Dynamic runtime generation.

```cpp
void ABossEncounterManager::SetArenaSealed(bool bSealed)
{
    if (ArenaGateBlocker)
    {
        ArenaGateBlocker->SetActorEnableCollision(bSealed);
    }
}
```

### GetBrushComponent

```cpp
UBrushComponent* GetBrushComponent() const
```

Returns the underlying UBrushComponent so you can adjust collision channels (e.g. block Pawns while allowing Projectiles and Camera rays through).

**Blueprint node:** Get Brush Component

**Gotcha:** Set ECC_Camera to ECR_Ignore on invisible boundary walls so third-person spring-arm cameras do not zoom awkwardly into the player's back!

```cpp
if (UBrushComponent* Brush = BarrierVolume->GetBrushComponent())
{
    Brush->SetCollisionResponseToChannel(ECC_Pawn, ECR_Block);
    Brush->SetCollisionResponseToChannel(ECC_Visibility, ECR_Ignore);
    Brush->SetCollisionResponseToChannel(ECC_Camera, ECR_Ignore);
}
```

### SetCollisionProfileName

```cpp
void UPrimitiveComponent::SetCollisionProfileName(FName InCollisionProfileName, bool bUpdateOverlaps = true)
```

Swaps the brush's entire collision preset (e.g. BlockAll, InvisibleWall, NoCollision) in one call.

- `InCollisionProfileName`: Named collision profile from Project Settings.
- `bUpdateOverlaps`: Whether to immediately refresh overlaps.

**Blueprint node:** Set Collision Profile Name

**Gotcha:** Using Unreal's built-in 'InvisibleWall' profile blocks Pawns and PhysicsBodies while ignoring Visibility/Camera traces out of the box.

```cpp
BarrierVolume->GetBrushComponent()->SetCollisionProfileName(FName("InvisibleWall"));
```

### EncompassesPoint

```cpp
bool EncompassesPoint(FVector Point, float SphereRadius = 0.0f, float* OutDistanceToPoint = nullptr) const
```

Tests if a world location lies inside the blocking volume—handy for validating blink/teleport destinations.

- `Point`: Candidate teleport destination.
- `SphereRadius`: Character capsule radius to test.

**Blueprint node:** Encompasses Point

**Gotcha:** Always validate blink/dash targets against level boundaries and blocking volumes so players cannot teleport out of bounds.

```cpp
if (BoundaryBlocker->EncompassesPoint(TeleportTarget, 42.0f))
{
    return false;
}
```
