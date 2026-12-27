# UPostProcessComponent — Unreal Engine 5.9 Class Reference

> Attachable post-processing component that blends color grading, bloom, vignette, and custom post-process materials around any actor or camera.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/PostProcessComponent.h"`
- **Category:** Materials, Mesh Bases & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPostProcessComponent/

## Overview

UPostProcessComponent gives any actor the full power of an APostProcessVolume without spawning a separate volume actor. Attach it to a player character for low-health desaturation, underwater tinting, night-vision goggles, or detective-vision outline shaders, and blend it smoothly via BlendWeight.

**When to use:** Use UPostProcessComponent whenever a gameplay effect needs localized or actor-owned post-processing (poison screen, stealth vision, time-slow vignette) blended dynamically in C++.

## Key Lifecycle Events

- `AddOrUpdateBlendable(TScriptInterface<IBlendableInterface>, float Weight)`: Adds or updates a custom post-process material or blendable weight cleanly.

## Core Functions

### AddOrUpdateBlendable

```cpp
void AddOrUpdateBlendable(TScriptInterface<IBlendableInterface> InBlendableObject, float InWeight = 1.0f)
```

Adds a post-process material (such as an outline or thermal-vision MID) to the component or updates its active blend weight.

- `InBlendableObject`: UMaterialInterface or UMaterialInstanceDynamic to blend.
- `InWeight`: Blend weight from 0.0 (off) to 1.0 (full strength).

**Blueprint node:** Add Or Update Blendable

**Gotcha:** Set bUnbound = true when you want an actor-owned UPostProcessComponent (like night-vision goggles on the player) to affect the entire screen regardless of collision bounds.

```cpp
PlayerPostProcess->bUnbound = true;
PlayerPostProcess->AddOrUpdateBlendable(ThermalVisionMID, bThermalActive ? 1.0f : 0.0f);
```

### BlendWeight (property)

```cpp
float BlendWeight
```

Overall blend strength (0.0 to 1.0) of all post-process overrides on this component.

**Blueprint node:** Set Blend Weight

**Gotcha:** Interpolating BlendWeight from 0 to 1 is far cheaper than modifying individual post-process structs every tick.

```cpp
const float TargetWeight = (HealthRatio < 0.3f) ? (1.0f - HealthRatio / 0.3f) : 0.0f;
DamagePostProcess->BlendWeight = FMath::FInterpTo(DamagePostProcess->BlendWeight, TargetWeight, DeltaTime, 4.0f);
```

### Settings (property)

```cpp
FPostProcessSettings Settings
```

Full post-process settings struct controlling exposure, bloom, vignette, chromatic aberration, and color grading.

**Blueprint node:** Set Settings

**Gotcha:** Always set the corresponding bOverride_<PropertyName> = true flag before changing a field in Settings, or Unreal ignores the value.

```cpp
DamagePostProcess->Settings.bOverride_VignetteIntensity = true;
DamagePostProcess->Settings.VignetteIntensity = 0.85f;
DamagePostProcess->Settings.bOverride_ColorSaturation = true;
DamagePostProcess->Settings.ColorSaturation = FVector4(0.35f, 0.35f, 0.35f, 1.0f);
```

### Priority (property)

```cpp
float Priority
```

Controls evaluation order when multiple post-process volumes or components overlap; higher values win.

**Blueprint node:** Set Priority

**Gotcha:** Give player-owned status effect post-process components a higher Priority (e.g., 10.0f) than level lighting volumes (0.0f) so gameplay feedback always reads clearly.

```cpp
DetectiveVisionPP->Priority = 10.0f;
DetectiveVisionPP->bEnabled = true;
```
