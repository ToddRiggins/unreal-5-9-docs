# SWidget — Unreal Engine 5.9 Class Reference

> Abstract C++ root base class for every UI element in Unreal's Slate framework, underlying both the Unreal Editor and all UMG runtime widgets.

- **Module:** `SlateCore` (`PublicDependencyModuleNames.Add("SlateCore");`)
- **Include:** `#include "Widgets/SWidget.h"`
- **Category:** Slate Core & UMG Layout Polish
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/SWidget/

## Overview

Every UMG UWidget wraps an underlying Slate SWidget via TakeWidget(). Understanding SWidget is essential when you need custom editor tools, ultra-low-overhead HUD rendering, direct keyboard focus routing, or custom Slate paint and input handling.

**When to use:** Use SWidget pointers (TSharedRef<SWidget> / TSharedPtr<SWidget>) when building Slate editor extensions, custom UMG wrappers, or setting viewport focus directly.

## Key Lifecycle Events

- `OnPaint(...)`: Draws geometry, brushes, and child widgets into the Slate draw element list.
- `ComputeDesiredSize(float)`: Returns the preferred 2D layout size of the widget before parent slot arrangement.

## Core Functions

### SetVisibility

```cpp
virtual void SetVisibility(TAttribute<EVisibility> InVisibility)
```

Controls whether the Slate widget is visible, collapsed, hidden, or hit-test invisible.

- `InVisibility`: Static EVisibility value or dynamic attribute delegate.

**Blueprint node:** Set Visibility (via UWidget)

**Gotcha:** Use EVisibility::SelfHitTestInvisible for overlay containers so mouse clicks pass through empty areas to buttons underneath.

```cpp
MySlateWidget->SetVisibility(bShowOverlay ? EVisibility::SelfHitTestInvisible : EVisibility::Collapsed);
```

### SetEnabled

```cpp
void SetEnabled(TAttribute<bool> InEnabledState)
```

Enables or disables user interaction on this Slate widget and its children.

- `InEnabledState`: Boolean or TAttribute<bool> controlling interactive state.

**Blueprint node:** Set Is Enabled (via UWidget)

**Gotcha:** Prefer passing a boolean directly when state changes infrequently rather than polling a lambda every frame.

```cpp
ConfirmButton->SetEnabled(!bIsSaving);
```

### GetCachedGeometry

```cpp
const FGeometry& GetCachedGeometry() const
```

Returns the last painted screen-space and local-space geometry for hit testing and coordinate conversion.

**Blueprint node:** Get Cached Geometry (via UWidget)

**Gotcha:** GetCachedGeometry() is zeroed until after the widget's first layout pass; do not read its size immediately inside Construct().

```cpp
const FVector2D LocalSize = MySlateWidget->GetCachedGeometry().GetLocalSize();
```

### Invalidate

```cpp
void Invalidate(EInvalidateWidgetReason InvalidateReason)
```

Notifies Slate's invalidation cache that this widget needs a layout, paint, or volatility refresh.

- `InvalidateReason`: Flags such as EInvalidateWidgetReason::Paint or EInvalidateWidgetReason::Layout.

**Blueprint node:** Invalidate Layout and Volatility (via UWidget)

**Gotcha:** Use EInvalidateWidgetReason::Paint instead of Layout whenever only colors or shader parameters change—it avoids expensive tree re-layout.

```cpp
RadarWidget->Invalidate(EInvalidateWidgetReason::Paint);
```
