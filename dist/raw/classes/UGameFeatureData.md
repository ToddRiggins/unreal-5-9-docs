# UGameFeatureData — Unreal Engine 5.9 Class Reference

> Primary data asset at the root of every Game Feature Plugin that declares its actions and Asset Manager scan rules.

- **Module:** `GameFeatures` (`PublicDependencyModuleNames.Add("GameFeatures");`)
- **Include:** `#include "GameFeatureData.h"`
- **Category:** Replays, Game Features & Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameFeatureData/

## Overview

Every Game Feature Plugin contains one UGameFeatureData asset named after the plugin. It holds the ordered array of UGameFeatureAction objects (such as Add Components, Add Input Mapping, or Add Abilities) and the primary asset rules that tell the Asset Manager what content to cook and scan when the plugin is active.

**When to use:** Use UGameFeatureData to inspect a plugin's configured actions or subclass it when your project needs custom metadata per Game Feature Plugin.

## Key Lifecycle Events

- `GetActions()`: Returns the list of UGameFeatureAction instances executed when the plugin activates.
- `GetPrimaryAssetTypesToScan()`: Returns Asset Manager scan rules bundled inside the plugin.

## Core Functions

### GetActions

```cpp
const TArray<UGameFeatureAction*>& GetActions() const
```

Returns the array of GameFeatureAction objects configured on this Game Feature Data asset.

**Blueprint node:** C++ only

**Gotcha:** Always null-check elements when iterating GetActions() because designers can occasionally leave empty slots in the array.

```cpp
for (const UGameFeatureAction* Action : FeatureData->GetActions())
{
    if (Action)
    {
        UE_LOG(LogTemp, Log, TEXT("Feature action: %s"), *Action->GetName());
    }
}
```

### GetPrimaryAssetTypesToScan

```cpp
const TArray<FPrimaryAssetTypeInfo>& GetPrimaryAssetTypesToScan() const
```

Returns the list of Primary Asset Type rules that the plugin registers with UAssetManager upon loading.

**Blueprint node:** C++ only

**Gotcha:** Remember to mark Directories in these rules relative to the plugin's Content root so packaging includes them.

```cpp
for (const FPrimaryAssetTypeInfo& Info : FeatureData->GetPrimaryAssetTypesToScan())
{
    UE_LOG(LogTemp, Log, TEXT("Scans primary asset type: %s"), *Info.PrimaryAssetType.ToString());
}
```

### GetPluginName

```cpp
static void GetPluginName(const UGameFeatureData* GFD, FString& PluginName)
```

Extracts the owning plugin name from a UGameFeatureData asset's package path.

- `GFD`: GameFeatureData asset to inspect.
- `PluginName`: Output string receiving the owning plugin name.

**Blueprint node:** C++ only

**Gotcha:** The asset must reside inside a mounted plugin's Content folder; assets in /Game will not resolve to a plugin name.

```cpp
FString OwningPlugin;
UGameFeatureData::GetPluginName(FeatureData, OwningPlugin);
UE_LOG(LogTemp, Log, TEXT("Loaded feature plugin: %s"), *OwningPlugin);
```

### GetPrimaryAssetId

```cpp
virtual FPrimaryAssetId GetPrimaryAssetId() const override
```

Returns the Asset Manager PrimaryAssetId identifying this GameFeatureData asset.

**Blueprint node:** Get Primary Asset Id

**Gotcha:** Keep the GameFeatureData asset name identical to the plugin name so UGameFeaturesSubsystem locates it automatically.

```cpp
const FPrimaryAssetId AssetId = FeatureData->GetPrimaryAssetId();
UE_LOG(LogTemp, Log, TEXT("GameFeatureData ID: %s"), *AssetId.ToString());
```
