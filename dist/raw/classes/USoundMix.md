# USoundMix — Unreal Engine 5.9 Class Reference

> Runtime audio mix modifier that ducks SoundClass volumes, shifts pitch, or applies EQ filters during pause menus, slow-motion, or dialogue.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundMix.h"`
- **Category:** Audio Mixing, Localization & Core Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundMix/

## Overview

USoundMix assets let sound designers and programmers push and pop layered audio states—such as ducking music and SFX by 60% during critical story dialogue, applying a muffled low-pass EQ during flashbangs or pause screens, or driving user volume sliders cleanly.

**When to use:** Use USoundMix with PushSoundMixModifier / PopSoundMixModifier for pause-menu muffling, dialogue ducking, slow-mo pitch drops, and volume settings.

## Key Lifecycle Events

- `PushSoundMixModifier(World, Mix)`: Activates the SoundMix with its configured FadeInTime.
- `PopSoundMixModifier(World, Mix)`: Smoothly removes the SoundMix using its FadeOutTime.

## Core Functions

### PushSoundMixModifier (via UGameplayStatics)

```cpp
static void UGameplayStatics::PushSoundMixModifier(const UObject* WorldContextObject, USoundMix* InSoundMixModifier)
```

Pushes a USoundMix onto the active audio mix stack, fading in its SoundClass volume/pitch and EQ adjustments.

- `WorldContextObject`: Active world context.
- `InSoundMixModifier`: USoundMix asset to activate.

**Blueprint node:** Push Sound Mix Modifier

**Gotcha:** Always pair every PushSoundMixModifier with a matching PopSoundMixModifier when the state ends so mixes do not stack indefinitely.

```cpp
UGameplayStatics::PushSoundMixModifier(GetWorld(), PauseMenuSoundMix);
```

### PopSoundMixModifier (via UGameplayStatics)

```cpp
static void UGameplayStatics::PopSoundMixModifier(const UObject* WorldContextObject, USoundMix* InSoundMixModifier)
```

Removes a previously pushed USoundMix from the audio mix stack, restoring normal volumes over FadeOutTime.

- `WorldContextObject`: Active world context.
- `InSoundMixModifier`: USoundMix asset to deactivate.

**Blueprint node:** Pop Sound Mix Modifier

**Gotcha:** Popping a mix that is not currently active is a safe no-op.

```cpp
UGameplayStatics::PopSoundMixModifier(GetWorld(), PauseMenuSoundMix);
```

### ClearSoundMixModifiers (via UGameplayStatics)

```cpp
static void UGameplayStatics::ClearSoundMixModifiers(const UObject* WorldContextObject)
```

Clears all currently pushed SoundMix modifiers from the audio device immediately.

- `WorldContextObject`: Active world context.

**Blueprint node:** Clear Sound Mix Modifiers

**Gotcha:** Remember that ClearSoundMixModifiers also clears your UserSettingsMix if it was pushed—re-apply user volume overrides right after calling it.

```cpp
UGameplayStatics::ClearSoundMixModifiers(GetWorld());
ReapplyUserVolumeSettings();
```

### SoundClassEffects (property)

```cpp
TArray<FSoundClassAdjuster> SoundClassEffects
```

Array of per-SoundClass volume and pitch adjusters applied while this mix is active.

**Blueprint node:** Sound Class Effects

**Gotcha:** Author static ducking curves directly on the USoundMix asset in the editor so sound designers can tune them without a C++ recompile.

```cpp
UE_LOG(LogTemp, Log, TEXT("Mix %s adjusts %d classes"), *DialogueDuckMix->GetName(), DialogueDuckMix->SoundClassEffects.Num());
```
