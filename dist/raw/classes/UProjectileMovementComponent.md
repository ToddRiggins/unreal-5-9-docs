# UProjectileMovementComponent — Unreal Engine 5.9 Class Reference

> Moves an Actor along a ballistic, bouncing, or homing trajectory without needing rigid-body physics.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/ProjectileMovementComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UProjectileMovementComponent/

## Overview

UProjectileMovementComponent updates its owning Actor's root component every frame with swept collision, optional gravity arc, ricochet bouncing, velocity rotation alignment, and target homing — making arrows, rockets, grenades, and magic bolts trivial to implement.

**When to use:** Use UProjectileMovementComponent for physical projectiles (rockets, arrows, grenades, plasma bolts). For instant hitscan weapons, use UWorld::LineTraceSingleByChannel instead.

## Key Properties

- `InitialSpeed / MaxSpeed` (`float`): Launch speed and maximum speed cap in cm/s.
- `bRotationFollowsVelocity` (`uint8`): Automatically rotates the projectile so its forward axis points along its flight arc (great for arrows).
- `bShouldBounce` (`uint8`): When true, bounces off surfaces using Bounciness instead of stopping on first impact.
- `ProjectileGravityScale` (`float`): 0.0 for laser/rocket straight flight; 1.0 for realistic grenade/arrow drop.
- `OnProjectileStop / OnProjectileBounce` (`Delegate`): Events fired when the projectile stops or bounces off a surface.

## Core Functions

### SetVelocityInLocalSpace

```cpp
virtual void SetVelocityInLocalSpace(FVector NewVelocity)
```

Sets the projectile's velocity relative to the actor's current rotation (e.g. FVector(InitialSpeed, 0, 0) to fly forward).

- `NewVelocity`: Local-space velocity vector in cm/s.

**Blueprint node:** Set Velocity in Local Space

```cpp
ProjectileMovement = CreateDefaultSubobject<UProjectileMovementComponent>(TEXT("ProjectileMovement"));
ProjectileMovement->InitialSpeed = 1600.f;
ProjectileMovement->MaxSpeed = 1600.f;
ProjectileMovement->bShouldBounce = true;
ProjectileMovement->Bounciness = 0.45f;
ProjectileMovement->ProjectileGravityScale = 1.0f;
```

### HomingTargetComponent

```cpp
TWeakObjectPtr<USceneComponent> HomingTargetComponent
```

When bIsHomingProjectile is true, steers the projectile toward this target scene component using HomingAccelerationMagnitude.

**Blueprint node:** Set Homing Target Component

```cpp
ProjectileMovement->bIsHomingProjectile = true;
ProjectileMovement->HomingAccelerationMagnitude = 6000.f;
ProjectileMovement->HomingTargetComponent = EnemyActor->GetRootComponent();
```

### StopSimulating

```cpp
virtual void StopSimulating(const FHitResult& HitResult)
```

Halts projectile movement and broadcasts OnProjectileStop (useful for sticking an arrow into a wall).

- `HitResult`: The impact FHitResult that stopped the projectile.

**Blueprint node:** Stop Simulating

```cpp
void AArrow::OnArrowHit(const FHitResult& Impact)
{
    ProjectileMovement->StopSimulating(Impact);
    if (Impact.GetComponent())
    {
        AttachToComponent(Impact.GetComponent(), FAttachmentTransformRules::KeepWorldTransform, Impact.BoneName);
    }
}
```

### IsVelocityUnderSimulationThreshold

```cpp
bool IsVelocityUnderSimulationThreshold() const
```

Returns true once a bouncing projectile has slowed down below BounceVelocityStopSimulatingThreshold.

**Blueprint node:** Is Velocity Under Simulation Threshold

```cpp
if (ProjectileMovement->IsVelocityUnderSimulationThreshold())
{
    ArmProximityMine();
}
```
