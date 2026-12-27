# UCanvasPanel — Unreal Engine 5.9 Class Reference

> Absolute-positioned UMG layout panel with anchors, offsets, alignment, and Z-order — ideal for HUD overlays, minimaps, and floating damage numbers.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/CanvasPanel.h"`
- **Category:** CommonUI, Slate & Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanel/

## Overview

UCanvasPanel lets child widgets live at arbitrary anchored screen coordinates via UCanvasPanelSlot. While you should prefer UVerticalBox/UHorizontalBox/UOverlay for structured menus, UCanvasPanel is indispensable for HUD layers where elements pin to corners or track projected 3D world positions. Add "UMG" to Build.cs.

**When to use:** Use UCanvasPanel as your top-level HUD root or for dynamic screen-space markers (waypoints, floating health bars, damage numbers, draggable inventory windows).

## Key Properties

- `Slots` (`TArray<TObjectPtr<UPanelSlot>>`): Child UCanvasPanelSlot entries holding Anchors, Offsets, Alignment, AutoSize, and ZOrder.

## Key Lifecycle Events

- `AddChildToCanvas(UWidget* Content)`: Appends a child widget and returns its typed UCanvasPanelSlot* for immediate positioning.

## Core Functions

### AddChildToCanvas

```cpp
UCanvasPanelSlot* AddChildToCanvas(UWidget* Content)
```

Adds a dynamically created child widget to the Canvas Panel and returns its UCanvasPanelSlot so you can set position, size, and anchors.

- `Content`: Child UWidget created via CreateWidget() or WidgetTree->ConstructWidget().

**Blueprint node:** Add Child to Canvas

**Gotcha:** Always check the returned UCanvasPanelSlot* before calling SetPosition() or SetAutoSize(true).

```cpp
if (UDamageNumberWidget* DmgWidget = CreateWidget<UDamageNumberWidget>(GetOwningPlayer(), DamageNumberClass))
{
    if (UCanvasPanelSlot* Slot = HudCanvas->AddChildToCanvas(DmgWidget))
    {
        Slot->SetAutoSize(true);
        Slot->SetAlignment(FVector2D(0.5f, 0.5f));
        Slot->SetPosition(ScreenPos);
    }
}
```

### ClearChildren

```cpp
virtual void ClearChildren()
```

Removes all child widgets from the Canvas Panel at once.

**Blueprint node:** Clear Children

**Gotcha:** Use ClearChildren() when refreshing a radar or quest-marker overlay rather than manually tracking every child widget.

```cpp
WaypointCanvas->ClearChildren();
```

### RemoveChild

```cpp
bool RemoveChild(UWidget* Content)
```

Removes a specific child widget from the Canvas Panel.

- `Content`: The child widget to remove.

**Blueprint node:** Remove Child

**Gotcha:** You can also call Content->RemoveFromParent() directly on the child widget.

```cpp
WaypointCanvas->RemoveChild(CompletedMarkerWidget);
```

### GetChildrenCount

```cpp
int32 GetChildrenCount() const
```

Returns the number of active child widgets currently parented to this Canvas Panel.

**Blueprint node:** Get Children Count

**Gotcha:** Avoid nesting many Canvas Panels inside scrolling lists — each Canvas Panel adds layout overhead compared to UOverlay or UVerticalBox.

```cpp
if (DamageCanvas->GetChildrenCount() < 32)
{
    SpawnDamageNumber(Amount, WorldPos);
}
```
