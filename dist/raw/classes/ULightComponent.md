# ULightComponent — Unreal Engine 5.9 Class Reference

> Base component for all dynamic and static Unreal lights (Point, Spot, Rect, Directional) controlling intensity, color, temperature, and shadows.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/LightComponent.h"`
- **Category:** Systems, Rendering & Net
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULightComponent/

## Overview

ULightComponent is the shared parent of UPointLightComponent, USpotLightComponent, URectLightComponent, and UDirectionalLightComponent. In UE 5.9 with Lumen and Virtual Shadow Maps, adjusting light intensity, color, or temperature on Movable lights updates global illumination and reflections in real time.

**When to use:** Reference ULightComponent* when writing generic lighting controllers (flickering torches, alarm strobes, day/night cycles, power-outage switches) that work on any Point, Spot, Rect, or Directional light.

## Key Properties

- `Intensity` (`float`): Brightness in the light's configured units (Candelas, Lumens, or Lux for Directional lights).
- `LightColor` (`FColor`): sRGB tint color of emitted light.
- `bUseTemperature` (`uint8`): Enables physically-based Kelvin color temperature (e.g. 2700K warm bulb, 6500K daylight).

## Core Functions

### SetIntensity

```cpp
void SetIntensity(float NewIntensity)
```

Updates the light's brightness at runtime on Movable or Stationary lights.

- `NewIntensity`: New brightness value in the component's IntensityUnits.

**Blueprint node:** Set Intensity

**Gotcha:** Only works at runtime on Movable (and intensity-scaled Stationary) lights — Static lights are baked and ignore runtime changes.

```cpp
const float Noise = FMath::PerlinNoise1D(GetWorld()->GetTimeSeconds() * 14.f);
CeilingLight->SetIntensity(Noise > -0.15f ? 3200.f : 120.f);
```

### SetLightColor

```cpp
void SetLightColor(FLinearColor NewLightColor, bool bSRGB = true)
```

Changes the light's emitted color at runtime (for example, switching facility lights from white to red during an alert).

- `NewLightColor`: Target linear color.
- `bSRGB`: Converts to sRGB FColor internally when true (default).

**Blueprint node:** Set Light Color

**Gotcha:** With Lumen enabled, changing a light's color automatically tints bounced indirect lighting across nearby walls and floors.

```cpp
void AAlarmLight::SetAlertMode(bool bAlert)
{
    LightComp->SetLightColor(bAlert ? FLinearColor(1.f, 0.08f, 0.05f) : FLinearColor(0.95f, 0.97f, 1.f));
}
```

### SetTemperature

```cpp
void SetTemperature(float NewTemperature)
```

Sets physically-based Kelvin color temperature (requires bUseTemperature = true) — e.g. 1900K candlelight, 3200K tungsten, 6500K daylight.

- `NewTemperature`: Color temperature in Kelvin (typical range 1700–12000).

**Blueprint node:** Set Temperature

**Gotcha:** Enable bUseTemperature = true on the light component, otherwise SetTemperature has no visible effect.

```cpp
SunLightComp->SetUseTemperature(true);
SunLightComp->SetTemperature(FMath::Lerp(2800.f, 6200.f, NoonAlpha));
```

### SetCastShadows

```cpp
void SetCastShadows(bool bNewValue)
```

Toggles shadow casting on or off dynamically (useful for performance scaling or non-essential fill lights).

- `bNewValue`: True to cast shadows; false to disable shadow maps for this light.

**Blueprint node:** Set Cast Shadows

**Gotcha:** Turning off CastShadows on small accent/fill lights is one of the highest-impact GPU optimizations with Virtual Shadow Maps.

```cpp
AccentLightComp->SetCastShadows(bIsNearPlayer);
```
