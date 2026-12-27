# UWorldPartitionStreamingSourceComponent — Unreal Engine 5.9 Class Reference

> Turns any Actor into a World Partition streaming bubble — preloading terrain and buildings around teleport targets, cinematic cameras, or security monitors.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/WorldPartitionStreamingSourceComponent.h"`
- **Category:** World Partition & PCG
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWorldPartitionStreamingSourceComponent/

## Overview

By default, only PlayerControllers stream in World Partition cells. Attach UWorldPartitionStreamingSourceComponent to a fast-travel beacon, drone camera, or Sequencer camera actor to keep (or preload) the world cells around that actor even when the player is kilometers away.

**When to use:** Use UWorldPartitionStreamingSourceComponent for fast-travel preloading, remote recon drones, security-camera picture-in-picture feeds, and cinematic cutscenes set far from the player.

## Key Properties

- `TargetBehavior` (`EStreamingSourceTargetBehavior`): Include or Exclude specific target grids.
- `TargetGrids` (`TArray<FName>`): Optional list of specific World Partition runtime grids to stream.
- `Priority` (`EStreamingSourcePriority`): Streaming priority relative to the player camera (Lowest to Highest).

## Key Lifecycle Events

- `EnableStreamingSource() / DisableStreamingSource()`: Turns streaming on right before a teleport and off immediately after to conserve memory.

## Core Functions

### EnableStreamingSource

```cpp
void EnableStreamingSource()
```

Activates this component as a live World Partition streaming source so cells around its owning actor begin loading.

**Blueprint node:** Enable Streaming Source

**Gotcha:** Disable streaming sources when no longer needed — every active streaming bubble increases memory and draw-call budgets.

```cpp
CutsceneAnchor->SetActorLocation(RemoteTempleLocation);
CutsceneAnchor->StreamingSourceComp->EnableStreamingSource();
```

### DisableStreamingSource

```cpp
void DisableStreamingSource()
```

Deactivates this streaming source so cells it was holding in memory can unload cleanly.

**Blueprint node:** Disable Streaming Source

**Gotcha:** Always call DisableStreamingSource() once the player has arrived or the remote camera finishes.

```cpp
CutsceneAnchor->StreamingSourceComp->DisableStreamingSource();
```

### IsStreamingCompleted

```cpp
bool IsStreamingCompleted() const
```

Returns true once all World Partition cells requested by this component's shapes and grids are fully loaded and active.

**Blueprint node:** Is Streaming Completed

**Gotcha:** Much simpler than manually building FWorldPartitionStreamingQuerySource structs when you already have this component on your target actor.

```cpp
if (DroneStreamingComp->IsStreamingCompleted())
{
    PC->SetViewTargetWithBlend(DroneActor, 0.25f);
}
```

### IsStreamingSourceEnabled

```cpp
bool IsStreamingSourceEnabled() const
```

Returns whether this component is currently registered as an active World Partition streaming source.

**Blueprint node:** Is Streaming Source Enabled

**Gotcha:** Default value is controlled by bStreamingSourceEnabled on the component.

```cpp
if (!StreamingSourceComp->IsStreamingSourceEnabled())
{
    StreamingSourceComp->EnableStreamingSource();
}
```
