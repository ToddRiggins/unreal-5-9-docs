# UPawnMovementComponent — Unreal Engine 5.9 Class Reference

> Base movement component for all APawns that bridges APawn::AddMovementInput() control vectors into frame-by-frame physics or kinematic motion.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/PawnMovementComponent.h"`
- **Category:** Modular Gameplay & Movement Bases
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPawnMovementComponent/

## Overview

UPawnMovementComponent connects Unreal's input pipeline (APawn::AddMovementInput) to your pawn's movement simulation. Each tick, your movement component calls ConsumeInputVector() to read the accumulated directional input from player controls or AI pathing and converts it into acceleration and swept motion.

**When to use:** Subclass UPawnMovementComponent when creating a custom Pawn mover (hovercraft, mech, spider, swimming fish) that works with standard APawn::AddMovementInput() and AI MoveTo.

## Key Properties

- `PawnOwner` (`TObjectPtr<APawn>`): Cached pointer to the APawn owning this movement component.

## Key Lifecycle Events

- `TickComponent(float DeltaTime, ...)`: Calls ConsumeInputVector() and advances the pawn using SafeMoveUpdatedComponent().

## Core Functions

### ConsumeInputVector

```cpp
virtual FVector ConsumeInputVector()
```

Returns the accumulated movement input vector added this frame via AddMovementInput() and resets the pending vector to zero.

**Blueprint node:** Consume Movement Input Vector

**Gotcha:** Call ConsumeInputVector() once per TickComponent—calling it a second time in the same frame returns FVector::ZeroVector.

```cpp
void UHoverTankMovementComponent::TickComponent(float DeltaTime, ELevelTick TickType, FActorComponentTickFunction* ThisTickFunction)
{
    Super::TickComponent(DeltaTime, TickType, ThisTickFunction);
    const FVector Input = ConsumeInputVector().GetClampedToMaxSize(1.0f);
    Velocity = FMath::VInterpTo(Velocity, Input * MaxHoverSpeed, DeltaTime, 6.0f);
    FHitResult Hit;
    SafeMoveUpdatedComponent(Velocity * DeltaTime, UpdatedComponent->GetComponentQuat(), true, Hit);
}
```

### AddInputVector

```cpp
virtual void AddInputVector(FVector WorldVector, bool bForce = false)
```

Adds a world-space movement direction to the pending input accumulator (called internally by APawn::AddMovementInput).

- `WorldVector`: World-space direction and scale to add.
- `bForce`: If true, ignores IsMoveInputIgnored().

**Blueprint node:** Add Input Vector

**Gotcha:** Input is automatically discarded when AController::SetIgnoreMoveInput(true) is active unless bForce is true.

```cpp
if (UPawnMovementComponent* MoveComp = Pawn->GetMovementComponent())
{
    MoveComp->AddInputVector(ConveyorDirection * 0.5f);
}
```

### GetLastInputVector

```cpp
FVector GetLastInputVector() const
```

Returns the movement input vector consumed on the previous frame—safe to read multiple times from animation blueprints or gameplay abilities.

**Blueprint node:** Get Last Movement Input Vector

**Gotcha:** Use GetLastInputVector() in AnimInstances or dodge-direction logic rather than calling ConsumeInputVector() outside the movement tick!

```cpp
FVector DodgeDir = Pawn->GetMovementComponent()->GetLastInputVector();
if (DodgeDir.IsNearlyZero()) { DodgeDir = Pawn->GetActorForwardVector(); }
DodgeDir.Normalize();
```

### GetPawnOwner

```cpp
APawn* GetPawnOwner() const
```

Returns the APawn that owns this movement component.

**Blueprint node:** Get Pawn Owner

**Gotcha:** Always check !PawnOwner || !UpdatedComponent || ShouldSkipUpdate(DeltaTime) at the top of custom TickComponent overrides.

```cpp
if (!GetPawnOwner() || !UpdatedComponent || ShouldSkipUpdate(DeltaTime))
{
    return;
}
```
