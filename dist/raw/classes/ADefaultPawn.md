# ADefaultPawn — Unreal Engine 5.9 Class Reference

> Ready-to-fly 6-DOF pawn with a sphere collider, static mesh, and UFloatingPawnMovement for fast prototyping, photo modes, and debug flycams.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/DefaultPawn.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ADefaultPawn/

## Overview

ADefaultPawn is Unreal's built-in free-flying pawn class used as the default Pawn in AGameModeBase and as the parent of ASpectatorPawn. It comes pre-wired with collision, floating movement, and basic forward/right/up/turn bindings so you can fly around a level immediately.

**When to use:** Use or subclass ADefaultPawn for photo-mode cameras, drone controllers, RTS free-cameras, or lightweight level-inspection pawns.

## Key Lifecycle Events

- `SetupPlayerInputComponent(UInputComponent*)`: Optionally binds default movement inputs when bAddDefaultMovementBindings is true.

## Core Functions

### MoveForward

```cpp
virtual void MoveForward(float Val)
```

Adds floating movement input along the pawn's current control rotation forward vector.

- `Val`: Signed axis scale (-1 to 1).

**Blueprint node:** Move Forward

**Gotcha:** Set bAddDefaultMovementBindings = false in your subclass constructor if you are binding Enhanced Input actions instead of legacy defaults.

```cpp
void APhotoModePawn::OnMoveAction(const FInputActionValue& Value)
{
    const FVector2D Axis = Value.Get<FVector2D>();
    MoveForward(Axis.Y);
    MoveRight(Axis.X);
}
```

### MoveUp_World

```cpp
virtual void MoveUp_World(float Val)
```

Adds vertical movement input along world +Z/-Z regardless of camera pitch.

- `Val`: Signed vertical scale (-1 to 1).

**Blueprint node:** Move Up World

**Gotcha:** Using MoveUp_World feels far more intuitive for drones and photo cameras than local camera-up movement.

```cpp
void APhotoModePawn::OnElevateAction(const FInputActionValue& Value)
{
    MoveUp_World(Value.Get<float>());
}
```

### GetCollisionComponent

```cpp
USphereComponent* GetCollisionComponent() const
```

Returns the default root USphereComponent used for pawn collision.

**Blueprint node:** Get Collision Component

**Gotcha:** For a noclip debug camera, set GetCollisionComponent()->SetCollisionProfileName(UCollisionProfile::NoCollision_ProfileName).

```cpp
if (USphereComponent* Sphere = GetCollisionComponent())
{
    Sphere->SetSphereRadius(24.0f);
    Sphere->SetCollisionResponseToChannel(ECC_Pawn, ECR_Ignore);
}
```

### GetMeshComponent

```cpp
UStaticMeshComponent* GetMeshComponent() const
```

Returns the default UStaticMeshComponent attached to the pawn.

**Blueprint node:** Get Mesh Component

**Gotcha:** Hide the default sphere mesh in photo-mode or first-person drone subclasses via SetHiddenInGame(true).

```cpp
if (UStaticMeshComponent* Mesh = GetMeshComponent())
{
    Mesh->SetHiddenInGame(true);
    Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
}
```
