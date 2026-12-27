# UMediaTexture — Unreal Engine 5.9 Class Reference

> Live GPU texture updated every frame by a UMediaPlayer — plug it into any Material or UMG Image widget to display video.

- **Module:** `MediaAssets` (`PublicDependencyModuleNames.Add("MediaAssets");`)
- **Include:** `#include "MediaTexture.h"`
- **Category:** MetaSounds, Quartz & Media
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMediaTexture/

## Overview

UMediaTexture receives decoded video frames from an assigned UMediaPlayer and exposes them as a standard UTexture you can sample in world Materials (TVs, holograms, billboards) or UI Materials (fullscreen cutscenes, animated menus). Add "MediaAssets" to Build.cs.

**When to use:** Pair UMediaTexture with UMediaPlayer whenever you need to display video playback on a 3D mesh material or inside a UMG UUserWidget.

## Key Properties

- `MediaPlayer` (`TObjectPtr<UMediaPlayer>`): The UMediaPlayer feeding decoded video frames into this texture.
- `AutoClear` (`bool`): Clears the texture to ClearColor when playback stops instead of freezing on the last frame.
- `ClearColor` (`FLinearColor`): Fallback color shown when AutoClear is enabled and no video is playing.

## Key Lifecycle Events

- `UpdateResource()`: Reinitializes the GPU texture resource after changing the linked MediaPlayer.

## Core Functions

### SetMediaPlayer

```cpp
void SetMediaPlayer(UMediaPlayer* NewMediaPlayer)
```

Binds this texture to pull video frames from NewMediaPlayer (or nullptr to unbind).

- `NewMediaPlayer`: The UMediaPlayer that will drive this texture.

**Blueprint node:** Set Media Player

**Gotcha:** Remember to set Sampler Type = External (or Color depending on platform/material) in the Material's TextureSample node if needed, and call UpdateResource() if creating a UMediaTexture dynamically in C++.

```cpp
UMediaTexture* TVTex = NewObject<UMediaTexture>(this);
TVTex->SetMediaPlayer(TVMediaPlayer);
TVTex->AutoClear = true;
TVTex->UpdateResource();

UMaterialInstanceDynamic* ScreenDMI = TVMesh->CreateAndSetMaterialInstanceDynamic(0);
ScreenDMI->SetTextureParameterValue(TEXT("VideoFeed"), TVTex);
```

### GetWidth

```cpp
int32 GetWidth() const
```

Returns the current decoded video frame width in pixels.

**Blueprint node:** Get Width

**Gotcha:** Returns 0 until the MediaPlayer has opened the source and decoded its first frame; query inside OnMediaOpened or after first frame.

```cpp
const int32 W = VideoTexture->GetWidth();
const int32 H = VideoTexture->GetHeight();
if (W > 0 && H > 0)
{
    const float Aspect = static_cast<float>(W) / static_cast<float>(H);
}
```

### GetAspectRatio

```cpp
float GetAspectRatio() const
```

Returns the video's aspect ratio (Width / Height), or 0.0f if no frame is available yet.

**Blueprint node:** Get Aspect Ratio

**Gotcha:** Guard against 0.0f before dividing or applying to a UI layout slot.

```cpp
const float Ratio = VideoTexture->GetAspectRatio();
```
