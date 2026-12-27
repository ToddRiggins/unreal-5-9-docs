# FVector — Unreal Engine 5.9 Class Reference

> A 3D point or direction (X, Y, Z) in double precision (UE 5.x Large World Coordinates).

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Math/Vector.h"`
- **Category:** Math & Spatial
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FVector/

## Overview

FVector represents a 3D position, direction, velocity, or scale in Unreal's left-handed Z-up coordinate system (X = Forward, Y = Right, Z = Up; 1 unit = 1 cm). Since Unreal Engine 5, FVector stores double-precision components (FVector3d) so large open worlds stay accurate kilometers from the origin.

**When to use:** Use FVector for world locations, movement directions, velocities, and offsets. Use FVector2D for 2D UI or stick axes, and FRotator / FQuat for orientations.

## Key Properties

- `X, Y, Z` (`double`): Coordinate components (X = Forward, Y = Right, Z = Up).
- `FVector::ZeroVector` (`static const FVector`): (0, 0, 0) constant.
- `FVector::ForwardVector / UpVector / RightVector` (`static const FVector`): Unit axis constants: (1,0,0), (0,0,1), and (0,1,0).

## Core Functions

### FVector::Dist / DistSquared

```cpp
static double Dist(const FVector& V1, const FVector& V2)
```

Computes the Euclidean distance between two points. Use DistSquared when only comparing against a threshold to skip the square root.

- `V1, V2`: The two 3D points to measure between.

**Blueprint node:** Distance (Vector)

```cpp
const double Range = 200.0;
if (FVector::DistSquared(GetActorLocation(), Enemy->GetActorLocation()) <= Range * Range)
{
    TriggerMeleeHit(Enemy);
}
```

### GetSafeNormal

```cpp
FVector GetSafeNormal(double Tolerance = UE_SMALL_NUMBER) const
```

Returns a unit-length (length 1.0) copy of the vector, safely returning ZeroVector if the vector is too small to normalize.

- `Tolerance`: Minimum squared length below which ZeroVector is returned instead of NaN.

**Blueprint node:** Normalize

**Gotcha:** Prefer GetSafeNormal() over GetUnsafeNormal() so zero-length input never produces NaN positions.

```cpp
const FVector AimDir = (Target->GetActorLocation() - TurretLoc).GetSafeNormal();
SpawnProjectile(TurretLoc, AimDir.Rotation());
```

### DotProduct / CrossProduct

```cpp
static double DotProduct(const FVector& A, const FVector& B)
```

DotProduct measures alignment (+1 same direction, 0 perpendicular, -1 opposite). CrossProduct returns a vector perpendicular to both inputs.

- `A, B`: Input vectors (normalize both first when testing angles with DotProduct).

**Blueprint node:** Dot Product / Cross Product

```cpp
const FVector ToEnemy = (Enemy->GetActorLocation() - GetActorLocation()).GetSafeNormal();
const double FacingDot = FVector::DotProduct(GetActorForwardVector(), ToEnemy);
const bool bInFrontCone = FacingDot > 0.707; // Within ~45 degrees
```

### Size / Size2D

```cpp
double Size() const
```

Returns the vector's length (magnitude) in 3D (Size) or horizontally ignoring Z (Size2D — great for ground speed).

**Blueprint node:** Vector Length / Vector Length XY

```cpp
const double GroundSpeed = Character->GetVelocity().Size2D();
```

### Rotation

```cpp
FRotator Rotation() const
```

Converts a direction vector into an FRotator pointing along that direction (Roll = 0).

**Blueprint node:** Rotation from XVector

```cpp
FVector ToPlayer = Player->GetActorLocation() - GetActorLocation();
ToPlayer.Z = 0.0;
SetActorRotation(ToPlayer.Rotation());
```
