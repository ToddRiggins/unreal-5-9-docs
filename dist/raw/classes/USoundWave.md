# USoundWave — Unreal Engine 5.9 Class Reference

> An imported audio asset that stores waveform data, duration, channels, looping, and subtitles.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundWave.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundWave/

## Overview

USoundWave is the asset that holds imported sound data, such as a WAV file. It derives from USoundBase, so it can be played directly or through a USoundCue. It stores duration, channel count, looping, volume, pitch, and subtitles. USoundCue, USoundClass, USoundMix, USoundSubmix, USoundAttenuation, and UMetaSoundSource already have pages, so this wave documents USoundWave and other audio types that were missing.

**When to use:** Use USoundWave for imported clips. Use USoundCue to layer or randomize waves, UMetaSoundSource for procedural graphs, and USoundWaveProcedural when you generate PCM at runtime.

## Key Properties

- `Duration` (`float`): Length of the sound in seconds.
- `NumChannels` (`int32`): Number of channels. 1 is mono and 2 is stereo.
- `bLooping` (`uint8`): If set, the wave loops when played directly, not through a sound cue.
- `Volume` (`float`): Volume multiplier for this wave.
- `Pitch` (`float`): Pitch multiplier for this wave.
- `Subtitles` (`TArray<FSubtitleCue>`): Subtitle cues shown while the wave plays.

## Core Functions

### GetDuration

```cpp
virtual float GetDuration()
```

Returns the duration in seconds, or an indefinitely looping duration when the sound has no fixed length.

**Blueprint node:** C++ / Blueprint

**Gotcha:** Looping or procedural sounds may not report a finite duration.

```cpp
#include "Sound/SoundWave.h"

const float Seconds = SoundWave->GetDuration();
```

### GetImportedSoundWaveData

```cpp
bool GetImportedSoundWaveData(TArray<uint8>& OutRawPCMData, uint32& OutSampleRate, uint16& OutNumChannels) const
```

Copies the imported PCM data, sample rate, and channel count.

- `OutRawPCMData (TArray<uint8>&)`: Raw PCM bytes.
- `OutSampleRate (uint32&)`: Sample rate.
- `OutNumChannels (uint16&)`: Channel count.

**Blueprint node:** C++ only

**Gotcha:** This can load a large buffer. Do not call it every frame.

```cpp
TArray<uint8> PCM;
uint32 SampleRate = 0;
uint16 Channels = 0;
SoundWave->GetImportedSoundWaveData(PCM, SampleRate, Channels);
```

### GetNumFrames

```cpp
uint32 GetNumFrames()
```

Returns the number of sample frames in the wave.

**Blueprint node:** C++ only

**Gotcha:** Frame count is per channel, not the byte size.

```cpp
const uint32 Frames = SoundWave->GetNumFrames();
```
