# USceneCaptureComponent2D — Unreal Engine 5.9 Class Reference

> Off-screen camera component that renders the 3D scene into a UTextureRenderTarget2D for security monitors, sniper scopes, minimaps, portals, and UI 3D portraits.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SceneCaptureComponent2D.h"`
- **Category:** Rendering, Materials, Capture & Foliage
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USceneCaptureComponent2D/

## Overview

USceneCaptureComponent2D acts like a secondary camera whose output writes directly to a UTextureRenderTarget2D instead of the main viewport. You can capture continuously every frame or disable bCaptureEveryFrame and call CaptureScene() on demand for zero-cost snapshots, minimaps, or throttled CCTV monitors.

**When to use:** Use USceneCaptureComponent2D for security cameras, sniper scopes, rear-view mirrors, live 3D character inspection panels, and top-down minimaps.

## Key Properties

- `TextureTarget` (`TObjectPtr<UTextureRenderTarget2D>`): Destination render target texture that receives the captured image.
- `FOVAngle` (`float`): Horizontal field of view in degrees (or use ProjectionType = Orthographic for minimaps).
- `bCaptureEveryFrame` (`bool`): When true, re-renders the scene every tick (disable and call CaptureScene() to save GPU cost!).

## Key Lifecycle Events

- `CaptureScene()`: Triggers an immediate off-screen render into TextureTarget.

## Core Functions

### CaptureScene

```cpp
void CaptureScene()
```

Manually renders a single frame into TextureTarget—ideal when bCaptureEveryFrame is false.

**Blueprint node:** Capture Scene

**Gotcha:** Leaving bCaptureEveryFrame = true on multiple high-res captures can cut your framerate in half! Disable it and call CaptureScene() on a 10–15 Hz timer or only when visible.

```cpp
SecurityCam->bCaptureEveryFrame = false;
SecurityCam->bCaptureOnMovement = false;
// Inside a 1/15s timer callback:
if (bMonitorOnScreen)
{
    SecurityCam->CaptureScene();
}
```

### ShowOnlyActorComponents

```cpp
void ShowOnlyActorComponents(AActor* InActor, const bool bIncludeFromChildActors = false)
```

Restricts the capture to render ONLY the components of a specific actor (ignoring the rest of the level).

- `InActor`: Actor whose components should be rendered.
- `bIncludeFromChildActors`: Whether to include nested child actors.

**Blueprint node:** Show Only Actor Components

**Gotcha:** Set PrimitiveRenderMode = ESceneCapturePrimitiveRenderMode::PRM_UseShowOnlyList so the engine actually honors the ShowOnly list—perfect for 3D inventory character previews!

```cpp
PortraitCapture->PrimitiveRenderMode = ESceneCapturePrimitiveRenderMode::PRM_UseShowOnlyList;
PortraitCapture->ClearShowOnlyComponents();
PortraitCapture->ShowOnlyActorComponents(PreviewCharacter, true);
PortraitCapture->CaptureScene();
```

### HideActorComponents

```cpp
void HideActorComponents(AActor* InActor, const bool bIncludeFromChildActors = false)
```

Excludes an actor's meshes from this capture (for example, hiding the player's own car roof or helmet in a mirror).

- `InActor`: Actor to hide from the capture.
- `bIncludeFromChildActors`: Whether to also hide attached child actors.

**Blueprint node:** Hide Actor Components

**Gotcha:** Call ClearHiddenComponents() before repopulating if the hidden set changes dynamically.

```cpp
RearViewCapture->HideActorComponents(GetOwner(), true);
```

### ClearShowOnlyComponents

```cpp
void ClearShowOnlyComponents()
```

Clears all entries from the ShowOnlyComponents whitelist.

**Blueprint node:** Clear Show Only Components

**Gotcha:** Always clear the previous item before swapping a 3D inspection booth to a new weapon or character.

```cpp
InspectCapture->ClearShowOnlyComponents();
InspectCapture->ShowOnlyActorComponents(NewWeaponPreviewActor);
InspectCapture->CaptureScene();
```
