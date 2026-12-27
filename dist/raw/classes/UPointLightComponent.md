# UPointLightComponent — Unreal Engine 5.9 Class Reference

> Omnidirectional local light (torches, lamps, explosions, muzzle flashes, glowing pickups) with physically based falloff and MegaLights support in UE 5.9.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/PointLightComponent.h"`
- **Category:** Lighting, Sky & Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPointLightComponent/

## Overview

UPointLightComponent emits light equally in all directions up to AttenuationRadius, using inverse-squared physical falloff by default (measured in Candelas or Lumens). In UE 5.9 with MegaLights enabled, you can place hundreds of shadow-casting dynamic point lights in a scene at interactive frame rates.

**When to use:** Use UPointLightComponent for lamps, campfires, magic spells, explosion flashes, console indicator glows, and interior fill lights.

## Key Properties

- `AttenuationRadius` (`float`): Maximum reach (cm) of the light; keep as tight as visually possible for best GPU culling.
- `SourceRadius` (`float`): Physical bulb radius (cm) controlling specular highlight size and soft shadow penumbra.
- `bUseInverseSquaredFalloff` (`bool`): Uses physically accurate inverse-square falloff (recommended for Lumen/PBR).

## Core Functions

### SetAttenuationRadius

```cpp
void SetAttenuationRadius(float NewRadius)
```

Updates the maximum influence radius (cm) of the point light at runtime.

- `NewRadius`: New radius in centimeters.

**Blueprint node:** Set Attenuation Radius

**Gotcha:** Overlapping dozens of huge AttenuationRadius lights hurts non-MegaLights shadow/tiled-lighting performance — tighten radii tightly around rooms.

```cpp
const float Noise = FMath::PerlinNoise1D(GetWorld()->GetTimeSeconds() * 6.5f);
TorchLight->SetIntensity(3500.f + Noise * 900.f);
TorchLight->SetAttenuationRadius(650.f + Noise * 40.f);
```

### SetSourceRadius

```cpp
void SetSourceRadius(float bNewValue)
```

Changes the virtual light-bulb radius to soften specular reflections and area shadows.

- `bNewValue`: Bulb radius in cm (0 = sharp pinpoint).

**Blueprint node:** Set Source Radius

**Gotcha:** Ensure SourceRadius stays strictly smaller than AttenuationRadius and does not clip into nearby walls.

```cpp
LanternLight->SetSourceRadius(18.f);
```

### SetLightFalloffExponent

```cpp
void SetLightFalloffExponent(float NewLightFalloffExponent)
```

Controls non-physical falloff steepness when bUseInverseSquaredFalloff is false.

- `NewLightFalloffExponent`: Falloff exponent (higher = sharper dropoff near edges).

**Blueprint node:** Set Light Falloff Exponent

**Gotcha:** Has no effect while bUseInverseSquaredFalloff is true.

```cpp
PickupLight->bUseInverseSquaredFalloff = false;
PickupLight->SetLightFalloffExponent(4.0f);
```
