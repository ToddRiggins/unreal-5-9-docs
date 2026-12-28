# FTask — Unreal Engine 5.9 Class Reference

> Handle to a unit of work launched on Unreal's task system with UE::Tasks::Launch, used to run code in parallel and wait for it.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Tasks/Task.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FTask/

## Overview

The Tasks System is Unreal's modern way to run work on worker threads. UE::Tasks::Launch(DebugName, Lambda) schedules a lambda on the task graph and returns a task handle. UE::Tasks::FTask is the handle for a task that returns nothing (it is an alias of UE::Tasks::TTask<void>). You can keep the handle, check IsCompleted(), wait with Wait(), or make later tasks depend on it as a prerequisite. Tasks are lighter than creating threads yourself, and the scheduler spreads them across worker threads. Note: the engine also has a low-level class named FTask in Async/Fundamental/Task.h; gameplay code should use the UE::Tasks API from Tasks/Task.h.

**When to use:** Use UE::Tasks::Launch for short or medium background jobs such as generating mesh data, processing voxel chunks, or parsing files, then bring results back to the game thread.

## Core Functions

### UE::Tasks::Launch

```cpp
template<typename TaskBodyType> TTask<TInvokeResult_T<TaskBodyType>> UE::Tasks::Launch(const TCHAR* DebugName, TaskBodyType&& TaskBody, ETaskPriority Priority = ETaskPriority::Normal)
```

Launches a task body asynchronously and returns a handle to it.

- `DebugName (const TCHAR*)`: Name shown in profilers and debuggers.
- `TaskBody (TaskBodyType&&)`: Lambda or callable to execute on a worker thread.
- `Priority (ETaskPriority)`: Scheduling priority.

**Blueprint node:** C++ only

**Gotcha:** Do not touch UObjects or spawn actors from a worker thread unless you know it is safe. Send results back with AsyncTask(ENamedThreads::GameThread, ...).

```cpp
#include "Tasks/Task.h"

UE::Tasks::FTask BuildTask = UE::Tasks::Launch(UE_SOURCE_LOCATION, [this]()
{
    // Runs on a worker thread: pure data only.
    TArray<FVector> Verts = BuildChunkVertices(ChunkCoord);
    AsyncTask(ENamedThreads::GameThread, [this, Verts = MoveTemp(Verts)]()
    {
        UploadChunkMesh(Verts);
    });
});
```

### IsCompleted

```cpp
bool IsCompleted() const
```

Returns true if the task has finished executing.

**Blueprint node:** C++ only

**Gotcha:** Polling every frame is fine; blocking the game thread with Wait() can cause hitches.

```cpp
if (BuildTask.IsValid() && BuildTask.IsCompleted())
{
    OnChunkReady();
}
```

### Wait

```cpp
bool Wait(FTimespan Timeout = FTimespan::MaxValue())
```

Blocks the calling thread until the task completes or the timeout expires.

- `Timeout (FTimespan)`: Maximum time to wait.

**Blueprint node:** C++ only

**Gotcha:** Waiting on the game thread stalls the frame. Prefer continuations or checking IsCompleted().

```cpp
if (BuildTask.IsValid())
{
    BuildTask.Wait();
}
```

### Launch with prerequisites

```cpp
template<typename TaskBodyType, typename PrerequisitesCollectionType> auto UE::Tasks::Launch(const TCHAR* DebugName, TaskBodyType&& TaskBody, PrerequisitesCollectionType&& Prerequisites)
```

Launches a task that only starts after all prerequisite tasks have completed.

- `Prerequisites (PrerequisitesCollectionType&&)`: A task or collection of tasks that must finish first.

**Blueprint node:** C++ only

**Gotcha:** Prerequisites express ordering without blocking any thread.

```cpp
UE::Tasks::FTask LoadTask = UE::Tasks::Launch(UE_SOURCE_LOCATION, []() { LoadChunkData(); });
UE::Tasks::FTask MeshTask = UE::Tasks::Launch(UE_SOURCE_LOCATION, []() { BuildChunkMesh(); }, LoadTask);
```
