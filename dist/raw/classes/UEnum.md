# UEnum — Unreal Engine 5.9 Class Reference

> Runtime reflection metadata for UENUM() types, mapping integer values to names and localized display text for UI and debugging.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/Class.h"`
- **Category:** Reflection, Compilation & Blueprint Interop
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnum/

## Overview

When you annotate an enum class with UENUM(BlueprintType), UHT generates a UEnum reflection object accessible via StaticEnum<EMyEnum>(). UEnum lets both C++ and Blueprints convert enum values into human-readable display text, serialize enum names safely across builds, and populate dropdowns in the Unreal Editor.

**When to use:** Use UEnum via StaticEnum<T>() whenever you need to print an enum name in logs, display a localized state label in UMG, or parse enum values from JSON/config strings.

## Core Functions

### GetNameStringByValue

```cpp
FString GetNameStringByValue(int64 Value) const
```

Returns the clean enum entry name (without the enum prefix) for a numeric value.

- `Value (int64)`: Numeric enum value cast to int64.

**Blueprint node:** Enum to String

**Gotcha:** Prefer GetNameStringByValue() over GetNameByValue() when you want "Playing" instead of "EGameState::Playing".

```cpp
const FString StateName = StaticEnum<EGameState>()->GetNameStringByValue(static_cast<int64>(CurrentState));
UE_LOG(LogTemp, Log, TEXT("Game state changed to: %s"), *StateName);
```

### GetDisplayNameTextByValue

```cpp
FText GetDisplayNameTextByValue(int64 Value) const
```

Returns the localized UMETA(DisplayName = "...") FText for displaying directly in UMG widgets.

- `Value (int64)`: Numeric enum value cast to int64.

**Blueprint node:** Enum to Text

**Gotcha:** In packaged Shipping builds, DisplayName metadata is baked into localized text only if present; verify custom DisplayNames in packaged tests.

```cpp
const FText Label = StaticEnum<EDifficulty>()->GetDisplayNameTextByValue(static_cast<int64>(SelectedDifficulty));
DifficultyText->SetText(Label);
```

### GetValueByNameString

```cpp
int64 GetValueByNameString(const FString& SearchString) const
```

Parses an enum name string back into its numeric value, or returns INDEX_NONE if not found.

- `SearchString (const FString&)`: Name string such as "Hard" or "EDifficulty::Hard".

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** Always check for INDEX_NONE before casting the return value back to your enum type.

```cpp
const int64 Raw = StaticEnum<EDifficulty>()->GetValueByNameString(SavedName);
if (Raw != INDEX_NONE)
{
    SelectedDifficulty = static_cast<EDifficulty>(Raw);
}
```

### NumEnums

```cpp
int32 NumEnums() const
```

Returns the total number of entries registered in the enum, including the automatic _MAX sentinel.

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** Unreal appends a hidden _MAX entry to every UENUM; loop up to NumEnums() - 1 to iterate only real values.

```cpp
const UEnum* EnumObj = StaticEnum<EWeaponSlot>();
for (int32 i = 0; i < EnumObj->NumEnums() - 1; ++i)
{
    UE_LOG(LogTemp, Log, TEXT("Slot %d: %s"), i, *EnumObj->GetNameStringByIndex(i));
}
```
