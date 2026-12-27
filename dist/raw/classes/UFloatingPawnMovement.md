# UFloatingPawnMovement — Unreal Engine 5.9 Class Reference

> Lightweight 3D free-flight movement component for drones, spectator cameras, flying AI, RTS camera pawns, and zero-G spaceships.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/FloatingPawnMovement.h"`
- **Category:** Gameplay, Movement, Subsystems & World Actors
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFloatingPawnMovement/

## Overview

UFloatingPawnMovement consumes standard APawn::AddMovementInput() vectors and applies smooth acceleration, deceleration, turning boost, and swept collision sliding in full 3D space—without the heavy bipedal walking, gravity, or capsule assumptions of UCharacterMovementComponent.

**When to use:** Use UFloatingPawnMovement for flying drones, RTS/god-game camera pawns, photo-mode cameras, hovering enemies, or arcade spaceships.

## Key Properties

- `MaxSpeed` (`float`): Top flight speed in cm/s.
- `Acceleration` (`float`): Rate of speed buildup in cm/s² when input is applied.
- `Deceleration` (`float`): Braking rate in cm/s² when input stops.
- `TurningBoost` (`float`): Multiplier that helps the pawn reverse direction crisply instead of drifting.

## Key Lifecycle Events

- `TickComponent()`: Consumes pending Pawn input vector, integrates velocity, and moves UpdatedComponent with collision sweep.

## Core Functions

### AddInputVector

```cpp
virtual void AddInputVector(FVector WorldVector, bool bForce = false)
```

Adds a world-space movement direction for the current frame (also called automatically by APawn::AddMovementInput).

- `WorldVector`: Desired movement direction in world space.
- `bForce`: If true, ignores IsMoveInputIgnored().

**Blueprint node:** Add Movement Input (Pawn)

**Gotcha:** UFloatingPawnMovement does NOT include client-side prediction/rollback for multiplayer—for competitive networked flying pawns, implement server authority or custom prediction.

```cpp
FloatingMovement->AddInputVector(GetActorForwardVector() * ForwardAxis);
FloatingMovement->AddInputVector(GetActorRightVector() * RightAxis);
FloatingMovement->AddInputVector(FVector::UpVector * AscendAxis);
```

### StopMovementImmediately

```cpp
virtual void StopMovementImmediately()
```

Zeros out velocity and pending input immediately so the pawn halts on a dime.

**Blueprint node:** Stop Movement Immediately

**Gotcha:** Great when docking a drone, locking a photo-mode camera, or hitting an EMP stun.

```cpp
FloatingMovement->StopMovementImmediately();
```

### GetMaxSpeed

```cpp
virtual float GetMaxSpeed() const
```

Returns the pawn's current top speed in cm/s.

**Blueprint node:** Get Max Speed

**Gotcha:** Modify FloatingMovement->MaxSpeed directly to implement boost/afterburner or slow precision camera modes.

```cpp
FloatingMovement->MaxSpeed = bTurboActive ? 2400.f : 900.f;
```

### IsExceedingMaxSpeed

```cpp
bool IsExceedingMaxSpeed(float MaxSpeed) const
```

Returns true if current velocity magnitude exceeds the provided speed threshold.

- `MaxSpeed`: Threshold speed in cm/s.

**Blueprint node:** Is Exceeding Max Speed

**Gotcha:** Useful for triggering wind-rush audio or thruster trail VFX above cruise speed.

```cpp
ThrusterNiagara->SetActive(FloatingMovement->IsExceedingMaxSpeed(1200.f));
```
