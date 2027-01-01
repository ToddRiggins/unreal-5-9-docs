# UAISenseConfig_Hearing — Unreal Engine 5.9 Class Reference

> Settings that define how far an AI character hears reported noises and which teams' noises it notices.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Perception/AISenseConfig_Hearing.h"`
- **Category:** AI Controllers, Perception Setup & Behavior Tree Assets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISenseConfig_Hearing/

## Overview

UAISenseConfig_Hearing configures hearing for a UAIPerceptionComponent. Hearing responds to noise events that gameplay code reports, for example a footstep, a gunshot, or a thrown bottle. Gameplay reports those events with UAISense_Hearing::ReportNoiseEvent. When the AI hears one, the resulting stimulus tells it where the noise came from, so it can walk over and investigate.

**When to use:** Use hearing when enemies should react to sounds even when the source is behind them or out of sight. Combine it with UAISenseConfig_Sight for enemies that investigate noises and then chase what they see.

## Key Properties

- `Implementation` (`TSubclassOf<UAISense_Hearing>`): Hearing implementation to use.
- `HearingRange` (`float`): Distance in centimeters over which this listener can hear noises.
- `DetectionByAffiliation` (`FAISenseAffiliationFilter`): Selects the affiliations whose noises are detected: enemies, neutral actors, and friendly actors.
- `LoSHearingRange` (`float`): Deprecated. Use HearingRange instead.
- `bUseLoSHearing` (`uint32`): Deprecated toggle for the old separate line-of-sight hearing range.

## Core Functions

### GetSenseImplementation

```cpp
virtual TSubclassOf<UAISense> GetSenseImplementation() const override
```

Returns the hearing implementation selected in Implementation.

**Blueprint node:** C++ only

```cpp
#include "Perception/AISenseConfig_Hearing.h"

void LogHearingClass(const UAISenseConfig_Hearing* Hearing)
{
    if (Hearing && Hearing->GetSenseImplementation())
    {
        UE_LOG(LogTemp, Log, TEXT("Hearing: %s"), *Hearing->GetSenseImplementation()->GetName());
    }
}
```

### SetMaxAge

```cpp
void SetMaxAge(const float NewMaxAge)
```

Inherited from UAISenseConfig. Sets how long heard stimuli remain valid.

- `NewMaxAge`: Stimulus lifetime in seconds, or 0 for no expiry.

**Blueprint node:** C++ only

**Gotcha:** HearingRange is the current setting. LoSHearingRange and bUseLoSHearing are deprecated.

```cpp
#include "Perception/AIPerceptionComponent.h"
#include "Perception/AISenseConfig_Hearing.h"
#include "Perception/AISense_Hearing.h"

void ConfigureGuardHearing(UAIPerceptionComponent* Perception)
{
    if (!Perception) return;
    UAISenseConfig_Hearing* Hearing = NewObject<UAISenseConfig_Hearing>(Perception);
    Hearing->Implementation = UAISense_Hearing::StaticClass();
    Hearing->HearingRange = 1200.f;
    Hearing->DetectionByAffiliation = FAISenseAffiliationFilter(true, true, false);
    Hearing->SetMaxAge(4.f);
    Perception->ConfigureSense(*Hearing);
    Perception->RequestStimuliListenerUpdate();
}
```

### GetSenseID

```cpp
FAISenseID GetSenseID() const
```

Inherited from UAISenseConfig. Returns the identifier used to recognize hearing stimuli.

**Blueprint node:** C++ only

**Gotcha:** Playing an audio file does not itself call ReportNoiseEvent. Report a noise event from gameplay code when AI characters should react to that sound.

```cpp
#include "Perception/AISenseConfig_Hearing.h"
#include "Perception/AIPerceptionTypes.h"

bool IsGunshot(const UAISenseConfig_Hearing* Hearing, const FAIStimulus& Stimulus)
{
    return Hearing && Stimulus.Type == Hearing->GetSenseID()
        && Stimulus.Tag == FName(TEXT("Gunshot"));
}
```
