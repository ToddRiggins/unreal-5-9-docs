# UKismetRenderingLibrary — Unreal Engine 5.9 Class Reference

> Blueprint and C++ helpers for creating, clearing, drawing to, and exporting render targets.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Kismet/KismetRenderingLibrary.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UKismetRenderingLibrary/

## Overview

UKismetRenderingLibrary provides static rendering utilities. Common uses are creating a UTextureRenderTarget2D, clearing it, drawing a material into it, and exporting it to an image file. These are useful for minimaps, paint-on-texture effects, and debug captures.

**When to use:** Use it when gameplay or tools need a render target created or updated at runtime.

## Core Functions

### CreateRenderTarget2D

```cpp
static UTextureRenderTarget2D* CreateRenderTarget2D(UObject* WorldContextObject, int32 Width = 256, int32 Height = 256, ETextureRenderTargetFormat Format = RTF_RGBA16f, FLinearColor ClearColor = FLinearColor::Black, bool bAutoGenerateMipMaps = false)
```

Creates a 2D render target.

- `Width`: Width in pixels.
- `Height`: Height in pixels.
- `Format`: Render target format.

**Blueprint node:** Create Render Target 2D

**Gotcha:** Large render targets cost GPU memory. Keep minimap targets modest.

```cpp
MinimapTarget = UKismetRenderingLibrary::CreateRenderTarget2D(this, 512, 512);
```

### ClearRenderTarget2D

```cpp
static void ClearRenderTarget2D(UObject* WorldContextObject, UTextureRenderTarget2D* TextureRenderTarget, FLinearColor ClearColor = FLinearColor(0, 0, 0, 1))
```

Clears a render target to a color.

- `TextureRenderTarget`: Render target to clear.
- `ClearColor`: Color to clear to.

**Blueprint node:** Clear Render Target 2D

**Gotcha:** Clear before redrawing if previous contents should not remain.

```cpp
UKismetRenderingLibrary::ClearRenderTarget2D(this, PaintTarget, FLinearColor::White);
```

### DrawMaterialToRenderTarget

```cpp
static void DrawMaterialToRenderTarget(UObject* WorldContextObject, UTextureRenderTarget2D* TextureRenderTarget, UMaterialInterface* Material)
```

Draws a material into a render target.

- `TextureRenderTarget`: Destination render target.
- `Material`: Material to draw.

**Blueprint node:** Draw Material to Render Target

**Gotcha:** The material should be set up to render in the style expected by this draw path.

```cpp
UKismetRenderingLibrary::DrawMaterialToRenderTarget(this, PaintTarget, BrushMaterial);
```

### ExportRenderTarget

```cpp
static void ExportRenderTarget(UObject* WorldContextObject, UTextureRenderTarget2D* TextureRenderTarget, const FString& FilePath, const FString& FileName)
```

Exports a render target to an image file.

- `TextureRenderTarget`: Render target to export.
- `FilePath`: Destination folder.
- `FileName`: Destination file name.

**Blueprint node:** Export Render Target

**Gotcha:** Export is a development or photo-mode convenience, and file paths must be writable.

```cpp
UKismetRenderingLibrary::ExportRenderTarget(this, PhotoTarget, FPaths::ProjectSavedDir(), TEXT("Photo.png"));
```
