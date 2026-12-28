---
title: "Garbage Collection, Smart Pointers & Crash Prevention"
navTitle: "GC, Smart Pointers & Crashes"
description: "Master UE 5.9 memory safety: UObject mark-and-sweep GC, UPROPERTY roots, TObjectPtr, TWeakObjectPtr, TSharedPtr, FGCObject, IsValid(), and the top 10 Unreal C++ crash fixes."
section: cpp
order: 12
level: Intermediate
tags: [garbage-collection, smart-pointers, memory, crashes, uproperty, fgcobject, tobjectptr, cpp]
updated: "2026-12-28"
official:
  - title: "Unreal Object Handling & Garbage Collection"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-object-handling-in-unreal-engine?application_version=5.9"
  - title: "Smart Pointer Library in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/smart-pointer-library-in-unreal-engine?application_version=5.9"
  - title: "Asserts in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/asserts-in-unreal-engine?application_version=5.9"
---

Most "mysterious" Unreal Engine C++ crashes—access violations 60 seconds after pressing Play, crashes inside constructors, or delegates firing on destroyed actors—come down to how Unreal's [UObject](../../../api/classes/UObject/index.html) Garbage Collector (GC) and reflection system manage lifetimes. Once you know which pointer type to use and how GC traces reachability, those crashes disappear.

Every class below links directly to its [Class & Module Reference](../../../api/classes/index.html) page.

## 1. How Unreal's `UObject` Garbage Collector Works

Every ~60 seconds (configurable in **Project Settings → Engine → Garbage Collection**), Unreal runs a **mark-and-sweep** pass:

1. Start from **GC Roots** (the `GEngine`, active [UWorld](../../../api/classes/UWorld/index.html), `UGameInstance`, objects marked `AddToRoot()`, and references reported by [FGCObject](../../../api/classes/FGCObject/index.html)).
2. Walk every **`UPROPERTY()`** pointer, `TArray`, `TMap`, and `TSet` on every reachable [UObject](../../../api/classes/UObject/index.html).
3. Destroy anything that wasn't reached and automatically zero out tracked `UPROPERTY()` references to destroyed actors.

:::danger The 60-Second Dangling Pointer Bug
If you store a `UObject*` or `TObjectPtr<UUserWidget>` on a class **without `UPROPERTY()`**, the GC cannot see your reference. Everything appears to work for 30–60 seconds—until the next GC sweep deletes the object out from under you and your next dereference crashes with an Access Violation!
:::

---

## 2. Which Pointer Should I Use?

Unreal has **two completely separate memory worlds**: `UObject`-derived types (managed by GC) and plain C++ structs/classes (managed by RAII smart pointers). **Never put a `UObject` inside a `TSharedPtr` or `TUniquePtr`.**

| Pointer Type | For `UObject`? | Keeps Alive? | When to Use |
| --- | --- | --- | --- |
| `UPROPERTY() TObjectPtr<T>` | **Yes** | **Yes** (strong GC ref) | Default member variable on any `UObject` / `AActor` / `UActorComponent` (UE 5.9 standard) |
| `TWeakObjectPtr<T>` | **Yes** | No (auto-nulls on GC/Destroy) | Non-owning caches, target references, async lambdas, timer/delegate captures |
| `TStrongObjectPtr<T>` | **Yes** | **Yes** (GC root) | Short-lived ownership from non-`UObject` C++ code (release before shutdown!) |
| [TScriptInterface](../../../api/classes/TScriptInterface/index.html)`<IMyInterface>` | **Yes** | **Yes** (with `UPROPERTY()`) | Storing references to actors/objects implementing a `UInterface` |
| [TSharedPtr](../../../api/classes/TSharedPtr/index.html)`<FMyStruct>` / `TSharedRef<T>` | **No** (plain C++ only) | **Yes** (ref-counted) | Shared non-`UObject` data, Slate widgets (`SWidget`), `FStreamableHandle` |
| `TUniquePtr<FMyStruct>` | **No** (plain C++ only) | **Yes** (single owner) | Exclusive ownership of plain C++ helper objects (replaces raw `new`/`delete`) |
| [FInstancedStruct](../../../api/classes/FInstancedStruct/index.html) | Structs (any `USTRUCT`) | **Yes** (with `UPROPERTY()`) | Polymorphic value-type structs without allocating `UObject` heap overhead |

### Keeping `UObject`s Alive from Plain C++ (`FGCObject`)

If a non-`UObject` C++ class (such as a custom subsystem helper or editor tool) needs to hold `UObject` pointers safely, inherit from [FGCObject](../../../api/classes/FGCObject/index.html):

```cpp
#include "UObject/GCObject.h"

class FVoxelMaterialCache : public FGCObject
{
public:
    TObjectPtr<UMaterialInterface> DefaultMaterial = nullptr;

    virtual void AddReferencedObjects(FReferenceCollector& Collector) override
    {
        Collector.AddReferencedObject(DefaultMaterial);
    }

    virtual FString GetReferencerName() const override
    {
        return TEXT("FVoxelMaterialCache");
    }
};
```

---

## 3. `IsValid(Ptr)` vs `Ptr != nullptr`

Calling `Actor->Destroy()` does **not** immediately free memory—it marks the [AActor](../../../api/classes/AActor/index.html) as PendingKill / Garbage until the next GC pass. During that window:

- `Ptr != nullptr` is still **`true`**!
- **`IsValid(Ptr)`** checks both non-null **and** that the object is not marked for garbage collection or unreachable.

Always use `IsValid(TargetActor)` (or `if (AActor* Target = WeakTarget.Get())`) before touching cached actors or components.

---

## 4. Top 10 Unreal C++ Crash Patterns & Exact Fixes

| # | Crash / Symptom | Root Cause | Exact Fix |
| --- | --- | --- | --- |
| **1** | Crash at Editor startup when opening project | Accessing `GetWorld()`, `GetGameInstance()`, or spawning actors inside a C++ **constructor** (runs on the Class Default Object / CDO before any world exists) | Restrict constructors to defaults and `CreateDefaultSubobject`. Move world logic to `BeginPlay()`. |
| **2** | Random Access Violation ~60s after Play | Raw `UObject*` or `TObjectPtr<T>` member missing `UPROPERTY()` | Add `UPROPERTY()` (or use `TWeakObjectPtr<T>` if non-owning). |
| **3** | Crash calling `CreateDefaultSubobject` at runtime | `CreateDefaultSubobject` is constructor-only | Use `NewObject<UMyComponent>(this)` + `RegisterComponent()` at runtime. |
| **4** | Crash inside a Timer or Delegate callback | Owning actor was destroyed while a [FTimerManager](../../../api/classes/FTimerManager/index.html) lambda or delegate was still bound | Capture `TWeakObjectPtr<UMyClass>` in lambdas, and call `GetWorldTimerManager().ClearAllTimersForObject(this)` in `EndPlay`. |
| **5** | `check()` crash on `CastChecked<T>` | Assuming an actor/component is always one subtype when another Blueprint or null arrives | Use `if (AMyHero* Hero = Cast<AMyHero>(OtherActor))` whenever the type isn't guaranteed. |
| **6** | Null `PlayerController` / `HUD` in Multiplayer | Calling `GetFirstPlayerController()` on a Dedicated Server or accessing HUD from a simulated proxy | Guard UI/camera code with `IsLocallyControlled()` and `!IsRunningDedicatedServer()`. |
| **7** | `BeginPlay` reads null reference to another actor | Actor `BeginPlay` execution order across a level is not guaranteed | Use delegates, subsystems, or lazy-initialize on first use rather than assuming Actor A ran `BeginPlay` before Actor B. |
| **8** | `TArray` index out-of-bounds assert | Indexing `Items[Idx]` without bounds check or removing while iterating forward | Check `Items.IsValidIndex(Idx)`, and iterate backward (`for (int32 i = Items.Num() - 1; i >= 0; --i)`) when calling `RemoveAt`. |
| **9** | Crash after renaming/reordering `UPROPERTY` with Live Coding | Live Coding cannot safely patch header reflection layout changes ([UClass](../../../api/classes/UClass/index.html) memory layout mismatch) | Close the Editor and do a clean C++ build in your IDE whenever you add/remove/reorder `UPROPERTY` or `UFUNCTION` declarations. |
| **10** | Intermittent crash in GC or Slate from background thread | Creating or mutating a `UObject` inside a worker thread | Keep worker threads on plain C++ structs and marshal back with `AsyncTask(ENamedThreads::GameThread, ...)`. |

---

## 5. Defensive Checks: `check` vs `ensure` vs `if`

- **`if (!IsValid(Ptr)) return;`** — Recoverable runtime condition (optional asset, target died mid-frame).
- **`if (!ensureMsgf(IsValid(Ptr), TEXT("Missing WeaponMesh on %s"), *GetName())) return;`** — Logs a callstack + breaks in the debugger **once** in Development builds without crashing the Editor, while still recovering cleanly.
- **`check(Ptr != nullptr);`** — Hard invariant; intentionally halts execution immediately when continuing would corrupt state.

## Where to go next

- [Strings, Containers & Memory](doc:cpp/strings-containers-memory) — `TArray`, `TMap`, `TSet`, and allocation habits.
- [Async Loading, Asset Streaming & Multithreading in C++](doc:cpp/async-loading-multithreading) — safe weak-pointer captures across threads.
- [Build, UBT, Live Coding & Debugging](doc:cpp/build-debugging) — symbol debugging and diagnosing crash logs.
