# USoundClass — Unreal Engine 5.9 Class Reference

> Hierarchical audio routing category (Master, Music, SFX, Voice, UI) used for volume sliders, ducking, and submix routing.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundClass.h"`
- **Category:** Audio Mixing, Localization & Core Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundClass/

## Overview

USoundClass organizes every sound asset in your game into a tree (for example Master -> Music, SFX, Dialogue, UI). Settings menus adjust volume per USoundClass via USoundMix overrides, and gameplay events (like pause menus or radio chatter) can duck entire categories cleanly.

**When to use:** Use USoundClass to group game audio into mixable categories driven by player volume settings and gameplay ducking mixes.

## Key Lifecycle Events

- `UGameplayStatics::SetSoundMixClassOverride(...)`: Overrides a SoundClass's volume and pitch smoothly at runtime via an active USoundMix.

## Core Functions

### SetSoundMixClassOverride (via UGameplayStatics)

```cpp
static void UGameplayStatics::SetSoundMixClassOverride(const UObject* WorldContextObject, USoundMix* InSoundMixModifier, USoundClass* InSoundClass, float Volume = 1.0f, float Pitch = 1.0f, float FadeInTime = 1.0f, bool bApplyToChildren = true)
```

Adjusts a SoundClass's runtime volume and pitch cleanly using a pushed USoundMix—the standard way to power Settings menu volume sliders.

- `InSoundMixModifier`: USoundMix asset holding the runtime override.
- `InSoundClass`: Target USoundClass (such as SC_Music or SC_SFX).
- `Volume`: Linear volume multiplier (0.0 to 1.0).
- `FadeInTime`: Smooth fade time in seconds.

**Blueprint node:** Set Sound Mix Class Override

**Gotcha:** Never mutate SoundClass->Properties.Volume directly if you want clean saveable mixes—push a BaseSettingsSoundMix and call SetSoundMixClassOverride instead.

```cpp
UGameplayStatics::PushSoundMixModifier(GetWorld(), UserSettingsMix);
UGameplayStatics::SetSoundMixClassOverride(GetWorld(), UserSettingsMix, MusicSoundClass, MusicVolume, 1.0f, 0.1f, true);
```

### Properties (property)

```cpp
FSoundClassProperties Properties
```

Default routing, volume, pitch, voice-priority, and ambient-volume flags for sounds in this class.

**Blueprint node:** Sound Class Properties

**Gotcha:** Enable bIsUISound = true on your UI SoundClass so menu clicks still play while the game world is paused.

```cpp
const bool bPlaysWhilePaused = TargetSoundClass->Properties.bIsUISound;
```

### ChildClasses (property)

```cpp
TArray<TObjectPtr<USoundClass>> ChildClasses
```

Direct child USoundClass assets that inherit volume and pitch multipliers from this parent class.

**Blueprint node:** Child Classes

**Gotcha:** Keep your SoundClass tree shallow (Master -> Music / SFX / Voice / UI) so mix overrides stay predictable.

```cpp
for (USoundClass* Child : MasterSoundClass->ChildClasses)
{
    if (Child) UE_LOG(LogTemp, Log, TEXT("Sub-class: %s"), *Child->GetName());
}
```

### ParentClass (property)

```cpp
TObjectPtr<USoundClass> ParentClass
```

Parent USoundClass in the audio routing hierarchy.

**Blueprint node:** Parent Class

**Gotcha:** Pass bApplyToChildren = true in SetSoundMixClassOverride so changing Master volume scales all child categories automatically.

```cpp
const bool bUnderMaster = (SfxSoundClass->ParentClass == MasterSoundClass);
```
