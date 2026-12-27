# FTimerManager — Unreal Engine 5.9 Class Reference

> Schedules one-shot or repeating callbacks without wasting CPU polling inside Tick().

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "TimerManager.h"`
- **Category:** Utility Libraries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FTimerManager/

## Overview

FTimerManager (accessed via GetWorldTimerManager() inside any Actor) is how you build cooldowns, damage-over-time ticks, respawn delays, burst fire, and periodic AI checks cleanly without ever enabling Tick(). Each active timer is tracked by an FTimerHandle.

**When to use:** Always prefer FTimerManager over accumulating a float in Tick() for delayed or periodic events — timers cost zero CPU between firings and pause automatically when the game is paused.

## Core Functions

### SetTimer

```cpp
void SetTimer(FTimerHandle& InOutHandle, UserClass* InObj, FTimerDelegate::TMethodPtr<UserClass> InTimerMethod, float InRate, bool InbLoop = false, float InFirstDelay = -1.f)
```

Starts (or resets) a one-shot or looping timer bound to a UObject member function or lambda.

- `InOutHandle`: Member FTimerHandle used later to pause, query, or clear this timer.
- `InObj, InTimerMethod`: Target object (this) and method pointer (&AMyActor::OnTimer).
- `InRate`: Delay or repeat interval in seconds.
- `InbLoop`: True to repeat every InRate seconds; false for a one-shot delay.

**Blueprint node:** Set Timer by Event / Set Timer by Function Name

**Gotcha:** If you pass a lambda instead of a UObject member pointer, capture TWeakObjectPtr<AMyActor> (not raw this) so destroying the actor before the timer fires cannot crash!

```cpp
GetWorldTimerManager().SetTimer(
    PoisonTimerHandle, this, &AHeroCharacter::TickPoisonDamage, /*InRate=*/1.0f, /*InbLoop=*/true
);
```

### ClearTimer

```cpp
void ClearTimer(FTimerHandle& InHandle)
```

Cancels a running timer and invalidates its FTimerHandle.

- `InHandle`: The FTimerHandle to cancel.

**Blueprint node:** Clear and Invalidate Timer by Handle

```cpp
GetWorldTimerManager().ClearTimer(PoisonTimerHandle);
```

### GetTimerRemaining / IsTimerActive

```cpp
float GetTimerRemaining(FTimerHandle InHandle) const
```

Checks whether a timer is currently running (IsTimerActive) and how many seconds remain — ideal for UI cooldown radial bars.

- `InHandle`: The FTimerHandle to inspect.

**Blueprint node:** Get Timer Remaining by Handle / Is Timer Active by Handle

```cpp
const float CooldownLeft = GetWorldTimerManager().GetTimerRemaining(DashCooldownHandle);
if (CooldownLeft > 0.f) UpdateCooldownUI(CooldownLeft);
```

### PauseTimer / UnPauseTimer

```cpp
void PauseTimer(FTimerHandle InHandle)
```

Freezes a timer in place without losing its remaining time, and resumes it later.

- `InHandle`: The FTimerHandle to pause or resume.

**Blueprint node:** Pause Timer by Handle / Un Pause Timer by Handle

```cpp
GetWorldTimerManager().PauseTimer(BombFuseHandle);
```
