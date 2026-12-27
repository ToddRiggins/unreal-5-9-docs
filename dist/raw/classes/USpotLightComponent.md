# USpotLightComponent — Unreal Engine 5.9 Class Reference

> Directional cone light component for flashlights, vehicle headlights, stage spotlights, and security searchlights.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SpotLightComponent.h"`
- **Category:** Rendering, Materials, Capture & Foliage
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USpotLightComponent/

## Overview

USpotLightComponent emits light within an adjustable inner and outer cone angle up to a configurable attenuation radius. Because its illumination is restricted to a cone frustum, it is cheaper to shadow-map than omnidirectional point lights and pairs naturally with volumetric fog shafts and IES light profiles.

**When to use:** Use USpotLightComponent for flashlights, car headlights, overhead streetlamps, security cones, or dramatic focused interior lighting.

## Key Properties

- `InnerConeAngle` (`float`): Half-angle in degrees inside which the spotlight shines at full brightness.
- `OuterConeAngle` (`float`): Half-angle in degrees where the spotlight edge smoothly falls off to zero.
- `AttenuationRadius` (`float`): Maximum reach of the spotlight in centimeters.

## Key Lifecycle Events

- `OnRegister()`: Registers the spotlight proxy with the scene renderer and Lumen/shadow systems.

## Core Functions

### SetInnerConeAngle

```cpp
void SetInnerConeAngle(float NewInnerConeAngle)
```

Adjusts the spotlight's full-intensity inner cone half-angle in degrees at runtime.

- `NewInnerConeAngle`: Angle in degrees (clamped to <= OuterConeAngle).

**Blueprint node:** Set Inner Cone Angle

**Gotcha:** Keep InnerConeAngle noticeably smaller than OuterConeAngle (e.g., 18° vs 32°) for a natural soft flashlight penumbra.

```cpp
FlashlightComp->SetInnerConeAngle(bIsFocusing ? 8.f : 18.f);
FlashlightComp->SetOuterConeAngle(bIsFocusing ? 16.f : 34.f);
```

### SetOuterConeAngle

```cpp
void SetOuterConeAngle(float NewOuterConeAngle)
```

Sets the outer cutoff half-angle in degrees (1°–80°) and updates the render thread proxy.

- `NewOuterConeAngle`: Outer half-angle in degrees.

**Blueprint node:** Set Outer Cone Angle

**Gotcha:** Wider outer cone angles reduce shadow map texel density; keep cones as tight as your art direction allows.

```cpp
Searchlight->SetOuterConeAngle(42.f);
Searchlight->SetLightColor(FLinearColor(1.f, 0.15f, 0.1f));
```

### SetIntensity

```cpp
void SetIntensity(float NewIntensity)
```

Changes the light brightness at runtime (in Candelas, Lumens, or Unitless depending on IntensityUnits).

- `NewIntensity`: New light intensity value.

**Blueprint node:** Set Intensity

**Gotcha:** Set Mobility to Movable (or Stationary) if you intend to change intensity or color at runtime; Static lights ignore runtime updates.

```cpp
const float Flicker = FMath::FRandRange(0.2f, 1.0f);
FlashlightComp->SetIntensity(BaseLumens * Flicker);
```

### SetAttenuationRadius

```cpp
void SetAttenuationRadius(float NewRadius)
```

Updates the maximum range of the spotlight in centimeters.

- `NewRadius`: New attenuation radius in cm.

**Blueprint node:** Set Attenuation Radius

**Gotcha:** Overlapping dozens of huge Movable spotlights kills GPU culling efficiency—keep AttenuationRadius tight to what the player can actually see.

```cpp
HeadlightLeft->SetAttenuationRadius(bHighBeams ? 6000.f : 2800.f);
HeadlightRight->SetAttenuationRadius(bHighBeams ? 6000.f : 2800.f);
```
