# UCompositeDataTable — Unreal Engine 5.9 Class Reference

> Data Table that combines several other tables with the same row type, letting later tables override earlier rows.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/CompositeDataTable.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCompositeDataTable/

## Overview

UCompositeDataTable presents a stack of parent tables as one table. A game can keep its base weapon list in one table and put expansion-pack weapons in another, then have gameplay code read the composite. If two parents contain the same row name, the parent with the higher index wins. Every parent must use exactly the same row struct as the composite.

**When to use:** Use a composite when content is split across several tables but consumers need one lookup table. Edit the parent tables rather than adding or removing individual rows in the composite.

## Key Properties

- `ParentTables` (`TArray<TObjectPtr<UDataTable>>`): Protected list of tables to combine. Editable in the editor and read-only in Blueprints; higher indices override lower indices.
- `RowStruct` (`TObjectPtr<UScriptStruct>`): Inherited from UDataTable. The row structure shared by the composite and all of its parent tables.

## Core Functions

### GetParentTables

```cpp
const TArray<UDataTable*>& GetParentTables() const
```

Returns the parent tables in their current order.

**Blueprint node:** C++ only

```cpp
#include "Engine/CompositeDataTable.h"

void LogWeaponCatalog(const UCompositeDataTable* Catalog)
{
    if (!Catalog) return;
    const TArray<UDataTable*>& Parents = Catalog->GetParentTables();
    for (int32 Index = 0; Index < Parents.Num(); ++Index)
    {
        if (Parents[Index])
        {
            UE_LOG(LogTemp, Log, TEXT("%d: %s"), Index, *Parents[Index]->GetName());
        }
    }
}
```

### AppendParentTables

```cpp
void AppendParentTables(const TArray<UDataTable*>& NewTables)
```

Adds several non-null parent tables to the end of the stack and refreshes the combined rows once. AddParentTable does the same for a single table.

- `NewTables`: Tables to append. Tables added later override rows with the same names in earlier tables.

**Blueprint node:** C++ only

**Gotcha:** Changing parent tables at runtime can be slow and cause hitches during gameplay. Do it while loading a match when possible. Cycles between composite tables prevent the combined rows from being built.

```cpp
#include "Engine/CompositeDataTable.h"

void AddExpansionWeapons(UCompositeDataTable* Catalog, const TArray<UDataTable*>& ExpansionTables)
{
    if (!Catalog) return;
    TArray<UDataTable*> Compatible;
    for (UDataTable* Table : ExpansionTables)
    {
        if (Table && Table != Catalog && Table->GetRowStruct() == Catalog->GetRowStruct())
        {
            Compatible.Add(Table);
        }
    }
    if (Compatible.Num() > 0)
    {
        Catalog->AppendParentTables(Compatible);
    }
}
```

### RemoveParentTables

```cpp
void RemoveParentTables(const TArray<UDataTable*>& TablesToRemove)
```

Removes the specified tables from the parent list and updates the composite. RemoveParentTable removes one table.

**Blueprint node:** C++ only

**Gotcha:** Copy any row data you need before changing the parent list, because rebuilding the composite replaces its stored rows.

```cpp
#include "Engine/CompositeDataTable.h"

void RemoveSeasonalItems(UCompositeDataTable* Catalog, UDataTable* SeasonalItems)
{
    if (Catalog && SeasonalItems)
    {
        Catalog->RemoveParentTables(TArray<UDataTable*>{ SeasonalItems });
    }
}
```
