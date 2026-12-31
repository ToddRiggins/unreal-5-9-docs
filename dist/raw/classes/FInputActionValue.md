# FInputActionValue — Unreal Engine 5.9 Class Reference

> The value delivered by an Enhanced Input action: a button state, a single axis, or a 2D or 3D vector.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "InputActionValue.h"`
- **Category:** Enhanced Input Values, Components & Remapping
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FInputActionValue/

## Overview

FInputActionValue packages the input produced by a UInputAction. Its type is Boolean, Axis1D, Axis2D, or Axis3D, matching the action's Value Type. A jump button uses Boolean, a throttle uses Axis1D, walking and looking usually use Axis2D, and a spacecraft that moves in every direction can use Axis3D. Input modifiers and triggers read and transform these values before your character receives them.

**When to use:** Use FInputActionValue in Enhanced Input callbacks when you only need the current input. Use FInputActionInstance when the callback also needs timing or the trigger event, such as showing how long the player has charged an attack.

## Key Properties

- `Value` (`FVector`): Protected storage for up to three input components. Read it through Get(), the index operator, or the Blueprint conversion functions.
- `ValueType` (`EInputActionValueType`): Protected type tag. A default-constructed value is a Boolean with a zero value.

## Core Functions

### Get

```cpp
template<typename T> T Get() const
```

Returns the stored input as bool, float, FVector2D, or FVector.

- `T`: The input type to read: bool, float (Axis1D), FVector2D (Axis2D), or FVector (Axis3D).

**Blueprint node:** Break Input Action Value; automatic conversions to bool, axes, and string

**Gotcha:** Match the template type to the Input Action asset. Only bool, float, FVector2D, and FVector are supported.

```cpp
#include "InputActionValue.h"

// In the callback bound to an Axis2D Move action:
const FVector2D MoveAxis = Value.Get<FVector2D>();
AddMovementInput(GetActorForwardVector(), MoveAxis.Y);
AddMovementInput(GetActorRightVector(), MoveAxis.X);
```

### GetMagnitude

```cpp
float GetMagnitude() const
```

Returns the strength of the input. For Boolean and Axis1D values it returns the X component; for Axis2D and Axis3D it returns the length of the vector.

**Blueprint node:** C++ only

**Gotcha:** For a negative Axis1D value, such as steering left, GetMagnitude() returns the negative X value unchanged. Use FMath::Abs if you need an unsigned strength.

```cpp
// Drive a vehicle engine sound from the throttle input.
const float Throttle = ThrottleValue.GetMagnitude();
UE_LOG(LogTemp, Log, TEXT("Throttle: %.2f"), Throttle);
```

### IsNonZero

```cpp
bool IsNonZero(float Tolerance = KINDA_SMALL_NUMBER) const
```

Returns true when the input reaches the given tolerance. Useful for deciding whether an idle character should start moving or breathing effects should change.

- `Tolerance (float)`: Minimum input length treated as nonzero. Defaults to KINDA_SMALL_NUMBER.

**Blueprint node:** C++ only

**Gotcha:** To reshape stick input for every consumer of an action, add a dead-zone input modifier to the action or mapping instead of repeating checks in callbacks.

```cpp
const bool bHasSteering = Value.IsNonZero(0.15f);
if (!bHasSteering)
{
    StopSteeringAnimation();
}
```

### GetValueType

```cpp
EInputActionValueType GetValueType() const
```

Returns which kind of input this value stores.

**Blueprint node:** Break Input Action Value

```cpp
if (Value.GetValueType() == EInputActionValueType::Axis2D)
{
    const FVector2D Look = Value.Get<FVector2D>();
    AddControllerYawInput(Look.X);
}
```

### ConvertToType

```cpp
FInputActionValue& ConvertToType(EInputActionValueType Type)
```

Changes the value type in place and returns the same value. Components that the new type does not use are cleared to zero.

- `Type (EInputActionValueType)`: The desired value type.

**Blueprint node:** C++ only

**Gotcha:** The bool constructor is explicit, so write FInputActionValue(true) when creating a button value.

```cpp
FInputActionValue Horizontal(EInputActionValueType::Axis3D, FVector(1.f, 0.5f, 1.f));
Horizontal.ConvertToType(EInputActionValueType::Axis2D); // Z becomes 0
```

### Reset

```cpp
void Reset()
```

Sets the stored input to zero while keeping its type.

**Blueprint node:** C++ only

```cpp
FInputActionValue SimulatedMove(FVector2D(0.f, 1.f));
SimulatedMove.Reset(); // Still Axis2D, now (0, 0)
const FString Debug = SimulatedMove.ToString();
```

### ToString

```cpp
FString ToString() const
```

Returns a readable string suited to the value type, for debugging controls.

**Blueprint node:** To String (InputActionValue)

```cpp
UE_LOG(LogTemp, Log, TEXT("Look input: %s"), *Value.ToString());
```
