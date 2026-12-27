# ACameraRig_Rail — Unreal Engine 5.9 Class Reference

> Dolly-track camera rig that moves an attached camera smoothly along a spline path using a normalized 0-to-1 position.

- **Module:** `CinematicCamera` (`PublicDependencyModuleNames.Add("CinematicCamera");`)
- **Include:** `#include "CameraRig_Rail.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ACameraRig_Rail/

## Overview

ACameraRig_Rail simulates a real-world film dolly track. You attach an ACineCameraActor or ACameraActor to its RailCameraMount component and animate CurrentPositionOnRail from 0.0 to 1.0 in Sequencer or C++ to achieve smooth tracking shots.

**When to use:** Use ACameraRig_Rail for cinematic establishing shots, side-scrolling camera tracks, or smooth boss-reveal dolly movements.

## Key Lifecycle Events

- `Tick(float DeltaTime)`: Updates the RailCameraMount transform along the spline based on CurrentPositionOnRail.

## Core Functions

### GetRailSplineComponent

```cpp
USplineComponent* GetRailSplineComponent()
```

Returns the underlying USplineComponent defining the dolly track path.

**Blueprint node:** Get Rail Spline Component

**Gotcha:** Use the spline's GetSplineLength() if you want constant world-speed motion instead of normalized 0-to-1 speed.

```cpp
if (USplineComponent* Spline = CameraRail->GetRailSplineComponent())
{
    const float Length = FMath::Max(Spline->GetSplineLength(), 1.f);
    const float SpeedCmPerSec = 250.f;
    CameraRail->CurrentPositionOnRail = FMath::Clamp(CameraRail->CurrentPositionOnRail + (SpeedCmPerSec * DeltaTime) / Length, 0.f, 1.f);
}
```

### GetDefaultAttachComponent

```cpp
virtual USceneComponent* GetDefaultAttachComponent() const override
```

Returns the RailCameraMount component that moves along the spline track.

**Blueprint node:** Get Default Attach Component

**Gotcha:** Attach your camera to GetDefaultAttachComponent() rather than the root component, or the camera will stay stationary at the spline start.

```cpp
CineCamera->AttachToComponent(CameraRail->GetDefaultAttachComponent(), FAttachmentTransformRules::SnapToTargetNotIncludingScale);
```

### bLockOrientationToRail (property)

```cpp
bool bLockOrientationToRail
```

When enabled, rotates the mounted camera automatically to follow the spline tangent along the track.

**Blueprint node:** Set Lock Orientation to Rail

**Gotcha:** Set bLockOrientationToRail = false when pairing the rail with ACineCameraActor's LookAtTrackingSettings so the camera stays aimed at a moving actor.

```cpp
CameraRail->bLockOrientationToRail = false;
CameraRail->CurrentPositionOnRail = 0.0f;
```

### CurrentPositionOnRail (property)

```cpp
float CurrentPositionOnRail
```

Normalized position along the rail spline from 0.0 (start) to 1.0 (end).

**Blueprint node:** Set Current Position on Rail

**Gotcha:** In C++, if you modify CurrentPositionOnRail outside Tick while paused, call UpdateRailComponents() or let the next tick refresh the mount transform.

```cpp
CameraRail->CurrentPositionOnRail = 0.5f;
```
