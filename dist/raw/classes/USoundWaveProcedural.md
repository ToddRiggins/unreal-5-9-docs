# USoundWaveProcedural — Unreal Engine 5.9 Class Reference

> A sound wave whose PCM audio is queued at runtime instead of being imported from a file.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundWaveProcedural.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundWaveProcedural/

## Overview

USoundWaveProcedural plays audio produced while the game runs. You queue PCM bytes with QueueAudio, and the audio renderer pulls them during playback. It is useful for synthesized audio, voice playback, or audio produced by game code. If the queue runs dry, the underflow delegate fires.

**When to use:** Use USoundWaveProcedural when your code produces PCM samples. Use USoundWave for imported files and UMetaSoundSource for node-graph synthesis.

## Key Properties

- `SampleByteSize` (`int32`): Size in bytes of one sample.
- `OnSoundWaveProceduralUnderflow` (`FOnSoundWaveProceduralUnderflow`): Called when the procedural buffer underflows.

## Core Functions

### QueueAudio

```cpp
void QueueAudio(const uint8* AudioData, const int32 BufferSize)
```

Queues PCM audio bytes for playback.

- `AudioData (const uint8*)`: PCM sample bytes.
- `BufferSize (const int32)`: Number of bytes to queue.

**Blueprint node:** C++ only

**Gotcha:** Queue enough audio ahead of playback to avoid underflow.

```cpp
#include "Sound/SoundWaveProcedural.h"

ProceduralWave->QueueAudio(PCMBytes.GetData(), PCMBytes.Num());
```

### GetAvailableAudioByteCount

```cpp
int32 GetAvailableAudioByteCount()
```

Returns how many queued audio bytes are still available.

**Blueprint node:** C++ only

**Gotcha:** Use this to decide when to queue more audio.

```cpp
if (ProceduralWave->GetAvailableAudioByteCount() < 4096)
{
    // Queue more PCM.
}
```

### ResetAudio

```cpp
void ResetAudio()
```

Clears queued procedural audio.

**Blueprint node:** C++ only

**Gotcha:** Resetting while playing can cause a gap or underflow.

```cpp
ProceduralWave->ResetAudio();
```
