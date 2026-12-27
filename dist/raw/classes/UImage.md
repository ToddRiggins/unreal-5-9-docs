# UImage — Unreal Engine 5.9 Class Reference

> Core UMG visual widget for displaying textures, UI materials, animated cooldown shaders, reticles, and solid-color tints.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/Image.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UImage/

## Overview

UImage draws an FSlateBrush backed by a UTexture2D, UMaterialInterface (UI domain), or dynamic UMaterialInstanceDynamic. It is the workhorse of every Unreal HUD—powering item icons, radial cooldown meters, minimaps, crosshairs, and animated glitch/scanline overlays.

**When to use:** Use UImage for any icon, portrait, minimap render target, reticle, or shader-driven HUD graphic.

## Key Properties

- `Brush` (`FSlateBrush`): Slate brush storing the texture/material resource, draw mode (Image/Box/Border), and image size.
- `ColorAndOpacity` (`FLinearColor`): Tint and alpha multiplier applied to the rendered image.

## Core Functions

### SetBrushFromTexture

```cpp
virtual void SetBrushFromTexture(UTexture2D* Texture, bool bMatchSize = false)
```

Assigns a loaded UTexture2D to the image brush, optionally resizing the brush to match the texture's pixel dimensions.

- `Texture`: UTexture2D to display.
- `bMatchSize`: If true, sets Brush.ImageSize to the texture's width/height.

**Blueprint node:** Set Brush from Texture

**Gotcha:** For large icon libraries, prefer SetBrushFromSoftTexture(TSoftObjectPtr<UTexture2D>) so icons stream asynchronously instead of hitching when opening an inventory.

```cpp
if (WeaponIconImage && WeaponData)
{
    WeaponIconImage->SetBrushFromSoftTexture(WeaponData->IconTexture, false);
}
```

### GetDynamicMaterial

```cpp
UMaterialInstanceDynamic* GetDynamicMaterial()
```

Returns (or lazily creates) a UMaterialInstanceDynamic for the UI Material currently assigned to this UImage.

**Blueprint node:** Get Dynamic Material

**Gotcha:** Returns nullptr if the brush uses a plain UTexture2D instead of a Material! Make sure your Material's Material Domain is set to User Interface.

```cpp
if (UMaterialInstanceDynamic* CooldownMID = CooldownOverlayImage->GetDynamicMaterial())
{
    CooldownMID->SetScalarParameterValue(FName("Percent"), RemainingRatio);
}
```

### SetColorAndOpacity

```cpp
void SetColorAndOpacity(FLinearColor InColorAndOpacity)
```

Updates the image's linear RGB tint and opacity without modifying its brush resource.

- `InColorAndOpacity`: New tint and alpha value.

**Blueprint node:** Set Color and Opacity

**Gotcha:** Updating ColorAndOpacity is super cheap—prefer it over swapping materials for simple hover/disabled/damage flashes.

```cpp
AbilityIcon->SetColorAndOpacity(bOnCooldown ? FLinearColor(0.35f, 0.35f, 0.35f, 0.8f) : FLinearColor::White);
```

### SetBrushFromMaterial

```cpp
virtual void SetBrushFromMaterial(UMaterialInterface* Material)
```

Replaces the image's brush resource with a UI Material (such as a live RenderTarget material for a minimap or 3D portrait).

- `Material`: UI-domain material or dynamic material instance.

**Blueprint node:** Set Brush from Material

**Gotcha:** Remember to preserve desired ImageSize if the brush was previously empty.

```cpp
MinimapImage->SetBrushFromMaterial(MinimapDynamicMaterial);
```
