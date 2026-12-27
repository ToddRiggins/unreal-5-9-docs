# UQuartzSubsystem — Unreal Engine 5.9 Class Reference

> Sample-accurate musical clock subsystem for rhythm games, beat-synced VFX, quantized music transitions, and tempo-locked gameplay events.

- **Module:** `AudioMixer` (`PublicDependencyModuleNames.Add("AudioMixer");`)
- **Include:** `#include "Quartz/QuartzSubsystem.h"`
- **Category:** MetaSounds, Quartz & Media
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UQuartzSubsystem/

## Overview

UQuartzSubsystem bridges the Game Thread and Audio Render Thread so sounds and gameplay callbacks fire on exact musical subdivisions (bars, beats, eighth/sixteenth notes) with zero frame-rate jitter. Create named UQuartzClockHandle clocks through this subsystem, set BPM and time signature, and schedule quantized sound playback. Add "AudioMixer" to Build.cs.

**When to use:** Use UQuartzSubsystem for rhythm mechanics, beat-synced combat music transitions, musical stingers, or synchronizing Niagara VFX and animations to audio tempo.

## Key Lifecycle Events

- `CreateNewClock()`: Creates and registers a named musical clock on the audio thread.

## Core Functions

### CreateNewClock

```cpp
UQuartzClockHandle* CreateNewClock(const UObject* WorldContextObject, FName ClockName, FQuartzClockSettings InSettings, bool bOverrideSettingsIfClockExists = false, bool bUseAudioEngineClockManager = true)
```

Creates (or retrieves) a named sample-accurate musical clock with a given time signature.

- `WorldContextObject`: World context object (e.g. this).
- `ClockName`: Unique FName identifying this clock (e.g. "CombatMusicClock").
- `InSettings`: FQuartzClockSettings defining TimeSignature (NumBeats, BeatType).
- `bOverrideSettingsIfClockExists`: If true, overwrites settings if ClockName already exists.
- `bUseAudioEngineClockManager`: True to bind to the world's active AudioDevice clock manager.

**Blueprint node:** Create New Clock

**Gotcha:** Creating a clock does NOT start it automatically — call ClockHandle->SetBeatsPerMinute() and ClockHandle->StartClock()!

```cpp
UQuartzSubsystem* Quartz = GetWorld()->GetSubsystem<UQuartzSubsystem>();
FQuartzClockSettings Settings;
Settings.TimeSignature.NumBeats = 4;
Settings.TimeSignature.BeatType = EQuartzTimeSignatureQuantization::QuarterNote;

UQuartzClockHandle* Clock = Quartz->CreateNewClock(this, TEXT("MainBeat"), Settings, true);
FQuartzQuantizationBoundary Immediate;
Clock->SetBeatsPerMinute(this, Immediate, FOnQuartzCommandEventBP(), Clock, 128.f);
Clock->StartClock(this, Clock);
```

### GetHandleForClock

```cpp
UQuartzClockHandle* GetHandleForClock(const UObject* WorldContextObject, FName ClockName)
```

Retrieves an existing UQuartzClockHandle by name so any actor or subsystem can sync to the same beat.

- `WorldContextObject`: World context object.
- `ClockName`: Name of the previously created clock.

**Blueprint node:** Get Handle for Clock

**Gotcha:** Returns nullptr if the clock has not been created yet — check DoesClockExist() first if order of BeginPlay is uncertain.

```cpp
if (UQuartzSubsystem* Quartz = GetWorld()->GetSubsystem<UQuartzSubsystem>())
{
    if (UQuartzClockHandle* Clock = Quartz->GetHandleForClock(this, TEXT("MainBeat")))
    {
        Clock->SubscribeToQuantizationEvent(this, EQuartzCommandQuantization::Beat, OnBeatDelegate, Clock);
    }
}
```

### DoesClockExist

```cpp
bool DoesClockExist(const UObject* WorldContextObject, FName ClockName)
```

Checks whether a Quartz clock with ClockName is currently active in this world.

- `WorldContextObject`: World context object.
- `ClockName`: Clock name to test.

**Blueprint node:** Does Clock Exist

**Gotcha:** Clocks live per-world by default and are cleaned up on map travel.

```cpp
if (!Quartz->DoesClockExist(this, TEXT("MainBeat")))
{
    MainClock = Quartz->CreateNewClock(this, TEXT("MainBeat"), Settings);
}
```

### DeleteClockByName

```cpp
void DeleteClockByName(const UObject* WorldContextObject, FName ClockName)
```

Stops and removes a Quartz clock when a musical sequence or rhythm minigame ends.

- `WorldContextObject`: World context object.
- `ClockName`: Name of the clock to remove.

**Blueprint node:** Delete Clock by Name

**Gotcha:** Any cached UQuartzClockHandle pointing to a deleted clock becomes inert; clear your UPROPERTY pointer after deleting.

```cpp
Quartz->DeleteClockByName(this, TEXT("BossPhaseClock"));
```
