# AWheeledVehiclePawn — Unreal Engine 5.9 Class Reference

> The ready-made pawn for cars, trucks, and bikes: a skeletal mesh chassis plus a Chaos wheeled vehicle movement component.

- **Module:** `ChaosVehicles` (`PublicDependencyModuleNames.Add("ChaosVehicles");`)
- **Include:** `#include "WheeledVehiclePawn.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AWheeledVehiclePawn/

## Overview

AWheeledVehiclePawn is the Chaos Vehicles equivalent of a Unity car prefab built on WheelColliders, or a Godot VehicleBody3D scene. It derives from APawn and creates two default components: a USkeletalMeshComponent that is the root (the vehicle body, with physics bodies for the chassis and wheels) and a UChaosWheeledVehicleMovementComponent that runs the engine, transmission, suspension, and wheel simulation. You normally subclass it in C++ or Blueprint, assign a skeletal mesh and wheel setups, and feed throttle, brake, and steering input into the movement component.

**When to use:** Use AWheeledVehiclePawn when you want a drivable wheeled vehicle without building the physics setup yourself. For characters on foot use ACharacter; for custom vehicles assembled from separate simulated parts, look at the Chaos Modular Vehicle plugin instead.

## Key Properties

- `Mesh` (`USkeletalMeshComponent*`): The skeletal mesh chassis. It is the root component and simulates physics.
- `VehicleMovementComponent` (`UChaosVehicleMovementComponent*`): The movement component that simulates the vehicle. For wheeled vehicles this is a UChaosWheeledVehicleMovementComponent.

## Core Functions

### GetMesh

```cpp
USkeletalMeshComponent* GetMesh() const
```

Returns the vehicle's skeletal mesh component.

**Blueprint node:** Get Mesh

**Gotcha:** The mesh needs a Physics Asset with bodies for the chassis and wheels; a plain render mesh will not simulate.

```cpp
#include "WheeledVehiclePawn.h"

void AMyCar::LogChassis()
{
    if (USkeletalMeshComponent* Chassis = GetMesh())
    {
        UE_LOG(LogTemp, Log, TEXT("Chassis: %s"), *Chassis->GetName());
    }
}
```

### GetVehicleMovementComponent

```cpp
UChaosVehicleMovementComponent* GetVehicleMovementComponent() const
```

Returns the movement component that drives the simulation.

**Blueprint node:** C++ accessor

**Gotcha:** Cast the result to UChaosWheeledVehicleMovementComponent before calling wheel-specific functions such as SetThrottleInput.

```cpp
#include "ChaosWheeledVehicleMovementComponent.h"

UChaosWheeledVehicleMovementComponent* AMyCar::GetWheeledMovement() const
{
    return Cast<UChaosWheeledVehicleMovementComponent>(GetVehicleMovementComponent());
}
```

### GetVehicleMovement

```cpp
UChaosVehicleMovementComponent* GetVehicleMovement() const
```

Blueprint-friendly accessor that returns the same movement component.

**Blueprint node:** Get Vehicle Movement

**Gotcha:** In C++ either accessor works; GetVehicleMovement is the one exposed to Blueprint as a pure node.

```cpp
void AMyCar::Throttle(const FInputActionValue& Value)
{
    if (UChaosWheeledVehicleMovementComponent* Move = GetWheeledMovement())
    {
        Move->SetThrottleInput(Value.Get<float>());
    }
}
```
