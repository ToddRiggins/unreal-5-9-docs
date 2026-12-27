# URadialForceComponent — Unreal Engine 5.9 Class Reference

> Emits radial explosions, shockwaves, gravity wells, or continuous vortex push/pull forces onto nearby Chaos physics bodies and destructibles.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "PhysicsEngine/RadialForceComponent.h"`
- **Category:** Physics & Chaos
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/URadialForceComponent/

## Overview

URadialForceComponent applies either a one-shot radial impulse (FireImpulse) or a continuous per-tick radial force (positive = push outward, negative = pull inward) to every simulating object inside its Radius. It also automatically applies strain to Chaos Geometry Collections so explosions shatter walls cleanly.

**When to use:** Add URadialForceComponent to grenades, exploding barrels, black-hole gadgets, or shockwave spells whenever you want physically believable radial knockback without manually looping over overlaps.

## Key Properties

- `Radius` (`float`): Sphere radius (in cm) within which physics bodies receive force or impulse.
- `ImpulseStrength` (`float`): Magnitude of the one-shot blast when FireImpulse() is called.
- `bImpulseVelChange` (`bool`): If true, ignores object mass so heavy and light props fly back at the same velocity.
- `DestructibleDamage` (`float`): External strain applied to Chaos Geometry Collections inside the radius.

## Key Lifecycle Events

- `TickComponent()`: Applies continuous ForceStrength while active; disable Auto Activate for one-shot explosions.

## Core Functions

### FireImpulse

```cpp
virtual void FireImpulse()
```

Triggers an instant radial explosion impulse on all overlapping simulating bodies and Chaos destructibles.

**Blueprint node:** Fire Impulse

**Gotcha:** Disable bAutoActivate on grenades/barrels so the continuous ForceStrength doesn't push objects before detonation.

```cpp
RadialForce->Radius = 600.f;
RadialForce->ImpulseStrength = 1200.f;
RadialForce->bImpulseVelChange = true;
RadialForce->FireImpulse();
```

### AddObjectTypeToAffect

```cpp
virtual void AddObjectTypeToAffect(TEnumAsByte<enum EObjectTypeQuery> ObjectType)
```

Adds a collision object channel (such as PhysicsBody, Destructible, or Pawn) to the list of objects pushed by this force.

- `ObjectType`: EObjectTypeQuery channel to include in the radial sweep.

**Blueprint node:** Add Object Type to Affect

**Gotcha:** By default Pawn, PhysicsBody, Vehicle, and Destructible are included; add custom channels explicitly if your debris uses a custom Object Type.

```cpp
RadialForce->AddObjectTypeToAffect(UEngineTypes::ConvertToObjectType(ECC_GameTraceChannel1));
```

### RemoveObjectTypeToAffect

```cpp
virtual void RemoveObjectTypeToAffect(TEnumAsByte<enum EObjectTypeQuery> ObjectType)
```

Excludes a specific collision object type from receiving impulses or forces from this component.

- `ObjectType`: EObjectTypeQuery channel to ignore.

**Blueprint node:** Remove Object Type to Affect

**Gotcha:** Useful for preventing a gravity well from flinging Pawns while still pulling crates and debris.

```cpp
RadialForce->RemoveObjectTypeToAffect(UEngineTypes::ConvertToObjectType(ECC_Pawn));
RadialForce->ForceStrength = -250000.f;
```

### SetActive

```cpp
virtual void SetActive(bool bNewActive, bool bReset = false)
```

Turns continuous radial force ticking on or off (for vortexes, wind tunnels, or repulsor shields).

- `bNewActive`: True to start applying ForceStrength every tick; false to stop.
- `bReset`: Optional flag to reset internal component state.

**Blueprint node:** Set Active

**Gotcha:** SetActive(true) drives continuous ForceStrength; for an instant blast you still call FireImpulse().

```cpp
RadialForce->ForceStrength = -180000.f;
RadialForce->SetActive(true);
```
