# UDialogueWave — Unreal Engine 5.9 Class Reference

> Dialogue asset that maps spoken text and subtitles to sound waves for speaker and listener contexts.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/DialogueWave.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDialogueWave/

## Overview

UDialogueWave stores a line of dialogue: the spoken text, subtitle override, and context mappings. Each mapping ties a speaker voice and target voices to a sound wave, so one line can have different recordings depending on who speaks and who is listening.

**When to use:** Use UDialogueWave for localized spoken lines with speaker context. Use USoundWave directly for non-dialogue sound effects.

## Key Properties

- `SpokenText` (`FString`): The text spoken by the dialogue line.
- `SubtitleOverride` (`FString`): Optional subtitle text used instead of the spoken text.
- `ContextMappings` (`TArray<FDialogueContextMapping>`): Mappings from dialogue context to sound waves.
- `VoiceActorDirection` (`FString`): Notes for the voice actor.

## Core Functions

### GetWaveFromContext

```cpp
USoundBase* GetWaveFromContext(const FDialogueContext& Context) const
```

Returns the sound mapped to a dialogue context.

- `Context (const FDialogueContext&)`: Speaker and target voices.

**Blueprint node:** C++ only

**Gotcha:** Returns nullptr if no mapping matches the context.

```cpp
#include "Sound/DialogueWave.h"

USoundBase* Line = DialogueWave->GetWaveFromContext(Context);
```

### GetLocalizedSubtitle

```cpp
FText GetLocalizedSubtitle(const FDialogueContext& Context) const
```

Returns the localized subtitle for a context.

- `Context (const FDialogueContext&)`: Speaker and target voices.

**Blueprint node:** C++ only

**Gotcha:** If a subtitle override is set, it is used instead of the spoken text.

```cpp
const FText Subtitle = DialogueWave->GetLocalizedSubtitle(Context);
```

### SupportsContext

```cpp
bool SupportsContext(const FDialogueContext& Context) const
```

Returns whether this dialogue wave has a mapping for the context.

- `Context (const FDialogueContext&)`: Context to test.

**Blueprint node:** C++ only

**Gotcha:** Check this before playing if some contexts are optional.

```cpp
if (DialogueWave->SupportsContext(Context))
{
    // A mapped wave exists for this context.
}
```
