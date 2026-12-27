# ALevelSequenceActor — Unreal Engine 5.9 Class Reference

> World actor that hosts, binds, and plays a Sequencer Level Sequence asset — driving cutscenes, animated doors, camera rails, and boss intros.

- **Module:** `LevelSequence` (`PublicDependencyModuleNames.Add("LevelSequence");`)
- **Include:** `#include "LevelSequenceActor.h"`
- **Category:** Sequencer, Camera & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ALevelSequenceActor/

## Overview

ALevelSequenceActor bridges a ULevelSequence asset and the live UWorld. It owns a ULevelSequencePlayer, supports runtime actor binding overrides (so a cutscene can animate the player's actual customized character), and replicates playback state across multiplayer clients. Add "LevelSequence" and "MovieScene" to Build.cs.

**When to use:** Place an ALevelSequenceActor in your level (or spawn one via ULevelSequencePlayer::CreateLevelSequencePlayer) whenever you need Sequencer playback with world actor bindings.

## Key Properties

- `PlaybackSettings` (`FMovieSceneSequencePlaybackSettings`): Loop count, play rate, auto-play, hide HUD, and disable movement/input options.
- `SequencePlayer` (`TObjectPtr<ULevelSequencePlayer>`): The runtime player controller that starts, pauses, scrubs, and stops the sequence.

## Key Lifecycle Events

- `GetSequencePlayer()`: Returns the underlying ULevelSequencePlayer; call Play(), Pause(), or Stop() on it.

## Core Functions

### GetSequencePlayer

```cpp
ULevelSequencePlayer* GetSequencePlayer() const
```

Returns the ULevelSequencePlayer owned by this actor so you can start, pause, reverse, or bind completion events.

**Blueprint node:** Get Sequence Player

**Gotcha:** Always null-check GetSequencePlayer() — if no ULevelSequence asset is assigned yet, it can be null.

```cpp
if (ULevelSequencePlayer* Player = BossIntroSequenceActor->GetSequencePlayer())
{
    Player->OnFinished.AddDynamic(this, &ABossArena::OnIntroCutsceneFinished);
    Player->Play();
}
```

### SetSequence

```cpp
void SetSequence(ULevelSequence* InSequence)
```

Assigns a new ULevelSequence asset to this actor at runtime.

- `InSequence`: The ULevelSequence asset to load and prepare for playback.

**Blueprint node:** Set Sequence

**Gotcha:** Stop any currently playing sequence before calling SetSequence() to avoid lingering camera cuts.

```cpp
CutsceneActor->SetSequence(VictorySequence);
if (ULevelSequencePlayer* Player = CutsceneActor->GetSequencePlayer())
{
    Player->Play();
}
```

### SetBindingByTag

```cpp
void SetBindingByTag(FName BindingTag, const TArray<AActor*>& Actors, bool bAllowBindingsFromAsset = false)
```

Rebinds a tagged Sequencer track (such as "Hero") to a live runtime actor (such as the player's spawned Character).

- `BindingTag`: Tag name assigned to the object binding inside Sequencer.
- `Actors`: Live world actor(s) to animate in place of the placeholder track.
- `bAllowBindingsFromAsset`: If false, replaces the original Sequencer binding instead of appending.

**Blueprint node:** Set Binding by Tag

**Gotcha:** Tag the binding in Sequencer (Right-click track -> Tags -> Add Tag) so you never have to hardcode fragile GUIDs in C++.

```cpp
CutsceneActor->SetBindingByTag(TEXT("Hero"), { PlayerCharacter }, /*bAllowBindingsFromAsset=*/false);
CutsceneActor->GetSequencePlayer()->Play();
```

### ResetBindings

```cpp
void ResetBindings()
```

Clears all runtime actor binding overrides and restores the sequence's default asset bindings.

**Blueprint node:** Reset Bindings

**Gotcha:** Call ResetBindings() if you reuse the same ALevelSequenceActor across multiple encounters.

```cpp
CutsceneActor->ResetBindings();
```
