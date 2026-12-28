# IXRTrackingSystem — Unreal Engine 5.9 Class Reference

> Low-level interface to the active XR tracking system: HMD pose, tracking origin, play area, and tracked devices.

- **Module:** `HeadMountedDisplay` (`PublicDependencyModuleNames.Add("HeadMountedDisplay");`)
- **Include:** `#include "IXRTrackingSystem.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IXRTrackingSystem/

## Overview

IXRTrackingSystem is the engine interface implemented by XR plugins such as OpenXR. It provides tracking state, the current HMD pose, tracking origin transforms, and enumeration of tracked devices. GEngine->XRSystem points to the active tracking system when XR is enabled.

**When to use:** Use IXRTrackingSystem for advanced XR code that needs direct tracking data. For common gameplay tasks, UHeadMountedDisplayFunctionLibrary is simpler.

## Core Functions

### GetCurrentPose

```cpp
virtual bool GetCurrentPose(int32 DeviceId, FQuat& CurrentOrientation, FVector& CurrentPosition)
```

Gets the current orientation and position of a tracked device.

- `DeviceId (int32)`: Device ID, e.g. IXRTrackingSystem::HMDDeviceId.
- `CurrentOrientation (FQuat&)`: Receives orientation.
- `CurrentPosition (FVector&)`: Receives position.

**Blueprint node:** C++ only

**Gotcha:** Returns false if the device is not tracked.

```cpp
#include "IXRTrackingSystem.h"

if (GEngine->XRSystem.IsValid())
{
    FQuat Orientation;
    FVector Position;
    GEngine->XRSystem->GetCurrentPose(IXRTrackingSystem::HMDDeviceId, Orientation, Position);
}
```

### DoesSupportPositionalTracking

```cpp
virtual bool DoesSupportPositionalTracking() const
```

Returns whether the tracking system supports positional (6DoF) tracking.

**Blueprint node:** C++ only

**Gotcha:** 3DoF devices only report rotation.

```cpp
const bool bSixDof = GEngine->XRSystem.IsValid() && GEngine->XRSystem->DoesSupportPositionalTracking();
```

### EnumerateTrackedDevices

```cpp
virtual bool EnumerateTrackedDevices(TArray<int32>& OutDevices, EXRTrackedDeviceType Type = EXRTrackedDeviceType::Any)
```

Lists IDs of tracked devices of a given type.

- `OutDevices (TArray<int32>&)`: Receives device IDs.
- `Type (EXRTrackedDeviceType)`: Filter by device type.

**Blueprint node:** Enumerate Tracked Devices

**Gotcha:** Device IDs can change when devices reconnect.

```cpp
TArray<int32> Devices;
GEngine->XRSystem->EnumerateTrackedDevices(Devices, EXRTrackedDeviceType::Controller);
```
