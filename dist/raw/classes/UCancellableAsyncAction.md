# UCancellableAsyncAction — Unreal Engine 5.9 Class Reference

> Cancellable subclass of UBlueprintAsyncActionBase that lets gameplay code cleanly abort in-flight async tasks and check active state.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/CancellableAsyncAction.h"`
- **Category:** Replays, Game Features & Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCancellableAsyncAction/

## Overview

UCancellableAsyncAction extends UBlueprintAsyncActionBase with a standard Cancel() contract and IsActive() query. It is ideal for long-running gameplay actions—such as waiting for a gameplay message, polling a server lobby, or streaming optional assets—that must abort cleanly when a widget closes or a player dies.

**When to use:** Prefer UCancellableAsyncAction over UBlueprintAsyncActionBase whenever an async operation might outlive the actor or UI screen that started it.

## Key Lifecycle Events

- `Activate()`: Starts the async work and registers listeners or timers.
- `Cancel()`: Stops in-flight work, unbinds delegates, and calls SetReadyToDestroy().

## Core Functions

### Cancel

```cpp
virtual void Cancel()
```

Cancels the running async action, cleans up its resources, and marks it ready for Garbage Collection.

**Blueprint node:** Cancel

**Gotcha:** Override Cancel() to clear timers, cancel HTTP requests, or unbind delegates before calling Super::Cancel().

```cpp
void ULobbyWidget::NativeDestruct()
{
    if (ActiveSearchAction && ActiveSearchAction->IsActive())
    {
        ActiveSearchAction->Cancel();
    }
    Super::NativeDestruct();
}
```

### IsActive

```cpp
virtual bool IsActive() const
```

Returns true if the async action is currently running and has not completed or been cancelled.

**Blueprint node:** Is Active

**Gotcha:** Always override IsActive() if your subclass holds custom completion flags so callers get an accurate status.

```cpp
if (ActiveSearchAction && ActiveSearchAction->IsActive())
{
    return;
}
ActiveSearchAction = UAsyncFindLobbies::FindLobbies(this);
```

### ShouldBroadcastDelegates

```cpp
virtual bool ShouldBroadcastDelegates() const
```

Returns true when the action is still active and safe to broadcast Blueprint output delegates.

**Blueprint node:** C++ only

**Gotcha:** Check ShouldBroadcastDelegates() right before firing OnSuccess/OnFailed inside async callbacks so cancelled actions never fire stale events.

```cpp
void UAsyncFindLobbies::HandleHttpResponse(bool bOk)
{
    if (ShouldBroadcastDelegates())
    {
        bOk ? OnSuccess.Broadcast(FoundLobbies) : OnFailed.Broadcast();
    }
    SetReadyToDestroy();
}
```

### SetReadyToDestroy

```cpp
virtual void SetReadyToDestroy() override
```

Marks the cancellable action inactive and unregisters it from the GameInstance for Garbage Collection.

**Blueprint node:** C++ only

**Gotcha:** Super::Cancel() calls SetReadyToDestroy() for you, so do not broadcast completion delegates after calling Cancel().

```cpp
void UAsyncDelayedTrigger::Cancel()
{
    if (UWorld* World = GetWorld())
    {
        World->GetTimerManager().ClearTimer(DelayHandle);
    }
    Super::Cancel();
}
```
