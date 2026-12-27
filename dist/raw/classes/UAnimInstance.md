# UAnimInstance — Unreal Engine 5.9 Class Reference

> Runtime animation state controller attached to a USkeletalMeshComponent that drives AnimGraphs, state machines, and AnimMontage playback.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimInstance.h"`
- **Category:** Animation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAnimInstance/

## Overview

UAnimInstance is the C++ base class behind every Animation Blueprint (ABP). It reads locomotion variables (speed, direction, falling state, aim pitch) from the owning Pawn/Character in NativeUpdateAnimation() or thread-safe NativeThreadSafeUpdateAnimation(), exposes them to your AnimGraph state machines, and plays one-shot action montages (attacks, reloads, hit reactions).

**When to use:** Subclass UAnimInstance in C++ for your main characters so expensive velocity/acceleration calculations run in native C++ (and ideally on worker threads via NativeThreadSafeUpdateAnimation) while artists keep authoring state machines and blend graphs visually in the Animation Blueprint.

## Key Properties

- `RootMotionMode` (`TEnumAsByte<ERootMotionMode::Type>`): Controls whether root motion is extracted from montages only, everywhere, or ignored.
- `OnMontageEnded` (`FOnMontageEndedMCDelegate`): Broadcast when an AnimMontage finishes or is interrupted.
- `OnPlayMontageNotifyBegin` (`FPlayMontageAnimNotifyDelegate`): Fires when a PlayMontageNotify event triggers during playback.

## Key Lifecycle Events

- `NativeInitializeAnimation()`: Runs once when the AnimInstance is created. Cache your owning ACharacter and UCharacterMovementComponent pointers here.
- `NativeUpdateAnimation(float DeltaSeconds)`: Runs on the game thread each frame to snapshot gameplay data.
- `NativeThreadSafeUpdateAnimation(float DeltaSeconds)`: Runs on worker threads (UE5 fast path) — compute derived blend variables here without touching non-thread-safe world APIs.

## Core Functions

### Montage_Play

```cpp
float Montage_Play(UAnimMontage* MontageToPlay, float InPlayRate = 1.f, EMontagePlayReturnType ReturnValueType = EMontagePlayReturnType::MontageLength, float InTimeToStartMontageAt = 0.f, bool bStopAllMontages = true)
```

Plays an AnimMontage on the character's skeletal mesh and returns its duration in seconds (or 0.f if playback failed).

- `MontageToPlay`: UAnimMontage asset to play.
- `InPlayRate`: Speed multiplier (1.0 = normal; negative plays backwards).
- `ReturnValueType`: Return total MontageLength or Duration scaled by PlayRate.
- `InTimeToStartMontageAt`: Optional start offset in seconds.
- `bStopAllMontages`: True to blend out other montages on the same slot group.

**Blueprint node:** Montage Play

**Gotcha:** Your Animation Blueprint's AnimGraph MUST contain a Slot node matching the montage's Slot name (usually DefaultSlot), otherwise Montage_Play returns a duration but nothing visually plays.

```cpp
if (UAnimInstance* AnimInst = GetMesh()->GetAnimInstance())
{
    if (AttackMontage && AnimInst->Montage_Play(AttackMontage, 1.15f) > 0.f)
    {
        FOnMontageEnded EndDelegate;
        EndDelegate.BindUObject(this, &AMyCharacter::OnAttackMontageEnded);
        AnimInst->Montage_SetEndDelegate(EndDelegate, AttackMontage);
    }
}
```

### Montage_Stop

```cpp
void Montage_Stop(float InBlendOutTime, const UAnimMontage* Montage = nullptr)
```

Smoothly blends out a playing AnimMontage (or all active montages if Montage is nullptr).

- `InBlendOutTime`: Blend-out duration in seconds (pass 0.15f–0.25f for smooth cancels).
- `Montage`: Specific montage to stop, or nullptr to stop all.

**Blueprint node:** Montage Stop

**Gotcha:** Stopping a montage invokes its EndDelegate with bInterrupted = true — check that flag so interrupted attacks do not deal late damage.

```cpp
if (UAnimInstance* AnimInst = GetMesh()->GetAnimInstance())
{
    AnimInst->Montage_Stop(0.15f, AttackMontage);
}
```

### Montage_JumpToSection

```cpp
void Montage_JumpToSection(FName SectionName, const UAnimMontage* Montage = nullptr)
```

Jumps playback immediately to a named section inside an active montage (ideal for combo chains or bow draw/release loops).

- `SectionName`: Exact FName of the montage section (e.g. "Combo2", "Release").
- `Montage`: Optional target montage (nullptr targets the active montage).

**Blueprint node:** Montage Jump to Section

**Gotcha:** Ensure the montage is already playing before jumping; otherwise call Montage_Play() first and then Montage_JumpToSection().

```cpp
if (AnimInst->Montage_IsPlaying(ComboMontage))
{
    AnimInst->Montage_JumpToSection(FName("Swing_02"), ComboMontage);
}
```

### Montage_IsPlaying

```cpp
bool Montage_IsPlaying(const UAnimMontage* Montage) const
```

Returns true if the specified AnimMontage (or any montage when nullptr) is actively playing and not blending out.

- `Montage`: Montage to test, or nullptr to check if any montage is playing.

**Blueprint node:** Montage Is Playing

**Gotcha:** During blend-out, Montage_IsPlaying() returns false even though Montage_IsActive() is still true — pick the one matching your cancel window.

```cpp
if (AnimInst && !AnimInst->Montage_IsPlaying(ReloadMontage))
{
    AnimInst->Montage_Play(ReloadMontage);
}
```

### TryGetPawnOwner

```cpp
APawn* TryGetPawnOwner() const
```

Safely retrieves the APawn that owns the skeletal mesh running this AnimInstance (returns nullptr in the Persona preview editor).

**Blueprint node:** Try Get Pawn Owner

**Gotcha:** Always null-check TryGetPawnOwner() — the Animation Blueprint preview viewport runs your AnimInstance without a real Pawn!

```cpp
void UMyAnimInstance::NativeInitializeAnimation()
{
    Super::NativeInitializeAnimation();
    OwningCharacter = Cast<ACharacter>(TryGetPawnOwner());
}
```
