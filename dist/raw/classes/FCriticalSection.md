# FCriticalSection — Unreal Engine 5.9 Class Reference

> Mutual-exclusion lock that lets only one thread access shared data at a time.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "HAL/CriticalSection.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FCriticalSection/

## Overview

When two threads read and write the same TArray or variable, data can be corrupted. FCriticalSection is Unreal's mutex: Lock() waits until no other thread holds it, and Unlock() releases it. Most code uses FScopeLock, which locks in its constructor and unlocks automatically when it goes out of scope.

**When to use:** Protect shared data that is accessed from both the game thread and worker threads, such as a job queue filled by gameplay and drained by a worker.

## Core Functions

### Lock

```cpp
void Lock()
```

Acquires the critical section, blocking until it is available.

**Blueprint node:** C++ only

**Gotcha:** Every Lock() needs a matching Unlock(). Prefer FScopeLock to avoid forgetting.

```cpp
#include "HAL/CriticalSection.h"

QueueLock.Lock();
PendingJobs.Add(NewJob);
QueueLock.Unlock();
```

### Unlock

```cpp
void Unlock()
```

Releases the critical section so another thread can acquire it.

**Blueprint node:** C++ only

**Gotcha:** Unlocking from a thread that does not own the lock is undefined behavior.

```cpp
SharedStateLock.Unlock();
```

### TryLock

```cpp
bool TryLock()
```

Tries to acquire the lock without blocking and returns false if another thread holds it.

**Blueprint node:** C++ only

**Gotcha:** If TryLock() succeeds, you must still call Unlock().

```cpp
if (QueueLock.TryLock())
{
    DrainSomeJobs();
    QueueLock.Unlock();
}
```
