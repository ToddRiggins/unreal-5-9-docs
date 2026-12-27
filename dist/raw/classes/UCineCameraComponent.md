# UCineCameraComponent — Unreal Engine 5.9 Class Reference

> Physically modeled cinema camera component with real-world focal length (mm), f-stop aperture, filmback presets, and auto-focus tracking.

- **Module:** `CinematicCamera` (`PublicDependencyModuleNames.Add("CinematicCamera");`)
- **Include:** `#include "CineCameraComponent.h"`
- **Category:** Sequencer, Camera & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCineCameraComponent/

## Overview

UCineCameraComponent extends UCameraComponent with optical camera math: instead of guessing raw FOV degrees, you set CurrentFocalLength (e.g., 24mm wide, 50mm standard, 85mm portrait), CurrentAperture (f/1.4 for creamy bokeh, f/11 for deep focus), and FocusSettings (Manual or Tracking an Actor). Add "CinematicCamera" to Build.cs.

**When to use:** Use UCineCameraComponent on ACineCameraActor or directly on a photo-mode/dialogue rig whenever you want cinematic depth-of-field and real lens controls.

## Key Properties

- `CurrentFocalLength` (`float`): Active lens focal length in millimeters (controls horizontal/vertical FOV).
- `CurrentAperture` (`float`): Active f-stop (lower values like 1.8 produce shallower depth-of-field blur).
- `FocusSettings` (`FCameraFocusSettings`): Controls Manual vs Tracking focus method, focus distance, and smooth focus interpolation.

## Key Lifecycle Events

- `GetCameraView()`: Automatically computes FOV and Depth-of-Field post-process settings from filmback, focal length, and aperture.

## Core Functions

### SetCurrentFocalLength

```cpp
void SetCurrentFocalLength(float InFocalLength)
```

Sets the active lens focal length in millimeters, clamping to the current LensSettings min/max range.

- `InFocalLength`: Focal length in mm (e.g., 24.f, 35.f, 50.f, 85.f).

**Blueprint node:** Set Current Focal Length

**Gotcha:** If your value gets clamped unexpectedly, check LensSettings.MinFocalLength and MaxFocalLength (default prime/zoom preset limits).

```cpp
const float TargetFL = bIsAimingClose ? 85.f : 35.f;
CineCam->SetCurrentFocalLength(FMath::FInterpTo(CineCam->CurrentFocalLength, TargetFL, DeltaTime, 6.f));
```

### SetFilmbackPresetByName

```cpp
void SetFilmbackPresetByName(const FString& InPresetName)
```

Switches sensor dimensions to a standard filmback preset (such as "16:9 Digital Film" or "Super 35mm").

- `InPresetName`: Exact name of a preset from GetFilmbackPresetsCopy().

**Blueprint node:** Set Filmback Preset by Name

**Gotcha:** Changing the filmback changes the effective FOV for a given focal length — just like switching between Full Frame and APS-C sensors.

```cpp
CineCam->SetFilmbackPresetByName(TEXT("16:9 Digital Film"));
```

### SetLensPresetByName

```cpp
void SetLensPresetByName(const FString& InPresetName)
```

Applies a physical lens preset (such as "35mm Prime f/1.4" or "Universal Zoom") setting focal length and aperture bounds.

- `InPresetName`: Exact preset name from GetLensPresetsCopy().

**Blueprint node:** Set Lens Preset by Name

**Gotcha:** Use "Universal Zoom" if your photo mode lets players freely slide focal length from 12mm to 200mm.

```cpp
CineCam->SetLensPresetByName(TEXT("Universal Zoom"));
```

### GetHorizontalFieldOfView

```cpp
float GetHorizontalFieldOfView() const
```

Returns the computed horizontal FOV in degrees derived from the current filmback width and focal length.

**Blueprint node:** Get Horizontal Field of View

**Gotcha:** Read-only convenience value — adjust CurrentFocalLength rather than FieldOfView directly on a UCineCameraComponent.

```cpp
CineCam->FocusSettings.FocusMethod = ECameraFocusMethod::Tracking;
CineCam->FocusSettings.TrackingFocusSettings.ActorToTrack = SpeakerActor;
CineCam->FocusSettings.TrackingFocusSettings.RelativeOffset = FVector(0.f, 0.f, 68.f);
```
