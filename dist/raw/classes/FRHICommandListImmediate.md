# FRHICommandListImmediate — Unreal Engine 5.9 Class Reference

> The immediate RHI command list used on the render thread to record low-level GPU commands and flush them.

- **Module:** `RHI` (`PublicDependencyModuleNames.Add("RHI");`)
- **Include:** `#include "RHICommandList.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRHICommandListImmediate/

## Overview

The Render Hardware Interface (RHI) is Unreal's abstraction over DirectX, Vulkan, and Metal. FRHICommandListImmediate is the command list the render thread uses to submit GPU work. Modern rendering code usually records passes through RDG, and the pass lambdas receive command lists. Direct use is for low-level tasks such as reading back textures or flushing commands.

**When to use:** Use it only in render-thread code that needs low-level GPU access. Prefer FRDGBuilder for new rendering features.

## Core Functions

### Get

```cpp
static FRHICommandListImmediate& Get()
```

Returns the immediate command list for the render thread.

**Blueprint node:** C++ only (render thread)

**Gotcha:** Only call on the render thread.

```cpp
#include "RHICommandList.h"

ENQUEUE_RENDER_COMMAND(MyRenderWork)([](FRHICommandListImmediate& RHICmdList)
{
    // Record low-level GPU commands here.
});
```

### ImmediateFlush

```cpp
void ImmediateFlush(EImmediateFlushType::Type FlushType)
```

Flushes queued commands, optionally waiting for the GPU or RHI thread.

- `FlushType (EImmediateFlushType::Type)`: What to flush and whether to wait.

**Blueprint node:** C++ only (render thread)

**Gotcha:** Flushing and waiting causes stalls. Use it only when results must be ready, such as before reading back data.

```cpp
RHICmdList.ImmediateFlush(EImmediateFlushType::FlushRHIThread);
```

### ReadSurfaceData

```cpp
void ReadSurfaceData(FRHITexture* Texture, FIntRect Rect, TArray<FColor>& OutData, FReadSurfaceDataFlags InFlags)
```

Reads pixels from a texture into CPU memory.

- `Texture (FRHITexture*)`: Texture to read.
- `Rect (FIntRect)`: Rectangle to read.
- `OutData (TArray<FColor>&)`: Receives pixels.

**Blueprint node:** C++ only (render thread)

**Gotcha:** This blocks until the GPU finishes; it is slow if used often.

```cpp
TArray<FColor> Pixels;
RHICmdList.ReadSurfaceData(Texture, FIntRect(0, 0, SizeX, SizeY), Pixels, FReadSurfaceDataFlags());
```
