# FTimerHandle — Unreal Engine 5.9 Class Reference

> Identifier for a specific timer, used to pause, resume, inspect, or cancel delayed actions.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/TimerHandle.h"`
- **Category:** Actor Spawning, Attachment, Timers & Levels
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FTimerHandle/

## Overview

FTimerHandle distinguishes one timer from another, even when several timers call the same function. FTimerManager fills in the handle when you start a timer. Store the handle on the actor, then pass it back to the timer manager to control a respawn countdown, a damage-over-time effect, or a periodic enemy wave.

**When to use:** Use a persistent FTimerHandle member whenever you need to control the timer after starting it. If you only need a delayed callback that will never be changed or canceled, you may not need to store one.

## Key Properties

- `Handle` (`uint64`): Private transient value containing the timer index and a serial number. Only the timer manager assigns it.

## Core Functions

### IsValid

```cpp
bool IsValid() const
```

Returns true if the timer manager has ever initialized this handle and the handle has not since been invalidated. It does not by itself guarantee that the timer is still active.

**Blueprint node:** C++ only

**Gotcha:** Pass a persistent handle by reference. Never recreate or manually construct a handle to refer to an existing timer.

```cpp
#include "Engine/World.h"
#include "TimerManager.h"
#include "GameFramework/Actor.h"

void StartRespawnTimer(AActor* Owner, FTimerHandle& RespawnHandle)
{
    if (!Owner || !Owner->GetWorld()) return;
    TWeakObjectPtr<AActor> WeakOwner(Owner);
    Owner->GetWorld()->GetTimerManager().SetTimer(
        RespawnHandle,
        [WeakOwner]()
        {
            if (WeakOwner.IsValid())
            {
                UE_LOG(LogTemp, Log, TEXT("%s can respawn now"), *WeakOwner->GetName());
            }
        },
        5.f,
        false);
}
```

### Invalidate

```cpp
void Invalidate()
```

Resets the stored handle to zero. This only forgets the identifier; it does not stop the timer itself.

**Blueprint node:** C++ only

**Gotcha:** Call FTimerManager::ClearTimer to cancel a running timer. Calling Invalidate directly loses the reference while leaving the timer able to fire.

```cpp
#include "Engine/World.h"
#include "TimerManager.h"

void CancelRespawn(UWorld* World, FTimerHandle& RespawnHandle)
{
    if (World)
    {
        // ClearTimer stops the timer and invalidates the handle.
        World->GetTimerManager().ClearTimer(RespawnHandle);
    }
}
```

### ToString

```cpp
FString ToString() const
```

Returns the internal handle value as a hexadecimal string for logging.

**Blueprint node:** C++ only

```cpp
#include "Engine/World.h"
#include "TimerManager.h"

void LogRespawnTime(UWorld* World, const FTimerHandle& RespawnHandle)
{
    if (!World || !RespawnHandle.IsValid()) return;
    FTimerManager& Timers = World->GetTimerManager();
    if (Timers.TimerExists(RespawnHandle))
    {
        UE_LOG(LogTemp, Log, TEXT("Timer %s: %.1f seconds remaining"),
            *RespawnHandle.ToString(), Timers.GetTimerRemaining(RespawnHandle));
    }
}
```

### operator==

```cpp
bool operator==(const FTimerHandle& Other) const
```

Compares two handles to determine whether they identify the same timer.

**Blueprint node:** C++ only

```cpp
#include "Engine/World.h"
#include "TimerManager.h"

void PauseSelectedTimer(UWorld* World, FTimerHandle Timer, FTimerHandle Selected)
{
    if (World && Timer == Selected && Timer.IsValid())
    {
        World->GetTimerManager().PauseTimer(Timer);
    }
}
```
