# UMenuAnchor — Unreal Engine 5.9 Class Reference

> Widget that opens a popup menu or dropdown next to its content, such as a context menu or combo list.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/MenuAnchor.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMenuAnchor/

## Overview

UMenuAnchor wraps one child widget (for example a button) and can open a popup placed relative to it. The popup content comes from the OnGetMenuContent event (Bind the "Get Menu Content" delegate), or from a Menu Class set in the Details panel. Placement options put the menu below, above, to the side, or centered.

**When to use:** Use it for dropdown selectors, right-click context menus, inventory item action menus, and tooltips that behave like popups.

## Key Properties

- `MenuClass` (`TSubclassOf<UUserWidget>`): Widget class spawned as the popup content if no delegate is bound.
- `OnGetUserMenuContentEvent` (`FGetWidget`): Delegate that returns the widget to show as the menu.
- `Placement` (`TEnumAsByte<EMenuPlacement>`): Where the popup appears relative to the anchor.
- `bFitInWindow` (`bool`): Repositions the popup so it stays inside the window.

## Core Functions

### Open

```cpp
void Open(bool bFocusMenu)
```

Opens the popup menu.

- `bFocusMenu (bool)`: Give keyboard/gamepad focus to the menu content.

**Blueprint node:** Open

**Gotcha:** If neither Menu Class nor the Get Menu Content event provides a widget, nothing appears.

```cpp
void UInventorySlotWidget::OnRightClicked()
{
    ItemMenuAnchor->Open(true);
}
```

### Close

```cpp
void Close()
```

Closes the popup menu if it is open.

**Blueprint node:** Close

**Gotcha:** Close the menu after an action is chosen so it does not stay on screen.

```cpp
void UItemMenuWidget::OnDropClicked()
{
    OwnerSlot->ItemMenuAnchor->Close();
    OwnerSlot->DropItem();
}
```

### IsOpen

```cpp
bool IsOpen() const
```

Returns true if the popup is currently open.

**Blueprint node:** Is Open

**Gotcha:** Use it to toggle: open when closed, close when open.

```cpp
if (DropdownAnchor->IsOpen())
{
    DropdownAnchor->Close();
}
else
{
    DropdownAnchor->Open(false);
}
```

### ToggleOpen

```cpp
void ToggleOpen(bool bFocusOnOpen)
```

Opens the menu if closed, or closes it if open.

- `bFocusOnOpen (bool)`: Focus the menu when opening.

**Blueprint node:** Toggle Open

**Gotcha:** Bind this to the anchor button's OnClicked event.

```cpp
OptionsAnchor->ToggleOpen(true);
```
