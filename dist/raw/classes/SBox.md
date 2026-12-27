# SBox — Unreal Engine 5.9 Class Reference

> Single-child Slate layout wrapper that enforces exact width/height overrides, min/max bounds, and aspect ratios.

- **Module:** `Slate` (`PublicDependencyModuleNames.Add("Slate");`)
- **Include:** `#include "Widgets/Layout/SBox.h"`
- **Category:** Slate Core & UMG Layout Polish
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/SBox/

## Overview

SBox (the Slate backing class for USizeBox) wraps one child widget and lets you constrain its dimensions—such as forcing a 48x48 icon slot, capping a tooltip's MaxDesiredWidth at 360px, or locking a 16:9 preview box.

**When to use:** Use SBox in Slate C++ whenever you need deterministic sizing, min/max constraints, or aspect-ratio locking around a child widget.

## Key Lifecycle Events

- `SetWidthOverride / SetHeightOverride`: Forces an exact desired width or height in Slate units.
- `SetContent(TSharedRef<SWidget>)`: Replaces the single child widget inside the box.

## Core Functions

### SetWidthOverride

```cpp
void SetWidthOverride(TAttribute<FOptionalSize> InWidthOverride)
```

Forces the box's desired width to a fixed size (or clears it with FOptionalSize()).

- `InWidthOverride`: Desired width in Slate units or unset FOptionalSize().

**Blueprint node:** Set Width Override (via USizeBox)

**Gotcha:** Pass FOptionalSize() with no arguments to clear a previously set override and restore automatic sizing.

```cpp
TSharedRef<SBox> SizedBtn = SNew(SBox)
    .WidthOverride(220.f)
    .HeightOverride(44.f)
    [
        SNew(SButton).Text(LOCTEXT("Play", "Play Match"))
    ];
```

### SetMaxDesiredWidth

```cpp
void SetMaxDesiredWidth(TAttribute<FOptionalSize> InMaxDesiredWidth)
```

Clamps the maximum width the child widget can request, ideal for wrapping multi-line tooltips.

- `InMaxDesiredWidth`: Upper width limit in Slate units.

**Blueprint node:** Set Max Desired Width (via USizeBox)

**Gotcha:** Combine MaxDesiredWidth on SBox with AutoWrapText(true) on STextBlock so long descriptions wrap cleanly.

```cpp
TooltipBox->SetMaxDesiredWidth(340.0f);
```

### SetMinAspectRatio

```cpp
void SetMinAspectRatio(TAttribute<FOptionalSize> InMinAspectRatio)
```

Enforces a minimum width-to-height aspect ratio on the wrapped child.

- `InMinAspectRatio`: Ratio such as 16.0f / 9.0f.

**Blueprint node:** Set Min Aspect Ratio (via USizeBox)

**Gotcha:** Set both MinAspectRatio and MaxAspectRatio to the same value to lock an exact aspect ratio.

```cpp
MinimapBox->SetMinAspectRatio(1.0f);
MinimapBox->SetMaxAspectRatio(1.0f);
```

### SetContent

```cpp
void SetContent(const TSharedRef<SWidget>& InContent)
```

Swaps the child widget hosted inside this SBox.

- `InContent`: New child widget to display inside the box.

**Blueprint node:** Set Content (via USizeBox)

**Gotcha:** Use SNullWidget::NullWidget to empty the box without destroying the SBox itself.

```cpp
PreviewContainer->SetContent(NewPreviewWidget);
```
