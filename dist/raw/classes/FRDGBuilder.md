# FRDGBuilder — Unreal Engine 5.9 Class Reference

> Records render passes and GPU resources (textures, buffers) into a Render Dependency Graph, then executes them in an optimized order.

- **Module:** `RenderCore` (`PublicDependencyModuleNames.Add("RenderCore");`)
- **Include:** `#include "RenderGraphBuilder.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRDGBuilder/

## Overview

FRDGBuilder is the entry point of Unreal's Render Dependency Graph (RDG), the modern way to write rendering code. Instead of issuing GPU commands immediately, you declare resources with CreateTexture and CreateBuffer, add passes with AddPass, and finally call Execute. RDG works out resource transitions, memory aliasing, and pass culling for you. Think of it as a recorded command list with automatic resource management, similar to Unity's RenderGraph or Godot's RenderingDevice calls but declarative.

**When to use:** Use FRDGBuilder inside render-thread code (scene view extensions, custom render passes, compute shader dispatches) when you add GPU work. Gameplay code should not touch it directly.

## Core Functions

### CreateTexture

```cpp
FRDGTextureRef CreateTexture(const FRDGTextureDesc& Desc, const TCHAR* Name, ERDGTextureFlags Flags = ERDGTextureFlags::None)
```

Declares a transient texture that passes can read or write.

- `Desc (const FRDGTextureDesc&)`: Size, format, and usage flags.
- `Name (const TCHAR*)`: Debug name shown in RenderDoc and RDG insights.

**Blueprint node:** C++ only (render thread)

**Gotcha:** The texture only exists while the graph executes. Use QueueTextureExtraction to keep the result after Execute.

```cpp
#include "RenderGraphBuilder.h"

FRDGTextureDesc Desc = FRDGTextureDesc::Create2D(
    FIntPoint(512, 512), PF_FloatRGBA,
    FClearValueBinding::Black, TexCreate_ShaderResource | TexCreate_RenderTargetable);
FRDGTextureRef TempTexture = GraphBuilder.CreateTexture(Desc, TEXT("MyTempTexture"));
```

### AddPass

```cpp
FRDGPassRef AddPass(FRDGEventName&& Name, const ParameterStructType* ParameterStruct, ERDGPassFlags Flags, ExecuteLambdaType&& ExecuteLambda)
```

Adds a pass whose lambda runs on the RHI thread and records GPU commands.

- `Name (FRDGEventName&&)`: Pass name for GPU captures.
- `ParameterStruct (const ParameterStructType*)`: Shader parameters, which tell RDG which resources the pass uses.
- `Flags (ERDGPassFlags)`: Raster, compute, async compute, or copy.
- `ExecuteLambda`: Lambda that issues draw or dispatch commands.

**Blueprint node:** C++ only (render thread)

**Gotcha:** RDG decides which resources a pass uses from the parameter struct. Resources not listed there may be culled or left in the wrong state.

```cpp
GraphBuilder.AddPass(
    RDG_EVENT_NAME("MyComputePass"),
    PassParameters,
    ERDGPassFlags::Compute,
    [PassParameters](FRHIComputeCommandList& RHICmdList)
    {
        // Bind pipeline and dispatch compute shader here.
    });
```

### Execute

```cpp
void Execute()
```

Compiles the graph, culls unused passes, and executes the recorded passes.

**Blueprint node:** C++ only (render thread)

**Gotcha:** After Execute the builder and its transient resources are finished; create a new builder for the next frame.

```cpp
GraphBuilder.Execute();
```

### RegisterExternalTexture

```cpp
FRDGTextureRef RegisterExternalTexture(const TRefCountPtr<IPooledRenderTarget>& ExternalPooledTexture, const TCHAR* Name = nullptr, ERDGTextureFlags Flags = ERDGTextureFlags::None)
```

Wraps an existing pooled render target so graph passes can use it.

- `ExternalPooledTexture (const TRefCountPtr<IPooledRenderTarget>&)`: Existing render target.

**Blueprint node:** C++ only (render thread)

**Gotcha:** Use this for scene textures that live outside the graph, such as the scene color.

```cpp
FRDGTextureRef SceneColorRDG = GraphBuilder.RegisterExternalTexture(SceneColorPooled, TEXT("SceneColor"));
```
