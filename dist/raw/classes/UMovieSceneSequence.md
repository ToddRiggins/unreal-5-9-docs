# UMovieSceneSequence — Unreal Engine 5.9 Class Reference

> Base class for anything Sequencer can play, such as ULevelSequence. It owns a UMovieScene and resolves bindings to objects.

- **Module:** `MovieScene` (`PublicDependencyModuleNames.Add("MovieScene");`)
- **Include:** `#include "MovieSceneSequence.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovieSceneSequence/

## Overview

UMovieSceneSequence is the asset-level base class for sequences. ULevelSequence, the asset you create in the editor for cutscenes, derives from it. The sequence owns the UMovieScene timeline and knows how to find the objects that its bindings refer to. Binding tags (set in Sequencer with Expose on a binding) let gameplay look up bindings by name.

**When to use:** Use UMovieSceneSequence when writing code that works with any sequence type, for example finding tagged bindings before playing a cutscene. Use ULevelSequence for level-specific features.

## Core Functions

### GetMovieScene

```cpp
virtual UMovieScene* GetMovieScene() const
```

Returns the UMovieScene that holds the timeline data.

**Blueprint node:** Get Movie Scene (Blueprint: via Level Sequence)

**Gotcha:** Can return nullptr for a sequence that has not been initialized.

```cpp
#include "MovieSceneSequence.h"

UMovieScene* Timeline = Sequence->GetMovieScene();
```

### FindBindingByTag

```cpp
FMovieSceneObjectBindingID FindBindingByTag(FName InBindingName) const
```

Returns the first binding that was tagged with the given name in Sequencer.

- `InBindingName (FName)`: Binding tag name.

**Blueprint node:** Find Binding by Tag

**Gotcha:** Returns an invalid ID if no binding has that tag. Check the result before using it.

```cpp
FMovieSceneObjectBindingID HeroBinding = Sequence->FindBindingByTag(TEXT("Hero"));
if (HeroBinding.IsValid())
{
    // Rebind or query the hero binding.
}
```

### FindBindingsByTag

```cpp
const TArray<FMovieSceneObjectBindingID>& FindBindingsByTag(FName InBindingName) const
```

Returns all bindings tagged with the given name.

- `InBindingName (FName)`: Binding tag name.

**Blueprint node:** Find Bindings by Tag

**Gotcha:** The returned reference points into the sequence's tag cache; copy it if you keep it.

```cpp
TArray<FMovieSceneObjectBindingID> Enemies = Sequence->FindBindingsByTag(TEXT("Enemy"));
UE_LOG(LogTemp, Log, TEXT("%d enemy bindings"), Enemies.Num());
```
