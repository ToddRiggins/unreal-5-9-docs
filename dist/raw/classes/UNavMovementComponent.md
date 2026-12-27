# UNavMovementComponent — Unreal Engine 5.9 Class Reference

> Navigation-aware movement base class that connects AI PathFollowingComponent move requests, agent capsule dimensions, and movement capabilities (walk, crouch, swim, fly) to the NavMesh.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/NavMovementComponent.h"`
- **Category:** Modular Gameplay & Movement Bases
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavMovementComponent/

## Overview

UNavMovementComponent sits between UMovementComponent and UPawnMovementComponent. It implements INavMovementInterface so UPathFollowingComponent can steer any actor—whether a Character, hovering drone, or quadruped pawn—along NavMesh paths via RequestDirectMove() and query whether the agent can crouch, jump, fly, or fall.

**When to use:** Interact with UNavMovementComponent when configuring AI NavAgentProps (radius/height), checking IsMovingOnGround()/IsFalling() polymorphically, or stopping active AI pathing.

## Key Properties

- `NavAgentProps` (`FNavAgentProperties`): Agent radius, height, step height, and capability flags (bCanCrouch, bCanJump, bCanWalk, bCanFly).
- `bUseAccelerationForPaths` (`uint8`): When true, AI path following drives input acceleration rather than setting raw velocity directly.

## Key Lifecycle Events

- `RequestDirectMove(const FVector& MoveVelocity, bool bForceMaxSpeed)`: Called every tick by UPathFollowingComponent to steer the actor toward the next path waypoint.

## Core Functions

### StopActiveMovement

```cpp
virtual void StopActiveMovement()
```

Immediately halts both velocity and any active AI path-following request.

**Blueprint node:** Stop Active Movement

**Gotcha:** Prefer StopActiveMovement() over StopMovementImmediately() on AI-driven pawns so the PathFollowingComponent knows the move was aborted.

```cpp
if (UNavMovementComponent* NavMove = EnemyPawn->FindComponentByClass<UNavMovementComponent>())
{
    NavMove->StopActiveMovement();
}
```

### IsFalling

```cpp
virtual bool IsFalling() const
```

Polymorphic query returning true if the moving pawn is currently airborne without ground support.

**Blueprint node:** Is Falling

**Gotcha:** Works across any UNavMovementComponent subclass without needing to cast specifically to UCharacterMovementComponent.

```cpp
const bool bAirborne = Pawn->GetMovementComponent() && Pawn->GetMovementComponent()->IsFalling();
```

### IsMovingOnGround

```cpp
virtual bool IsMovingOnGround() const
```

Returns true if the agent is currently grounded and walking/running on a walkable surface.

**Blueprint node:** Is Moving On Ground

**Gotcha:** Useful inside shared Gameplay Abilities or AI Decorators that work on both Characters and custom quadruped pawns.

```cpp
if (UNavMovementComponent* NavMove = Cast<UNavMovementComponent>(Pawn->GetMovementComponent()))
{
    if (NavMove->IsMovingOnGround()) { TriggerDodgeRoll(); }
}
```

### GetActorFeetLocation

```cpp
virtual FVector GetActorFeetLocation() const
```

Returns the world-space position at the bottom center of the agent's collision capsule—the exact reference point used by NavMesh pathing.

**Blueprint node:** Get Actor Feet Location

**Gotcha:** Use GetActorFeetLocation() instead of GetActorLocation() when projecting points onto the NavMesh or checking waypoint arrival.

```cpp
FNavLocation Projected;
NavSys->ProjectPointToNavigation(NavMove->GetActorFeetLocation(), Projected);
```
