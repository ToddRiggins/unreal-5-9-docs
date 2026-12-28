# UMovieScene — Unreal Engine 5.9 Class Reference

> The data inside a Level Sequence: bindings (tracks for each actor), unbound tracks, playback range, and tick resolution.

- **Module:** `MovieScene` (`PublicDependencyModuleNames.Add("MovieScene");`)
- **Include:** `#include "MovieScene.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovieScene/

## Overview

UMovieScene is the timeline data of Sequencer, similar to a Unity TimelineAsset or a Godot Animation resource. It stores the object bindings (each bound actor or component and its tracks), tracks that are not bound to an object (such as camera cuts or fades), the playback range, marked frames, and the tick resolution that converts between display frames and internal ticks. ULevelSequence owns a UMovieScene.

**When to use:** Use UMovieScene from C++ or editor scripts when you need to inspect or build sequence content: find tracks, look up possessables, or read and change the playback range.

## Key Properties

- `PlaybackRange` (`TRange<FFrameNumber>`): Start and end of playback in tick resolution.
- `TickResolution` (`FFrameRate`): Internal ticks per second used by keyframes.
- `DisplayRate` (`FFrameRate`): Frames per second shown in the Sequencer UI.
- `CameraCutTrack` (`TObjectPtr<UMovieSceneTrack>`): The camera cut track, if the sequence has one.

## Core Functions

### GetPlaybackRange

```cpp
TRange<FFrameNumber> GetPlaybackRange() const
```

Returns the playback start and end in tick resolution.

**Blueprint node:** C++ only

**Gotcha:** Values are in ticks, not frames or seconds. Convert with GetTickResolution().AsSeconds(...).

```cpp
#include "MovieScene.h"
#include "LevelSequence.h"

float GetSequenceSeconds(ULevelSequence* Sequence)
{
    UMovieScene* MovieScene = Sequence->GetMovieScene();
    const TRange<FFrameNumber> Range = MovieScene->GetPlaybackRange();
    const FFrameNumber Length = Range.GetUpperBoundValue() - Range.GetLowerBoundValue();
    return MovieScene->GetTickResolution().AsSeconds(Length);
}
```

### FindTrack

```cpp
template<typename TrackClass> TrackClass* FindTrack() const
```

Finds an unbound track of the given type, such as the camera cut track.

**Blueprint node:** C++ only

**Gotcha:** This overload only finds tracks that are not bound to an object. Tracks on a bound actor are found with FindTrack(TrackClass, BindingGuid).

```cpp
#include "Tracks/MovieSceneCameraCutTrack.h"

UMovieSceneCameraCutTrack* CutTrack = MovieScene->FindTrack<UMovieSceneCameraCutTrack>();
```

### FindPossessable

```cpp
FMovieScenePossessable* FindPossessable(const FGuid& Guid)
```

Returns the possessable binding with the given GUID, or nullptr.

- `Guid (const FGuid&)`: Binding GUID.

**Blueprint node:** C++ only

**Gotcha:** Possessables refer to existing level objects; spawnables are objects created by the sequence itself.

```cpp
if (FMovieScenePossessable* Possessable = MovieScene->FindPossessable(BindingGuid))
{
    UE_LOG(LogTemp, Log, TEXT("Bound: %s"), *Possessable->GetName());
}
```

### SetPlaybackRange

```cpp
void SetPlaybackRange(int32 Start, int32 Duration)
```

Sets the playback range from a start tick and a duration in ticks.

- `Start (int32)`: Start tick.
- `Duration (int32)`: Length in ticks.

**Blueprint node:** C++ only

**Gotcha:** Mainly for editor tools that build sequences. Changing ranges on a cooked sequence at runtime is not a normal gameplay workflow.

```cpp
const int32 TicksPerSecond = MovieScene->GetTickResolution().Numerator;
MovieScene->SetPlaybackRange(0, 5 * TicksPerSecond);
```
