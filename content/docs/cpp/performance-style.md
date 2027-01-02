---
title: "C++ Style & Performance"
description: "Apply Epic's C++ naming and formatting conventions, choose the right reference types, avoid Tick and per-frame allocations, and profile UE 5.9 code with Insights and trace scopes."
section: cpp
order: 8
level: Intermediate
tags: [cpp, style, performance, profiling, unreal-insights]
updated: "2027-01-02"
official:
  - title: "Programming with C++ in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-with-cplusplus-in-unreal-engine?application_version=5.9"
  - title: "Coding in Unreal Engine: Blueprint vs. C++"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/coding-in-unreal-engine-blueprint-vs-cplusplus?application_version=5.9"
  - title: "Programming in the Unreal Engine Architecture"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-in-the-unreal-engine-architecture?application_version=5.9"
---

Unreal C++ has a house style that keeps engine and gameplay code readable, and performance rules shaped by garbage collection, reflection, Blueprint interop, and a frame budget measured in milliseconds. The highest-leverage optimizations happen before profiling: don't tick when a timer or delegate will do, cache lookups instead of repeating them each frame, pass containers by reference, reserve known sizes, and keep expensive work out of Blueprint pure getters.

When you do need to optimize, measure with Unreal Insights and trace scopes instead of guessing.

## Naming and formatting essentials

| Kind | Convention | Example |
|---|---|---|
| `UObject` subclass | `U` prefix | `UHealthComponent` |
| `AActor` subclass | `A` prefix | `AProjectile` |
| Plain struct/class | `F` prefix | `FItemStack` |
| Interface | `I` prefix | `IInteractable` |
| Enum | `E` prefix, `enum class` with `uint8` for Blueprint | `EWeaponState` |
| Template | `T` prefix | `TArray`, `TObjectPtr` |
| Boolean | `b` prefix | `bIsReloading`, `bCanEverTick` |

- **`override` and `final`** on virtuals (`virtual void BeginPlay() override;`), so the compiler catches signature drift.
- **`nullptr`, never `NULL`/`0`**, and **`TEXT()`** for every string literal passed to Unreal API.
- **`const` correctness:** mark non-mutating methods `const`; pass non-trivial parameters as `const T&` (`const FString&`, `const TArray<FItemStack>&`).
- **Allman braces** (opening brace on its own line) for functions, classes, and control blocks.
- **Explicit types**, with `auto` only when the type is obvious or unspellable.
- **Forward declarations in headers**, full includes in `.cpp` files, and `#pragma once` at the top.
- **Comment the why:** `/** ... */` on reflected properties and functions shows up in editor tooltips.

## Reference types and ownership

| Type | Use it for | Load / GC behavior |
|---|---|---|
| `UPROPERTY() TObjectPtr<T>` | Owned `UObject` members | Keeps the object alive and visible to GC; hard references load with the holder |
| `UPROPERTY() TSubclassOf<T>` | Class pickers (`AActor` subclasses) | Holds a type-constrained `UClass*`; the class loads with the holder |
| `TWeakObjectPtr<T>` | Back-references and caches | Does not keep the object alive; check `IsValid()` |
| `TStrongObjectPtr<T>` | Rooting a `UObject` stored outside reflection | Keeps the object alive until reset |
| `TSoftObjectPtr<T>` / `FSoftObjectPath` | Optional or large assets | Does not load automatically |
| Raw `T*` | Locals and parameters | Non-owning; never store across frames without another owner |

Use `TObjectPtr<T>` for reflected members rather than raw pointers. `TSubclassOf<AProjectile>` gives designers a class picker while keeping spawn code type-safe; `SpawnActor<T>(Class, ...)` or `Class->GetDefaultObject<T>()` uses it. Prefer `TSoftObjectPtr<T>` for meshes, textures, or audio that are not always needed, with a hard `UPROPERTY` reference only after loading. Expose state as `BlueprintReadOnly` with a `BlueprintCallable` setter when Blueprint should not write it directly.

## Tick discipline

Ticking is off by default; enable it only when an object needs per-frame updates. Replace most gameplay Tick usage:

| Need | Better tool |
|---|---|
| Do something after a delay | `FTimerManager::SetTimer` with an [`FTimerHandle`](../../../api/classes/FTimerHandle/index.html) |
| Repeat a check every second | Looping timer, or `SetActorTickInterval` |
| React to collision or triggers | `OnComponentBeginOverlap` / `OnComponentHit` delegates |
| React to state change | Native or dynamic multicast delegates |
| Poll input | Enhanced Input action bindings |

When Tick is right: set `PrimaryActorTick.bCanEverTick = true` in the constructor; disable ticking when idle with `SetActorTickEnabled(false)`; slow periodic work with `SetActorTickInterval(0.25f)`; cache references in `BeginPlay`; and never call `GetAllActorsOfClass`, `FindComponentByClass`, `GetWorld()->GetFirstPlayerController()`, or string operations every tick. Compare squared distances (`FVector::DistSquared`) when only a radius test is needed, and check `IsValid()` on `TWeakObjectPtr` caches.

```cpp
// Timer-driven regeneration instead of ticking every frame.
void UHealthComponent::BeginPlay()
{
    Super::BeginPlay();
    GetWorld()->GetTimerManager().SetTimer(RegenTimer, this, &UHealthComponent::RegenTick, 1.0f, true);
}

void UHealthComponent::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
    GetWorld()->GetTimerManager().ClearTimer(RegenTimer);
    Super::EndPlay(EndPlayReason);
}
```

## Hot paths: allocations and copies

- **Pass containers as `const TArray<T>&`** and fill output parameters instead of returning large containers by value.
- **Reserve known sizes** with `TArray::Reserve` / `TMap::Reserve`; `Reset()` and refill member containers rather than allocating new ones each frame.
- **Use `Emplace`** instead of `Add` with a temporary, and **`MoveTemp`** when transferring ownership of a local container or string.
- **Use `RemoveAtSwap`** instead of `RemoveAt` when element order does not matter; use `TMap::FindOrAdd` instead of `Contains` + `Add`.
- **Keep `FString` and `FName` construction out of hot loops.** Cache `FName` identifiers, use `FStringView` for read-only views, and format strings only for logs or display. `FName` comparisons are constant-time interned comparisons.
- **Use `TInlineAllocator`** for small temporary arrays, for example `TArray<int32, TInlineAllocator<8>>`.

```cpp
void UInventorySubsystem::BuildValidStacks(TArray<FItemStack>& OutStacks,
    const TArray<FItemStack>& Incoming) const
{
    OutStacks.Reset();                       // reuse capacity
    OutStacks.Reserve(Incoming.Num());
    for (const FItemStack& Stack : Incoming) // no element copies
    {
        if (Stack.Count > 0)
        {
            OutStacks.Emplace(Stack);        // construct in place
        }
    }
}

void UInventorySubsystem::TakeCached(TArray<FItemStack>& OutStacks)
{
    OutStacks = MoveTemp(CachedStacks);      // transfer the buffer; no copy
}
```

`FMemory::Malloc` / `Free` exist for raw buffers, but containers, `TInlineAllocator`, and `TUniquePtr`/`TSharedPtr` are safer. Manual allocations need a matching free on every exit path and show up in memory traces the same way.

## The Blueprint boundary

`BlueprintCallable` and `BlueprintPure` functions are called through generated thunks and Blueprint's virtual machine. Per-call cost is small for one call but compounds in loops and per-frame graphs.

- **`BlueprintPure` means "no side effects", not "cheap".** Pure nodes have no exec pins and may be re-evaluated each time their output is needed. Never put loops, sorts, traces, allocations, logging, or mutation in a `BlueprintPure` function; compute expensive results once in a `BlueprintCallable` function and store them in a Blueprint local variable.
- **Expose coarse operations.** One function filling a result array beats a Blueprint loop calling several getters per element.
- **Keep invariants in C++** with `BlueprintReadOnly` and validated `BlueprintCallable` mutators; limit `BlueprintReadWrite` to state Blueprint genuinely owns.
- **Move tick-heavy work into C++.** Blueprint bytecode is slower per operation, which matters most in tight loops, many-instance ticks, and data processing. Use Blueprint for wiring, authoring, and prototyping; move per-frame core logic to C++ and prefer timers or delegates over Blueprint Tick.

## Async loading and soft references

Hard `UPROPERTY` references load with the owning object and stay loaded. `TSoftObjectPtr<T>` stores a path until you call `LoadSynchronous()` or request it from `UAssetManager::GetStreamableManager().RequestAsyncLoad(...)`. Use async loading for optional cosmetics, large audio/textures, and loading screens instead of blocking the game thread. Keep the returned `FStreamableHandle` if you need to cancel or hold the asset, and assign the loaded asset to a `UPROPERTY`/component so it is not collected afterward. Dynamically constructed paths are invisible to the cooker, so include those assets in cook rules or reference them through a soft reference the cooker can see.

## Profiling workflow

1. Play a representative section in PIE or a development build.
2. Open the console (`~`) and run `stat unit` (plus `stat game` / `stat gpu` as needed) to see whether the frame is game-thread, draw-thread, or GPU bound.
3. Capture a short trace in Unreal Insights and inspect the longest game-thread events.
4. Add named trace scopes around suspect functions:

```cpp
#include "ProfilingDebugging/CpuProfilerTrace.h"

void UPathfinder::RebuildGrid()
{
    TRACE_CPUPROFILER_EVENT_SCOPE(Pathfinder_RebuildGrid);
    // ... work ...
}
```

5. Fix the largest measured cost first — usually tick frequency, a repeated lookup, allocation churn, or a Blueprint graph on Tick — then re-capture and compare frame-time distribution, not just the average.
6. Re-test on target hardware and in a Shipping configuration, since editor builds carry instrumentation and different optimization settings.

`QUICK_SCOPE_CYCLE_COUNTER` from `Stats/Stats.h` is an alternative for stat-based capture. See [Profiling with Unreal Insights](doc/build/profiling-insights) for capture and analysis, and [Console Commands & CVars](doc/reference/console-commands-cvars) for `stat` commands.

## Checklist

- Prefixes, PascalCase, `b` booleans, `override`/`final`, and `const` correctness.
- `nullptr` and `TEXT()` everywhere.
- `UPROPERTY() TObjectPtr<T>` for owned objects, `TWeakObjectPtr` for caches, `TSoftObjectPtr` for optional assets.
- Tick off unless needed; timers and delegates for delays and events.
- Containers passed as `const&`, reserved and reused; no hot-loop `FString`/`FName` construction.
- `BlueprintPure` stays trivial; heavy work is batched.
- Profile before and after every optimization.

Review [Strings, Containers & Memory](doc/cpp/strings-containers-memory) for container and ownership details, [UObject, AActor, Components & Lifecycle](doc/cpp/architecture-and-lifecycle) for ticking costs, and [Unreal Insights](doc/build/profiling-insights) when you are ready to capture a trace.
