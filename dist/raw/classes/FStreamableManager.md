# FStreamableManager — Unreal Engine 5.9 Class Reference

> Low-level asynchronous asset streamer — loads TSoftObjectPtr / FSoftObjectPath assets on background threads without causing frame hitches.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/StreamableManager.h"`
- **Category:** Assets, Curves & Editor Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FStreamableManager/

## Overview

FStreamableManager powers Unreal's async asset loading (accessible globally via UAssetManager::GetStreamableManager()). Instead of calling LoadSynchronous() on the game thread and freezing the frame, pass one or more FSoftObjectPath entries to RequestAsyncLoad() with a callback delegate and hold the returned TSharedPtr<FStreamableHandle> while you need those assets pinned in memory.

**When to use:** Use FStreamableManager (via UAssetManager::GetStreamableManager()) whenever you stream soft-referenced meshes, textures, sounds, or Blueprint classes at runtime without hitching.

## Key Properties

- `FStreamableHandle` (`TSharedPtr<FStreamableHandle>`): Handle returned by RequestAsyncLoad() that keeps loaded assets referenced until released or canceled.

## Key Lifecycle Events

- `UAssetManager::GetStreamableManager()`: Returns the engine-wide singleton FStreamableManager — you rarely need to instantiate your own.

## Core Functions

### RequestAsyncLoad

```cpp
TSharedPtr<FStreamableHandle> RequestAsyncLoad(const FSoftObjectPath& TargetToStream, FStreamableDelegate DelegateToCall = FStreamableDelegate(), TAsyncLoadPriority Priority = DefaultAsyncLoadPriority, bool bManageActiveHandle = false)
```

Streams one or more soft-referenced assets asynchronously and invokes your callback delegate once every asset is ready in memory.

- `TargetToStream`: FSoftObjectPath (or TArray<FSoftObjectPath>) from MySoftPtr.ToSoftObjectPath().
- `DelegateToCall`: Callback fired on the game thread once loading finishes.
- `Priority`: Async load priority (higher values load sooner).
- `bManageActiveHandle`: If true, manager keeps handle alive until explicitly released; if false, store the returned TSharedPtr yourself.

**Blueprint node:** Async Load Asset

**Gotcha:** If you discard the returned TSharedPtr<FStreamableHandle> (and bManageActiveHandle is false), Unreal may immediately garbage-collect the loaded asset!

```cpp
FStreamableManager& Streamable = UAssetManager::GetStreamableManager();
WeaponLoadHandle = Streamable.RequestAsyncLoad(
    WeaponMeshSoftPtr.ToSoftObjectPath(),
    FStreamableDelegate::CreateWeakLambda(this, [this]()
    {
        if (USkeletalMesh* LoadedMesh = WeaponMeshSoftPtr.Get())
        {
            WeaponMeshComp->SetSkeletalMesh(LoadedMesh);
        }
    })
);
```

### LoadSynchronous

```cpp
UObject* LoadSynchronous(const FSoftObjectPath& Target, bool bManageActiveHandle = false)
```

Blocks the game thread until the target asset finishes loading and returns it immediately.

- `Target`: FSoftObjectPath of the asset to load.
- `bManageActiveHandle`: Whether the manager should retain an internal handle.

**Blueprint node:** Load Asset Blocking

**Gotcha:** Only use LoadSynchronous() during loading screens, editor tools, or tiny fallbacks — calling it during active gameplay causes visible frame stutters.

```cpp
UTexture2D* Icon = UAssetManager::GetStreamableManager().LoadSynchronous<UTexture2D>(FallbackIconSoftPtr);
```

### IsAsyncLoadComplete

```cpp
bool IsAsyncLoadComplete(const FSoftObjectPath& Target) const
```

Returns true if the specified soft object path is already loaded in memory.

- `Target`: FSoftObjectPath to check.

**Blueprint node:** C++ Streaming Check

**Gotcha:** For a single TSoftObjectPtr, calling MySoftPtr.IsValid() (which checks if already loaded) is even faster.

```cpp
const bool bLoaded = UAssetManager::GetStreamableManager().IsAsyncLoadComplete(CutsceneSoftPtr.ToSoftObjectPath());
```

### Unload

```cpp
void Unload(const FSoftObjectPath& Target)
```

Releases any internally managed handles for Target so garbage collection can reclaim its memory.

- `Target`: FSoftObjectPath to unload.

**Blueprint node:** C++ Streaming Cleanup

**Gotcha:** If you stored your own TSharedPtr<FStreamableHandle>, simply call Handle->ReleaseHandle() and Handle.Reset() when done.

```cpp
if (WeaponLoadHandle.IsValid())
{
    WeaponLoadHandle->ReleaseHandle();
    WeaponLoadHandle.Reset();
}
```
