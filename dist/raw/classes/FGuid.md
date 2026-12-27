# FGuid — Unreal Engine 5.9 Class Reference

> 128-bit globally unique identifier (UUID) for persistent save-game IDs, inventory instances, procedural entities, and multiplayer correlation.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Misc/Guid.h"`
- **Category:** Core C++ Objects, Math & Utility Structs
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGuid/

## Overview

FGuid stores four 32-bit unsigned integers (A, B, C, D) representing a standard 128-bit UUID. Because it is tiny, fast to hash in a TMap, Blueprint-exposed, and replicates cleanly, it is the standard way to give every dropped item, quest instance, placed building piece, or save slot a collision-free permanent ID.

**When to use:** Use FGuid whenever runtime instances need stable unique IDs that survive save/load cycles or cross-network lookups.

## Key Properties

- `A, B, C, D` (`uint32`): Four 32-bit words forming the 128-bit identifier.

## Core Functions

### NewGuid

```cpp
static FGuid NewGuid()
```

Generates a brand-new globally unique 128-bit identifier using platform entropy.

**Blueprint node:** New Guid

**Gotcha:** Do NOT call FGuid::NewGuid() inside a UObject C++ constructor—the CDO and every copy would share or churn IDs; generate it in OnConstruction or when spawning an instance.

```cpp
FInventoryItem NewItem;
NewItem.InstanceId = FGuid::NewGuid();
NewItem.ItemAssetId = PotionAssetId;
InventoryMap.Add(NewItem.InstanceId, NewItem);
```

### ToString

```cpp
FString ToString(EGuidFormats Format = EGuidFormats::Digits) const
```

Formats the GUID as a hex string—pass EGuidFormats::DigitsWithHyphensLower for standard RFC 4122 UUIDs used by web APIs.

- `Format`: Output format (Digits, DigitsWithHyphens, DigitsWithHyphensLower, etc.).

**Blueprint node:** Conv Guid to String

**Gotcha:** Default Digits omits hyphens (3F2504E0...); REST APIs and SQL databases usually expect EGuidFormats::DigitsWithHyphensLower.

```cpp
const FString MatchUuid = MatchGuid.ToString(EGuidFormats::DigitsWithHyphensLower);
```

### Parse

```cpp
static bool Parse(const FString& GuidString, FGuid& OutGuid)
```

Parses any standard GUID string format (with or without hyphens/braces) into an FGuid.

- `GuidString`: Input hex UUID string.
- `OutGuid`: Populated FGuid on success.

**Blueprint node:** Parse String to Guid

**Gotcha:** Always check the returned bool before using OutGuid as a TMap key.

```cpp
FGuid ParsedId;
if (FGuid::Parse(JsonMatchId, ParsedId))
{
    LookupMatch(ParsedId);
}
```

### IsValid

```cpp
bool IsValid() const
```

Returns true if at least one of A, B, C, D is non-zero.

**Blueprint node:** Is Valid Guid

**Gotcha:** A default-constructed FGuid() is all zeros (IsValid() == false), making it a clean sentinel for 'unassigned'.

```cpp
if (!PersistentSaveId.IsValid())
{
    PersistentSaveId = FGuid::NewGuid();
}
```
