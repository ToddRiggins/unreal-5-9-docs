# FRunnableThread — Unreal Engine 5.9 Class Reference

> Operating-system thread that executes an FRunnable, created with FRunnableThread::Create().

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "HAL/RunnableThread.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRunnableThread/

## Overview

FRunnableThread represents a real thread. FRunnableThread::Create(Runnable, Name) starts a new thread that calls the runnable's Init(), Run(), and Exit(). You keep the returned pointer, and when finished you call Kill() (which calls Stop() and waits) or WaitForCompletion(), then delete the thread object. You also delete the runnable yourself.

**When to use:** Create an FRunnableThread when you need a dedicated thread for an FRunnable.

## Core Functions

### Create

```cpp
static FRunnableThread* Create(FRunnable* InRunnable, const TCHAR* ThreadName, uint32 InStackSize = 0, EThreadPriority InThreadPri = TPri_Normal, uint64 InThreadAffinityMask = FPlatformAffinity::GetNoAffinityMask(), EThreadCreateFlags InCreateFlags = EThreadCreateFlags::None)
```

Creates and starts a thread that runs the given FRunnable.

- `InRunnable (FRunnable*)`: The runnable object to execute.
- `ThreadName (const TCHAR*)`: Name shown in debuggers and profilers.
- `InThreadPri (EThreadPriority)`: Thread priority.

**Blueprint node:** C++ only

**Gotcha:** Returns nullptr if the platform cannot create the thread (some platforms do not support multithreading).

```cpp
#include "HAL/RunnableThread.h"

FJobWorker* Worker = new FJobWorker();
FRunnableThread* Thread = FRunnableThread::Create(Worker, TEXT("JobWorker"), 0, TPri_BelowNormal);
```

### Kill

```cpp
virtual void Kill(bool bShouldWait = true)
```

Calls Stop() on the runnable and optionally waits for the thread to finish.

- `bShouldWait (bool)`: Wait until the thread exits (default true).

**Blueprint node:** C++ only

**Gotcha:** Kill(true) blocks until Run() returns. Make sure Run() can actually exit.

```cpp
if (Thread)
{
    Thread->Kill(true);
    delete Thread;
    Thread = nullptr;
}
delete Worker;
Worker = nullptr;
```

### WaitForCompletion

```cpp
virtual void WaitForCompletion()
```

Blocks until the thread finishes.

**Blueprint node:** C++ only

**Gotcha:** Only waits; it does not request a stop. Call the runnable's Stop() first if needed.

```cpp
Thread->WaitForCompletion();
```
