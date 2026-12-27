# UAssetRegistryHelpers — Unreal Engine 5.9 Class Reference

> Blueprint-friendly static helper library for querying the Asset Registry, resolving FAssetData entries, and reading asset metadata tags without loading assets.

- **Module:** `AssetRegistry` (`PublicDependencyModuleNames.Add("AssetRegistry");`)
- **Include:** `#include "AssetRegistry/AssetRegistryHelpers.h"`
- **Category:** Editor Subsystems, Asset Registry & Validation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAssetRegistryHelpers/

## Overview

UAssetRegistryHelpers provides clean static functions for working with FAssetData structs—letting both C++ and Blueprints inspect asset paths, check if an asset is already loaded, read indexed metadata tags, or load an asset on demand.

**When to use:** Use UAssetRegistryHelpers alongside IAssetRegistry when inspecting FAssetData results cleanly without forcing full asset loads.

## Key Lifecycle Events

- `GetAssetRegistry()`: Returns a Blueprint-compatible TScriptInterface<IAssetRegistry>.

## Core Functions

### GetAssetRegistry

```cpp
static TScriptInterface<IAssetRegistry> GetAssetRegistry()
```

Returns the engine's global Asset Registry interface.

**Blueprint node:** Get Asset Registry

**Gotcha:** In pure C++, IAssetRegistry::Get() or FAssetRegistryModule::Get() is even shorter and avoids TScriptInterface overhead.

```cpp
TScriptInterface<IAssetRegistry> Registry = UAssetRegistryHelpers::GetAssetRegistry();
```

### GetAsset

```cpp
static UObject* GetAsset(const FAssetData& InAssetData)
```

Synchronously loads (if needed) and returns the UObject represented by an FAssetData entry.

- `InAssetData`: Asset Registry descriptor to resolve.

**Blueprint node:** Get Asset

**Gotcha:** GetAsset() performs a synchronous load if the asset is not in memory—avoid calling it in a loop over hundreds of assets during gameplay; use UAssetManager or FStreamableManager instead.

```cpp
if (UObject* LoadedObj = UAssetRegistryHelpers::GetAsset(FoundAssetData))
{
    ProcessLoadedAsset(LoadedObj);
}
```

### GetTagValue

```cpp
static bool GetTagValue(const FAssetData& InAssetData, const FName& InTagName, FString& OutTagValue)
```

Reads an indexed AssetRegistrySearchable UPROPERTY metadata tag directly from FAssetData without loading the asset from disk.

- `InAssetData`: Asset Registry entry to query.
- `InTagName`: Property FName marked with UPROPERTY(AssetRegistrySearchable).
- `OutTagValue`: Receives the stringified tag value if present.

**Blueprint node:** Get Tag Value

**Gotcha:** Mark key metadata fields (like Rarity, LevelName, or ItemCategory) with UPROPERTY(AssetRegistrySearchable) so menus can filter thousands of items with zero asset loads.

```cpp
FString RarityStr;
if (UAssetRegistryHelpers::GetTagValue(ItemAssetData, FName(TEXT("Rarity")), RarityStr))
{
    UE_LOG(LogTemp, Log, TEXT("Item %s rarity: %s"), *ItemAssetData.AssetName.ToString(), *RarityStr);
}
```

### IsAssetLoaded

```cpp
static bool IsAssetLoaded(const FAssetData& InAssetData)
```

Returns true if the asset referenced by InAssetData is already resident in memory.

- `InAssetData`: Asset Registry entry to check.

**Blueprint node:** Is Asset Loaded

**Gotcha:** Check IsAssetLoaded() in memory-profiling tools to audit which assets are unintentionally held in RAM.

```cpp
if (UAssetRegistryHelpers::IsAssetLoaded(AssetData))
{
    AuditLoadedObject(AssetData.GetAsset());
}
```
