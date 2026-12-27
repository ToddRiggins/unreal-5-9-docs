# UInputTrigger — Unreal Engine 5.9 Class Reference

> Base class for Enhanced Input activation rules that decide when a raw button or axis transitions an Input Action to Ongoing, Triggered, or Cancelled.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "InputTriggers.h"`
- **Category:** Player Settings, Input & Haptics
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputTrigger/

## Overview

UInputTrigger evaluates the modified FInputActionValue each frame and returns an ETriggerState (None, Ongoing, or Triggered). Built-in triggers handle press, release, hold, tap, pulse, and chorded combos, and subclassing UInputTrigger in C++ lets you build custom rules like double-tap dodge or hold-while-grounded.

**When to use:** Configure built-in UInputTrigger subclasses on Input Actions/Mapping Contexts, or subclass UInputTrigger when you need custom gesture or timing logic.

## Key Properties

- `ActuationThreshold` (`float`): Minimum magnitude required for an analog value to count as actuated (default 0.5).
- `LastValue` (`FInputActionValue`): Action value from the previous evaluation tick.

## Key Lifecycle Events

- `UpdateState(const UEnhancedPlayerInput* PlayerInput, FInputActionValue ModifiedValue, float DeltaTime)`: Evaluated every tick to return None, Ongoing, or Triggered.

## Core Functions

### UpdateState

```cpp
virtual ETriggerState UpdateState_Implementation(const UEnhancedPlayerInput* PlayerInput, FInputActionValue ModifiedValue, float DeltaTime)
```

Core per-frame evaluation method that inspects ModifiedValue and DeltaTime to decide if the action is Ongoing or Triggered.

- `PlayerInput`: Owning Enhanced Player Input instance.
- `ModifiedValue`: Action value after all UInputModifiers have run.
- `DeltaTime`: Frame delta time in seconds.

**Blueprint node:** Override Update State (Blueprintable subclass)

**Gotcha:** Return ETriggerState::Ongoing while charging or waiting for a second tap so Enhanced Input fires Started and Ongoing events for UI progress bars.

```cpp
ETriggerState UDoubleTapTrigger::UpdateState_Implementation(const UEnhancedPlayerInput* PlayerInput, FInputActionValue ModifiedValue, float DeltaTime)
{
    const bool bActuated = IsActuated(ModifiedValue);
    const bool bJustPressed = bActuated && !IsActuated(LastValue);
    if (bJustPressed)
    {
        const float Now = PlayerInput->GetOuterAPlayerController()->GetWorld()->GetRealTimeSeconds();
        if (Now - LastTapTime <= MaxTapInterval) { LastTapTime = 0.0f; return ETriggerState::Triggered; }
        LastTapTime = Now;
    }
    return ETriggerState::None;
}
```

### IsActuated

```cpp
bool IsActuated(const FInputActionValue& ForValue) const
```

Returns true if ForValue's squared magnitude meets or exceeds ActuationThreshold.

- `ForValue`: Input action value to test against ActuationThreshold.

**Blueprint node:** Is Actuated

**Gotcha:** Use IsActuated() instead of checking != 0.0f so analog triggers and thumbsticks respect deadzones cleanly.

```cpp
if (IsActuated(ModifiedValue))
{
    return ETriggerState::Triggered;
}
```

### GetTriggerType

```cpp
virtual ETriggerType GetTriggerType_Implementation() const
```

Returns whether this trigger is Explicit (fires on its own), Implicit (must all pass), or Blocker (prevents firing when triggered).

**Blueprint node:** Override Get Trigger Type

**Gotcha:** Chorded triggers (like LB + X) use Implicit so the action only fires when the chord action is also active.

```cpp
ETriggerType UDoubleTapTrigger::GetTriggerType_Implementation() const
{
    return ETriggerType::Explicit;
}
```

### GetDebugState

```cpp
virtual FString GetDebugState() const
```

Returns custom debug text shown in 'showdebug enhancedinput' while inspecting live trigger states.

**Blueprint node:** N/A (Debug HUD)

**Gotcha:** Keep GetDebugState() lightweight because it runs every frame while the Enhanced Input debugger is open.

```cpp
FString UDoubleTapTrigger::GetDebugState() const
{
    return FString::Printf(TEXT("LastTap=%.2fs Window=%.2fs"), LastTapTime, MaxTapInterval);
}
```
