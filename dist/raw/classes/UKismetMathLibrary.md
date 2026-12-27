# UKismetMathLibrary — Unreal Engine 5.9 Class Reference

> Blueprint-exposed math library packed with LookAt rotations, smooth interpolation, easing curves, and range mapping.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Kismet/KismetMathLibrary.h"`
- **Category:** Utility Libraries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UKismetMathLibrary/

## Overview

While FMath covers low-level C++ math, UKismetMathLibrary adds high-level game math helpers like FindLookAtRotation, RInterpTo, MapRangeClamped, Ease, and random points in bounding boxes — all sharing the exact same names as their Blueprint nodes.

**When to use:** Use UKismetMathLibrary for FindLookAtRotation, MapRangeClamped, and Ease curves. For simple Clamp/Lerp/FInterpTo/Sin/Cos in C++, FMath is even lighter and already included via CoreMinimal.h.

## Core Functions

### FindLookAtRotation

```cpp
static FRotator FindLookAtRotation(const FVector& Start, const FVector& Target)
```

Returns the world rotation needed for an object at Start to look directly at Target.

- `Start`: Origin world position (e.g. turret or NPC).
- `Target`: Target world position to face.

**Blueprint node:** Find Look at Rotation

```cpp
const FRotator Desired = UKismetMathLibrary::FindLookAtRotation(GetActorLocation(), Player->GetActorLocation());
const FRotator Smoothed = FMath::RInterpTo(GetActorRotation(), Desired, DeltaSeconds, 5.f);
SetActorRotation(Smoothed);
```

### MapRangeClamped

```cpp
static double MapRangeClamped(double Value, double InRangeA, double InRangeB, double OutRangeA, double OutRangeB)
```

Remaps Value from [InRangeA, InRangeB] into [OutRangeA, OutRangeB], clamping the output so it never overshoots.

- `Value`: Input number (e.g. current speed or distance).
- `InRangeA, InRangeB`: Expected input range.
- `OutRangeA, OutRangeB`: Desired output range.

**Blueprint node:** Map Range Clamped

```cpp
const float EnginePitch = UKismetMathLibrary::MapRangeClamped(Speed, 0.0, 1800.0, 0.8, 2.0);
EngineAudio->SetPitchMultiplier(EnginePitch);
```

### RandomPointInBoundingBox

```cpp
static FVector RandomPointInBoundingBox(const FVector& Center, const FVector& HalfSize)
```

Generates a uniform random 3D point inside an axis-aligned box — ideal for loot drops, weather, or spawners.

- `Center`: World-space center of the box.
- `HalfSize`: Half-extents along X, Y, Z.

**Blueprint node:** Random Point in Bounding Box

```cpp
const FVector DropPos = UKismetMathLibrary::RandomPointInBoundingBox(ArenaCenter, FVector(800.0, 800.0, 0.0));
```

### Ease

```cpp
static double Ease(double A, double B, double Alpha, TEnumAsByte<EEasingFunc::Type> EasingFunc, double BlendExp = 2.0, int32 Steps = 2)
```

Interpolates between A and B using smooth game-feel curves (EaseIn, EaseOut, EaseInOut, Circular, Expo) instead of robotic linear motion.

- `A, B`: Start and end values.
- `Alpha`: Normalized progress from 0.0 to 1.0.
- `EasingFunc`: Curve type such as EEasingFunc::EaseInOut.

**Blueprint node:** Ease

```cpp
const double DoorY = UKismetMathLibrary::Ease(0.0, 220.0, OpenAlpha, EEasingFunc::EaseInOut, 2.5);
```
