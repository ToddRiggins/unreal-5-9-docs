# UMovieSceneTrack — Unreal Engine 5.9 Class Reference

> Base class for Sequencer tracks, the rows that animate one kind of property or action, such as transform, visibility, or audio.

- **Module:** `MovieScene` (`PublicDependencyModuleNames.Add("MovieScene");`)
- **Include:** `#include "MovieSceneTrack.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovieSceneTrack/

## Overview

A track is a row in Sequencer. It owns one or more sections, which hold the actual keyframes or data over a time range. UMovieSceneTrack is the abstract base for all tracks, including transform tracks, float tracks, event tracks, and camera cut tracks. It is comparable to a track in Unity Timeline or an animation track in Godot.

**When to use:** Use UMovieSceneTrack when inspecting sequence content or building sequences in editor tools. For specific behavior, work with the concrete track class from the MovieSceneTracks module.

## Key Properties

- `EvalOptions` (`FMovieSceneTrackEvalOptions`): Evaluation options for the track.
- `DisplayName (editor only)` (`FText`): Name shown for the track in Sequencer.

## Core Functions

### GetAllSections

```cpp
virtual const TArray<UMovieSceneSection*>& GetAllSections() const
```

Returns all sections on this track.

**Blueprint node:** Get Sections (Level Sequence track)

**Gotcha:** A track can have several sections, for example consecutive audio clips.

```cpp
#include "MovieSceneTrack.h"

void LogSections(const UMovieSceneTrack* Track)
{
    for (UMovieSceneSection* Section : Track->GetAllSections())
    {
        UE_LOG(LogTemp, Log, TEXT("Section %s"), *Section->GetName());
    }
}
```

### CreateNewSection

```cpp
virtual UMovieSceneSection* CreateNewSection()
```

Creates a new section of the type this track supports.

**Blueprint node:** C++ only

**Gotcha:** The new section is not added automatically; add it with AddSection and set its range.

```cpp
UMovieSceneSection* NewSection = Track->CreateNewSection();
NewSection->SetRange(TRange<FFrameNumber>(0, 24000));
Track->AddSection(*NewSection);
```

### AddSection

```cpp
void AddSection(UMovieSceneSection& Section)
```

Adds a section to the track.

- `Section (UMovieSceneSection&)`: Section to add.

**Blueprint node:** Add Section (editor scripting)

**Gotcha:** Create the section with the track as its outer so it is saved with the sequence.

```cpp
Track->AddSection(*ExistingSection);
```

### IsEmpty

```cpp
virtual bool IsEmpty() const
```

Returns true if the track has no sections or animation data.

**Blueprint node:** C++ only

**Gotcha:** Useful in tools that clean up unused tracks.

```cpp
if (!Track->IsEmpty())
{
    // Inspect sections.
}
```
