# UMetaSoundSource — Unreal Engine 5.9 Class Reference

> Procedural, node-graph audio asset in Unreal Engine 5 — plays like any USoundBase while accepting live C++/Blueprint float, bool, and trigger parameters at sample-accurate speed.

- **Module:** `MetasoundEngine` (`PublicDependencyModuleNames.Add("MetasoundEngine");`)
- **Include:** `#include "MetasoundSource.h"`
- **Category:** MetaSounds, Quartz & Media
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMetaSoundSource/

## Overview

UMetaSoundSource is Unreal Engine 5's modern audio-synthesis and interactive sound-design asset. Unlike static USoundWaves, a MetaSound runs a DSP graph on the audio thread — synthesizing footsteps, engine RPM loops, dynamic music layers, and procedural impacts driven by live gameplay parameters via UAudioComponent (SetFloatParameter, SetTriggerParameter). Add "MetasoundEngine" to Build.cs.

**When to use:** Use UMetaSoundSource for interactive vehicle engines, layered combat music, procedural weapon audio, or any sound that responds dynamically to gameplay parameters.

## Key Properties

- `OutputFormat` (`EMetaSoundOutputAudioFormat`): Channel configuration of the MetaSound output (Mono, Stereo, Quad, 5.1, 7.1).
- `bLooping` (`bool`): Indicates whether the MetaSound graph loops indefinitely until stopped or triggered off.

## Key Lifecycle Events

- `Play() on UAudioComponent`: Spawns an audio-thread MetaSound instance and fires its OnPlay input trigger.

## Core Functions

### IsPlayable

```cpp
virtual bool IsPlayable() const override
```

Returns true if the MetaSound graph compiled cleanly and is ready to play at runtime.

**Blueprint node:** Is Playable

**Gotcha:** Check IsPlayable() in automated tests or asset validation tools to catch broken MetaSound graph inputs early.

```cpp
if (EngineMetaSound && EngineMetaSound->IsPlayable())
{
    EngineAudioComp->SetSound(EngineMetaSound);
    EngineAudioComp->Play();
    EngineAudioComp->SetFloatParameter(TEXT("RPM"), CurrentRPM);
    EngineAudioComp->SetTriggerParameter(TEXT("GearShift"));
}
```

### GetDuration

```cpp
virtual float GetDuration() const override
```

Returns the sound's duration in seconds (or INDEFINITELY_LOOPING_DURATION for looping/one-shot procedural graphs).

**Blueprint node:** Get Duration

**Gotcha:** Procedural MetaSounds without a fixed duration return INDEFINITELY_LOOPING_DURATION — bind UAudioComponent::OnAudioFinished instead of relying on GetDuration() timers.

```cpp
AudioComp->OnAudioFinished.AddDynamic(this, &AMyWeapon::OnShotSoundFinished);
AudioComp->SetSound(WeaponMetaSound);
AudioComp->Play();
```

### InitParameters

```cpp
virtual void InitParameters(TArray<FAudioParameter>& ParamsToInit, FName InFeatureName) override
```

Populates default MetaSound input parameter values before playback starts.

- `ParamsToInit`: Array of FAudioParameter structs to initialize.
- `InFeatureName`: Optional feature context name.

**Blueprint node:** C++ only

**Gotcha:** You can pass initial parameters before Play() via AudioComp->SetFloatParameter() so the very first audio buffer already uses the right value.

```cpp
AudioComp->SetSound(FootstepMetaSound);
AudioComp->SetIntParameter(TEXT("SurfaceIndex"), static_cast<int32>(SurfaceType));
AudioComp->SetFloatParameter(TEXT("SpeedAlpha"), SpeedRatio);
AudioComp->Play();
```
