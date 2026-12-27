# UAISense_Hearing — Unreal Engine 5.9 Class Reference

> Event-driven AI hearing sense that alerts guards to footsteps, gunshots, thrown distractions, and opening doors via ReportNoiseEvent.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Perception/AISense_Hearing.h"`
- **Category:** Custom AI Tasks, Senses & Dynamic Nav
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISense_Hearing/

## Overview

UAISense_Hearing decouples gameplay sound alerts from audio playback: whenever a player sprints, fires a rifle, or throws a bottle, you call UAISense_Hearing::ReportNoiseEvent() with a loudness, max range, and optional FName tag. Any AI with UAISenseConfig_Hearing inside range receives an FAIStimulus with the exact noise location and tag.

**When to use:** Use UAISense_Hearing for stealth games, guard investigations, gunshot alerts, and thrown-object distractions.

## Key Properties

- `SpeedOfSoundSq` (`float`): Optional squared speed of sound for delayed hearing across large open worlds (0 = instant).

## Key Lifecycle Events

- `ReportNoiseEvent(...)`: Queues a noise event evaluated on the next perception update.

## Core Functions

### ReportNoiseEvent

```cpp
static void ReportNoiseEvent(UObject* WorldContextObject, FVector NoiseLocation, float Loudness = 1.0f, AActor* Instigator = nullptr, float MaxRange = 0.0f, FName Tag = NAME_None)
```

Broadcasts a gameplay noise event at NoiseLocation so nearby AI listeners with UAISenseConfig_Hearing react.

- `WorldContextObject`: Any UObject with access to the active UWorld (e.g. this).
- `NoiseLocation`: World position where the sound originated.
- `Loudness`: Multiplier scaling the listener's HearingRange (1.0 = normal).
- `Instigator`: Actor responsible for making the sound (used for affiliation checks).
- `MaxRange`: Hard radius cap in cm beyond which no AI hears the sound (0 = uncapped).
- `Tag`: Optional FName label such as 'Footstep', 'Gunshot', or 'GlassBreak'.

**Blueprint node:** Report Noise Event

**Gotcha:** Playing a USoundBase does NOT automatically alert AI—you must explicitly call ReportNoiseEvent() (or PawnNoiseEmitter) when you want guards to hear it.

```cpp
UAISense_Hearing::ReportNoiseEvent(
    GetWorld(),
    MuzzleLocation,
    1.5f,
    this,
    3500.0f,
    FName("Gunshot")
);
```

### RegisterNoiseEvent

```cpp
void RegisterNoiseEvent(const FAINoiseEvent& Event)
```

Instance method on the Hearing sense that queues a pre-built FAINoiseEvent struct directly.

- `Event`: FAINoiseEvent containing location, loudness, instigator, max range, and tag.

**Blueprint node:** Report Noise Event

**Gotcha:** Just like Sight, remember to set DetectionByAffiliation.bDetectNeutrals = true on UAISenseConfig_Hearing if you do not use Team IDs.

```cpp
UAISenseConfig_Hearing* HearingConfig = CreateDefaultSubobject<UAISenseConfig_Hearing>(TEXT("HearingConfig"));
HearingConfig->HearingRange = 1500.0f;
HearingConfig->DetectionByAffiliation.bDetectEnemies = true;
HearingConfig->DetectionByAffiliation.bDetectNeutrals = true;
PerceptionComp->ConfigureSense(*HearingConfig);
```

### StaticClass

```cpp
static UClass* StaticClass()
```

Returns the UAISense_Hearing UClass for filtering incoming FAIStimulus events by sense type.

**Blueprint node:** Get Sense Class for Stimulus

**Gotcha:** Inspect Stimulus.Tag inside OnTargetPerceptionUpdated to distinguish minor footsteps from high-priority gunshots.

```cpp
if (UAIPerceptionSystem::GetSenseClassForStimulus(this, Stimulus) == UAISense_Hearing::StaticClass())
{
    if (Stimulus.WasSuccessfullySensed())
    {
        Blackboard->SetValueAsVector(FName("InvestigateLocation"), Stimulus.StimulusLocation);
    }
}
```

### GetSenseID

```cpp
FAISenseID GetSenseID() const
```

Returns the unique FAISenseID for querying or forgetting hearing stimuli on UAIPerceptionComponent.

**Blueprint node:** N/A (C++ perception API)

**Gotcha:** Set HearingConfig->SetMaxAge(5.0f) so old noise stimuli expire cleanly instead of lingering forever.

```cpp
TArray<AActor*> HeardActors;
PerceptionComp->GetKnownPerceivedActors(UAISense_Hearing::StaticClass(), HeardActors);
```
