# UPlayerInput — Unreal Engine 5.9 Class Reference

> Per-player input state tracker owned by APlayerController that holds raw key states, mouse sensitivity, and axis values beneath Enhanced Input.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/PlayerInput.h"`
- **Category:** Player Settings, Input & Haptics
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPlayerInput/

## Overview

UPlayerInput processes hardware key and axis events every frame before routing them to Enhanced Input (via its UEnhancedPlayerInput subclass) and input components. Even when using Enhanced Input for gameplay actions, UPlayerInput remains handy for querying raw key press state, checking key hold durations, or flushing stuck keys when opening a pause menu.

**When to use:** Access PlayerController->PlayerInput to inspect raw key states, flush pressed keys on UI transitions, or query mouse sensitivity settings.

## Key Properties

- `InvertedAxis` (`TArray<FName>`): List of axis names currently marked inverted.
- `DebugExecBindings` (`TArray<FKeyBind>`): Debug console key bindings active in non-shipping builds.

## Key Lifecycle Events

- `ProcessInputStack(const TArray<UInputComponent*>& InputComponentStack, const float DeltaTime, const bool bGamePaused)`: Evaluates active input components and dispatches triggers each frame.

## Core Functions

### IsPressed

```cpp
bool IsPressed(FKey InKey) const
```

Returns true if the specified hardware key, mouse button, or gamepad button is currently held down.

- `InKey`: Hardware key from EKeys (e.g. EKeys::LeftShift or EKeys::Gamepad_FaceButton_Bottom).

**Blueprint node:** Is Input Key Down (on PlayerController)

**Gotcha:** Prefer Enhanced Input actions for rebindable gameplay controls; use IsPressed() mainly for debug shortcuts or UI modifier checks like Shift-click.

```cpp
if (PC && PC->PlayerInput && PC->PlayerInput->IsPressed(EKeys::LeftShift))
{
    SplitItemStack(ClickedSlot);
}
```

### GetTimeDown

```cpp
float GetTimeDown(FKey InKey) const
```

Returns how many seconds a key has been continuously held down (0.0 if not currently pressed).

- `InKey`: Hardware key to query.

**Blueprint node:** Get Input Key Time Down (on PlayerController)

**Gotcha:** For gameplay charge-ups, use UInputTriggerHold or Enhanced Input's ElapsedSeconds instead so rebinding works automatically.

```cpp
const float HoldSeconds = PC->PlayerInput->GetTimeDown(EKeys::SpaceBar);
SkipProgressBar->SetPercent(FMath::Clamp(HoldSeconds / 1.5f, 0.0f, 1.0f));
```

### FlushPressedKeys

```cpp
virtual void FlushPressedKeys()
```

Clears all currently held key states so movement or fire inputs do not stay stuck when opening a modal menu or alt-tabbing.

**Blueprint node:** Flush Input Keys

**Gotcha:** Call FlushPressedKeys() right after switching to FInputModeUIOnly so the character stops running immediately.

```cpp
if (APlayerController* PC = GetOwningPlayer())
{
    PC->SetInputMode(FInputModeUIOnly());
    if (PC->PlayerInput) { PC->PlayerInput->FlushPressedKeys(); }
}
```

### GetKeyValue

```cpp
float GetKeyValue(FKey InKey) const
```

Returns the raw analog value (typically -1.0 to 1.0 or 0.0 to 1.0) of a gamepad trigger, thumbstick axis, or key.

- `InKey`: Analog key such as EKeys::Gamepad_RightTriggerAxis.

**Blueprint node:** Get Input Analog Key State

**Gotcha:** Raw analog values bypass Enhanced Input deadzones and modifiers.

```cpp
const float RawThrottle = PC->PlayerInput->GetKeyValue(EKeys::Gamepad_RightTriggerAxis);
```
