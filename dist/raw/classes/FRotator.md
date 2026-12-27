# FRotator — Unreal Engine 5.9 Class Reference

> An Euler rotation stored in degrees as Pitch (Y), Yaw (Z), and Roll (X).

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Math/Rotator.h"`
- **Category:** Math & Spatial
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FRotator/

## Overview

FRotator is the human-friendly rotation type used throughout Unreal's Actor and Controller APIs. Notice the constructor parameter order is (Pitch, Yaw, Roll) — Pitch looks up/down, Yaw turns left/right, and Roll tilts sideways.

**When to use:** Use FRotator for camera angles, character turning, and editor-exposed rotation properties. Convert to FQuat (via .Quaternion()) when composing arbitrary 3D rotations or interpolating smoothly without gimbal lock.

## Key Properties

- `Pitch` (`double`): Rotation around the Right (Y) axis in degrees (looking up/down).
- `Yaw` (`double`): Rotation around the Up (Z) axis in degrees (turning left/right).
- `Roll` (`double`): Rotation around the Forward (X) axis in degrees (tilting/banking).

## Core Functions

### Vector

```cpp
FVector Vector() const
```

Returns the unit forward direction vector pointing where this rotator faces.

**Blueprint node:** Get Forward Vector

```cpp
const FVector Start = Camera->GetComponentLocation();
const FVector End = Start + Camera->GetComponentRotation().Vector() * 5000.0;
```

### Quaternion

```cpp
FQuat Quaternion() const
```

Converts this Euler rotator into a gimbal-lock-free FQuat for 3D rotation math or FTransform construction.

**Blueprint node:** To Quaternion

```cpp
const FQuat Combined = BaseRot.Quaternion() * LocalOffsetRot.Quaternion();
SetActorRotation(Combined);
```

### RotateVector

```cpp
FVector RotateVector(const FVector& V) const
```

Rotates a local-space vector by this rotator into world space.

- `V`: Vector to rotate (e.g. a local muzzle offset).

**Blueprint node:** Rotate Vector

```cpp
const FVector MuzzleWorld = GetActorLocation() + GetActorRotation().RotateVector(FVector(80.0, 15.0, 40.0));
```

### GetNormalized

```cpp
FRotator GetNormalized() const
```

Wraps Pitch, Yaw, and Roll into the [-180, 180] degree range — essential before comparing or clamping angle differences.

**Blueprint node:** Normalize Axis

**Gotcha:** Raw subtraction (TargetRot - CurrentRot) can yield +350° instead of -10° unless you call GetNormalized()!

```cpp
const FRotator Delta = (TargetRot - GetActorRotation()).GetNormalized();
const double SignedYawError = Delta.Yaw; // Always in [-180, 180]
```
