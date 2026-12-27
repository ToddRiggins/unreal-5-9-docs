# UCapsuleComponent — Unreal Engine 5.9 Class Reference

> A pill-shaped collision volume used as the default root collider for ACharacter.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/CapsuleComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCapsuleComponent/

## Overview

UCapsuleComponent is a vertical cylinder capped with two hemispheres. Because its rounded bottom slides smoothly up stairs, ramps, and uneven ground without snagging, it is the standard collider for characters and creatures.

**When to use:** Use UCapsuleComponent for bipedal/upright characters and narrow rounded triggers. Use UBoxComponent for rooms/doorways/crates and USphereComponent for radial pickups or blast zones.

## Key Properties

- `CapsuleHalfHeight` (`float`): Half the total height from center to top tip (always >= CapsuleRadius).
- `CapsuleRadius` (`float`): Radius of the cylinder and end hemispheres in cm.

## Core Functions

### InitCapsuleSize

```cpp
void InitCapsuleSize(float InRadius, float InHalfHeight)
```

Constructor helper that sets the capsule's initial radius and half-height without triggering runtime physics updates.

- `InRadius`: Capsule radius in cm (e.g. 42.f for a humanoid).
- `InHalfHeight`: Half total height in cm (e.g. 96.f for a 192cm tall character).

**Blueprint node:** Capsule Radius / Capsule Half Height properties

```cpp
GetCapsuleComponent()->InitCapsuleSize(42.f, 96.f);
```

### SetCapsuleSize

```cpp
void SetCapsuleSize(float InRadius, float InHalfHeight, bool bUpdateOverlaps = true)
```

Resizes the capsule dynamically at runtime (e.g. shrinking for a slide or prone stance).

- `InRadius`: New radius in cm.
- `InHalfHeight`: New half-height in cm.
- `bUpdateOverlaps`: Recalculate overlapping actors immediately.

**Blueprint node:** Set Capsule Size

```cpp
GetCapsuleComponent()->SetCapsuleSize(42.f, 48.f, true);
```

### GetScaledCapsuleRadius / GetScaledCapsuleHalfHeight

```cpp
float GetScaledCapsuleHalfHeight() const
```

Returns the effective radius or half-height after accounting for the component's world scale.

**Blueprint node:** Get Scaled Capsule Half Height

```cpp
const FVector Feet = GetActorLocation() - FVector(0.f, 0.f, GetCapsuleComponent()->GetScaledCapsuleHalfHeight());
```

### OnComponentBeginOverlap.AddDynamic

```cpp
FComponentBeginOverlapSignature OnComponentBeginOverlap
```

Binds a UFUNCTION callback whenever another overlapping collider enters the capsule.

**Blueprint node:** On Component Begin Overlap

```cpp
HazardCapsule->OnComponentBeginOverlap.AddDynamic(this, &AHazard::HandleOverlap);
```
