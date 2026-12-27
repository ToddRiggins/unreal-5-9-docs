# UCurveFloat — Unreal Engine 5.9 Class Reference

> Designer-authored 1D float spline curve asset — drives weapon damage falloff, recoil, dash easing, XP scaling, and timeline animations.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Curves/CurveFloat.h"`
- **Category:** Assets, Curves & Editor Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCurveFloat/

## Overview

UCurveFloat stores a keyframed FRichCurve that designers can sculpt visually with cubic tangents in the Unreal Curve Editor. Instead of burying magic math formulas in C++, expose a UCurveFloat* UPROPERTY and sample GetFloatValue(Input) at runtime.

**When to use:** Use UCurveFloat for weapon damage falloff over distance, dash velocity easing, camera FOV transitions, AI detection speed, engine RPM torque, and level-up XP curves.

## Key Properties

- `FloatCurve` (`FRichCurve`): Underlying keyframe curve supporting linear, constant, and cubic Bezier interpolation.

## Key Lifecycle Events

- `GetFloatValue(float InTime)`: Evaluates the curve at InTime (e.g., distance, normalized alpha, or elapsed seconds).

## Core Functions

### GetFloatValue

```cpp
float GetFloatValue(float InTime) const
```

Evaluates the float curve at the given X coordinate (InTime) and returns the interpolated Y value.

- `InTime`: Input X value along the curve (time, distance, level, or 0..1 alpha).

**Blueprint node:** Get Float Value

**Gotcha:** Always null-check your UCurveFloat* pointer before calling GetFloatValue() so a missing designer asset falls back cleanly instead of crashing.

```cpp
const float DistanceMeters = FVector::Dist(MuzzleLoc, Hit.ImpactPoint) / 100.f;
const float FalloffMult = DamageFalloffCurve ? DamageFalloffCurve->GetFloatValue(DistanceMeters) : 1.0f;
const float FinalDamage = BaseDamage * FalloffMult;
```

### GetTimeRange

```cpp
void GetTimeRange(float& MinTime, float& MaxTime) const
```

Returns the minimum and maximum X-axis keyframe bounds authored on this curve.

- `MinTime`: Out parameter receiving the first keyframe time.
- `MaxTime`: Out parameter receiving the last keyframe time.

**Blueprint node:** Get Time Range

**Gotcha:** Sampling outside [MinTime, MaxTime] clamps to the first/last key value by default unless Pre/Post Infinity Extrapolation is changed.

```cpp
float MinT = 0.f, MaxT = 0.5f;
if (DashSpeedCurve) { DashSpeedCurve->GetTimeRange(MinT, MaxT); }
const float DashDuration = MaxT;
```

### GetValueRange

```cpp
void GetValueRange(float& MinValue, float& MaxValue) const
```

Returns the minimum and maximum Y-axis values reached by keyframes on the curve.

- `MinValue`: Out parameter receiving the minimum keyframe value.
- `MaxValue`: Out parameter receiving the maximum keyframe value.

**Blueprint node:** Get Value Range

**Gotcha:** Great for normalizing UI progress bars or validating designer-authored curves.

```cpp
float MinTorque = 0.f, MaxTorque = 0.f;
TorqueCurve->GetValueRange(MinTorque, MaxTorque);
```

### GetCurves

```cpp
virtual TArray<FRichCurveEditInfoConst> GetCurves() const override
```

Returns read-only metadata handles to the internal FRichCurve(s) for editor tooling.

**Blueprint node:** C++ Curve API

**Gotcha:** For 3-channel XYZ curves use UCurveVector; for RGBA gradients use UCurveLinearColor.

```cpp
const float Scale = PopCurve ? PopCurve->GetFloatValue(ElapsedAlpha) : ElapsedAlpha;
```
