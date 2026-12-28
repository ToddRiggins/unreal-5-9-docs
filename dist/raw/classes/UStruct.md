# UStruct — Unreal Engine 5.9 Class Reference

> Base reflection container for UClass, UScriptStruct, and UFunction that owns the linked list of reflected FProperty fields.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/Class.h"`
- **Category:** Reflection, Compilation & Blueprint Interop
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStruct/

## Overview

UStruct is the shared foundation behind every reflected composite type in Unreal: UClass (objects), UScriptStruct (USTRUCT value types), and UFunction (callable parameter frames). It stores the inheritance pointer (SuperStruct), byte size, and property descriptors that power serialization, Blueprint pin generation, Details panel editing, and garbage collection.

**When to use:** Use UStruct when iterating over reflected properties with TFieldIterator<FProperty>, writing generic serialization/inspection tools, or querying USTRUCT metadata.

## Key Properties

- `PropertiesSize` (`int32`): Total size in bytes of the reflected struct or class layout.
- `ChildProperties` (`FField*`): Head of the linked list of FProperty fields declared on this struct.

## Core Functions

### FindPropertyByName

```cpp
FProperty* FindPropertyByName(FName InName) const
```

Looks up a reflected UPROPERTY on this struct or class (including inherited properties) by name.

- `InName (FName)`: The property name as declared in C++ or Blueprint.

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** For Blueprint variables, spaces in display names are stripped or preserved depending on creation—use exact FName matching.

```cpp
if (FNumericProperty* NumProp = CastField<FNumericProperty>(
        Actor->GetClass()->FindPropertyByName(TEXT("MaxHealth"))))
{
    const double Value = NumProp->GetFloatingPointPropertyValue(
        NumProp->ContainerPtrToValuePtr<void>(Actor));
    UE_LOG(LogTemp, Log, TEXT("MaxHealth = %.1f"), Value);
}
```

### IsChildOf

```cpp
bool IsChildOf(const UStruct* SomeBase) const
```

Returns true if this struct or class equals or derives from SomeBase.

- `SomeBase (const UStruct*)`: Ancestor UStruct/UScriptStruct/UClass to test against.

**Blueprint node:** Class Is Child Of

**Gotcha:** Works for USTRUCT inheritance as well as UCLASS inheritance.

```cpp
if (const UScriptStruct* RowStruct = ItemTable->GetRowStruct())
{
    const bool bValid = RowStruct->IsChildOf(FItemRowBase::StaticStruct());
    UE_LOG(LogTemp, Log, TEXT("Compatible item table: %d"), bValid);
}
```

### GetStructureSize

```cpp
int32 GetStructureSize() const
```

Returns the aligned memory footprint in bytes of an instance of this struct or class.

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** Matches sizeof(FMyStruct) for native types, and reflects Blueprint-added variables for UBlueprintGeneratedClass.

```cpp
UE_LOG(LogTemp, Log, TEXT("%s instance size: %d bytes"),
    *Actor->GetClass()->GetName(), Actor->GetClass()->GetStructureSize());
```

### GetSuperStruct

```cpp
UStruct* GetSuperStruct() const
```

Returns the parent UStruct, or nullptr if this type has no reflected base.

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** For UClass, GetSuperClass() is a typed convenience wrapper around GetSuperStruct().

```cpp
for (TFieldIterator<FProperty> It(FWeaponStats::StaticStruct()); It; ++It)
{
    UE_LOG(LogTemp, Log, TEXT("Field: %s (%s)"), *It->GetName(), *It->GetCPPType());
}
```
