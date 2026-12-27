# UCommonInputSubsystem — Unreal Engine 5.9 Class Reference

> Per-player subsystem that detects Mouse/Keyboard vs. Gamepad vs. Touch input in real time so UI button prompts and cursors swap seamlessly.

- **Module:** `CommonInput` (`PublicDependencyModuleNames.Add("CommonInput");`)
- **Include:** `#include "CommonInputSubsystem.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCommonInputSubsystem/

## Overview

UCommonInputSubsystem (part of the CommonUI plugin) monitors every local player's active input device (ECommonInputType: MouseAndKeyboard, Gamepad, Touch) and specific gamepad hardware (Xbox, DualSense, Switch). Whenever the player touches a controller stick or moves the mouse, it broadcasts OnInputMethodChangedNative so HUD icons, cursor visibility, and navigation prompts switch instantly.

**When to use:** Use UCommonInputSubsystem in any multi-platform or PC+Gamepad game to swap keycap/controller button prompts and manage cursor visibility automatically.

## Key Lifecycle Events

- `OnInputMethodChangedNative`: Multicast delegate broadcast whenever the player switches between Mouse/Keyboard, Gamepad, or Touch.

## Core Functions

### Get

```cpp
static UCommonInputSubsystem* Get(const ULocalPlayer* LocalPlayer)
```

Retrieves the UCommonInputSubsystem instance for a given LocalPlayer.

- `LocalPlayer`: Target ULocalPlayer (from PC->GetLocalPlayer()).

**Blueprint node:** Get Common Input Subsystem

**Gotcha:** Always null-check both LocalPlayer and the returned subsystem, especially during early initialization or on dedicated servers where no LocalPlayer exists.

```cpp
if (UCommonInputSubsystem* InputSub = UCommonInputSubsystem::Get(GetOwningLocalPlayer()))
{
    const bool bUsingGamepad = (InputSub->GetCurrentInputType() == ECommonInputType::Gamepad);
    SetAimAssistEnabled(bUsingGamepad);
}
```

### GetCurrentInputType

```cpp
ECommonInputType GetCurrentInputType() const
```

Returns the player's currently active input type (MouseAndKeyboard, Gamepad, or Touch).

**Blueprint node:** Get Current Input Type

**Gotcha:** Combine this with OnInputMethodChangedNative instead of polling every frame in Tick.

```cpp
if (UCommonInputSubsystem* InputSub = UCommonInputSubsystem::Get(GetOwningLocalPlayer()))
{
    InputSub->OnInputMethodChangedNative.AddUObject(this, &UMyHUDWidget::OnInputMethodChanged);
    OnInputMethodChanged(InputSub->GetCurrentInputType());
}
```

### GetCurrentGamepadName

```cpp
const FName GetCurrentGamepadName() const
```

Returns the detected gamepad platform name (e.g., Generic, XSX, PS5, Switch) for showing exact controller button glyphs.

**Blueprint node:** Get Current Gamepad Name

**Gotcha:** Matches the Platform names configured in your CommonInputBaseControllerData assets.

```cpp
const FName GamepadName = InputSub->GetCurrentGamepadName();
UE_LOG(LogTemp, Log, TEXT("Active gamepad profile: %s"), *GamepadName.ToString());
```

### IsInputMethodActive

```cpp
bool IsInputMethodActive(ECommonInputType InputMethod) const
```

Convenience check returning true if the specified ECommonInputType is currently active.

- `InputMethod`: Input type to test (MouseAndKeyboard, Gamepad, Touch).

**Blueprint node:** Is Input Method Active

**Gotcha:** Clean way to toggle mouse-only hover hints or touch virtual joysticks.

```cpp
const bool bTouch = InputSub->IsInputMethodActive(ECommonInputType::Touch);
TouchControlsOverlay->SetVisibility(bTouch ? ESlateVisibility::SelfHitTestInvisible : ESlateVisibility::Collapsed);
```
