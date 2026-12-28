# FCollisionQueryParams — Unreal Engine 5.9 Class Reference

> Options for line, sweep, and overlap queries: which actors to ignore, whether to use complex collision, and whether to return physical materials.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "CollisionQueryParams.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FCollisionQueryParams/

## Overview

FCollisionQueryParams is the settings bag you pass to UWorld trace functions such as LineTraceSingleByChannel. It is the equivalent of a Unity QueryTriggerInteraction plus layer filtering options, or Godot's PhysicsRayQueryParameters3D. You can give the query a debug name, ignore specific actors or components, ask for complex (per-triangle) collision, and request physical materials in the hit result.

**When to use:** Create one FCollisionQueryParams per trace (or reuse one) whenever the default query is not enough: ignoring the shooter, tracing against complex collision, or needing the physical material of the surface hit.

## Key Properties

- `TraceTag` (`FName`): Debug name shown by trace debugging tools.
- `bTraceComplex` (`bool`): Trace against complex per-triangle collision instead of simple collision.
- `bReturnPhysicalMaterial` (`bool`): Fill in the physical material on hit results.
- `bFindInitialOverlaps` (`bool`): Report overlaps at the start of a sweep.

## Core Functions

### AddIgnoredActor

```cpp
void AddIgnoredActor(const AActor* InIgnoreActor)
```

Excludes an actor from the query.

- `InIgnoreActor (const AActor*)`: Actor to ignore.

**Blueprint node:** C++ only

**Gotcha:** Ignoring the instigator or the tracing actor prevents a weapon trace from hitting the shooter.

```cpp
#include "CollisionQueryParams.h"

bool AMyWeapon::FireTrace(FHitResult& Hit)
{
    FCollisionQueryParams Params(SCENE_QUERY_STAT(WeaponTrace), false, GetOwner());
    Params.AddIgnoredActor(GetInstigator());
    return GetWorld()->LineTraceSingleByChannel(Hit, MuzzleStart, MuzzleEnd, ECC_Visibility, Params);
}
```

### AddIgnoredActors

```cpp
void AddIgnoredActors(const TArray<AActor*>& InIgnoreActors)
```

Excludes several actors at once.

- `InIgnoreActors (const TArray<AActor*>&)`: Actors to ignore.

**Blueprint node:** C++ only

**Gotcha:** Pass actors, not components; use AddIgnoredComponent for individual components.

```cpp
TArray<AActor*> Teammates;
GetTeammates(Teammates);
Params.AddIgnoredActors(Teammates);
```

### FCollisionQueryParams constructor

```cpp
FCollisionQueryParams(FName InTraceTag = NAME_None, bool bInTraceComplex = false, const AActor* InIgnoreActor = nullptr)
```

Creates query parameters with an optional debug tag, complex-collision flag, and one ignored actor.

- `InTraceTag (FName)`: Debug name.
- `bInTraceComplex (bool)`: Use complex collision.
- `InIgnoreActor (const AActor*)`: Optional actor to ignore.

**Blueprint node:** C++ only

**Gotcha:** SCENE_QUERY_STAT(Name) gives a readable tag in non-shipping builds and compiles away in shipping builds.

```cpp
FCollisionQueryParams ComplexParams(SCENE_QUERY_STAT(FootstepTrace), true);
ComplexParams.bReturnPhysicalMaterial = true;
```
