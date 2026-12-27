# UInputModifier — Unreal Engine 5.9 Class Reference

> Pipeline transform step in Enhanced Input that reshapes raw input values—handling deadzones, axis swizzling, Y-inversion, and player look sensitivity.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "InputModifiers.h"`
- **Category:** Player Settings, Input & Haptics
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputModifier/

## Overview

UInputModifier instances run in sequence on an FInputActionValue before any UInputTrigger evaluates it. Built-in modifiers cover WASD swizzling, radial deadzones, and negation, while custom C++ modifiers are the cleanest way to apply runtime user settings like mouse sensitivity, ADS zoom scaling, or invert-Y directly inside the input pipeline.

**When to use:** Use UInputModifier subclasses to transform input values (sensitivity, invert-Y, deadzones, response curves) before they reach your character's bound action callbacks.

## Key Lifecycle Events

- `ModifyRaw(const UEnhancedPlayerInput* PlayerInput, FInputActionValue CurrentValue, float DeltaTime)`: Transforms CurrentValue and returns the modified FInputActionValue.

## Core Functions

### ModifyRaw

```cpp
virtual FInputActionValue ModifyRaw_Implementation(const UEnhancedPlayerInput* PlayerInput, FInputActionValue CurrentValue, float DeltaTime)
```

Transforms the incoming FInputActionValue (1D, 2D, or 3D) and returns the reshaped result for the next modifier in the chain.

- `PlayerInput`: Owning Enhanced Player Input instance.
- `CurrentValue`: Input value coming from the hardware or previous modifier.
- `DeltaTime`: Frame delta time in seconds.

**Blueprint node:** Override Modify Raw

**Gotcha:** Modifiers run in array order—place DeadZone before Scalar or ResponseCurve so tiny stick drift is zeroed before scaling.

```cpp
FInputActionValue ULookSensitivityModifier::ModifyRaw_Implementation(const UEnhancedPlayerInput* PlayerInput, FInputActionValue CurrentValue, float DeltaTime)
{
    FVector2D Look = CurrentValue.Get<FVector2D>();
    if (const UMyUserSettings* Settings = UMyUserSettings::GetMyUserSettings())
    {
        Look *= Settings->LookSensitivity;
        if (Settings->bInvertLookY) { Look.Y *= -1.0f; }
    }
    return FInputActionValue(Look);
}
```

### GetVisualizationColor

```cpp
virtual FLinearColor GetVisualizationColor_Implementation(FInputActionValue SampleValue, FInputActionValue FinalValue) const
```

Returns a color used by the Enhanced Input debugger to visualize how strongly this modifier altered the input.

- `SampleValue`: Input value before this modifier ran.
- `FinalValue`: Output value after this modifier ran.

**Blueprint node:** Override Get Visualization Color

**Gotcha:** Only used in development builds with 'showdebug enhancedinput' active.

```cpp
FLinearColor ULookSensitivityModifier::GetVisualizationColor_Implementation(FInputActionValue SampleValue, FInputActionValue FinalValue) const
{
    return FLinearColor(0.2f, 0.8f, 1.0f, 1.0f);
}
```

### GetExecutionPhase

```cpp
virtual EInputModifierExecutionPhase GetExecutionPhase() const
```

Controls whether this modifier runs per-key before combining mappings or once on the combined action value.

**Blueprint node:** N/A (C++ override)

**Gotcha:** Axis swizzles (turning W/S into Y-axis) belong on the individual key mapping, while radial deadzones belong on the Input Action itself.

```cpp
UInputModifierDeadZone* DeadZone = NewObject<UInputModifierDeadZone>(MoveAction);
DeadZone->LowerThreshold = 0.2f;
DeadZone->Type = EDeadZoneType::Radial;
MoveAction->Modifiers.Add(DeadZone);
```

### NewObject

```cpp
UInputModifierScalar* NewObject<UInputModifierScalar>(UObject* Outer)
```

Instantiates a built-in modifier dynamically when constructing runtime InputMappingContexts in C++.

- `Outer`: Outer UObject (usually the UInputAction or UInputMappingContext).

**Blueprint node:** Modifiers array in Input Action / Mapping Context editor

**Gotcha:** When attaching modifiers to a FEnhancedActionKeyMapping at runtime, call RequestRebuildControlMappings() on the EnhancedInputLocalPlayerSubsystem.

```cpp
FEnhancedActionKeyMapping& BackKey = IMC->MapKey(MoveAction, EKeys::S);
BackKey.Modifiers.Add(NewObject<UInputModifierSwizzleAxis>(IMC));
BackKey.Modifiers.Add(NewObject<UInputModifierNegate>(IMC));
```
