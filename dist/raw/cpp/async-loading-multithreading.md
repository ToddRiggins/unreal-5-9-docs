# Async Loading, Asset Streaming & Multithreading in C++

> Prevent Game Thread hitches in UE 5.9 C++: TSoftObjectPtr, UAssetManager, FStreamableManager, UE::Tasks::Launch, FRunnable, FCriticalSection, and UObject thread-safety rules.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/async-loading-multithreading/
Section: C++ Programming
Updated: 2027-01-02

Two silent killers of frame rate in Unreal Engine C++ projects are **synchronous asset loading** (a hard pointer chain loading 400 MB of textures the moment a character spawns) and **heavy CPU work on the Game Thread** (procedural chunk generation, pathfinding batches, or file parsing stalling a 16.6 ms frame). UE 5.9 gives you clean, modern tools for both: soft references + [FStreamableManager](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FStreamableManager/) for streaming assets, and `UE::Tasks::Launch` for parallel C++ work.

Every class below links directly to its [Class & Module Reference](../../../api/classes/index.html) page.

## 1. Hard Pointers vs Soft References

When you declare `UPROPERTY(EditDefaultsOnly) TObjectPtr<UStaticMesh> WeaponMesh;`, Unreal loads `WeaponMesh` (and every material and texture it references) **synchronously** the instant the owning Blueprint or Data Asset loads. If a weapon database holds 50 weapons with hard pointers, all 50 load into RAM at startup.

Switch to **soft references** whenever an asset is optional, level-specific, or loaded on demand:

| Type | What It Stores | Loads Automatically? | How to Load |
| --- | --- | --- | --- |
| `TObjectPtr<UStaticMesh>` | Direct in-memory pointer | **Yes** (hard reference) | Already loaded |
| [TSoftObjectPtr](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/TSoftObjectPtr/)`<UStaticMesh>` | [FSoftObjectPath](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FSoftObjectPath/) + weak pointer cache | **No** | `RequestAsyncLoad` (or `LoadSynchronous` only during loading screens) |
| `TSoftClassPtr<AActor>` | Path to a Blueprint/C++ class | **No** | `RequestAsyncLoad` → `.Get()` returns `UClass*` |
| [FSoftObjectPath](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FSoftObjectPath/) | Raw asset path string | **No** | Pass array of paths to [FStreamableManager](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FStreamableManager/) |
| [FSoftClassPath](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FSoftClassPath/) | Raw class path string | **No** | `ResolveClass()` checks for an already loaded class; `TryLoadClass<T>()` loads synchronously |

---

## 2. Async Asset Loading with `UAssetManager` & `FStreamableManager`

Never call `.LoadSynchronous()` during active gameplay—it blocks the Game Thread on disk I/O. Instead, grab [UAssetManager](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAssetManager/)`::GetStreamableManager()` and call `RequestAsyncLoad`.

:::warning Hold the `FStreamableHandle`!
If you discard the `TSharedPtr<`[FStreamableHandle](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FStreamableHandle/)`>` returned by `RequestAsyncLoad`, the loaded asset is no longer referenced by the streamer and **can be garbage-collected on the very next GC pass**. Store the handle as a member variable until you no longer need the asset, then call `Handle->ReleaseHandle()` (or reset the `TSharedPtr`).
:::

```cpp
// WeaponLoaderComponent.h
#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "Engine/StreamableManager.h"
#include "WeaponLoaderComponent.generated.h"

class UStaticMesh;

UCLASS(ClassGroup=(Custom), meta=(BlueprintSpawnableComponent))
class MYGAME_API UWeaponLoaderComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    UPROPERTY(EditDefaultsOnly, Category = "Weapon")
    TSoftObjectPtr<UStaticMesh> PendingWeaponMesh;

    void LoadWeaponAsync();
    void UnloadWeapon();

protected:
    virtual void EndPlay(const EEndPlayReason::Type EndPlayReason) override;

private:
    TSharedPtr<FStreamableHandle> ActiveLoadHandle;
    void OnWeaponMeshLoaded();
};
```

```cpp
// WeaponLoaderComponent.cpp
#include "WeaponLoaderComponent.h"
#include "Engine/AssetManager.h"
#include "Engine/StaticMesh.h"

void UWeaponLoaderComponent::LoadWeaponAsync()
{
    if (PendingWeaponMesh.IsNull())
    {
        return;
    }

    // Fast path: already resident in memory
    if (UStaticMesh* AlreadyLoaded = PendingWeaponMesh.Get())
    {
        OnWeaponMeshLoaded();
        return;
    }

    FStreamableManager& Streamable = UAssetManager::GetStreamableManager();
    TWeakObjectPtr<UWeaponLoaderComponent> WeakThis(this);

    ActiveLoadHandle = Streamable.RequestAsyncLoad(
        PendingWeaponMesh.ToSoftObjectPath(),
        FStreamableDelegate::CreateLambda([WeakThis]()
        {
            if (UWeaponLoaderComponent* StrongThis = WeakThis.Get())
            {
                StrongThis->OnWeaponMeshLoaded();
            }
        }),
        FStreamableManager::AsyncLoadHighPriority);
}

void UWeaponLoaderComponent::OnWeaponMeshLoaded()
{
    if (UStaticMesh* Mesh = PendingWeaponMesh.Get())
    {
        // Safe: RequestAsyncLoad callbacks always run on the Game Thread
        UE_LOG(LogTemp, Log, TEXT("Loaded weapon mesh: %s"), *Mesh->GetName());
    }
}

void UWeaponLoaderComponent::UnloadWeapon()
{
    if (ActiveLoadHandle.IsValid())
    {
        ActiveLoadHandle->ReleaseHandle();
        ActiveLoadHandle.Reset();
    }
}

void UWeaponLoaderComponent::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
    UnloadWeapon();
    Super::EndPlay(EndPlayReason);
}
```

For large item/level catalogs, subclass [UPrimaryDataAsset](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPrimaryDataAsset/) and register it in **Project Settings → Game → Asset Manager** so `UAssetManager::LoadPrimaryAsset` can stream bundles (e.g., `UI` icons vs `InGame` meshes) independently.

---

## 3. Modern Multithreading with `UE::Tasks::Launch`

In UE 5.9, **`UE::Tasks`** ([FTask](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FTask/)) is the preferred way to run parallel CPU work—lighter and cleaner than legacy TaskGraph boilerplate.

### Pattern: Compute Off-Thread, Apply on the Game Thread

```cpp
#include "Tasks/Task.h"
#include "Async/Async.h"

struct FVoxelChunkResult
{
    TArray<FVector> Vertices;
    TArray<int32> Triangles;
};

void AChunkActor::GenerateChunkAsync(int32 Seed)
{
    TWeakObjectPtr<AChunkActor> WeakThis(this);

    // 1. Launch pure C++ math on a background worker thread
    UE::Tasks::FTask BuildTask = UE::Tasks::Launch(
        UE_SOURCE_LOCATION,
        [WeakThis, Seed]()
        {
            FVoxelChunkResult Result;
            // Heavy CPU work using plain C++ types ONLY (no UObjects!)
            BuildVoxelGeometry(Seed, Result.Vertices, Result.Triangles);

            // 2. Marshal finished data safely back to the Game Thread
            AsyncTask(ENamedThreads::GameThread,
                [WeakThis, MovedResult = MoveTemp(Result)]() mutable
                {
                    if (AChunkActor* StrongThis = WeakThis.Get())
                    {
                        StrongThis->ApplyMeshOnGameThread(MovedResult);
                    }
                });
        },
        UE::Tasks::ETaskPriority::BackgroundNormal);
}
```

### Chaining Dependent Tasks (Prerequisites)

Pass one or more `UE::Tasks::FTask` handles as prerequisites so a second stage starts automatically when the first completes—with zero manual thread blocking:

```cpp
UE::Tasks::FTask NoiseTask = UE::Tasks::Launch(UE_SOURCE_LOCATION, [&NoiseData]() {
    GenerateHeightfield(NoiseData);
});

UE::Tasks::FTask MeshTask = UE::Tasks::Launch(
    UE_SOURCE_LOCATION,
    [&NoiseData, &MeshData]() { BuildMeshFromHeightfield(NoiseData, MeshData); },
    UE::Tasks::Prerequisites(NoiseTask));
```

---

## 4. When to Use `FRunnable`, `FAsyncTask`, and Locks

| Primitive | Best For | Notes |
| --- | --- | --- |
| `UE::Tasks::Launch` ([FTask](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FTask/)) | Short/medium jobs, chunk meshing, parallel pipelines, task graphs | **Default choice in UE 5.9**; uses Unreal's work-stealing thread pool |
| [FAsyncTask](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAsyncTask/)`<T>` | Self-contained `FNonAbandonableTask` jobs with `StartBackgroundTask()` | Simple wrapper for legacy/long-running pool jobs |
| [FRunnable](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRunnable/) + [FRunnableThread](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRunnableThread/) | Dedicated long-lived background threads (custom socket listener, hardware I/O) | Always implement `Stop()` and join/clean up the thread on shutdown |
| [FCriticalSection](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FCriticalSection/) + [FScopeLock](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FScopeLock/) | Protecting shared non-UObject data accessed by two threads | Keep critical sections tiny; prefer passing ownership via `MoveTemp` or `TQueue` instead of sharing mutable state |

```cpp
FCriticalSection CacheMutex;
TMap<FIntVector, FVoxelChunkResult> CompletedChunks;

void StoreCompletedChunk(FIntVector Coord, FVoxelChunkResult&& Data)
{
    FScopeLock Lock(&CacheMutex);
    CompletedChunks.Add(Coord, MoveTemp(Data));
}
```

---

## 5. The Strict `UObject` Thread-Safety Rules

Unreal's Garbage Collector and gameplay systems assume `UObject` state belongs to the Game Thread. Breaking these rules causes intermittent crashes that are notoriously hard to reproduce:

- **Never** call `NewObject`, `SpawnActor`, `Destroy`, or `AddToRoot` from a worker thread.
- **Never** modify `AActor` transforms, `UActorComponent` state, `UProceduralMeshComponent` sections, or UMG widgets from a worker thread.
- **Never** capture raw `this` or raw `UObject*` pointers inside an async lambda—capture `TWeakObjectPtr<UMyClass>` and validate it on the Game Thread via `WeakThis.Get()` (or `IsValid()`).
- **Copy plain C++ data in, move plain C++ data out:** Extract `FVector`, `FTransform`, `TArray`, or plain structs on the Game Thread before launching the task, and marshal results back with `AsyncTask(ENamedThreads::GameThread, ...)`.

## Where to go next

- [Garbage Collection, Smart Pointers & Crash Prevention](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/garbage-collection-crash-prevention/) — keeping objects alive safely across async boundaries.
- [Procedural Mesh & Geometry Script](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/procedural-mesh-geometry-script/) — applying off-thread mesh buffers to runtime components.
- [Profiling & Unreal Insights](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/profiling-insights/) — measuring Game Thread stalls and worker thread utilization.
