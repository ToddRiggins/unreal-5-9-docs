---
title: "Strings, Containers & Memory"
description: "Choose between FString, FName, and FText; use TArray, TMap, TSet, TQueue and Algo; and apply UE 5.9 ownership rules for UObject and non-UObject memory."
section: cpp
order: 4
level: Intermediate
tags: [cpp, fstring, containers, memory, garbage-collection]
updated: "2026-12-17"
official:
  - title: "Programming with C++ in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-with-cplusplus-in-unreal-engine?application_version=5.9"
  - title: "Unreal Engine Actor Lifecycle"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-actor-lifecycle?application_version=5.9"
---

Unreal's core library replaces many standard-library types with engine-aware equivalents: `FString`, `FName`, and `FText` for strings; `TArray`, `TMap`, `TSet`, and `TQueue` for containers; and smart pointer types designed around Unreal's garbage collector. They exist for good reasons — localization, cheap name comparison, allocation tracking, and safe object references.

Choosing the wrong type is both a correctness and a performance problem. An `FString` map key in a hot loop hashes and allocates far more than an `FName`; an `FText` used as a socket name breaks localization; a raw `UObject*` member without `UPROPERTY` becomes a dangling pointer after the next garbage collection. The tables and examples below cover the practical decision points.

## Choosing a string type

| Type | Purpose | Comparison | Memory | Blueprint |
|---|---|---|---|---|
| `FString` | Mutable, dynamic text: parsing, file paths, log messages, assembling debug text | Case-sensitive by default; content comparison | Heap-allocated character buffer; cheap to move, costly to copy repeatedly | Exposed as **String** |
| `FName` | Immutable interned identifier: asset names, bone/socket names, object names, map keys | Case-insensitive, constant-time via interned index | Stored once in the global name table; a handle is small and cheap to copy | Exposed as **Name** |
| `FText` | Immutable, localized player-facing text: labels, prompts, formatted numbers | Content comparison; culture-aware | Shared immutable payload; designed for localization | Exposed as **Text** |

### FString

Use `FString` when the text is built at runtime or is not a persistent identifier. `FString::Printf` formats, `+=` appends, and `Len()` / `IsEmpty()` inspect it. To pass an `FString` to a function that takes `const TCHAR*`, dereference it with `*`. That pointer is valid only until the string is modified or destroyed.

```cpp
FString AttackerName = TEXT("PlayerOne");
FString Summary = FString::Printf(TEXT("%s dealt %.1f damage"), *AttackerName, 24.5f);
UE_LOG(LogTemp, Log, TEXT("%s"), *Summary);
```

### FName

`FName` is an identifier, not display text. Constructing an `FName` from a string performs a name-table lookup, so create names once (as string literals, `FName` constants, or `TEXT()` literals) and compare them with `==`. `NAME_None` is the empty name; `IsNone()` tests for it, and `ToString()` converts back to an `FString` for logging or display.

```cpp
const FName WeaponSocket = TEXT("Weapon_R");
if (EquippedSocket == WeaponSocket)
{
    // Constant-time comparison.
    FString SocketLabel = WeaponSocket.ToString();
}
```

Use `FName` for item IDs, socket and bone names, material parameter names, and keys in `TMap`. Avoid building `FName`s from dynamic strings every frame; the name table lookup is not free.

### FText

`FText` is for anything a player reads. Use `LOCTEXT` or `NSLOCTEXT` for localizable literals and `FText::Format` with `FText::AsNumber` (or `AsPercent`, `AsCurrency`) for locale-aware formatting. `FText::FromString` wraps dynamic non-localized text, and `FText::FromName` converts an identifier for display, but neither creates a localizable entry.

```cpp
#define LOCTEXT_NAMESPACE "Combat"
const FText HealthLabel = FText::Format(
    LOCTEXT("HealthFormat", "Health: {0}"),
    FText::AsNumber(FMath::RoundToInt(CurrentHealth)));
#undef LOCTEXT_NAMESPACE
```

Do not display a raw `FString` in shipping UI if it should be localized; convert only at the boundary by constructing `FText` through the localization-aware API.

### TCHAR, TEXT(), and conversions

`TCHAR` is Unreal's character type: 16-bit on Windows (`wchar_t`). Always wrap string literals that reach Unreal API in `TEXT("...")` so they become `TCHAR` literals:

```cpp
const char* NotThis = "Hello";        // Wrong: narrow literal
const TCHAR* UseThis = TEXT("Hello"); // Correct
```

| From | To | Code |
|---|---|---|
| `FString` | `const TCHAR*` | `*MyString` (valid only while the string is unchanged) |
| `FString` | `FName` | `FName(*MyString)` |
| `FName` | `FString` | `MyName.ToString()` |
| `FString` | `FText` | `FText::FromString(MyString)` (not localized) |
| `FText` | `FString` | `MyText.ToString()` (for logging or non-UI use) |
| `FName` | `FText` | `FText::FromName(MyName)` |
| number | `FString` | `FString::Printf(TEXT("%d"), Count)` or `TEXT("%.2f")` |

Never store the pointer returned by `*MyString` in a member; mutating or reassigning the `FString` reallocates the buffer.

## Containers

| Container | Ordering and lookup | Good for | Watch out for |
|---|---|---|---|
| `TArray<T>` | Contiguous; O(1) index, O(n) search; O(n) middle insert/remove | Almost every list: inventories, actors, components, scores | Reallocation invalidates pointers/iterators; reserve when the size is known |
| `TMap<K, V>` | Hash table; average O(1) lookup by key; unordered | Keyed data: item counts by `FName`, stats by enum, object lookup | `operator[]` inserts a default value if the key is missing; use `Find` when absence matters |
| `TSet<T>` | Hash set; average O(1) membership; unordered | Unique items, flags, collected IDs, deduplication | No indexed access; iterate with range-for |
| `TQueue<T>` | Lock-free FIFO; SPSC or MPSC | Handing work between threads, command queues | Not a general list; no random access |
| `Algo::*` | Algorithms over ranges | Sorting, searching, all/any checks without hand-written loops | Include the specific `Algo/...` header you use |

### TArray

```cpp
UPROPERTY(VisibleAnywhere, Category = "Combat")
TArray<TObjectPtr<AActor>> NearbyEnemies;

void AWeapon::RefreshNearby(const TArray<AActor*>& Candidates)
{
    NearbyEnemies.Reset();               // keeps allocated capacity
    NearbyEnemies.Reserve(Candidates.Num());

    for (AActor* Candidate : Candidates)
    {
        if (IsValid(Candidate) && FVector::DistSquared(Candidate->GetActorLocation(), GetActorLocation()) < 90000.0f)
        {
            NearbyEnemies.Add(Candidate);
        }
    }
}
```

- `Reserve(N)` grows the array once; `Add` / `Emplace` then avoids reallocations. `Emplace(Args...)` constructs the element in place instead of building a temporary.
- `RemoveAtSwap(Index)` swaps the last element into the hole and is O(1); use it when element order does not matter. `RemoveAt(Index)` preserves order but shifts elements.
- Do not hold pointers to elements across `Add`, `Remove`, or `Reserve`; those operations can reallocate the buffer.

### TMap

```cpp
TMap<FName, int32> AmmoByType;

AmmoByType.Reserve(8);
AmmoByType.Add(FName("Rifle"), 30);

int32& RifleAmmo = AmmoByType.FindOrAdd(FName("Rifle")); // returns reference; inserts 0 if missing
RifleAmmo += 10;

if (const int32* ShotgunAmmo = AmmoByType.Find(FName("Shotgun")))
{
    UE_LOG(LogTemp, Log, TEXT("Shotgun ammo: %d"), *ShotgunAmmo);
}

for (const TPair<FName, int32>& Pair : AmmoByType)
{
    UE_LOG(LogTemp, Verbose, TEXT("%s: %d"), *Pair.Key.ToString(), Pair.Value);
}
```

`Find` returns a pointer to the value or `nullptr`; `FindOrAdd` returns a reference and default-constructs the value when the key is absent, avoiding a `Contains` + `Add` double lookup. Iteration order is unspecified.

### TSet, TQueue, and Algo

```cpp
TSet<FName> CollectedItems;
CollectedItems.Add(FName("Key"));
if (CollectedItems.Contains(FName("Key")))
{
    CollectedItems.Remove(FName("Key"));
}

TQueue<FCommand, EQueueMode::Mpsc> CommandQueue;
CommandQueue.Enqueue(FCommand{ /* ... */ });

FCommand Next;
if (CommandQueue.Dequeue(Next))
{
    // Consumed on the game thread.
}

TArray<int32> Scores{ 12, 40, 7, 25 };
Algo::Sort(Scores); // ascending
Algo::Sort(Scores, [](int32 A, int32 B) { return A > B; }); // descending
const bool bAllScored = Algo::AllOf(Scores, [](int32 Value) { return Value > 0; });
```

`TQueue` is the standard option for passing work between threads. Its `EQueueMode::Spsc` / `Mpsc` template argument documents whether one consumer and one or many producers will use it; do not treat it as a multi-consumer queue.

## Memory ownership and pointers

| Situation | Use | Keeps `UObject` alive? |
|---|---|---|
| `UObject` member reference in an actor/component/subsystem | `UPROPERTY() TObjectPtr<T>` | Yes, while the owner is reachable |
| Local variable or function parameter during one call | Raw `T*` | No (the caller or a root must already own it) |
| Back-reference or cache that may outlive the target | `TWeakObjectPtr<T>` | No; check `IsValid()` |
| `UObject` stored in a plain C++ class or non-reflected container | `TStrongObjectPtr<T>` | Yes, until reset |
| Class choice exposed to Blueprint | `UPROPERTY(...) TSubclassOf<T>` | Yes, the class object is rooted by the property |
| Large or optional asset that should not load with its owner | `TSoftObjectPtr<T>` or `FSoftObjectPath` | No; load explicitly |
| Non-`UObject` heap object with one owner | `TUniquePtr<T>` | Not applicable |
| Non-`UObject` heap object with shared ownership | `TSharedPtr<T>` / `TSharedRef<T>` | Not applicable |

Rules of thumb:

- **`UObject` members are `TObjectPtr<T>` inside `UPROPERTY()`.** `TObjectPtr` is the reflected pointer wrapper for UE5; a raw pointer without `UPROPERTY` is invisible to GC and to the editor.
- **`TStrongObjectPtr` is for `UObject`s outside reflection**, such as a plain `FMySystem` holding a `UObject`. Include `"UObject/StrongObjectPtr.h"`; reset it when done.
- **Do not wrap `UObject`s in `TSharedPtr` or `TUniquePtr`.** Use the GC-aware pointer types above; shared/unique pointers are for plain C++ types.
- **`TWeakObjectPtr` is the safe cache.** Destroyed actors can leave raw pointers non-null until garbage collection, but `IsValid(Obj)` and `TWeakObjectPtr::IsValid()` reject pending-kill objects.

```cpp
UPROPERTY(VisibleAnywhere, Category = "Targeting")
TObjectPtr<AActor> LockedTarget;

TWeakObjectPtr<AActor> LastInstigator;

void AWeapon::Fire()
{
    if (IsValid(LockedTarget))
    {
        // LockedTarget is non-null and not pending kill.
    }

    if (LastInstigator.IsValid())
    {
        AActor* Instigator = LastInstigator.Get();
        // Use Instigator within this call; do not store the raw pointer across frames.
    }
}
```

## FMemory and allocation habits

Most gameplay code should use containers, `TObjectPtr`, and stack values rather than raw allocation. When you do need a raw buffer, `FMemory` provides `Malloc`, `Free`, `Memcpy`, and `Memzero`; every `Malloc` must have a matching `Free` on every exit path.

```cpp
const SIZE_T ByteCount = 1024;
void* Buffer = FMemory::Malloc(ByteCount, 16);
FMemory::Memzero(Buffer, ByteCount);
// ... use Buffer ...
FMemory::Free(Buffer);
```

Containers use allocators internally. `TArray<int32>` uses the default heap allocator; `TArray<int32, TInlineAllocator<8>>` stores up to eight elements inline before falling back to heap memory, which is useful for small temporary lists that would otherwise allocate every call.

Allocation checklist:

- **Reserve before filling.** `TArray::Reserve` and `TMap::Reserve` remove repeated growth allocations during setup or per-frame refills.
- **Reuse member containers.** `Reset()` on a `TArray` keeps capacity; refill the same buffer instead of constructing a new array each tick.
- **Avoid `FString` and `FName` construction in hot loops.** Cache formatted strings, use `FName` identifiers instead of strings for map keys, and prefer `const FString&` parameters.
- **Pass containers by `const TArray<T>&`** and return or fill an output parameter instead of copying; use `MoveTemp` when transferring ownership of a local container.
- **Use `const T&` in range-for** (`for (const FItemStack& Item : Items)`) to avoid copying each element.
- **Measure allocation churn.** Capture a memory trace in Unreal Insights or use the Memory Profiler before rewriting code; see [Profiling with Unreal Insights](doc/build/profiling-insights).

## Quick reference

- Player-facing text: `FText`; identifiers and keys: `FName`; runtime strings and logs: `FString`.
- `TEXT("...")` for all literals; dereference `FString` with `*` only at the call site.
- Lists: `TArray`; keyed lookup: `TMap`; membership: `TSet`; cross-thread FIFO: `TQueue`.
- `TObjectPtr` + `UPROPERTY` for owned references; `TWeakObjectPtr` for caches; `TStrongObjectPtr` outside reflection.
- `TUniquePtr` / `TSharedPtr` only for non-`UObject` types.
- Reserve, reuse, and measure.

Next, see [C++ Style & Performance](doc/cpp/performance-style) for how these choices affect frame time, and [UObject, AActor, Components & Lifecycle](doc/cpp/architecture-and-lifecycle) for when objects become reachable and when they are collected.

For deeper lifetime and threading safety, see [Garbage Collection, Smart Pointers & Crash Prevention](doc:cpp/garbage-collection-crash-prevention) and [Async Loading, Asset Streaming & Multithreading in C++](doc:cpp/async-loading-multithreading).
