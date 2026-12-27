# STextBlock — Unreal Engine 5.9 Class Reference

> Core Slate text rendering widget supporting localized FText, custom fonts, shadows, color attributes, and automatic line wrapping.

- **Module:** `Slate` (`PublicDependencyModuleNames.Add("Slate");`)
- **Include:** `#include "Widgets/Text/STextBlock.h"`
- **Category:** Slate Core & UMG Layout Polish
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/STextBlock/

## Overview

STextBlock is Slate's fundamental text display widget (backing UMG's UTextBlock). It renders crisp SDF/bitmap fonts with optional drop shadows, justification, overflow policies, and dynamic TAttribute<FText> bindings for live HUD or editor inspector labels.

**When to use:** Use STextBlock for all single-style labels, headings, toolbars, and readouts in Slate C++ UI.

## Key Lifecycle Events

- `SetText(TAttribute<FText>)`: Updates the displayed localized text or binds a dynamic text getter.

## Core Functions

### SetText

```cpp
void SetText(TAttribute<FText> InText)
```

Sets the localized text string displayed by the text block.

- `InText`: Static FText or dynamic attribute delegate.

**Blueprint node:** Set Text (via UTextBlock)

**Gotcha:** Push updated FText only when values change instead of binding a per-frame lambda for HUD counters.

```cpp
StatusTextBlock->SetText(LOCTEXT("BuildReady", "Shader compile complete"));
```

### SetColorAndOpacity

```cpp
void SetColorAndOpacity(TAttribute<FSlateColor> InColorAndOpacity)
```

Changes the foreground text color and alpha.

- `InColorAndOpacity`: FSlateColor or FLinearColor tint.

**Blueprint node:** Set Color and Opacity (via UTextBlock)

**Gotcha:** Use FSlateColor::UseForeground() in editor tools so your text automatically respects light and dark editor themes.

```cpp
WarningText->SetColorAndOpacity(FLinearColor(0.96f, 0.62f, 0.04f, 1.0f));
```

### SetFont

```cpp
void SetFont(TAttribute<FSlateFontInfo> InFont)
```

Assigns the font family, typeface, and point size used to render the text.

- `InFont`: FSlateFontInfo structure from FCoreStyle or a UFont asset.

**Blueprint node:** Set Font (via UTextBlock)

**Gotcha:** Use FCoreStyle::GetDefaultFontStyle("Bold", 14) in editor plugins for consistent typography without custom font assets.

```cpp
TSharedRef<STextBlock> Title = SNew(STextBlock)
    .Text(LOCTEXT("Header", "Weapon Loadout"))
    .Font(FCoreStyle::GetDefaultFontStyle("Bold", 16))
    .AutoWrapText(true);
```

### SetAutoWrapText

```cpp
void SetAutoWrapText(TAttribute<bool> InAutoWrapText)
```

Enables automatic word wrapping based on the parent container's allotted width.

- `InAutoWrapText`: True to wrap lines automatically.

**Blueprint node:** Set Auto Wrap Text (via UTextBlock)

**Gotcha:** AutoWrapText requires a constrained parent width (such as an SBox or FillWidth slot); inside an unconstrained SHorizontalBox AutoWidth slot it will stay on one line.

```cpp
DescriptionLabel->SetAutoWrapText(true);
```
