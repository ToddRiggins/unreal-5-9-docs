# UHorizontalBox — Unreal Engine 5.9 Class Reference

> Horizontal row layout container that arranges child widgets side-by-side with configurable padding, alignment, and Auto/Fill sizing.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/HorizontalBox.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHorizontalBox/

## Overview

UHorizontalBox lays out its child widgets sequentially from left to right (or right-to-left in RTL locales). Each child gets a UHorizontalBoxSlot controlling whether it wraps to its natural size (ESlateSizeRule::Automatic) or stretches to share remaining space (ESlateSizeRule::Fill), making it the go-to container for action bars, HUD stat rows, and button strips.

**When to use:** Use UHorizontalBox for HUD icon+text rows, hotbars, tab strips, and dialog button bars.

## Core Functions

### AddChildToHorizontalBox

```cpp
UHorizontalBoxSlot* AddChildToHorizontalBox(UWidget* Content)
```

Appends a child widget to the right end of the horizontal row and returns its typed UHorizontalBoxSlot for padding/alignment setup.

- `Content`: Widget instance to add.

**Blueprint node:** Add Child to Horizontal Box

**Gotcha:** Always configure Slot->SetPadding(...) and Slot->SetSize(FSlateChildSize(ESlateSizeRule::Fill)) right after adding so dynamic buttons space out evenly.

```cpp
HotbarBox->ClearChildren();
for (UAbilitySlotWidget* SlotWidget : AbilitySlots)
{
    if (UHorizontalBoxSlot* BoxSlot = HotbarBox->AddChildToHorizontalBox(SlotWidget))
    {
        BoxSlot->SetPadding(FMargin(4.f, 0.f));
        BoxSlot->SetSize(FSlateChildSize(ESlateSizeRule::Fill));
        BoxSlot->SetVerticalAlignment(VAlign_Center);
    }
}
```

### ClearChildren

```cpp
virtual void ClearChildren()
```

Removes all child widgets from the horizontal box.

**Blueprint node:** Clear Children

**Gotcha:** Avoid clearing and recreating dozens of widgets every frame—update existing child widgets or rebuild only when data changes.

```cpp
BuffIconsRow->ClearChildren();
```

### GetChildrenCount

```cpp
int32 GetChildrenCount() const
```

Returns the number of child widgets currently inside the horizontal box.

**Blueprint node:** Get Children Count

**Gotcha:** Check GetChildrenCount() before calling GetChildAt(Index) to avoid out-of-range nullptr results.

```cpp
BuffIconsRow->SetVisibility(BuffIconsRow->GetChildrenCount() > 0 ? ESlateVisibility::SelfHitTestInvisible : ESlateVisibility::Collapsed);
```

### GetChildAt

```cpp
UWidget* GetChildAt(int32 Index) const
```

Returns the child widget at the specified zero-based slot index.

- `Index`: Zero-based child index.

**Blueprint node:** Get Child At

**Gotcha:** Cast the returned UWidget* to your custom widget class before calling subclass methods.

```cpp
if (UAbilitySlotWidget* Active = Cast<UAbilitySlotWidget>(HotbarBox->GetChildAt(SelectedIndex)))
{
    Active->SetHighlighted(true);
}
```
