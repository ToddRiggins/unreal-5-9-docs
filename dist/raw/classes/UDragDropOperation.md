# UDragDropOperation — Unreal Engine 5.9 Class Reference

> Payload container that travels with the cursor during UMG drag-and-drop, carrying your item data, dragged ghost widget, and drop/cancel callbacks.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Blueprint/DragDropOperation.h"`
- **Category:** Inventory, Drag-and-Drop & Interactive UI
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDragDropOperation/

## Overview

UDragDropOperation orchestrates UMG drag-and-drop across inventory slots, hotbars, equipment paper-dolls, and crafting benches. You create it inside NativeOnDragDetected(), attach a Payload UObject and DefaultDragVisual widget, and read it in the receiving slot's NativeOnDrop()—or handle world-drops in OnDragCancelled.

**When to use:** Use UDragDropOperation (or a custom subclass carrying SourceSlotIndex and StackCount) for every inventory drag, hotbar assignment, or skill-bar arrangement.

## Key Properties

- `Payload` (`TObjectPtr<UObject>`): Data object being dragged (such as UInventoryItemObject or source slot reference).
- `DefaultDragVisual` (`TObjectPtr<UWidget>`): Floating ghost widget rendered under the mouse cursor while dragging.
- `Pivot` (`EDragPivot`): Anchor offset of DefaultDragVisual relative to the cursor (e.g. CenterCenter or MouseDown).
- `Tag` (`FString`): Optional string tag identifying the drag operation category.

## Key Lifecycle Events

- `NativeOnDragDetected(...)`: Source widget creates and returns the UDragDropOperation.
- `NativeOnDrop(...)`: Target widget consumes the operation and returns true if handled.
- `DragCancelled(const FPointerEvent& PointerEvent)`: Runs if released outside any accepting widget (e.g. drop item into the world).

## Core Functions

### OnDrop

```cpp
FOnDragDropMulticast OnDrop
```

Multicast delegate broadcast when a receiving widget accepts the drop inside NativeOnDrop.

**Blueprint node:** Event On Drop (on UDragDropOperation)

**Gotcha:** Remember to call UWidgetBlueprintLibrary::DetectDragIfPressed() inside NativeOnMouseButtonDown, otherwise NativeOnDragDetected never fires.

```cpp
void UItemSlotWidget::NativeOnDragDetected(const FGeometry& InGeometry, const FPointerEvent& InMouseEvent, UDragDropOperation*& OutOperation)
{
    UItemDragDropOp* DragOp = NewObject<UItemDragDropOp>(this);
    DragOp->Payload = CurrentItem;
    DragOp->SourceSlotIndex = SlotIndex;
    DragOp->DefaultDragVisual = CreateWidget<UUserWidget>(GetOwningPlayer(), DragVisualClass);
    DragOp->Pivot = EDragPivot::CenterCenter;
    OutOperation = DragOp;
}
```

### OnDragCancelled

```cpp
FOnDragDropMulticast OnDragCancelled
```

Multicast delegate fired when the player releases the mouse over empty space or an invalid drop target—ideal for dropping an item onto the ground.

**Blueprint node:** Event On Drag Cancelled

**Gotcha:** Restore source slot opacity/visibility in OnDragCancelled so the item does not stay ghosted after a failed drag.

```cpp
bool UItemSlotWidget::NativeOnDrop(const FGeometry& InGeometry, const FDragDropEvent& InDragDropEvent, UDragDropOperation* InOperation)
{
    if (UItemDragDropOp* DragOp = Cast<UItemDragDropOp>(InOperation))
    {
        InventoryComp->ServerSwapSlots(DragOp->SourceSlotIndex, SlotIndex);
        return true;
    }
    return false;
}
```

### Drop

```cpp
virtual void Drop_Implementation(const FPointerEvent& PointerEvent)
```

Virtual hook invoked by Slate when the drag finishes on a valid drop target.

- `PointerEvent`: Mouse/pointer event at the moment of release.

**Blueprint node:** Override Drop

**Gotcha:** Make DefaultDragVisual HitTestInvisible so the ghost widget under the cursor never blocks the target slot underneath from receiving NativeOnDrop!

```cpp
DragVisual->SetVisibility(ESlateVisibility::HitTestInvisible);
DragOp->DefaultDragVisual = DragVisual;
```

### Dragged

```cpp
virtual void Dragged_Implementation(const FPointerEvent& PointerEvent)
```

Called continuously while the drag is in progress, allowing custom visual tilt, snapping, or cursor feedback.

- `PointerEvent`: Current pointer screen position and delta.

**Blueprint node:** Override Dragged

**Gotcha:** Keep Dragged_Implementation lightweight because it runs on every mouse-move event.

```cpp
FReply UItemSlotWidget::NativeOnMouseButtonDown(const FGeometry& InGeometry, const FPointerEvent& InMouseEvent)
{
    if (CurrentItem && InMouseEvent.IsMouseButtonDown(EKeys::LeftMouseButton))
    {
        return UWidgetBlueprintLibrary::DetectDragIfPressed(InMouseEvent, this, EKeys::LeftMouseButton).NativeReply;
    }
    return Super::NativeOnMouseButtonDown(InGeometry, InMouseEvent);
}
```
