# UCanvasRenderTarget2D — Unreal Engine 5.9 Class Reference

> A render target you can draw into with Canvas commands (text, lines, textures) from Blueprint or C++, useful for minimaps and dynamic textures.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/CanvasRenderTarget2D.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasRenderTarget2D/

## Overview

UCanvasRenderTarget2D extends UTextureRenderTarget2D with a canvas drawing callback. When you call UpdateResource, it creates a UCanvas and fires OnCanvasRenderTargetUpdate, where you draw shapes, text, or other textures. The result can be used as a texture in materials or UI. It is similar to drawing into a RenderTexture with GL or a Viewport in Godot, but exposed to Blueprint.

**When to use:** Use it for minimaps, fog-of-war masks, dynamic signs, paint canvases, or any texture generated at runtime with 2D drawing commands.

## Key Properties

- `OnCanvasRenderTargetUpdate` (`FOnCanvasRenderTargetUpdate`): Delegate called when the render target is updated; draw here.
- `World (weak)` (`TWeakObjectPtr<UWorld>`): World used for the canvas.

## Core Functions

### CreateCanvasRenderTarget2D

```cpp
static UCanvasRenderTarget2D* CreateCanvasRenderTarget2D(UObject* WorldContextObject, TSubclassOf<UCanvasRenderTarget2D> CanvasRenderTarget2DClass, int32 Width = 1024, int32 Height = 1024)
```

Creates a canvas render target of the given size.

- `WorldContextObject (UObject*)`: Any object in the world.
- `CanvasRenderTarget2DClass (TSubclassOf<UCanvasRenderTarget2D>)`: Class to create, usually UCanvasRenderTarget2D.
- `Width / Height (int32)`: Size in pixels.

**Blueprint node:** Create Canvas Render Target 2D

**Gotcha:** Bind OnCanvasRenderTargetUpdate before calling UpdateResource, or nothing is drawn.

```cpp
#include "Engine/CanvasRenderTarget2D.h"

UCanvasRenderTarget2D* Minimap = UCanvasRenderTarget2D::CreateCanvasRenderTarget2D(
    this, UCanvasRenderTarget2D::StaticClass(), 512, 512);
```

### UpdateResource

```cpp
void UpdateResource()
```

Redraws the render target by firing the OnCanvasRenderTargetUpdate delegate.

**Blueprint node:** Update Resource (Canvas Render Target 2D)

**Gotcha:** Redraw only when content changes; updating every frame costs GPU time.

```cpp
Minimap->OnCanvasRenderTargetUpdate.AddDynamic(this, &AMyMinimap::DrawMinimap);
Minimap->UpdateResource();
```

### GetSize

```cpp
void GetSize(int32& Width, int32& Height)
```

Returns the width and height of the render target.

- `Width / Height (int32&)`: Receive the size.

**Blueprint node:** Get Size

**Gotcha:** Use the size to position drawings relative to the texture.

```cpp
int32 Width, Height;
Minimap->GetSize(Width, Height);
const FVector2D Center(Width * 0.5f, Height * 0.5f);
```
