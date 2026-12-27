# UInterpToMovementComponent — Unreal Engine 5.9 Class Reference

> Zero-boilerplate waypoint mover for moving platforms, elevators, sliding doors, and patrolling hazards with OneShot, PingPong, and Loop modes.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/InterpToMovementComponent.h"`
- **Category:** Match Flow, Volumes, Cameras & Platforms
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInterpToMovementComponent/

## Overview

UInterpToMovementComponent moves an actor smoothly through an array of FInterpControlPoint waypoints over a configured Duration—supporting PingPong (elevators and platforms), Loop_Reset, OneShot, and OneShot_Reverse with swept collision checks and OnInterpToReverse / OnInterpToStop delegates.

**When to use:** Attach UInterpToMovementComponent to moving platforms, elevators, sliding sci-fi doors, swinging pistons, or moving shooting-range targets without writing manual Tick interpolation.

## Key Properties

- `Duration` (`float`): Total seconds to traverse the entire ControlPoints path.
- `BehaviourType` (`EInterpToBehaviourType`): Playback mode: OneShot, OneShot_Reverse, Loop_Reset, or PingPong.
- `ControlPoints` (`TArray<FInterpControlPoint>`): Ordered waypoint list (relative or world-space positions).
- `bPauseOnImpact` (`uint8`): Pauses movement if the platform hits a blocking obstacle.

## Key Lifecycle Events

- `FinaliseControlPoints()`: Converts relative control points to world space and computes path segment times.

## Core Functions

### AddControlPointPosition

```cpp
void AddControlPointPosition(FVector Pos, bool bPositionIsRelative = true)
```

Appends a waypoint to the movement path (relative to the actor's starting location by default).

- `Pos`: Waypoint offset (if relative) or world coordinate.
- `bPositionIsRelative`: True to interpret Pos relative to the actor's spawn transform.

**Blueprint node:** Add Control Point Position

**Gotcha:** After modifying ControlPoints at runtime, call FinaliseControlPoints() so the component recalculates total path distance and segment timing.

```cpp
ElevatorMover->Duration = 4.0f;
ElevatorMover->BehaviourType = EInterpToBehaviourType::PingPong;
ElevatorMover->AddControlPointPosition(FVector::ZeroVector, true);
ElevatorMover->AddControlPointPosition(FVector(0.0f, 0.0f, 600.0f), true);
ElevatorMover->FinaliseControlPoints();
```

### RestartMovement

```cpp
void RestartMovement(float InitialDirection = 1.0f)
```

Restarts movement along the control points from the beginning (1.0f) or in reverse (-1.0f)—ideal for triggered sliding doors.

- `InitialDirection`: 1.0f to move forward through waypoints; -1.0f to move backward.

**Blueprint node:** Restart Movement

**Gotcha:** Call RestartMovement() when re-triggering a OneShot door or elevator after it reaches its destination.

```cpp
void ASlidingDoor::SetDoorOpen(bool bOpen)
{
    DoorMover->RestartMovement(bOpen ? 1.0f : -1.0f);
}
```

### StopSimulating

```cpp
virtual void StopSimulating(const FHitResult& HitResult)
```

Halts interpolation cleanly and fires OnInterpToStop.

- `HitResult`: Hit result context (pass FHitResult() for manual stops).

**Blueprint node:** Stop Simulating

**Gotcha:** Bind OnInterpToReverse to play an elevator chime or brief door-hold pause at each floor.

```cpp
ElevatorMover->OnInterpToReverse.AddDynamic(this, &AMovingPlatform::OnPlatformReversed);
```

### ResetControlPoints

```cpp
void ResetControlPoints()
```

Clears all waypoints so you can build a brand-new runtime path before calling FinaliseControlPoints().

**Blueprint node:** Reset Control Points

**Gotcha:** Make sure the platform's root StaticMeshComponent has Mobility = EComponentMobility::Movable or it will refuse to move at runtime!

```cpp
PlatformMover->ResetControlPoints();
PlatformMover->AddControlPointPosition(GetActorLocation(), false);
PlatformMover->AddControlPointPosition(NewTargetLocation, false);
PlatformMover->FinaliseControlPoints();
PlatformMover->RestartMovement(1.0f);
```
