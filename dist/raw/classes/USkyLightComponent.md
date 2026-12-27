# USkyLightComponent — Unreal Engine 5.9 Class Reference

> Captures the sky, clouds, and distant horizon into ambient diffuse lighting and reflections so shadowed areas receive natural sky fill.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SkyLightComponent.h"`
- **Category:** Lighting, Sky & Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USkyLightComponent/

## Overview

USkyLightComponent illuminates shadowed areas with ambient light from the sky dome. With bRealTimeCapture = true (standard in UE 5.9 alongside Lumen and USkyAtmosphereComponent), it continuously captures dynamic time-of-day skies, volumetric clouds, and height fog across multiple frames with minimal cost.

**When to use:** Place one SkyLight in every outdoor or mixed indoor/outdoor level so shadows have realistic sky-colored bounce and reflections.

## Key Properties

- `bRealTimeCapture` (`bool`): Continuously updates the sky cubemap for dynamic time-of-day and weather (time-sliced over frames).
- `SourceType` (`ESkyLightSourceType`): SLS_CapturedScene (live sky) or SLS_SpecifiedCubemap (custom HDRI).
- `Intensity` (`float`): Ambient sky light brightness multiplier.

## Key Lifecycle Events

- `RecaptureSky()`: Triggers a one-shot cubemap recapture when bRealTimeCapture is false.

## Core Functions

### RecaptureSky

```cpp
void RecaptureSky()
```

Forces an immediate sky cubemap recapture when not using bRealTimeCapture.

**Blueprint node:** Recapture Sky

**Gotcha:** Do NOT call RecaptureSky() every frame — it hitches the GPU! Enable bRealTimeCapture = true for smooth dynamic time-of-day instead.

```cpp
SkyLightComp->SetIntensity(0.45f);
SkyLightComp->RecaptureSky();
```

### SetIntensity

```cpp
void SetIntensity(float NewIntensity)
```

Adjusts the overall ambient sky brightness.

- `NewIntensity`: Brightness multiplier (typically 0.5–2.0).

**Blueprint node:** Set Intensity

**Gotcha:** If shadows look pitch-black in an outdoor level, check that you have a SkyLight in the level and Intensity > 0.

```cpp
SkyLightComp->SetIntensity(0.15f);
```

### SetLowerHemisphereColor

```cpp
void SetLowerHemisphereColor(const FLinearColor& InLowerHemisphereColor)
```

Sets the fallback bounce color for the lower hemisphere to prevent unwanted light leaking from beneath the ground.

- `InLowerHemisphereColor`: Linear color for the lower hemisphere (often dark ground tone).

**Blueprint node:** Set Lower Hemisphere Color

**Gotcha:** Keeping bLowerHemisphereIsBlack = true prevents bright sky light from leaking upward through dungeon floors.

```cpp
SkyLightComp->SetLowerHemisphereColor(FLinearColor(0.25f, 0.30f, 0.38f));
```
