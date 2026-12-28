# URichTextBlock — Unreal Engine 5.9 Class Reference

> Text widget that supports inline markup such as <Bold> and <Red>, styled by a Rich Text Style data table.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/RichTextBlock.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/URichTextBlock/

## Overview

A normal UTextBlock draws all of its text with one style. URichTextBlock reads simple markup tags inside the text and applies different styles, images, or custom decorators per run. Styles live in a data table whose rows are FRichTextStyleRow (a text style, and optionally brushes). This is how games show colored keywords, inline icons like a coin or key, and highlighted numbers in dialogue, tooltips, and tutorials.

**When to use:** Use URichTextBlock when one piece of text needs mixed formatting: colored item names, inline button icons, bold warnings, or clickable links handled by decorators.

## Key Properties

- `Text` (`FText`): The text to display, which may contain markup tags such as <Bold>text</>.
- `TextStyleSet` (`TObjectPtr<UDataTable>`): Data table of FRichTextStyleRow rows that define each named style.
- `DefaultTextStyleOverride` (`FTextBlockStyle`): Optional override for the default style used by untagged text.
- `Decorators` (`TArray<TSubclassOf<URichTextBlockDecorator>>`): Decorator classes that add custom tags, such as inline images.

## Core Functions

### SetText

```cpp
virtual void SetText(const FText& InText)
```

Sets the rich text, parsing any markup tags using the style set and decorators.

- `InText (const FText&)`: New text, optionally containing markup.

**Blueprint node:** Set Text (Rich Text Block)

**Gotcha:** Tags must match row names in the style set. An unknown tag is shown as plain text instead of being styled.

```cpp
UPROPERTY(meta = (BindWidget))
TObjectPtr<URichTextBlock> PickupText;

void UHUDWidget::ShowPickup(const FText& ItemName, int32 Count)
{
    const FText Line = FText::Format(
        NSLOCTEXT("HUD", "Pickup", "Picked up <Gold>{0}</> x{1}"), ItemName, Count);
    PickupText->SetText(Line);
}
```

### GetText

```cpp
FText GetText() const
```

Returns the current rich text, including markup tags.

**Blueprint node:** Get Text

**Gotcha:** The returned text still contains markup; strip tags yourself if you need plain text.

```cpp
UE_LOG(LogTemp, Log, TEXT("Rich text: %s"), *PickupText->GetText().ToString());
```

### SetTextStyleSet

```cpp
void SetTextStyleSet(UDataTable* NewTextStyleSet)
```

Swaps the data table that defines the named styles.

- `NewTextStyleSet (UDataTable*)`: Data table with FRichTextStyleRow rows.

**Blueprint node:** Set Text Style Set

**Gotcha:** The table row struct must be Rich Text Style Row, otherwise the styles are ignored.

```cpp
if (bHighContrast && HighContrastStyles)
{
    DialogueText->SetTextStyleSet(HighContrastStyles);
}
```

### RefreshTextLayout

```cpp
void RefreshTextLayout()
```

Forces the rich text layout to rebuild, for example after changing decorator data.

**Blueprint node:** Refresh Text Layout

**Gotcha:** Usually not needed after SetText(); call it only when external style data changed.

```cpp
DialogueText->RefreshTextLayout();
```
