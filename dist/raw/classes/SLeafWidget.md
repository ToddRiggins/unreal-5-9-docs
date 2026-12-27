# SLeafWidget — Unreal Engine 5.9 Class Reference

> Base class for childless Slate widgets that draw custom visuals directly via OnPaint without managing child slots.

- **Module:** `SlateCore` (`PublicDependencyModuleNames.Add("SlateCore");`)
- **Include:** `#include "Widgets/SLeafWidget.h"`
- **Category:** Slate Core & UMG Layout Polish
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/SLeafWidget/

## Overview

SLeafWidget is the cleanest base class for custom 2D HUD graphics like minimaps, health arcs, compasses, custom crosshairs, or node-graph wires. Because it has no child widgets, you only implement OnPaint() and ComputeDesiredSize().

**When to use:** Subclass SLeafWidget whenever you need custom high-performance 2D Slate rendering that you can also wrap inside a UMG UWidget.

## Key Lifecycle Events

- `OnPaint(...)`: Emits FSlateDrawElement calls (lines, boxes, splines, text) directly to the GPU batcher.
- `ComputeDesiredSize(float)`: Returns the widget's preferred pixel dimensions.

## Core Functions

### OnPaint

```cpp
virtual int32 OnPaint(const FPaintArgs& Args, const FGeometry& AllottedGeometry, const FSlateRect& MyCullingRect, FSlateWindowElementList& OutDrawElements, int32 LayerId, const FWidgetStyle& InWidgetStyle, bool bParentEnabled) const override
```

Draws custom 2D shapes, lines, or brushes directly into Slate's batched render list.

- `AllottedGeometry`: Allocated size and transform for this widget.
- `OutDrawElements`: Batch list receiving FSlateDrawElement::MakeLines / MakeBox calls.
- `LayerId`: Current Z-order layer index; return the highest layer used.

**Blueprint node:** C++ only (expose via a UWidget wrapper)

**Gotcha:** Never allocate heavy objects or load assets inside OnPaint()—it runs every frame on the game thread.

```cpp
int32 SCustomCrosshair::OnPaint(const FPaintArgs& Args, const FGeometry& AllottedGeometry, const FSlateRect& MyCullingRect, FSlateWindowElementList& OutDrawElements, int32 LayerId, const FWidgetStyle& InWidgetStyle, bool bParentEnabled) const
{
    const FVector2D Center = AllottedGeometry.GetLocalSize() * 0.5f;
    const TArray<FVector2D> Horiz = { Center - FVector2D(10.f, 0.f), Center + FVector2D(10.f, 0.f) };
    FSlateDrawElement::MakeLines(OutDrawElements, LayerId, AllottedGeometry.ToPaintGeometry(), Horiz, ESlateDrawEffect::None, FLinearColor::White, true, 2.0f);
    return LayerId;
}
```

### ComputeDesiredSize

```cpp
virtual FVector2D ComputeDesiredSize(float LayoutScaleMultiplier) const override
```

Returns the intrinsic preferred width and height of the leaf widget in Slate units.

- `LayoutScaleMultiplier`: Current DPI scale multiplier.

**Blueprint node:** C++ only

**Gotcha:** Return unscaled Slate units (e.g. 128x128), not pre-multiplied DPI pixels—Slate applies DPI scaling automatically.

```cpp
FVector2D SCustomCrosshair::ComputeDesiredSize(float) const
{
    return FVector2D(64.0f, 64.0f);
}
```

### GetChildren

```cpp
virtual FChildren* GetChildren() override
```

Returns FNoChildren::GetNoChildrenInstance() since leaf widgets never own child widgets.

**Blueprint node:** C++ only

**Gotcha:** If you later decide your widget needs child widgets, switch the parent class from SLeafWidget to SCompoundWidget.

```cpp
check(MyLeafWidget->GetChildren()->Num() == 0);
```

### OnArrangeChildren

```cpp
virtual void OnArrangeChildren(const FGeometry& AllottedGeometry, FArrangedChildren& ArrangedChildren) const override
```

No-op override inherited from SWidget because leaf widgets have no child slots to arrange.

- `AllottedGeometry`: Parent-assigned geometry.
- `ArrangedChildren`: Output list of arranged child geometries.

**Blueprint node:** C++ only

**Gotcha:** You never need to override OnArrangeChildren on an SLeafWidget.

```cpp
class SCustomCrosshair : public SLeafWidget
{
public:
    SLATE_BEGIN_ARGS(SCustomCrosshair) {}
    SLATE_END_ARGS()
    void Construct(const FArguments& InArgs) {}
    virtual int32 OnPaint(const FPaintArgs&, const FGeometry&, const FSlateRect&, FSlateWindowElementList&, int32, const FWidgetStyle&, bool) const override;
    virtual FVector2D ComputeDesiredSize(float) const override;
};
```
