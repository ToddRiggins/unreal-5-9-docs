# FPrimitiveSceneProxy — Unreal Engine 5.9 Class Reference

> The render-thread mirror of a primitive component, which draws the component and reports how it should be rendered.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "PrimitiveSceneProxy.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FPrimitiveSceneProxy/

## Overview

Each UPrimitiveComponent (static mesh, procedural mesh, custom component) creates an FPrimitiveSceneProxy that lives on the render thread. The proxy holds a copy of the data needed for rendering, so the game thread can keep changing the component safely. Custom components override CreateSceneProxy to supply their own proxy, which implements GetDynamicMeshElements to draw.

**When to use:** Use a custom FPrimitiveSceneProxy when building a custom primitive component that draws its own geometry. For procedural meshes, UProceduralMeshComponent and UDynamicMeshComponent already provide proxies.

## Core Functions

### GetDynamicMeshElements

```cpp
virtual void GetDynamicMeshElements(const TArray<const FSceneView*>& Views, const FSceneViewFamily& ViewFamily, uint32 VisibilityMap, FMeshElementCollector& Collector) const
```

Called to gather dynamic mesh elements to draw for the visible views.

- `Views (const TArray<const FSceneView*>&)`: Views being rendered.
- `VisibilityMap (uint32)`: Bitmask of views where the proxy is visible.
- `Collector (FMeshElementCollector&)`: Collector that receives mesh elements.

**Blueprint node:** C++ only (render thread)

**Gotcha:** Runs on the render thread; never access game-thread UObjects directly from here.

```cpp
#include "PrimitiveSceneProxy.h"

void FMyProxy::GetDynamicMeshElements(const TArray<const FSceneView*>& Views, const FSceneViewFamily& ViewFamily, uint32 VisibilityMap, FMeshElementCollector& Collector) const
{
    for (int32 ViewIndex = 0; ViewIndex < Views.Num(); ViewIndex++)
    {
        if (VisibilityMap & (1 << ViewIndex))
        {
            // Add mesh batches to Collector here.
        }
    }
}
```

### GetViewRelevance

```cpp
virtual FPrimitiveViewRelevance GetViewRelevance(const FSceneView* View) const
```

Reports whether the proxy is drawn in the dynamic or static pass, and other relevance flags.

- `View (const FSceneView*)`: View being rendered.

**Blueprint node:** C++ only (render thread)

**Gotcha:** If bDynamicRelevance is false, GetDynamicMeshElements is not called.

```cpp
FPrimitiveViewRelevance FMyProxy::GetViewRelevance(const FSceneView* View) const
{
    FPrimitiveViewRelevance Result;
    Result.bDrawRelevance = IsShown(View);
    Result.bDynamicRelevance = true;
    return Result;
}
```

### CreateRenderThreadResources

```cpp
virtual void CreateRenderThreadResources(FRHICommandListBase& RHICmdList)
```

Called on the render thread to create GPU resources for the proxy.

- `RHICmdList (FRHICommandListBase&)`: Command list for resource creation.

**Blueprint node:** C++ only (render thread)

**Gotcha:** Create vertex buffers here, not in the game-thread constructor.

```cpp
void FMyProxy::CreateRenderThreadResources(FRHICommandListBase& RHICmdList)
{
    // Initialize vertex and index buffers.
}
```
