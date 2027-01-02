# IAssetTools — Unreal Engine 5.9 Class Reference

> Editor interface for creating, duplicating, renaming, and importing assets.

- **Module:** `AssetTools` (`PublicDependencyModuleNames.Add("AssetTools");`)
- **Include:** `#include "IAssetTools.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IAssetTools/

## Overview

IAssetTools is the central editor interface for managing asset creation and imports. Obtain it through FAssetToolsModule::GetModule().Get(). An editor tool can use it to create an inventory data asset, duplicate a weapon asset as the starting point for a variant, or import several source files in one batch.

**When to use:** Use IAssetTools in editor modules that create or modify assets. Use the Asset Registry to search for existing assets without necessarily loading them.

## Core Functions

### ImportAssetTasks

```cpp
virtual void ImportAssetTasks(const TArray<UAssetImportTask*>& ImportTasks) = 0
```

Runs a group of configured import tasks. Each task stores its own results.

- `ImportTasks`: Configured tasks describing the files and destinations.

**Blueprint node:** Import Asset Tasks

```cpp
#if WITH_EDITOR
#include "AssetImportTask.h"
#include "AssetToolsModule.h"
#include "IAssetTools.h"
#include "UObject/StrongObjectPtr.h"

void ImportLevelArt(const TArray<FString>& Files)
{
    TArray<TStrongObjectPtr<UAssetImportTask>> KeepAlive;
    TArray<UAssetImportTask*> Tasks;
    for (const FString& File : Files)
    {
        UAssetImportTask* Task = NewObject<UAssetImportTask>();
        Task->Filename = File;
        Task->DestinationPath = TEXT("/Game/LevelArt");
        Task->bAutomated = true;
        KeepAlive.Emplace(Task);
        Tasks.Add(Task);
    }
    if (Tasks.Num() > 0)
    {
        FAssetToolsModule::GetModule().Get().ImportAssetTasks(Tasks);
    }
}
#endif
```

### CreateAsset

```cpp
virtual UObject* CreateAsset(const FString& AssetName, const FString& PackagePath, UClass* AssetClass, UFactory* Factory, FName CallingContext = NAME_None, bool bOverwriteExisting = false) = 0
```

Creates an asset of the specified class in a content folder and returns the new object.

- `AssetName`: Name of the new asset.
- `PackagePath`: Destination content folder.
- `AssetClass`: Class of the asset to create.
- `Factory`: Factory used to create the asset, or nullptr when no factory is needed.
- `CallingContext`: Optional name identifying the calling operation.
- `bOverwriteExisting`: Whether an existing asset may be overwritten. Defaults to false.

**Blueprint node:** Create Asset

```cpp
#if WITH_EDITOR
#include "AssetToolsModule.h"
#include "IAssetTools.h"
#include "Engine/DataTable.h"
#include "Factories/DataTableFactory.h"

UDataTable* CreateWeaponTable(UScriptStruct* RowType)
{
    if (!RowType) return nullptr;
    UDataTableFactory* Factory = NewObject<UDataTableFactory>();
    Factory->Struct = RowType;

    IAssetTools& Tools = FAssetToolsModule::GetModule().Get();
    return Cast<UDataTable>(Tools.CreateAsset(
        TEXT("DT_Weapons"), TEXT("/Game/Data"), UDataTable::StaticClass(), Factory));
}
#endif
```

### DuplicateAsset

```cpp
virtual UObject* DuplicateAsset(const FString& AssetName, const FString& PackagePath, UObject* OriginalObject) = 0
```

Creates a copy of an existing asset under a new name and location.

**Blueprint node:** Duplicate Asset

```cpp
#if WITH_EDITOR
#include "AssetToolsModule.h"
#include "IAssetTools.h"
#include "Engine/DataTable.h"

UDataTable* DuplicateWeaponTable(UDataTable* Original)
{
    if (!Original) return nullptr;
    IAssetTools& Tools = FAssetToolsModule::GetModule().Get();
    UObject* Copy = Tools.DuplicateAsset(TEXT("DT_Weapons_Hard"), TEXT("/Game/Data"), Original);
    if (Copy)
    {
        Tools.SyncBrowserToAssets(TArray<UObject*>{ Copy });
    }
    return Cast<UDataTable>(Copy);
}
#endif
```

### CreateUniqueAssetName

```cpp
virtual void CreateUniqueAssetName(const FString& InBasePackageName, const FString& InSuffix, FString& OutPackageName, FString& OutAssetName) = 0
```

Generates an unused package name and asset name from a base package name and a suffix.

**Blueprint node:** Create Unique Asset Name

```cpp
#if WITH_EDITOR
#include "AssetToolsModule.h"
#include "IAssetTools.h"
#include "Misc/PackageName.h"

UObject* CopyLootTable(UObject* Original)
{
    if (!Original) return nullptr;
    IAssetTools& Tools = FAssetToolsModule::GetModule().Get();
    FString PackageName, AssetName;
    Tools.CreateUniqueAssetName(TEXT("/Game/Data/DT_Loot"), TEXT("_Copy"), PackageName, AssetName);
    return Tools.DuplicateAsset(AssetName, FPackageName::GetLongPackagePath(PackageName), Original);
}
#endif
```
