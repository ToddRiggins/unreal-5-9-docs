# UCameraComponent — Unreal Engine 5.9 Class Reference

> Defines a viewpoint (FOV, projection, post-process settings) that a PlayerController can render through.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Camera/CameraComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCameraComponent/

## Overview

UCameraComponent is the lens through which the player sees the world. Attach it to a USpringArmComponent for third-person games, directly to a character head/capsule for first-person games, or to a standalone ACameraActor for cutscenes and security cameras.

**When to use:** Use UCameraComponent on any Pawn, vehicle, or cutscene actor that should serve as a playable or switchable camera view.

## Key Properties

- `FieldOfView` (`float`): Horizontal field of view in degrees (default 90°).
- `bUsePawnControlRotation` (`uint8`): When true (typical in 1st-person), pitches/yaws the camera directly with the PlayerController's ControlRotation.
- `PostProcessSettings` (`FPostProcessSettings`): Per-camera color grading, vignette, depth of field, and motion blur overrides.

## Core Functions

### SetFieldOfView

```cpp
void SetFieldOfView(float InFieldOfView)
```

Changes the camera's horizontal FOV at runtime — great for Aim-Down-Sights (ADS) zoom or sprint speed lines.

- `InFieldOfView`: Target FOV in degrees (e.g. 60.f for ADS, 100.f for sprint).

**Blueprint node:** Set Field Of View

```cpp
const float TargetFOV = bIsAiming ? 60.f : 90.f;
const float NewFOV = FMath::FInterpTo(FollowCamera->FieldOfView, TargetFOV, DeltaSeconds, 12.f);
FollowCamera->SetFieldOfView(NewFOV);
```

### GetCameraView

```cpp
virtual void GetCameraView(float DeltaTime, FMinimalViewInfo& DesiredView)
```

Populates an FMinimalViewInfo struct with this camera's current location, rotation, FOV, and post-process state.

- `DeltaTime`: Frame delta time.
- `DesiredView`: Output FMinimalViewInfo struct.

**Blueprint node:** Get Camera View

```cpp
const FVector Start = FollowCamera->GetComponentLocation();
const FVector End = Start + FollowCamera->GetForwardVector() * 10000.f;
```

### SetProjectionMode

```cpp
void SetProjectionMode(ECameraProjectionMode::Type InProjectionMode)
```

Switches between Perspective (3D) and Orthographic (2D/isometric/tactical map) rendering.

- `InProjectionMode`: ECameraProjectionMode::Perspective or ECameraProjectionMode::Orthographic.

**Blueprint node:** Set Projection Mode

```cpp
TacticalCam->SetProjectionMode(ECameraProjectionMode::Orthographic);
TacticalCam->SetOrthoWidth(2400.f);
```

### AddOrUpdateBlendable

```cpp
void AddOrUpdateBlendable(TScriptInterface<IBlendableInterface> InBlendableObject, float InWeight = 1.0f)
```

Applies or blends a post-process material (like night vision, underwater tint, or low-health vignette) directly on this camera.

- `InBlendableObject`: A post-process UMaterialInterface.
- `InWeight`: Blend weight from 0.0 (off) to 1.0 (full).

**Blueprint node:** Add Or Update Blendable

```cpp
FirstPersonCamera->AddOrUpdateBlendable(NightVisionMID, bNightVisionOn ? 1.0f : 0.0f);
```
