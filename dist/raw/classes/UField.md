# UField — Unreal Engine 5.9 Class Reference

> Base class for reflected type objects (UStruct, UClass, UFunction, UEnum) that exposes editor metadata such as DisplayName and ToolTip.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/Class.h"`
- **Category:** Reflection, Compilation & Blueprint Interop
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UField/

## Overview

UField sits right above UStruct and UEnum in the CoreUObject reflection hierarchy. Every UCLASS, USTRUCT, UFUNCTION, and UENUM inherits from UField. In the editor, UField stores the key-value metadata parsed by UHT from meta = (...) specifiers, powering tooltips, Blueprint categories, and custom editor tooling.

**When to use:** Use UField in editor utilities, validation scripts, or reflection browsers when you need to read DisplayName, ToolTip, or custom UHT meta = (...) tags off a class, struct, function, or enum.

## Key Properties

- `Next` (`TObjectPtr<UField>`): Pointer to the next UField in a linked list of child fields (such as functions on a class).

## Core Functions

### GetDisplayNameText

```cpp
FText GetDisplayNameText() const
```

Returns the editor display name for the class, struct, function, or enum (honoring meta = (DisplayName = "...")).

**Blueprint node:** N/A (Editor reflection)

**Gotcha:** Only available when WITH_EDITOR is enabled; in Shipping builds, use GetName() or FText assets instead.

```cpp
#if WITH_EDITOR
const FText FriendlyName = TargetClass->GetDisplayNameText();
UE_LOG(LogTemp, Log, TEXT("Class display name: %s"), *FriendlyName.ToString());
#endif
```

### GetToolTipText

```cpp
FText GetToolTipText(bool bShortTooltip = false) const
```

Returns the documentation comment parsed by UHT above the UCLASS, UFUNCTION, or UENUM declaration.

- `bShortTooltip (bool)`: When true, returns only the first sentence.

**Blueprint node:** N/A (Editor reflection)

**Gotcha:** Stripped from cooked non-editor builds; guard with #if WITH_EDITOR.

```cpp
#if WITH_EDITOR
for (TFieldIterator<UFunction> It(MyClass, EFieldIteratorFlags::ExcludeSuper); It; ++It)
{
    if (It->HasAnyFunctionFlags(FUNC_BlueprintCallable))
    {
        UE_LOG(LogTemp, Log, TEXT("%s: %s"), *It->GetName(), *It->GetToolTipText(true).ToString());
    }
}
#endif
```

### HasMetaData

```cpp
bool HasMetaData(const TCHAR* Key) const
```

Checks whether a UHT meta = (Key = "...") tag was attached to this reflected type.

- `Key (const TCHAR*)`: Metadata key name (for example TEXT("BlueprintSpawnableComponent")).

**Blueprint node:** N/A (Editor reflection)

**Gotcha:** Editor-only metadata is stripped during cooking; wrap calls in #if WITH_EDITOR.

```cpp
#if WITH_EDITOR
const bool bSpawnable = CompClass->HasMetaData(TEXT("BlueprintSpawnableComponent"));
    UE_LOG(LogTemp, Log, TEXT("Blueprint spawnable: %d"), bSpawnable);
}
#endif
```

### GetMetaData

```cpp
const FString& GetMetaData(const TCHAR* Key) const
```

Returns the string value for a UHT metadata key, or an empty string if the key is not present.

- `Key (const TCHAR*)`: Metadata key name such as TEXT("Category") or TEXT("Keywords").

**Blueprint node:** N/A (Editor reflection)

**Gotcha:** Guard with #if WITH_EDITOR and check HasMetaData(Key) first if an empty value is meaningful.

```cpp
#if WITH_EDITOR
if (UFunction* Fn = MyClass->FindFunctionByName(TEXT("FireWeapon")))
{
    UE_LOG(LogTemp, Log, TEXT("Category: %s"), *Fn->GetMetaData(TEXT("Category")));
}
#endif
```
