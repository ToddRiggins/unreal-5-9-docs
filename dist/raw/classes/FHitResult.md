# FHitResult — Unreal Engine 5.9 Class Reference

> Detailed output struct describing a collision, line trace, or sweep impact.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/HitResult.h"`
- **Category:** Math & Spatial
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FHitResult/

## Overview

Whenever you run a line trace, sphere sweep, or receive an OnComponentHit callback, Unreal fills an FHitResult with everything you need to react: which actor and component were hit, the exact impact point, surface normal, bone name (for headshots!), physical material (for footsteps/bullet sparks), and distance.

**When to use:** Pass an FHitResult by reference to UWorld::LineTraceSingleByChannel, SweepSingleByChannel, or SetActorLocation(bSweep=true).

## Key Properties

- `bBlockingHit` (`uint8`): True if the trace or sweep encountered a blocking collision.
- `ImpactPoint` (`FVector_NetQuantize`): Exact world-space point where the surface was touched (best for spawning decals/sparks).
- `ImpactNormal` (`FVector_NetQuantizeNormal`): Surface normal at ImpactPoint (best for orienting decals or ricochets).
- `Distance` (`float`): Distance in centimeters from TraceStart to Location.
- `BoneName` (`FName`): Name of the skeletal bone hit (e.g. "head") when hitting a USkeletalMeshComponent.
- `PhysMaterial` (`TWeakObjectPtr<UPhysicalMaterial>`): Physical material of the hit surface (requires bReturnPhysicalMaterial = true in FCollisionQueryParams).

## Core Functions

### GetActor

```cpp
AActor* GetActor() const
```

Safely returns the AActor that was hit, or nullptr if the hit was world geometry with no owning actor or the actor was destroyed.

**Blueprint node:** Break Hit Result → Hit Actor

```cpp
FHitResult Hit;
if (GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility))
{
    if (AActor* Target = Hit.GetActor())
    {
        const float Mult = (Hit.BoneName == TEXT("head")) ? 2.0f : 1.0f;
        UGameplayStatics::ApplyPointDamage(Target, 25.f * Mult, (End - Start).GetSafeNormal(), Hit, GetController(), this, nullptr);
    }
}
```

### GetComponent

```cpp
UPrimitiveComponent* GetComponent() const
```

Returns the specific UPrimitiveComponent that was hit (e.g. a physics crate mesh to apply an impulse to).

**Blueprint node:** Break Hit Result → Hit Component

```cpp
if (UPrimitiveComponent* HitComp = Hit.GetComponent(); HitComp && HitComp->IsSimulatingPhysics())
{
    HitComp->AddImpulseAtLocation(ShotDir * 50000.f, Hit.ImpactPoint);
}
```

### IsValidBlockingHit

```cpp
bool IsValidBlockingHit() const
```

Returns true if bBlockingHit is set and the trace did not start already penetrating solid geometry.

**Blueprint node:** Break Hit Result (Blocking Hit && !Initial Overlap)

```cpp
if (Hit.IsValidBlockingHit())
{
    const FRotator DecalRot = Hit.ImpactNormal.Rotation();
    UGameplayStatics::SpawnDecalAtLocation(this, BulletDecalMat, FVector(8.f), Hit.ImpactPoint, DecalRot, 15.f);
}
```

### Reset

```cpp
void Reset(float InTime = 1.f, bool bPreserveTraceData = true)
```

Clears the FHitResult back to a clean no-hit state so you can reuse the struct across multiple traces.

- `InTime`: Default 1.f (no hit along trace).
- `bPreserveTraceData`: Keep TraceStart/TraceEnd if true.

**Blueprint node:** N/A (C++ struct helper)

```cpp
FHitResult Hit;
for (const FVector& RayEnd : PelletEnds)
{
    Hit.Reset();
    if (GetWorld()->LineTraceSingleByChannel(Hit, Muzzle, RayEnd, ECC_Visibility))
    {
        ProcessPelletHit(Hit);
    }
}
```
