# UPathFollowingComponent — Unreal Engine 5.9 Class Reference

> AI controller component that steers an AI pawn along a generated NavigationSystem path and reports arrival, blockage, or abortion.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Navigation/PathFollowingComponent.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPathFollowingComponent/

## Overview

Every AAIController owns a UPathFollowingComponent that translates NavMesh paths into movement input on the possessed pawn's UPawnMovementComponent. It tracks segment progression, acceptance radius, partial paths, and exposes OnRequestFinished so AI code can react cleanly when a move finishes.

**When to use:** Use UPathFollowingComponent to inspect active AI path status, pause or abort movement, or bind arrival callbacks directly in C++.

## Key Lifecycle Events

- `RequestMove(const FAIMoveRequest&, FNavPathSharedPtr)`: Starts following a computed navigation path and returns a unique FAIRequestID.
- `OnRequestFinished`: Multicast delegate broadcast with FPathFollowingResult when movement completes or fails.

## Core Functions

### GetStatus

```cpp
EPathFollowingStatus::Type GetStatus() const
```

Returns the current movement state: Idle, Waiting, Paused, or Moving.

**Blueprint node:** Get Move Status

**Gotcha:** Always check GetStatus() == EPathFollowingStatus::Moving before assuming GetCurrentDirection() is non-zero.

```cpp
if (UPathFollowingComponent* PFC = AIController->GetPathFollowingComponent())
{
    const bool bIsWalking = (PFC->GetStatus() == EPathFollowingStatus::Moving);
    UpdatePatrolAnimation(bIsWalking);
}
```

### AbortMove

```cpp
void AbortMove(const UObject& Instigator, FPathFollowingResultFlags::Type AbortFlags, FAIRequestID RequestID = FAIRequestID::CurrentRequest, EPathFollowingVelocityMode VelocityMode = EPathFollowingVelocityMode::Reset)
```

Immediately stops the active path-following request and broadcasts completion with the supplied abort flags.

- `Instigator`: Object requesting the abort (for debugging and AI logs).
- `AbortFlags`: Reason flags such as FPathFollowingResultFlags::UserAbort.
- `RequestID`: Target move request ID or CurrentRequest.
- `VelocityMode`: Whether to zero pawn velocity or keep momentum.

**Blueprint node:** Stop Movement (via AAIController)

**Gotcha:** Use EPathFollowingVelocityMode::Keep when interrupting a dash or knockback so you do not freeze physics momentum.

```cpp
if (UPathFollowingComponent* PFC = AIController->GetPathFollowingComponent())
{
    PFC->AbortMove(*this, FPathFollowingResultFlags::UserAbort);
}
```

### PauseMove

```cpp
void PauseMove(FAIRequestID RequestID = FAIRequestID::CurrentRequest, EPathFollowingVelocityMode VelocityMode = EPathFollowingVelocityMode::Reset)
```

Temporarily pauses path following without discarding the computed path so ResumeMove() can continue later.

- `RequestID`: Request ID to pause.
- `VelocityMode`: Whether to zero movement velocity while paused.

**Blueprint node:** C++ only

**Gotcha:** Pair PauseMove() with ResumeMove() for brief stagger or dialogue interruptions instead of recomputing NavMesh paths from scratch.

```cpp
if (UPathFollowingComponent* PFC = AIController->GetPathFollowingComponent())
{
    PFC->PauseMove();
}
```

### GetCurrentPathDestination

```cpp
FVector GetCurrentPathDestination() const
```

Returns the final world-space destination of the active navigation path.

**Blueprint node:** C++ only

**Gotcha:** Check HasValidPath() before reading GetCurrentPathDestination() so you do not use a zero vector when idle.

```cpp
if (UPathFollowingComponent* PFC = AIController->GetPathFollowingComponent(); PFC && PFC->HasValidPath())
{
    const float Dist = FVector::Dist(Pawn->GetActorLocation(), PFC->GetCurrentPathDestination());
    UE_LOG(LogTemp, Verbose, TEXT("Distance to goal: %.1f cm"), Dist);
}
```
