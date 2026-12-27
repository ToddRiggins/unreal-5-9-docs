# FSoftObjectPath — Unreal Engine 5.9 Class Reference

> Lightweight asset path reference that points to any Unreal asset without forcing it into memory until you load it asynchronously.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/SoftObjectPath.h"`
- **Category:** Core C++ Objects, Math & Utility Structs
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FSoftObjectPath/

## Overview

FSoftObjectPath stores a package/asset path (such as /Game/Weapons/DA_PlasmaRifle.DA_PlasmaRifle) that Unreal's cooker automatically tracks and updates when assets are renamed or moved. It is the untyped foundation under TSoftObjectPtr<T> and works directly with FStreamableManager for hitch-free async streaming.

**When to use:** Use FSoftObjectPath (or typed TSoftObjectPtr<T>) for DataTables, save games, UI icons, and level assets that should stream on demand rather than loading everything at startup.

## Core Functions

### TryLoad

```cpp
UObject* TryLoad() const
```

Synchronously loads the referenced asset if it isn't already in memory and returns the UObject pointer.

**Blueprint node:** Load Asset Blocking

**Gotcha:** TryLoad() blocks the game thread—prefer UAssetManager::GetStreamableManager().RequestAsyncLoad(SoftPath, Callback) during live gameplay.

```cpp
FStreamableManager& Streamable = UAssetManager::GetStreamableManager();
Streamable.RequestAsyncLoad(WeaponAssetPath, FStreamableDelegate::CreateWeakLambda(this, [this]()
{
    if (UObject* Loaded = WeaponAssetPath.ResolveObject())
    {
        EquipWeaponAsset(Cast<UWeaponDataAsset>(Loaded));
    }
}));
```

### ResolveObject

```cpp
UObject* ResolveObject() const
```

Returns the UObject pointer ONLY if the asset is already loaded in memory; returns nullptr without triggering disk I/O.

**Blueprint node:** Resolve Soft Reference

**Gotcha:** Use ResolveObject() inside async load callbacks or fast checks where blocking disk reads are forbidden.

```cpp
if (UTexture2D* Icon = Cast<UTexture2D>(IconPath.ResolveObject()))
{
    ItemImage->SetBrushFromTexture(Icon);
}
```

### IsValid

```cpp
bool IsValid() const
```

Returns true if this path is non-empty and properly formatted (does not guarantee the file exists on disk).

**Blueprint node:** Is Valid Soft Object Path

**Gotcha:** Always check IsValid() before queuing an async load request.

```cpp
if (Row->MeshPath.IsValid())
{
    PathsToLoad.Add(Row->MeshPath);
}
```

### GetAssetName

```cpp
FString GetAssetName() const
```

Extracts the short asset name (e.g., DA_PlasmaRifle) from the full package path.

**Blueprint node:** Break Soft Object Path

**Gotcha:** Useful for clean debug logs and UI labels without loading the asset.

```cpp
UE_LOG(LogTemp, Log, TEXT("Streaming asset: %s"), *WeaponAssetPath.GetAssetName());
```
