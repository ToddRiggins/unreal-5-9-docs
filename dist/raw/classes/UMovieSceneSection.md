# UMovieSceneSection — Unreal Engine 5.9 Class Reference

> Base class for Sequencer sections: a time range on a track that holds keyframes, clips, or other animated data.

- **Module:** `MovieScene` (`PublicDependencyModuleNames.Add("MovieScene");`)
- **Include:** `#include "MovieSceneSection.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovieSceneSection/

## Overview

A section is a block on a track, like a clip on a Unity Timeline track. It has a start and end time, a row index, blend type, easing in and out, and pre-roll and post-roll. Concrete sections, such as a transform section or an audio section, add channels that store keys.

**When to use:** Use UMovieSceneSection when reading or editing the timing of sequence content from C++ tools, for example moving or trimming sections.

## Key Properties

- `SectionRange` (`TRange<FFrameNumber>`): Start and end of the section in tick resolution.
- `RowIndex` (`int32`): Row within the track, for overlapping sections.
- `bIsActive` (`bool`): Whether the section is evaluated.
- `Easing` (`FMovieSceneEasingSettings`): Ease-in and ease-out durations.

## Core Functions

### GetRange

```cpp
TRange<FFrameNumber> GetRange() const
```

Returns the section's time range.

**Blueprint node:** C++ only

**Gotcha:** Sections can have infinite bounds; check HasStartFrame and HasEndFrame.

```cpp
#include "MovieSceneSection.h"

TRange<FFrameNumber> Range = Section->GetRange();
```

### SetRange

```cpp
virtual void SetRange(const TRange<FFrameNumber>& NewRange)
```

Sets the section's start and end.

- `NewRange (const TRange<FFrameNumber>&)`: New range in tick resolution.

**Blueprint node:** Set Range (editor scripting)

**Gotcha:** Ranges are in ticks. Convert from display frames using the movie scene's tick resolution and display rate.

```cpp
Section->SetRange(TRange<FFrameNumber>(FFrameNumber(0), FFrameNumber(48000)));
```

### SetIsActive

```cpp
void SetIsActive(bool bInIsActive)
```

Enables or disables evaluation of this section.

- `bInIsActive (bool)`: Whether the section is active.

**Blueprint node:** Set Is Active

**Gotcha:** Inactive sections stay in the sequence but are skipped during playback.

```cpp
Section->SetIsActive(false);
```

### IsActive

```cpp
bool IsActive() const
```

Returns whether the section is evaluated.

**Blueprint node:** Is Active

**Gotcha:** Muting a whole track can also disable its sections.

```cpp
if (Section->IsActive())
{
    // Evaluate or export this section.
}
```
