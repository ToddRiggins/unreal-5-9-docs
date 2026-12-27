# UCommonActivatableWidgetStack — Unreal Engine 5.9 Class Reference

> LIFO menu layer stack in CommonUI that automatically activates the top screen, suspends screens underneath, and routes Back/Gamepad focus cleanly.

- **Module:** `CommonUI` (`PublicDependencyModuleNames.Add("CommonUI");`)
- **Include:** `#include "Widgets/CommonActivatableWidgetContainer.h"`
- **Category:** Inventory, Drag-and-Drop & Interactive UI
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCommonActivatableWidgetStack/

## Overview

UCommonActivatableWidgetStack is the backbone of AAA-style layered menus (like Lyra's HUD -> Menu -> Settings -> Confirm Dialog stack). Pushing a new UCommonActivatableWidget automatically deactivates the previous top screen and hands gamepad/keyboard focus to the new screen; calling DeactivateWidget() on the top screen pops it and restores focus to the screen underneath.

**When to use:** Place UCommonActivatableWidgetStack layers inside your root HUD layout for menus, pause screens, inventory tabs, and modal confirmation dialogs.

## Key Properties

- `RootContentWidgetClass` (`TSubclassOf<UCommonActivatableWidget>`): Optional persistent base widget automatically pushed at the bottom of the stack.

## Key Lifecycle Events

- `AddWidget<T>(TSubclassOf<UCommonActivatableWidget>)`: Instantiates (or pools) and pushes a new activatable screen onto the top of the stack.

## Core Functions

### AddWidget

```cpp
template <typename ActivatableWidgetT = UCommonActivatableWidget> ActivatableWidgetT* AddWidget(TSubclassOf<UCommonActivatableWidget> ActivatableWidgetClass)
```

Pushes a new UCommonActivatableWidget onto the top of the stack, activating it and automatically deactivating the previous top widget.

- `ActivatableWidgetClass`: Widget class to instantiate and push onto the stack.

**Blueprint node:** Push Widget (BP_AddWidget)

**Gotcha:** CommonUI pools popped widgets internally—reset transient UI state in NativeOnActivated() rather than relying only on NativeConstruct().

```cpp
if (MenuStack && SettingsWidgetClass)
{
    USettingsScreen* Settings = MenuStack->AddWidget<USettingsScreen>(SettingsWidgetClass);
}
```

### GetActiveWidget

```cpp
UCommonActivatableWidget* GetActiveWidget() const
```

Returns the currently active widget sitting at the top of the stack (or nullptr if the stack is empty).

**Blueprint node:** Get Active Widget

**Gotcha:** Check GetActiveWidget() before pushing a Pause menu so pressing Escape twice does not stack two identical pause screens.

```cpp
if (MenuStack->GetActiveWidget() == nullptr)
{
    MenuStack->AddWidget<UPauseMenuWidget>(PauseMenuClass);
}
else
{
    MenuStack->GetActiveWidget()->DeactivateWidget();
}
```

### ClearWidgets

```cpp
void ClearWidgets()
```

Deactivates and removes every widget currently in the stack—ideal when returning straight to gameplay from deep sub-menus.

**Blueprint node:** Clear Widgets

**Gotcha:** Always clear modal/menu stacks before seamless travel or resuming gameplay so input routing returns cleanly to the game viewport.

```cpp
if (MenuStack)
{
    MenuStack->ClearWidgets();
}
```

### GetNumWidgets

```cpp
int32 GetNumWidgets() const
```

Returns the number of widgets currently stacked inside this container.

**Blueprint node:** Get Num Widgets

**Gotcha:** Useful for showing/hiding a shared background blur overlay whenever GetNumWidgets() > 0.

```cpp
BackgroundBlur->SetVisibility(MenuStack->GetNumWidgets() > 0 ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);
```
