# UAssetManager — Unreal Engine 5.9 Class Reference

> Global singleton that discovers UPrimaryDataAssets, streams assets asynchronously without hitches, and drives chunked packaging/DLC.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/AssetManager.h"`
- **Category:** Systems, Rendering & Net
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAssetManager/

## Overview

UAssetManager is Unreal's engine-level asset database and async loader. Instead of hard-referencing hundreds of heavy meshes, weapons, or characters (which bloats startup RAM and load times), you tag them as UPrimaryDataAssets or TSoftObjectPtrs and stream them in asynchronously through UAssetManager::Get().

**When to use:** Use UAssetManager whenever your game has an item database, character roster, cosmetics, or open-world streaming that should load asynchronously on demand without freezing the frame.

## Key Properties

- `StreamableManager` (`FStreamableManager`): Underlying async loader that streams FSoftObjectPath arrays on background threads.

## Key Lifecycle Events

- `StartInitialLoading()`: Override in a custom UAssetManager subclass for one-time startup work (such as calling UAbilitySystemGlobals::Get().InitGlobalData()).

## Core Functions

### Get

```cpp
static UAssetManager& Get()
```

Returns the global UAssetManager singleton reference (check IsInitialized() first in editor/commandlet edge cases).

**Blueprint node:** Get Asset Manager

**Gotcha:** If you subclass UAssetManager, register your subclass in Project Settings > Engine > General Settings > Asset Manager Class.

```cpp
if (UAssetManager::IsInitialized())
{
    UAssetManager& Manager = UAssetManager::Get();
}
```

### LoadPrimaryAsset

```cpp
TSharedPtr<FStreamableHandle> LoadPrimaryAsset(const FPrimaryAssetId& AssetToLoad, const TArray<FName>& LoadBundles = TArray<FName>(), FStreamableDelegate DelegateToCall = FStreamableDelegate(), TAsyncLoadPriority Priority = FStreamableManager::DefaultAsyncLoadPriority)
```

Asynchronously loads a UPrimaryDataAsset (and any optional Asset Bundles like "UI" or "Gameplay") and fires DelegateToCall when finished.

- `AssetToLoad`: FPrimaryAssetId identifying the asset (Type:Name).
- `LoadBundles`: Optional bundle names (e.g. {"UI"}) to load only icons instead of heavy 3D meshes.
- `DelegateToCall`: Callback invoked on the game thread once loading completes.

**Blueprint node:** Async Load Primary Asset

**Gotcha:** Keep the returned TSharedPtr<FStreamableHandle> alive as long as you want the loaded asset pinned in memory — releasing it allows GC to unload it.

```cpp
UAssetManager& AM = UAssetManager::Get();
ActiveLoadHandle = AM.LoadPrimaryAsset(WeaponAssetId, { FName("Gameplay") },
    FStreamableDelegate::CreateUObject(this, &AMyInventory::OnWeaponLoaded, WeaponAssetId));
```

### GetStreamableManager

```cpp
static FStreamableManager& GetStreamableManager()
```

Provides direct access to FStreamableManager::RequestAsyncLoad() for loading arbitrary TSoftObjectPtr / TSoftClassPtr paths asynchronously.

**Blueprint node:** Async Load Asset / Async Load Class Asset

**Gotcha:** Prefer RequestAsyncLoad() over LoadSynchronous() during gameplay so loading heavy textures or characters never causes a frame hitch.

```cpp
FStreamableManager& Streamable = UAssetManager::GetStreamableManager();
Streamable.RequestAsyncLoad(SoftEnemyClass.ToSoftObjectPath(), [this]()
{
    if (UClass* LoadedClass = SoftEnemyClass.Get())
    {
        GetWorld()->SpawnActor<AActor>(LoadedClass, SpawnTransform);
    }
});
```

### GetPrimaryAssetIdList

```cpp
bool GetPrimaryAssetIdList(FPrimaryAssetType PrimaryAssetType, TArray<FPrimaryAssetId>& OutPrimaryAssetIdList) const
```

Lists every registered Primary Asset ID of a given type (for example, all Weapons or all Levels) without loading them into memory.

- `PrimaryAssetType`: FPrimaryAssetType configured in Project Settings > Asset Manager.
- `OutPrimaryAssetIdList`: Populated with every matching FPrimaryAssetId.

**Blueprint node:** Get Primary Asset Id List

**Gotcha:** Ensure your asset folder is registered under Project Settings > Asset Manager > Primary Asset Types to Scan, otherwise this returns empty.

```cpp
TArray<FPrimaryAssetId> WeaponIds;
UAssetManager::Get().GetPrimaryAssetIdList(FPrimaryAssetType("Weapon"), WeaponIds);
```
