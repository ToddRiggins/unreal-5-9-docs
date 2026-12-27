# UGameFeatureAction — Unreal Engine 5.9 Class Reference

> Base class for modular actions that automatically apply and cleanly revert gameplay changes when a Game Feature Plugin activates or deactivates.

- **Module:** `GameFeatures` (`PublicDependencyModuleNames.Add("GameFeatures");`)
- **Include:** `#include "GameFeatureAction.h"`
- **Category:** Replays, Game Features & Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameFeatureAction/

## Overview

UGameFeatureAction is how Game Feature Plugins wire themselves into a game without modifying core classes. Subclass it to inject Enhanced Input mapping contexts, register HUD widgets, add gameplay abilities, or bind custom world hooks whenever your plugin activates, and cleanly undo every change on deactivation.

**When to use:** Subclass UGameFeatureAction whenever you want designers to toggle a reusable feature behavior directly inside a GameFeatureData asset.

## Key Lifecycle Events

- `OnGameFeatureActivating(FGameFeatureActivatingContext&)`: Called when the owning plugin becomes active; bind delegates or inject components here.
- `OnGameFeatureDeactivating(FGameFeatureDeactivatingContext&)`: Called when the plugin deactivates; remove every handle and reference created during activation.

## Core Functions

### OnGameFeatureActivating

```cpp
virtual void OnGameFeatureActivating(FGameFeatureActivatingContext& Context)
```

Executes the action's runtime setup when its owning Game Feature Plugin activates.

- `Context`: Activation context identifying the target world or plugin state.

**Blueprint node:** C++ only

**Gotcha:** In PIE with multiple worlds, store per-world handles keyed by FGameFeatureStateChangeContext so client and server worlds never stomp on each other.

```cpp
void UMyFeatureAction_AddInput::OnGameFeatureActivating(FGameFeatureActivatingContext& Context)
{
    Super::OnGameFeatureActivating(Context);
    FPerContextData& Data = ContextData.FindOrAdd(Context);
    RegisterInputForActiveWorlds(Data);
}
```

### OnGameFeatureDeactivating

```cpp
virtual void OnGameFeatureDeactivating(FGameFeatureDeactivatingContext& Context)
```

Reverts all runtime changes applied by this action when the plugin deactivates.

- `Context`: Deactivation context matching the earlier activation context.

**Blueprint node:** C++ only

**Gotcha:** Always release TSharedPtr handles and remove delegates here, or hot-toggling plugins in PIE will leak references.

```cpp
void UMyFeatureAction_AddInput::OnGameFeatureDeactivating(FGameFeatureDeactivatingContext& Context)
{
    if (FPerContextData* Data = ContextData.Find(Context))
    {
        ResetContextData(*Data);
        ContextData.Remove(Context);
    }
    Super::OnGameFeatureDeactivating(Context);
}
```

### OnGameFeatureRegistering

```cpp
virtual void OnGameFeatureRegistering()
```

Called once when the Game Feature Plugin is registered before activation.

**Blueprint node:** C++ only

**Gotcha:** Keep registration lightweight; defer heavy asset loading to OnGameFeatureLoading or OnGameFeatureActivating.

```cpp
void UMyFeatureAction_AddInput::OnGameFeatureRegistering()
{
    Super::OnGameFeatureRegistering();
    UE_LOG(LogTemp, Verbose, TEXT("Registered custom input feature action"));
}
```

### AddAdditionalAssetBundleData

```cpp
virtual void AddAdditionalAssetBundleData(FAssetBundleData& AssetBundleData)
```

Registers soft-referenced assets used by this action into the plugin's Asset Manager bundles so they load automatically.

- `AssetBundleData`: Bundle container to populate with soft object paths.

**Blueprint node:** C++ only

**Gotcha:** If you forget to add your TSoftObjectPtr assets here, they will stay unloaded in packaged builds until loaded synchronously.

```cpp
void UMyFeatureAction_AddInput::AddAdditionalAssetBundleData(FAssetBundleData& AssetBundleData)
{
    if (!InputMapping.IsNull())
    {
        AssetBundleData.AddBundleAsset(TEXT("Client"), InputMapping.ToSoftObjectPath());
    }
}
```
