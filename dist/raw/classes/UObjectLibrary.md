# UObjectLibrary — Unreal Engine 5.9 Class Reference

> Lightweight batch discovery and loading container that scans Content folders for all assets or Blueprint classes of a specific base UClass.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/ObjectLibrary.h"`
- **Category:** Editor Subsystems, Asset Registry & Validation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UObjectLibrary/

## Overview

UObjectLibrary wraps Asset Registry scanning and optional batch loading into a single object. It is used internally by UAssetManager and is handy when you want to scan a folder for all DataAssets or Blueprint subclasses of a base class (such as all Enemy Blueprints or Ability Blueprints) cleanly.

**When to use:** Use UObjectLibrary when you need a simple folder-based registry of assets or Blueprint classes, or when building custom scanning on top of UAssetManager.

## Key Lifecycle Events

- `CreateLibrary(UClass*, bool bHasBlueprintClasses, ...)`: Creates a library configured for either data assets or Blueprint-generated classes.
- `LoadAssetDataFromPath(const FString&)`: Scans a folder via the Asset Registry without loading the assets into memory.

## Core Functions

### CreateLibrary

```cpp
static UObjectLibrary* CreateLibrary(UClass* InBaseClass, bool bInHasBlueprintClasses, bool bInUseWeak)
```

Creates a new UObjectLibrary targeting a specific base class.

- `InBaseClass`: Base UClass to filter discovered assets by.
- `bInHasBlueprintClasses`: Set true when scanning for Blueprint subclasses (like AActor or UGameplayAbility BPs).
- `bInUseWeak`: When true, stores weak references so assets can still be garbage collected.

**Blueprint node:** C++ only

**Gotcha:** Keep the returned UObjectLibrary* in a UPROPERTY() or call AddToRoot() temporarily if it persists across frames, or Garbage Collection will collect it.

```cpp
AbilityLibrary = UObjectLibrary::CreateLibrary(UGameplayAbility::StaticClass(), true, GIsEditor);
AbilityLibrary->LoadBlueprintAssetDataFromPath(TEXT("/Game/Abilities"));
```

### LoadAssetDataFromPath

```cpp
virtual int32 LoadAssetDataFromPath(const FString& Path)
```

Populates the library's FAssetData list from the Asset Registry for a folder without loading assets into memory.

- `Path`: Content folder path such as /Game/Data/Weapons.

**Blueprint node:** C++ only

**Gotcha:** Use LoadAssetDataFromPath() instead of LoadAssetsFromPath() whenever you want lazy or async loading via FStreamableManager.

```cpp
UObjectLibrary* Lib = UObjectLibrary::CreateLibrary(UWeaponDataAsset::StaticClass(), false, false);
const int32 FoundCount = Lib->LoadAssetDataFromPath(TEXT("/Game/Data/Weapons"));
```

### GetAssetDataList

```cpp
void GetAssetDataList(TArray<FAssetData>& OutAssetData) const
```

Copies all discovered FAssetData records out of the library for inspection or async loading.

- `OutAssetData`: Output array receiving discovered FAssetData items.

**Blueprint node:** C++ only

**Gotcha:** Call LoadAssetDataFromPath() or LoadBlueprintAssetDataFromPath() first, otherwise GetAssetDataList() will be empty.

```cpp
TArray<FAssetData> WeaponData;
Lib->GetAssetDataList(WeaponData);
for (const FAssetData& Data : WeaponData)
{
    UE_LOG(LogTemp, Log, TEXT("Discovered weapon: %s"), *Data.AssetName.ToString());
}
```

### LoadAssetsFromAssetData

```cpp
virtual int32 LoadAssetsFromAssetData()
```

Synchronously loads all assets currently listed in the library's FAssetData array.

**Blueprint node:** C++ only

**Gotcha:** Only call LoadAssetsFromAssetData() during loading screens or editor tools—never during live gameplay frames.

```cpp
Lib->LoadAssetsFromAssetData();
TArray<UWeaponDataAsset*> LoadedWeapons;
Lib->GetObjects<UWeaponDataAsset>(LoadedWeapons);
```
