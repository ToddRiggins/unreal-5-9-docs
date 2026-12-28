# USoundEffectSubmixPreset — Unreal Engine 5.9 Class Reference

> Base asset class for submix effect presets, such as effects applied to a whole submix.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundEffectSubmix.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundEffectSubmixPreset/

## Overview

USoundEffectSubmixPreset is the preset asset for effects that process a submix rather than a single source. Submixes reference these presets. Custom submix effects derive from this class and supply a DSP instance. It is the submix counterpart of USoundEffectSourcePreset.

**When to use:** Use submix effect presets for processing shared buses. Use source effect presets for effects on individual sounds.

## Core Functions

### GetPresetColor

```cpp
virtual FColor GetPresetColor()
```

Returns the color used to display this preset in the editor.

**Blueprint node:** C++ only

**Gotcha:** This is editor presentation only and does not change the audio.

```cpp
#include "Sound/SoundEffectSubmix.h"

const FColor Color = SubmixPreset->GetPresetColor();
```
