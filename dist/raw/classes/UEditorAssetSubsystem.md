# UEditorAssetSubsystem — Unreal Engine 5.9 Class Reference

> Modern Editor subsystem for scripting Content Browser operations — listing, loading, duplicating, renaming, checking out, and saving assets in C++, Blueprint, or Python.

- **Module:** `UnrealEd` (`PublicDependencyModuleNames.Add("UnrealEd");`)
- **Include:** `#include "Subsystems/EditorAssetSubsystem.h"`
- **Category:** Assets, Curves & Editor Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEditorAssetSubsystem/

## Overview

UEditorAssetSubsystem replaces legacy UEditorAssetLibrary static calls with a clean Editor Subsystem API. Use it inside Editor Utility Widgets, Commandlets, or Python automation scripts to batch-process thousands of assets, enforce naming conventions, and save modified packages cleanly. Add "UnrealEd" to your Editor module Build.cs.

**When to use:** Use UEditorAssetSubsystem for automated asset pipelines, batch renaming/migrating, texture/mesh validation tools, and custom Editor Utility Widgets.

## Key Properties

- `OnExtractAssetFromFile` (`FOnExtractAssetFromFile`): Allows custom editor tools to hook asset extraction workflows.

## Key Lifecycle Events

- `GEditor->GetEditorSubsystem<UEditorAssetSubsystem>()`: Retrieves the singleton Editor Asset Subsystem in any Editor C++ module.

## Core Functions

### ListAssets

```cpp
TArray<FString> ListAssets(const FString& DirectoryPath, bool bRecursive = true, bool bIncludeFolder = false)
```

Returns Content Browser asset paths under DirectoryPath (e.g. "/Game/Props") without loading them into memory.

- `DirectoryPath`: Virtual content path starting with /Game/ or /PluginName/.
- `bRecursive`: If true, walks all nested subfolders.
- `bIncludeFolder`: If true, also includes subfolder paths in the result.

**Blueprint node:** List Assets

**Gotcha:** ListAssets() queries the fast Asset Registry without loading assets — filter paths first before calling LoadAsset() so huge projects stay snappy.

```cpp
UEditorAssetSubsystem* AssetSub = GEditor->GetEditorSubsystem<UEditorAssetSubsystem>();
const TArray<FString> WeaponPaths = AssetSub->ListAssets(TEXT("/Game/Weapons"), /*bRecursive=*/true);
```

### LoadAsset

```cpp
UObject* LoadAsset(const FString& AssetPath)
```

Loads and returns the UObject asset at AssetPath so your tool can inspect or modify its properties.

- `AssetPath`: Full Content Browser asset path (e.g., TEXT("/Game/Weapons/DA_Rifle")).

**Blueprint node:** Load Asset

**Gotcha:** Call Asset->Modify() before editing properties and SaveLoadedAsset(Asset) afterward so changes persist to disk.

```cpp
if (UObject* Obj = AssetSub->LoadAsset(AssetPath))
{
    Obj->Modify();
    // ... edit properties ...
    AssetSub->SaveLoadedAsset(Obj, /*bOnlyIfIsDirty=*/true);
}
```

### RenameAsset

```cpp
bool RenameAsset(const FString& SourceAssetPath, const FString& DestinationAssetPath)
```

Renames or moves an asset cleanly while automatically creating/fixing Unreal asset redirectors.

- `SourceAssetPath`: Current asset path.
- `DestinationAssetPath`: Target path and new asset name.

**Blueprint node:** Rename Asset

**Gotcha:** Always use RenameAsset() instead of OS file renames so Blueprint and Level references never break.

```cpp
AssetSub->RenameAsset(TEXT("/Game/Textures/BrickWall"), TEXT("/Game/Textures/T_BrickWall"));
```

### SaveDirectory

```cpp
bool SaveDirectory(const FString& DirectoryPath, bool bOnlyIfIsDirty = true, bool bRecursive = true)
```

Saves all modified (dirty) packages inside DirectoryPath in a single batch operation.

- `DirectoryPath`: Content Browser directory to save (e.g., TEXT("/Game/Weapons")).
- `bOnlyIfIsDirty`: When true, skips unmodified assets for speed.
- `bRecursive`: Whether to save subdirectories too.

**Blueprint node:** Save Directory

**Gotcha:** Wrap batch edits inside a FScopedSlowTask progress dialog when processing hundreds of assets so the editor gives clear feedback.

```cpp
AssetSub->SaveDirectory(TEXT("/Game/Weapons"), /*bOnlyIfIsDirty=*/true, /*bRecursive=*/true);
```
