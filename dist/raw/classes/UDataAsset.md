# UDataAsset — Unreal Engine 5.9 Class Reference

> Reusable content-browser asset holding read-only game configuration (weapon stats, item definitions, enemy profiles).

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/DataAsset.h"`
- **Category:** Input & Data
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDataAsset/

## Overview

UDataAsset (and its Asset-Manager-friendly sibling UPrimaryDataAsset) is Unreal's equivalent of Unity's ScriptableObject or Godot's custom Resource. Define a C++ subclass with UPROPERTY fields once, and designers can create dozens of weapon, spell, or character config assets right in the Content Browser — zero code duplication and tiny memory footprint.

**When to use:** Use UDataAsset / UPrimaryDataAsset when each item/weapon/enemy benefits from being its own Content Browser asset with soft references, custom sub-objects, or inheritance. Use UDataTable when you want hundreds of flat spreadsheet-style rows imported from CSV or JSON.

## Core Functions

### Subclassing UPrimaryDataAsset

```cpp
UCLASS(BlueprintType) class UWeaponDataAsset : public UPrimaryDataAsset
```

Inherit from UPrimaryDataAsset (a UDataAsset subclass) so your data assets also work with the Asset Manager for async loading.

**Blueprint node:** Miscellaneous → Data Asset in Content Browser

```cpp
UCLASS(BlueprintType)
class UWeaponDataAsset : public UPrimaryDataAsset
{
    GENERATED_BODY()
public:
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) FText DisplayName;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float BaseDamage = 25.f;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float FireRate = 0.15f;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) TSoftObjectPtr<USoundBase> FireSound;
};
```

### GetPrimaryAssetId

```cpp
virtual FPrimaryAssetId GetPrimaryAssetId() const override
```

Returns the unique (AssetType, AssetName) pair used by UAssetManager to asynchronously load/unload data assets by ID.

**Blueprint node:** Get Primary Asset Id

```cpp
FPrimaryAssetId UWeaponDataAsset::GetPrimaryAssetId() const
{
    return FPrimaryAssetId(TEXT("Weapon"), GetFName());
}
```

### Referencing a DataAsset on an Actor

```cpp
UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) TObjectPtr<UWeaponDataAsset> WeaponData;
```

Share one immutable UDataAsset across 100 spawned actors instead of duplicating stats on every instance.

**Blueprint node:** Data Asset variable on Blueprint Actor

```cpp
if (WeaponData)
{
    ApplyDamage(Target, WeaponData->BaseDamage);
}
```

### LoadSynchronous (on TSoftObjectPtr fields)

```cpp
T* TSoftObjectPtr<T>::LoadSynchronous() const
```

Use TSoftObjectPtr inside DataAssets for heavy meshes/sounds so referencing a DataAsset does not force-load every texture at startup.

**Blueprint node:** Resolve Soft Reference / Async Load Asset

```cpp
if (USoundBase* Sound = WeaponData->FireSound.LoadSynchronous())
{
    UGameplayStatics::PlaySoundAtLocation(this, Sound, GetActorLocation());
}
```
