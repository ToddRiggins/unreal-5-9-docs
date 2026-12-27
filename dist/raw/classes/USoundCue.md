# USoundCue — Unreal Engine 5.9 Class Reference

> Legacy node-based audio asset for randomizing variations, pitch/volume modulation, and simple mixing (superseded by MetaSounds for new UE 5.9 features).

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundCue.h"`
- **Category:** Audio & VFX
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundCue/

## Overview

USoundCue chains simple audio nodes (Random, Modulator, Mixer, Switch) around Sound Waves. While still supported in UE 5.9 for existing projects and quick variation setups, Epic recommends MetaSounds for all new procedural, sample-accurate, and interactive audio.

**When to use:** Use USoundCue only when maintaining legacy projects or quick simple randomization. For new UE 5.9 work, build MetaSound Sources and reference them through USoundBase* pointers in C++.

## Key Properties

- `FirstNode` (`TObjectPtr<USoundNode>`): Root node of the Sound Cue graph.
- `VolumeMultiplier` (`float`): Master volume multiplier for the entire cue.
- `PitchMultiplier` (`float`): Master pitch multiplier for the entire cue.

## Core Functions

### GetVolumeMultiplier / GetPitchMultiplier

```cpp
virtual float GetVolumeMultiplier() override
```

Returns the master volume or pitch multiplier authored on the Sound Cue.

**Blueprint node:** Volume / Pitch Multiplier

**Gotcha:** These return the base asset defaults, not per-instance overrides on a UAudioComponent.

```cpp
if (FootstepCue)
{
    const float BaseVol = FootstepCue->GetVolumeMultiplier();
    const float BasePitch = FootstepCue->GetPitchMultiplier();
}
```

### GetDuration

```cpp
virtual float GetDuration() const override
```

Returns the longest branch duration across the Sound Cue node graph.

**Blueprint node:** Get Duration

**Gotcha:** Because a Random node picks among multiple waves of different lengths, GetDuration() reports the maximum possible length.

```cpp
const float MaxBarkTime = EnemyBarkCue ? EnemyBarkCue->GetDuration() : 0.f;
```

### IsPlayable

```cpp
virtual bool IsPlayable() const override
```

Verifies the Sound Cue has a connected FirstNode and playable child waves.

**Blueprint node:** Is Playable

**Gotcha:** An unconnected graph in the Sound Cue editor causes IsPlayable() to return false.

```cpp
if (ExplosionCue && ExplosionCue->IsPlayable())
{
    UGameplayStatics::PlaySoundAtLocation(this, ExplosionCue, ExplosionPos);
}
```

### RecursiveFindNode

```cpp
template <class T> void RecursiveFindNode(USoundNode* Node, TArray<T*>& OutNodes)
```

Walks the Sound Cue's node graph to collect all nodes of a given USoundNode subclass (commonly used in editor validation scripts).

- `Node`: Starting node (typically Cue->FirstNode).
- `OutNodes`: Array populated with every matching node.

**Blueprint node:** C++ Only (Editor/Tooling)

**Gotcha:** Intended for editor validation and migration tools (e.g. auditing Sound Cues before converting to MetaSounds), not per-frame gameplay.

```cpp
TArray<USoundNodeWavePlayer*> WavePlayers;
Cue->RecursiveFindNode<USoundNodeWavePlayer>(Cue->FirstNode, WavePlayers);
```
