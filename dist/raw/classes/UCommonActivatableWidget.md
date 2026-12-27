# UCommonActivatableWidget — Unreal Engine 5.9 Class Reference

> The cornerstone screen/modal widget in CommonUI — handles gamepad/mouse focus restoration, Back-button dismissal, input mode routing, and widget stack layering automatically.

- **Module:** `CommonUI` (`PublicDependencyModuleNames.Add("CommonUI");`)
- **Include:** `#include "CommonActivatableWidget.h"`
- **Category:** CommonUI, Slate & Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCommonActivatableWidget/

## Overview

UCommonActivatableWidget replaces hand-rolled menu visibility toggles with a clean Activated/Deactivated lifecycle. Push it onto a UCommonActivatableWidgetStack (Pause Menu -> Settings -> Confirm Dialog) and CommonUI automatically focuses the right button for gamepad users, routes input to the top screen, and restores focus when popped. Add "CommonUI" to Build.cs.

**When to use:** Use UCommonActivatableWidget for every full-screen menu, modal dialog, inventory tab, or pause overlay in cross-platform (PC + Console/Gamepad) games.

## Key Properties

- `bIsBackHandler` (`bool`): When true, pressing Escape / Circle / B automatically invokes NativeOnHandleBackAction() to close this screen.
- `bAutoRestoreFocus` (`bool`): Remembers and restores the last focused child widget when returning to this screen.

## Key Lifecycle Events

- `NativeOnActivated() / NativeOnDeactivated()`: C++ hooks fired when the screen becomes the active top layer or is pushed down/closed.
- `NativeGetDesiredFocusTarget()`: Override to return the default button that should receive gamepad focus when this menu opens.

## Core Functions

### ActivateWidget

```cpp
void ActivateWidget()
```

Activates this screen widget, applying its desired input config, focusing its target widget, and firing NativeOnActivated().

**Blueprint node:** Activate Widget

**Gotcha:** When pushing onto a UCommonActivatableWidgetStack via AddWidget(), the stack calls ActivateWidget() automatically.

```cpp
UCommonActivatableWidget* PauseScreen = MenuStack->AddWidget(PauseMenuClass);
```

### DeactivateWidget

```cpp
void DeactivateWidget()
```

Deactivates this screen, returning focus and input routing cleanly to the underlying screen on the stack (or back to gameplay).

**Blueprint node:** Deactivate Widget

**Gotcha:** Never call RemoveFromParent() directly on a stacked CommonActivatableWidget — call DeactivateWidget() so the stack restores focus to the previous screen!

```cpp
DeactivateWidget();
```

### NativeGetDesiredFocusTarget

```cpp
virtual UWidget* NativeGetDesiredFocusTarget() const override
```

Override this to return the default child button (such as ResumeButton) that CommonUI focuses when the screen activates.

**Blueprint node:** BP_GetDesiredFocusTarget

**Gotcha:** Returning nullptr causes gamepad navigation to feel "stuck" when a menu opens — always return your primary button!

```cpp
UWidget* UMyPauseMenuWidget::NativeGetDesiredFocusTarget() const
{
    return ResumeButton ? ResumeButton : Super::NativeGetDesiredFocusTarget();
}
```

### GetDesiredInputConfig

```cpp
virtual TOptional<FUIInputConfig> GetDesiredInputConfig() const override
```

Override to specify whether this screen wants Menu-only input, Game-and-Menu input, or Game-only input (plus mouse capture behavior).

**Blueprint node:** Get Desired Input Config

**Gotcha:** This eliminates manual SetInputMode(FInputModeUIOnly) calls — CommonUI switches input modes automatically as screens push and pop.

```cpp
TOptional<FUIInputConfig> UMyPauseMenuWidget::GetDesiredInputConfig() const
{
    return FUIInputConfig(ECommonInputMode::Menu, EMouseCaptureMode::NoCapture);
}
```
