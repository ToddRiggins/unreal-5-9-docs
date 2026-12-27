# USphereComponent — Unreal Engine 5.9 Class Reference

> A lightweight spherical collision/overlap volume defined by a single radius.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SphereComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USphereComponent/

## Overview

USphereComponent is the fastest primitive collider in Chaos physics. It is the standard root collider for projectiles (fireballs, bullets, rockets), pickup magnet radii, interaction prompts, and proximity sensors.

**When to use:** Use USphereComponent for projectiles, proximity triggers, and radial pickup zones. Use UBoxComponent when your trigger needs flat walls or rectangular bounds.

## Key Properties

- `SphereRadius` (`float`): Radius of the sphere in centimeters.

## Core Functions

### InitSphereRadius

```cpp
void InitSphereRadius(float InSphereRadius)
```

Constructor helper that sets the sphere's initial radius.

- `InSphereRadius`: Radius in centimeters.

**Blueprint node:** Sphere Radius property

```cpp
CollisionSphere = CreateDefaultSubobject<USphereComponent>(TEXT("CollisionSphere"));
CollisionSphere->InitSphereRadius(16.f);
CollisionSphere->SetCollisionProfileName(TEXT("Projectile"));
RootComponent = CollisionSphere;
```

### SetSphereRadius

```cpp
void SetSphereRadius(float InSphereRadius, bool bUpdateOverlaps = true)
```

Changes the sphere's radius at runtime (e.g. upgrading a pickup magnet or expanding a shockwave).

- `InSphereRadius`: New radius in cm.
- `bUpdateOverlaps`: Recalculate overlaps immediately.

**Blueprint node:** Set Sphere Radius

```cpp
MagnetSphere->SetSphereRadius(450.f, /*bUpdateOverlaps=*/true);
```

### GetScaledSphereRadius

```cpp
float GetScaledSphereRadius() const
```

Returns the effective sphere radius after applying component scale.

**Blueprint node:** Get Scaled Sphere Radius

```cpp
const float RadiusMeters = InteractSphere->GetScaledSphereRadius() / 100.f;
```

### OnComponentHit.AddDynamic

```cpp
FComponentHitSignature OnComponentHit
```

Binds a UFUNCTION callback when the sphere hits blocking world geometry or another actor.

**Blueprint node:** On Component Hit

```cpp
CollisionSphere->OnComponentHit.AddDynamic(this, &ARocketProjectile::OnRocketHit);
```
