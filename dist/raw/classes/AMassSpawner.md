# AMassSpawner — Unreal Engine 5.9 Class Reference

> Level-placed spawner actor that populates Mass Entity crowds, swarms, or traffic along ZoneGraph lanes, EQS points, or bounding volumes.

- **Module:** `MassSpawner` (`PublicDependencyModuleNames.Add("MassSpawner");`)
- **Include:** `#include "MassSpawner.h"`
- **Category:** Mass Entity & Large-Scale Systems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AMassSpawner/

## Overview

AMassSpawner pairs one or more UMassEntityConfigAsset entries (with weighted proportions) with Spawn Data Generators (ZoneGraph, EQS, Random Box) to spawn hundreds or thousands of Mass entities cleanly on BeginPlay or on demand. Add "MassSpawner" to Build.cs.

**When to use:** Place AMassSpawner actors in your level for ambient city crowds, highway traffic, wildlife herds, or wave-based enemy swarms driven by Mass Entity.

## Key Properties

- `Count` (`int32`): Total number of Mass entities this spawner generates.
- `EntityTypes` (`TArray<FMassSpawnedEntityType>`): Weighted list of UMassEntityConfigAsset archetypes to spawn.
- `bAutoSpawnOnBeginPlay` (`bool`): If true, automatically runs DoSpawning() when the level begins.

## Key Lifecycle Events

- `OnSpawningFinishedEvent`: Blueprint-assignable delegate fired once all requested Mass entities finish spawning.

## Core Functions

### DoSpawning

```cpp
void DoSpawning()
```

Runs the configured Spawn Data Generators and spawns up to Count Mass entities into the world.

**Blueprint node:** Do Spawning

**Gotcha:** Turn off bAutoSpawnOnBeginPlay if you want to trigger DoSpawning() dynamically when a player enters a district or wave.

```cpp
if (HordeSpawner)
{
    HordeSpawner->DoSpawning();
}
```

### DoDespawning

```cpp
void DoDespawning()
```

Destroys all Mass entities currently owned by this AMassSpawner.

**Blueprint node:** Do Despawning

**Gotcha:** Great for resetting an arena wave or clearing crowds when transitioning to a boss cutscene.

```cpp
PlazaCrowdSpawner->DoDespawning();
```

### GetCount

```cpp
int32 GetCount() const
```

Returns the effective entity spawn count (factoring in platform scalability multipliers).

**Blueprint node:** Get Count

**Gotcha:** Mass scalability settings can automatically scale Count down on lower-end hardware — use GetCount() rather than reading raw Count directly.

```cpp
UE_LOG(LogTemp, Log, TEXT("Spawning %d Mass entities"), PlazaCrowdSpawner->GetCount());
```

### ScaleSpawningCount

```cpp
void ScaleSpawningCount(float Scale)
```

Applies a runtime multiplier to the spawner count (for difficulty modes or crowd-density graphics options).

- `Scale`: Multiplier (e.g., 0.5f for Low Crowd Density, 1.5f for Dense Crowds).

**Blueprint node:** Scale Spawning Count

**Gotcha:** Call ScaleSpawningCount() BEFORE calling DoSpawning() for it to affect the spawned batch.

```cpp
PlazaCrowdSpawner->ScaleSpawningCount(CrowdDensityMultiplier);
PlazaCrowdSpawner->DoSpawning();
```
