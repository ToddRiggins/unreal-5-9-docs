# UWidgetBlueprintLibrary — Unreal Engine 5.9 Class Reference

> Static UMG utility library for switching UI/Game input modes, querying active viewport widgets, and restoring keyboard focus.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Blueprint/WidgetBlueprintLibrary.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetBlueprintLibrary/

## Overview

UWidgetBlueprintLibrary exposes static helper functions shared by both Blueprints and C++ for common UMG plumbing—especially switching cleanly between `UI Only`, `Game Only`, and `Game And UI` input modes, locating active `UUserWidget` instances by class, and resetting focus back to the game viewport so keyboard controls never get stuck on a clicked button.

**When to use:** Use UWidgetBlueprintLibrary whenever you open/close menus, switch between mouse-driven UI and gameplay controls, or need to find existing viewport widgets cleanly.

## Core Functions

### SetInputMode_UIOnlyEx

```cpp
static void SetInputMode_UIOnlyEx(APlayerController* PlayerController, UWidget* InWidgetToFocus = nullptr, EMouseLockMode InMouseLockMode = EMouseLockMode::DoNotLock, bool bFlushInput = false)
```

Routes all keyboard and mouse input exclusively to UMG UI widgets (ideal for Title, Pause, and Game Over menus).

- `PlayerController`: Target local player controller.
- `InWidgetToFocus`: Optional widget (such as a Play/Resume button) to receive immediate focus.
- `InMouseLockMode`: Mouse viewport lock behavior.
- `bFlushInput`: If true, clears any held gameplay keys so movement doesn't stick.

**Blueprint node:** Set Input Mode UI Only

**Gotcha:** Remember to also call PlayerController->SetShowMouseCursor(true) so the player can see their cursor, and note that Enhanced Input actions won't fire in pure UIOnly mode (override NativeOnKeyDown on your menu widget if you want Esc to unpause).

```cpp
UWidgetBlueprintLibrary::SetInputMode_UIOnlyEx(this, MenuWidget->GetPrimaryButton(), EMouseLockMode::DoNotLock, true);
SetShowMouseCursor(true);
```

### SetInputMode_GameOnly

```cpp
static void SetInputMode_GameOnly(APlayerController* PlayerController, bool bFlushInput = false)
```

Returns full keyboard and mouse control to gameplay and clears UI widget focus.

- `PlayerController`: Target local player controller.
- `bFlushInput`: If true, flushes buffered keys during the transition.

**Blueprint node:** Set Input Mode Game Only

**Gotcha:** Always pair with SetShowMouseCursor(false) and SetFocusToGameViewport() if a button was just clicked so arrow keys/WASD work immediately without requiring an extra viewport click!

```cpp
UWidgetBlueprintLibrary::SetInputMode_GameOnly(this, true);
UWidgetBlueprintLibrary::SetFocusToGameViewport();
SetShowMouseCursor(false);
```

### SetInputMode_GameAndUIEx

```cpp
static void SetInputMode_GameAndUIEx(APlayerController* PlayerController, UWidget* InWidgetToFocus = nullptr, EMouseLockMode InMouseLockMode = EMouseLockMode::DoNotLock, bool bHideCursorDuringCapture = true, bool bFlushInput = false)
```

Allows both gameplay input (such as Enhanced Input Pause/Move keys) and clickable UMG buttons to work simultaneously.

- `PlayerController`: Target local player controller.
- `InWidgetToFocus`: Optional widget to focus initially.
- `InMouseLockMode`: Mouse viewport lock behavior.
- `bHideCursorDuringCapture`: Whether dragging hides the cursor.
- `bFlushInput`: Whether to clear held keys.

**Blueprint node:** Set Input Mode Game And UI

**Gotcha:** Ideal for pause overlays where you want BOTH clicking Resume with the mouse AND pressing Esc/P via Enhanced Input to unpause!

```cpp
UWidgetBlueprintLibrary::SetInputMode_GameAndUIEx(this, MenuWidget, EMouseLockMode::DoNotLock, false);
SetShowMouseCursor(true);
```

### GetAllWidgetsOfClass

```cpp
static void GetAllWidgetsOfClass(UObject* WorldContextObject, TArray<UUserWidget*>& FoundWidgets, TSubclassOf<UUserWidget> WidgetClass, bool TopLevelOnly = true)
```

Finds all active UUserWidget instances of a given class in the current world.

- `WorldContextObject`: Any UObject in the world (such as this).
- `FoundWidgets`: Output array populated with matching widgets.
- `WidgetClass`: Widget class to search for.
- `TopLevelOnly`: True to search only viewport-root widgets (faster).

**Blueprint node:** Get All Widgets Of Class

**Gotcha:** Don't call this every Tick—cache your widget pointers on your PlayerController or HUD instead, and use GetAllWidgetsOfClass only for debugging or one-off cleanup.

```cpp
TArray<UUserWidget*> Menus;
UWidgetBlueprintLibrary::GetAllWidgetsOfClass(this, Menus, UTetrisMenuWidget::StaticClass(), true);
for (UUserWidget* Menu : Menus)
{
    Menu->RemoveFromParent();
}
```
