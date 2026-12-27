# UPrimaryDataAsset — Unreal Engine 5.9 Class Reference

> Data Asset with a built-in FPrimaryAssetId — integrates directly with UAssetManager for async streaming, chunked packaging, and bundle-based loading.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/DataAsset.h"`
- **Category:** Assets, Curves & Editor Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPrimaryDataAsset/

## Overview

UPrimaryDataAsset extends UDataAsset by implementing GetPrimaryAssetId() automatically (returning Type = ClassName, Name = AssetName). Register its folder in Project Settings -> Asset Manager and you can asynchronously discover, load, and unload all Weapons, Items, Heroes, or Quests by FPrimaryAssetId without hard-referencing them in memory.

**When to use:** Subclass UPrimaryDataAsset (instead of plain UDataAsset) for any top-level game definition (Weapons, Items, Characters, Biomes, Quests) that you want UAssetManager to scan and stream asynchronously.

## Key Properties

- `AssetBundleData` (`FAssetBundleData`): Automatically tracks TSoftObjectPtr properties tagged with UPROPERTY(meta=(AssetBundles="UI")) for selective bundle loading.

## Key Lifecycle Events

- `GetPrimaryAssetId()`: Returns the unique FPrimaryAssetId used by UAssetManager to locate and stream this asset.

## Core Functions

### GetPrimaryAssetId

```cpp
virtual FPrimaryAssetId GetPrimaryAssetId() const override
```

Returns the unique FPrimaryAssetId (PrimaryAssetType + PrimaryAssetName) identifying this asset to UAssetManager.

**Blueprint node:** Get Primary Asset Id

**Gotcha:** Override GetPrimaryAssetId() if you create Blueprint subclasses of a C++ UPrimaryDataAsset and want all of them grouped under one shared PrimaryAssetType (e.g. "Weapon").

```cpp
FPrimaryAssetId UWeaponItemData::GetPrimaryAssetId() const
{
    return FPrimaryAssetId(TEXT("Weapon"), GetFName());
}
```

### UpdateAssetBundleData

```cpp
virtual void UpdateAssetBundleData() override
```

Scans UPROPERTY(meta=(AssetBundles="...")) soft references on this asset so UAssetManager knows which textures/meshes belong to each bundle.

**Blueprint node:** Editor / Cooker Lifecycle

**Gotcha:** Tag icon soft pointers with meta=(AssetBundles="UI") and 3D mesh soft pointers with meta=(AssetBundles="Equipped") so your inventory screen only loads icons, not 3D weapon meshes!

```cpp
UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, meta=(AssetBundles="UI"))
TSoftObjectPtr<UTexture2D> InventoryIcon;

UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, meta=(AssetBundles="Equipped"))
TSoftObjectPtr<USkeletalMesh> WeaponMesh;
```

### PostLoad

```cpp
virtual void PostLoad() override
```

Called after the Primary Data Asset finishes loading from disk, useful for building runtime lookup caches.

**Blueprint node:** UObject Lifecycle

**Gotcha:** Never trigger synchronous LoadSynchronous() calls inside PostLoad() — let UAssetManager bundles handle dependent loads asynchronously.

```cpp
UAssetManager::Get().LoadPrimaryAsset(
    WeaponAssetId,
    { FName(TEXT("UI")) },
    FStreamableDelegate::CreateUObject(this, &UInventoryUI::OnWeaponIconLoaded, WeaponAssetId)
);
```

### GetFName

```cpp
FName GetFName() const
```

Returns the asset name used as the default PrimaryAssetName component of GetPrimaryAssetId().

**Blueprint node:** Get Object Name

**Gotcha:** Because FPrimaryAssetId uses the asset name, keep Primary Data Asset names unique within the same PrimaryAssetType.

```cpp
SaveData.EquippedWeaponId = CurrentWeaponData->GetPrimaryAssetId();
```
