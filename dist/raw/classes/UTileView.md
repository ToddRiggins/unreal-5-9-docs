# UTileView — Unreal Engine 5.9 Class Reference

> Virtualized 2D grid widget that recycles item slot widgets for high-performance RPG inventories, crafting grids, character rosters, and shop catalogs.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/TileView.h"`
- **Category:** Inventory, Drag-and-Drop & Interactive UI
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTileView/

## Overview

UTileView extends UListView into a multi-column grid layout while keeping widget virtualization: even if an inventory holds 1,000 items, UTileView only instantiates enough entry widgets to fill the visible viewport and recycles them as the player scrolls. Each entry widget implements UUserObjectListEntry to bind to its backing UObject data item.

**When to use:** Use UTileView instead of UUniformGridPanel whenever you display a scrollable grid of items (inventories, loot chests, cosmetics, level selectors) with more than ~20 entries.

## Key Properties

- `EntryWidth` (`float`): Fixed width in Slate units of each tile slot.
- `EntryHeight` (`float`): Fixed height in Slate units of each tile slot.
- `ListItems` (`TArray<TObjectPtr<UObject>>`): Backing data objects bound to recycled entry widgets.

## Key Lifecycle Events

- `NativeOnListItemObjectSet(UObject* ListItemObject)`: Called on each recycled entry widget when it is assigned a new data item.

## Core Functions

### SetListItems

```cpp
template <typename ItemObjectT> void SetListItems(const TArray<ItemObjectT>& InListItems)
```

Replaces the entire grid's backing data array and refreshes only the visible recycled tile widgets.

- `InListItems`: Array of UObject* data items (e.g. UInventoryItemObject*).

**Blueprint node:** Set List Items

**Gotcha:** Never store visual state (like 'is highlighted') solely on the entry UUserWidget—because widgets are recycled on scroll, always drive visual state from the backing UObject.

```cpp
void UInventoryScreen::RefreshGrid(const TArray<UInventoryItemObject*>& Items)
{
    if (InventoryTileView)
    {
        InventoryTileView->SetListItems(Items);
    }
}
```

### SetEntryWidth

```cpp
void SetEntryWidth(float NewWidth)
```

Resizes tile slot width dynamically (for example when switching between compact and large icon views).

- `NewWidth`: New slot width in Slate units.

**Blueprint node:** Set Entry Width

**Gotcha:** Pair SetEntryWidth() with SetEntryHeight() for square inventory slots.

```cpp
const float SlotSize = bCompactMode ? 64.0f : 96.0f;
InventoryTileView->SetEntryWidth(SlotSize);
InventoryTileView->SetEntryHeight(SlotSize);
```

### AddItem

```cpp
void AddItem(UObject* Item)
```

Appends a single UObject data item to the tile grid and schedules a lightweight list refresh.

- `Item`: Data UObject to add as a new tile.

**Blueprint node:** Add Item

**Gotcha:** Keep a UPROPERTY reference (or let UTileView's ListItems hold it) so newly created item UObjects are not garbage collected.

```cpp
UInventoryItemObject* NewItem = NewObject<UInventoryItemObject>(this);
NewItem->InitFromItemDef(LootedItemDef, Quantity);
InventoryTileView->AddItem(NewItem);
```

### RegenerateAllEntries

```cpp
void RegenerateAllEntries()
```

Forces all visible entry widgets to re-run OnListItemObjectSet—useful after sorting, filtering, or bulk-updating stack counts.

**Blueprint node:** Regenerate All Entries

**Gotcha:** Prefer RequestRefresh() when only updating existing item counts, and RegenerateAllEntries() when changing entry widget styling globally.

```cpp
InventoryTileView->SetListItems(SortedItems);
InventoryTileView->RequestRefresh();
```
