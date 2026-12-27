# UWidgetSwitcher — Unreal Engine 5.9 Class Reference

> Tabbed page container that keeps multiple sub-screens mounted and displays only one active child at a time.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/WidgetSwitcher.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetSwitcher/

## Overview

UWidgetSwitcher acts like a card deck or tab view: you add several panel widgets (Inventory, Map, Skills, Settings) as children and switch cleanly between them by index or widget pointer without destroying/recreating widgets or manually toggling visibility flags on every sibling.

**When to use:** Use UWidgetSwitcher for tabbed pause menus, multi-step character creators, settings pages, or state-driven HUD panels (Loading / Lobby / In-Game).

## Key Properties

- `ActiveWidgetIndex` (`int32`): Zero-based index of the currently visible child page.

## Core Functions

### SetActiveWidgetIndex

```cpp
virtual void SetActiveWidgetIndex(int32 Index)
```

Switches immediately to the child widget at the specified zero-based index.

- `Index`: Index in [0, GetNumWidgets() - 1].

**Blueprint node:** Set Active Widget Index

**Gotcha:** Prefer SetActiveWidget(TargetWidgetPtr) over hardcoded magic indices when tabs might be reordered in the UMG Designer!

```cpp
const int32 Count = MenuSwitcher->GetNumWidgets();
const int32 NextIdx = (MenuSwitcher->GetActiveWidgetIndex() + 1) % FMath::Max(1, Count);
MenuSwitcher->SetActiveWidgetIndex(NextIdx);
```

### SetActiveWidget

```cpp
virtual void SetActiveWidget(UWidget* Widget)
```

Activates a specific child widget by pointer—safer and more readable than numeric indices.

- `Widget`: Direct child widget of this UWidgetSwitcher.

**Blueprint node:** Set Active Widget

**Gotcha:** If Widget is not a direct child of the switcher, the call does nothing.

```cpp
SettingsSwitcher->SetActiveWidget(GraphicsSettingsPanel);
```

### GetActiveWidget

```cpp
UWidget* GetActiveWidget() const
```

Returns the currently displayed child widget, or nullptr if the switcher has no children.

**Blueprint node:** Get Active Widget

**Gotcha:** Great for routing context-sensitive footer prompts or checking which menu screen is open.

```cpp
const bool bInInventory = (PauseMenuSwitcher->GetActiveWidget() == InventoryTabWidget);
```

### GetNumWidgets

```cpp
int32 GetNumWidgets() const
```

Returns the total number of pages registered in the switcher.

**Blueprint node:** Get Num Widgets

**Gotcha:** Always guard modulo/clamping math against GetNumWidgets() == 0.

```cpp
const int32 MaxIdx = FMath::Max(0, MenuSwitcher->GetNumWidgets() - 1);
MenuSwitcher->SetActiveWidgetIndex(FMath::Clamp(RequestedIndex, 0, MaxIdx));
```
