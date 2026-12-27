# TMap — Unreal Engine 5.9 Class Reference

> Unreal's primary O(1) hash-table dictionary mapping unique keys to values, with full UPROPERTY() reflection and GC support.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Containers/Map.h"`
- **Category:** Core C++ Objects, Math & Utility Structs
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/TMap/

## Overview

TMap<KeyType, ValueType> is Unreal's fast, cache-friendly hashed key-value container—comparable to std::unordered_map in C++ or Dictionary<K,V> in C#. When marked with UPROPERTY(), Unreal automatically tracks UObject keys/values for garbage collection and exposes the map directly to Blueprints and the Details panel.

**When to use:** Use TMap whenever you need fast lookup by ID, FName, FGameplayTag, or Actor pointer (inventory counts, cooldown tables, stat lookups, or spawned actor registries).

## Core Functions

### Add

```cpp
ValueType& Add(const KeyType& InKey, const ValueType& InValue)
```

Inserts a key-value pair or overwrites the existing value if the key already exists, returning a reference to the stored value.

- `InKey`: Unique lookup key.
- `InValue`: Value to associate with the key.

**Blueprint node:** Add (Map)

**Gotcha:** Adding elements can rehash and reallocate the map—never hold raw pointers returned by Find() across an Add() call!

```cpp
TMap<FName, int32> AmmoByType;
AmmoByType.Add(FName("9mm"), 120);
AmmoByType.FindOrAdd(FName("Shells")) += 16;
```

### Find

```cpp
ValueType* Find(const KeyType& Key)
```

Looks up a key in O(1) average time and returns a pointer to its value, or nullptr if not present.

- `Key`: Key to search for.

**Blueprint node:** Find (Map)

**Gotcha:** Prefer Find() over Contains() + operator[] so you only hash and look up the key once.

```cpp
if (int32* Ammo = AmmoByType.Find(FName("9mm")))
{
    if (*Ammo > 0) { --(*Ammo); }
}
```

### FindOrAdd

```cpp
ValueType& FindOrAdd(const KeyType& Key)
```

Returns a reference to the existing value for Key, or default-constructs and inserts a new entry if missing.

- `Key`: Key to find or insert.

**Blueprint node:** N/A (C++ convenience)

**Gotcha:** Great for counters and accumulators (DamageByActor.FindOrAdd(Attacker) += Amount), since int32/float default-initialize to 0.

```cpp
ThreatTable.FindOrAdd(InstigatorActor) += DamageDealt;
```

### Remove

```cpp
int32 Remove(const KeyType& Key)
```

Deletes the entry for Key if present and returns the number of elements removed (0 or 1).

- `Key`: Key to remove.

**Blueprint node:** Remove (Map)

**Gotcha:** Never call Map.Remove() inside a range-based for (auto& Pair : Map) loop—use CreateIterator() and It.RemoveCurrent() instead.

```cpp
for (auto It = Cooldowns.CreateIterator(); It; ++It)
{
    It.Value() -= DeltaTime;
    if (It.Value() <= 0.f)
    {
        It.RemoveCurrent();
    }
}
```
