# UCharacterMovementComponent — Unreal Engine 5.9 Class Reference

> Full-featured, multiplayer-predicted movement engine attached to every ACharacter.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/CharacterMovementComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCharacterMovementComponent/

## Overview

UCharacterMovementComponent (CMC) is one of Unreal's crown jewels: it handles walking, acceleration, braking, slopes, stair stepping, jumping, air control, crouching, swimming, flying, root motion, and full client-side prediction with server reconciliation out of the box.

**When to use:** Always used automatically on ACharacter. Tune its properties in your character constructor or Blueprint defaults to dial in responsive game feel without rewriting physics from scratch.

## Key Properties

- `MaxWalkSpeed` (`float`): Top walking speed in cm/s (default 600 = 6 m/s).
- `JumpZVelocity` (`float`): Initial upward velocity when Jump() is called (cm/s).
- `AirControl` (`float`): 0.0–1.0 fraction of lateral control allowed while falling.
- `GravityScale` (`float`): Multiplier on world gravity (1.5–2.2 often feels snappier than 1.0 for action games).
- `bOrientRotationToMovement` (`uint8`): When true, smoothly rotates the character to face its travel direction (classic 3rd-person feel).

## Core Functions

### SetMovementMode

```cpp
virtual void SetMovementMode(EMovementMode NewMovementMode, uint8 NewCustomMode = 0)
```

Switches the character between MOVE_Walking, MOVE_Falling, MOVE_Swimming, MOVE_Flying, MOVE_None, or MOVE_Custom (e.g. climbing/wall-running).

- `NewMovementMode`: Target EMovementMode enum value.
- `NewCustomMode`: Optional sub-mode ID when using MOVE_Custom.

**Blueprint node:** Set Movement Mode

```cpp
GetCharacterMovement()->SetMovementMode(MOVE_Flying);
```

### IsFalling / IsMovingOnGround / IsSwimming

```cpp
bool IsFalling() const
```

Fast state queries for whether the character is airborne, grounded, or swimming — ideal for AnimBPs and ability preconditions.

**Blueprint node:** Is Falling / Is Moving On Ground

```cpp
if (GetCharacterMovement()->IsFalling() && bHasAirDash)
{
    bHasAirDash = false;
    LaunchCharacter(GetActorForwardVector() * 1100.f, true, true);
}
```

### StopMovementImmediately

```cpp
virtual void StopMovementImmediately()
```

Zeros out Velocity and Acceleration immediately (useful when entering a cutscene, stun, or ledge grab).

**Blueprint node:** Stop Movement Immediately

```cpp
GetCharacterMovement()->StopMovementImmediately();
```

### DisableMovement

```cpp
virtual void DisableMovement()
```

Stops all movement and switches MovementMode to MOVE_None until SetMovementMode(MOVE_Walking) is called again.

**Blueprint node:** Disable Movement

```cpp
GetCharacterMovement()->DisableMovement();
```
