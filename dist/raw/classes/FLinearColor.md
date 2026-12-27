# FLinearColor — Unreal Engine 5.9 Class Reference

> 32-bit floating-point linear-space RGBA color used by materials, lights, Niagara VFX, and UMG widgets (supports HDR values > 1.0).

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Math/Color.h"`
- **Category:** Core C++ Objects, Math & Utility Structs
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FLinearColor/

## Overview

FLinearColor stores four 32-bit floats (R, G, B, A) in physically linear color space rather than sRGB gamma space. Because its components are unbounded floats, it supports HDR emissive intensities (e.g., FLinearColor(10.f, 2.f, 0.5f) for glowing neon) and blends accurately in lighting and shader math.

**When to use:** Use FLinearColor for Material vector parameters, light colors, UMG tints, and HDR glow; use FColor (8-bit sRGB) for compact textures and debug draw calls.

## Key Properties

- `R, G, B, A` (`float`): Linear RGBA channels (0.0–1.0 for standard colors; > 1.0 for HDR emissive).
- `White / Red / Green / Blue / Transparent` (`static const FLinearColor`): Built-in linear color constants.

## Core Functions

### LerpUsingHSV

```cpp
static FLinearColor LerpUsingHSV(const FLinearColor& From, const FLinearColor& To, const float Progress)
```

Interpolates smoothly between two colors in HSV space so health bars and elemental shifts stay vibrant instead of passing through muddy gray.

- `From`: Starting linear color.
- `To`: Target linear color.
- `Progress`: Blend factor in [0, 1].

**Blueprint node:** Linear Color Lerp (Using HSV)

**Gotcha:** Use FMath::Lerp(A, B, Alpha) for RGB blending and LerpUsingHSV when transitioning across hues (like green -> yellow -> red health bars).

```cpp
const FLinearColor BarColor = FLinearColor::LerpUsingHSV(FLinearColor::Red, FLinearColor::Green, HealthRatio);
HealthBar->SetFillColorAndOpacity(BarColor);
```

### ToFColor

```cpp
FColor ToFColor(const bool bSRGB) const
```

Converts this linear float color into an 8-bit FColor (with optional linear-to-sRGB gamma encoding).

- `bSRGB`: Pass true for display/UI/debug colors, false for raw data textures like masks or normals.

**Blueprint node:** To Color (sRGB)

**Gotcha:** Passing bSRGB = false for UI or debug lines makes colors look noticeably too dark.

```cpp
DrawDebugSphere(GetWorld(), ImpactPoint, 25.f, 12, ShieldTint.ToFColor(true), false, 2.f);
```

### FromSRGBColor

```cpp
static FLinearColor FromSRGBColor(const FColor& Color)
```

Converts an 8-bit sRGB FColor (or hex color via FColor::FromHex) accurately into linear space.

- `Color`: 8-bit sRGB FColor input.

**Blueprint node:** Conv Color to LinearColor

**Gotcha:** Never construct FLinearColor(FColor) directly if you want sRGB conversion—use FLinearColor::FromSRGBColor(FColor::FromHex("#00E5FF")).

```cpp
const FLinearColor CyanAccent = FLinearColor::FromSRGBColor(FColor::FromHex(TEXT("#00E5FF")));
DynamicMat->SetVectorParameterValue(FName("EmissiveColor"), CyanAccent * 4.0f);
```

### CopyWithNewOpacity

```cpp
FLinearColor CopyWithNewOpacity(float NewOpacicty) const
```

Returns a copy of this color with its Alpha channel replaced, leaving RGB untouched.

- `NewOpacicty`: New alpha value (0.0 = transparent, 1.0 = opaque).

**Blueprint node:** Make Linear Color

**Gotcha:** Handy one-liner for fading HUD elements without creating temporary variables.

```cpp
ReticleImage->SetColorAndOpacity(BaseReticleColor.CopyWithNewOpacity(FadeAlpha));
```
