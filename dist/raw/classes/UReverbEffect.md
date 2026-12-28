# UReverbEffect — Unreal Engine 5.9 Class Reference

> Asset that stores reverb parameters such as decay time, density, and diffusion.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/ReverbEffect.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UReverbEffect/

## Overview

UReverbEffect is a data asset of reverb parameters. Audio volumes reference it to change how a space sounds. Parameters include decay time, gain, reflections, and late reverb. It does not play audio itself.

**When to use:** Use UReverbEffect to define room reverb for audio volumes. Use submix effect presets for submix DSP effect chains.

## Key Properties

- `DecayTime` (`float`): Reverb decay time in seconds.
- `Density` (`float`): Density of the reverb.
- `Diffusion` (`float`): Diffusion of the reverb.
- `Gain` (`float`): Overall reverb gain.
- `ReflectionsGain` (`float`): Gain of early reflections.
- `LateGain` (`float`): Gain of the late reverb.

## Core Functions

### DecayTime

```cpp
float DecayTime
```

Decay time stored on the reverb asset.

**Blueprint node:** Asset property

**Gotcha:** Very long decay times can muddy the mix.

```cpp
#include "Sound/ReverbEffect.h"

const float Decay = ReverbEffect->DecayTime;
```
