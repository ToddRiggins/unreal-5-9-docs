# FRepMovement — Unreal Engine 5.9 Class Reference

> Compact replicated movement snapshot (location, rotation, velocity) used by actor movement replication.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/ReplicatedState.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRepMovement/

## Overview

Actors with Replicate Movement enabled send their transform and velocity using FRepMovement, stored in AActor::GetReplicatedMovement(). It quantizes location, rotation, and velocity to save bandwidth, and supports different rotation and location quantization levels. Simulated proxies use it to interpolate remote actors smoothly.

**When to use:** Inspect or customize FRepMovement when tuning movement replication precision, bandwidth, or custom movement replication.

## Key Properties

- `LinearVelocity` (`FVector`): Velocity of the actor.
- `AngularVelocity` (`FVector`): Angular velocity of the actor.
- `Location` (`FVector`): Replicated location.
- `Rotation` (`FRotator`): Replicated rotation.
- `bSimulatedPhysicSleep` (`uint8`): Whether the simulated physics body is sleeping.
- `LocationQuantizationLevel` (`EVectorQuantization`): Precision used when serializing location.

## Core Functions

### FillFrom

```cpp
void FillFrom(const AActor* InActor, const FVector& CustomLinearVelocity = FVector::ZeroVector, const FVector& CustomAngularVelocity = FVector::ZeroVector)
```

Fills the struct from an actor's current transform and velocity.

- `InActor (const AActor*)`: Actor to read movement from.

**Blueprint node:** C++ only

**Gotcha:** Only the server should produce authoritative movement.

```cpp
#include "Engine/ReplicatedState.h"

FRepMovement Snapshot;
Snapshot.FillFrom(this);
```

### CopyTo

```cpp
void CopyTo(AActor* InActor) const
```

Applies the stored location and rotation to an actor.

- `InActor (AActor*)`: Actor to update.

**Blueprint node:** C++ only

**Gotcha:** Applying directly can cause visible snapping; simulated proxies normally interpolate.

```cpp
Snapshot.CopyTo(ProxyActor);
```
