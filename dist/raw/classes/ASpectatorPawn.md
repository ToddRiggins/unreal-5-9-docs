# ASpectatorPawn — Unreal Engine 5.9 Class Reference

> Lightweight free-flying spectator pawn with smooth 6-DOF camera movement used for dead players, kill-cams, photo mode, and replay viewing.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/SpectatorPawn.h"`
- **Category:** Player Settings, Input & Haptics
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ASpectatorPawn/

## Overview

ASpectatorPawn is automatically spawned by AGameMode when a player enters NAME_Spectating state (such as waiting for respawn or joining mid-round). It uses USpectatorPawnMovement to fly smoothly through the level with optional world-collision checks and zero skeletal mesh or combat overhead.

**When to use:** Subclass ASpectatorPawn when you need custom free-cam spectator controls, photo mode cameras, or restricted spectator flight bounds in multiplayer matches.

## Key Properties

- `MovementComponent` (`TObjectPtr<UPawnMovementComponent>`): USpectatorPawnMovement driving smooth 6-DOF flight and acceleration.
- `CollisionComponent` (`TObjectPtr<USphereComponent>`): Small sphere collider preventing spectators from clipping through level walls if enabled.

## Key Lifecycle Events

- `PossessedBy(AController* NewController)`: Called when a PlayerController switches to spectating.
- `SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)`: Binds free-fly movement and look inputs.

## Core Functions

### MoveForward

```cpp
virtual void MoveForward(float Val) override
```

Flies the spectator pawn forward or backward along the current camera control rotation (including pitch).

- `Val`: Input axis from -1.0 (backward) to 1.0 (forward).

**Blueprint node:** Add Movement Input

**Gotcha:** Because ASpectatorPawn uses USpectatorPawnMovement, flying up/down follows camera pitch automatically unless you override MoveForward.

```cpp
void AMyGameMode::EnterSpectatorMode(APlayerController* PC)
{
    if (PC)
    {
        PC->StartSpectatingOnly();
        PC->ChangeState(NAME_Spectating);
    }
}
```

### MoveRight

```cpp
virtual void MoveRight(float Val) override
```

Strafes the spectator camera left or right perpendicular to the current view direction.

- `Val`: Input axis from -1.0 (left) to 1.0 (right).

**Blueprint node:** Add Movement Input

**Gotcha:** Disable default legacy bindings by setting bAddDefaultMovementBindings = false in your subclass constructor when using Enhanced Input.

```cpp
AMySpectatorPawn::AMySpectatorPawn()
{
    bAddDefaultMovementBindings = false;
}
```

### MoveUp_World

```cpp
virtual void MoveUp_World(float Val) override
```

Moves the spectator camera vertically along world +Z/-Z (like Q/E drone altitude controls).

- `Val`: Vertical input axis from -1.0 (down) to 1.0 (up).

**Blueprint node:** Add Movement Input (World Up)

**Gotcha:** Set AGameModeBase::SpectatorClass to your custom subclass so the engine spawns it automatically.

```cpp
void AMySpectatorPawn::HandleFlyVertical(const FInputActionValue& Value)
{
    MoveUp_World(Value.Get<float>());
}
```

### GetMovementComponent

```cpp
virtual UPawnMovementComponent* GetMovementComponent() const override
```

Returns the USpectatorPawnMovement component so you can adjust spectator MaxSpeed or Acceleration dynamically (e.g. Shift to boost speed).

**Blueprint node:** Get Movement Component

**Gotcha:** Cast to USpectatorPawnMovement (or UFloatingPawnMovement) to modify MaxSpeed at runtime.

```cpp
if (auto* MoveComp = Cast<UFloatingPawnMovement>(GetMovementComponent()))
{
    MoveComp->MaxSpeed = bBoostHeld ? 3000.0f : 1200.0f;
}
```
