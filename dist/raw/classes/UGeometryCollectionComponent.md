# UGeometryCollectionComponent — Unreal Engine 5.9 Class Reference

> Renders and simulates Chaos Destruction fractured meshes — walls, pillars, glass, and props that crack, crumble, and shatter dynamically.

- **Module:** `GeometryCollectionEngine` (`PublicDependencyModuleNames.Add("GeometryCollectionEngine");`)
- **Include:** `#include "GeometryCollection/GeometryCollectionComponent.h"`
- **Category:** Physics & Chaos
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryCollectionComponent/

## Overview

UGeometryCollectionComponent plays back a Chaos UGeometryCollection asset created in Unreal's Fracture Mode. Pieces stay clustered as a single rigid body until external strain (from impacts, explosions, or Chaos Field Systems) exceeds their damage thresholds, at which point individual shards break loose and simulate physically. Add "GeometryCollectionEngine" to Build.cs.

**When to use:** Use UGeometryCollectionComponent for destructible cover, breakable crates, crumbling stone pillars, and environmental destruction powered by Chaos.

## Key Properties

- `RestCollection` (`TObjectPtr<const UGeometryCollection>`): The fractured Geometry Collection asset defining clusters, shards, and materials.
- `bNotifyBreaks` (`bool`): Must be true for OnChaosBreakEvent to fire when pieces fracture.
- `DamageThreshold` (`TArray<float>`): Strain thresholds per cluster hierarchy level before breaking.

## Key Lifecycle Events

- `OnChaosBreakEvent`: Multicast delegate fired when a shard breaks free, providing Location, Velocity, and Mass for spawning dust/sound.

## Core Functions

### ApplyExternalStrain

```cpp
void ApplyExternalStrain(int32 ItemIndex, const FVector& Location, float Radius = 0.f, int32 PropagationDepth = 0, float PropagationFactor = 1.f, float Strain = 0.f)
```

Applies localized breaking strain directly to a cluster or shard to fracture it on demand.

- `ItemIndex`: Transform index of the hit shard (from FHitResult::Item).
- `Location`: World-space impact point.
- `Radius`: Radius around Location in cm to apply strain.
- `PropagationDepth`: How many hierarchy levels deep the fracture propagates.
- `PropagationFactor`: Falloff multiplier per propagation step.
- `Strain`: Strain magnitude (must exceed DamageThreshold to break).

**Blueprint node:** Apply External Strain

**Gotcha:** FHitResult::Item gives you the exact shard index when a bullet line trace hits a UGeometryCollectionComponent.

```cpp
if (UGeometryCollectionComponent* GC = Cast<UGeometryCollectionComponent>(Hit.GetComponent()))
{
    GC->ApplyExternalStrain(Hit.Item, Hit.ImpactPoint, 75.f, 1, 0.75f, 500000.f);
    GC->ApplyLinearVelocity(Hit.Item, ShotDir * 600.f);
}
```

### ApplyBreakingLinearVelocity

```cpp
void ApplyBreakingLinearVelocity(int32 ItemIndex, const FVector& LinearVelocity)
```

Applies an immediate linear velocity burst to newly fractured shards so debris flies outward dramatically.

- `ItemIndex`: Shard index to push (or INDEX_NONE for all active shards).
- `LinearVelocity`: World-space velocity vector in cm/s.

**Blueprint node:** Apply Breaking Linear Velocity

**Gotcha:** ApplyExternalStrain() breaks the cluster first; follow up with velocity or a Chaos Field for cinematic outward scatter.

```cpp
GC->ApplyBreakingLinearVelocity(Hit.Item, Hit.ImpactNormal * -900.f);
```

### SetNotifyBreaks

```cpp
void SetNotifyBreaks(bool bNewNotifyBreaks)
```

Enables or disables Chaos break event notifications (OnChaosBreakEvent) for VFX and audio hooks.

- `bNewNotifyBreaks`: True to emit break events to Blueprint and C++ listeners.

**Blueprint node:** Set Notify Breaks

**Gotcha:** Leave bNotifyBreaks off on huge background rubble piles if you don't need per-shard callbacks, to avoid spamming audio voices.

```cpp
GC->SetNotifyBreaks(true);
GC->OnChaosBreakEvent.AddDynamic(this, &ADestructibleWall::HandleChaosBreak);
```

### CrumbleActiveClusters

```cpp
void CrumbleActiveClusters()
```

Forces all currently active clusters in the Geometry Collection to crumble down into individual leaf pieces.

**Blueprint node:** Crumble Active Clusters

**Gotcha:** Great for collapsing a boss arena floor or finishing off a weakened barricade in one clean call.

```cpp
BridgeGC->CrumbleActiveClusters();
```
