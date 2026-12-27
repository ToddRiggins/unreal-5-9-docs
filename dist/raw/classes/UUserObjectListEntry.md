# UUserObjectListEntry — Unreal Engine 5.9 Class Reference

> UMG interface implemented by entry widgets inside UListView, UTileView, and UTreeView to receive their recycled UObject data item.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Blueprint/IUserObjectListEntry.h"`
- **Category:** Inventory, Drag-and-Drop & Interactive UI
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserObjectListEntry/

## Overview

Every entry widget class assigned to a UListView or UTileView must implement IUserObjectListEntry. Whenever a recycled widget scrolls into view, the list calls NativeOnListItemObjectSet() with the new UObject* so the widget can update its icon, item name, stack badge, and selection highlight.

**When to use:** Inherit from IUserObjectListEntry on every C++ UUserWidget used as a row or tile inside UListView, UTileView, or UTreeView.

## Key Lifecycle Events

- `NativeOnListItemObjectSet(UObject* ListItemObject)`: Binds the recycled widget to a new backing data object.
- `NativeOnItemSelectionChanged(bool bIsSelected)`: Updates selection highlight visuals when selected or deselected.
- `NativeOnEntryReleased()`: Unbinds delegates from the previous data object before the widget is pooled.

## Core Functions

### NativeOnListItemObjectSet

```cpp
virtual void NativeOnListItemObjectSet(UObject* ListItemObject) override
```

Called by UListView/UTileView whenever this recycled widget is assigned a new data item to display.

- `ListItemObject`: Backing UObject data item from the list's ListItems array.

**Blueprint node:** Event On List Item Object Set

**Gotcha:** Always reset ALL visual fields (icon, badge, border color) in NativeOnListItemObjectSet, because recycled widgets still show data from whichever item occupied them previously.

```cpp
void UItemTileWidget::NativeOnListItemObjectSet(UObject* ListItemObject)
{
    IUserObjectListEntry::NativeOnListItemObjectSet(ListItemObject);
    if (UInventoryItemObject* Item = Cast<UInventoryItemObject>(ListItemObject))
    {
        ItemNameText->SetText(Item->DisplayName);
        StackCountText->SetText(FText::AsNumber(Item->Quantity));
        ItemIcon->SetBrushFromSoftTexture(Item->IconTexture);
    }
}
```

### NativeOnItemSelectionChanged

```cpp
virtual void NativeOnItemSelectionChanged(bool bIsSelected) override
```

Notifies the entry widget when its item becomes selected or deselected in the owning list or tile view.

- `bIsSelected`: True if this item is now selected.

**Blueprint node:** Event On Item Selection Changed

**Gotcha:** Use this callback to swap border brushes or play a subtle focus animation instead of tracking selection manually in OnClicked.

```cpp
void UItemTileWidget::NativeOnItemSelectionChanged(bool bIsSelected)
{
    if (SelectionBorder)
    {
        SelectionBorder->SetBrushColor(bIsSelected ? FLinearColor(1.0f, 0.8f, 0.1f, 1.0f) : FLinearColor::Transparent);
    }
}
```

### NativeOnEntryReleased

```cpp
virtual void NativeOnEntryReleased() override
```

Runs when the widget scrolls out of view and returns to the entry pool; unbind any delegates subscribed to the previous data item here.

**Blueprint node:** Event On Entry Released

**Gotcha:** Forgetting to unbind data-model delegates in NativeOnEntryReleased causes ghost updates on recycled rows.

```cpp
void UItemTileWidget::NativeOnEntryReleased()
{
    if (BoundItem.IsValid())
    {
        BoundItem->OnQuantityChanged.RemoveAll(this);
        BoundItem.Reset();
    }
}
```

### GetListItem

```cpp
template <typename ItemObjectT = UObject> ItemObjectT* GetListItem() const
```

Returns the UObject data item currently bound to this entry widget, cast to ItemObjectT.

**Blueprint node:** Get List Item Object

**Gotcha:** Returns nullptr if called before NativeOnListItemObjectSet or after NativeOnEntryReleased.

```cpp
if (UInventoryItemObject* Item = GetListItem<UInventoryItemObject>())
{
    OwningInventory->UseItem(Item->ItemId);
}
```
