# USoundBase — Unreal Engine 5.9 Class Reference

> Abstract base class for every playable audio asset in Unreal — MetaSound Sources, Sound Waves, and Sound Cues.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundBase.h"`
- **Category:** Audio & VFX
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundBase/

## Overview

USoundBase is the polymorphic type you should use for almost every audio UPROPERTY in your gameplay classes. By declaring UPROPERTY(EditDefaultsOnly) TObjectPtr<USoundBase> FireSound, your sound designer can freely swap between a quick Sound Wave prototype, a Sound Cue, or a full UE 5.9 MetaSound Source without you ever changing a line of C++.

**When to use:** Always type your sound UPROPERTY fields and function parameters as USoundBase* (rather than USoundWave* or USoundCue*) so MetaSounds, Sound Waves, and Sound Cues all plug in seamlessly.

## Key Properties

- `AttenuationSettings` (`TObjectPtr<USoundAttenuation>`): 3D spatialization, falloff distance, and occlusion asset.
- `SoundClassObject` (`TObjectPtr<USoundClass>`): Routing category (SFX, Music, Voice, UI) for mix levels and sliders.
- `ConcurrencySet` (`TSet<TObjectPtr<USoundConcurrency>>`): Rules limiting how many simultaneous instances of this sound can play.

## Core Functions

### GetDuration

```cpp
virtual float GetDuration() const
```

Returns the sound's duration in seconds (returns INDEFINITELY_LOOPING_DURATION for looping sounds and procedural MetaSounds).

**Blueprint node:** Get Duration

**Gotcha:** Check IsLooping() or compare against INDEFINITELY_LOOPING_DURATION before feeding GetDuration() into a gameplay timer.

```cpp
if (VoiceLine && !VoiceLine->IsLooping())
{
    UGameplayStatics::PlaySound2D(this, VoiceLine);
    const float HideDelay = FMath::Max(1.0f, VoiceLine->GetDuration());
    GetWorldTimerManager().SetTimer(SubtitleTimer, this, &AMyHUD::HideSubtitle, HideDelay, false);
}
```

### IsPlayable

```cpp
virtual bool IsPlayable() const
```

Returns true if the asset has valid audio data ready to be played.

**Blueprint node:** Is Playable

**Gotcha:** Useful in data validation to catch empty Sound Cues or unassigned MetaSound templates.

```cpp
if (ImpactSound && ImpactSound->IsPlayable())
{
    UGameplayStatics::PlaySoundAtLocation(this, ImpactSound, Hit.ImpactPoint);
}
```

### IsLooping

```cpp
virtual bool IsLooping() const
```

Returns true if the sound asset is configured to loop indefinitely.

**Blueprint node:** Is Looping

**Gotcha:** Avoid spawning looping sounds with PlaySoundAtLocation() — attach them to a UAudioComponent so you can stop or fade them later.

```cpp
if (TargetSound && !TargetSound->IsLooping())
{
    UGameplayStatics::PlaySoundAtLocation(this, TargetSound, GetActorLocation());
}
```

### GetAttenuationSettingsToApply

```cpp
virtual const FSoundAttenuationSettings* GetAttenuationSettingsToApply() const
```

Returns the active 3D attenuation settings (falloff distance, spatialization) configured on the asset.

**Blueprint node:** Sound Attenuation Settings

**Gotcha:** Returns nullptr for 2D/unattenuated sounds — always null-check before reading FalloffDistance.

```cpp
if (const FSoundAttenuationSettings* Atten = GunshotSound->GetAttenuationSettingsToApply())
{
    const float MaxRange = Atten->FalloffDistance;
}
```
