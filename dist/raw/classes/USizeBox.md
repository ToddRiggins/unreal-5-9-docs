# USizeBox — Unreal Engine 5.9 Class Reference

> Single-child layout wrapper that enforces exact, minimum, or maximum width and height on its child widget.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/SizeBox.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USizeBox/

## Overview

Because UMG boxes (`UVerticalBox`, `UHorizontalBox`) normally size children to fit their text or stretch to fill leftover space, `USizeBox` is how you lock down exact dimensions—like a 140×140 Next Piece preview square, a uniform 240×48 menu button, or a minimum-width score column that never jitters when numbers grow from 90 to 10,000.

**When to use:** Wrap any widget in a USizeBox when you need a fixed pixel width/height, a minimum size to prevent layout jitter, or a maximum width cap.

## Key Properties

- `WidthOverride` (`float`): Exact desired width in Slate units when bOverride_WidthOverride is enabled.
- `HeightOverride` (`float`): Exact desired height in Slate units when bOverride_HeightOverride is enabled.
- `MinDesiredWidth` (`float`): Lower bound on width so short labels never collapse a column.

## Core Functions

### SetWidthOverride

```cpp
void SetWidthOverride(float InWidthOverride)
```

Enables and sets an exact desired width for the Size Box and its child.

- `InWidthOverride`: Width in Slate units (DPI-scaled pixels).

**Blueprint node:** Set Width Override

**Gotcha:** If the parent panel's slot is set to Fill or Stretch alignment, the parent may still expand the Size Box beyond WidthOverride—use Auto sizing and Left/Center/Right alignment to honor exact dimensions.

```cpp
PreviewSizeBox->SetWidthOverride(144.f);
PreviewSizeBox->SetHeightOverride(144.f);
```

### SetHeightOverride

```cpp
void SetHeightOverride(float InHeightOverride)
```

Enables and sets an exact desired height for the Size Box and its child.

- `InHeightOverride`: Height in Slate units.

**Blueprint node:** Set Height Override

**Gotcha:** Combine with VAlign_Center on a child UTextBlock inside a UButton to get uniform, clean 48px-tall menu buttons.

```cpp
PlayButtonSizeBox->SetHeightOverride(48.f);
```

### SetMinDesiredWidth

```cpp
void SetMinDesiredWidth(float InMinDesiredWidth)
```

Sets a minimum width floor so dynamic text (like scores or timers) never causes sibling UI to shift.

- `InMinDesiredWidth`: Minimum width in Slate units.

**Blueprint node:** Set Min Desired Width

**Gotcha:** Great for score readouts: the card starts wide enough for 6-digit scores and only expands if the number exceeds the floor.

```cpp
ScorePanelSizeBox->SetMinDesiredWidth(220.f);
```

### ClearWidthOverride

```cpp
void ClearWidthOverride()
```

Removes the forced width override so the child returns to its natural desired width.

**Blueprint node:** Clear Width Override

**Gotcha:** Calling ClearWidthOverride() resets bOverride_WidthOverride to false rather than setting width to 0.

```cpp
ConfirmButtonSizeBox->ClearWidthOverride();
```
