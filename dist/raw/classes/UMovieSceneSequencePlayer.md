# UMovieSceneSequencePlayer — Unreal Engine 5.9 Class Reference

> Plays a MovieScene sequence: play, pause, stop, scrub, loop, change play rate, and fire playback events.

- **Module:** `MovieScene` (`PublicDependencyModuleNames.Add("MovieScene");`)
- **Include:** `#include "MovieSceneSequencePlayer.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovieSceneSequencePlayer/

## Overview

UMovieSceneSequencePlayer is the runtime playback engine for sequences, like Unity's PlayableDirector or Godot's AnimationPlayer when it plays a timeline. It evaluates the sequence over time and applies animated values to bound objects. ULevelSequencePlayer is the Level Sequence subclass you usually get from ALevelSequenceActor.

**When to use:** Use the player (usually through ALevelSequenceActor::GetSequencePlayer) to control cutscenes from gameplay: start, pause, jump to a time, change play rate, or react to OnFinished.

## Key Properties

- `OnFinished` (`FMovieSceneSequencePlayerEvent`): Delegate broadcast when playback finishes.
- `Status` (`TEnumAsByte<EMovieScenePlayerStatus::Type>`): Playing, paused, stopped, scrubbing, or jumping.
- `PlaybackSettings` (`FMovieSceneSequencePlaybackSettings`): Loop count, play rate, auto play, and finish behavior.

## Core Functions

### Play

```cpp
void Play()
```

Starts or resumes playback.

**Blueprint node:** Play

**Gotcha:** If the sequence already finished, Play starts again from the beginning.

```cpp
#include "LevelSequenceActor.h"
#include "LevelSequencePlayer.h"

void AMyDirector::StartCutscene(ALevelSequenceActor* SequenceActor)
{
    if (ULevelSequencePlayer* Player = SequenceActor->GetSequencePlayer())
    {
        Player->Play();
    }
}
```

### Pause

```cpp
void Pause()
```

Pauses playback at the current time.

**Blueprint node:** Pause

**Gotcha:** A paused sequence keeps its evaluated state; call Play to continue.

```cpp
SequenceActor->GetSequencePlayer()->Pause();
```

### SetPlaybackPosition

```cpp
void SetPlaybackPosition(FMovieSceneSequencePlaybackParams PlaybackParams)
```

Jumps to a frame, time, or marked frame.

- `PlaybackParams (FMovieSceneSequencePlaybackParams)`: Target position, position type, and update method.

**Blueprint node:** Set Playback Position

**Gotcha:** Jumping evaluates the sequence at the new time; choose the update method to control whether events between the old and new time fire.

```cpp
FMovieSceneSequencePlaybackParams Params;
Params.Time = 5.f;
Params.PositionType = EMovieScenePositionType::Time;
Params.UpdateMethod = EUpdatePositionMethod::Jump;
SequenceActor->GetSequencePlayer()->SetPlaybackPosition(Params);
```

### GetCurrentTime

```cpp
FQualifiedFrameTime GetCurrentTime() const
```

Returns the current playback position as a frame time with its frame rate.

**Blueprint node:** Get Current Time

**Gotcha:** Call AsSeconds() on the result to get seconds.

```cpp
const float Seconds = SequenceActor->GetSequencePlayer()->GetCurrentTime().AsSeconds();
```
