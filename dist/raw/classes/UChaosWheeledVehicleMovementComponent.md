# UChaosWheeledVehicleMovementComponent — Unreal Engine 5.9 Class Reference

> The Chaos vehicle simulation component: engine, transmission, differential, suspension, wheels, steering, throttle, and brakes.

- **Module:** `ChaosVehicles` (`PublicDependencyModuleNames.Add("ChaosVehicles");`)
- **Include:** `#include "ChaosWheeledVehicleMovementComponent.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosWheeledVehicleMovementComponent/

## Overview

UChaosWheeledVehicleMovementComponent is the brain of a wheeled vehicle, similar to combining Unity WheelColliders with a car controller script, or Godot's VehicleBody3D plus VehicleWheel3D nodes. Each physics step it reads the driver inputs, runs the engine and gearbox model, applies suspension and tire forces through the wheel setups, and moves the skeletal mesh chassis. It also exposes the current gear, engine RPM, and forward speed so HUDs and engine sounds can react.

**When to use:** Use it (through AWheeledVehiclePawn) for arcade-to-simulation cars. Tune EngineSetup, TransmissionSetup, DifferentialSetup, and WheelSetups in the Details panel or in C++, and drive it with SetThrottleInput, SetBrakeInput, and SetSteeringInput.

## Key Properties

- `WheelSetups` (`TArray<FChaosWheelSetup>`): Which wheel class and bone each wheel uses.
- `EngineSetup` (`FVehicleEngineConfig`): Torque curve, max RPM, and engine braking.
- `TransmissionSetup` (`FVehicleTransmissionConfig`): Automatic or manual gearbox, gear ratios, and shift times.
- `DifferentialSetup` (`FVehicleDifferentialConfig`): Front-wheel, rear-wheel, or all-wheel drive split.

## Core Functions

### SetThrottleInput

```cpp
void SetThrottleInput(float Throttle)
```

Sets the throttle input, usually from 0 to 1, for the simulation.

- `Throttle (float)`: Throttle amount, usually 0 to 1.

**Blueprint node:** Set Throttle Input

**Gotcha:** Call this continuously (for example from an input action's Triggered event) because the value represents the current pedal position.

```cpp
#include "ChaosWheeledVehicleMovementComponent.h"

void UMyCarMovement::ApplyThrottle(float Value)
{
    SetThrottleInput(FMath::Clamp(Value, 0.f, 1.f));
}
```

### SetSteeringInput

```cpp
void SetSteeringInput(float Steering)
```

Sets the steering input from -1 (left) to 1 (right).

- `Steering (float)`: Steering amount.

**Blueprint node:** Set Steering Input

**Gotcha:** The steering setup scales the angle with speed, so raw input is not the final wheel angle.

```cpp
void UMyCarMovement::ApplySteering(float Value)
{
    SetSteeringInput(FMath::Clamp(Value, -1.f, 1.f));
}
```

### GetForwardSpeed

```cpp
float GetForwardSpeed() const
```

Returns the vehicle speed along its forward axis in cm/s.

**Blueprint node:** Get Forward Speed

**Gotcha:** Multiply by 0.036 to convert cm/s to km/h for a speedometer.

```cpp
float UMyCarMovement::GetSpeedKmh() const
{
    return GetForwardSpeed() * 0.036f;
}
```

### SetTargetGear

```cpp
void SetTargetGear(int32 GearNum, bool bImmediate)
```

Selects a target gear for manual shifting (negative for reverse, 0 for neutral).

- `GearNum (int32)`: Gear to shift to.
- `bImmediate (bool)`: Skip the shift time and change immediately.

**Blueprint node:** Set Target Gear

**Gotcha:** Manual gear selection only matters when the transmission is not automatic (bUseAutomaticGears = false).

```cpp
void UMyCarMovement::ShiftUp()
{
    SetTargetGear(GetCurrentGear() + 1, false);
}
```
