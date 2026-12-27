# UInputAction — Unreal Engine 5.9 Class Reference

> Data asset representing an abstract player intent (Jump, Move, Fire, Interact) independent of physical keys.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "InputAction.h"`
- **Category:** Input & Data
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputAction/

## Overview

A UInputAction defines WHAT the player is trying to do and what value type it produces (Digital bool, 1D Axis float, 2D Axis FVector2D, or 3D Axis FVector) — never which physical button triggers it. Physical key bindings live in UInputMappingContext so keyboard, gamepad, and rebinding all work seamlessly.

**When to use:** Create one UInputAction asset per player intent (IA_Move, IA_Look, IA_Jump, IA_Fire, IA_Interact) and expose UPROPERTY(EditDefaultsOnly) TObjectPtr<UInputAction> references on your Character or Controller.

## Key Properties

- `ValueType` (`EInputActionValueType`): Boolean (button), Axis1D (trigger), Axis2D (WASD/stick), or Axis3D (6-DOF flight).
- `Triggers` (`TArray<TObjectPtr<UInputTrigger>>`): Default triggers such as Pressed, Hold, Tap, or Pulse.
- `Modifiers` (`TArray<TObjectPtr<UInputModifier>>`): Default modifiers such as DeadZone, Scalar, or Smooth.

## Core Functions

### FInputActionValue::Get<T>

```cpp
template<typename T> T Get() const
```

Extracts the typed value inside your Bound Action callback (bool, float, FVector2D, or FVector matching ValueType).

- `T`: bool, float, FVector2D, or FVector matching the UInputAction's ValueType.

**Blueprint node:** Action Value pin on EnhancedInputAction node

```cpp
void AHeroCharacter::Move(const FInputActionValue& Value)
{
    const FVector2D MoveVec = Value.Get<FVector2D>();
    const FRotator YawRot(0.f, GetControlRotation().Yaw, 0.f);
    AddMovementInput(FRotationMatrix(YawRot).GetUnitAxis(EAxis::X), MoveVec.Y);
    AddMovementInput(FRotationMatrix(YawRot).GetUnitAxis(EAxis::Y), MoveVec.X);
}
```

### ValueType inspection

```cpp
EInputActionValueType ValueType
```

Configured in the Input Action asset editor; controls how FInputActionValue interprets raw hardware input.

**Blueprint node:** Value Type dropdown in Input Action asset

```cpp
UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Input")
TObjectPtr<UInputAction> MoveAction;

UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Input")
TObjectPtr<UInputAction> JumpAction;
```

### bConsumeInput

```cpp
bool bConsumeInput
```

When true (default), blocks lower-priority mapping contexts from also receiving the same key press.

**Blueprint node:** Consume Input checkbox

```cpp
// Set bConsumeInput = false in the IA_DebugOverlay asset so gameplay keys pass through.
```

### bTriggerWhenPaused

```cpp
bool bTriggerWhenPaused
```

Enable this on your IA_Pause / IA_MenuBack Input Action so players can unpause while the game is paused!

**Blueprint node:** Trigger When Paused checkbox

**Gotcha:** Forgetting to enable Trigger When Paused on IA_Pause is the #1 reason players get stuck on a pause screen!

```cpp
void AMyPlayerController::TogglePause()
{
    SetPause(!IsPaused());
}
```
