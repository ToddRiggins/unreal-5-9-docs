# FRDGTexture — Unreal Engine 5.9 Class Reference

> A texture tracked by the Render Dependency Graph, used as a render target, depth target, or shader resource inside graph passes.

- **Module:** `RenderCore` (`PublicDependencyModuleNames.Add("RenderCore");`)
- **Include:** `#include "RenderGraphResources.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRDGTexture/

## Overview

FRDGTexture represents a GPU texture inside an RDG graph. You usually hold it as FRDGTextureRef (a pointer). It can be created by the graph (transient) or registered from an external pooled render target. During pass execution you can get the underlying RHI texture with GetRHI.

**When to use:** Use FRDGTextureRef for any texture that graph passes read or write. Create shader resource or render target views (FRDGTextureSRV, FRDGTextureRTV) when binding it to shaders.

## Key Properties

- `Desc` (`FRDGTextureDesc`): Creation description: dimensions, format, and flags.

## Core Functions

### GetRHI

```cpp
FRHITexture* GetRHI()
```

Returns the underlying RHI texture. Only valid while a pass is executing.

**Blueprint node:** C++ only (render thread)

**Gotcha:** Calling it outside pass execution is invalid because the physical memory may not be allocated yet.

```cpp
#include "RenderGraphResources.h"

GraphBuilder.AddPass(RDG_EVENT_NAME("UseTexture"), PassParameters, ERDGPassFlags::Compute,
    [TempTexture](FRHIComputeCommandList& RHICmdList)
    {
        FRHITexture* RHITexture = TempTexture->GetRHI();
    });
```

### GetHandle

```cpp
FRDGTextureHandle GetHandle()
```

Returns a handle that identifies this texture in the graph.

**Blueprint node:** C++ only

**Gotcha:** Handles are used by internal graph bookkeeping; most code just keeps the FRDGTextureRef.

```cpp
FRDGTextureHandle Handle = TempTexture->GetHandle();
```

### IsCulled

```cpp
bool IsCulled() const
```

Returns whether the graph culled this resource because no pass uses it.

**Blueprint node:** C++ only

**Gotcha:** Only meaningful after the graph is compiled.

```cpp
if (TempTexture->IsCulled())
{
    UE_LOG(LogTemp, Verbose, TEXT("Temp texture unused"));
}
```
