# SOverlay — Unreal Engine 5.9 Class Reference

> Multi-layer Slate panel that stacks child widgets directly on top of one another with independent alignment, padding, and Z-order.

- **Module:** `SlateCore` (`PublicDependencyModuleNames.Add("SlateCore");`)
- **Include:** `#include "Widgets/SOverlay.h"`
- **Category:** Slate Core & UMG Layout Polish
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/SOverlay/

## Overview

SOverlay is Slate's workhorse stacking container (the backing widget for UOverlay). Each slot can align horizontally and vertically with custom padding and an explicit ZOrder, making it ideal for layering backgrounds, icons, cooldown wipes, and badge text.

**When to use:** Use SOverlay in Slate C++ UI whenever you want to layer badges, borders, status icons, or modal backdrops over other widgets.

## Key Lifecycle Events

- `AddSlot(int32 ZOrder = INDEX_NONE)`: Adds a new layered child slot at the specified Z-order.
- `ClearChildren()`: Removes every stacked child slot from the overlay.

## Core Functions

### AddSlot

```cpp
FScopedWidgetSlotArguments AddSlot(int32 ZOrder = INDEX_NONE)
```

Appends a new child widget layer to the overlay at an optional explicit Z-order.

- `ZOrder`: Optional integer Z-order; higher values draw on top.

**Blueprint node:** Add Child to Overlay (via UOverlay)

**Gotcha:** Passing an explicit ZOrder keeps modal dialogs or toast alerts on top even if lower layers are added dynamically later.

```cpp
TSharedRef<SOverlay> ItemTile = SNew(SOverlay)
+ SOverlay::Slot()
[
    SNew(SImage).Image(&IconBrush)
]
+ SOverlay::Slot()
.HAlign(HAlign_Right)
.VAlign(VAlign_Bottom)
.Padding(4.f)
[
    SNew(STextBlock).Text(FText::AsNumber(StackCount))
];
```

### RemoveSlot

```cpp
bool RemoveSlot(TSharedRef<SWidget> Widget)
```

Removes the slot containing the specified child widget from the overlay.

- `Widget`: Child widget reference to detach.

**Blueprint node:** Remove Child (via UOverlay)

**Gotcha:** RemoveSlot returns false if the widget was not currently a direct child of this overlay.

```cpp
HudOverlay->RemoveSlot(ActiveToastWidget.ToSharedRef());
```

### ClearChildren

```cpp
void ClearChildren()
```

Removes all child slots from the overlay immediately.

**Blueprint node:** Clear Children (via UOverlay)

**Gotcha:** Always release any external TSharedPtr references to removed children if you want them destroyed immediately.

```cpp
NotificationOverlay->ClearChildren();
```

### GetNumWidgets

```cpp
int32 GetNumWidgets() const
```

Returns the total number of child widget slots currently stacked in the overlay.

**Blueprint node:** Get Children Count (via UOverlay)

**Gotcha:** This count includes collapsed children as well as visible ones.

```cpp
const bool bHasModal = (ModalOverlay->GetNumWidgets() > 0);
```
