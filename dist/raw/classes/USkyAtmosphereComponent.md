# USkyAtmosphereComponent — Unreal Engine 5.9 Class Reference

> Physically based planetary atmosphere renderer — produces realistic Rayleigh/Mie sky scattering, sunsets, aerial perspective, and space-to-ground transitions.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SkyAtmosphereComponent.h"`
- **Category:** Lighting, Sky & Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USkyAtmosphereComponent/

## Overview

USkyAtmosphereComponent simulates real atmospheric light scattering (Rayleigh blue sky, Mie hazy sunsets, ozone absorption) driven automatically by linked UDirectionalLightComponents. It scales seamlessly from ground-level FPS views all the way to orbital spacecraft perspectives — and can be tuned at runtime for alien planets or stylized skies.

**When to use:** Use USkyAtmosphereComponent in any outdoor, open-world, or space-to-planet level to get physically accurate skies and distant aerial perspective.

## Key Properties

- `RayleighScattering` (`FLinearColor`): Wavelength-dependent scattering color (Earth default produces blue skies and orange sunsets).
- `MieScatteringScale` (`float`): Controls hazy/dusty forward scattering around the sun disk.
- `GroundRadius` (`float`): Planet radius in kilometers (Earth default = 6360 km).

## Core Functions

### SetRayleighScattering

```cpp
void SetRayleighScattering(FLinearColor NewValue)
```

Changes the atmosphere's Rayleigh scattering tint at runtime (e.g. Earth blue → Martian rust or alien teal).

- `NewValue`: New Rayleigh scattering linear color.

**Blueprint node:** Set Rayleigh Scattering

**Gotcha:** Small changes have dramatic visual impact; start close to Earth default (0.175, 0.409, 1.0) and adjust gently.

```cpp
SkyAtmoComp->SetRayleighScattering(FLinearColor(0.85f, 0.35f, 0.15f));
SkyAtmoComp->SetMieScatteringScale(0.04f);
```

### SetMieScatteringScale

```cpp
void SetMieScatteringScale(float NewValue)
```

Increases or decreases atmospheric haze and sun-halo scattering.

- `NewValue`: Haze scattering scale (Earth clear sky ≈ 0.003996).

**Blueprint node:** Set Mie Scattering Scale

**Gotcha:** Combine with UExponentialHeightFogComponent for cohesive near-ground mist and distant horizon haze.

```cpp
SkyAtmoComp->SetMieScatteringScale(0.015f);
```

### SetAerialPespectiveViewDistanceScale

```cpp
void SetAerialPespectiveViewDistanceScale(float NewValue)
```

Scales how strongly distant mountains and buildings fade into atmospheric aerial perspective.

- `NewValue`: Distance multiplier (1.0 = physically accurate; >1.0 exaggerates depth cues).

**Blueprint node:** Set Aerial Perspective View Distance Scale

**Gotcha:** Note the engine's exact spelling in the C++ signature: SetAerialPespectiveViewDistanceScale (missing the "r" in Perspective!).

```cpp
SkyAtmoComp->SetAerialPespectiveViewDistanceScale(1.8f);
```
