# USoundEffectSourcePreset — Unreal Engine 5.9 Class Reference

> Base asset class for source effect presets applied to individual sound sources.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundEffectSource.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundEffectSourcePreset/

## Overview

USoundEffectSourcePreset is the preset asset for DSP effects that run on a single sound source. Source effect chains group these presets and can be assigned to sounds. It is the per-source counterpart of USoundEffectSubmixPreset. The preset stores settings; the runtime DSP object is created from it.

**When to use:** Use source effect presets when one sound needs its own source DSP. Use submix presets when the effect should apply to many sounds mixed together.

## Core Functions

### Preset role

```cpp
class USoundEffectSourcePreset : public USoundEffectPreset
```

Base class for source effect preset assets. Custom source effects subclass it and provide settings plus a source effect implementation.

**Blueprint node:** C++ only

**Gotcha:** Do not treat the preset as the live DSP processor. The processor is a separate effect instance.

```cpp
#include "Sound/SoundEffectSource.h"

// Custom presets derive from USoundEffectSourcePreset
// and pair with a source effect implementation.
```
