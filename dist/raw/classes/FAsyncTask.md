# FAsyncTask — Unreal Engine 5.9 Class Reference

> Template that runs a custom task object on the global thread pool, with completion checks and optional game-thread completion.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Async/AsyncWork.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAsyncTask/

## Overview

FAsyncTask<TTask> wraps a task class that implements DoWork(), GetStatId(), and optionally CanAbandon() and Abandon(). StartBackgroundTask() queues it on a thread pool, IsDone() checks completion, and EnsureCompletion() waits. FAutoDeleteAsyncTask deletes itself when finished. It is the older queued-work API; new code often prefers UE::Tasks.

**When to use:** Use FAsyncTask when you have an existing task class or need explicit control over a queued background job that you poll for completion.

## Core Functions

### StartBackgroundTask

```cpp
void StartBackgroundTask(FQueuedThreadPool* InQueuedPool = GThreadPool, EQueuedWorkPriority InPriority = EQueuedWorkPriority::Normal, EQueuedWorkFlags InFlags = EQueuedWorkFlags::None, int32 InNumThreadsToIgnore = 0)
```

Queues the task to run on a thread pool.

- `InQueuedPool (FQueuedThreadPool*)`: Thread pool to use (default global pool).
- `InPriority (EQueuedWorkPriority)`: Priority within the pool.

**Blueprint node:** C++ only

**Gotcha:** Do not start the same FAsyncTask again until it is done.

```cpp
#include "Async/AsyncWork.h"

class FCompressSaveTask : public FNonAbandonableTask
{
public:
    TArray<uint8> Input;
    TArray<uint8> Output;
    void DoWork() { CompressBytes(Input, Output); }
    FORCEINLINE TStatId GetStatId() const { RETURN_QUICK_DECLARE_CYCLE_STAT(FCompressSaveTask, STATGROUP_ThreadPoolAsyncTasks); }
};

FAsyncTask<FCompressSaveTask>* Task = new FAsyncTask<FCompressSaveTask>();
Task->GetTask().Input = SaveBytes;
Task->StartBackgroundTask();
```

### IsDone

```cpp
bool IsDone() const
```

Returns true when the task has finished.

**Blueprint node:** C++ only

**Gotcha:** Poll from Tick instead of blocking the game thread.

```cpp
if (Task && Task->IsDone())
{
    WriteSaveFile(Task->GetTask().Output);
    delete Task;
    Task = nullptr;
}
```

### EnsureCompletion

```cpp
void EnsureCompletion(bool bDoWorkOnThisThreadIfNotStarted = true, bool bIsLatencySensitive = false)
```

Waits until the task is complete, optionally executing it on the current thread if it has not started.

- `bDoWorkOnThisThreadIfNotStarted (bool)`: Run the task immediately on this thread if it is still queued.

**Blueprint node:** C++ only

**Gotcha:** Call this before destroying an FAsyncTask that might still be running.

```cpp
if (Task)
{
    Task->EnsureCompletion();
    delete Task;
    Task = nullptr;
}
```
