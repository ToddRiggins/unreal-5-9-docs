# UAnimNotifyState — Unreal Engine 5.9 Class Reference

> Duration-based animation window with Begin, Tick, and End hooks for melee hitboxes, invulnerability frames, weapon trails, and combo windows.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimNotifies/AnimNotifyState.h"`
- **Category:** Motion Matching, IK & Animation Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAnimNotifyState/

## Overview

UAnimNotifyState spans a start-to-end range on an AnimSequence or AnimMontage timeline. Unreal guarantees NotifyBegin() on entry, NotifyTick() each frame inside the range, and NotifyEnd() when leaving—even if the montage is interrupted or blended out early—making it ideal for stateful combat windows.

**When to use:** Subclass UAnimNotifyState for any timed gameplay window tied to an animation: sword swing collision traces, i-frames, parry windows, weapon trails, or root-motion modifiers.

## Key Properties

- `bShouldFireInEditor` (`bool`): Allows previewing trails or debug shapes while scrubbing inside the Animation Editor.

## Key Lifecycle Events

- `NotifyBegin()`: Fires once when animation playback enters the notify state window.
- `NotifyTick()`: Fires every frame while playback remains inside the window.
- `NotifyEnd()`: Fires when playback exits the window or when the montage is interrupted.

## Core Functions

### NotifyBegin

```cpp
virtual void NotifyBegin(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, float TotalDuration, const FAnimNotifyEventReference& EventReference)
```

Activates the state when playback enters the notify window (e.g., enables melee sweep tracing or grants an i-frame Gameplay Tag).

- `MeshComp`: Skeletal mesh executing the animation.
- `Animation`: Source AnimSequence or AnimMontage.
- `TotalDuration`: Total length of the notify window in seconds.
- `EventReference`: Event context and blend weight metadata.

**Blueprint node:** Received Notify Begin

**Gotcha:** Do NOT store per-character mutable runtime state directly on the UAnimNotifyState UObject—the same notify instance is shared by every actor playing that animation!

```cpp
void UANS_MeleeHitbox::NotifyBegin(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, float TotalDuration, const FAnimNotifyEventReference& EventReference)
{
    Super::NotifyBegin(MeshComp, Animation, TotalDuration, EventReference);
    if (AMyCharacter* Char = MeshComp ? Cast<AMyCharacter>(MeshComp->GetOwner()) : nullptr)
    {
        Char->StartWeaponTrace(WeaponSocketStart, WeaponSocketEnd);
    }
}
```

### NotifyTick

```cpp
virtual void NotifyTick(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, float FrameDeltaTime, const FAnimNotifyEventReference& EventReference)
```

Runs every frame while the animation is inside the notify window.

- `MeshComp`: Skeletal mesh executing the animation.
- `Animation`: Source AnimSequence or AnimMontage.
- `FrameDeltaTime`: Delta time in seconds since the last animation tick.
- `EventReference`: Event context metadata.

**Blueprint node:** Received Notify Tick

**Gotcha:** Keep NotifyTick lightweight; for heavy traces, throttle or sweep between previous and current weapon socket positions stored on the character.

```cpp
void UANS_MeleeHitbox::NotifyTick(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, float FrameDeltaTime, const FAnimNotifyEventReference& EventReference)
{
    Super::NotifyTick(MeshComp, Animation, FrameDeltaTime, EventReference);
    if (AMyCharacter* Char = MeshComp ? Cast<AMyCharacter>(MeshComp->GetOwner()) : nullptr)
    {
        Char->StepWeaponTrace();
    }
}
```

### NotifyEnd

```cpp
virtual void NotifyEnd(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, const FAnimNotifyEventReference& EventReference)
```

Cleans up the state when the window finishes or the montage is cancelled/blended out.

- `MeshComp`: Skeletal mesh executing the animation.
- `Animation`: Source AnimSequence or AnimMontage.
- `EventReference`: Event context metadata.

**Blueprint node:** Received Notify End

**Gotcha:** Always pair every resource or tag added in NotifyBegin with an unconditional cleanup in NotifyEnd so interrupted animations never leave stuck states.

```cpp
void UANS_MeleeHitbox::NotifyEnd(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, const FAnimNotifyEventReference& EventReference)
{
    Super::NotifyEnd(MeshComp, Animation, EventReference);
    if (AMyCharacter* Char = MeshComp ? Cast<AMyCharacter>(MeshComp->GetOwner()) : nullptr)
    {
        Char->StopWeaponTrace();
    }
}
```

### GetNotifyName

```cpp
virtual FString GetNotifyName_Implementation() const
```

Returns the label drawn across the duration bar in the animation editor timeline.

**Blueprint node:** Get Notify Name

**Gotcha:** Give descriptive names like 'Hitbox: Greatsword' so animators can distinguish overlapping combat windows at a glance.

```cpp
FString UANS_MeleeHitbox::GetNotifyName_Implementation() const
{
    return TEXT("Melee Hitbox Window");
}
```
