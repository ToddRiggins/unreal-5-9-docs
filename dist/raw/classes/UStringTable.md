# UStringTable — Unreal Engine 5.9 Class Reference

> Centralized localization asset storing key-to-FText string entries so UI labels, item descriptions, and dialogue share one clean translation source.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Internationalization/StringTable.h"`
- **Category:** Audio Mixing, Localization & Core Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStringTable/

## Overview

UStringTable (and its FStringTable / LOCTABLE C++ macros) lets teams store all localized text in reusable tables (or imported CSV files) instead of scattering duplicate text literals across hundreds of Blueprints and C++ files. Referencing a key from a String Table guarantees consistent updates and effortless localization.

**When to use:** Use UStringTable for UI menus, weapon descriptions, quest logs, and error messages that need clean localization and designer-friendly CSV editing.

## Key Lifecycle Events

- `GetStringTableId()`: Returns the FName table ID used with FText::FromStringTable().

## Core Functions

### GetStringTableId

```cpp
FName GetStringTableId() const
```

Returns the registered FName identifier of this String Table for use with FText::FromStringTable().

**Blueprint node:** Make Text from String Table

**Gotcha:** Ensure the UStringTable asset is loaded in memory (or referenced via a UPROPERTY) before calling FText::FromStringTable() with its table ID.

```cpp
const FName TableId = ItemStringTable->GetStringTableId();
const FText WeaponTitle = FText::FromStringTable(TableId, TEXT("Weapon_PlasmaRifle_Name"));
```

### GetStringTable

```cpp
FStringTableConstRef GetStringTable() const
```

Returns the underlying immutable FStringTable containing all key-value source strings and metadata.

**Blueprint node:** C++ only

**Gotcha:** Use GetStringTable()->FindEntry(Key) to verify a key exists before falling back to a default label.

```cpp
FString SourceText;
if (ItemStringTable->GetStringTable()->GetSourceString(TEXT("Tooltip_Reload"), SourceText))
{
    UE_LOG(LogTemp, Log, TEXT("Source text: %s"), *SourceText);
}
```

### GetMutableStringTable

```cpp
FStringTableRef GetMutableStringTable()
```

Returns a mutable reference to the underlying FStringTable for editor importers or procedural string-table builders.

**Blueprint node:** C++ only

**Gotcha:** Avoid mutating String Tables in shipped runtime builds—treat them as read-only localization assets at runtime.

```cpp
ItemStringTable->GetMutableStringTable()->SetSourceString(TEXT("Quest_01_Title"), TEXT("Restore the Relay"));
```

### FText::FromStringTable (usage)

```cpp
static FText FText::FromStringTable(const FName InTableId, const FString& InKey, const EStringTableLoadingPolicy InLoadingPolicy = EStringTableLoadingPolicy::FindOrLoad)
```

Creates a live localized FText bound to a key inside a registered String Table.

- `InTableId`: Registered FName table ID (or asset path).
- `InKey`: Key string inside the table.

**Blueprint node:** Make Text from String Table

**Gotcha:** If the key is missing, FText::FromStringTable returns <MISSING STRING TABLE ENTRY>, making missing translations immediately visible in QA.

```cpp
PlayButtonLabel->SetText(FText::FromStringTable(FName(TEXT("/Game/Localization/ST_Menus.ST_Menus")), TEXT("Btn_Play")));
```
