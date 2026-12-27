# FRandomStream — Unreal Engine 5.9 Class Reference

> Deterministic, seedable pseudorandom number generator for reproducible procedural levels, roguelike runs, and loot tables.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Math/RandomStream.h"`
- **Category:** Audio Mixing, Localization & Core Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRandomStream/

## Overview

Unlike global FMath::Rand() calls which share process-wide state, FRandomStream encapsulates its own integer seed and internal state. Passing the same seed produces the exact same sequence of integers, floats, and unit vectors on every machine—essential for roguelike run seeds, procedural dungeons, and deterministic replays.

**When to use:** Use FRandomStream whenever you want reproducible randomness from a shareable seed (procedural maps, loot rolls, recoil patterns, PCG).

## Key Lifecycle Events

- `Initialize(int32 InSeed)`: Seeds the stream deterministically so subsequent rolls are 100% reproducible.
- `Reset()`: Rewinds the stream back to its InitialSeed to replay the exact same sequence.

## Core Functions

### Initialize

```cpp
void Initialize(int32 InSeed)
```

Sets both InitialSeed and CurrentSeed to a deterministic integer seed.

- `InSeed`: Integer seed value (e.g., hashed from a player-entered run code).

**Blueprint node:** Set Random Stream Seed

**Gotcha:** Keep separate FRandomStream instances for map generation vs. loot drops so changing loot balance does not alter the dungeon layout for the same run seed.

```cpp
FRandomStream DungeonRng;
DungeonRng.Initialize(FCrc::StrCrc32(*RunSeedCode));
const int32 RoomCount = DungeonRng.RandRange(8, 14);
```

### RandRange

```cpp
int32 RandRange(int32 Min, int32 Max) const
```

Returns a deterministic random integer inclusively between Min and Max.

- `Min`: Minimum inclusive integer.
- `Max`: Maximum inclusive integer.

**Blueprint node:** Random Integer in Range from Stream

**Gotcha:** Remember Max is inclusive—for array indices pass RandRange(0, Array.Num() - 1).

```cpp
if (LootPool.Num() > 0)
{
    const int32 Index = LootRng.RandRange(0, LootPool.Num() - 1);
    SpawnLootItem(LootPool[Index]);
}
```

### FRandRange

```cpp
float FRandRange(float InMin, float InMax) const
```

Returns a deterministic random float between InMin and InMax.

- `InMin`: Lower float bound.
- `InMax`: Upper float bound.

**Blueprint node:** Random Float in Range from Stream

**Gotcha:** Use FRandRange for uniform scale/yaw variation when scattering procedural props.

```cpp
const float Yaw = PropRng.FRandRange(0.0f, 360.0f);
const float Scale = PropRng.FRandRange(0.85f, 1.35f);
```

### VRandCone

```cpp
FVector VRandCone(FVector const& Dir, float ConeHalfAngleRad) const
```

Returns a deterministic random unit vector inside a cone around Dir—ideal for weapon pellet spread.

- `Dir`: Normalized forward aim direction.
- `ConeHalfAngleRad`: Half-angle of the spread cone in radians (use FMath::DegreesToRadians).

**Blueprint node:** Random Unit Vector in Cone in Degrees from Stream

**Gotcha:** VRandCone takes radians in C++; convert degrees with FMath::DegreesToRadians(SpreadDeg).

```cpp
const float HalfAngleRad = FMath::DegreesToRadians(6.5f);
const FVector PelletDir = SpreadRng.VRandCone(AimForward, HalfAngleRad);
```
