# UCameraModifier — Unreal Engine 5.9 Class Reference

> Composable camera post-processor attached to APlayerCameraManager for procedural recoil, sprint FOV kick, wall lean, lock-on framing, and damage vignettes.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Camera/CameraModifier.h"`
- **Category:** Match Flow, Volumes, Cameras & Platforms
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCameraModifier/

## Overview

UCameraModifier runs in priority order inside APlayerCameraManager every frame after the active camera computes its base view. It can smoothly blend in and out (AlphaInTime / AlphaOutTime) to offset camera location, rotation, FOV, and post-process settings—making it the cleanest way to layer sprint FOV boosts, weapon recoil kick, or low-health desaturation without fighting your SpringArm.

**When to use:** Subclass UCameraModifier for layered camera effects (ADS FOV zoom, sprint FOV kick, procedural recoil, hit-flinch tilt, low-health post-process vignette).

## Key Properties

- `Priority` (`uint8`): Execution order (0 runs first, 255 runs last).
- `AlphaInTime` (`float`): Seconds to blend smoothly from 0 to 1 when enabled.
- `AlphaOutTime` (`float`): Seconds to blend smoothly from 1 back to 0 when disabled.
- `Alpha` (`float`): Current active blend weight (0.0 to 1.0).

## Key Lifecycle Events

- `AddedToCamera(APlayerCameraManager* Camera)`: Called once when registered via PlayerCameraManager->AddNewCameraModifier().
- `ModifyCamera(float DeltaTime, FVector ViewLocation, FRotator ViewRotation, float FOV, FVector& NewViewLocation, FRotator& NewViewRotation, float& NewFOV)`: Applies blended camera transform and FOV adjustments each frame.

## Core Functions

### ModifyCamera

```cpp
virtual void ModifyCamera(float DeltaTime, FVector ViewLocation, FRotator ViewRotation, float FOV, FVector& NewViewLocation, FRotator& NewViewRotation, float& NewFOV)
```

Adjusts the final camera location, rotation, and FOV every frame scaled by Alpha.

- `DeltaTime`: Frame delta time in seconds.
- `ViewLocation`: Input camera world location.
- `ViewRotation`: Input camera world rotation.
- `FOV`: Input horizontal field of view in degrees.
- `NewViewLocation`: Output modified location.
- `NewViewRotation`: Output modified rotation.
- `NewFOV`: Output modified FOV.

**Blueprint node:** Blueprint Modify Camera

**Gotcha:** Always multiply your offset by Alpha (the automatic blend weight) so EnableModifier() and DisableModifier() glide smoothly instead of snapping!

```cpp
void USprintFOVModifier::ModifyCamera(float DeltaTime, FVector ViewLocation, FRotator ViewRotation, float FOV, FVector& NewViewLocation, FRotator& NewViewRotation, float& NewFOV)
{
    Super::ModifyCamera(DeltaTime, ViewLocation, ViewRotation, FOV, NewViewLocation, NewViewRotation, NewFOV);
    NewFOV = FOV + (SprintFOVBoost * Alpha);
}
```

### ModifyPostProcess

```cpp
virtual void ModifyPostProcess(float DeltaTime, float& PostProcessBlendWeight, FPostProcessSettings& PostProcessSettings)
```

Blends dynamic post-process overrides (vignette, chromatic aberration, saturation) directly onto the player's camera view.

- `DeltaTime`: Frame delta time.
- `PostProcessBlendWeight`: Output blend weight (typically set to Alpha).
- `PostProcessSettings`: Output post-process struct with bOverride_* flags enabled.

**Blueprint node:** Blueprint Modify Post Process

**Gotcha:** Remember to set the matching bOverride_* boolean (e.g. bOverride_VignetteIntensity = true) or the post-process setting is ignored.

```cpp
void ULowHealthCameraModifier::ModifyPostProcess(float DeltaTime, float& PostProcessBlendWeight, FPostProcessSettings& PostProcessSettings)
{
    PostProcessBlendWeight = Alpha;
    PostProcessSettings.bOverride_VignetteIntensity = true;
    PostProcessSettings.VignetteIntensity = 0.85f;
}
```

### EnableModifier

```cpp
virtual void EnableModifier()
```

Activates the modifier and smoothly blends Alpha from 0 to 1 over AlphaInTime seconds.

**Blueprint node:** Enable Modifier

**Gotcha:** Register your modifier once via PlayerCameraManager->AddNewCameraModifier(USprintFOVModifier::StaticClass()) and toggle it with EnableModifier() / DisableModifier().

```cpp
if (APlayerCameraManager* CamMgr = PC->PlayerCameraManager)
{
    USprintFOVModifier* Mod = Cast<USprintFOVModifier>(CamMgr->AddNewCameraModifier(USprintFOVModifier::StaticClass()));
    if (Mod) { Mod->EnableModifier(); }
}
```

### DisableModifier

```cpp
virtual void DisableModifier(bool bImmediate = false)
```

Deactivates the modifier, blending Alpha back to 0 over AlphaOutTime (or immediately if bImmediate is true).

- `bImmediate`: True to snap Alpha to 0 instantly; false to blend out smoothly.

**Blueprint node:** Disable Modifier

**Gotcha:** Pass bImmediate = true when cutting to a cinematic camera so residual gameplay FOV or tilt does not bleed into the cutscene.

```cpp
if (SprintFOVMod)
{
    SprintFOVMod->DisableModifier(false);
}
```
