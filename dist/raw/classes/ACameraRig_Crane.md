# ACameraRig_Crane — Unreal Engine 5.9 Class Reference

> Film jib and crane camera rig controlled by pitch, yaw, and telescoping arm length for sweeping vertical and orbital shots.

- **Module:** `CinematicCamera` (`PublicDependencyModuleNames.Add("CinematicCamera");`)
- **Include:** `#include "CameraRig_Crane.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ACameraRig_Crane/

## Overview

ACameraRig_Crane models a real-world camera jib with CranePitch, CraneYaw, and CraneArmLength parameters. Attaching a camera to its mount lets you pull up and over environments, sweep around heroes, or perform dramatic reveal shots with minimal keyframes.

**When to use:** Use ACameraRig_Crane for sweeping vertical reveals, victory-screen crane lifts, and orbital showcase cameras.

## Key Lifecycle Events

- `Tick(float DeltaTime)`: Updates the crane arm pitch, yaw, and extension transforms each frame.

## Core Functions

### GetDefaultAttachComponent

```cpp
virtual USceneComponent* GetDefaultAttachComponent() const override
```

Returns the CraneCameraMount scene component at the tip of the crane arm.

**Blueprint node:** Get Default Attach Component

**Gotcha:** Always attach your camera to GetDefaultAttachComponent() so it rides at the end of the extending crane arm.

```cpp
VictoryCamera->AttachToComponent(CameraCrane->GetDefaultAttachComponent(), FAttachmentTransformRules::SnapToTargetNotIncludingScale);
```

### CranePitch (property)

```cpp
float CranePitch
```

Vertical elevation angle of the crane arm in degrees.

**Blueprint node:** Set Crane Pitch

**Gotcha:** Combine CranePitch with bLockMountPitch = false when you want the camera to stay level with the horizon while rising.

```cpp
CameraCrane->CranePitch = FMath::FInterpTo(CameraCrane->CranePitch, 35.0f, DeltaTime, 1.5f);
CameraCrane->CraneArmLength = FMath::FInterpTo(CameraCrane->CraneArmLength, 900.0f, DeltaTime, 1.5f);
```

### CraneYaw (property)

```cpp
float CraneYaw
```

Horizontal swing angle of the crane arm in degrees.

**Blueprint node:** Set Crane Yaw

**Gotcha:** Smoothly interpolate CraneYaw with FInterpTo to avoid sudden angular snaps.

```cpp
CameraCrane->CraneYaw = FMath::Fmod(CameraCrane->CraneYaw + 18.0f * DeltaTime, 360.0f);
```

### CraneArmLength (property)

```cpp
float CraneArmLength
```

Telescoping reach of the crane arm in centimeters.

**Blueprint node:** Set Crane Arm Length

**Gotcha:** Remember Unreal units are centimeters—a 6-meter crane arm is 600.0f.

```cpp
CameraCrane->CraneArmLength = 600.0f;
CameraCrane->bLockMountPitch = false;
CameraCrane->bLockMountYaw = false;
```
