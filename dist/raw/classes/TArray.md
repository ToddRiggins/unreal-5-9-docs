# TArray — Unreal Engine 5.9 Class Reference

> Unreal's primary dynamic contiguous array (like std::vector or C# List<T>), fully supported by UPROPERTY reflection, GC, and network replication.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Containers/Array.h"`
- **Category:** Core C++ Types & Smart Pointers
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/TArray/

## Overview

TArray<ElementType> is the workhorse container of Unreal C++. Elements live contiguously in memory for fast cache-friendly iteration, and UPROPERTY() TArray<TObjectPtr<UMyObject>> arrays automatically keep UObjects alive during Garbage Collection. Supports Reserve(), Emplace(), FindByPredicate(), Sort(), and O(1) RemoveAtSwap() when order doesn't matter.

**When to use:** Use TArray as your default ordered collection for actors, inventory items, waypoints, mesh vertices, and replicated lists.

## Core Functions

### Reserve

```cpp
void Reserve(SizeType Number)
```

Pre-allocates heap capacity for at least Number elements without constructing them, avoiding repeated reallocations in loops.

- `Number`: Expected number of elements.

**Blueprint node:** C++ only

**Gotcha:** Reserve() does NOT change Num() — you still call Add() or Emplace() to insert elements. Use SetNum() if you want default-constructed elements immediately.

```cpp
TArray<AActor*> NearbyEnemies;
NearbyEnemies.Reserve(32);
for (AActor* Candidate : AllEnemies)
{
    if (FVector::DistSquared(Candidate->GetActorLocation(), Origin) <= RadiusSq)
    {
        NearbyEnemies.Add(Candidate);
    }
}
```

### Emplace

```cpp
SizeType Emplace(ArgsType&&... Args)
```

Constructs a new element directly in-place at the end of the array, avoiding temporary copies.

- `Args`: Constructor arguments forwarded to ElementType.

**Blueprint node:** Add (Array)

**Gotcha:** For trivial types (int32, float, pointers), Add() and Emplace() compile to identical code; Emplace() shines for FString and larger structs.

```cpp
TArray<FInventorySlot> Slots;
Slots.Emplace(ItemId, Quantity, bIsEquipped);
```

### RemoveAtSwap

```cpp
void RemoveAtSwap(SizeType Index, EAllowShrinking AllowShrinking = EAllowShrinking::Default)
```

Removes the element at Index in O(1) time by moving the last element into its slot.

- `Index`: Zero-based index to remove.
- `AllowShrinking`: Whether the array may shrink its backing allocation (pass EAllowShrinking::No in hot loops).

**Blueprint node:** Remove Index

**Gotcha:** Changes element order! Never use RemoveAtSwap() on sorted arrays or UI lists where visual order matters; iterate backwards when removing inside a loop.

```cpp
for (int32 i = ActiveProjectiles.Num() - 1; i >= 0; --i)
{
    if (!IsValid(ActiveProjectiles[i]))
    {
        ActiveProjectiles.RemoveAtSwap(i, EAllowShrinking::No);
    }
}
```

### FindByPredicate

```cpp
ElementType* FindByPredicate(Predicate Pred)
```

Returns a pointer to the first element matching a lambda predicate, or nullptr if none matched.

- `Pred`: Lambda returning bool for a matching element.

**Blueprint node:** C++ only

**Gotcha:** The returned pointer becomes invalid if you later Add/Emplace/Remove elements on the TArray and trigger a reallocation.

```cpp
if (FInventorySlot* Found = Slots.FindByPredicate([TargetId](const FInventorySlot& S)
{
    return S.ItemId == TargetId;
}))
{
    Found->Quantity += 1;
}
```
