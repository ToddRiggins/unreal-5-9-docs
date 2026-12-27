# USceneComponent — Unreal Engine 5.9 Class Reference

> An ActorComponent with a 3D transform (location, rotation, scale) and parent/child attachment hierarchy.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SceneComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USceneComponent/

## Overview

USceneComponent adds a 3D transform and parent-child tree to UActorComponent. Every mesh, collider, light, camera, and spring arm inherits from USceneComponent. You can also use a plain USceneComponent as a lightweight empty pivot or muzzle point inside an Actor.

**When to use:** Use USceneComponent directly as a dummy pivot, spawn point, or socket anchor inside an Actor. If you need visible geometry or physics collision, use UPrimitiveComponent subclasses like UStaticMeshComponent or UBoxComponent.

## Key Properties

- `Mobility` (`TEnumAsByte<EComponentMobility::Type>`): Static, Stationary, or Movable — movable components can move at runtime.

## Core Functions

### SetupAttachment

```cpp
void SetupAttachment(USceneComponent* InParent, FName InSocketName = NAME_None)
```

Constructor-only helper that parents this component under another USceneComponent (or named socket).

- `InParent`: Parent component (often RootComponent or GetMesh()).
- `InSocketName`: Optional socket name on the parent.

**Blueprint node:** Components hierarchy tree in Blueprint Editor

**Gotcha:** Only call SetupAttachment() inside a C++ constructor. At runtime (BeginPlay or later), use AttachToComponent() instead.

```cpp
ATurretActor::ATurretActor()
{
    RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
    TurretHead = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("TurretHead"));
    TurretHead->SetupAttachment(RootComponent);
    MuzzlePoint = CreateDefaultSubobject<USceneComponent>(TEXT("MuzzlePoint"));
    MuzzlePoint->SetupAttachment(TurretHead);
}
```

### GetComponentLocation / SetWorldLocation

```cpp
void SetWorldLocation(FVector NewLocation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)
```

Reads or sets this component's absolute world-space position.

- `NewLocation`: World-space position in cm.
- `bSweep`: When true, stops at blocking collisions.

**Blueprint node:** Get World Location / Set World Location

```cpp
const FVector SpawnLoc = MuzzlePoint->GetComponentLocation();
const FRotator SpawnRot = MuzzlePoint->GetComponentRotation();
GetWorld()->SpawnActor<AProjectile>(ProjectileClass, SpawnLoc, SpawnRot);
```

### SetRelativeLocation / SetRelativeRotation

```cpp
void SetRelativeRotation(FRotator NewRotation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)
```

Moves or rotates this component relative to its parent component — ideal for swinging doors, turret barrels, or radar dishes.

- `NewRotation`: Local rotation relative to the parent component.

**Blueprint node:** Set Relative Location / Set Relative Rotation

```cpp
DoorMesh->SetRelativeRotation(FRotator(0.f, CurrentOpenAngle, 0.f));
```

### SetVisibility

```cpp
void SetVisibility(bool bNewVisibility, bool bPropagateToChildren = false)
```

Shows or hides this scene component (and optionally all attached child components).

- `bNewVisibility`: True to render, false to hide.
- `bPropagateToChildren`: If true, also updates all child scene components.

**Blueprint node:** Set Visibility

```cpp
WeaponRoot->SetVisibility(false, /*bPropagateToChildren=*/true);
```
