# UAnimComposite — Unreal Engine 5.9 Class Reference

> An animation asset that plays several animation segments back to back as one timeline.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimComposite.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAnimComposite/

## Overview

UAnimComposite stitches animation segments into a single asset. Unlike a montage, it has no sections or slots of its own; segments are laid out on AnimationTrack. It is useful for building a longer motion from shorter clips without creating a montage.

**When to use:** Use UAnimComposite to chain clips into one playable asset. Use UAnimMontage when you need sections, slots, or gameplay-driven montage playback.

## Key Properties

- `AnimationTrack` (`FAnimTrack`): The track of animation segments that make up the composite.

## Core Functions

### SetCompositeLength

```cpp
virtual void SetCompositeLength(float InLength)
```

Sets the length of the composite timeline.

- `InLength (float)`: New length in seconds.

**Blueprint node:** C++ only

**Gotcha:** Changing the length changes how segments are timed on the composite.

```cpp
#include "Animation/AnimComposite.h"

Composite->SetCompositeLength(4.0f);
```

### GetAnimationPose

```cpp
virtual void GetAnimationPose(FAnimationPoseData& OutPoseData, const FAnimExtractContext& ExtractionContext) const
```

Extracts the pose at a time in the composite.

- `OutPoseData (FAnimationPoseData&)`: Pose and curves to fill.
- `ExtractionContext (const FAnimExtractContext&)`: Time and extraction options.

**Blueprint node:** C++ only

**Gotcha:** The time is composite time, not the local time of one segment.

```cpp
FAnimationPoseData PoseData;
FAnimExtractContext Extract(1.25);
Composite->GetAnimationPose(PoseData, Extract);
```

### HasRootMotion

```cpp
virtual bool HasRootMotion()
```

Returns whether the composite contributes root motion.

**Blueprint node:** C++ only

**Gotcha:** Root motion still depends on the anim instance and movement setup enabling it.

```cpp
if (Composite->HasRootMotion())
{
    // Root motion is available on this composite.
}
```
