# FDataTableRowHandle — Unreal Engine 5.9 Class Reference

> Designer-editable reference to one named row in a specific Data Table.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/DataTable.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FDataTableRowHandle/

## Overview

FDataTableRowHandle stores two things together: a Data Table and the name of a row inside it. Add one to a treasure chest actor and a designer can choose the loot entry in the Details panel without writing code. At runtime, GetRow retrieves the typed row. Because the handle holds a direct pointer to the Data Table, it is a hard reference to that asset.

**When to use:** Use this when an actor or asset needs to point to a particular row. If the actor already knows which table to use, a single FName row name is enough.

## Key Properties

- `DataTable` (`TObjectPtr<const UDataTable>`): The Data Table containing the selected row. Editable in any context and readable and writable in Blueprints.
- `RowName` (`FName`): Name of the row to retrieve. A default-constructed handle has no table and the row name NAME_None.

## Core Functions

### GetRow

```cpp
template <class T> T* GetRow(const TCHAR* ContextString) const
```

Returns the selected row as type T, or nullptr if no table is assigned or the lookup fails. An overload accepts an FString context.

- `ContextString`: Text identifying the caller in warning messages.

**Blueprint node:** Get Data Table Row

**Gotcha:** The returned pointer refers to storage owned by the Data Table. Copy the row if you need to keep it after the table may change.

```cpp
#include "Engine/DataTable.h"

// RowType is your FTableRowBase-derived struct.
template <typename RowType>
bool CopyChestReward(const FDataTableRowHandle& Reward, RowType& OutReward)
{
    const RowType* Row = Reward.GetRow<RowType>(TEXT("Chest reward"));
    if (!Row)
    {
        return false;
    }
    OutReward = *Row;
    return true;
}
```

### IsNull

```cpp
bool IsNull() const
```

Returns true only when both the table is null and the row name is None. A partially filled handle is not considered null.

**Blueprint node:** C++ only

```cpp
#include "Engine/DataTable.h"

FDataTableRowHandle ChooseChestReward(const FDataTableRowHandle& Configured, const UDataTable* Items)
{
    if (!Configured.IsNull())
    {
        return Configured;
    }
    FDataTableRowHandle DefaultReward;
    DefaultReward.DataTable = Items;
    DefaultReward.RowName = FName(TEXT("HealthPotion"));
    return DefaultReward;
}
```

### ToDebugString

```cpp
FString ToDebugString(bool bUseFullPath = false) const
```

Builds a readable description containing the table and row names. Pass true to include the full path of the table.

**Blueprint node:** C++ only

```cpp
#include "Engine/DataTable.h"

void LogDroppedReward(const FDataTableRowHandle& Reward)
{
    UE_LOG(LogTemp, Log, TEXT("Dropped reward: %s"), *Reward.ToDebugString(true));
}
```
