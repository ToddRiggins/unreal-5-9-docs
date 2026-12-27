# SPanel — Unreal Engine 5.9 Class Reference

> Base class for multi-child Slate layout containers that position and size arbitrary numbers of child slots.

- **Module:** `SlateCore` (`PublicDependencyModuleNames.Add("SlateCore");`)
- **Include:** `#include "Widgets/SPanel.h"`
- **Category:** Slate Core & UMG Layout Polish
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/SPanel/

## Overview

SPanel is the foundation of all multi-child layout widgets in Slate—including SOverlay, SVerticalBox, SHorizontalBox, and SGridPanel. Subclass SPanel when you need custom layout geometry like a radial weapon wheel, curved diegetic HUD bar, or masonry grid.

**When to use:** Subclass SPanel when standard box, grid, and overlay containers cannot express your custom child-arrangement math.

## Key Lifecycle Events

- `OnArrangeChildren(...)`: Computes exact position and size for every child slot inside AllottedGeometry.
- `PaintArrangedChildren(...)`: Paints each arranged child in order and returns the highest LayerId.

## Core Functions

### OnArrangeChildren

```cpp
virtual void OnArrangeChildren(const FGeometry& AllottedGeometry, FArrangedChildren& ArrangedChildren) const override
```

Calculates each child widget's local offset and size within the panel's allotted geometry.

- `AllottedGeometry`: Total space allocated to this panel.
- `ArrangedChildren`: Output list populated with ArrangedChildren.AddWidget().

**Blueprint node:** C++ only

**Gotcha:** Skip children with EVisibility::Collapsed when laying out slots so hidden items do not leave empty gaps.

```cpp
void SRadialWheelPanel::OnArrangeChildren(const FGeometry& AllottedGeometry, FArrangedChildren& ArrangedChildren) const
{
    const int32 Count = Children.Num();
    const FVector2D Center = AllottedGeometry.GetLocalSize() * 0.5f;
    for (int32 i = 0; i < Count; ++i)
    {
        const float Angle = (2.f * PI * i) / FMath::Max(Count, 1);
        const FVector2D Pos = Center + FVector2D(FMath::Cos(Angle), FMath::Sin(Angle)) * Radius;
        ArrangedChildren.AddWidget(AllottedGeometry.MakeChild(Children[i].GetWidget(), Pos - FVector2D(32.f), FVector2D(64.f)));
    }
}
```

### GetChildren

```cpp
virtual FChildren* GetChildren() override
```

Exposes the panel's TPanelChildren<FSlot> storage to Slate's layout, hit-testing, and paint passes.

**Blueprint node:** C++ only

**Gotcha:** Initialize TPanelChildren<FSlot> with Children(this) in your panel's constructor so parent pointers stay valid.

```cpp
virtual FChildren* GetChildren() override { return &Children; }
```

### PaintArrangedChildren

```cpp
int32 PaintArrangedChildren(const FPaintArgs& Args, const FArrangedChildren& ArrangedChildren, const FGeometry& AllottedGeometry, const FSlateRect& MyCullingRect, FSlateWindowElementList& OutDrawElements, int32 LayerId, const FWidgetStyle& InWidgetStyle, bool bParentEnabled) const
```

Helper that paints every child returned by OnArrangeChildren while respecting clipping and enabled state.

- `ArrangedChildren`: Children arranged for the current frame.
- `OutDrawElements`: Draw list to emit child elements into.
- `LayerId`: Starting layer ID.

**Blueprint node:** C++ only

**Gotcha:** Use PaintArrangedChildren inside OnPaint instead of manually looping children so culling and hit-test grids stay synchronized.

```cpp
FArrangedChildren Arranged(EVisibility::Visible);
ArrangeChildren(AllottedGeometry, Arranged);
return PaintArrangedChildren(Args, Arranged, AllottedGeometry, MyCullingRect, OutDrawElements, LayerId, InWidgetStyle, bParentEnabled);
```

### ComputeDesiredSize

```cpp
virtual FVector2D ComputeDesiredSize(float LayoutScaleMultiplier) const override
```

Computes the combined bounding size requested by the panel and its visible children.

- `LayoutScaleMultiplier`: Current DPI scale multiplier.

**Blueprint node:** C++ only

**Gotcha:** Call Child.GetWidget()->GetDesiredSize() rather than ComputeDesiredSize() directly so Slate's cached prepass size is reused.

```cpp
FVector2D SRadialWheelPanel::ComputeDesiredSize(float) const
{
    return FVector2D(Radius * 2.f + 64.f);
}
```
