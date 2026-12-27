# APhysicsVolume — Unreal Engine 5.9 Class Reference

> Level volume that overrides movement physics inside its bounds—powering swimmable water pools, zero-G space bays, icy friction zones, and wind tunnels.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/PhysicsVolume.h"`
- **Category:** Match Flow, Volumes, Cameras & Platforms
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APhysicsVolume/

## Overview

APhysicsVolume automatically notifies UCharacterMovementComponent and other physics movers whenever an actor enters or exits its brush bounds. Simply ticking bWaterVolume switches characters seamlessly into MOVE_Swimming, while Priority resolves overlapping volumes cleanly.

**When to use:** Place APhysicsVolume (or subclass it) for swimming pools, rivers, zero-gravity rooms, quicksand/high-drag mud, or custom environmental physics zones.

## Key Properties

- `bWaterVolume` (`uint32`): When true, characters entering this volume automatically transition into Swimming mode.
- `FluidFriction` (`float`): Drag resistance applied to actors moving inside the volume (higher for thick mud or deep water).
- `TerminalVelocity` (`float`): Maximum falling speed permitted inside the volume.
- `Priority` (`int32`): Higher-priority volumes override lower-priority ones when two volumes overlap.

## Key Lifecycle Events

- `ActorEnteredVolume(AActor* Other)`: Called when an actor's root component enters this volume.
- `ActorLeavingVolume(AActor* Other)`: Called when an actor exits this volume.

## Core Functions

### ActorEnteredVolume

```cpp
virtual void ActorEnteredVolume(AActor* Other)
```

Hook fired when an actor transitions into this PhysicsVolume—ideal for triggering splash VFX, muffled underwater audio, or zero-G thrusters.

- `Other`: Actor that just entered the volume.

**Blueprint node:** Event Actor Entered Volume

**Gotcha:** Make sure bPhysicsOnContact or overlap collision is enabled on the volume's BrushComponent; characters track volumes via GetPhysicsVolume().

```cpp
void AMyWaterVolume::ActorEnteredVolume(AActor* Other)
{
    Super::ActorEnteredVolume(Other);
    if (Other && SplashVFX)
    {
        UNiagaraFunctionLibrary::SpawnSystemAtLocation(GetWorld(), SplashVFX, Other->GetActorLocation());
    }
}
```

### ActorLeavingVolume

```cpp
virtual void ActorLeavingVolume(AActor* Other)
```

Hook fired when an actor exits this PhysicsVolume—cleanly restore normal audio mixes, gravity, or movement state.

- `Other`: Actor that just exited the volume.

**Blueprint node:** Event Actor Leaving Volume

**Gotcha:** If two PhysicsVolumes overlap, the character switches directly to the lower-priority volume on exit without touching DefaultPhysicsVolume.

```cpp
void AZeroGVolume::ActorLeavingVolume(AActor* Other)
{
    Super::ActorLeavingVolume(Other);
    if (ACharacter* Char = Cast<ACharacter>(Other))
    {
        Char->GetCharacterMovement()->GravityScale = 1.0f;
    }
}
```

### GetVolumeBounds

```cpp
FBoxSphereBounds GetVolumeBounds() const
```

Returns the world-space bounding box and sphere of this volume's brush.

**Blueprint node:** Get Actor Bounds

**Gotcha:** Use GetVolumeBounds().Origin.Z + GetVolumeBounds().BoxExtent.Z to find the exact water surface plane height.

```cpp
const FBoxSphereBounds Bounds = WaterVolume->GetBounds();
const float WaterSurfaceZ = Bounds.Origin.Z + Bounds.BoxExtent.Z;
```

### IsOverlapInVolume

```cpp
bool IsOverlapInVolume(const USceneComponent& TestComponent) const
```

Tests whether a given scene component (such as a character's head/camera socket) is currently inside this volume.

- `TestComponent`: Scene component to test against the volume's bounds.

**Blueprint node:** N/A (C++ check)

**Gotcha:** Testing the camera component against bWaterVolume lets you toggle an underwater post-process tint only when the camera actually dips beneath the surface.

```cpp
const bool bCameraUnderwater = WaterVolume->bWaterVolume && WaterVolume->IsOverlapInVolume(*CameraComponent);
```
