# UMovementComponent — Unreal Engine 5.9 Class Reference

> Foundational actor-movement base class providing swept collision moves, wall sliding, velocity tracking, and planar movement constraints.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/MovementComponent.h"`
- **Category:** Modular Gameplay & Movement Bases
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovementComponent/

## Overview

UMovementComponent is the ancestor of CharacterMovement, ProjectileMovement, InterpToMovement, and RotatingMovement. It moves a designated UpdatedComponent (usually the actor's root collider) using SafeMoveUpdatedComponent() and SlideAlongSurface() so custom moving actors—like hoverboards, drones, or sliding boulders—never tunnel through walls.

**When to use:** Subclass UMovementComponent when building custom non-pawn movers (like homing missiles, magnetic rails, or custom drones) that need swept collision and smooth wall sliding.

## Key Properties

- `UpdatedComponent` (`TObjectPtr<USceneComponent>`): The scene/primitive component moved and swept by this movement component.
- `Velocity` (`FVector`): Current linear velocity in centimeters per second.
- `bConstrainToPlane` (`uint8`): Locks movement onto a 2D plane (ideal for 2.5D side-scrollers or top-down games).

## Key Lifecycle Events

- `TickComponent(float DeltaTime, ...)`: Computes displacement and calls SafeMoveUpdatedComponent().
- `SetUpdatedComponent(USceneComponent* NewUpdatedComponent)`: Assigns the component this mover translates and sweeps.

## Core Functions

### SafeMoveUpdatedComponent

```cpp
bool SafeMoveUpdatedComponent(const FVector& Delta, const FQuat& NewRotation, bool bSweep, FHitResult& OutHit, ETeleportType Teleport = ETeleportType::None)
```

Moves UpdatedComponent by Delta with swept collision, automatically resolving initial penetration if the actor starts slightly overlapped.

- `Delta`: World-space translation offset for this frame.
- `NewRotation`: Target world rotation.
- `bSweep`: True to stop on blocking collisions and populate OutHit.
- `OutHit`: Receives blocking hit details if a collision occurred.

**Blueprint node:** N/A (C++ movement author helper)

**Gotcha:** If OutHit.IsValidBlockingHit() is true after SafeMoveUpdatedComponent, call SlideAlongSurface() with the remaining delta so the actor glides smoothly along walls instead of sticking.

```cpp
FHitResult Hit;
const FVector Delta = Velocity * DeltaTime;
SafeMoveUpdatedComponent(Delta, UpdatedComponent->GetComponentQuat(), true, Hit);
if (Hit.IsValidBlockingHit())
{
    SlideAlongSurface(Delta, 1.0f - Hit.Time, Hit.Normal, Hit, true);
}
```

### SlideAlongSurface

```cpp
virtual float SlideAlongSurface(const FVector& Delta, float Time, const FVector& Normal, FHitResult& Hit, bool bHandleImpact = false)
```

Projects remaining movement onto a blocking hit surface normal and sweeps again so actors glide smoothly along walls and slopes.

- `Delta`: Original attempted move vector.
- `Time`: Fraction of the move remaining (1.0f - Hit.Time).
- `Normal`: Surface normal of the blocking hit.
- `Hit`: In/out hit result struct.
- `bHandleImpact`: Whether to invoke HandleImpact() on collision.

**Blueprint node:** N/A (C++ movement helper)

**Gotcha:** Returns the percentage of the remaining slide distance actually traveled—useful for damping velocity on grazing impacts.

```cpp
if (Hit.IsValidBlockingHit())
{
    HandleImpact(Hit, DeltaTime, Delta);
    SlideAlongSurface(Delta, 1.0f - Hit.Time, Hit.Normal, Hit, true);
}
```

### StopMovementImmediately

```cpp
virtual void StopMovementImmediately()
```

Zeroes Velocity immediately and updates component velocity caches.

**Blueprint node:** Stop Movement Immediately

**Gotcha:** Call StopMovementImmediately() before teleporting an actor or starting a cutscene so residual momentum does not carry over.

```cpp
MovementComp->StopMovementImmediately();
SetActorLocation(CheckpointLocation, false, nullptr, ETeleportType::TeleportPhysics);
```

### SetPlaneConstraintNormal

```cpp
virtual void SetPlaneConstraintNormal(FVector PlaneNormal)
```

Locks movement to a 2D plane perpendicular to PlaneNormal (e.g. FVector(0, 1, 0) for a 2.5D side-scroller).

- `PlaneNormal`: Unit normal of the constraint plane.

**Blueprint node:** Set Plane Constraint Normal

**Gotcha:** You must also call SetPlaneConstraintEnabled(true) for the plane constraint to take effect.

```cpp
MovementComp->SetPlaneConstraintEnabled(true);
MovementComp->SetPlaneConstraintNormal(FVector(0.0f, 1.0f, 0.0f));
```
