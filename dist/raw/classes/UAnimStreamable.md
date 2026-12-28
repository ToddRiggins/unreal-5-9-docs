# UAnimStreamable — Unreal Engine 5.9 Class Reference

> An animation sequence that streams compressed chunks instead of keeping the whole animation resident.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimStreamable.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAnimStreamable/

## Overview

UAnimStreamable is a streamable form of an animation sequence. It can be initialized from a source UAnimSequence and stores chunked platform data so long animations do not have to stay fully loaded. It still behaves as an animation asset that anim nodes can play.

**When to use:** Use UAnimStreamable for long animations where memory matters and streaming is enabled. Short gameplay animations are usually normal UAnimSequence assets.

## Key Properties

- `NumFrames` (`int32`): Number of frames in the streamable animation.
- `SamplingFrameRate` (`FFrameRate`): Frame rate used to sample the animation.
- `bEnableRootMotion` (`bool`): Whether root motion is enabled for this animation.
- `Interpolation` (`EAnimInterpolationType`): Interpolation used between animation keys.

## Core Functions

### InitFrom

```cpp
void InitFrom(const UAnimSequence* InSourceSequence)
```

Builds the streamable animation from a source animation sequence.

- `InSourceSequence (const UAnimSequence*)`: Sequence to copy from.

**Blueprint node:** C++ only (editor)

**Gotcha:** Use this when creating the asset, not every frame during play.

```cpp
#include "Animation/AnimStreamable.h"

Streamable->InitFrom(SourceSequence);
```

### GetNumberOfSampledKeys

```cpp
virtual int32 GetNumberOfSampledKeys()
```

Returns the number of sampled keys.

**Blueprint node:** C++ only

**Gotcha:** Key count depends on the sampling frame rate.

```cpp
const int32 Keys = Streamable->GetNumberOfSampledKeys();
```

### GetAnimationPose

```cpp
virtual void GetAnimationPose(FAnimationPoseData& OutPoseData, const FAnimExtractContext& ExtractionContext) const
```

Extracts a pose, using streamed chunks as needed.

- `OutPoseData (FAnimationPoseData&)`: Pose output.
- `ExtractionContext (const FAnimExtractContext&)`: Time and extraction options.

**Blueprint node:** C++ only

**Gotcha:** If the needed chunk is not loaded yet, playback can fall back until streaming catches up.

```cpp
FAnimationPoseData PoseData;
FAnimExtractContext Extract(0.5);
Streamable->GetAnimationPose(PoseData, Extract);
```
