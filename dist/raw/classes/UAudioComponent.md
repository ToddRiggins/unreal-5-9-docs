# UAudioComponent — Unreal Engine 5.9 Class Reference

> Attachable 3D/2D audio emitter component for looping sounds, fade-ins/outs, and real-time MetaSounds parameter control.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/AudioComponent.h"`
- **Category:** Audio & VFX
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAudioComponent/

## Overview

UAudioComponent plays any USoundBase asset (MetaSound Source, Sound Wave, or Sound Cue) attached to an Actor with full runtime control: start, stop, pause, smooth fade curves, live volume/pitch multipliers, and strongly-typed Audio Parameters (floats, bools, triggers) for MetaSounds.

**When to use:** Use UAudioComponent for looping or controllable sounds (vehicle engines, ambient torches, music beds, dynamic MetaSounds). For simple fire-and-forget one-shots (footsteps, impacts), use UGameplayStatics::PlaySoundAtLocation().

## Key Properties

- `Sound` (`TObjectPtr<USoundBase>`): The MetaSound Source, Sound Wave, or Sound Cue asset to play.
- `bAutoActivate` (`uint8`): When true, starts playing automatically as soon as the actor spawns.
- `OnAudioFinished` (`FOnAudioFinished`): Multicast delegate broadcast when the sound finishes playing.

## Key Lifecycle Events

- `Play() / Stop() / FadeOut()`: Explicit playback lifecycle control.

## Core Functions

### Play / Stop

```cpp
virtual void Play(float StartTime = 0.f)
```

Starts playback of the assigned Sound from StartTime seconds, or stops it immediately with Stop().

- `StartTime`: Playback offset in seconds (0.0 starts at the beginning).

**Blueprint node:** Play / Stop

**Gotcha:** Calling Play() on a component that has no Sound assigned does nothing — call SetSound(MySound) first if assigned dynamically.

```cpp
if (EngineAudioComp && EngineMetaSound)
{
    EngineAudioComp->SetSound(EngineMetaSound);
    EngineAudioComp->Play(0.f);
}
```

### FadeIn / FadeOut

```cpp
virtual void FadeOut(float FadeOutDuration, float FadeVolumeLevel, const EAudioFaderCurve FadeCurve = EAudioFaderCurve::Linear)
```

Smoothly ramps volume up (FadeIn) or down (FadeOut) over FadeDuration seconds, automatically stopping the voice when FadeOut reaches 0.0.

- `FadeOutDuration`: Fade duration in seconds.
- `FadeVolumeLevel`: Target volume multiplier (0.0 stops playback at end of fade).
- `FadeCurve`: Linear, Logarithmic, SCurve, or Sin.

**Blueprint node:** Fade In / Fade Out

**Gotcha:** Use FadeOut(0.5f, 0.f) instead of Stop() for ambience and music so audio never clicks or pops.

```cpp
ExplorationMusicComp->FadeOut(1.5f, 0.f, EAudioFaderCurve::Logarithmic);
CombatMusicComp->FadeIn(1.0f, 1.f, 0.f, EAudioFaderCurve::Logarithmic);
```

### SetFloatParameter / SetTriggerParameter

```cpp
void SetFloatParameter(FName InName, float InFloat)
```

Pushes real-time float, int, bool, or trigger inputs directly into a playing MetaSound Source (or Sound Cue) by parameter name.

- `InName`: Exact input name exposed on your MetaSound Source graph (e.g. "RPM", "OnGearShift").
- `InFloat`: New float value to send to the audio render thread.

**Blueprint node:** Set Float Parameter / Set Trigger Parameter

**Gotcha:** Parameter names are case-insensitive FNames, but must match the MetaSound Input node name exactly.

```cpp
EngineAudioComp->SetFloatParameter(FName("RPM"), CurrentRPM);
if (bJustShiftedGear)
{
    EngineAudioComp->SetTriggerParameter(FName("OnGearShift"));
}
```

### SetVolumeMultiplier / SetPitchMultiplier

```cpp
void SetVolumeMultiplier(float NewVolumeMultiplier)
```

Scales the component's output gain or playback pitch at runtime.

- `NewVolumeMultiplier`: Linear gain multiplier (1.0 = authored volume).

**Blueprint node:** Set Volume Multiplier / Set Pitch Multiplier

**Gotcha:** Use AdjustVolume() if you want a smooth interpolated volume change over time instead of an instant step.

```cpp
const float FallAlpha = FMath::GetMappedRangeValueClamped(FVector2D(400.f, 2200.f), FVector2D(0.f, 1.f), FMath::Abs(GetVelocity().Z));
WindAudioComp->SetVolumeMultiplier(FallAlpha);
WindAudioComp->SetPitchMultiplier(FMath::Lerp(0.85f, 1.35f, FallAlpha));
```

### IsPlaying

```cpp
virtual bool IsPlaying() const
```

Returns true while the audio component has an active sound playing (not stopped or paused).

**Blueprint node:** Is Playing

**Gotcha:** Virtualized silent sounds may still report IsPlaying() == true depending on the asset's Virtualization Mode.

```cpp
if (AlarmAudioComp && !AlarmAudioComp->IsPlaying())
{
    AlarmAudioComp->Play();
}
```
