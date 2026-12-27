# UDataLayerManager — Unreal Engine 5.9 Class Reference

> Loads, activates, and unloads World Partition Data Layers at runtime — swapping whole city districts between intact/ruined, day/night, or quest states.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "WorldPartition/DataLayer/DataLayerManager.h"`
- **Category:** World Partition & PCG
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDataLayerManager/

## Overview

UDataLayerManager (retrieved via UWorld::GetDataLayerManager()) is UE 5.9's runtime API for controlling World Partition Data Layers. Designers assign actors to UDataLayerAsset layers (like DL_FestivalDecorations or DL_PostBossRuins), and your gameplay code transitions those layers between Unloaded, Loaded, and Activated dynamically.

**When to use:** Use UDataLayerManager for quest-driven world transformations, seasonal events, destructed city states, interior/exterior layer toggles, and streaming large optional encounters.

## Key Properties

- `OnDataLayerInstanceRuntimeStateChanged` (`FOnDataLayerInstanceRuntimeStateChanged`): Delegate fired whenever any Data Layer transitions between Unloaded, Loaded, and Activated.

## Key Lifecycle Events

- `UDataLayerManager::GetDataLayerManager(const UObject* WorldContextObject)`: Static helper to fetch the active world's UDataLayerManager.

## Core Functions

### GetDataLayerManager

```cpp
static UDataLayerManager* GetDataLayerManager(const UObject* WorldContextObject)
```

Returns the UDataLayerManager for the world containing WorldContextObject, or nullptr if the world does not use World Partition.

- `WorldContextObject`: Any Actor, Component, or UWorld pointer in the current world.

**Blueprint node:** Get Data Layer Manager

**Gotcha:** Always null-check the return value — non-World-Partition maps (such as small UI/menu levels) return nullptr.

```cpp
if (UDataLayerManager* DLManager = UDataLayerManager::GetDataLayerManager(this))
{
    DLManager->SetDataLayerRuntimeState(FestivalDataLayerAsset, EDataLayerRuntimeState::Activated);
}
```

### SetDataLayerRuntimeState

```cpp
bool SetDataLayerRuntimeState(const UDataLayerAsset* InDataLayerAsset, EDataLayerRuntimeState InState, bool bInIsRecursive = false)
```

Transitions a Runtime Data Layer (and optionally its child layers) to Unloaded, Loaded, or Activated.

- `InDataLayerAsset`: The UDataLayerAsset defining the layer.
- `InState`: EDataLayerRuntimeState::Unloaded, Loaded (streamed in memory but hidden), or Activated (visible and ticking).
- `bInIsRecursive`: If true, applies the state to nested child Data Layers too.

**Blueprint node:** Set Data Layer Runtime State

**Gotcha:** The Data Layer's Type must be set to Runtime (not Editor) in its Data Layer Instance properties, or runtime state changes are ignored.

```cpp
if (UDataLayerManager* DLManager = UDataLayerManager::GetDataLayerManager(this))
{
    DLManager->SetDataLayerRuntimeState(PeacefulTownLayer, EDataLayerRuntimeState::Unloaded);
    DLManager->SetDataLayerRuntimeState(InvadedTownLayer, EDataLayerRuntimeState::Activated);
}
```

### GetDataLayerInstanceEffectiveRuntimeState

```cpp
EDataLayerRuntimeState GetDataLayerInstanceEffectiveRuntimeState(const UDataLayerInstance* InDataLayerInstance) const
```

Returns the effective runtime state of a Data Layer Instance, factoring in parent layer states.

- `InDataLayerInstance`: Resolved UDataLayerInstance pointer from GetDataLayerInstanceFromAsset().

**Blueprint node:** Get Data Layer Instance Effective Runtime State

**Gotcha:** Use EffectiveRuntimeState rather than raw RuntimeState when Data Layers are nested in a hierarchy.

```cpp
if (const UDataLayerInstance* Inst = DLManager->GetDataLayerInstanceFromAsset(QuestLayerAsset))
{
    const bool bIsActive = DLManager->GetDataLayerInstanceEffectiveRuntimeState(Inst) == EDataLayerRuntimeState::Activated;
}
```

### GetDataLayerInstanceFromAsset

```cpp
const UDataLayerInstance* GetDataLayerInstanceFromAsset(const UDataLayerAsset* InDataLayerAsset) const
```

Looks up the active level's UDataLayerInstance corresponding to a UDataLayerAsset.

- `InDataLayerAsset`: Data Layer Asset reference stored in a UPROPERTY.

**Blueprint node:** Get Data Layer Instance from Asset

**Gotcha:** Returns nullptr if the Data Layer Asset is not added to the current level's World Data Layers actor.

```cpp
DLManager->SetDataLayerRuntimeState(BossArenaLayer, EDataLayerRuntimeState::Loaded);
```
