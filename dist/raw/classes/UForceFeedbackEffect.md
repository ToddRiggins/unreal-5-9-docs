# UForceFeedbackEffect — Unreal Engine 5.9 Class Reference

> Data asset defining gamepad rumble waveforms across left/right heavy and light motors for gunshots, impacts, footsteps, and engine revs.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/ForceFeedbackEffect.h"`
- **Category:** Player Settings, Input & Haptics
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UForceFeedbackEffect/

## Overview

UForceFeedbackEffect stores one or more FForceFeedbackChannelDetails curves targeting the left/right large (low-frequency) and small (high-frequency) rumble motors on Xbox, PlayStation, and PC controllers. Play it directly on an APlayerController for UI/weapon feedback or attach it to a UForceFeedbackComponent in the world for distance-attenuated explosions.

**When to use:** Use UForceFeedbackEffect to add tactile controller rumble to weapon recoil, melee hits, damage taken, explosions, and vehicle terrain feedback.

## Key Properties

- `ChannelDetails` (`TArray<FForceFeedbackChannelDetails>`): Per-motor float curves controlling intensity over time for large and small left/right motors.
- `Duration` (`float`): Total playback length in seconds, automatically computed from the longest channel curve.

## Key Lifecycle Events

- `GetDuration()`: Returns the total duration of the rumble waveform.

## Core Functions

### GetDuration

```cpp
float GetDuration()
```

Returns the total duration of the force feedback effect in seconds across all motor channels.

**Blueprint node:** Get Duration (ForceFeedbackEffect)

**Gotcha:** Looping effects played via ClientPlayForceFeedback continue until explicitly stopped with ClientStopForceFeedback.

```cpp
if (APlayerController* PC = Cast<APlayerController>(GetController()))
{
    FForceFeedbackParameters Params;
    Params.Tag = FName("WeaponRecoil");
    Params.bLooping = false;
    PC->ClientPlayForceFeedback(RecoilRumbleAsset, Params);
}
```

### GetValues

```cpp
void GetValues(const float EvalTime, FForceFeedbackValues& Values, const FPlatformUserId PlatformUser, float ValueMultiplier = 1.0f) const
```

Samples all four motor intensities at EvalTime seconds, scaled by ValueMultiplier.

- `EvalTime`: Playback timestamp in seconds.
- `Values`: Output struct receiving LeftLarge, LeftSmall, RightLarge, and RightSmall intensities.
- `PlatformUser`: Target platform user for device-specific overrides.
- `ValueMultiplier`: Global intensity scale (e.g. distance attenuation or user rumble setting).

**Blueprint node:** N/A (C++ evaluation)

**Gotcha:** Respect the player's accessibility setting—disable or scale down rumble when the user turns off controller vibration.

```cpp
if (APlayerController* PC = Cast<APlayerController>(DriverController))
{
    PC->ClientStopForceFeedback(EngineRumbleAsset, FName("VehicleEngine"));
}
```

### PlayDynamicForceFeedback

```cpp
void APlayerController::PlayDynamicForceFeedback(float Intensity, float Duration, bool bAffectsLeftLarge, bool bAffectsLeftSmall, bool bAffectsRightLarge, bool bAffectsRightSmall, TEnumAsByte<EDynamicForceFeedbackAction::Type> Action, FLatentActionInfo LatentInfo)
```

Complementary PlayerController helper for quick procedural rumble without creating a UForceFeedbackEffect asset.

- `Intensity`: Motor strength from 0.0 to 1.0.
- `Duration`: Length of the pulse in seconds (-1 for indefinite).
- `bAffectsLeftLarge`: Drive the left heavy motor.

**Blueprint node:** Play Dynamic Force Feedback

**Gotcha:** For repeatable designer-tuned curves (like a double-thump shotgun kick), author a UForceFeedbackEffect asset instead of hardcoded dynamic pulses.

```cpp
if (APlayerController* PC = GetOwningPlayerController())
{
    PC->ClientPlayForceFeedback(HitConfirmRumble, FForceFeedbackParameters());
}
```

### GetTotalDuration

```cpp
float GetTotalDuration() const
```

Const query returning the cached duration of the effect for timing follow-up haptics or UI sync.

**Blueprint node:** Get Duration

**Gotcha:** If you modify ChannelDetails at runtime in C++, call GetDuration() to refresh the cached length.

```cpp
if (BossRoarRumble)
{
    UE_LOG(LogTemp, Verbose, TEXT("Playing rumble for %.2fs"), BossRoarRumble->GetDuration());
}
```
