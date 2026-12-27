# UTextBlock — Unreal Engine 5.9 Class Reference

> High-performance UMG text label for HUD counters, titles, tooltips, and localized dialogue.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/TextBlock.h"`
- **Category:** UI & HUD
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTextBlock/

## Overview

UTextBlock displays single-style localized FText with configurable font, outline, drop shadow, wrapping, and justification. It is the workhorse text element in UMG.

**When to use:** Use UTextBlock for all standard labels, ammo counters, names, and paragraphs that share one font/color. Use URichTextBlock when a single sentence needs mixed bold/colored words or inline controller button icons.

## Key Properties

- `Text` (`FText`): The displayed localized text.
- `ColorAndOpacity` (`FSlateColor`): Foreground text color and alpha.
- `Font` (`FSlateFontInfo`): Font family, typeface, size, and outline settings.

## Core Functions

### SetText

```cpp
virtual void SetText(FText InText)
```

Updates the displayed text. Accepts localized FText (use FText::AsNumber or FText::Format for dynamic numbers).

- `InText`: New localized FText to display.

**Blueprint node:** Set Text (Text)

**Gotcha:** Avoid calling SetText every frame in Tick with unchanged values — update it only when your ammo, score, or health actually changes.

```cpp
void UMyHudWidget::SetAmmo(int32 Current, int32 Reserve)
{
    if (AmmoText)
    {
        AmmoText->SetText(FText::Format(
            NSLOCTEXT("HUD", "AmmoFmt", "{0} / {1}"),
            FText::AsNumber(Current),
            FText::AsNumber(Reserve)));
    }
}
```

### GetText

```cpp
FText GetText() const
```

Returns the current FText displayed by the block.

**Blueprint node:** Get Text (Text)

**Gotcha:** Keep authoritative game data in your gameplay classes or ViewModel rather than parsing strings back out of a UTextBlock.

```cpp
UE_LOG(LogTemp, Log, TEXT("Active objective: %s"), *ObjectiveText->GetText().ToString());
```

### SetColorAndOpacity

```cpp
void SetColorAndOpacity(FSlateColor InColorAndOpacity)
```

Changes the text color at runtime (for example, turning an ammo counter red when low).

- `InColorAndOpacity`: FSlateColor constructed from an FLinearColor or styling table.

**Blueprint node:** Set Color and Opacity

**Gotcha:** Wrap FLinearColor in FSlateColor(...) explicitly when passing to SetColorAndOpacity.

```cpp
const FLinearColor Color = (CurrentAmmo <= 5)
    ? FLinearColor(0.95f, 0.22f, 0.22f, 1.f)
    : FLinearColor::White;
AmmoText->SetColorAndOpacity(FSlateColor(Color));
```

### SetAutoWrapText

```cpp
void SetAutoWrapText(bool InAutoTextWrap)
```

Enables or disables automatic word wrapping to fit the parent container's width.

- `InAutoTextWrap`: True to wrap onto multiple lines automatically.

**Blueprint node:** Set Auto Wrap Text

**Gotcha:** Wrapping only takes effect when the parent panel constrains width (such as a SizeBox or Fill slot).

```cpp
TooltipBodyText->SetAutoWrapText(true);
TooltipBodyText->SetText(ItemData->Description);
```
