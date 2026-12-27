# APostProcessVolume — Unreal Engine 5.9 Class Reference

> Controls Lumen GI/reflections, exposure, bloom, color grading, vignette, and custom post-process shader materials globally or inside a spatial zone.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/PostProcessVolume.h"`
- **Category:** Sequencer, Camera & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APostProcessVolume/

## Overview

APostProcessVolume defines FPostProcessSettings that blend smoothly as the player camera enters its brush volume (or affects the entire map when bUnbound = true). You can stack multiple volumes by Priority to create underwater tinting, dark cave exposure, hit-damage vignettes, or cel-shading post-process materials.

**When to use:** Use APostProcessVolume for level-wide lighting/color grading (Unbound), zone transitions (interiors, underwater, toxic zones), and toggling full-screen post-process materials at runtime.

## Key Properties

- `Settings` (`FPostProcessSettings`): Huge struct of exposure, bloom, color grading, Lumen, depth-of-field, and WeightedBlendables.
- `bUnbound` (`bool`): When true, applies globally across the entire world regardless of volume bounds.
- `Priority` (`float`): Higher-priority volumes override lower-priority ones when overlapping.
- `BlendWeight` (`float`): 0.0 (no effect) to 1.0 (full effect) — animate this in C++/Timeline for smooth screen effects.

## Key Lifecycle Events

- `AddOrUpdateBlendable()`: Safely registers or updates a dynamic post-process material (UMaterialInstanceDynamic) at runtime.

## Core Functions

### AddOrUpdateBlendable

```cpp
void AddOrUpdateBlendable(TScriptInterface<IBlendableInterface> InBlendableObject, float InWeight = 1.0f)
```

Adds a post-process Material (or UMaterialInstanceDynamic) to this volume, or updates its blend weight if already added.

- `InBlendableObject`: Material or UMaterialInstanceDynamic with Material Domain = Post Process.
- `InWeight`: Blend weight from 0.0 (off) to 1.0 (full strength).

**Blueprint node:** Add or Update Blendable

**Gotcha:** Passing InWeight = 0.0f disables the shader without reallocating the WeightedBlendables array — ideal for toggling night-vision or detective mode.

```cpp
if (GlobalPPV && NightVisionMID)
{
    GlobalPPV->AddOrUpdateBlendable(NightVisionMID, bNightVisionOn ? 1.0f : 0.0f);
}
```

### EncompassesPoint

```cpp
virtual bool EncompassesPoint(FVector Point, float SphereRadius = 0.f, float* OutDistanceToPoint = nullptr) override
```

Tests whether a world coordinate lies inside this Post Process Volume's brush bounds.

- `Point`: World-space location (e.g., player camera location).
- `SphereRadius`: Optional sphere radius around Point.
- `OutDistanceToPoint`: Optional distance to the nearest brush surface.

**Blueprint node:** Encompasses Point

**Gotcha:** For an unbound volume (bUnbound == true), remember that it applies everywhere even outside its box brush.

```cpp
const bool bCameraUnderwater = UnderwaterPPV->EncompassesPoint(CameraLocation);
```

### GetProperties

```cpp
virtual FPostProcessVolumeProperties GetProperties() const override
```

Returns the volume's active Settings pointer, Priority, BlendRadius, BlendWeight, and bIsEnabled state.

**Blueprint node:** C++ Renderer Interface

**Gotcha:** When changing any field on Settings in C++ (such as VignetteIntensity or Saturation), you MUST also set its matching bOverride_* flag to true!

```cpp
GlobalPPV->Settings.bOverride_VignetteIntensity = true;
GlobalPPV->Settings.VignetteIntensity = FMath::Lerp(0.4f, 1.2f, LowHealthAlpha);
```

### SetActorHiddenInGame

```cpp
virtual void SetActorHiddenInGame(bool bNewHidden) override
```

Note: hiding a volume does NOT disable post-processing — toggle bEnabled or BlendWeight instead.

- `bNewHidden`: Only affects editor/actor visibility, not post-process rendering.

**Blueprint node:** Set Enabled (bEnabled)

**Gotcha:** Always toggle GlobalPPV->bEnabled = false (or BlendWeight = 0.f) to turn off a PostProcessVolume at runtime.

```cpp
ToxicZonePPV->bEnabled = bToxicGasActive;
ToxicZonePPV->BlendWeight = bToxicGasActive ? 1.0f : 0.0f;
```
