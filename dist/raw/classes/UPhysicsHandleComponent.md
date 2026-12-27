# UPhysicsHandleComponent — Unreal Engine 5.9 Class Reference

> Grabs, carries, and smoothly drags simulating physics objects (like a Half-Life gravity gun or telekinesis) without breaking collisions.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "PhysicsEngine/PhysicsHandleComponent.h"`
- **Category:** Physics & Chaos
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicsHandleComponent/

## Overview

UPhysicsHandleComponent creates a soft spring-damper anchor between a target world location/rotation and a simulating UPrimitiveComponent (or ragdoll bone). Unlike hard attachment, a carried crate still collides with walls, doorframes, and other physics props naturally.

**When to use:** Use UPhysicsHandleComponent for physics object pickup/carry mechanics, telekinesis, VR hand grabbing, or dragging ragdolls. Add it directly to your Player Character or Pawn.

## Key Properties

- `LinearDamping` (`float`): Damping applied to the carry spring (higher values reduce oscillation).
- `LinearStiffness` (`float`): Spring strength pulling the grabbed object toward the target location.
- `InterpolationSpeed` (`float`): How rapidly the internal target transform interpolates to new locations.

## Key Lifecycle Events

- `TickComponent()`: Automatically updates the Chaos spring constraint every physics frame while a component is grabbed.

## Core Functions

### GrabComponentAtLocationWithRotation

```cpp
void GrabComponentAtLocationWithRotation(UPrimitiveComponent* Component, FName InBoneName, FVector Location, FRotator Rotation)
```

Grabs a simulating physics component at a specific world point and locks its rotation to track the handle.

- `Component`: Simulating UPrimitiveComponent to grab.
- `InBoneName`: Bone name for skeletal meshes, or NAME_None for static meshes.
- `Location`: World-space grab anchor point (typically the hit impact point or center of mass).
- `Rotation`: Initial target rotation for the grabbed body.

**Blueprint node:** Grab Component at Location with Rotation

**Gotcha:** The grabbed component must have Mobility = Movable and Simulate Physics = true, or the grab silently does nothing.

```cpp
if (Hit.Component.IsValid() && Hit.Component->IsSimulatingPhysics())
{
    PhysicsHandle->GrabComponentAtLocationWithRotation(
        Hit.Component.Get(),
        Hit.BoneName,
        Hit.Component->GetComponentLocation(),
        Hit.Component->GetComponentRotation()
    );
}
```

### SetTargetLocationAndRotation

```cpp
void SetTargetLocationAndRotation(FVector NewLocation, FRotator NewRotation)
```

Moves the spring target each frame so the carried object follows a point in front of the player camera.

- `NewLocation`: Desired world position in front of the player.
- `NewRotation`: Desired world rotation of the held object.

**Blueprint node:** Set Target Location and Rotation

**Gotcha:** Call this in Tick() only while GetGrabbedComponent() != nullptr.

```cpp
if (PhysicsHandle->GetGrabbedComponent())
{
    const FVector HoldPos = CameraComp->GetComponentLocation() + CameraComp->GetForwardVector() * 200.f;
    PhysicsHandle->SetTargetLocationAndRotation(HoldPos, CameraComp->GetComponentRotation());
}
```

### ReleaseComponent

```cpp
void ReleaseComponent()
```

Drops the currently held physics body so gravity and momentum take over.

**Blueprint node:** Release Component

**Gotcha:** If you want to throw the object, grab a pointer to GetGrabbedComponent() BEFORE calling ReleaseComponent(), then call AddImpulse() on it.

```cpp
if (UPrimitiveComponent* Held = PhysicsHandle->GetGrabbedComponent())
{
    PhysicsHandle->ReleaseComponent();
    Held->AddImpulse(CameraComp->GetForwardVector() * 1800.f, NAME_None, /*bVelChange=*/true);
}
```

### GetGrabbedComponent

```cpp
UPrimitiveComponent* GetGrabbedComponent() const
```

Returns the primitive component currently held by this handle, or nullptr if nothing is grabbed.

**Blueprint node:** Get Grabbed Component

**Gotcha:** Always null-check the result before accessing it — the held actor could have been destroyed while carried.

```cpp
if (PhysicsHandle->GetGrabbedComponent())
{
    PhysicsHandle->ReleaseComponent();
}
else
{
    TryGrabPhysicsProp();
}
```
