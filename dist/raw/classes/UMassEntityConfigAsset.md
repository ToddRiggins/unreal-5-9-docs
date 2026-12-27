# UMassEntityConfigAsset — Unreal Engine 5.9 Class Reference

> The "prefab" Data Asset for a Mass Entity — composes Traits (Movement, Avoidance, Visualization, StateTree, Agent Sync) into a reusable spawnable archetype.

- **Module:** `MassSpawner` (`PublicDependencyModuleNames.Add("MassSpawner");`)
- **Include:** `#include "MassEntityConfigAsset.h"`
- **Category:** Mass Entity & Large-Scale Systems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMassEntityConfigAsset/

## Overview

UMassEntityConfigAsset is how designers define Mass crowd members, zombies, or vehicles without writing C++ boilerplate. You stack UMassEntityTraitBase entries (like Assorted Fragments, Movement, Steering, Visualization, StateTree) and optionally inherit from a Parent config asset. Add "MassSpawner" to Build.cs.

**When to use:** Create a UMassEntityConfigAsset for every distinct Mass entity type (Civilian, PoliceCar, DroneSwarm, SkeletonArcher) and feed it to AMassSpawner or UMassSpawnerSubsystem.

## Key Properties

- `Config` (`FMassEntityConfig`): Holds the Parent config reference and the array of UMassEntityTraitBase entries.

## Key Lifecycle Events

- `GetOrCreateEntityTemplate(const UWorld& World)`: Compiles all Traits into a cached FMassEntityTemplate ready for high-speed batch spawning.

## Core Functions

### GetOrCreateEntityTemplate

```cpp
const FMassEntityTemplate& GetOrCreateEntityTemplate(const UWorld& World) const
```

Builds (or retrieves the cached) FMassEntityTemplate describing the archetype, initial fragment values, and shared fragments for this config.

- `World`: The UWorld in which entities will be spawned.

**Blueprint node:** C++ Mass Spawning

**Gotcha:** Pass this template directly to UMassSpawnerSubsystem::SpawnEntities() to spawn hundreds of entities in a single batch call.

```cpp
if (UMassSpawnerSubsystem* SpawnerSub = GetWorld()->GetSubsystem<UMassSpawnerSubsystem>())
{
    const FMassEntityTemplate& Template = SwarmConfigAsset->GetOrCreateEntityTemplate(*GetWorld());
    TArray<FMassEntityHandle> Spawned;
    SpawnerSub->SpawnEntities(Template, 250, Spawned);
}
```

### GetConfig

```cpp
const FMassEntityConfig& GetConfig() const
```

Returns the underlying FMassEntityConfig struct containing Parent config and Trait list.

**Blueprint node:** C++ Mass Config

**Gotcha:** Use Parent inheritance on FMassEntityConfig to share base movement/LOD traits across dozens of crowd variants.

```cpp
const FMassEntityConfig& Cfg = SwarmConfigAsset->GetConfig();
```

### FindTrait

```cpp
const UMassEntityTraitBase* FindTrait(TSubclassOf<UMassEntityTraitBase> TraitClass, bool bExactMatch = false) const
```

Searches this config asset (and its parent chain) for a specific Trait class such as UMassMovementTrait.

- `TraitClass`: Trait subclass to locate.
- `bExactMatch`: If false, matches subclasses of TraitClass too.

**Blueprint node:** C++ Mass Config

**Gotcha:** Helpful in editor validators to verify every crowd asset has a Visualization or LOD trait configured.

```cpp
const bool bHasTrait = SwarmConfigAsset->FindTrait(UMassEntityTraitBase::StaticClass()) != nullptr;
```

### ValidateEntityConfig

```cpp
void ValidateEntityConfig()
```

Checks for duplicate or conflicting Traits inside the config asset and logs warnings if misconfigured.

**Blueprint node:** Editor Validation

**Gotcha:** Call during automated content validation passes so broken Mass configs never slip into a build.

```cpp
SwarmConfigAsset->ValidateEntityConfig();
```
