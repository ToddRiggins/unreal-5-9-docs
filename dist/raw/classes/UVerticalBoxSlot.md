# UVerticalBoxSlot — Unreal Engine 5.9 Class Reference

> The layout slot for a child inside a UVerticalBox, controlling padding, alignment, and Auto or Fill sizing.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/VerticalBoxSlot.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UVerticalBoxSlot/

## Overview

Each child of a UVerticalBox is wrapped in a UVerticalBoxSlot. The slot decides the padding around the child, whether the child uses its desired height or fills remaining vertical space, and how it aligns horizontally and vertically.

**When to use:** Use UVerticalBoxSlot when you add or rearrange menu rows, inventory lists, or stacked HUD panels in C++.

## Core Functions

### SetPadding

```cpp
void SetPadding(FMargin InPadding)
```

Sets the padding around the child widget.

- `InPadding`: Left, top, right, and bottom padding.

**Blueprint node:** Set Padding

**Gotcha:** Padding is outside the child, so large padding reduces the space left for Fill siblings.

```cpp
if (UVerticalBoxSlot* RowSlot = Cast<UVerticalBoxSlot>(PlayButton->Slot))
{
    RowSlot->SetPadding(FMargin(0.f, 6.f));
}
```

### SetSize

```cpp
void SetSize(FSlateChildSize InSize)
```

Sets whether the child uses automatic size or fills available space.

- `InSize`: Slate child size rule and fill value.

**Blueprint node:** Set Size

**Gotcha:** Fill only shares leftover space. A child with no desired size and Automatic can collapse.

```cpp
if (UVerticalBoxSlot* ListSlot = Cast<UVerticalBoxSlot>(QuestList->Slot))
{
    ListSlot->SetSize(FSlateChildSize(ESlateSizeRule::Fill));
}
```

### SetHorizontalAlignment

```cpp
void SetHorizontalAlignment(EHorizontalAlignment InHorizontalAlignment)
```

Sets horizontal alignment of the child within the vertical box.

- `InHorizontalAlignment`: Left, center, right, or fill.

**Blueprint node:** Set Horizontal Alignment

**Gotcha:** Fill stretches the child across the width. Center keeps its desired width.

```cpp
if (UVerticalBoxSlot* TitleSlot = Cast<UVerticalBoxSlot>(TitleText->Slot))
{
    TitleSlot->SetHorizontalAlignment(HAlign_Center);
}
```

### SetVerticalAlignment

```cpp
void SetVerticalAlignment(EVerticalAlignment InVerticalAlignment)
```

Sets vertical alignment of the child within its slot.

- `InVerticalAlignment`: Top, center, bottom, or fill.

**Blueprint node:** Set Vertical Alignment

**Gotcha:** Vertical alignment matters most when the slot is taller than the child.

```cpp
if (UVerticalBoxSlot* FooterSlot = Cast<UVerticalBoxSlot>(FooterText->Slot))
{
    FooterSlot->SetVerticalAlignment(VAlign_Bottom);
}
```
