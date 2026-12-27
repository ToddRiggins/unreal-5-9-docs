# UGameFeaturesSubsystem — Unreal Engine 5.9 Class Reference

> Engine subsystem that loads, activates, deactivates, and unloads modular Game Feature Plugins at runtime.

- **Module:** `GameFeatures` (`PublicDependencyModuleNames.Add("GameFeatures");`)
- **Include:** `#include "GameFeaturesSubsystem.h"`
- **Category:** Replays, Game Features & Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameFeaturesSubsystem/

## Overview

UGameFeaturesSubsystem is the backbone of Unreal's modular plugin architecture (used extensively in Lyra). Instead of baking every game mode, seasonal event, or weapon pack into the base game, you package features as self-contained Game Feature Plugins and toggle them cleanly through this subsystem.

**When to use:** Use UGameFeaturesSubsystem when loading DLC packs, toggling game modes, or hot-activating modular gameplay features at runtime.

## Key Lifecycle Events

- `LoadAndActivateGameFeaturePlugin(...)`: Mounts the plugin, loads its GameFeatureData asset, and executes all its UGameFeatureAction entries.
- `DeactivateGameFeaturePlugin(...)`: Reverses all actions (removing injected components, input mappings, and abilities) cleanly.

## Core Functions

### GetPluginURLByName

```cpp
bool GetPluginURLByName(const FString& PluginName, FString& OutPluginURL) const
```

Resolves a Game Feature Plugin's short name to the canonical plugin URL required by load and activate calls.

- `PluginName`: Name of the plugin folder and .uplugin descriptor.
- `OutPluginURL`: Receives the resolved plugin URL string if found.

**Blueprint node:** C++ only

**Gotcha:** Never hardcode file paths as plugin URLs; always resolve via GetPluginURLByName so packaged builds and editor PIE both work.

```cpp
UGameFeaturesSubsystem& GF = UGameFeaturesSubsystem::Get();
FString PluginURL;
if (GF.GetPluginURLByName(TEXT("CaptureTheFlagFeature"), PluginURL))
{
    GF.LoadAndActivateGameFeaturePlugin(PluginURL, FGameFeaturePluginLoadComplete());
}
```

### LoadAndActivateGameFeaturePlugin

```cpp
void LoadAndActivateGameFeaturePlugin(const FString& PluginURL, const FGameFeaturePluginLoadComplete& CompleteDelegate)
```

Asynchronously mounts, registers, loads, and activates a Game Feature Plugin and all its actions.

- `PluginURL`: Canonical plugin URL returned by GetPluginURLByName.
- `CompleteDelegate`: Callback invoked with a UE::GameFeatures::FResult when activation finishes.

**Blueprint node:** C++ only

**Gotcha:** Activation is asynchronous because assets must stream in; wait for the completion delegate before spawning actors that depend on the feature.

```cpp
UGameFeaturesSubsystem::Get().LoadAndActivateGameFeaturePlugin(
    PluginURL,
    FGameFeaturePluginLoadComplete::CreateWeakLambda(this, [this](const UE::GameFeatures::FResult& Result)
    {
        if (Result.HasValue())
        {
            OnArenaFeatureReady();
        }
    }));
```

### DeactivateGameFeaturePlugin

```cpp
void DeactivateGameFeaturePlugin(const FString& PluginURL, const FGameFeaturePluginDeactivateComplete& CompleteDelegate = FGameFeaturePluginDeactivateComplete())
```

Deactivates an active Game Feature Plugin, reversing all of its registered GameFeatureActions without unloading its pak files.

- `PluginURL`: Plugin URL to deactivate.
- `CompleteDelegate`: Optional callback triggered once deactivation finishes.

**Blueprint node:** C++ only

**Gotcha:** Use Deactivate when switching modes frequently; use UnloadGameFeaturePlugin only when you want to reclaim memory completely.

```cpp
FString PluginURL;
if (UGameFeaturesSubsystem::Get().GetPluginURLByName(TEXT("CaptureTheFlagFeature"), PluginURL))
{
    UGameFeaturesSubsystem::Get().DeactivateGameFeaturePlugin(PluginURL);
}
```

### IsGameFeaturePluginActive

```cpp
bool IsGameFeaturePluginActive(const FString& PluginURL, bool bCheckForActivating = false) const
```

Returns true if the specified Game Feature Plugin is currently active (or optionally in the process of activating).

- `PluginURL`: Canonical plugin URL to query.
- `bCheckForActivating`: When true, also returns true while activation is in progress.

**Blueprint node:** C++ only

**Gotcha:** Pass bCheckForActivating = true when guarding against duplicate activation requests triggered by rapid UI clicks.

```cpp
FString PluginURL;
if (UGameFeaturesSubsystem::Get().GetPluginURLByName(TEXT("PhotoModeFeature"), PluginURL))
{
    const bool bReady = UGameFeaturesSubsystem::Get().IsGameFeaturePluginActive(PluginURL);
    PhotoModeButton->SetIsEnabled(bReady);
}
```
