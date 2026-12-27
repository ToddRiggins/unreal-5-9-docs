# UCheckBox — Unreal Engine 5.9 Class Reference

> Interactive boolean (or tri-state) toggle widget for options menus, VSync/subtitles switches, and filter checkboxes.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/CheckBox.h"`
- **Category:** Inventory, Drag-and-Drop & Interactive UI
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCheckBox/

## Overview

UCheckBox wraps Slate's SCheckBox with full style customization (normal checkbox or toggle-button appearance) and fires OnCheckStateChanged whenever the player clicks or toggles it via gamepad.

**When to use:** Use UCheckBox in settings screens (VSync, Invert Y, Subtitles, Friendly Fire) and inventory/map filter toggles.

## Key Properties

- `CheckedState` (`ECheckBoxState`): Current state: Unchecked, Checked, or Undetermined.
- `OnCheckStateChanged` (`FOnCheckBoxComponentStateChanged`): Dynamic multicast delegate fired with bool bIsChecked when the user toggles the box.

## Key Lifecycle Events

- `NativeConstruct()`: Initialize checked state from UGameUserSettings and bind OnCheckStateChanged.

## Core Functions

### IsChecked

```cpp
bool IsChecked() const
```

Returns true if the checkbox is currently in the Checked state.

**Blueprint node:** Is Checked

**Gotcha:** Read IsChecked() when clicking an 'Apply Settings' button, or bind OnCheckStateChanged for instant-apply toggles.

```cpp
void UGraphicsMenu::NativeConstruct()
{
    Super::NativeConstruct();
    if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())
    {
        VSyncCheckBox->SetIsChecked(Settings->IsVSyncEnabled());
        VSyncCheckBox->OnCheckStateChanged.AddDynamic(this, &UGraphicsMenu::HandleVSyncChanged);
    }
}
```

### SetIsChecked

```cpp
void SetIsChecked(bool InIsChecked)
```

Programmatically checks or unchecks the checkbox without firing OnCheckStateChanged.

- `InIsChecked`: True to check, false to uncheck.

**Blueprint node:** Set Is Checked

**Gotcha:** Because SetIsChecked() does NOT trigger OnCheckStateChanged, it is safe to call during menu initialization without causing recursive apply loops.

```cpp
VSyncCheckBox->SetIsChecked(true);
SubtitlesCheckBox->SetIsChecked(true);
```

### SetCheckedState

```cpp
void SetCheckedState(ECheckBoxState InCheckedState)
```

Sets the explicit tri-state value (Unchecked, Checked, or Undetermined—useful for 'select all' filter headers).

- `InCheckedState`: Target ECheckBoxState enum value.

**Blueprint node:** Set Checked State

**Gotcha:** If you use Undetermined state, make sure the UndeterminedImage brush is assigned in WidgetStyle.

```cpp
AllFiltersCheckBox->SetCheckedState(ECheckBoxState::Undetermined);
```

### GetCheckedState

```cpp
ECheckBoxState GetCheckedState() const
```

Returns the exact ECheckBoxState enum (Unchecked, Checked, or Undetermined).

**Blueprint node:** Get Checked State

**Gotcha:** Prefer IsChecked() for simple booleans; use GetCheckedState() when tri-state selection matters.

```cpp
void UGraphicsMenu::HandleVSyncChanged(bool bIsChecked)
{
    if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())
    {
        Settings->SetVSyncEnabled(bIsChecked);
        Settings->ApplySettings(false);
    }
}
```
