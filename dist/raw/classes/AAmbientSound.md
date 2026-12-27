# AAmbientSound — Unreal Engine 5.9 Class Reference

> Level-placeable sound actor wrapping a UAudioComponent for looping environmental beds, machinery hums, waterfalls, and spatial ambience.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/AmbientSound.h"`
- **Category:** Audio Mixing, Localization & Core Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AAmbientSound/

## Overview

AAmbientSound is the standard actor level designers drag into maps to place localized background audio (fires, generators, wind, neon signs). In C++, you control it cleanly through its inner GetAudioComponent() to fade ambience in and out or trigger runtime parameter changes.

**When to use:** Use AAmbientSound for world-placed environmental audio emitters that you want to fade, pause, or swap dynamically during gameplay.

## Key Lifecycle Events

- `GetAudioComponent()`: Returns the actor's UAudioComponent for Play, Stop, FadeIn, FadeOut, and parameter updates.

## Core Functions

### GetAudioComponent

```cpp
UAudioComponent* GetAudioComponent() const
```

Returns the owned UAudioComponent that plays the ambient sound asset.

**Blueprint node:** Get Audio Component

**Gotcha:** Always check GetAudioComponent() for null before calling FadeIn/FadeOut on dynamically spawned actors.

```cpp
if (UAudioComponent* Audio = GeneratorAmbientActor->GetAudioComponent())
{
    Audio->FadeOut(1.5f, 0.0f);
}
```

### Play

```cpp
void Play(float StartTime = 0.f)
```

Starts playback of the ambient sound from the specified offset in seconds.

- `StartTime`: Playback start offset in seconds.

**Blueprint node:** Play (on AudioComponent)

**Gotcha:** Prefer FadeIn() over raw Play() for looping ambience so players do not hear an abrupt audio click.

```cpp
if (UAudioComponent* Audio = AlarmAmbientActor->GetAudioComponent())
{
    Audio->FadeIn(0.4f, 1.0f);
}
```

### Stop

```cpp
void Stop()
```

Immediately stops the ambient sound's playback.

**Blueprint node:** Stop (on AudioComponent)

**Gotcha:** Use FadeOut(0.5f, 0.0f) instead of abrupt Stop() unless cutting sound instantaneously for a dramatic silence beat.

```cpp
if (UAudioComponent* Audio = AmbienceActor->GetAudioComponent())
{
    Audio->Stop();
}
```

### AdjustVolume

```cpp
void AdjustVolume(float AdjustVolumeDuration, float AdjustVolumeLevel)
```

Smoothly ramps the ambient emitter's volume multiplier over a duration without stopping playback.

- `AdjustVolumeDuration`: Ramp duration in seconds.
- `AdjustVolumeLevel`: Target linear volume multiplier.

**Blueprint node:** Adjust Volume (on AudioComponent)

**Gotcha:** Remember AdjustVolumeLevel = 0.0f keeps the voice virtualized or playing silently—use FadeOut() if you want to free the audio voice.

```cpp
if (UAudioComponent* Audio = CrowdAmbience->GetAudioComponent())
{
    Audio->AdjustVolume(0.6f, 0.35f);
}
```
