# UComboBoxString — Unreal Engine 5.9 Class Reference

> Dropdown selector widget for screen resolutions, graphics quality presets, region pickers, and difficulty menus.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/ComboBoxString.h"`
- **Category:** Inventory, Drag-and-Drop & Interactive UI
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UComboBoxString/

## Overview

UComboBoxString displays a clickable dropdown list of string options with built-in keyboard/gamepad navigation and an OnSelectionChanged delegate. It is the quickest way to wire up resolution selectors, anti-aliasing modes, or server-region dropdowns in a UMG settings menu.

**When to use:** Use UComboBoxString for fixed-choice dropdowns like Resolution, Window Mode, Graphics Quality, Language, or Region.

## Key Properties

- `DefaultOptions` (`TArray<FString>`): Static options pre-populated in the UMG Designer.
- `SelectedOption` (`FString`): Initially selected option string.
- `OnSelectionChanged` (`FOnSelectionChangedEvent`): Fires with (FString SelectedItem, ESelectInfo::Type SelectionType) when the choice changes.

## Key Lifecycle Events

- `NativeConstruct()`: Populate dynamic options (such as supported monitor resolutions) and bind OnSelectionChanged.

## Core Functions

### AddOption

```cpp
void AddOption(const FString& Option)
```

Appends a selectable string option to the dropdown list.

- `Option`: Display string to add.

**Blueprint node:** Add Option

**Gotcha:** Call ClearOptions() before repopulating dynamic lists like monitor resolutions so options do not duplicate when reopening the menu.

```cpp
ResolutionCombo->ClearOptions();
TArray<FIntPoint> Resolutions;
UKismetSystemLibrary::GetSupportedFullscreenResolutions(Resolutions);
for (const FIntPoint& Res : Resolutions)
{
    ResolutionCombo->AddOption(FString::Printf(TEXT("%dx%d"), Res.X, Res.Y));
}
```

### SetSelectedOption

```cpp
void SetSelectedOption(FString Option)
```

Selects the matching option string in the dropdown and broadcasts OnSelectionChanged with ESelectInfo::Direct.

- `Option`: Exact string matching an existing option.

**Blueprint node:** Set Selected Option

**Gotcha:** Check SelectionType != ESelectInfo::Direct inside your OnSelectionChanged handler if you do not want programmatic initialization to re-apply settings!

```cpp
void UGraphicsMenu::HandleQualityChanged(FString SelectedItem, ESelectInfo::Type SelectionType)
{
    if (SelectionType == ESelectInfo::Direct) return;
    ApplyQualityPresetByIndex(QualityCombo->GetSelectedIndex());
}
```

### GetSelectedIndex

```cpp
int32 GetSelectedIndex() const
```

Returns the zero-based index of the currently selected dropdown entry (or INDEX_NONE if nothing is selected).

**Blueprint node:** Get Selected Index

**Gotcha:** Using GetSelectedIndex() maps cleanly to 0..3 scalability tiers without brittle string comparisons.

```cpp
QualityCombo->SetSelectedIndex(Settings->GetOverallScalabilityLevel());
```

### ClearOptions

```cpp
void ClearOptions()
```

Removes all options from the dropdown so you can rebuild it cleanly.

**Blueprint node:** Clear Options

**Gotcha:** After calling ClearOptions() and adding new items, call SetSelectedOption() or SetSelectedIndex(0) so the header does not stay blank.

```cpp
RegionCombo->ClearOptions();
for (const FString& Region : AvailableRegions) { RegionCombo->AddOption(Region); }
RegionCombo->SetSelectedIndex(0);
```
