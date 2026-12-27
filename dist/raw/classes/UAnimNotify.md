# UAnimNotify — Unreal Engine 5.9 Class Reference

> Single-frame animation event marker that fires footstep audio, VFX bursts, weapon impacts, or gameplay events at exact clip frames.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimNotifies/AnimNotify.h"`
- **Category:** Motion Matching, IK & Animation Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAnimNotify/

## Overview

UAnimNotify is placed on a specific frame of an AnimSequence or AnimMontage timeline. When playback crosses that frame, Unreal calls Notify() with the owning USkeletalMeshComponent and animation asset—making it the cleanest way to sync footsteps, muzzle flashes, shell ejections, and Gameplay Events with animation timing.

**When to use:** Subclass UAnimNotify for instantaneous one-frame events tied to animation timing; use UAnimNotifyState instead for duration windows with Begin/Tick/End.

## Key Properties

- `bShouldFireInEditor` (`bool`): When true, the notify also executes while scrubbing in Persona / Animation Editor.

## Key Lifecycle Events

- `Notify()`: Called once on the exact frame the animation playback crosses this notify marker.

## Core Functions

### Notify

```cpp
virtual void Notify(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, const FAnimNotifyEventReference& EventReference)
```

Executes the notify's gameplay, audio, or VFX logic when the animation reaches the marker frame.

- `MeshComp`: Skeletal mesh playing the animation (use GetOwner() to reach the ACharacter).
- `Animation`: The AnimSequence or AnimMontage that triggered this notify.
- `EventReference`: Context struct containing notify metadata and triggering weight.

**Blueprint node:** Received Notify (override in Blueprint subclass)

**Gotcha:** MeshComp->GetOwner() can be a preview actor in the Animation Editor—guard gameplay code with World->IsGameWorld() or null-check your character cast.

```cpp
void UAnimNotify_Footstep::Notify(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, const FAnimNotifyEventReference& EventReference)
{
    Super::Notify(MeshComp, Animation, EventReference);
    if (!MeshComp) return;
    if (AMyCharacter* Char = Cast<AMyCharacter>(MeshComp->GetOwner()))
    {
        Char->PlayFootstepForBone(FootBoneName);
    }
}
```

### GetNotifyName

```cpp
virtual FString GetNotifyName_Implementation() const
```

Returns the display label shown directly on the animation timeline track in the editor.

**Blueprint node:** Get Notify Name

**Gotcha:** Override GetNotifyName_Implementation() to show concise labels like 'Footstep (L)' instead of the raw C++ class name.

```cpp
FString UAnimNotify_Footstep::GetNotifyName_Implementation() const
{
    return FString::Printf(TEXT("Footstep: %s"), *FootBoneName.ToString());
}
```

### GetDefaultTriggerWeightThreshold

```cpp
virtual float GetDefaultTriggerWeightThreshold() const
```

Returns the minimum blend weight (0.0–1.0) the animation must have for this notify to fire.

**Blueprint node:** Get Default Trigger Weight Threshold

**Gotcha:** In BlendSpaces, two blended animations can both fire footsteps unless you raise the trigger weight threshold or switch the notify filter to Highest Weighted Branch.

```cpp
float UAnimNotify_HeavyStomp::GetDefaultTriggerWeightThreshold() const
{
    return 0.5f;
}
```

### BranchingPointNotify

```cpp
virtual void BranchingPointNotify(FBranchingPointNotifyPayload& BranchingPointPayload)
```

Invoked synchronously at exact frame boundaries when the notify is configured as a Branching Point on a montage.

- `BranchingPointPayload`: Payload with SkeletalMeshComponent, SequenceAsset, and MontageInstanceID.

**Blueprint node:** N/A (C++ synchronous montage hook)

**Gotcha:** Use Branching Point tick type only for timing-critical montage jumps or combo windows; queued notifies are cheaper for ordinary SFX/VFX.

```cpp
void UAnimNotify_ComboReset::BranchingPointNotify(FBranchingPointNotifyPayload& Payload)
{
    Super::BranchingPointNotify(Payload);
    if (Payload.SkelMeshComponent)
    {
        // Exact-frame combo state reset
    }
}
```
