# ACineCameraActor — Unreal Engine 5.9 Class Reference

> Film-grade camera actor with real-world lens presets (35mm, 50mm, 85mm), sensor filmback, aperture/depth-of-field, and automatic Look-At actor tracking.

- **Module:** `CinematicCamera` (`PublicDependencyModuleNames.Add("CinematicCamera");`)
- **Include:** `#include "CineCameraActor.h"`
- **Category:** Sequencer, Camera & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ACineCameraActor/

## Overview

ACineCameraActor wraps a UCineCameraComponent and adds built-in Look-At Tracking so the camera smoothly pans to follow a target actor or bone. It is the standard camera for Sequencer cutscenes, dialogue close-ups, photo mode, and main-menu backdrops. Add "CinematicCamera" to Build.cs.

**When to use:** Use ACineCameraActor for cutscenes, conversation cameras, boss reveals, and photo modes where real-world focal length and shallow depth-of-field matter. For ordinary third-person gameplay, a UCameraComponent on a USpringArmComponent is lighter.

## Key Properties

- `LookatTrackingSettings` (`FCameraLookatTrackingSettings`): Configures automatic target actor tracking, interpolation speed, and relative offset.

## Key Lifecycle Events

- `GetCineCameraComponent()`: Returns the typed UCineCameraComponent to adjust focal length, aperture, and focus distance.

## Core Functions

### GetCineCameraComponent

```cpp
UCineCameraComponent* GetCineCameraComponent() const
```

Returns the actor's UCineCameraComponent so you can tweak focal length, aperture (f-stop), and focus settings.

**Blueprint node:** Get Cine Camera Component

**Gotcha:** Remember to include "CineCameraComponent.h" and add "CinematicCamera" to Build.cs.

```cpp
if (UCineCameraComponent* CineCam = DialogueCam->GetCineCameraComponent())
{
    CineCam->CurrentFocalLength = 85.f;
    CineCam->CurrentAperture = 2.0f;
}
PC->SetViewTargetWithBlend(DialogueCam, 0.5f, VTBlend_Cubic);
```

### GetLookatTrackingPosition

```cpp
FVector GetLookatTrackingPosition() const
```

Returns the current world-space point the Cine Camera is aiming at when Look-At Tracking is enabled.

**Blueprint node:** C++ Camera Helper

**Gotcha:** Enable LookatTrackingSettings.bEnableLookAtTracking = true and assign ActorToTrack for automatic smooth framing.

```cpp
DialogueCam->LookatTrackingSettings.bEnableLookAtTracking = true;
DialogueCam->LookatTrackingSettings.ActorToTrack = TargetNPC;
DialogueCam->LookatTrackingSettings.RelativeOffset = FVector(0.f, 0.f, 65.f); // Head height
DialogueCam->LookatTrackingSettings.LookAtTrackingInterpSpeed = 6.f;
```

### GetCameraComponent

```cpp
UCameraComponent* GetCameraComponent() const
```

Inherited accessor returning the camera as a base UCameraComponent pointer.

**Blueprint node:** Get Camera Component

**Gotcha:** Prefer GetCineCameraComponent() when you need focal length, filmback, or focus settings.

```cpp
PC->SetViewTargetWithBlend(PlayerCharacter, 0.6f, VTBlend_EaseInOut, 2.0f);
```

### SetActorTransform

```cpp
bool SetActorTransform(const FTransform& NewTransform, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)
```

Repositions the Cine Camera cleanly before blending into a shot (pass ETeleportType::TeleportPhysics to avoid motion blur streaks).

- `NewTransform`: World transform for the camera cut.
- `bSweep`: Usually false for cinematic cameras.
- `OutSweepHitResult`: Optional sweep result.
- `Teleport`: Use ETeleportType::TeleportPhysics to reset temporal AA / motion blur history.

**Blueprint node:** Set Actor Transform

**Gotcha:** Also call PC->PlayerCameraManager->SetGameCameraCutThisFrame() on hard cuts so Lumen and TSR reset temporal history cleanly.

```cpp
CineCamActor->SetActorTransform(NewShotTransform, false, nullptr, ETeleportType::TeleportPhysics);
PC->PlayerCameraManager->SetGameCameraCutThisFrame();
```
