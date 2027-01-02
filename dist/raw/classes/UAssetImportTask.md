# UAssetImportTask — Unreal Engine 5.9 Class Reference

> Editor-only description of a file to import, including its destination, overwrite behavior, and resulting assets.

- **Module:** `UnrealEd` (`PublicDependencyModuleNames.Add("UnrealEd");`)
- **Include:** `#include "AssetImportTask.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAssetImportTask/

## Overview

UAssetImportTask packages everything an editor tool needs to import one external file. Set the source filename and destination folder, choose whether to replace existing assets and whether to save, then submit the task with IAssetTools::ImportAssetTasks. Afterward, GetObjects returns the imported assets. This is useful for a tool that imports every texture or mesh an artist exports into a shared folder.

**When to use:** Use UAssetImportTask when an automated editor tool needs per-file import settings. It belongs to UnrealEd, so use it only from an editor module.

## Key Properties

- `Filename` (`FString`): Path of the source file on disk to import.
- `DestinationPath` (`FString`): Content folder where the asset will be imported, such as /Game/Imported.
- `DestinationName` (`FString`): Optional custom asset name. Interchange ignores this field; set the name in an Interchange pipeline instead.
- `bReplaceExisting` (`bool`): Whether to overwrite existing assets.
- `bReplaceExistingSettings` (`bool`): Whether to replace existing settings when overwriting an asset.
- `bAutomated` (`bool`): Whether to avoid showing dialogs during import.
- `bSave` (`bool`): Whether to save the assets after importing.
- `bAsync` (`bool`): Whether to import asynchronously for file formats that support asynchronous import.
- `Factory` (`TObjectPtr<UFactory>`): Optional factory to use for the import.
- `Options` (`TObjectPtr<UObject>`): Optional import options specific to the asset type.
- `ImportedObjectPaths` (`TArray<FString>`): Paths of objects created or updated by the import.

## Core Functions

### GetObjects

```cpp
const TArray<UObject*>& GetObjects() const
```

Returns the imported objects. If the import is asynchronous and still running, this call waits until the results are ready.

**Blueprint node:** Get Objects

**Gotcha:** UAssetImportTask is a transient object. Keep a reference that garbage collection can see if an asynchronous task must remain alive beyond the current call. Use GetObjects rather than the deprecated Result property.

```cpp
#if WITH_EDITOR
#include "AssetImportTask.h"
#include "AssetToolsModule.h"
#include "IAssetTools.h"

int32 ImportIconTexture(const FString& SourceFile)
{
    UAssetImportTask* Task = NewObject<UAssetImportTask>();
    Task->Filename = SourceFile;
    Task->DestinationPath = TEXT("/Game/UI/Icons");
    Task->bReplaceExisting = true;
    Task->bAutomated = true;
    Task->bSave = true;

    FAssetToolsModule::GetModule().Get().ImportAssetTasks({ Task });

    int32 Count = 0;
    for (UObject* Asset : Task->GetObjects())
    {
        if (Asset)
        {
            ++Count;
            UE_LOG(LogTemp, Log, TEXT("Imported %s"), *Asset->GetPathName());
        }
    }
    return Count;
}
#endif
```

### IsAsyncImportComplete

```cpp
bool IsAsyncImportComplete() const
```

Returns whether asynchronous results are ready without waiting. Always returns true for a blocking import.

**Blueprint node:** Is Async Import Complete

```cpp
#if WITH_EDITOR
#include "AssetImportTask.h"

bool LogCompletedImport(const UAssetImportTask* Task)
{
    if (!Task || !Task->IsAsyncImportComplete())
    {
        return false;
    }
    for (const FString& Path : Task->ImportedObjectPaths)
    {
        UE_LOG(LogTemp, Log, TEXT("Imported or updated: %s"), *Path);
    }
    return true;
}
#endif
```
