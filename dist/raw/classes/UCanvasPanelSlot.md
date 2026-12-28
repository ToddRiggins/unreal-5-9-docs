# UCanvasPanelSlot — Unreal Engine 5.9 Class Reference

> Layout slot for any widget inside a UCanvasPanel—controls Anchors, Alignment, Position, Size, AutoSize, and ZOrder.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/CanvasPanelSlot.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanelSlot/

## Overview

In UMG, widgets do not store their own screen coordinates—their parent panel's Slot does. Whenever you place a widget inside a UCanvasPanel, Unreal creates a UCanvasPanelSlot that defines where the widget pins to the viewport (Anchors), which point on the widget sits at that pin (Alignment), its pixel offset (Position), dimensions (Size), and draw order (ZOrder).

**When to use:** Use UCanvasPanelSlot whenever you need to reposition, resize, re-anchor, or change the Z-order of a HUD element inside a UCanvasPanel at runtime.

## Key Properties

- `LayoutData` (`FAnchorData`): Combined offsets, anchors, and alignment struct for the slot.
- `bAutoSize` (`bool`): When true, the slot sizes itself automatically to the child widget's desired size.
- `ZOrder` (`int32`): Higher values render on top of sibling widgets in the same UCanvasPanel.

## Core Functions

### SetAnchors

```cpp
void SetAnchors(FAnchors InAnchors)
```

Sets the minimum and maximum normalized anchor points (0..1) relative to the parent Canvas Panel.

- `InAnchors`: Normalized anchor range: FAnchors(0.5f, 0.5f) pins to center; FAnchors(1.f, 0.f) pins to top-right.

**Blueprint node:** Set Anchors

**Gotcha:** If Min and Max anchors differ (stretch anchor), Position/Size act as Left/Top/Right/Bottom margin offsets instead of X/Y/Width/Height.

```cpp
if (UCanvasPanelSlot* CardSlot = Cast<UCanvasPanelSlot>(ScoreCardBorder->Slot))
{
    CardSlot->SetAnchors(FAnchors(1.f, 0.f));
    CardSlot->SetAlignment(FVector2D(1.f, 0.f));
    CardSlot->SetPosition(FVector2D(-24.f, 24.f));
    CardSlot->SetAutoSize(true);
}
```

### SetAlignment

```cpp
void SetAlignment(FVector2D InAlignment)
```

Sets the pivot point on the widget (0,0 = top-left, 0.5,0.5 = center, 1,0 = top-right) that lines up with its Position.

- `InAlignment`: Normalized pivot vector on the child widget.

**Blueprint node:** Set Alignment

**Gotcha:** Centering a modal requires BOTH Anchors(0.5, 0.5) AND Alignment(0.5, 0.5)—forgetting Alignment shifts the modal down and to the right.

```cpp
if (UCanvasPanelSlot* ModalSlot = Cast<UCanvasPanelSlot>(PauseCard->Slot))
{
    ModalSlot->SetAnchors(FAnchors(0.5f, 0.5f));
    ModalSlot->SetAlignment(FVector2D(0.5f, 0.5f));
    ModalSlot->SetPosition(FVector2D::ZeroVector);
}
```

### SetPosition

```cpp
void SetPosition(FVector2D InPosition)
```

Moves the widget's pixel offset relative to its anchor point.

- `InPosition`: X/Y offset in Slate units (DPI-scaled pixels).

**Blueprint node:** Set Position

**Gotcha:** For frequent per-frame animations (like floating damage numbers), prefer SetRenderTranslation() on the widget instead of mutating Canvas Slot layout every tick.

```cpp
if (UCanvasPanelSlot* BannerSlot = Cast<UCanvasPanelSlot>(BannerWidget->Slot))
{
    BannerSlot->SetPosition(FVector2D(0.f, 32.f));
}
```

### SetZOrder

```cpp
void SetZOrder(int32 InZOrder)
```

Changes the draw layer order of this widget relative to sibling widgets in the same Canvas Panel.

- `InZOrder`: Integer draw priority; higher renders in front.

**Blueprint node:** Set ZOrder

**Gotcha:** ZOrder only compares siblings inside the same UCanvasPanel—it does not cross into other panels or separate viewport widgets.

```cpp
if (UCanvasPanelSlot* OverlaySlot = Cast<UCanvasPanelSlot>(GameOverOverlay->Slot))
{
    OverlaySlot->SetZOrder(100);
}
```
