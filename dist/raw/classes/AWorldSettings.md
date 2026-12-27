# AWorldSettings — Unreal Engine 5.9 Class Reference

> Per-level configuration actor storing gravity, KillZ height, GameMode override, global time dilation, and World Partition settings.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/WorldSettings.h"`
- **Category:** Match Flow, Volumes, Cameras & Platforms
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AWorldSettings/

## Overview

Every UWorld owns an AWorldSettings actor accessible via GetWorld()->GetWorldSettings(). Designers edit it in the World Settings panel to set a level's GameMode override, custom gravity (such as low-gravity moon maps), KillZ abyss floor, and audio reverb; programmers query or modify it at runtime for bullet-time slow motion, pause state, and world gravity.

**When to use:** Access AWorldSettings via GetWorld()->GetWorldSettings() to read or adjust global gravity, KillZ, time dilation (slow-motion), or custom per-map metadata.

## Key Properties

- `DefaultGameMode` (`TSubclassOf<AGameModeBase>`): Per-level GameMode override taking priority over Project Settings.
- `KillZ` (`float`): World Z coordinate below which actors receive FellOutOfWorld() and are destroyed.
- `GlobalGravityZ` (`float`): Custom gravity Z override when bGlobalGravitySet is true (default -980 cm/s^2).
- `TimeDilation` (`float`): Global world simulation speed multiplier (1.0 = normal, 0.25 = bullet time).

## Key Lifecycle Events

- `NotifyBeginPlay()`: Invoked by the engine to kick off BeginPlay across all actors in the level.

## Core Functions

### GetGravityZ

```cpp
virtual float GetGravityZ() const
```

Returns the effective world gravity in cm/s^2 (accounting for bGlobalGravitySet or default physics gravity).

**Blueprint node:** Get World Gravity Z

**Gotcha:** Gravity is negative on Z (default -980.0); use GetGravityZ() in projectile arc math so custom low-gravity maps work automatically.

```cpp
const float GravityZ = GetWorld()->GetWorldSettings()->GetGravityZ();
const float FlightTime = (2.0f * InitialVelZ) / FMath::Abs(GravityZ);
```

### SetTimeDilation

```cpp
virtual float SetTimeDilation(float NewTimeDilation)
```

Sets global world time dilation (clamped between MinGlobalTimeDilation and MaxGlobalTimeDilation) for hit-stop or slow-motion effects.

- `NewTimeDilation`: Desired global time scale (e.g. 0.2f for slow-mo, 1.0f for normal).

**Blueprint node:** Set Global Time Dilation

**Gotcha:** To keep the player moving at normal speed during global slow-mo, set PlayerActor->CustomTimeDilation = 1.0f / GlobalDilation.

```cpp
if (AWorldSettings* WS = GetWorld()->GetWorldSettings())
{
    WS->SetTimeDilation(0.15f);
}
```

### GetEffectiveTimeDilation

```cpp
float GetEffectiveTimeDilation() const
```

Returns the combined world time dilation including both TimeDilation and Cinematic/Matinee time dilation.

**Blueprint node:** Get Global Time Dilation

**Gotcha:** Always read GetEffectiveTimeDilation() instead of the raw TimeDilation property when compensating real-time UI or camera motion.

```cpp
const float WorldScale = GetWorld()->GetWorldSettings()->GetEffectiveTimeDilation();
Hero->CustomTimeDilation = (WorldScale > KINDA_SMALL_NUMBER) ? (1.0f / WorldScale) : 1.0f;
```

### GetDefaultPhysicsVolume

```cpp
APhysicsVolume* GetDefaultPhysicsVolume() const
```

Returns the fallback APhysicsVolume applied to actors when they are not inside any placed volume (e.g. open air).

**Blueprint node:** N/A (C++ physics query)

**Gotcha:** Use this when resetting an actor's physics volume or checking default air fluid friction.

```cpp
if (APhysicsVolume* DefaultVol = GetWorld()->GetWorldSettings()->GetDefaultPhysicsVolume())
{
    const float AirFriction = DefaultVol->FluidFriction;
}
```
