# UExponentialHeightFogComponent — Unreal Engine 5.9 Class Reference

> Distance and altitude-based atmospheric fog component with optional 3D Volumetric Fog for god-rays, lantern halos, and spooky low-lying mist.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/ExponentialHeightFogComponent.h"`
- **Category:** Lighting, Sky & Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UExponentialHeightFogComponent/

## Overview

UExponentialHeightFogComponent renders denser fog in valleys/low altitudes and thinner fog at high elevation. Enabling bEnableVolumetricFog unlocks true 3D froxel-based volumetric fog that catches light shafts from directional, spot, and point lights (god rays through forest trees or dungeon grates).

**When to use:** Use UExponentialHeightFogComponent for mood, depth separation, weather transitions (clear → foggy), and volumetric light shafts.

## Key Properties

- `FogDensity` (`float`): Global fog thickness (typical outdoor range: 0.005–0.05).
- `FogHeightFalloff` (`float`): How rapidly fog thins as altitude increases above the component's Z height.
- `bEnableVolumetricFog` (`bool`): Enables 3D Volumetric Fog lit by local and directional lights.
- `VolumetricFogScatteringDistribution` (`float`): Controls how tightly light scatters forward around light sources (god-ray intensity).

## Core Functions

### SetFogDensity

```cpp
void SetFogDensity(float Value)
```

Updates the global exponential fog density at runtime.

- `Value`: New fog density (0.0 = completely clear).

**Blueprint node:** Set Fog Density

**Gotcha:** Interpolate FogDensity smoothly with FMath::FInterpTo() during weather transitions so the horizon doesn't pop.

```cpp
const float NewDensity = FMath::FInterpTo(FogComp->FogDensity, TargetFogDensity, DeltaTime, 0.5f);
FogComp->SetFogDensity(NewDensity);
```

### SetFogInscatteringColor

```cpp
void SetFogInscatteringColor(FLinearColor Value)
```

Sets the base ambient fog color (ignored when bOverrideLightColorsWithFogInscatteringColors is false and SkyAtmosphere drives fog color).

- `Value`: Linear RGB fog color.

**Blueprint node:** Set Fog Inscattering Color

**Gotcha:** With Sky Atmosphere active, set FogInscatteringLuminance to black so Unreal derives physically matching horizon fog colors automatically.

```cpp
FogComp->SetFogInscatteringColor(FLinearColor(0.08f, 0.18f, 0.14f));
```

### SetVolumetricFog

```cpp
void SetVolumetricFog(bool bNewValue)
```

Toggles 3D Volumetric Fog at runtime (e.g. for graphics quality settings or entering a misty cavern).

- `bNewValue`: True to enable Volumetric Fog; false for cheaper screen-space height fog only.

**Blueprint node:** Set Volumetric Fog

**Gotcha:** Pair with SetVolumetricFogExtinctionScale() to dial in how strongly local lights create visible cones.

```cpp
FogComp->SetVolumetricFog(true);
FogComp->SetVolumetricFogExtinctionScale(1.5f);
```
