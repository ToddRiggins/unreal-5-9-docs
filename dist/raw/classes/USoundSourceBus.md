# USoundSourceBus — Unreal Engine 5.9 Class Reference

> A playable sound wave that outputs audio from an audio bus, so a bus can be played like a source.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundSourceBus.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundSourceBus/

## Overview

USoundSourceBus is a USoundWave that plays the signal of a UAudioBus. It lets bus audio be treated as a source. It has a channel layout, a duration, and an option to deactivate when silent.

**When to use:** Use USoundSourceBus when you need to play or route an audio bus as a sound source. Use UAudioBus itself as the routing destination.

## Key Properties

- `AudioBus` (`TObjectPtr<UAudioBus>`): Audio bus whose signal this source bus plays.
- `SourceBusChannels` (`ESourceBusChannels`): Channel layout of the source bus.
- `SourceBusDuration` (`float`): Duration in seconds of the source bus.
- `bAutoDeactivateWhenSilent` (`bool`): Whether to stop the source bus when it becomes silent.

## Core Functions

### GetDuration

```cpp
virtual float GetDuration()
```

Returns the duration of the source bus.

**Blueprint node:** C++ / Blueprint

**Gotcha:** A source bus can be configured to play without a short fixed duration.

```cpp
#include "Sound/SoundSourceBus.h"

const float Duration = SourceBus->GetDuration();
```

### IsPlayable

```cpp
virtual bool IsPlayable()
```

Returns whether this source bus can be played.

**Blueprint node:** C++ only

**Gotcha:** Check this before assigning the sound if the bus setup may be incomplete.

```cpp
if (SourceBus->IsPlayable())
{
    AudioComponent->SetSound(SourceBus);
    AudioComponent->Play();
}
```
