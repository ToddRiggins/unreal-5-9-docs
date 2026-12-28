# SVerticalBox — Unreal Engine 5.9 Class Reference

> Slate panel that stacks child widgets vertically, the C++ equivalent of UMG's Vertical Box.

- **Module:** `SlateCore` (`PublicDependencyModuleNames.Add("SlateCore");`)
- **Include:** `#include "Widgets/SBoxPanel.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/SVerticalBox/

## Overview

SVerticalBox is a core Slate layout panel. You add children with +SVerticalBox::Slot(), then choose AutoHeight (size to content) or FillHeight (share remaining space), plus padding and alignment. Custom Slate widgets built from SCompoundWidget usually arrange their content with SVerticalBox and SHorizontalBox.

**When to use:** Use SVerticalBox inside custom Slate widgets or editor tools when you build UI directly in C++ instead of the UMG Designer.

## Core Functions

### AddSlot

```cpp
SVerticalBox::FScopedWidgetSlotArguments AddSlot()
```

Adds a new slot to the bottom of the box and returns slot arguments for chaining.

**Blueprint node:** Slate C++ only

**Gotcha:** Usually written with the declarative syntax +SVerticalBox::Slot() inside Construct().

```cpp
#include "Widgets/SBoxPanel.h"
#include "Widgets/Text/STextBlock.h"
#include "Widgets/Input/SButton.h"

TSharedRef<SVerticalBox> Menu = SNew(SVerticalBox)
    + SVerticalBox::Slot()
    .AutoHeight()
    .Padding(8.f)
    [
        SNew(STextBlock).Text(NSLOCTEXT("Menu", "Title", "Paused"))
    ]
    + SVerticalBox::Slot()
    .AutoHeight()
    .Padding(8.f)
    [
        SNew(SButton).Text(NSLOCTEXT("Menu", "Resume", "Resume"))
    ];
```

### InsertSlot

```cpp
SVerticalBox::FScopedWidgetSlotArguments InsertSlot(int32 Index = INDEX_NONE)
```

Inserts a new slot at a specific index instead of appending it at the bottom.

- `Index (int32)`: Position to insert the new slot at.

**Blueprint node:** Slate C++ only

**Gotcha:** Indices shift when slots are added or removed, so do not cache slot indices across rebuilds.

```cpp
Menu->InsertSlot(0).AutoHeight().Padding(8.f)
[
    SNew(STextBlock).Text(NSLOCTEXT("Menu", "Warning", "Unsaved changes"))
];
```

### GetSlot

```cpp
const SVerticalBox::FSlot& GetSlot(int32 SlotIndex) const
```

Returns the slot at the given index so you can read or change its size rule, padding, or alignment.

- `SlotIndex (int32)`: Index of the slot.

**Blueprint node:** Slate C++ only

**Gotcha:** SlotIndex must be between 0 and the number of slots minus one.

```cpp
const SVerticalBox::FSlot& FirstSlot = Menu->GetSlot(0);
UE_LOG(LogTemp, Log, TEXT("First slot widget: %s"), *FirstSlot.GetWidget()->ToString());
```
