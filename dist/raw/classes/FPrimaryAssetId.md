# FPrimaryAssetId — Unreal Engine 5.9 Class Reference

> Compact Type:Name identifier (e.g., Weapon:PlasmaRifle) used by UAssetManager to discover, bundle, cook, and async-load game content.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/PrimaryAssetId.h"`
- **Category:** Core C++ Objects, Math & Utility Structs
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FPrimaryAssetId/

## Overview

FPrimaryAssetId combines a FPrimaryAssetType and an asset FName into a lightweight, save-game-friendly, network-replicable handle for any UPrimaryDataAsset or map. Unlike raw file paths, Primary Asset IDs stay stable even if you reorganize folders, and let UAssetManager load whole asset bundles (UI icons vs. 3D meshes) on demand.

**When to use:** Use FPrimaryAssetId to reference items, characters, quests, and maps in save files, multiplayer RPCs, and UAssetManager async load calls.

## Key Properties

- `PrimaryAssetType` (`FPrimaryAssetType`): Category configured in Project Settings -> Asset Manager (e.g., 'Item', 'Character', 'Map').
- `PrimaryAssetName` (`FName`): Unique asset name within that type.

## Core Functions

### IsValid

```cpp
bool IsValid() const
```

Returns true when both PrimaryAssetType and PrimaryAssetName are valid non-None FNames.

**Blueprint node:** Is Valid Primary Asset Id

**Gotcha:** An ID can be syntactically valid yet not registered in Asset Manager if its folder isn't scanned in Project Settings -> Asset Manager.

```cpp
if (WeaponId.IsValid())
{
    UAssetManager::Get().LoadPrimaryAsset(
        WeaponId,
        { FName("UI") },
        FStreamableDelegate::CreateUObject(this, &UInventoryUI::OnWeaponLoaded, WeaponId));
}
```

### ToString

```cpp
FString ToString() const
```

Formats the ID as Type:Name (for example, Item:HealthPotion) for JSON saves, backend APIs, or logs.

**Blueprint node:** Conv PrimaryAssetId to String

**Gotcha:** Use FPrimaryAssetId::FromString() to round-trip saved strings back into typed FPrimaryAssetIds.

```cpp
SaveObject->EquippedWeaponIdString = EquippedWeaponId.ToString();
```

### FromString

```cpp
static FPrimaryAssetId FromString(const FString& String)
```

Parses a Type:Name string back into an FPrimaryAssetId.

- `String`: Formatted Type:Name string.

**Blueprint node:** Conv String to PrimaryAssetId

**Gotcha:** Returns an invalid FPrimaryAssetId if the string lacks a colon separator; check .IsValid() afterward.

```cpp
const FPrimaryAssetId ItemId = FPrimaryAssetId::FromString(TEXT("Item:HealthPotion"));
if (ItemId.IsValid())
{
    RequestItemLoad(ItemId);
}
```

### ParseTypeAndName

```cpp
static FPrimaryAssetId ParseTypeAndName(FName TypeAndName)
```

Parses an FName formatted as Type:Name directly into an FPrimaryAssetId without FString allocations.

- `TypeAndName`: Combined Type:Name FName.

**Blueprint node:** N/A (C++ helper)

**Gotcha:** Convenient when reading compact IDs from DataTables or Gameplay Tag-driven tables.

```cpp
const FPrimaryAssetId QuestId = FPrimaryAssetId::ParseTypeAndName(Row->QuestAssetKey);
```
