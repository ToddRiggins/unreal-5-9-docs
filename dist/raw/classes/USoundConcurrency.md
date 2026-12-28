# USoundConcurrency — Unreal Engine 5.9 Class Reference

> Settings asset that limits how many instances of a sound can play at once and what happens when the limit is reached.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundConcurrency.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundConcurrency/

## Overview

USoundConcurrency defines a concurrency group. Sounds can reference it so repeated effects, such as footsteps or gunshots, do not pile up without limit. The rules live in the Concurrency struct, including the maximum count and the resolution rule used when the limit is exceeded.

**When to use:** Assign a concurrency asset when many copies of the same sound can start together. It does not change volume mixing; that is USoundClass and USoundMix.

## Key Properties

- `Concurrency` (`FSoundConcurrencySettings`): Concurrency rules, including the maximum number of voices and the stop policy.

## Core Functions

### SetMaxCount

```cpp
bool SetMaxCount(int32 InMaxCount)
```

Sets the group's MaxCount when the value is greater than 0 and MaxCount platform scaling is enabled.

- `InMaxCount (int32)`: New maximum voice count.

**Blueprint node:** BlueprintCallable

**Gotcha:** Returns false if the value is invalid or platform scaling is not enabled.

```cpp
#include "Sound/SoundConcurrency.h"

if (!Concurrency->SetMaxCount(4))
{
    UE_LOG(LogAudio, Warning, TEXT("Could not change concurrency MaxCount."));
}
```
