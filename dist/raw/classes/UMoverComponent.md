# UMoverComponent — Unreal Engine 5.9 Class Reference

> Unreal Engine 5's next-generation modular, rollback-ready movement component supporting composable movement modes and layered moves.

- **Module:** `Mover` (`PublicDependencyModuleNames.Add("Mover");`)
- **Include:** `#include "MoverComponent.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMoverComponent/

## Overview

UMoverComponent is Epic's modern successor architecture to UCharacterMovementComponent. Built on the Mover plugin, it separates input production, movement mode simulation (Walking, Falling, Flying, Swimming, custom modes), and additive layered moves (dashes, knockbacks, root motion) with native Network Prediction rollback support.

**When to use:** Use UMoverComponent when building new UE 5.9 games that need clean custom movement modes, deterministic network rollback, or modular physics-agnostic traversal.

## Key Lifecycle Events

- `OnPreSimulationTick / OnPostSimulationTick`: Delegates firing before and after each deterministic movement simulation step.
- `QueueNextMode(FName DesiredModeName)`: Requests a transition to a registered movement mode on the next simulation tick.

## Core Functions

### QueueNextMode

```cpp
void QueueNextMode(FName DesiredModeName, bool bShouldReenter = false)
```

Queues a transition to another registered movement mode (such as Walking, Flying, or a custom WallRun mode) on the next simulation step.

- `DesiredModeName`: FName key of the movement mode registered in MovementModes.
- `bShouldReenter`: When true, re-enters the mode even if it is already active.

**Blueprint node:** Queue Next Mode

**Gotcha:** Never mutate active movement mode pointers directly outside the simulation tick; always use QueueNextMode so networked rollback stays deterministic.

```cpp
if (UMoverComponent* Mover = GetOwner()->FindComponentByClass<UMoverComponent>())
{
    Mover->QueueNextMode(FName(TEXT("WallRun")));
}
```

### QueueLayeredMove

```cpp
void QueueLayeredMove(TSharedPtr<FLayeredMoveBase> Move)
```

Queues an additive or overriding layered move (such as a dash impulse, knockback, or jump boost) that blends cleanly with the active movement mode.

- `Move`: Shared pointer to a configured FLayeredMoveBase struct.

**Blueprint node:** Queue Layered Move

**Gotcha:** Always allocate layered moves with MakeShared<T>() because the simulation history buffer retains them for rollback resimulation. In UE 5.9, prefer QueueInstancedMovementModifier for new effects; this shared-pointer layered move API remains only as a compatibility path.

```cpp
TSharedPtr<FLayeredMove_LinearVelocity> Dash = MakeShared<FLayeredMove_LinearVelocity>();
Dash->Velocity = GetActorForwardVector() * 1400.f;
Dash->DurationMs = 220.f;
Dash->MixMode = EMoveMixMode::OverrideVelocity;
MoverComponent->QueueLayeredMove(Dash);
```

### GetVelocity

```cpp
FVector GetVelocity() const
```

Returns the pawn's current world-space velocity from the latest Mover simulation sync state.

**Blueprint node:** Get Velocity

**Gotcha:** Use UMoverComponent::GetVelocity() rather than reading primitive physics velocity directly when driving Animation Blueprints.

```cpp
const FVector Vel = MoverComponent->GetVelocity();
const float GroundSpeed = Vel.Size2D();
```

### GetMovementModeName

```cpp
FName GetMovementModeName() const
```

Returns the FName of the currently active movement mode.

**Blueprint node:** Get Movement Mode Name

**Gotcha:** Compare against DefaultModeNames constants (such as DefaultModeNames::Walking or DefaultModeNames::Falling) to avoid typo bugs.

```cpp
const bool bAirborne = (MoverComponent->GetMovementModeName() == DefaultModeNames::Falling);
```
