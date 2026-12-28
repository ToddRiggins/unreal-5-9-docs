# FTextureRenderTargetResource — Unreal Engine 5.9 Class Reference

> The render-thread resource behind a render target texture, used to read pixels back or access the GPU texture.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "TextureResource.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FTextureRenderTargetResource/

## Overview

Every UTextureRenderTarget has a render resource that lives on the render thread. FTextureRenderTargetResource is the base for those resources. Gameplay code gets it from GameThread_GetRenderTargetResource and uses it to read pixels back to the CPU, for example to sample a height or mask texture generated at runtime.

**When to use:** Use it when C++ needs to read render target pixels on the CPU or hand the render target to rendering code. For drawing into render targets from gameplay, use canvas drawing or scene capture components.

## Core Functions

### ReadPixels

```cpp
virtual bool ReadPixels(TArray<FColor>& OutImageData, FReadSurfaceDataFlags InFlags = FReadSurfaceDataFlags(), FIntRect InSrcRect = FIntRect(0, 0, 0, 0))
```

Reads the render target pixels into an array of colors (inherited from FRenderTarget).

- `OutImageData (TArray<FColor>&)`: Receives the pixels.
- `InFlags (FReadSurfaceDataFlags)`: Read options such as linear or gamma space.
- `InSrcRect (FIntRect)`: Optional source rectangle.

**Blueprint node:** C++ only

**Gotcha:** Reading pixels stalls the GPU until rendering catches up. Avoid doing it every frame.

```cpp
#include "TextureResource.h"
#include "Engine/TextureRenderTarget2D.h"

void ReadMask(UTextureRenderTarget2D* RT, TArray<FColor>& OutPixels)
{
    if (FTextureRenderTargetResource* Resource = RT->GameThread_GetRenderTargetResource())
    {
        Resource->ReadPixels(OutPixels);
    }
}
```

### GetSizeXY

```cpp
virtual FIntPoint GetSizeXY() const
```

Returns the width and height of the render target.

**Blueprint node:** C++ only

**Gotcha:** The size can differ from the asset size if it was resized.

```cpp
const FIntPoint Size = Resource->GetSizeXY();
check(OutPixels.Num() == Size.X * Size.Y);
```

### GetRenderTargetTexture

```cpp
virtual FRHITexture* GetRenderTargetTexture() const (FTexture)
```

Returns the underlying RHI texture for render-thread use.

**Blueprint node:** C++ only (render thread)

**Gotcha:** Only access RHI textures on the render thread.

```cpp
ENQUEUE_RENDER_COMMAND(GetRTTexture)([Resource](FRHICommandListImmediate& RHICmdList)
{
    FRHITexture* Texture = Resource->GetRenderTargetTexture();
});
```
