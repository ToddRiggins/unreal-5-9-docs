# UWorldPartitionSubsystem — Unreal Engine 5.9 Class Reference

> Queries and coordinates World Partition open-world cell streaming — check whether an area is loaded before teleporting players or spawning bosses.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "WorldPartition/WorldPartitionSubsystem.h"`
- **Category:** World Partition & PCG
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWorldPartitionSubsystem/

## Overview

UWorldPartitionSubsystem manages runtime streaming queries for World Partition levels. Use it to check if all cells around a fast-travel destination are loaded and visible, register custom streaming source providers, or wait cleanly on a loading screen until the world around the player is ready.

**When to use:** Use UWorldPartitionSubsystem in open-world games for fast travel, teleportation, cutscene preloading, and verifying whether distant coordinates are streamed in.

## Key Properties

- `StreamingSources` (`TArray<FWorldPartitionStreamingSource>`): Active streaming sources (players, cameras, custom components) driving cell loading.

## Key Lifecycle Events

- `OnWorldBeginPlay()`: Automatically initialized for every UWorld using World Partition.

## Core Functions

### IsStreamingCompleted

```cpp
bool IsStreamingCompleted(EWorldPartitionRuntimeCellState QueryState, const TArray<FWorldPartitionStreamingQuerySource>& QuerySources, bool bExactState) const
```

Returns true when all World Partition cells overlapping the specified query locations have reached the target state (Loaded or Activated).

- `QueryState`: Target cell state (e.g., EWorldPartitionRuntimeCellState::Activated).
- `QuerySources`: Array of world locations and radii to test.
- `bExactState`: If true, cells must match QueryState exactly; if false, higher states also count.

**Blueprint node:** Is Streaming Completed

**Gotcha:** Check IsStreamingCompleted() on a timer during fast-travel loading screens before unhiding the player or enabling gravity, so characters never fall through unloaded terrain.

```cpp
if (UWorldPartitionSubsystem* WPSub = GetWorld()->GetSubsystem<UWorldPartitionSubsystem>())
{
    FWorldPartitionStreamingQuerySource Source;
    Source.Location = FastTravelLocation;
    Source.Radius = 2500.f;
    Source.bUseGridLoadingRange = false;

    const bool bReady = WPSub->IsStreamingCompleted(
        EWorldPartitionRuntimeCellState::Activated, { Source }, /*bExactState=*/false);
    if (bReady)
    {
        FinishFastTravel();
    }
}
```

### IsAllStreamingCompleted

```cpp
bool IsAllStreamingCompleted()
```

Returns true when all active streaming sources in the world have finished loading their required World Partition cells.

**Blueprint node:** Is All Streaming Completed

**Gotcha:** Great for dismissing an initial level loading screen once the player's starting cells are completely streamed in.

```cpp
if (UWorldPartitionSubsystem* WPSub = GetWorld()->GetSubsystem<UWorldPartitionSubsystem>())
{
    if (WPSub->IsAllStreamingCompleted())
    {
        HideLoadingScreen();
    }
}
```

### RegisterStreamingSourceProvider

```cpp
void RegisterStreamingSourceProvider(IWorldPartitionStreamingSourceProvider* StreamingSourceProvider)
```

Registers a custom C++ provider that supplies extra streaming source locations to World Partition.

- `StreamingSourceProvider`: Pointer to an object implementing IWorldPartitionStreamingSourceProvider.

**Blueprint node:** C++ Streaming API

**Gotcha:** Always call UnregisterStreamingSourceProvider() in EndPlay or destruction to avoid dangling pointers.

```cpp
if (UWorldPartitionSubsystem* WPSub = GetWorld()->GetSubsystem<UWorldPartitionSubsystem>())
{
    WPSub->RegisterStreamingSourceProvider(this);
}
```

### UnregisterStreamingSourceProvider

```cpp
bool UnregisterStreamingSourceProvider(IWorldPartitionStreamingSourceProvider* StreamingSourceProvider)
```

Removes a previously registered streaming source provider so its cells can stream back out.

- `StreamingSourceProvider`: Provider pointer to unregister.

**Blueprint node:** C++ Streaming API

**Gotcha:** For most gameplay cases, dropping a UWorldPartitionStreamingSourceComponent on an actor is simpler than implementing the provider interface manually.

```cpp
if (UWorldPartitionSubsystem* WPSub = GetWorld()->GetSubsystem<UWorldPartitionSubsystem>())
{
    WPSub->UnregisterStreamingSourceProvider(this);
}
```
