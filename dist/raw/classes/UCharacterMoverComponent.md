# UCharacterMoverComponent — Unreal Engine 5.9 Class Reference

> Humanoid character specialization of UMoverComponent with built-in walking, falling, swimming, crouching, and jump-state queries.

- **Module:** `Mover` (`PublicDependencyModuleNames.Add("Mover");`)
- **Include:** `#include "DefaultMovementSet/CharacterMoverComponent.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCharacterMoverComponent/

## Overview

UCharacterMoverComponent pre-configures UMoverComponent with standard character movement modes (Walking, Falling, Flying, Swimming) and exposes convenient gameplay queries like IsOnGround(), IsFalling(), IsCrouching(), and CanCrouch() so character code and animation graphs stay concise.

**When to use:** Use UCharacterMoverComponent on bipedal characters and heroes when adopting the UE 5.9 Mover plugin instead of legacy UCharacterMovementComponent.

## Key Lifecycle Events

- `OnStanceChanged`: Multicast delegate fired whenever the character enters or exits crouch/stance states.

## Core Functions

### IsOnGround

```cpp
virtual bool IsOnGround() const
```

Returns true when the character is currently grounded on a walkable floor.

**Blueprint node:** Is On Ground

**Gotcha:** Use IsOnGround() instead of checking vertical velocity near zero, which can falsely trigger at the apex of a jump.

```cpp
if (CharacterMover && CharacterMover->IsOnGround())
{
    bWantsToJump = true;
}
```

### IsFalling

```cpp
virtual bool IsFalling() const
```

Returns true when the character is currently airborne in the Falling movement mode.

**Blueprint node:** Is Falling

**Gotcha:** Remember that IsFalling() is true both while rising during a jump and while descending.

```cpp
if (CharacterMover && CharacterMover->IsFalling() && RemainingAirJumps > 0)
{
    --RemainingAirJumps;
    TriggerAirJump();
}
```

### IsCrouching

```cpp
virtual bool IsCrouching() const
```

Returns true if the character is currently in the crouched stance.

**Blueprint node:** Is Crouching

**Gotcha:** Drive stealth noise multipliers and capsule eye-height interpolation from IsCrouching() or OnStanceChanged.

```cpp
const float Loudness = CharacterMover->IsCrouching() ? 0.35f : 1.0f;
UAISense_Hearing::ReportNoiseEvent(GetWorld(), GetActorLocation(), Loudness, this);
```

### CanCrouch

```cpp
virtual bool CanCrouch()
```

Checks whether the character is allowed to enter crouch based on current movement mode and settings.

**Blueprint node:** Can Crouch

**Gotcha:** Check CanCrouch() before setting your crouch input intent so air-crouching rules stay consistent across client and server.

```cpp
if (CharacterMover && CharacterMover->CanCrouch())
{
    CharacterMover->Crouch();
}
```
