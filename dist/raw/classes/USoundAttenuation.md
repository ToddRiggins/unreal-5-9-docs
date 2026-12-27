# USoundAttenuation — Unreal Engine 5.9 Class Reference

> Reusable 3D spatialization asset controlling how sound volume, low-pass filtering, occlusion, and reverb fall off over distance.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundAttenuation.h"`
- **Category:** MetaSounds, Quartz & Media
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundAttenuation/

## Overview

USoundAttenuation encapsulates FSoundAttenuationSettings — distance falloff shape (Sphere, Capsule, Box, Cone), inner radius and falloff distance, binaural/HRTF spatialization, air absorption high-frequency rolloff, line-of-sight occlusion traces, and submix reverb sends. Share a small set of Attenuation assets (Footsteps, Gunshots, Dialogue, Ambient) across hundreds of sounds.

**When to use:** Assign USoundAttenuation assets to 3D world sounds (or pass them to UGameplayStatics::PlaySoundAtLocation) so audio feels grounded in 3D space.

## Key Properties

- `Attenuation` (`FSoundAttenuationSettings`): Complete struct of distance falloff, spatialization, air absorption, occlusion, and reverb send settings.

## Core Functions

### Attenuation (FSoundAttenuationSettings)

```cpp
FSoundAttenuationSettings Attenuation
```

Configures FalloffDistance, AttenuationShapeExtents, bSpatialize, bEnableOcclusion, and ReverbSendLevelRange.

**Blueprint node:** Make Sound Attenuation Settings

**Gotcha:** Enabling bEnableOcclusion runs async line traces per active sound — reserve it for important sounds (gunfire, voices, alarms) rather than 50 tiny crickets.

```cpp
UGameplayStatics::PlaySoundAtLocation(
    this, ExplosionSound, ImpactLocation, 1.0f, 1.0f, 0.0f, ExplosionAttenuation);
```

### AdjustAttenuation (via UAudioComponent)

```cpp
void UAudioComponent::AdjustAttenuation(const FSoundAttenuationSettings& InAttenuationSettings)
```

Overrides attenuation settings dynamically on a playing UAudioComponent without mutating the shared USoundAttenuation asset.

- `InAttenuationSettings`: Modified copy of FSoundAttenuationSettings applied to this component only.

**Blueprint node:** Adjust Attenuation

**Gotcha:** Never mutate a shared USoundAttenuation asset's properties at runtime — copy its Attenuation struct and call AdjustAttenuation() on the component.

```cpp
if (AlarmAttenuation)
{
    FSoundAttenuationSettings Custom = AlarmAttenuation->Attenuation;
    Custom.FalloffDistance = bDoorOpen ? 4500.f : 1200.f;
    AlarmAudioComp->AdjustAttenuation(Custom);
}
```
