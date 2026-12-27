# ULevelSequencePlayer — Unreal Engine 5.9 Class Reference

> Runtime playback controller for Sequencer — spawns Level Sequences on the fly, controls play/pause/reverse/scrub, and fires OnFinished events.

- **Module:** `LevelSequence` (`PublicDependencyModuleNames.Add("LevelSequence");`)
- **Include:** `#include "LevelSequencePlayer.h"`
- **Category:** Sequencer, Camera & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULevelSequencePlayer/

## Overview

ULevelSequencePlayer inherits from UMovieSceneSequencePlayer and drives the actual evaluation of Sequencer tracks every frame. You can grab it from an existing ALevelSequenceActor or spawn one dynamically from any ULevelSequence asset via CreateLevelSequencePlayer(). Add "LevelSequence" and "MovieScene" to Build.cs.

**When to use:** Use ULevelSequencePlayer whenever gameplay code triggers cutscenes, camera flythroughs, animated machinery, or skippable cinematics.

## Key Properties

- `OnPlay / OnPause / OnStop / OnFinished` (`FOnMovieSceneSequencePlayerEvent`): Multicast delegates for syncing HUD hiding, input locking, and post-cutscene gameplay.
- `OnCameraCut` (`FOnLevelSequencePlayerCameraCutEvent`): Broadcast whenever Sequencer switches active cine cameras.

## Key Lifecycle Events

- `CreateLevelSequencePlayer()`: Static factory that spawns an ALevelSequenceActor and returns a ready-to-play ULevelSequencePlayer.

## Core Functions

### CreateLevelSequencePlayer

```cpp
static ULevelSequencePlayer* CreateLevelSequencePlayer(UObject* WorldContextObject, ULevelSequence* LevelSequence, FMovieSceneSequencePlaybackSettings Settings, ALevelSequenceActor*& OutActor)
```

Creates a ULevelSequencePlayer and spawns its backing ALevelSequenceActor in the world for immediate playback.

- `WorldContextObject`: Any Actor or UWorld context.
- `LevelSequence`: The ULevelSequence asset to play.
- `Settings`: Playback options (looping, play rate, disable input/movement).
- `OutActor`: Out pointer to the spawned ALevelSequenceActor (keep or destroy it when done).

**Blueprint node:** Create Level Sequence Player

**Gotcha:** Hold a UPROPERTY() reference to the returned player (or OutActor) while playing so garbage collection never kills an active cutscene mid-playback.

```cpp
FMovieSceneSequencePlaybackSettings Settings;
Settings.bDisableMovementInput = true;
Settings.bHideHud = true;

ALevelSequenceActor* SeqActor = nullptr;
ActivePlayer = ULevelSequencePlayer::CreateLevelSequencePlayer(this, BossIntroSeq, Settings, SeqActor);
if (ActivePlayer)
{
    ActivePlayer->OnFinished.AddDynamic(this, &AMyGameMode::OnBossIntroDone);
    ActivePlayer->Play();
}
```

### Play

```cpp
void Play()
```

Starts (or resumes) forward playback of the Level Sequence.

**Blueprint node:** Play

**Gotcha:** If the sequence already finished and sits at the end frame, Play() rewinds to the start automatically.

```cpp
if (ActivePlayer && !ActivePlayer->IsPlaying())
{
    ActivePlayer->Play();
}
```

### PlayReverse

```cpp
void PlayReverse()
```

Plays the sequence backward from its current time — ideal for reversible vault doors, bridges, and UI cinematics.

**Blueprint node:** Play Reverse

**Gotcha:** Avoid relying on one-way Event Tracks when playing in reverse unless your event handler checks playback direction.

```cpp
VaultDoorPlayer->PlayReverse();
```

### GoToEndAndStop

```cpp
void GoToEndAndStop()
```

Instantly jumps to the final frame (applying end-state transforms/events) and stops playback — the cleanest way to implement "Skip Cutscene".

**Blueprint node:** Go to End and Stop

**Gotcha:** Using GoToEndAndStop() instead of Stop() ensures characters and doors end up at their post-cutscene positions and fires OnFinished.

```cpp
if (ActivePlayer && ActivePlayer->IsPlaying())
{
    ActivePlayer->GoToEndAndStop();
}
```
