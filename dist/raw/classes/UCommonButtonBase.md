# UCommonButtonBase — Unreal Engine 5.9 Class Reference

> Production-grade CommonUI button supporting shared Style assets, selected/toggled states, hold-to-confirm, gamepad action prompts, and sound overrides.

- **Module:** `CommonUI` (`PublicDependencyModuleNames.Add("CommonUI");`)
- **Include:** `#include "CommonButtonBase.h"`
- **Category:** CommonUI, Slate & Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCommonButtonBase/

## Overview

Unlike raw UButton (which duplicates styling on every instance), UCommonButtonBase pulls colors, fonts, borders, and click/hover sounds from a reusable UCommonButtonStyle Data Asset. It also supports radio-button selection groups, Triggering Input Actions (like pressing X/Square to confirm), and hold-to-activate bars. Add "CommonUI" to Build.cs.

**When to use:** Use UCommonButtonBase for all menu, HUD, and inventory buttons in projects using CommonUI so styles stay consistent and gamepad/keyboard/mouse all work identically.

## Key Properties

- `Style` (`TSubclassOf<UCommonButtonStyle>`): Reusable style asset controlling normal, hovered, pressed, disabled, and selected visuals + audio.
- `bSelectable` (`bool`): Enables toggle/tab selection state on this button.

## Key Lifecycle Events

- `NativeOnClicked() / NativeOnHovered() / NativeOnSelected()`: Clean C++ virtuals and multicast delegates for button interaction.

## Core Functions

### OnClicked

```cpp
FCommonButtonEvent& OnClicked()
```

Returns the C++ multicast event fired when the button is clicked with mouse, gamepad Accept, or its bound input action.

**Blueprint node:** On Button Base Clicked

**Gotcha:** In C++, bind to Button->OnClicked().AddUObject(this, &UMyMenu::HandleStartClicked) rather than UButton's dynamic delegate.

```cpp
void UMyMainMenu::NativeOnInitialized()
{
    Super::NativeOnInitialized();
    PlayButton->OnClicked().AddUObject(this, &UMyMainMenu::HandlePlayClicked);
}
```

### SetStyle

```cpp
void SetStyle(TSubclassOf<UCommonButtonStyle> InStyle)
```

Swaps the button's UCommonButtonStyle asset at runtime (for example, changing a normal button to a highlighted warning style).

- `InStyle`: Subclass of UCommonButtonStyle to apply.

**Blueprint node:** Set Style

**Gotcha:** Updating one UCommonButtonStyle asset automatically updates every button in your game that uses it.

```cpp
DeleteSaveButton->SetStyle(DangerButtonStyleClass);
```

### SetIsSelected

```cpp
void SetIsSelected(bool InSelected, bool bGiveClickFeedback = true)
```

Sets the toggle/tab selected state of the button (when bSelectable is true).

- `InSelected`: True to select, false to deselect.
- `bGiveClickFeedback`: Whether to play click audio/animation feedback.

**Blueprint node:** Set Is Selected

**Gotcha:** Pair multiple selectable buttons with a UCommonButtonGroupBase to get automatic single-selection radio/tab behavior.

```cpp
GraphicsTabButton->SetIsSelected(true, /*bGiveClickFeedback=*/false);
```

### SetIsInteractionEnabled

```cpp
void SetIsInteractionEnabled(bool bInIsInteractionEnabled)
```

Enables or disables clicking/focusing on this button while optionally keeping it visually focusable for tooltips.

- `bInIsInteractionEnabled`: False to disable clicking while applying the Disabled style.

**Blueprint node:** Set Is Interaction Enabled

**Gotcha:** Prefer SetIsInteractionEnabled(false) over SetIsEnabled(false) when you still want gamepad users to hover a locked skill button and read why it is locked.

```cpp
CraftButton->SetIsInteractionEnabled(bHasEnoughMaterials);
```
