# AAudioVolume — Unreal Engine 5.9 Class Reference

> Spatial volume that automatically applies reverb, interior occlusion/LPF filtering, and submix sends when the listener or sound sources enter it.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/AudioVolume.h"`
- **Category:** Audio Mixing, Localization & Core Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AAudioVolume/

## Overview

AAudioVolume defines acoustic zones in a level—such as cathedrals, caves, underwater tunnels, or soundproof rooms. When the player's audio listener enters the volume, Unreal automatically blends its FReverbSettings and FInteriorSettings to dampen exterior noises and add realistic space acoustics.

**When to use:** Use AAudioVolume to create acoustic environments, muffled indoor/outdoor transitions, or dynamic underwater audio zones toggled at runtime.

## Key Lifecycle Events

- `SetEnabled(bool)`: Enables or disables the volume's reverb and interior filtering dynamically.

## Core Functions

### SetEnabled

```cpp
void SetEnabled(bool bNewEnabled)
```

Toggles whether this audio volume actively affects the listener and sounds inside it.

- `bNewEnabled`: True to activate the acoustic zone, false to bypass it.

**Blueprint node:** Set Enabled

**Gotcha:** Toggle SetEnabled(false) when a blast door opens so exterior sounds stop being occluded by an indoor AudioVolume.

```cpp
AirlockAudioVolume->SetEnabled(false);
```

### SetPriority

```cpp
void SetPriority(float NewPriority)
```

Sets the overlap priority when a listener is inside multiple nested AudioVolumes; higher priority wins.

- `NewPriority`: Floating-point priority value.

**Blueprint node:** Set Priority

**Gotcha:** Give small interior rooms higher Priority than large outdoor courtyard AudioVolumes that surround them.

```cpp
VaultAudioVolume->SetPriority(5.0f);
```

### SetReverbSettings

```cpp
void SetReverbSettings(const FReverbSettings& NewReverbSettings)
```

Updates the reverb preset, volume, and fade time applied when the listener is inside this volume.

- `NewReverbSettings`: Configured FReverbSettings struct referencing a UReverbEffect.

**Blueprint node:** Set Reverb Settings

**Gotcha:** Set FadeTime to at least 0.3–0.8 seconds so walking through doorways produces smooth reverb transitions.

```cpp
FReverbSettings Settings;
Settings.bApplyReverb = true;
Settings.ReverbEffect = CavernReverbEffect;
Settings.Volume = 0.65f;
Settings.FadeTime = 0.75f;
CaveAudioVolume->SetReverbSettings(Settings);
```

### SetInteriorSettings

```cpp
void SetInteriorSettings(const FInteriorSettings& NewInteriorSettings)
```

Configures how exterior sounds are attenuated and low-pass filtered when the listener is inside the volume.

- `NewInteriorSettings`: FInteriorSettings defining ExteriorVolume, ExteriorLPF, and fade times.

**Blueprint node:** Set Interior Settings

**Gotcha:** Ensure sound classes on exterior emitters have bApplyAmbientVolumes = true so they respond to InteriorSettings.

```cpp
FInteriorSettings Interior;
Interior.ExteriorVolume = 0.25f;
Interior.ExteriorLPF = 900.0f;
Interior.ExteriorTime = 0.5f;
CabinAudioVolume->SetInteriorSettings(Interior);
```
