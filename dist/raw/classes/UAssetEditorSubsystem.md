# UAssetEditorSubsystem — Unreal Engine 5.9 Class Reference

> Editor subsystem for programmatically opening, focusing, inspecting, and closing Asset Editor windows (Blueprints, Materials, DataTables, Meshes).

- **Module:** `UnrealEd` (`PublicDependencyModuleNames.Add("UnrealEd");`)
- **Include:** `#include "Subsystems/AssetEditorSubsystem.h"`
- **Category:** Editor Subsystems, Asset Registry & Validation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAssetEditorSubsystem/

## Overview

UAssetEditorSubsystem lets editor tools open any UObject asset directly in its dedicated Asset Editor tab, query which assets are currently open, or close open editors before running batch asset migrations.

**When to use:** Use UAssetEditorSubsystem in custom validation dashboards, search tools, and automation scripts that jump designers straight to an asset's editor window.

## Key Lifecycle Events

- `OpenEditorForAsset(UObject*)`: Opens or focuses the dedicated editor tab for the given asset.
- `CloseAllEditorsForAsset(UObject*)`: Closes all open editor tabs referencing an asset.

## Core Functions

### OpenEditorForAsset

```cpp
bool OpenEditorForAsset(UObject* Asset, EAssetTypeActivationOpenedMethod OpenedMethod = EAssetTypeActivationOpenedMethod::Edit)
```

Opens (or brings to front) the Asset Editor window for the specified asset.

- `Asset`: Loaded UObject asset to open.
- `OpenedMethod`: Edit or View activation mode.

**Blueprint node:** Open Editor for Assets

**Gotcha:** Check the return value—assets without a registered editor toolkit return false.

```cpp
if (UAssetEditorSubsystem* AssetEd = GEditor->GetEditorSubsystem<UAssetEditorSubsystem>())
{
    AssetEd->OpenEditorForAsset(FlaggedDataAsset);
}
```

### GetAllEditedAssets

```cpp
TArray<UObject*> GetAllEditedAssets()
```

Returns every asset currently open in an Asset Editor tab.

**Blueprint node:** C++ only

**Gotcha:** Useful for checking whether a designer currently has a DataTable or Material open before modifying it programmatically.

```cpp
if (UAssetEditorSubsystem* AssetEd = GEditor->GetEditorSubsystem<UAssetEditorSubsystem>())
{
    for (UObject* OpenAsset : AssetEd->GetAllEditedAssets())
    {
        UE_LOG(LogTemp, Log, TEXT("Open asset: %s"), *OpenAsset->GetPathName());
    }
}
```

### CloseAllEditorsForAsset

```cpp
int32 CloseAllEditorsForAsset(UObject* Asset)
```

Closes every open editor window for the given asset and returns how many editors were closed.

- `Asset`: Asset whose open editor tabs should close.

**Blueprint node:** Close All Editors for Asset

**Gotcha:** Call CloseAllEditorsForAsset before deleting or force-reimporting an asset in an automation script to prevent stale tab crashes.

```cpp
if (UAssetEditorSubsystem* AssetEd = GEditor->GetEditorSubsystem<UAssetEditorSubsystem>())
{
    AssetEd->CloseAllEditorsForAsset(OldAsset);
}
```

### OnAssetEditorOpened

```cpp
FAssetEditorOpenEvent& OnAssetEditorOpened()
```

Delegate broadcast whenever any Asset Editor opens, passing the edited UObject.

**Blueprint node:** C++ only

**Gotcha:** Bind in your UEditorSubsystem::Initialize() and unbind in Deinitialize() to inject custom project checks when designers open specific assets.

```cpp
AssetEd->OnAssetEditorOpened().AddLambda([](UObject* Asset)
{
    if (Asset && Asset->IsA<UWeaponDataAsset>())
    {
        UE_LOG(LogTemp, Log, TEXT("Opened weapon asset: %s"), *Asset->GetName());
    }
});
```
