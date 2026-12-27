# ULevelSequence — Unreal Engine 5.9 Class Reference

> The Sequencer asset storing timeline tracks — camera cuts, character animations, audio cues, Niagara triggers, material curves, and gameplay events.

- **Module:** `LevelSequence` (`PublicDependencyModuleNames.Add("LevelSequence");`)
- **Include:** `#include "LevelSequence.h"`
- **Category:** Sequencer, Camera & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULevelSequence/

## Overview

ULevelSequence is the Content Browser asset authored in Unreal's Sequencer editor. Reference it via TSoftObjectPtr<ULevelSequence> on Quest Data Assets, Triggers, or GameModes, stream it asynchronously before playback, and hand it to ULevelSequencePlayer.

**When to use:** Use ULevelSequence assets for narrative cutscenes, level intros, scripted set-pieces, animated level mechanisms, and trailer/photo-mode renders.

## Key Properties

- `MovieScene` (`TObjectPtr<UMovieScene>`): The underlying timeline container holding tracks, sections, display rate, and playback range.

## Key Lifecycle Events

- `GetMovieScene()`: Returns the UMovieScene timeline to inspect duration, frame rate, or marked frames.

## Core Functions

### GetMovieScene

```cpp
virtual UMovieScene* GetMovieScene() const override
```

Returns the UMovieScene timeline asset inside this Level Sequence for querying frame rate, duration, or marked frames.

**Blueprint node:** C++ Timeline Inspection

**Gotcha:** Include "MovieScene.h" (module "MovieScene") when dereferencing the returned UMovieScene*.

```cpp
if (UMovieScene* MS = IntroSequence->GetMovieScene())
{
    const FFrameRate TickRes = MS->GetTickResolution();
    const double DurationSec = TickRes.AsSeconds(MS->GetPlaybackRange().Size<FFrameNumber>());
    UE_LOG(LogTemp, Log, TEXT("Cutscene length: %.2fs"), DurationSec);
}
```

### FindBindingByTag

```cpp
FMovieSceneObjectBindingID FindBindingByTag(FName InBindingName) const
```

Looks up the binding ID for a tagged Sequencer track (like "Hero" or "Boss") so you can override or inspect it.

- `InBindingName`: Tag name configured on the track binding inside Sequencer.

**Blueprint node:** Find Binding by Tag

**Gotcha:** For simple actor swapping, ALevelSequenceActor::SetBindingByTag() is even shorter and handles lookup internally.

```cpp
const FMovieSceneObjectBindingID HeroID = CutsceneAsset->FindBindingByTag(TEXT("Hero"));
const bool bHasHeroTrack = HeroID.IsValid();
```

### FindBindingsByTag

```cpp
const TArray<FMovieSceneObjectBindingID>& FindBindingsByTag(FName InBindingName) const
```

Returns all binding IDs sharing a given tag inside the sequence (useful when multiple tracks target a group of squadmates).

- `InBindingName`: Tag name to query.

**Blueprint node:** Find Bindings by Tag

**Gotcha:** Returns an empty array if no track carries that tag.

```cpp
const int32 SquadSlots = CutsceneAsset->FindBindingsByTag(TEXT("SquadMember")).Num();
```

### FindMetaDataByClass

```cpp
UObject* FindMetaDataByClass(TSubclassOf<UObject> InClass) const
```

Retrieves custom metadata objects attached to the Level Sequence asset (such as dialogue or localization metadata).

- `InClass`: Metadata UObject class to search for.

**Blueprint node:** Find Meta Data by Class

**Gotcha:** Returns nullptr if no metadata of that class is attached to the sequence.

```cpp
UPROPERTY(EditAnywhere, Category="Cinematics")
TSoftObjectPtr<ULevelSequence> IntroCutsceneAsset;
```
