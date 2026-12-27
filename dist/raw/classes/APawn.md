# APawn — Unreal Engine 5.9 Class Reference

> An Actor that can be possessed and controlled by a player or AI controller.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/Pawn.h"`
- **Category:** Actors & Pawns
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APawn/

## Overview

APawn extends AActor with the concept of possession: an APlayerController (human) or AAIController (AI) takes ownership of a Pawn and sends it input, camera orientation, and movement commands. Unlike ACharacter, APawn makes zero assumptions about shape or movement — making it ideal for vehicles, spaceships, drones, turrets, RTS cameras, or rolling balls.

**When to use:** Use APawn for non-humanoid controllable entities (ships, cars, birds, turrets, top-down cameras). If you need a walking, jumping, swimming, networked bipedal character out of the box, use ACharacter instead.

## Key Properties

- `Controller` (`TObjectPtr<AController>`): The PlayerController or AIController currently possessing this pawn.
- `AutoPossessPlayer` (`TEnumAsByte<EAutoReceiveInput::Type>`): Optionally auto-possess a level-placed pawn at Play start (e.g. Player0).
- `bUseControllerRotationYaw` (`uint8`): When true, the pawn rotates its Yaw to match the controller's ControlRotation.

## Key Lifecycle Events

- `SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)`: Called when a PlayerController possesses this pawn. Cast to UEnhancedInputComponent here to bind Input Actions.
- `PossessedBy(AController* NewController)`: Server-side hook called when a controller takes over this pawn.
- `UnPossessed()`: Called when the controller releases this pawn (e.g. exiting a vehicle).

## Core Functions

### AddMovementInput

```cpp
virtual void AddMovementInput(FVector WorldDirection, float ScaleValue = 1.0f, bool bForce = false)
```

Queues directional movement input for the pawn's UPawnMovementComponent to consume on the next movement step.

- `WorldDirection`: Normalized world-space direction to move (e.g. GetActorForwardVector()).
- `ScaleValue`: Signed input magnitude, typically from an Enhanced Input axis (-1.0 to 1.0).
- `bForce`: If true, applies input even when IsMoveInputIgnored() is true.

**Blueprint node:** Add Movement Input

**Gotcha:** AddMovementInput does nothing unless the pawn has a UPawnMovementComponent (like UFloatingPawnMovement or UCharacterMovementComponent).

```cpp
void ADronePawn::Move(const FInputActionValue& Value)
{
    const FVector2D Axis = Value.Get<FVector2D>();
    AddMovementInput(GetActorForwardVector(), Axis.Y);
    AddMovementInput(GetActorRightVector(), Axis.X);
}
```

### AddControllerYawInput / AddControllerPitchInput

```cpp
virtual void AddControllerYawInput(float Val)
```

Rotates the owning PlayerController's ControlRotation horizontally (Yaw) or vertically (Pitch) for mouse/gamepad look.

- `Val`: Turn delta from mouse X/Y or right-stick input.

**Blueprint node:** Add Controller Yaw Input / Add Controller Pitch Input

```cpp
void ADronePawn::Look(const FInputActionValue& Value)
{
    const FVector2D LookAxis = Value.Get<FVector2D>();
    AddControllerYawInput(LookAxis.X);
    AddControllerPitchInput(LookAxis.Y);
}
```

### GetController<T>

```cpp
template<class T> T* GetController() const
```

Returns the controller currently possessing this pawn, cast safely to T (such as APlayerController or AAIController).

- `T`: Target controller class to cast to.

**Blueprint node:** Get Controller

```cpp
if (APlayerController* PC = GetController<APlayerController>())
{
    PC->ClientStartCameraShake(ImpactShakeClass);
}
```

### GetControlRotation

```cpp
FRotator GetControlRotation() const
```

Returns the aim/view rotation of the possessing controller (where the player or AI is looking, independent of mesh rotation).

**Blueprint node:** Get Control Rotation

```cpp
const FRotator YawOnly(0.f, GetControlRotation().Yaw, 0.f);
const FVector Forward = FRotationMatrix(YawOnly).GetUnitAxis(EAxis::X);
AddMovementInput(Forward, MoveAxis.Y);
```

### IsLocallyControlled

```cpp
virtual bool IsLocallyControlled() const
```

Returns true if this pawn is controlled by the local player on this machine (useful for spawning HUDs or playing local-only feedback).

**Blueprint node:** Is Locally Controlled

```cpp
if (IsLocallyControlled())
{
    ShowCockpitHUD();
}
```
