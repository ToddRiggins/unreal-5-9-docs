# UBlendSpace1D — Unreal Engine 5.9 Class Reference

> A blend space with a single axis, used to blend animations such as idle, walk, and run from one input value.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/BlendSpace1D.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlendSpace1D/

## Overview

UBlendSpace1D is the one-axis version of UBlendSpace. Animation samples are placed along one input, such as movement speed, and playback blends the neighboring samples. It derives from UBlendSpace, so the same asset and Anim Graph player rules apply, but GetNumAxes returns 1. UBlendSpace already has a reference page; this page covers the one-dimensional asset.

**When to use:** Use UBlendSpace1D when one gameplay value, such as speed, should blend between clips. Use UBlendSpace when two values, such as speed and direction, both matter.

## Key Properties

- `bScaleAnimation` (`bool`): Whether to scale animation playback speed along the axis to match the input value.

## Core Functions

### GetNumAxes

```cpp
virtual int32 GetNumAxes()
```

Returns the number of axes this blend space uses. UBlendSpace1D returns 1.

**Blueprint node:** C++ only

**Gotcha:** Do not assume a second axis exists when sampling the blend space.

```cpp
#include "Animation/BlendSpace1D.h"

if (BlendSpace1D && BlendSpace1D->GetNumAxes() == 1)
{
    // Drive the single axis from movement speed.
}
```

### GetAxisToScale

```cpp
virtual EBlendSpaceAxis GetAxisToScale()
```

Returns the axis used to scale animation playback speed.

**Blueprint node:** C++ only

**Gotcha:** Scaling only applies when bScaleAnimation is enabled.

```cpp
EBlendSpaceAxis Axis = BlendSpace1D->GetAxisToScale();
```

### GetSnappedSampleValues

```cpp
virtual void GetSnappedSampleValues(TArray<FVector>& OutSampleValues) const
```

Returns the snapped sample positions, one per sample, without moving the samples.

- `OutSampleValues (TArray<FVector>&)`: Receives one snapped position per sample.

**Blueprint node:** C++ only

**Gotcha:** Only the first axis is meaningful for a 1D blend space.

```cpp
TArray<FVector> Samples;
BlendSpace1D->GetSnappedSampleValues(Samples);
```
