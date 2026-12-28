# UAudioBus — Unreal Engine 5.9 Class Reference

> An audio bus asset that carries a mixed audio signal so sources can send to it and other systems can read it.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/AudioBus.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAudioBus/

## Overview

UAudioBus is a named audio channel with a channel layout such as mono or stereo. Sounds can send audio to a bus, and MetaSounds or source buses can read from it. It is a routing object, not a playable sound by itself. USoundSourceBus is the playable sound that outputs an audio bus.

**When to use:** Use UAudioBus to route audio between sources and MetaSound graphs. Use USoundSubmix for the main mix hierarchy and output.

## Key Properties

- `AudioBusChannels` (`EAudioBusChannels`): Channel layout of the bus, such as mono or stereo.

## Core Functions

### GetNumChannels

```cpp
int32 GetNumChannels()
```

Returns the number of channels on this bus.

**Blueprint node:** C++ only

**Gotcha:** The channel count comes from AudioBusChannels.

```cpp
#include "Sound/AudioBus.h"

const int32 Channels = AudioBus->GetNumChannels();
```
