# FName — Unreal Engine 5.9 Class Reference

> Case-insensitive, globally pooled string identifier with O(1) integer comparison — used for bone names, socket names, material parameters, and DataTable row keys.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "UObject/NameTypes.h"`
- **Category:** Core C++ Types & Smart Pointers
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FName/

## Overview

FName stores a compact 8-byte index into Unreal's global FName table rather than duplicating characters on the heap. Comparing two FNames (A == B) is a single integer comparison instead of a character-by-character scan. Use FName for internal identifiers, FString for dynamic string manipulation, and FText for player-facing localized UI text.

**When to use:** Use FName for socket/bone names, material parameter names, DataTable row names, actor tags, and lookup keys in TMaps.

## Core Functions

### IsNone

```cpp
bool IsNone() const
```

Returns true if this FName is NAME_None (the empty/unset sentinel value).

**Blueprint node:** Equal (Name) == None

**Gotcha:** Always check !SocketName.IsNone() instead of comparing against FName("") — IsNone() is faster and clearer.

```cpp
static const FName HandSocketName(TEXT("WeaponSocket_R"));
if (!HandSocketName.IsNone() && GetMesh()->DoesSocketExist(HandSocketName))
{
    Weapon->AttachToComponent(GetMesh(), FAttachmentTransformRules::SnapToTargetNotIncludingScale, HandSocketName);
}
```

### ToString

```cpp
FString ToString() const
```

Converts the FName to an FString for logging, debug display, or string formatting.

**Blueprint node:** Name to String

**Gotcha:** Avoid calling ToString() inside tight per-frame loops — it allocates an FString every call. Compare FNames directly with ==.

```cpp
UE_LOG(LogTemp, Log, TEXT("Loaded item row: %s"), *RowName.ToString());
```

### FastLess

```cpp
bool FastLess(const FName& Other) const
```

Compares two FNames by their internal integer index for ultra-fast deterministic sorting/map ordering (not alphabetical).

- `Other`: Another FName to compare against.

**Blueprint node:** C++ only

**Gotcha:** FastLess() is NOT alphabetical — use LexicalLess() if sorting names for human-readable UI.

```cpp
SortedKeys.Sort(FNameFastLess());
```
