# UAnimSequence — Unreal Engine 5.9 Class Reference

> Single keyframed skeletal animation clip asset (idle, run, jump, reload) targeting a USkeleton.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimSequence.h"`
- **Category:** Animation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAnimSequence/

## Overview

UAnimSequence stores compressed bone transforms, animation curves, sync markers, root motion, and AnimNotifies for one clip. It is the raw building block used inside AnimGraph state machines, BlendSpaces, Motion Matching databases, and AnimMontages.

**When to use:** Reference UAnimSequence when driving Dynamic Montage creation (PlaySlotAnimationAsDynamicMontage), sampling root motion or clip length, or feeding AnimGraph sequence players via data assets.

## Key Properties

- `bEnableRootMotion` (`bool`): Extracts root bone delta movement to drive character physics/capsule movement.
- `RateScale` (`float`): Default playback speed multiplier authored on the asset.
- `AdditiveAnimType` (`TEnumAsByte<EAdditiveAnimationType>`): Whether this clip is a normal full pose or an additive delta (LocalSpace / MeshSpace).

## Core Functions

### GetPlayLength

```cpp
virtual float GetPlayLength() const override
```

Returns the clip's duration in seconds.

**Blueprint node:** Get Play Length

**Gotcha:** Does not automatically divide by RateScale — account for RateScale if the asset overrides it.

```cpp
if (UAnimInstance* AnimInst = GetMesh()->GetAnimInstance())
{
    if (InteractAnim)
    {
        AnimInst->PlaySlotAnimationAsDynamicMontage(InteractAnim, FName("DefaultSlot"), 0.15f, 0.2f);
        const float Duration = InteractAnim->GetPlayLength();
    }
}
```

### ExtractRootMotion

```cpp
FTransform ExtractRootMotion(float StartTime, float DeltaTime, bool bAllowLooping) const
```

Computes the root-bone displacement and rotation over a time window, useful for predicting dash/vault landing spots before playing the animation.

- `StartTime`: Start time in seconds within the sequence.
- `DeltaTime`: Window length in seconds to integrate root motion over.
- `bAllowLooping`: Whether to wrap past GetPlayLength() back to 0.

**Blueprint node:** Extract Root Motion

**Gotcha:** Only returns non-identity transforms when bEnableRootMotion is enabled and the root bone actually moves in the clip.

```cpp
const FTransform TotalRootDelta = DodgeAnim->ExtractRootMotion(0.f, DodgeAnim->GetPlayLength(), false);
const float RollDistanceCm = TotalRootDelta.GetTranslation().Size();
```

### GetNumberOfSampledKeys

```cpp
int32 GetNumberOfSampledKeys() const
```

Returns the total number of sampled frames in the animation sequence.

**Blueprint node:** Get Number of Frames

**Gotcha:** Preferred over older GetNumberOfFrames() helpers in UE5.

```cpp
UE_LOG(LogTemp, Log, TEXT("%s has %d keys (%.2fs)"), *Clip->GetName(), Clip->GetNumberOfSampledKeys(), Clip->GetPlayLength());
```

### GetTimeAtFrame

```cpp
float GetTimeAtFrame(const int32 Frame) const
```

Converts a 0-based frame index into the exact playback timestamp in seconds.

- `Frame`: Zero-based frame index.

**Blueprint node:** Get Time at Frame

**Gotcha:** Useful for syncing gameplay hitboxes or VFX directly to an animator's exact contact frame.

```cpp
const float ImpactDelay = PunchClip->GetTimeAtFrame(14);
```
