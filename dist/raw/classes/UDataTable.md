# UDataTable — Unreal Engine 5.9 Class Reference

> Spreadsheet-style lookup table of FTableRowBase structs, importable from CSV or JSON.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/DataTable.h"`
- **Category:** Input & Data
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDataTable/

## Overview

UDataTable stores a keyed dictionary of rows (FName → FTableRowBase struct). Designers can edit rows inside Unreal's table editor or re-import directly from Excel/Google Sheets CSV and JSON files — making it ideal for RPG XP curves, loot drop tables, crafting recipes, and localization/balance sheets.

**When to use:** Use UDataTable for large flat tables of numbers and strings you want to balance in a spreadsheet (XP per level, item prices, crafting recipes). Use UDataAsset when each entry is a rich standalone asset with custom logic or nested sub-objects.

## Key Properties

- `RowStruct` (`TObjectPtr<const UScriptStruct>`): The FTableRowBase-derived USTRUCT defining the columns of every row.

## Core Functions

### FindRow<T>

```cpp
template <class T> T* FindRow(FName RowName, const TCHAR* ContextString, bool bWarnIfRowMissing = true) const
```

Looks up a single row by its FName key and returns a typed pointer to your FTableRowBase struct (or nullptr if not found).

- `RowName`: Exact row key (e.g. TEXT("Sword_Iron")).
- `ContextString`: Short label logged if the row is missing (e.g. TEXT("ItemLookup")).
- `bWarnIfRowMissing`: Log a warning when RowName does not exist.

**Blueprint node:** Get Data Table Row

```cpp
if (const FItemRow* Row = ItemTable->FindRow<FItemRow>(TEXT("Potion_Health"), TEXT("ShopLookup")))
{
    UE_LOG(LogTemp, Log, TEXT("%s costs %d gold"), *Row->DisplayName.ToString(), Row->GoldCost);
}
```

### GetAllRows<T>

```cpp
template <class T> void GetAllRows(const TCHAR* ContextString, TArray<T*>& OutRowArray) const
```

Fills an array with pointers to every row in the table (great for populating a crafting list or rolling weighted random loot).

- `ContextString`: Debug context string.
- `OutRowArray`: Output array of row pointers.

**Blueprint node:** Get Data Table Row Names + Loop

```cpp
TArray<FRecipeRow*> AllRecipes;
RecipeTable->GetAllRows<FRecipeRow>(TEXT("CraftingUI"), AllRecipes);
for (const FRecipeRow* Recipe : AllRecipes)
{
    if (PlayerGold >= Recipe->Cost) UnlockableRecipes.Add(Recipe);
}
```

### GetRowNames

```cpp
TArray<FName> GetRowNames() const
```

Returns every row key in the DataTable — handy for picking a random row or building dropdowns.

**Blueprint node:** Get Data Table Row Names

```cpp
const TArray<FName> Names = EnemyTable->GetRowNames();
if (!Names.IsEmpty())
{
    const FName RandomKey = Names[FMath::RandRange(0, Names.Num() - 1)];
    const FEnemyRow* Chosen = EnemyTable->FindRow<FEnemyRow>(RandomKey, TEXT("RandomEncounter"));
}
```

### FTableRowBase struct definition

```cpp
USTRUCT(BlueprintType) struct FItemRow : public FTableRowBase
```

Every DataTable row struct must inherit from FTableRowBase (defined in Engine/DataTable.h).

**Blueprint node:** Struct asset in Content Browser

```cpp
USTRUCT(BlueprintType)
struct FItemRow : public FTableRowBase
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere, BlueprintReadOnly) FText DisplayName;
    UPROPERTY(EditAnywhere, BlueprintReadOnly) int32 GoldCost = 10;
    UPROPERTY(EditAnywhere, BlueprintReadOnly) float Weight = 1.0f;
};
```
