# FAIStimulus — Unreal Engine 5.9 Class Reference

> One piece of information perceived by an AI character, such as a player coming into view or a noise at a location.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Perception/AIPerceptionTypes.h"`
- **Category:** AI Controllers, Perception Setup & Behavior Tree Assets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAIStimulus/

## Overview

When UAIPerceptionComponent broadcasts OnTargetPerceptionUpdated, it sends the actor involved and an FAIStimulus. The stimulus records where the event happened, where the listener was, how strong it was, which sense detected it, and an optional tag. A guard can treat a successful sight stimulus as a reason to chase and a hearing stimulus as a reason to investigate the sound's location.

**When to use:** Read FAIStimulus inside perception callbacks to decide how the AI should respond to a specific event. Query UAIPerceptionComponent when you need a list of all currently perceived actors.

## Key Properties

- `Strength` (`float`): Strength of the perceived stimulus.
- `StimulusLocation` (`FVector`): World location where the stimulus occurred.
- `ReceiverLocation` (`FVector`): World location of the AI listener that received the stimulus.
- `Tag` (`FName`): Optional label that distinguishes events, such as Footstep or Gunshot.
- `Type` (`FAISenseID`): Identifier of the sense that produced the stimulus.
- `Age` (`float`): Protected time that has passed since the stimulus. Read it with GetAge().
- `ExpirationAge` (`float`): Protected age at which the stimulus expires.
- `bSuccessfullySensed` (`uint32`): Protected flag indicating whether sensing succeeded. A sight stimulus can report failure when the target is no longer seen.

## Core Functions

### WasSuccessfullySensed

```cpp
inline bool WasSuccessfullySensed() const
```

Returns true if the stimulus was successfully sensed, and false for events such as losing sight of a target.

**Blueprint node:** C++ only

**Gotcha:** Do not treat every perception callback as a newly detected target. Check WasSuccessfullySensed() first.

```cpp
#include "Perception/AIPerceptionTypes.h"
#include "Perception/AISense_Sight.h"
#include "BehaviorTree/BlackboardComponent.h"

void StoreSighting(UBlackboardComponent* Blackboard, AActor* Actor, const FAIStimulus& Stimulus)
{
    if (!Blackboard || Stimulus.Type != UAISense::GetSenseID<UAISense_Sight>()) return;
    if (Stimulus.WasSuccessfullySensed())
    {
        Blackboard->SetValueAsObject(TEXT("TargetActor"), Actor);
        Blackboard->SetValueAsVector(TEXT("LastKnownLocation"), Stimulus.StimulusLocation);
    }
    else
    {
        Blackboard->SetValueAsObject(TEXT("TargetActor"), nullptr);
    }
}
```

### GetAge

```cpp
inline float GetAge() const
```

Returns the stimulus age when Strength is greater than 0; otherwise returns NeverHappenedAge.

**Blueprint node:** C++ only

```cpp
#include "Perception/AIPerceptionTypes.h"

bool IsRecentNoise(const FAIStimulus& Stimulus)
{
    return Stimulus.IsValid() && Stimulus.GetAge() < 3.f;
}
```

### IsValid

```cpp
inline bool IsValid() const
```

Returns true if the stimulus belongs to a valid sense and its age indicates that the event happened.

**Blueprint node:** C++ only

```cpp
#include "Perception/AIPerceptionTypes.h"

bool TryGetInvestigationPoint(const FAIStimulus& Stimulus, FVector& OutLocation)
{
    if (!Stimulus.IsValid()) return false;
    OutLocation = Stimulus.StimulusLocation;
    return true;
}
```

### IsActive

```cpp
inline bool IsActive() const
```

Returns true when the stimulus was successfully sensed and is still valid.

**Blueprint node:** C++ only

```cpp
#include "Perception/AIPerceptionTypes.h"

bool ShouldChase(const FAIStimulus& Stimulus)
{
    return Stimulus.IsActive() && !Stimulus.IsExpired();
}
```

### IsExpired

```cpp
inline bool IsExpired() const
```

Returns true after the stimulus lifetime has ended. MarkExpired marks a stimulus expired and no longer sensed.

**Blueprint node:** C++ only

**Gotcha:** The lifetime comes from the sense configuration. Use UAISenseConfig::SetMaxAge to change it.

```cpp
#include "Perception/AIPerceptionTypes.h"

void LogStimulus(const FAIStimulus& Stimulus)
{
    UE_LOG(LogTemp, Log, TEXT("%s: expired=%d age=%.2f"),
        *Stimulus.Tag.ToString(), Stimulus.IsExpired(), Stimulus.GetAge());
}
```

### SetExpirationAge

```cpp
FAIStimulus& SetExpirationAge(float InExpirationAge)
```

Sets the age at which this stimulus expires and returns the stimulus for chaining. This is mainly useful when writing a custom sense.

**Blueprint node:** C++ only

```cpp
#include "Perception/AIPerceptionTypes.h"

FAIStimulus MakeShortLived(FAIStimulus Stimulus)
{
    return Stimulus.SetExpirationAge(2.f);
}
```
