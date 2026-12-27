# UAnimMontage — Unreal Engine 5.9 Class Reference

> Programmable animation asset combining sequences, named sections, AnimNotifies, blend curves, and root motion for gameplay actions.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimMontage.h"`
- **Category:** Animation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAnimMontage/

## Overview

UAnimMontage is how Unreal triggers imperative, event-driven actions from gameplay code — melee combos, weapon reloads, hit reactions, climbing mantles, and finishers. Unlike locomotion state machines, Montages let C++ or Blueprints play, branch between named sections, react to AnimNotifies, and cleanly blend back into locomotion.

**When to use:** Use UAnimMontage for any one-shot or branching gameplay action triggered by code or GAS abilities. Use UAnimSequence + UBlendSpace inside an AnimGraph state machine for continuous locomotion (idle, walk, run, crouch).

## Key Properties

- `BlendIn / BlendOut` (`FAlphaBlend`): Default blend-in and blend-out times and easing curves.
- `CompositeSections` (`TArray<FCompositeSection>`): Named jumpable sections (e.g. Start, Loop, End, Combo1, Combo2).
- `SlotAnimTracks` (`TArray<FSlotAnimationTrack>`): Animation tracks routed to named AnimGraph slots (e.g. DefaultSlot, UpperBody).

## Core Functions

### GetPlayLength

```cpp
virtual float GetPlayLength() const override
```

Returns the total unscaled length of the montage in seconds.

**Blueprint node:** Get Play Length

**Gotcha:** Divide by your PlayRate if you need the actual wall-clock duration when playing faster or slower than 1.0x.

```cpp
const float PlayRate = 1.2f;
const float ActualDuration = HeavyAttackMontage->GetPlayLength() / PlayRate;
GetWorldTimerManager().SetTimer(CooldownTimer, this, &AMyCharacter::ResetCooldown, ActualDuration, false);
```

### GetSectionIndex / GetSectionLength

```cpp
int32 GetSectionIndex(FName InSectionName) const
```

Looks up the numeric index of a named section (INDEX_NONE if missing) and lets you query that individual section's duration.

- `InSectionName`: FName of the section authored in the Montage editor.

**Blueprint node:** Get Section Length

**Gotcha:** Always verify SectionIndex != INDEX_NONE before calling GetSectionLength(SectionIndex).

```cpp
const int32 SecIdx = ComboMontage->GetSectionIndex(FName("Swing_01"));
if (SecIdx != INDEX_NONE)
{
    const float SwingDuration = ComboMontage->GetSectionLength(SecIdx);
}
```

### IsValidSectionName

```cpp
bool IsValidSectionName(FName InSectionName) const
```

Checks whether a montage contains a section with the given FName before jumping to it.

- `InSectionName`: Section name to validate.

**Blueprint node:** Is Valid Section Name

**Gotcha:** Use IsValidSectionName when building data-driven combo systems so missing artist sections log a clear warning instead of silently resetting.

```cpp
const FName ReactionName = FName(*FString::Printf(TEXT("Hit_%d"), FMath::RandRange(1, 3)));
if (HitReactMontage->IsValidSectionName(ReactionName))
{
    AnimInst->Montage_Play(HitReactMontage);
    AnimInst->Montage_JumpToSection(ReactionName, HitReactMontage);
}
```

### GetDefaultBlendInTime / GetDefaultBlendOutTime

```cpp
float GetDefaultBlendOutTime() const
```

Returns the montage's configured blend-in or blend-out time in seconds.

**Blueprint node:** Get Default Blend Out Time

**Gotcha:** Useful when scheduling an early gameplay handoff right as a montage starts blending back into locomotion.

```cpp
const float ActiveTime = FMath::Max(0.1f, AttackMontage->GetPlayLength() - AttackMontage->GetDefaultBlendOutTime());
```
