# SHorizontalBox — Unreal Engine 5.9 Class Reference

> Slate panel that places child widgets side by side, the C++ equivalent of UMG's Horizontal Box.

- **Module:** `SlateCore` (`PublicDependencyModuleNames.Add("SlateCore");`)
- **Include:** `#include "Widgets/SBoxPanel.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/SHorizontalBox/

## Overview

SHorizontalBox lays out children left to right. Each slot can be AutoWidth (fit its content) or FillWidth (share remaining width), with padding and horizontal/vertical alignment. Combine it with SVerticalBox to build rows and columns in custom Slate widgets.

**When to use:** Use SHorizontalBox for rows such as an icon next to a label, a toolbar, or a label/value pair in a custom Slate widget.

## Core Functions

### AddSlot

```cpp
SHorizontalBox::FScopedWidgetSlotArguments AddSlot()
```

Adds a new slot to the right end of the box.

**Blueprint node:** Slate C++ only

**Gotcha:** FillWidth takes a weight; AutoWidth ignores weights and uses the child's desired size.

```cpp
TSharedRef<SHorizontalBox> Row = SNew(SHorizontalBox)
    + SHorizontalBox::Slot()
    .AutoWidth()
    .VAlign(VAlign_Center)
    .Padding(4.f)
    [
        SNew(SImage).Image(CoinBrush)
    ]
    + SHorizontalBox::Slot()
    .FillWidth(1.f)
    .VAlign(VAlign_Center)
    [
        SNew(STextBlock).Text(CoinCountText)
    ];
```

### InsertSlot

```cpp
SHorizontalBox::FScopedWidgetSlotArguments InsertSlot(int32 Index = INDEX_NONE)
```

Inserts a slot at a specific index.

- `Index (int32)`: Position to insert at.

**Blueprint node:** Slate C++ only

**Gotcha:** Indices shift when slots are removed.

```cpp
Toolbar->InsertSlot(0).AutoWidth()[ SNew(SButton).Text(NewLabel) ];
```

### GetSlot

```cpp
const SHorizontalBox::FSlot& GetSlot(int32 SlotIndex) const
```

Returns the slot at the given index so you can adjust its width rule, padding, or alignment.

- `SlotIndex (int32)`: Index of the slot.

**Blueprint node:** Slate C++ only

**Gotcha:** SlotIndex must be a valid slot index.

```cpp
const SHorizontalBox::FSlot& First = Toolbar->GetSlot(0);
First.GetWidget()->SetVisibility(EVisibility::Collapsed);
```
