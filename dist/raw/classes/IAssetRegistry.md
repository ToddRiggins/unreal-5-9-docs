# IAssetRegistry — Unreal Engine 5.9 Class Reference

> High-speed C++ query interface over every asset in the project (and cooked pak files) without loading assets into memory.

- **Module:** `AssetRegistry` (`PublicDependencyModuleNames.Add("AssetRegistry");`)
- **Include:** `#include "AssetRegistry/IAssetRegistry.h"`
- **Category:** Editor Subsystems, Asset Registry & Validation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IAssetRegistry/

## Overview

IAssetRegistry maintains an indexed database of every asset's path, class, dependencies, and AssetRegistrySearchable tags. Both runtime games (for discovering maps, mods, or character skins) and editor tools rely on IAssetRegistry::GetAssets(FARFilter) to search thousands of assets in under a millisecond.

**When to use:** Use IAssetRegistry whenever you need to discover assets by folder, class, or tag without paying the memory cost of loading them.

## Key Lifecycle Events

- `IAssetRegistry::Get()`: Returns a pointer to the singleton Asset Registry (available in both Editor and Runtime).

## Core Functions

### GetAssets

```cpp
virtual bool GetAssets(const FARFilter& Filter, TArray<FAssetData>& OutAssetData, bool bSkipARFilteredAssets = true) const
```

Queries all assets matching an FARFilter (class paths, folder paths, tags, recursive flags) without loading them.

- `Filter`: FARFilter specifying PackagePaths, ClassPaths, and bRecursivePaths.
- `OutAssetData`: Output array populated with matching FAssetData descriptors.
- `bSkipARFilteredAssets`: When true, respects project Asset Registry exclusion rules.

**Blueprint node:** Get Assets

**Gotcha:** Use ClassPaths.Add(UMyClass::StaticClass()->GetClassPathName()) in UE 5.9 (replaces deprecated FName ClassNames).

```cpp
IAssetRegistry& AR = IAssetRegistry::GetChecked();
FARFilter Filter;
Filter.PackagePaths.Add(FName(TEXT("/Game/Items")));
Filter.bRecursivePaths = true;
Filter.ClassPaths.Add(UWeaponDataAsset::StaticClass()->GetClassPathName());
Filter.bRecursiveClasses = true;

TArray<FAssetData> FoundWeapons;
AR.GetAssets(Filter, FoundWeapons);
```

### GetAssetsByPath

```cpp
virtual bool GetAssetsByPath(FName PackagePath, TArray<FAssetData>& OutAssetData, bool bRecursive = false, bool bIncludeOnlyOnDiskAssets = false) const
```

Lists all assets located inside a specific Content folder path.

- `PackagePath`: Long package folder path such as /Game/Maps.
- `OutAssetData`: Output array of FAssetData entries.
- `bRecursive`: When true, searches subfolders recursively.

**Blueprint node:** Get Assets by Path

**Gotcha:** Always pass clean package paths without a trailing slash (e.g., /Game/Maps, not /Game/Maps/).

```cpp
TArray<FAssetData> MapAssets;
IAssetRegistry::GetChecked().GetAssetsByPath(FName(TEXT("/Game/Maps")), MapAssets, true);
```

### GetDependencies

```cpp
virtual bool GetDependencies(FName PackageName, TArray<FName>& OutDependencies, UE::AssetRegistry::EDependencyCategory Category = UE::AssetRegistry::EDependencyCategory::Package) const
```

Returns every package that a given asset directly references—essential for auditing memory bloat and hard-reference chains.

- `PackageName`: Package FName such as /Game/Characters/BP_Hero.
- `OutDependencies`: Output array of referenced package names.

**Blueprint node:** Get Dependencies

**Gotcha:** Use GetDependencies() in automated CI validators to catch accidental hard references from UI widgets to huge level assets.

```cpp
TArray<FName> Deps;
IAssetRegistry::GetChecked().GetDependencies(FName(TEXT("/Game/Characters/BP_Hero")), Deps);
```

### IsLoadingAssets

```cpp
virtual bool IsLoadingAssets() const
```

Returns true while the Asset Registry is still performing its initial background disk scan in the Editor.

**Blueprint node:** Is Loading Assets

**Gotcha:** In early editor startup hooks, bind OnFilesLoaded() if IsLoadingAssets() is true so your query does not return partial results.

```cpp
IAssetRegistry& AR = IAssetRegistry::GetChecked();
if (AR.IsLoadingAssets())
{
    AR.OnFilesLoaded().AddUObject(this, &UMyTool::RunScan);
}
else
{
    RunScan();
}
```
