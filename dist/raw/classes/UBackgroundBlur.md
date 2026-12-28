# UBackgroundBlur — Unreal Engine 5.9 Class Reference

> Container that blurs the scene behind it, giving menus a frosted-glass look.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/BackgroundBlur.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBackgroundBlur/

## Overview

UBackgroundBlur blurs whatever has already been rendered behind the widget, including the 3D scene and widgets drawn earlier. Its child content is drawn on top unblurred. Blur Strength and Blur Radius control the look, and Corner Radius rounds the blurred rectangle.

**When to use:** Use it behind pause menus, dialogue boxes, and modal popups to separate UI from a busy game scene.

## Key Properties

- `BlurStrength` (`float`): Strength of the blur applied behind the widget.
- `BlurRadius` (`int32`): Blur kernel radius in pixels (when not computed automatically).
- `bApplyAlphaToBlur` (`bool`): Modulate blur strength by the widget's alpha, useful for fades.
- `CornerRadius` (`FVector4`): Corner radii for a rounded blurred rectangle.
- `Padding` (`FMargin`): Padding between the blur area and its content.

## Core Functions

### SetBlurStrength

```cpp
void SetBlurStrength(float InStrength)
```

Sets the blur strength.

- `InStrength (float)`: New blur strength.

**Blueprint node:** Set Blur Strength

**Gotcha:** Blur is a post-process style pass and costs GPU time, especially at high radius.

```cpp
void UPauseMenuWidget::SetPauseFade(float Alpha)
{
    PauseBlur->SetRenderOpacity(Alpha);
    PauseBlur->SetBlurStrength(FMath::Lerp(0.f, 12.f, Alpha));
}
```

### SetBlurRadius

```cpp
void SetBlurRadius(int32 InBlurRadius)
```

Sets the blur radius in pixels.

- `InBlurRadius (int32)`: Kernel radius.

**Blueprint node:** Set Blur Radius

**Gotcha:** If Override Auto Radius Calculation is off, the radius is derived from strength.

```cpp
DialogBlur->SetBlurRadius(16);
```

### SetApplyAlphaToBlur

```cpp
void SetApplyAlphaToBlur(bool bInApplyAlphaToBlur)
```

Controls whether widget opacity also scales the blur strength.

- `bInApplyAlphaToBlur (bool)`: True to fade blur with alpha.

**Blueprint node:** Set Apply Alpha to Blur

**Gotcha:** Without this, fading opacity fades the content but the blur can stay at full strength.

```cpp
PauseBlur->SetApplyAlphaToBlur(true);
```
