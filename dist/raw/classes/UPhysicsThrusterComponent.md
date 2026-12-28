# UPhysicsThrusterComponent — Unreal Engine 5.9 Class Reference

> Scene component that continuously pushes the physics body it is attached to along its negative X axis.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "PhysicsEngine/PhysicsThrusterComponent.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicsThrusterComponent/

## Overview

UPhysicsThrusterComponent applies a constant force to the simulating primitive it is attached to, like a rocket thruster or a boat motor. The force points along the component's negative X axis and is scaled by ThrustStrength. It is similar to calling AddForce every physics frame in Unity, or applying a constant force in Godot, but as a placeable component. APhysicsThruster is an actor wrapper around the same component.

**When to use:** Attach one or more thruster components to a simulating mesh for rockets, hovercraft, or space ships. Rotate the component to aim the thrust, and change ThrustStrength at runtime for throttle.

## Key Properties

- `ThrustStrength` (`float`): Strength of the thrust force.

## Core Functions

### ThrustStrength

```cpp
float ThrustStrength
```

Property: magnitude of the continuous force applied to the attached body.

**Blueprint node:** Thrust Strength

**Gotcha:** The attached primitive must simulate physics, otherwise the thrust has nothing to move.

```cpp
#include "PhysicsEngine/PhysicsThrusterComponent.h"

void AMyShip::SetThrottle(float Throttle)
{
    MainThruster->ThrustStrength = Throttle * 50000.f;
}
```

### AttachToComponent

```cpp
bool AttachToComponent(USceneComponent* Parent, const FAttachmentTransformRules& Rules, FName SocketName = NAME_None)
```

Attaches the thruster to the physics body it should push (inherited from USceneComponent).

- `Parent (USceneComponent*)`: Simulating component to push.

**Blueprint node:** Attach Component To Component

**Gotcha:** Place the thruster away from the center of mass if you want thrust to also rotate the body.

```cpp
MainThruster->AttachToComponent(HullMesh, FAttachmentTransformRules::SnapToTargetNotIncludingScale, TEXT("ThrusterSocket"));
```

### SetRelativeRotation

```cpp
void SetRelativeRotation(FRotator NewRotation)
```

Aims the thruster; force is applied opposite the component's X axis (inherited from USceneComponent).

- `NewRotation (FRotator)`: New relative rotation.

**Blueprint node:** Set Relative Rotation

**Gotcha:** Remember the thrust direction is negative X, so a thruster pointing backward pushes the ship forward.

```cpp
LiftThruster->SetRelativeRotation(FRotator(90.f, 0.f, 0.f));
```
