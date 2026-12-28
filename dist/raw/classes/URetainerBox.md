# URetainerBox — Unreal Engine 5.9 Class Reference

> Container that renders its child widgets into a render target so they can be drawn less often or passed through a UI material.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/RetainerBox.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/URetainerBox/

## Overview

URetainerBox draws its content into an off-screen render target and then draws that texture on screen. Because the content is cached as a texture, it can be updated at a lower rate (Phase / Phase Count) and it can be processed by a UI material for effects such as blur, desaturation, dissolve, or scanlines.

**When to use:** Use a retainer box for expensive UI that rarely changes (a large static panel), or to apply a post-process style material to a whole widget subtree.

## Key Properties

- `bRetainRender` (`bool`): Enables rendering through the retained render target.
- `RenderOnInvalidation` (`bool`): Only re-render the content when it is invalidated.
- `Phase / PhaseCount` (`int32`): Spread updates across frames: render when FrameNumber % PhaseCount == Phase.
- `EffectMaterial` (`TObjectPtr<UMaterialInterface>`): UI material applied to the retained texture.
- `TextureParameter` (`FName`): Texture parameter in the effect material that receives the retained texture.

## Core Functions

### RequestRender

```cpp
void RequestRender()
```

Requests that the retained content be redrawn on the next frame.

**Blueprint node:** Request Render

**Gotcha:** Needed when Render On Invalidation is on and something changed that UMG did not detect.

```cpp
MinimapMarkers->UpdateMarkers();
MinimapRetainer->RequestRender();
```

### SetEffectMaterial

```cpp
void SetEffectMaterial(UMaterialInterface* InEffectMaterial)
```

Sets the UI material used to draw the retained texture.

- `InEffectMaterial (UMaterialInterface*)`: Material in the User Interface domain.

**Blueprint node:** Set Effect Material

**Gotcha:** The material must sample the texture parameter named by TextureParameter (default "Texture").

```cpp
MenuRetainer->SetEffectMaterial(bMenuEnabled ? nullptr : GrayscaleUIMaterial);
```

### GetEffectMaterial

```cpp
UMaterialInstanceDynamic* GetEffectMaterial() const
```

Returns a dynamic material instance of the effect material so you can animate its parameters.

**Blueprint node:** Get Effect Material

**Gotcha:** Returns nullptr if no effect material is set.

```cpp
if (UMaterialInstanceDynamic* MID = PauseRetainer->GetEffectMaterial())
{
    MID->SetScalarParameterValue(TEXT("Dissolve"), DissolveAlpha);
    PauseRetainer->RequestRender();
}
```
