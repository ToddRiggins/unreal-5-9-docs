# UPrimitiveComponent — Unreal Engine 5.9 Class Reference

> Base class for all components that render geometry or participate in Chaos physics & collision.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/PrimitiveComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPrimitiveComponent/

## Overview

UPrimitiveComponent is the common parent of meshes and collision shapes. It owns collision profiles, overlap and hit events (OnComponentBeginOverlap, OnComponentHit), physics simulation, impulses, forces, and material slots.

**When to use:** You rarely instantiate UPrimitiveComponent directly — instead you interact with it as the common base type returned by FHitResult::GetComponent() or when writing generic collision/physics helpers that work on any mesh or collider.

## Key Properties

- `OnComponentBeginOverlap` (`FComponentBeginOverlapSignature`): Delegate fired when another overlapping primitive enters this component.
- `OnComponentEndOverlap` (`FComponentEndOverlapSignature`): Delegate fired when an overlapping primitive leaves.
- `OnComponentHit` (`FComponentHitSignature`): Delegate fired on a blocking impact (requires bNotifyRigidBodyCollision / Simulation Generates Hit Events).

## Core Functions

### SetCollisionProfileName

```cpp
virtual void SetCollisionProfileName(FName InCollisionProfileName, bool bUpdateOverlaps = true)
```

Applies a named collision preset from Project Settings (e.g. "BlockAll", "OverlapAllDynamic", "NoCollision", "Pawn").

- `InCollisionProfileName`: Exact preset name defined in Project Settings → Collision.
- `bUpdateOverlaps`: Recalculates overlaps immediately when true.

**Blueprint node:** Set Collision Profile Name

```cpp
TriggerBox->SetCollisionProfileName(TEXT("OverlapAllDynamic"));
```

### SetSimulatePhysics

```cpp
virtual void SetSimulatePhysics(bool bSimulate)
```

Enables or disables Chaos rigid-body physics simulation on this component.

- `bSimulate`: True to let Chaos gravity and forces drive this component.

**Blueprint node:** Set Simulate Physics

**Gotcha:** The component must have a collision preset that allows Physics (QueryAndPhysics or PhysicsOnly) and Mobility set to Movable.

```cpp
CrateMesh->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
CrateMesh->SetSimulatePhysics(true);
```

### AddImpulse / AddImpulseAtLocation

```cpp
virtual void AddImpulse(FVector Impulse, FName BoneName = NAME_None, bool bVelChange = false)
```

Applies an instantaneous velocity kick (explosions, shotgun blasts, knocks). Set bVelChange = true to ignore mass.

- `Impulse`: Impulse vector in kg·cm/s (or cm/s if bVelChange is true).
- `BoneName`: Optional bone name for ragdoll skeletal meshes.
- `bVelChange`: If true, treats Impulse as a direct velocity change regardless of object mass.

**Blueprint node:** Add Impulse / Add Impulse at Location

```cpp
const FVector BlastDir = (BarrelMesh->GetComponentLocation() - ExplosionCenter).GetSafeNormal();
BarrelMesh->AddImpulse(BlastDir * 900.f, NAME_None, /*bVelChange=*/true);
```

### SetMaterial / CreateAndSetMaterialInstanceDynamic

```cpp
UMaterialInstanceDynamic* CreateAndSetMaterialInstanceDynamic(int32 ElementIndex)
```

Creates a runtime-editable dynamic material instance on a material slot so you can animate parameters like Glow, Damage, or Dissolve.

- `ElementIndex`: Zero-based material slot index on the mesh.

**Blueprint node:** Create Dynamic Material Instance

```cpp
if (UMaterialInstanceDynamic* MID = MeshComp->CreateAndSetMaterialInstanceDynamic(0))
{
    MID->SetScalarParameterValue(TEXT("HitFlash"), 1.0f);
}
```

### IgnoreActorWhenMoving

```cpp
void IgnoreActorWhenMoving(AActor* Actor, bool bShouldIgnore)
```

Tells this component to ignore collisions with a specific actor (essential so a fired projectile does not immediately hit the shooter!).

- `Actor`: Actor to ignore (e.g. GetInstigator()).
- `bShouldIgnore`: True to ignore, false to re-enable collision.

**Blueprint node:** Ignore Actor when Moving

```cpp
CollisionSphere->IgnoreActorWhenMoving(GetInstigator(), true);
```
