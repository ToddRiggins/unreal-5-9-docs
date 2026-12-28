# FRunnable — Unreal Engine 5.9 Class Reference

> Interface for an object that runs on its own thread, with Init(), Run(), Stop(), and Exit() callbacks.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "HAL/Runnable.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRunnable/

## Overview

FRunnable is the classic Unreal threading interface. You subclass it and implement Run(), which contains the thread's work loop. The thread calls Init() first, then Run(), then Exit() when Run() returns. Stop() is called from another thread to ask the runnable to finish, so your loop should check a flag. Pair it with FRunnableThread::Create() to actually start the thread.

**When to use:** Use FRunnable for long-lived dedicated threads, such as a network listener, a background simulation loop, or a file writer. For short jobs, UE::Tasks::Launch or Async() is simpler.

## Key Lifecycle Events

- `Init()`: Called on the new thread before Run(); return false to abort.
- `Run()`: The thread body; usually loops until asked to stop. Returns an exit code.
- `Stop()`: Called from another thread to request that Run() finish soon.
- `Exit()`: Called on the thread after Run() returns, for cleanup.

## Core Functions

### Run

```cpp
virtual uint32 Run() = 0
```

Override with the work the thread performs. Return an exit code when done.

**Blueprint node:** C++ only

**Gotcha:** A loop without sleep or waiting burns a full CPU core. Use FPlatformProcess::Sleep() or an event.

```cpp
#include "HAL/Runnable.h"

class FJobWorker : public FRunnable
{
public:
    virtual uint32 Run() override
    {
        while (!bStopRequested)
        {
            ProcessNextJob();
            FPlatformProcess::Sleep(0.01f);
        }
        return 0;
    }

    virtual void Stop() override { bStopRequested = true; }

private:
    FThreadSafeBool bStopRequested = false;
};
```

### Stop

```cpp
virtual void Stop()
```

Asks the runnable to stop. Called from a different thread than Run().

**Blueprint node:** C++ only

**Gotcha:** Stop() does not kill the thread; Run() must notice the request and return.

```cpp
virtual void Stop() override
{
    bStopRequested = true;
}
```

### Init

```cpp
virtual bool Init()
```

Called once on the thread before Run(). Return false to stop the thread from running.

**Blueprint node:** C++ only

**Gotcha:** Initialize thread-local resources here rather than in the constructor.

```cpp
virtual bool Init() override
{
    return OpenLogFile();
}
```
