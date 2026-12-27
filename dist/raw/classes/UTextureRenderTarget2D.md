# UTextureRenderTarget2D — Unreal Engine 5.9 Class Reference

> GPU-writable 2D texture surface for SceneCaptures, dynamic snow/mud trails, canvas drawing, fog-of-war masks, and procedural materials.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/TextureRenderTarget2D.h"`
- **Category:** Rendering, Materials, Capture & Foliage
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTextureRenderTarget2D/

## Overview

UTextureRenderTarget2D is a dynamic GPU texture that the engine can render into at runtime via USceneCaptureComponent2D, UKismetRenderingLibrary::DrawMaterialToRenderTarget, or compute shaders, and then immediately sample inside any Material or UMG Image brush.

**When to use:** Use UTextureRenderTarget2D for minimaps, security camera feeds, persistent snow/sand footprints, paint/graffiti decals, or fog-of-war maps.

## Key Properties

- `SizeX` (`int32`): Horizontal resolution in pixels (power of two recommended, e.g., 512 or 1024).
- `SizeY` (`int32`): Vertical resolution in pixels.
- `RenderTargetFormat` (`ETextureRenderTargetFormat`): Pixel format (e.g., RTF_RGBA8 for LDR masks, RTF_RGBA16f for HDR scene captures).
- `ClearColor` (`FLinearColor`): Background color applied when the render target is cleared.

## Key Lifecycle Events

- `UpdateResource()`: Allocates or recreates the underlying GPU texture resource after size/format edits.

## Core Functions

### InitAutoFormat

```cpp
void InitAutoFormat(uint32 InSizeX, uint32 InSizeY)
```

Initializes a newly created runtime UTextureRenderTarget2D with dimensions and default HDR/LDR pixel format.

- `InSizeX`: Width in pixels.
- `InSizeY`: Height in pixels.

**Blueprint node:** Create Render Target 2D (UKismetRenderingLibrary)

**Gotcha:** Keep render target dimensions modest (256–1024) and use RTF_R8 or RTF_RGBA8 for masks like fog-of-war to save VRAM.

```cpp
UTextureRenderTarget2D* RT = NewObject<UTextureRenderTarget2D>(this);
RT->RenderTargetFormat = RTF_RGBA16f;
RT->ClearColor = FLinearColor::Black;
RT->InitAutoFormat(512, 512);
SecurityCapture->TextureTarget = RT;
```

### ResizeTarget

```cpp
void ResizeTarget(uint32 InSizeX, uint32 InSizeY)
```

Resizes the GPU render target surface at runtime when graphics quality settings or viewport aspect ratios change.

- `InSizeX`: New width in pixels.
- `InSizeY`: New height in pixels.

**Blueprint node:** Resize Render Target 2D (UKismetRenderingLibrary)

**Gotcha:** Resizing reallocates GPU memory and clears existing contents; call only on settings changes, never per frame.

```cpp
ScopeRT->ResizeTarget(bLowQuality ? 256 : 512, bLowQuality ? 256 : 512);
```

### GameThread_GetRenderTargetResource

```cpp
FTextureRenderTargetResource* GameThread_GetRenderTargetResource()
```

Returns the render target resource handle for CPU pixel readbacks (ReadPixels) or custom canvas rendering.

**Blueprint node:** Read Render Target Pixel (UKismetRenderingLibrary)

**Gotcha:** ReadPixels() forces a full GPU pipeline flush and causes a severe frame hitch! Use it only for offline tools, screenshots, or async readback queues—never every frame.

```cpp
TArray<FColor> Pixels;
if (FTextureRenderTargetResource* Res = PhotoRT->GameThread_GetRenderTargetResource())
{
    Res->ReadPixels(Pixels);
}
```

### UpdateResourceImmediate

```cpp
void UpdateResourceImmediate(bool bClearRenderTarget = true)
```

Synchronizes render target state and optionally clears it to ClearColor on the render thread.

- `bClearRenderTarget`: If true, enqueues a clear to ClearColor.

**Blueprint node:** Clear Render Target 2D (UKismetRenderingLibrary)

**Gotcha:** Call this once when resetting a match's fog-of-war or persistent snow-trail render target.

```cpp
FogOfWarRT->ClearColor = FLinearColor::Black;
FogOfWarRT->UpdateResourceImmediate(true);
```
