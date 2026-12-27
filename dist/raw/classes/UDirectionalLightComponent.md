# UDirectionalLightComponent — Unreal Engine 5.9 Class Reference

> Infinite-distance parallel light source representing the sun or moon — drives Lumen GI, Virtual Shadow Maps, Sky Atmosphere, and Volumetric Clouds.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/DirectionalLightComponent.h"`
- **Category:** Lighting, Sky & Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDirectionalLightComponent/

## Overview

UDirectionalLightComponent powers the primary sun/moon light inside ADirectionalLight. Its rotation controls sun angle and shadow direction across the entire world, while bAtmosphereSunLight links it directly to USkyAtmosphereComponent and UVolumetricCloudComponent for physically accurate sunrise, noon, and sunset lighting in UE 5.9.

**When to use:** Use UDirectionalLightComponent to drive dynamic time-of-day sun/moon rotation, weather darkening, eclipse events, or real-time shadow quality tuning.

## Key Properties

- `bAtmosphereSunLight` (`bool`): Links this directional light to USkyAtmosphereComponent so rotating it changes sky color automatically.
- `AtmosphereSunLightIndex` (`int32`): 0 for primary Sun, 1 for secondary Moon/second sun.
- `LightSourceAngle` (`float`): Angular diameter of the sun disk in degrees (higher values produce softer shadows).
- `DynamicShadowDistanceMovableLight` (`float`): Cascade shadow distance (cm) when using CSM instead of Virtual Shadow Maps.

## Core Functions

### SetLightColor

```cpp
void SetLightColor(FLinearColor NewLightColor, bool bSRGB = true)
```

Changes the sun/moon light color at runtime (inherited from ULightComponent).

- `NewLightColor`: Linear RGB color of the light.
- `bSRGB`: Whether to apply sRGB gamma conversion.

**Blueprint node:** Set Light Color

**Gotcha:** When bAtmosphereSunLight is true, Sky Atmosphere already tints sunlight at low angles — use subtle color shifts or Temperature instead of heavy orange tints.

```cpp
const float SunPitch = FMath::Lerp(-15.f, -165.f, DayAlpha);
SunLightComp->SetWorldRotation(FRotator(SunPitch, 35.f, 0.f));
SunLightComp->SetIntensity(bIsDaytime ? 10.f : 0.2f);
```

### SetAtmosphereSunLight

```cpp
void SetAtmosphereSunLight(bool bNewValue)
```

Enables or disables coupling between this directional light and the world's Sky Atmosphere.

- `bNewValue`: True to drive Sky Atmosphere scattering from this light.

**Blueprint node:** Set Atmosphere Sun Light

**Gotcha:** Only two directional lights (AtmosphereSunLightIndex 0 and 1) can drive Sky Atmosphere simultaneously.

```cpp
SunLightComp->SetAtmosphereSunLight(false);
MoonLightComp->SetAtmosphereSunLight(true);
```

### SetDynamicShadowCascades

```cpp
void SetDynamicShadowCascades(int32 NewValue)
```

Adjusts the number of Cascaded Shadow Map splits when CSM is active.

- `NewValue`: Number of cascades (typically 1–4).

**Blueprint node:** Set Dynamic Shadow Cascades

**Gotcha:** When Virtual Shadow Maps (VSM) are enabled (UE 5.9 default with Nanite/Lumen), VSM replaces CSM automatically.

```cpp
SunLightComp->SetDynamicShadowCascades(2);
```
