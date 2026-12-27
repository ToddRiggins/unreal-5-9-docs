# UTexture2D — Unreal Engine 5.9 Class Reference

> Standard 2D image texture asset for materials, UI icons, sprites, and procedurally generated runtime textures.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/Texture2D.h"`
- **Category:** Rendering, Materials, Capture & Foliage
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTexture2D/

## Overview

UTexture2D represents every 2D image asset imported into Unreal (albedo, normal, roughness, HUD icons) as well as transient textures created in C++ via UTexture2D::CreateTransient() for procedural noise, dynamic minimaps, voxel color palettes, or web-downloaded player avatars.

**When to use:** Use UTexture2D to bind texture parameters on materials/UMG widgets or upload CPU-generated RGBA pixel buffers to the GPU at runtime.

## Key Properties

- `SRGB` (`uint32`): True for color/UI textures; false for linear data textures (normal maps, masks, LUTs).
- `Filter` (`TEnumAsByte<TextureFilter>`): Sampling filter (TF_Nearest for crisp pixel/voxel art, TF_Default/TF_Trilinear for smooth art).
- `LODGroup` (`TEnumAsByte<TextureGroup>`): Texture streaming and mipmap group (TEXTUREGROUP_UI, TEXTUREGROUP_World, etc.).

## Key Lifecycle Events

- `UpdateResource()`: Uploads modified mip data to the GPU texture resource.

## Core Functions

### CreateTransient

```cpp
static UTexture2D* CreateTransient(int32 InSizeX, int32 InSizeY, EPixelFormat InFormat = PF_B8G8R8A8, const FName InName = NAME_None)
```

Creates a dynamic runtime UTexture2D in memory with the requested dimensions and pixel format.

- `InSizeX`: Width in pixels.
- `InSizeY`: Height in pixels.
- `InFormat`: Pixel format (PF_B8G8R8A8 matches FColor memory layout).
- `InName`: Optional debug object name.

**Blueprint node:** N/A (C++ procedural texture)

**Gotcha:** Store the returned UTexture2D* in a UPROPERTY() member variable so Unreal's garbage collector doesn't destroy it on the next GC sweep!

```cpp
UTexture2D* Tex = UTexture2D::CreateTransient(Width, Height, PF_B8G8R8A8);
Tex->Filter = TF_Nearest;
Tex->SRGB = true;
void* MipData = Tex->GetPlatformData()->Mips[0].BulkData.Lock(LOCK_READ_WRITE);
FMemory::Memcpy(MipData, PixelColors.GetData(), PixelColors.Num() * sizeof(FColor));
Tex->GetPlatformData()->Mips[0].BulkData.Unlock();
Tex->UpdateResource();
```

### GetSizeX

```cpp
int32 GetSizeX() const
```

Returns the texture's horizontal width in pixels.

**Blueprint node:** Blueprint Get Size X

**Gotcha:** Use GetSizeX() and GetSizeY() to preserve aspect ratios when sizing UMG images dynamically.

```cpp
const float Aspect = (Tex && Tex->GetSizeY() > 0) ? float(Tex->GetSizeX()) / float(Tex->GetSizeY()) : 1.f;
```

### GetSizeY

```cpp
int32 GetSizeY() const
```

Returns the texture's vertical height in pixels.

**Blueprint node:** Blueprint Get Size Y

**Gotcha:** Returns 0 if the texture has no valid platform data yet.

```cpp
UE_LOG(LogTemp, Log, TEXT("Texture %s: %dx%d"), *Tex->GetName(), Tex->GetSizeX(), Tex->GetSizeY());
```

### UpdateTextureRegions

```cpp
void UpdateTextureRegions(int32 MipIndex, uint32 NumRegions, const FUpdateTextureRegion2D* Regions, uint32 SrcPitch, uint32 SrcBpp, uint8* SrcData, TFunction<void(uint8*, const FUpdateTextureRegion2D*)> DataCleanupFunc = ...)
```

Asynchronously uploads a sub-rectangle of pixel data to the GPU without blocking the game thread or recreating the texture resource.

- `MipIndex`: Target mip level (0 for full resolution).
- `NumRegions`: Number of FUpdateTextureRegion2D rectangles to update.
- `Regions`: Array of destination/source pixel rectangles.
- `SrcPitch`: Bytes per row (Width * 4 for BGRA8).
- `SrcBpp`: Bytes per pixel (4 for BGRA8).
- `SrcData`: Pointer to pixel bytes (must stay alive until render thread finishes or freed in DataCleanupFunc).

**Blueprint node:** N/A (C++ streaming update)

**Gotcha:** Never pass a stack-local buffer to UpdateTextureRegions—the render thread reads SrcData asynchronously! Keep a persistent buffer or free a heap copy in DataCleanupFunc.

```cpp
FUpdateTextureRegion2D* Region = new FUpdateTextureRegion2D(0, 0, 0, 0, Width, Height);
uint8* Copy = new uint8[ByteCount];
FMemory::Memcpy(Copy, SrcPixels.GetData(), ByteCount);
MinimapTex->UpdateTextureRegions(0, 1, Region, Width * 4, 4, Copy,
    [](uint8* Data, const FUpdateTextureRegion2D* Reg) { delete[] Data; delete Reg; });
```
