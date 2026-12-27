# UBlueprintAsyncActionBase — Unreal Engine 5.9 Class Reference

> Base class for creating custom latent Blueprint nodes in C++ with multiple asynchronous output execution pins.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Kismet/BlueprintAsyncActionBase.h"`
- **Category:** Replays, Game Features & Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintAsyncActionBase/

## Overview

UBlueprintAsyncActionBase lets C++ programmers expose asynchronous operations—like HTTP requests, matchmaking queries, async asset loads, or countdown timers—as clean single-node Blueprint actions with OnSuccess and OnFailed execution pins.

**When to use:** Subclass UBlueprintAsyncActionBase whenever you want to give Blueprint designers a clean async node with completion delegates.

## Key Lifecycle Events

- `Activate()`: Automatically invoked by the Blueprint VM right after the static factory function returns the node instance.
- `SetReadyToDestroy()`: Releases the action from the active game instance root set so Garbage Collection can reclaim it.

## Core Functions

### Activate

```cpp
virtual void Activate()
```

Starts the asynchronous operation after Blueprint binds its output delegate pins.

**Blueprint node:** Automatically called by Blueprint async node

**Gotcha:** Always start your async work inside Activate()—never inside the static factory function—or Blueprint output pins will not be bound yet if the work finishes synchronously.

```cpp
void UAsyncCountdownAction::Activate()
{
    if (UWorld* World = WorldContext.Get())
    {
        World->GetTimerManager().SetTimer(TimerHandle, this, &UAsyncCountdownAction::HandleFinished, Duration, false);
    }
    else
    {
        OnFailed.Broadcast();
        SetReadyToDestroy();
    }
}
```

### RegisterWithGameInstance

```cpp
virtual void RegisterWithGameInstance(const UObject* WorldContextObject)
```

Keeps the async action alive in memory while the async task is in flight so Garbage Collection does not destroy it prematurely.

- `WorldContextObject`: Any object belonging to the active world or GameInstance.

**Blueprint node:** C++ only

**Gotcha:** Call RegisterWithGameInstance() in your static factory function and always pair it with SetReadyToDestroy() on every completion or error path.

```cpp
UAsyncCountdownAction* UAsyncCountdownAction::StartCountdown(UObject* WorldContextObject, float Seconds)
{
    UAsyncCountdownAction* Action = NewObject<UAsyncCountdownAction>();
    Action->Duration = Seconds;
    Action->WorldContext = GEngine->GetWorldFromContextObject(WorldContextObject, EGetWorldErrorMode::ReturnNull);
    Action->RegisterWithGameInstance(WorldContextObject);
    return Action;
}
```

### SetReadyToDestroy

```cpp
virtual void SetReadyToDestroy()
```

Unregisters the action from the GameInstance so it becomes eligible for Garbage Collection.

**Blueprint node:** C++ only

**Gotcha:** Forgetting to call SetReadyToDestroy() on failure branches causes a permanent memory leak for the lifetime of the GameInstance.

```cpp
void UAsyncCountdownAction::HandleFinished()
{
    OnCompleted.Broadcast();
    SetReadyToDestroy();
}
```

### RegisterWithGameInstance (GameInstance overload)

```cpp
virtual void RegisterWithGameInstance(UGameInstance* GameInstance)
```

Directly registers the action with a known UGameInstance pointer.

- `GameInstance`: Owning GameInstance that keeps the action referenced until completion.

**Blueprint node:** C++ only

**Gotcha:** Prefer the WorldContextObject overload when exposing static Blueprint factories via meta=(WorldContext="WorldContextObject").

```cpp
if (UGameInstance* GI = GetGameInstance())
{
    Action->RegisterWithGameInstance(GI);
}
```
