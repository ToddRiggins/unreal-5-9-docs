# FTransform — Unreal Engine 5.9 Class Reference

> Combines Rotation (FQuat), Translation (FVector), and 3D Scale (FVector) into one spatial transform.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Math/Transform.h"`
- **Category:** Math & Spatial
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FTransform/

## Overview

FTransform represents an object's complete pose in 3D space. It is used when spawning actors, reading socket transforms on skeletal meshes, converting points between local and world space, and positioning instanced meshes.

**When to use:** Use FTransform whenever you need position + rotation + scale together (such as SpawnActorDeferred, socket transforms, or local-to-world conversions).

## Key Properties

- `FTransform::Identity` (`static const FTransform`): Zero translation, identity rotation, and (1, 1, 1) scale.

## Core Functions

### GetLocation / GetRotation / GetScale3D

```cpp
FVector GetLocation() const
```

Reads the translation, quaternion rotation (or Rotator()), or 3D scale stored in the transform.

**Blueprint node:** Break Transform

```cpp
const FTransform SocketTM = GetMesh()->GetSocketTransform(TEXT("MuzzleSocket"));
const FVector MuzzleLoc = SocketTM.GetLocation();
const FRotator MuzzleRot = SocketTM.Rotator();
```

### TransformPosition / InverseTransformPosition

```cpp
FVector TransformPosition(const FVector& V) const
```

Converts a point from local space to world space (TransformPosition) or from world space into this transform's local space (InverseTransformPosition).

- `V`: Point to convert (affected by translation, rotation, and scale).

**Blueprint node:** Transform Location / Inverse Transform Location

```cpp
const FVector LocalHit = HitActor->GetActorTransform().InverseTransformPosition(Hit.ImpactPoint);
```

### TransformVectorNoScale

```cpp
FVector TransformVectorNoScale(const FVector& V) const
```

Rotates a direction vector from local space to world space without applying translation or scale.

- `V`: Local-space direction vector.

**Blueprint node:** Transform Direction

```cpp
const FVector WorldDir = GetActorTransform().TransformVectorNoScale(FVector(1.0, 0.0, 0.25)).GetSafeNormal();
```

### GetRelativeTransform

```cpp
FTransform GetRelativeTransform(const FTransform& Other) const
```

Computes this transform expressed relative to another transform (useful for saving attachment offsets or IK targets).

- `Other`: The parent/reference transform.

**Blueprint node:** Make Relative Transform

```cpp
const FTransform HandOffset = GrabbedActor->GetActorTransform().GetRelativeTransform(HandTransform);
```
