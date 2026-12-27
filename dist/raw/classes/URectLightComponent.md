# URectLightComponent — Unreal Engine 5.9 Class Reference

> Physically based rectangular area light component for softboxes, neon billboards, TV screens, and ceiling light panels.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/RectLightComponent.h"`
- **Category:** Rendering, Materials, Capture & Foliage
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/URectLightComponent/

## Overview

URectLightComponent emits light evenly across a 2D rectangular surface (SourceWidth x SourceHeight), producing soft area specular highlights, realistic window bounce, and optional barn-door framing. It can even project a SourceTexture (like a glowing ad screen or stained-glass window) onto nearby surfaces.

**When to use:** Use URectLightComponent for cyberpunk neon signs, studio softboxes, fluorescent ceiling strips, monitors, and architectural window fill lights.

## Key Properties

- `SourceWidth` (`float`): Horizontal width of the emitting rectangle in centimeters.
- `SourceHeight` (`float`): Vertical height of the emitting rectangle in centimeters.
- `BarnDoorAngle` (`float`): Angle in degrees of the virtual barn doors shaping the emitted beam.
- `SourceTexture` (`TObjectPtr<UTexture>`): Optional texture sampled across the rect light for colored monitor/sign projection.

## Key Lifecycle Events

- `OnRegister()`: Initializes the area light render proxy and barn-door clipping planes.

## Core Functions

### SetSourceWidth

```cpp
void SetSourceWidth(float NewValue)
```

Updates the horizontal width of the rectangular light emitter in centimeters.

- `NewValue`: Width in cm.

**Blueprint node:** Set Source Width

**Gotcha:** Changing SourceWidth changes specular highlight size—keep SourceWidth smaller than AttenuationRadius.

```cpp
BillboardLight->SetSourceWidth(320.f);
BillboardLight->SetSourceHeight(180.f);
```

### SetSourceHeight

```cpp
void SetSourceHeight(float NewValue)
```

Updates the vertical height of the rectangular emitter in centimeters.

- `NewValue`: Height in cm.

**Blueprint node:** Set Source Height

**Gotcha:** Avoid zero or negative dimensions; Unreal clamps tiny values to prevent specular division artifacts.

```cpp
DoorLight->SetSourceHeight(FMath::Lerp(10.f, 220.f, ShutterOpenAlpha));
```

### SetSourceTexture

```cpp
void SetSourceTexture(UTexture* NewValue)
```

Assigns a 2D texture or MediaTexture so the area light casts dynamic colored illumination from a screen or sign.

- `NewValue`: UTexture (including UTexture2D or UMediaTexture) to project.

**Blueprint node:** Set Source Texture

**Gotcha:** Pairing a UMediaTexture with a URectLightComponent casts realistic real-time video bounce lighting onto characters standing near a TV or billboard!

```cpp
ScreenRectLight->SetSourceTexture(ScreenMediaTexture);
```

### SetBarnDoorAngle

```cpp
void SetBarnDoorAngle(float NewValue)
```

Adjusts the barn-door framing angle (0°–88°) to control how tightly light spills sideways.

- `NewValue`: Angle in degrees.

**Blueprint node:** Set Barn Door Angle

**Gotcha:** Tightening BarnDoorAngle is a great way to stop hallway ceiling panels from bleeding unwanted light onto adjacent walls.

```cpp
GalleryLight->SetBarnDoorAngle(55.f);
GalleryLight->SetBarnDoorLength(25.f);
```
