# UHeadMountedDisplayFunctionLibrary — Unreal Engine 5.9 Class Reference

> Blueprint and C++ helpers for VR headsets: enable the HMD, read head pose, set tracking origin, and configure the spectator screen.

- **Module:** `XRBase` (`PublicDependencyModuleNames.Add("XRBase");`)
- **Include:** `#include "HeadMountedDisplayFunctionLibrary.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHeadMountedDisplayFunctionLibrary/

## Overview

UHeadMountedDisplayFunctionLibrary is the main gameplay-facing XR library. It answers whether a headset is enabled, returns the head orientation and position, sets the tracking origin (floor or eye level), and controls world scale and spectator screen output. It is similar to Unity's XR InputDevices head pose queries or Godot's XRServer.

**When to use:** Use it in VR games to check headset state, recenter the view, or switch tracking origin. For controller poses, use UMotionControllerComponent.

## Core Functions

### IsHeadMountedDisplayEnabled

```cpp
static bool IsHeadMountedDisplayEnabled()
```

Returns true if a head-mounted display is enabled.

**Blueprint node:** Is Head Mounted Display Enabled

**Gotcha:** Returns false in desktop play even if a headset is connected but disabled.

```cpp
#include "HeadMountedDisplayFunctionLibrary.h"

if (UHeadMountedDisplayFunctionLibrary::IsHeadMountedDisplayEnabled())
{
    SetupVRControls();
}
```

### GetOrientationAndPosition

```cpp
static void GetOrientationAndPosition(FRotator& DeviceRotation, FVector& DevicePosition)
```

Returns the HMD orientation and position in tracking space.

- `DeviceRotation (FRotator&)`: Receives head rotation.
- `DevicePosition (FVector&)`: Receives head position.

**Blueprint node:** Get Orientation and Position

**Gotcha:** The position is relative to the tracking origin, not the world.

```cpp
FRotator HeadRot;
FVector HeadPos;
UHeadMountedDisplayFunctionLibrary::GetOrientationAndPosition(HeadRot, HeadPos);
```

### SetTrackingOrigin

```cpp
static void SetTrackingOrigin(EHMDTrackingOrigin::Type Origin)
```

Sets the tracking origin to floor level or eye level.

- `Origin (EHMDTrackingOrigin::Type)`: Floor or eye level.

**Blueprint node:** Set Tracking Origin

**Gotcha:** Changing the origin moves the player's view height; do it during setup, not mid-action.

```cpp
UHeadMountedDisplayFunctionLibrary::SetTrackingOrigin(EHMDTrackingOrigin::Floor);
```

### ResetOrientationAndPosition

```cpp
static void ResetOrientationAndPosition(float Yaw = 0.f, EOrientPositionSelector::Type Options = EOrientPositionSelector::OrientationAndPosition)
```

Recenters the headset orientation and position.

- `Yaw (float)`: Yaw to reset to.

**Blueprint node:** Reset Orientation and Position

**Gotcha:** Recentering changes the player's forward direction.

```cpp
UHeadMountedDisplayFunctionLibrary::ResetOrientationAndPosition();
```
