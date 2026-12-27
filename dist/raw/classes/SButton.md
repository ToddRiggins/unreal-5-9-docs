# SButton — Unreal Engine 5.9 Class Reference

> Interactive Slate button widget handling mouse clicks, gamepad focus activation, hover states, and custom nested child content.

- **Module:** `Slate` (`PublicDependencyModuleNames.Add("Slate");`)
- **Include:** `#include "Widgets/Input/SButton.h"`
- **Category:** Slate Core & UMG Layout Polish
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/SButton/

## Overview

SButton is Slate's primary clickable control (backing UMG's UButton). It supports simple text labels or arbitrary nested child widgets (like icons + badges), fires OnClicked / OnPressed / OnReleased delegates, and integrates cleanly with Slate's keyboard and gamepad focus navigation.

**When to use:** Use SButton in Slate editor tools, debug menus, and custom Slate-backed game widgets.

## Key Lifecycle Events

- `OnClicked`: FOnClicked delegate returning FReply::Handled() when the user activates the button.

## Core Functions

### Construct (OnClicked)

```cpp
SLATE_EVENT(FOnClicked, OnClicked)
```

Binds the callback invoked when the button is clicked or activated via keyboard/gamepad.

- `OnClicked`: Delegate returning FReply::Handled().

**Blueprint node:** On Clicked (via UButton)

**Gotcha:** Always return FReply::Handled() from your OnClicked handler so the click does not bubble through to underlying widgets.

```cpp
SNew(SButton)
    .Text(LOCTEXT("RebuildNav", "Rebuild Navigation"))
    .OnClicked_Lambda([this]()
    {
        TriggerNavRebuild();
        return FReply::Handled();
    })
```

### SetButtonStyle

```cpp
void SetButtonStyle(const FButtonStyle* ButtonStyle)
```

Swaps the normal, hovered, pressed, and disabled brush styling for the button.

- `ButtonStyle`: Pointer to a persistent FButtonStyle (for example from FAppStyle).

**Blueprint node:** Set Style (via UButton)

**Gotcha:** SButton stores a raw pointer to FButtonStyle—never pass the address of a temporary stack struct.

```cpp
ActionButton->SetButtonStyle(&FAppStyle::Get().GetWidgetStyle<FButtonStyle>("PrimaryButton"));
```

### SetClickMethod

```cpp
void SetClickMethod(EButtonClickMethod::Type InClickMethod)
```

Controls whether the click fires on DownAndUp, MouseDown, or MouseUp.

- `InClickMethod`: Click activation mode.

**Blueprint node:** Set Click Method (via UButton)

**Gotcha:** Use EButtonClickMethod::PreciseClick inside scrollable lists so dragging to scroll does not accidentally trigger a button click.

```cpp
ListItemButton->SetClickMethod(EButtonClickMethod::PreciseClick);
```

### IsPressed

```cpp
virtual bool IsPressed() const
```

Returns true while the user is actively holding down the button.

**Blueprint node:** Is Pressed (via UButton)

**Gotcha:** Combine IsPressed() with IsHovered() when building custom visual feedback or sound cues.

```cpp
if (FireTestButton->IsPressed())
{
    DrawPressedFeedback();
}
```
