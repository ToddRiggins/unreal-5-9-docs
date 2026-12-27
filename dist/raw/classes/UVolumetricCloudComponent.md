# UVolumetricCloudComponent — Unreal Engine 5.9 Class Reference

> Physically based ray-marched 3D sky cloud layer supporting fly-through flight, dynamic weather transitions, and real-time ground cloud shadows.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/VolumetricCloudComponent.h"`
- **Category:** Rendering, Materials, Capture & Foliage
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UVolumetricCloudComponent/

## Overview

UVolumetricCloudComponent renders a planetary-scale 3D volumetric cloud layer integrated with USkyAtmosphereComponent and directional sunlight. Driven by a Volumetric Cloud Material, it supports seamless transitions from clear skies to rolling storm fronts, aircraft fly-throughs, and soft dynamic cloud shadows across landscapes.

**When to use:** Use UVolumetricCloudComponent for outdoor open worlds, flight games, and dynamic time-of-day weather systems.

## Key Properties

- `LayerBottomAltitude` (`float`): Altitude above ground where the cloud layer starts, in kilometers.
- `LayerHeight` (`float`): Vertical thickness of the cloud layer in kilometers.
- `Material` (`TObjectPtr<UMaterialInterface>`): Volumetric material defining 3D cloud density, noise, coverage, and wind drift.

## Key Lifecycle Events

- `CreateRenderState_Concurrent()`: Uploads the cloud layer altitude, material, and tracing parameters to the render thread.

## Core Functions

### SetLayerBottomAltitude

```cpp
void SetLayerBottomAltitude(float NewValue)
```

Changes the altitude (in kilometers) where the cloud deck begins above the ground.

- `NewValue`: Altitude in kilometers (e.g., 2.5f = 2.5 km).

**Blueprint node:** Set Layer Bottom Altitude

**Gotcha:** Units are KILOMETERS, not Unreal's usual centimeters! Passing 5000 puts clouds 5,000 km into outer space.

```cpp
CloudComp->SetLayerBottomAltitude(FMath::Lerp(5.0f, 1.8f, StormIntensity));
CloudComp->SetLayerHeight(FMath::Lerp(8.0f, 14.0f, StormIntensity));
```

### SetLayerHeight

```cpp
void SetLayerHeight(float NewValue)
```

Sets the vertical thickness of the volumetric cloud layer in kilometers.

- `NewValue`: Cloud layer height in km.

**Blueprint node:** Set Layer Height

**Gotcha:** Taller cloud layers increase ray-march cost slightly—pair with ViewSampleCountScale to keep frame times predictable.

```cpp
CloudComp->SetLayerHeight(12.0f);
```

### SetMaterial

```cpp
void SetMaterial(UMaterialInterface* NewValue)
```

Assigns a Volumetric Cloud Material or dynamic UMaterialInstanceDynamic for live weather blending.

- `NewValue`: Material with Domain = Volume.

**Blueprint node:** Set Material

**Gotcha:** To animate coverage or wind speed smoothly, create a UMaterialInstanceDynamic once, assign it via SetMaterial(), and update scalar parameters instead of swapping materials.

```cpp
UMaterialInstanceDynamic* CloudMID = UMaterialInstanceDynamic::Create(BaseCloudMat, this);
CloudComp->SetMaterial(CloudMID);
CloudMID->SetScalarParameterValue(FName("CloudCoverage"), 0.72f);
```

### SetGroundAlbedo

```cpp
void SetGroundAlbedo(FColor NewValue)
```

Sets the approximate ground bounce color illuminating the underside of the cloud layer.

- `NewValue`: Ground albedo FColor (e.g., snow white, desert sand, ocean blue).

**Blueprint node:** Set Ground Albedo

**Gotcha:** Tinting GroundAlbedo to match the current biome (snowy mountains vs. dark ocean) makes cloud undersides look dramatically more realistic.

```cpp
CloudComp->SetGroundAlbedo(FColor(195, 210, 225));
```
