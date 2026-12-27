# URotatingMovementComponent — Unreal Engine 5.9 Class Reference

> Zero-code continuous rotation component for spinning collectibles, radar dishes, ceiling fans, windmills, and orbiting hazards.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/RotatingMovementComponent.h"`
- **Category:** Gameplay, Movement, Subsystems & World Actors
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/URotatingMovementComponent/

## Overview

URotatingMovementComponent smoothly rotates an Actor's root (or any assigned UpdatedComponent) at a constant RotationRate every frame, with optional PivotTranslation offset for orbiting motion—saving you from writing boilerplate Tick rotation code on hundreds of props.

**When to use:** Use URotatingMovementComponent for spinning pickups, coins, radar scanners, turbines, windmills, and rotating laser traps.

## Key Properties

- `RotationRate` (`FRotator`): Angular velocity in degrees per second (Pitch, Yaw, Roll).
- `PivotTranslation` (`FVector`): Offset from the component origin around which rotation orbits.
- `bRotationInLocalSpace` (`bool`): True to spin around local axes (e.g., tilted propeller), false for world axes.

## Key Lifecycle Events

- `TickComponent()`: Applies RotationRate * DeltaTime to UpdatedComponent.

## Core Functions

### SetUpdatedComponent

```cpp
virtual void SetUpdatedComponent(USceneComponent* NewUpdatedComponent)
```

Assigns which specific SceneComponent to rotate (so you can spin just a radar dish or fan blade instead of the entire actor).

- `NewUpdatedComponent`: Target scene or mesh component to spin.

**Blueprint node:** Set Updated Component

**Gotcha:** By default, URotatingMovementComponent rotates the Actor's RootComponent—call SetUpdatedComponent(FanBladesMesh) in the constructor to spin only a sub-mesh!

```cpp
RotorSpinner = CreateDefaultSubobject<URotatingMovementComponent>(TEXT("RotorSpinner"));
RotorSpinner->SetUpdatedComponent(MainRotorMesh);
RotorSpinner->RotationRate = FRotator(0.f, 720.f, 0.f);
RotorSpinner->bRotationInLocalSpace = true;
```

### Activate

```cpp
virtual void Activate(bool bReset = false)
```

Starts or resumes spinning the target component.

- `bReset`: True to force reactivation even if already active.

**Blueprint node:** Activate

**Gotcha:** Set bAutoActivate = false on traps or machinery that should stay still until powered on.

```cpp
LaserSpinner->Activate(true);
```

### Deactivate

```cpp
virtual void Deactivate()
```

Stops ticking and freezes the component at its current rotation.

**Blueprint node:** Deactivate

**Gotcha:** Deactivating stops component Tick entirely, costing zero CPU while idle.

```cpp
WindmillSpinner->Deactivate();
```

### SetComponentTickEnabled

```cpp
virtual void SetComponentTickEnabled(bool bEnabled)
```

Enables or disables per-frame rotation updates directly.

- `bEnabled`: True to spin, false to pause.

**Blueprint node:** Set Component Tick Enabled

**Gotcha:** For distant decorative fans/props, disable tick when out of player range or drive rotation in a vertex shader instead.

```cpp
PickupSpinner->SetComponentTickEnabled(bIsNearby);
```
