# UHorizontalBoxSlot — Unreal Engine 5.9 Class Reference

> The layout slot for a child inside a UHorizontalBox, controlling padding, alignment, and Auto or Fill sizing.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/HorizontalBoxSlot.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHorizontalBoxSlot/

## Overview

Each child of a UHorizontalBox is wrapped in a UHorizontalBoxSlot. The slot controls padding, whether the child keeps its desired width or fills remaining horizontal space, and its vertical alignment in the row.

**When to use:** Use UHorizontalBoxSlot when building HUD stat rows, button bars, or icon-and-label pairs from C++.

## Core Functions

### SetPadding

```cpp
void SetPadding(FMargin InPadding)
```

Sets the padding around the child widget.

- `InPadding`: Left, top, right, and bottom padding.

**Blueprint node:** Set Padding

**Gotcha:** Horizontal padding adds gaps between siblings in the row.

```cpp
if (UHorizontalBoxSlot* IconSlot = Cast<UHorizontalBoxSlot>(AbilityIcon->Slot))
{
    IconSlot->SetPadding(FMargin(4.f, 0.f));
}
```

### SetSize

```cpp
void SetSize(FSlateChildSize InSize)
```

Sets whether the child uses automatic size or fills remaining horizontal space.

- `InSize`: Slate child size rule and fill value.

**Blueprint node:** Set Size

**Gotcha:** Give only the flexible child Fill, and leave labels on Automatic, so text does not get squeezed unexpectedly.

```cpp
if (UHorizontalBoxSlot* BarSlot = Cast<UHorizontalBoxSlot>(HealthBar->Slot))
{
    BarSlot->SetSize(FSlateChildSize(ESlateSizeRule::Fill));
}
```

### SetHorizontalAlignment

```cpp
void SetHorizontalAlignment(EHorizontalAlignment InHorizontalAlignment)
```

Sets horizontal alignment of the child within its slot.

- `InHorizontalAlignment`: Left, center, right, or fill.

**Blueprint node:** Set Horizontal Alignment

**Gotcha:** Alignment is visible when the slot is wider than the child.

```cpp
if (UHorizontalBoxSlot* CoinSlot = Cast<UHorizontalBoxSlot>(CoinText->Slot))
{
    CoinSlot->SetHorizontalAlignment(HAlign_Right);
}
```

### SetVerticalAlignment

```cpp
void SetVerticalAlignment(EVerticalAlignment InVerticalAlignment)
```

Sets vertical alignment of the child in the horizontal row.

- `InVerticalAlignment`: Top, center, bottom, or fill.

**Blueprint node:** Set Vertical Alignment

**Gotcha:** Center is usually best for icon-plus-text rows of different heights.

```cpp
if (UHorizontalBoxSlot* IconSlot = Cast<UHorizontalBoxSlot>(AbilityIcon->Slot))
{
    IconSlot->SetVerticalAlignment(VAlign_Center);
}
```
