# UBlendSpace — Unreal Engine 5.9 Class Reference

> 1D or 2D parameter grid that smoothly blends multiple AnimSequences based on continuous gameplay inputs like Speed and Strafe Direction.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/BlendSpace.h"`
- **Category:** Animation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlendSpace/

## Overview

UBlendSpace interpolates between sampled animations placed along one or two axes (for example, Speed 0–600 on Y and Direction -180° to +180° on X). It is the classic way to build smooth directional locomotion, aim offsets, and vehicle steering blends without snapping between discrete states.

**When to use:** Use UBlendSpace (or UBlendSpace1D / UAimOffsetBlendSpace) for continuous locomotion and aiming blends driven by 1–2 floats. For large libraries of realistic human movement with pivots and stops, consider UE 5.9 Motion Matching.

## Key Properties

- `BlendParameters` (`FBlendParameter[3]`): Axis names, min/max ranges, and grid divisions for X and Y blend inputs.
- `TargetWeightInterpolationSpeedPerSec` (`float`): Smoothing speed when transitioning between blend samples.

## Core Functions

### GetBlendParameter

```cpp
const FBlendParameter& GetBlendParameter(int32 Index) const
```

Reads the configured axis metadata (DisplayName, Min, Max) for axis 0 (Horizontal/X) or axis 1 (Vertical/Y).

- `Index`: Axis index (0 = Horizontal X, 1 = Vertical Y).

**Blueprint node:** Blend Space Axis Settings

**Gotcha:** Reading Min/Max from GetBlendParameter(0) lets C++ clamp locomotion inputs to the exact range artists authored.

```cpp
if (LocomotionBlendSpace)
{
    const FBlendParameter& SpeedAxis = LocomotionBlendSpace->GetBlendParameter(0);
    ClampedSpeed = FMath::Clamp(CurrentSpeed, SpeedAxis.Min, SpeedAxis.Max);
}
```

### GetSamplesFromBlendInput

```cpp
void GetSamplesFromBlendInput(const FVector& BlendInput, TArray<FBlendSampleData>& OutSampleDataList, int32& InOutCachedTriangulationIndex, bool bCombineAssets = true) const
```

Evaluates which animation clips and blend weights are active for a given (X, Y, 0) blend input coordinate.

- `BlendInput`: FVector(AxisX, AxisY, 0.f) blend coordinates.
- `OutSampleDataList`: Populated with active sample weights summing to 1.0.
- `InOutCachedTriangulationIndex`: Pass a persistent int32 initialized to INDEX_NONE for fast triangle lookup caching.

**Blueprint node:** BlendSpace Player Node

**Gotcha:** Keep InOutCachedTriangulationIndex as a member variable if calling this repeatedly so Unreal skips scanning every triangle.

```cpp
TArray<FBlendSampleData> Samples;
int32 CachedTri = INDEX_NONE;
LocomotionBlendSpace->GetSamplesFromBlendInput(FVector(StrafeAngle, GroundSpeed, 0.f), Samples, CachedTri);
```

### GetNumberOfBlendSamples

```cpp
int32 GetNumberOfBlendSamples() const
```

Returns how many animation sample points are placed inside the BlendSpace.

**Blueprint node:** Get Number of Blend Samples

**Gotcha:** Handy for asset validation tests to ensure no designer left an empty BlendSpace referenced in a character blueprint.

```cpp
ensureMsgf(LocomotionBlendSpace && LocomotionBlendSpace->GetNumberOfBlendSamples() > 0, TEXT("Empty BlendSpace!"));
```

### IsValidAdditive

```cpp
virtual bool IsValidAdditive() const
```

Returns true if all samples in the BlendSpace are valid additive animations (such as an Aim Offset).

**Blueprint node:** Is Valid Additive

**Gotcha:** Mixing additive and non-additive sequences in the same BlendSpace breaks pose blending — keep them consistent.

```cpp
if (AimOffsetAsset && !AimOffsetAsset->IsValidAdditive())
{
    UE_LOG(LogTemp, Warning, TEXT("%s contains non-additive animations!"), *AimOffsetAsset->GetName());
}
```
