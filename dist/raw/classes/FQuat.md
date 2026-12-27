# FQuat — Unreal Engine 5.9 Class Reference

> Unit quaternion representing 3D rotations cleanly without gimbal lock, ideal for smooth slerping, spacecraft/flight controls, and bone math.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Math/Quat.h"`
- **Category:** Core C++ Objects, Math & Utility Structs
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FQuat/

## Overview

FQuat stores a 4-component double-precision quaternion (X, Y, Z, W in UE 5) that composes rotations cleanly and interpolates smoothly along the shortest 3D arc. While FRotator (Euler Pitch/Yaw/Roll) is convenient in the editor, FQuat eliminates gimbal lock when pitching past ±90 degrees—essential for flight sims, wall-running, zero-G movement, and skeletal bone transforms.

**When to use:** Use FQuat for 3D rotation composition, shortest-path interpolation (Slerp), flight/spacecraft orientations, or whenever Euler angles hit gimbal lock.

## Key Properties

- `X, Y, Z, W` (`double`): Quaternion components (Identity is 0, 0, 0, 1).
- `Identity` (`static const FQuat`): No-rotation identity quaternion.

## Core Functions

### Slerp

```cpp
static FQuat Slerp(const FQuat& Quat1, const FQuat& Quat2, double Slerp)
```

Spherical linear interpolation between two rotations at constant angular speed along the shortest arc.

- `Quat1`: Starting unit quaternion.
- `Quat2`: Target unit quaternion.
- `Slerp`: Blend alpha in [0, 1].

**Blueprint node:** Quat Slerp (KismetMathLibrary)

**Gotcha:** For frame-rate-independent smoothing, use FMath::QInterpTo(Current, Target, DeltaTime, Speed) which wraps Slerp with DeltaTime.

```cpp
const FQuat CurrentQ = GetActorQuat();
const FQuat TargetQ = FQuat::FindBetweenNormals(FVector::UpVector, GroundHit.ImpactNormal) * CurrentQ;
const FQuat SmoothQ = FQuat::Slerp(CurrentQ, TargetQ, FMath::Clamp(DeltaTime * 8.f, 0.f, 1.f));
SetActorRotation(SmoothQ);
```

### FindBetweenNormals

```cpp
static FQuat FindBetweenNormals(const FVector& Normal1, const FVector& Normal2)
```

Computes the minimal rotation quaternion that rotates unit vector Normal1 onto unit vector Normal2.

- `Normal1`: Starting normalized direction vector.
- `Normal2`: Target normalized direction vector.

**Blueprint node:** Find Look at Rotation / Quat Find Between Normals

**Gotcha:** Both input vectors MUST already be unit length; if they are not normalized, use FindBetweenVectors() instead.

```cpp
const FQuat AlignQuat = FQuat::FindBetweenNormals(FVector::UpVector, Hit.ImpactNormal);
SetActorRotation(AlignQuat);
```

### RotateVector

```cpp
FVector RotateVector(FVector V) const
```

Rotates a 3D vector by this quaternion (equivalent to Quat * Vector).

- `V`: 3D vector to rotate.

**Blueprint node:** Rotate Vector by Quat

**Gotcha:** Use UnrotateVector(V) for the inverse rotation (transforming a world direction into local space) without allocating an inverted quaternion.

```cpp
const FVector WorldOffset = GetActorQuat().RotateVector(LocalThrusterOffset);
```

### Rotator

```cpp
FRotator Rotator() const
```

Converts this quaternion back into Euler Pitch/Yaw/Roll angles (FRotator) for UI display or Blueprint APIs.

**Blueprint node:** Quat to Rotator

**Gotcha:** Avoid round-tripping FQuat -> FRotator -> FQuat every frame in 6-DOF flight games; store the authoritative orientation as an FQuat.

```cpp
const FQuat LocalPitch(FVector::RightVector, FMath::DegreesToRadians(PitchInput * TurnSpeed * DeltaTime));
AddActorLocalRotation(LocalPitch);
```
