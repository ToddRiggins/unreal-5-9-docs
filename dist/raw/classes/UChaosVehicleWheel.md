# UChaosVehicleWheel — Unreal Engine 5.9 Class Reference

> Per-wheel settings for a Chaos vehicle: radius, width, suspension, friction, steering, and whether the wheel is driven or braked.

- **Module:** `ChaosVehicles` (`PublicDependencyModuleNames.Add("ChaosVehicles");`)
- **Include:** `#include "ChaosVehicleWheel.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosVehicleWheel/

## Overview

UChaosVehicleWheel is a settings class, not a component. Think of it as the settings block of a Unity WheelCollider or a Godot VehicleWheel3D: radius, width, mass, suspension travel and stiffness, tire friction, and flags for steering, engine drive, handbrake, and ABS. A vehicle references wheel classes in its WheelSetups array, usually as Blueprint subclasses: one for front wheels (steering) and one for rear wheels (driven, handbrake).

**When to use:** Subclass UChaosVehicleWheel in Blueprint (or C++) for each wheel type, set the values, and assign the subclasses in the vehicle movement component's Wheel Setups together with the bone name of each wheel.

## Key Properties

- `WheelRadius` (`float`): Radius of the wheel in cm, used for suspension traces and rolling.
- `WheelWidth` (`float`): Width of the wheel in cm.
- `SuspensionMaxRaise / SuspensionMaxDrop` (`float`): How far the suspension can compress and extend.
- `FrictionForceMultiplier` (`float`): Scales tire grip; lower values make the wheel slide more.
- `bAffectedBySteering / bAffectedByEngine / bAffectedByHandbrake` (`bool`): Whether this wheel steers, receives engine torque, or locks with the handbrake.

## Core Functions

### GetSteerAngle

```cpp
float GetSteerAngle() const
```

Returns the current steering angle of this wheel in degrees.

**Blueprint node:** C++ only

**Gotcha:** Only meaningful while the wheel belongs to a simulating vehicle.

```cpp
#include "ChaosVehicleWheel.h"

void LogSteer(const UChaosVehicleWheel* Wheel)
{
    UE_LOG(LogTemp, Log, TEXT("Steer angle: %.1f"), Wheel->GetSteerAngle());
}
```

### GetRotationAngle

```cpp
float GetRotationAngle() const
```

Returns how far the wheel has rolled, in degrees, for spinning wheel visuals.

**Blueprint node:** C++ only

**Gotcha:** Wheel bones are usually animated by the Wheel Controller animation node, so you rarely need this unless you draw wheels yourself.

```cpp
void UMyWheelVisual::UpdateSpin(const UChaosVehicleWheel* Wheel)
{
    SetRelativeRotation(FRotator(Wheel->GetRotationAngle(), 0.f, 0.f));
}
```

### GetSuspensionOffset

```cpp
float GetSuspensionOffset() const
```

Returns the current suspension compression offset.

**Blueprint node:** C++ only

**Gotcha:** Use it for suspension animation or debug readouts; it changes every physics step.

```cpp
float ReadCompression(const UChaosVehicleWheel* Wheel)
{
    return Wheel->GetSuspensionOffset();
}
```
