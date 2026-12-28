# FScopeLock — Unreal Engine 5.9 Class Reference

> RAII helper that locks an FCriticalSection while in scope and unlocks it automatically on exit.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Misc/ScopeLock.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FScopeLock/

## Overview

FScopeLock is the safe way to use FCriticalSection. Create an FScopeLock on the stack, passing a pointer to the critical section. It locks immediately, and when the scope ends (normal return, break, or early return) its destructor unlocks. This prevents forgotten unlocks.

**When to use:** Use FScopeLock around any code that reads or writes data shared between threads.

## Core Functions

### FScopeLock (constructor)

```cpp
FScopeLock(FCriticalSection* InSyncObject)
```

Locks the given critical section until the FScopeLock is destroyed.

- `InSyncObject (FCriticalSection*)`: The critical section to lock.

**Blueprint node:** C++ only

**Gotcha:** Keep the locked region short. Do not call slow or blocking code while holding a lock.

```cpp
#include "Misc/ScopeLock.h"

bool PopJob(FJob& OutJob)
{
    FScopeLock Lock(&QueueLock);
    if (PendingJobs.Num() == 0) return false;
    OutJob = PendingJobs[0];
    PendingJobs.RemoveAt(0);
    return true;
}
```

### UE::TScopeLock (generic)

```cpp
template<typename MutexType> class TScopeLock
```

FScopeLock is a typedef of TScopeLock for FCriticalSection; TScopeLock also works with FRWLock in newer engine versions.

**Blueprint node:** C++ only

**Gotcha:** Never lock the same non-recursive critical section twice on the same thread; it deadlocks.

```cpp
{
    FScopeLock Lock(&CounterLock);
    ++CompletedChunks;
}
```
