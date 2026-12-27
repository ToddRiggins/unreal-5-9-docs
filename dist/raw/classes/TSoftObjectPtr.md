# TSoftObjectPtr — Unreal Engine 5.9 Class Reference

> Lazy asset reference that stores an asset path instead of hard-loading the mesh, texture, or sound into RAM until you explicitly load it.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/SoftObjectPtr.h"`
- **Category:** Core C++ Types & Smart Pointers
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/TSoftObjectPtr/

## Overview

TSoftObjectPtr<T> is the #1 memory-optimization tool in Unreal Engine. A regular UPROPERTY() TObjectPtr<UStaticMesh> forces Unreal to load that mesh into memory the instant its owning Blueprint or DataTable loads. A TSoftObjectPtr<UStaticMesh> stores only the lightweight FSoftObjectPath until you stream it in asynchronously via UAssetManager / FStreamableManager (or synchronously via LoadSynchronous()).

**When to use:** Use TSoftObjectPtr in DataTables, PrimaryDataAssets, item catalogs, character skins, and quest rewards so your game does not load every asset in the project on boot.

## Core Functions

### Get

```cpp
T* Get() const
```

Returns the UObject pointer ONLY if the asset is already loaded in memory, or nullptr if it is not loaded yet (never triggers disk I/O).

**Blueprint node:** Resolve Soft Reference

**Gotcha:** Get() returning nullptr does NOT mean the reference is empty — check !IsNull() to see if an asset path is assigned and simply not loaded yet.

```cpp
UPROPERTY(EditDefaultsOnly, Category = "Item")
TSoftObjectPtr<UStaticMesh> WeaponMeshAsset;

void AMyPickup::LoadWeaponMeshAsync()
{
    if (UStaticMesh* AlreadyLoaded = WeaponMeshAsset.Get())
    {
        MeshComp->SetStaticMesh(AlreadyLoaded);
        return;
    }
    if (!WeaponMeshAsset.IsNull())
    {
        FStreamableManager& Streamable = UAssetManager::GetStreamableManager();
        Streamable.RequestAsyncLoad(WeaponMeshAsset.ToSoftObjectPath(),
            FStreamableDelegate::CreateWeakLambda(this, [this]()
            {
                if (UStaticMesh* Loaded = WeaponMeshAsset.Get())
                {
                    MeshComp->SetStaticMesh(Loaded);
                }
            }));
    }
}
```

### LoadSynchronous

```cpp
T* LoadSynchronous() const
```

Blocks the Game Thread until the asset is loaded from disk and returns the valid UObject pointer.

**Blueprint node:** Load Asset Blocking

**Gotcha:** Avoid LoadSynchronous() during active gameplay — it causes frame hitches! Prefer RequestAsyncLoad() except in editor tools or loading screens.

```cpp
UTexture2D* Icon = DefaultIconAsset.LoadSynchronous();
```

### ToSoftObjectPath

```cpp
const FSoftObjectPath& ToSoftObjectPath() const
```

Returns the underlying FSoftObjectPath needed by FStreamableManager::RequestAsyncLoad().

**Blueprint node:** Conv_SoftObjectReferenceToSoftObjectPath

**Gotcha:** Check !SoftPtr.IsNull() before passing ToSoftObjectPath() to RequestAsyncLoad().

```cpp
TArray<FSoftObjectPath> Paths;
for (const TSoftObjectPtr<UTexture2D>& SoftTex : SkillIcons)
{
    if (!SoftTex.IsNull()) Paths.Add(SoftTex.ToSoftObjectPath());
}
UAssetManager::GetStreamableManager().RequestAsyncLoad(Paths, OnIconsReady);
```

### IsNull

```cpp
bool IsNull() const
```

Returns true if no asset path has been assigned to this soft pointer.

**Blueprint node:** Is Valid Soft Object Reference

**Gotcha:** Use !IsNull() to check whether a designer assigned an asset in the Details panel, and IsValid() to check whether it is currently loaded in RAM.

```cpp
if (!IconSoftPtr.IsNull() && !IconSoftPtr.IsValid())
{
    // Assigned in editor, not yet loaded in RAM
}
```
