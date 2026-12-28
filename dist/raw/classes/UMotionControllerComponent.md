# UMotionControllerComponent — Unreal Engine 5.9 Class Reference

> Component that follows a VR motion controller or hand, so you can attach controller meshes, lasers, or grab logic to it.

- **Module:** `HeadMountedDisplay` (`PublicDependencyModuleNames.Add("HeadMountedDisplay");`)
- **Include:** `#include "MotionControllerComponent.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMotionControllerComponent/

## Overview

UMotionControllerComponent tracks a motion source such as Left, Right, or a hand tracking source, and updates its transform every frame. Attach controller models or interaction components to it. It is the Unreal equivalent of a tracked controller node, like Unity's tracked pose driver or Godot's XRController3D.

**When to use:** Add two motion controller components to a VR pawn, set their Motion Source to Left and Right, and attach hand meshes or interaction tools.

## Key Properties

- `MotionSource` (`FName`): Tracked source, such as Left, Right, LeftGrip, or RightAim.
- `bDisplayDeviceModel` (`bool`): Show the controller model automatically.
- `PlayerIndex` (`int32`): Player whose controller is tracked.

## Core Functions

### SetTrackingMotionSource

```cpp
void SetTrackingMotionSource(const FName NewSource)
```

Changes which motion source the component tracks.

- `NewSource (const FName)`: Motion source name.

**Blueprint node:** Set Tracking Motion Source

**Gotcha:** Use the source names provided by the XR runtime, such as Left or Right.

```cpp
#include "MotionControllerComponent.h"

LeftController->SetTrackingMotionSource(TEXT("LeftGrip"));
```

### IsTracked

```cpp
bool IsTracked() const
```

Returns whether the controller is currently tracked.

**Blueprint node:** Is Tracked (motion controller)

**Gotcha:** Controllers lose tracking when they leave the sensors' view; hide lasers or pause interaction when false.

```cpp
if (!RightController->IsTracked())
{
    return;
}
```

### GetHandJointPosition

```cpp
FVector GetHandJointPosition(int jointIndex, bool& bValueFound)
```

Returns the position of a hand tracking joint.

- `jointIndex (int)`: Joint index.
- `bValueFound (bool&)`: Set to true if the joint was found.

**Blueprint node:** Get Hand Joint Position

**Gotcha:** Only valid when hand tracking is active.

```cpp
bool bFound = false;
FVector Tip = RightController->GetHandJointPosition(10, bFound);
```
