# UBorder — Unreal Engine 5.9 Class Reference

> Single-child styled container that draws a tinted background brush and inner padding around HUD cards, banners, and modal panels.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/Border.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBorder/

## Overview

UBorder wraps one child widget (often a UVerticalBox or UHorizontalBox) and paints a configurable FSlateBrush background behind it—solid color, rounded box, 9-slice frame, or texture—along with inner padding and content tinting. It is the workhorse building block for dark translucent HUD cards, full-screen dimmed modal backdrops, and highlighted selection frames.

**When to use:** Use UBorder whenever you need a styled card background, inner padding around a box layout, or a full-screen translucent backdrop behind a pause or game-over menu.

## Key Properties

- `BrushColor` (`FLinearColor`): Tint color multiplied onto the background brush.
- `Padding` (`FMargin`): Inner spacing between the border edge and its child widget.
- `ContentColorAndOpacity` (`FLinearColor`): Color and alpha multiplier applied to the child widget inside the border.

## Core Functions

### SetBrushColor

```cpp
void SetBrushColor(FLinearColor InBrushColor)
```

Updates the background tint color of the border at runtime.

- `InBrushColor`: Linear RGBA color for the background brush.

**Blueprint node:** Set Brush Color

**Gotcha:** SetBrushColor multiplies against the Background brush's own tint—if the brush image is black or alpha 0, changing BrushColor won't make it visible.

```cpp
ScoreCardBorder->SetBrushColor(bIsTetrisClear
    ? FLinearColor(0.95f, 0.72f, 0.12f, 0.92f)
    : FLinearColor(0.06f, 0.08f, 0.14f, 0.85f));
```

### SetPadding

```cpp
void SetPadding(FMargin InPadding)
```

Sets the inner margin between the border's background edges and its child widget.

- `InPadding`: FMargin(Uniform), FMargin(Horiz, Vert), or FMargin(Left, Top, Right, Bottom).

**Blueprint node:** Set Padding

**Gotcha:** Padding lives on the UBorder itself, whereas outer spacing from siblings lives on the UBorder's parent Slot.

```cpp
HudCardBorder->SetPadding(FMargin(20.f, 16.f));
```

### SetContentColorAndOpacity

```cpp
void SetContentColorAndOpacity(FLinearColor InContentColorAndOpacity)
```

Tints or fades the child content inside the border without altering the border background itself.

- `InContentColorAndOpacity`: Linear RGBA multiplier applied to child widgets.

**Blueprint node:** Set Content Color and Opacity

**Gotcha:** To fade both the border and its children together, call SetRenderOpacity() on the UBorder instead.

```cpp
HudCardBorder->SetContentColorAndOpacity(bPaused
    ? FLinearColor(1.f, 1.f, 1.f, 0.45f)
    : FLinearColor::White);
```

### SetBrushFromTexture

```cpp
void SetBrushFromTexture(UTexture2D* Texture)
```

Assigns a Texture2D as the border's background image at runtime.

- `Texture`: Texture asset to render behind the child widget.

**Blueprint node:** Set Brush from Texture

**Gotcha:** For rounded corners without stretching artifacts, configure a Rounded Box or 9-slice Box draw-as mode in the FSlateBrush.

```cpp
if (ModeFrameTexture)
{
    PanelBorder->SetBrushFromTexture(ModeFrameTexture);
}
```
