# UMovieSceneBindingOverrides — Unreal Engine 5.9 Class Reference

> Maps sequence binding IDs to different objects, so one cutscene can drive different actors at runtime.

- **Module:** `MovieScene` (`PublicDependencyModuleNames.Add("MovieScene");`)
- **Include:** `#include "MovieSceneBindingOverrides.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovieSceneBindingOverrides/

## Overview

UMovieSceneBindingOverrides lets a sequence player replace the objects a sequence was authored with. For example, a cutscene authored with a placeholder hero can be rebound to the player's actual character. It is similar to PlayableDirector.SetGenericBinding in Unity Timeline.

**When to use:** Use binding overrides on ALevelSequenceActor when a cutscene must target actors chosen at runtime, such as the current player pawn or a spawned boss.

## Key Properties

- `BindingData` (`TArray<FMovieSceneBindingOverrideData>`): The override entries: binding, object, and whether the original binding is still allowed.

## Core Functions

### SetBinding

```cpp
void SetBinding(FMovieSceneObjectBindingID Binding, const TArray<UObject*>& Objects, bool bAllowBindingsFromAsset = false)
```

Overrides a binding with the given objects.

- `Binding (FMovieSceneObjectBindingID)`: Binding to override.
- `Objects (const TArray<UObject*>&)`: Objects to bind instead.
- `bAllowBindingsFromAsset (bool)`: Also keep the objects bound in the sequence asset.

**Blueprint node:** C++ only (Blueprint: Set Binding by Tag on the Level Sequence actor)

**Gotcha:** In Blueprint, ALevelSequenceActor::SetBindingByTag is usually easier than working with this object directly.

```cpp
#include "MovieSceneBindingOverrides.h"
#include "LevelSequenceActor.h"

void RebindHero(ALevelSequenceActor* SequenceActor, UMovieSceneSequence* Sequence, APawn* PlayerPawn)
{
    const FMovieSceneObjectBindingID Hero = Sequence->FindBindingByTag(TEXT("Hero"));
    SequenceActor->BindingOverrides->SetBinding(Hero, { PlayerPawn });
}
```

### AddBinding

```cpp
void AddBinding(FMovieSceneObjectBindingID Binding, UObject* Object, bool bAllowBindingsFromAsset = false)
```

Adds one object to a binding's overrides.

- `Binding (FMovieSceneObjectBindingID)`: Binding to change.
- `Object (UObject*)`: Object to add.

**Blueprint node:** C++ only

**Gotcha:** Use SetBinding to replace all overrides at once.

```cpp
SequenceActor->BindingOverrides->AddBinding(Hero, OtherActor);
```

### ResetBindings

```cpp
void ResetBindings()
```

Clears all overrides and restores the bindings defined in the sequence.

**Blueprint node:** C++ only (Blueprint: Reset Bindings)

**Gotcha:** Call before replaying a cutscene with different actors if you want a clean slate.

```cpp
SequenceActor->BindingOverrides->ResetBindings();
```
