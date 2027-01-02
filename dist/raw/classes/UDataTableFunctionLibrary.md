# UDataTableFunctionLibrary — Unreal Engine 5.9 Class Reference

> Static helper functions for inspecting, checking, importing, and exporting Data Tables and Curve Tables.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Kismet/DataTableFunctionLibrary.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDataTableFunctionLibrary/

## Overview

UDataTableFunctionLibrary collects utility functions that both C++ and Blueprints can call. Use it to list the rows in an item catalog, check whether a player-selected item exists, or export a balance table to CSV. Most listing and lookup helpers work at runtime. The CSV and JSON fill functions, export functions, and the library functions that add or remove Data Table rows are editor-only.

**When to use:** Use this library for generic table inspection and editor tools. In C++, use UDataTable::FindRow<T> or FDataTableRowHandle::GetRow<T> to read a strongly typed row.

## Core Functions

### DoesDataTableRowExist

```cpp
static bool DoesDataTableRowExist(const UDataTable* Table, FName RowName)
```

Returns whether the table contains a row with the given name.

- `Table`: Data Table to search.
- `RowName`: Name of the requested row.

**Blueprint node:** Does Data Table Row Exist

```cpp
#include "Engine/DataTable.h"
#include "Kismet/DataTableFunctionLibrary.h"

bool ShopSellsItem(const UDataTable* ShopItems, FName ItemName)
{
    return ShopItems && UDataTableFunctionLibrary::DoesDataTableRowExist(ShopItems, ItemName);
}
```

### GetDataTableRowNames

```cpp
static void GetDataTableRowNames(const UDataTable* Table, TArray<FName>& OutRowNames)
```

Fills an output array with the names of all rows in the table, for example to populate a character selection menu.

**Blueprint node:** Get Data Table Row Names

```cpp
#include "Engine/DataTable.h"
#include "Kismet/DataTableFunctionLibrary.h"

FName ChooseRandomEnemy(const UDataTable* Enemies)
{
    if (!Enemies) return NAME_None;
    TArray<FName> Names;
    UDataTableFunctionLibrary::GetDataTableRowNames(Enemies, Names);
    return Names.Num() > 0 ? Names[FMath::RandRange(0, Names.Num() - 1)] : FName(NAME_None);
}
```

### GetDataTableRowStruct

```cpp
static const UScriptStruct* GetDataTableRowStruct(const UDataTable* Table)
```

Returns the reflected structure used by the table rows, or null if there is none. GetDataTableColumnNames lists the underlying property names of its columns.

**Blueprint node:** Get Data Table Row Struct (Blueprint Pure)

```cpp
#include "Engine/DataTable.h"
#include "Kismet/DataTableFunctionLibrary.h"

void LogInventoryColumns(const UDataTable* Inventory)
{
    if (!Inventory) return;
    if (const UScriptStruct* RowType = UDataTableFunctionLibrary::GetDataTableRowStruct(Inventory))
    {
        UE_LOG(LogTemp, Log, TEXT("Row type: %s"), *RowType->GetName());
    }
    TArray<FName> Columns;
    UDataTableFunctionLibrary::GetDataTableColumnNames(Inventory, Columns);
    for (const FName Column : Columns)
    {
        UE_LOG(LogTemp, Log, TEXT("Column: %s"), *Column.ToString());
    }
}
```

### FillDataTableFromCSVFile

```cpp
static bool FillDataTableFromCSVFile(UDataTable* DataTable, const FString& CSVFilePath, UScriptStruct* ImportRowStruct = nullptr)
```

Editor-only. Empties a Data Table and refills it from a CSV file. Returns true if the operation succeeds.

- `DataTable`: Table to replace.
- `CSVFilePath`: Path to the CSV file on disk.
- `ImportRowStruct`: Optional row structure to apply during import.

**Blueprint node:** Fill Data Table from CSV File (editor only)

**Gotcha:** The existing contents are emptied before the new data is imported. Export a copy first if you need to preserve manual edits.

```cpp
#if WITH_EDITOR
#include "Engine/DataTable.h"
#include "Kismet/DataTableFunctionLibrary.h"

bool ImportWeaponBalance(UDataTable* Weapons, const FString& FilePath)
{
    if (!Weapons) return false;
    if (!UDataTableFunctionLibrary::FillDataTableFromCSVFile(Weapons, FilePath))
    {
        UE_LOG(LogTemp, Error, TEXT("Could not import weapon data from %s"), *FilePath);
        return false;
    }
    Weapons->MarkPackageDirty();
    return true;
}
#endif
```

### ExportDataTableToJSONString

```cpp
static bool ExportDataTableToJSONString(const UDataTable* DataTable, FString& OutJSONString)
```

Editor-only. Exports all rows as a JSON string. Equivalent CSV export functions and file-based exports are also available.

**Blueprint node:** Export Data Table to JSON String (editor only)

```cpp
#if WITH_EDITOR
#include "Engine/DataTable.h"
#include "Kismet/DataTableFunctionLibrary.h"

bool GetLevelRewardsJson(const UDataTable* Rewards, FString& OutJson)
{
    return Rewards && UDataTableFunctionLibrary::ExportDataTableToJSONString(Rewards, OutJson);
}
#endif
```
