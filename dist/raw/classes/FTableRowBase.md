# FTableRowBase — Unreal Engine 5.9 Class Reference

> Base struct for defining the columns of a Data Table, such as the damage, price, and weight of each weapon.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/DataTable.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FTableRowBase/

## Overview

FTableRowBase is the parent of every custom C++ struct used as a Data Table row. Each UPROPERTY you add to the derived struct becomes a column, and each row stores one record under a unique name. The base struct provides callbacks that run when the table is imported or changed, plus an editor validation hook. The struct itself is marked BlueprintInternalUseOnly; declare your own derived row struct as USTRUCT(BlueprintType) so Blueprints can use it.

**When to use:** Use a Data Table row when many game records share the same fields and you want to edit or import them as a spreadsheet. Use UPrimaryDataAsset when each item should be a separate asset.

## Core Functions

### OnPostDataImport

```cpp
virtual void OnPostDataImport(const UDataTable* InDataTable, const FName InRowName, TArray<FString>& OutCollectedImportProblems)
```

Called whenever the owning Data Table is imported or re-imported. Override it to correct values or report problems with the imported data.

- `InDataTable`: Data Table that owns the row.
- `InRowName`: Name of the imported row.
- `OutCollectedImportProblems`: List to which the callback can add descriptions of data problems.

**Blueprint node:** N/A (C++ override)

```cpp
// WeaponRow.h
#pragma once
#include "CoreMinimal.h"
#include "Engine/DataTable.h"
#include "WeaponRow.generated.h"

USTRUCT(BlueprintType)
struct FWeaponRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadOnly)
    float Damage = 10.f;

    virtual void OnPostDataImport(const UDataTable* InDataTable, const FName InRowName,
        TArray<FString>& OutCollectedImportProblems) override
    {
        if (Damage < 0.f)
        {
            OutCollectedImportProblems.Add(FString::Printf(TEXT("Weapon %s has negative damage"), *InRowName.ToString()));
            Damage = 0.f;
        }
    }
};
```

### OnDataTableChanged

```cpp
virtual void OnDataTableChanged(const UDataTable* InDataTable, const FName InRowName)
```

Called on every row when the owning table is modified. It also runs in addition to OnPostDataImport during an import. The example assumes the row declares an int32 Price field.

**Blueprint node:** N/A (C++ override)

```cpp
// Fragment inside your FWeaponRow struct definition.
virtual void OnDataTableChanged(const UDataTable* InDataTable, const FName InRowName) override
{
    Price = FMath::Clamp(Price, 1, 10000);
}
```

### IsDataValid

```cpp
virtual EDataValidationResult IsDataValid(FDataValidationContext& Context) const
```

Editor-only validation hook. Return Valid or Invalid if your row has validation rules; the default implementation returns NotValidated.

**Blueprint node:** N/A (editor only)

**Gotcha:** This function exists only when WITH_EDITOR is true. Keep the override inside the same preprocessor guard, and include Misc/DataValidation.h.

```cpp
// Inside a struct derived from FTableRowBase, with a float Damage field:
#if WITH_EDITOR
virtual EDataValidationResult IsDataValid(FDataValidationContext& Context) const override
{
    if (Damage <= 0.f)
    {
        Context.AddError(NSLOCTEXT("Weapons", "DamageTooLow", "Weapon damage must be greater than zero."));
        return EDataValidationResult::Invalid;
    }
    return EDataValidationResult::Valid;
}
#endif
```
