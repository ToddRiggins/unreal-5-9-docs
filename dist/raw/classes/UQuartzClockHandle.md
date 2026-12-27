# UQuartzClockHandle — Unreal Engine 5.9 Class Reference

> Controller handle for a running Quartz musical clock — starts/stops tempo, changes BPM, subscribes to beat events, and schedules beat-synced audio.

- **Module:** `AudioMixer` (`PublicDependencyModuleNames.Add("AudioMixer");`)
- **Include:** `#include "Quartz/AudioMixerClockHandle.h"`
- **Category:** MetaSounds, Quartz & Media
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UQuartzClockHandle/

## Overview

UQuartzClockHandle is the object returned by UQuartzSubsystem::CreateNewClock(). Use it to start/pause/resume the clock, change BPM on a musical boundary, subscribe Gameplay/VFX delegates to exact beats or bars, and pass into UAudioComponent::PlayQuantized() so audio tracks start in perfect phase lock. Add "AudioMixer" to Build.cs.

**When to use:** Keep a UPROPERTY pointer to UQuartzClockHandle on your Music Manager or Rhythm Controller to drive tempo changes, beat callbacks, and quantized sound playback.

## Key Lifecycle Events

- `StartClock() / StopClock()`: Starts or stops the sample-accurate audio-thread metronome.

## Core Functions

### StartClock

```cpp
void StartClock(const UObject* WorldContextObject, UQuartzClockHandle*& ClockHandle)
```

Starts the musical clock ticking on the audio thread.

- `WorldContextObject`: World context object.
- `ClockHandle`: Reference to this handle (for Blueprint chaining).

**Blueprint node:** Start Clock

**Gotcha:** Subscribe to beat events and schedule initial quantized sounds right before or right after StartClock() so you don't miss Beat 1.

```cpp
FQuartzQuantizationBoundary NextBar;
NextBar.Quantization = EQuartzCommandQuantization::Bar;
NextBar.Multiplier = 1.f;
NextBar.CountingReferencePoint = EQuartzCommandCountingReference::CurrentTimeRelative;

MusicAudioComp->PlayQuantized(this, MusicClock, NextBar, OnQuantizedDelegate);
MusicClock->StartClock(this, MusicClock);
```

### SetBeatsPerMinute

```cpp
void SetBeatsPerMinute(const UObject* WorldContextObject, const FQuartzQuantizationBoundary& QuantizationBoundary, const FOnQuartzCommandEventBP& Delegate, UQuartzClockHandle*& ClockHandle, float BeatsPerMinute = 60.f)
```

Changes the clock's tempo (BPM) either immediately or quantized to the next beat/bar boundary.

- `WorldContextObject`: World context object.
- `QuantizationBoundary`: When the tempo change should take effect.
- `Delegate`: Callback notified when the command is queued/started.
- `ClockHandle`: Handle reference.
- `BeatsPerMinute`: New tempo in BPM (e.g. 140.0f).

**Blueprint node:** Set Beats Per Minute

**Gotcha:** Passing 0 or negative BPM is clamped/ignored; use PauseClock() to halt playback instead of setting BPM to 0.

```cpp
FQuartzQuantizationBoundary OnNextBar;
OnNextBar.Quantization = EQuartzCommandQuantization::Bar;
MusicClock->SetBeatsPerMinute(this, OnNextBar, FOnQuartzCommandEventBP(), MusicClock, 150.f);
```

### SubscribeToQuantizationEvent

```cpp
void SubscribeToQuantizationEvent(const UObject* WorldContextObject, EQuartzCommandQuantization InQuantizationBoundary, const FOnQuartzMetronomeEventBP& OnQuantizationEvent, UQuartzClockHandle*& ClockHandle)
```

Subscribes a callback that fires on the Game Thread every time the specified musical division (Beat, Bar, EighthNote, etc.) occurs.

- `WorldContextObject`: World context object.
- `InQuantizationBoundary`: Subdivision to listen for (Beat, Bar, SixteenthNote, etc.).
- `OnQuantizationEvent`: Delegate receiving (ClockName, QuantizationType, NumBars, Beat, BeatFraction).
- `ClockHandle`: Handle reference.

**Blueprint node:** Subscribe to Quantization Event

**Gotcha:** Unsubscribe when your actor is destroyed or paused so old callbacks don't keep firing.

```cpp
FOnQuartzMetronomeEventBP BeatEvent;
BeatEvent.BindUFunction(this, TEXT("OnBeatPulse"));
MusicClock->SubscribeToQuantizationEvent(this, EQuartzCommandQuantization::Beat, BeatEvent, MusicClock);
```

### GetCurrentTimestamp

```cpp
FQuartzTransportTimeStamp GetCurrentTimestamp(const UObject* WorldContextObject)
```

Returns the clock's current Bar, Beat, BeatFraction, and elapsed Seconds for rhythm-window accuracy checks.

- `WorldContextObject`: World context object.

**Blueprint node:** Get Current Timestamp

**Gotcha:** Ideal for rhythm-game input grading: compare BeatFraction against 0.0 / 1.0 to score Perfect vs Good hits.

```cpp
const FQuartzTransportTimeStamp Stamp = MusicClock->GetCurrentTimestamp(this);
const float DistFromBeat = FMath::Min(Stamp.BeatFraction, 1.f - Stamp.BeatFraction);
const bool bPerfectTiming = (DistFromBeat <= 0.12f);
```
