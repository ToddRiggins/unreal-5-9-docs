# UWidgetLayoutLibrary — Unreal Engine 5.9 Class Reference

> Static helpers for viewport size and scale, mouse position, DPI, and projecting world locations to widget positions.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Blueprint/WidgetLayoutLibrary.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetLayoutLibrary/

## Overview

UWidgetLayoutLibrary collects common UI layout queries: viewport size and scale, mouse position on the viewport, slot accessors (Canvas, Grid, Horizontal Box, Vertical Box, Overlay, and others), and ProjectWorldLocationToWidgetPosition, which converts a 3D world location into a 2D position on the player's screen widget space. That projection is the standard way to place floating nameplates, damage numbers, and objective markers.

**When to use:** Use it to position widgets over actors in the world, to read viewport size for responsive layouts, or to get slot objects in C++.

## Core Functions

### ProjectWorldLocationToWidgetPosition

```cpp
static bool ProjectWorldLocationToWidgetPosition(APlayerController* PlayerController, FVector WorldLocation, FVector2D& ScreenPosition, bool bPlayerViewportRelative)
```

Projects a world location to a widget-space screen position, accounting for DPI scale.

- `PlayerController (APlayerController*)`: The local player controller.
- `WorldLocation (FVector)`: World position to project.
- `ScreenPosition (FVector2D&)`: Receives the widget-space position.
- `bPlayerViewportRelative (bool)`: Make the result relative to the player viewport.

**Blueprint node:** Project World Location to Widget Position

**Gotcha:** Returns false when the location is behind the camera. Hide the marker in that case.

```cpp
#include "Blueprint/WidgetLayoutLibrary.h"
#include "Components/CanvasPanelSlot.h"

FVector2D ScreenPos;
const FVector HeadLocation = Enemy->GetActorLocation() + FVector(0, 0, 110);
if (UWidgetLayoutLibrary::ProjectWorldLocationToWidgetPosition(PC, HeadLocation, ScreenPos, false))
{
    Nameplate->SetVisibility(ESlateVisibility::HitTestInvisible);
    if (UCanvasPanelSlot* CanvasSlot = Cast<UCanvasPanelSlot>(Nameplate->Slot))
    {
        CanvasSlot->SetPosition(ScreenPos);
    }
}
else
{
    Nameplate->SetVisibility(ESlateVisibility::Collapsed);
}
```

### GetViewportScale

```cpp
static float GetViewportScale(const UObject* WorldContextObject)
```

Returns the current DPI scale applied to the viewport UI.

- `WorldContextObject (const UObject*)`: Any object that can find the world.

**Blueprint node:** Get Viewport Scale

**Gotcha:** Pixel positions and widget (slate unit) positions differ by this scale.

```cpp
const float Scale = UWidgetLayoutLibrary::GetViewportScale(this);
const float WidgetUnits = PixelDistance / FMath::Max(Scale, KINDA_SMALL_NUMBER);
```

### GetViewportSize

```cpp
static FVector2D GetViewportSize(UObject* WorldContextObject)
```

Returns the viewport size in pixels.

- `WorldContextObject (UObject*)`: Any object that can find the world.

**Blueprint node:** Get Viewport Size

**Gotcha:** In split-screen, this is the full viewport, not the player's sub-rectangle.

```cpp
const FVector2D Size = UWidgetLayoutLibrary::GetViewportSize(this);
const bool bUltrawide = Size.Y > 0.f && (Size.X / Size.Y) > 2.0f;
```

### SlotAsCanvasSlot

```cpp
static UCanvasPanelSlot* SlotAsCanvasSlot(UWidget* Widget)
```

Returns the widget's slot as a canvas panel slot, or nullptr if it is not in a canvas panel.

- `Widget (UWidget*)`: Widget whose slot you want.

**Blueprint node:** Slot as Canvas Slot

**Gotcha:** Only works when the widget's parent is a Canvas Panel.

```cpp
if (UCanvasPanelSlot* CanvasSlot = UWidgetLayoutLibrary::SlotAsCanvasSlot(Crosshair))
{
    CanvasSlot->SetPosition(FVector2D(0.f, RecoilOffset));
}
```
