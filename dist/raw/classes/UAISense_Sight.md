# UAISense_Sight — Unreal Engine 5.9 Class Reference

> Vision sense for UAIPerceptionComponent that performs budgeted async visibility traces within configurable sight radius, lose-sight radius, and peripheral FOV.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Perception/AISense_Sight.h"`
- **Category:** Custom AI Tasks, Senses & Dynamic Nav
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISense_Sight/

## Overview

UAISense_Sight manages all line-of-sight checks across the entire world inside UAIPerceptionSystem, time-slicing traces per frame so dozens of guards do not tank performance. Actors become visible by registering as sight stimuli (auto-registered for Pawns by default, or explicitly via UAIPerceptionStimuliSourceComponent).

**When to use:** Configure UAISenseConfig_Sight on an AIController's UAIPerceptionComponent for stealth guards, turret targeting, and enemy aggro detection.

## Key Properties

- `MaxTracesPerTick` (`int32`): Budget cap on line-of-sight traces performed per frame across all listeners.
- `MinQueriesPerTimeSliceCheck` (`int32`): Number of queries evaluated before checking the per-frame time slice budget.
- `MaxTimeSlicePerTick` (`double`): Maximum CPU seconds spent on sight checks in a single tick.

## Key Lifecycle Events

- `Update()`: Time-sliced visibility query pass that updates listeners and fires OnTargetPerceptionUpdated.

## Core Functions

### RegisterSource

```cpp
void RegisterSource(AActor& SourceActor)
```

Registers an actor as a detectable visual stimulus so AI listeners with UAISenseConfig_Sight can spot it.

- `SourceActor`: Actor (such as a player pawn or decoy) to make visible to AI sight.

**Blueprint node:** Register For Sense (UAIPerceptionStimuliSourceComponent)

**Gotcha:** Non-pawn actors (like explosive barrels or dropped decoys) are invisible to AI sight unless registered via RegisterSource or UAIPerceptionStimuliSourceComponent.

```cpp
UAISenseConfig_Sight* SightConfig = CreateDefaultSubobject<UAISenseConfig_Sight>(TEXT("SightConfig"));
SightConfig->SightRadius = 2000.0f;
SightConfig->LoseSightRadius = 2400.0f;
SightConfig->PeripheralVisionAngleDegrees = 65.0f;
SightConfig->DetectionByAffiliation.bDetectEnemies = true;
SightConfig->DetectionByAffiliation.bDetectNeutrals = true;
PerceptionComp->ConfigureSense(*SightConfig);
PerceptionComp->SetDominantSense(SightConfig->GetSenseImplementation());
```

### StaticClass

```cpp
static UClass* StaticClass()
```

Returns the UAISense_Sight class used to identify sight stimuli in OnTargetPerceptionUpdated callbacks.

**Blueprint node:** Get Sense Class for Stimulus

**Gotcha:** Always compare UAIPerceptionSystem::GetSenseClassForStimulus(this, Stimulus) == UAISense_Sight::StaticClass() when handling multiple senses.

```cpp
void AMyAIController::OnTargetPerceived(AActor* Actor, FAIStimulus Stimulus)
{
    if (UAIPerceptionSystem::GetSenseClassForStimulus(this, Stimulus) == UAISense_Sight::StaticClass())
    {
        bCanSeeTarget = Stimulus.WasSuccessfullySensed();
        LastKnownLocation = Stimulus.StimulusLocation;
    }
}
```

### RegisterTarget

```cpp
bool RegisterTarget(AActor& TargetActor, const TFunction<void(FAISightQuery&)>& OnAddedFunc = nullptr)
```

Explicitly registers a target actor with the sight sense system, optionally customizing initial sight query state.

- `TargetActor`: Actor to add to the sight target registry.
- `OnAddedFunc`: Optional callback invoked for each created sight query.

**Blueprint node:** Register Perception Stimuli Source

**Gotcha:** For custom visibility points (like checking shoulders/chest instead of just actor origin), implement IAISightTargetInterface on your character.

```cpp
UAIPerceptionSystem::RegisterPerceptionStimuliSource(GetWorld(), UAISense_Sight::StaticClass(), DecoyActor);
```

### GetSenseID

```cpp
FAISenseID GetSenseID() const
```

Returns the compact numeric ID identifying Sight inside UAIPerceptionSystem.

**Blueprint node:** N/A (C++ perception API)

**Gotcha:** By default, DetectionByAffiliation only detects Enemies; if you have not implemented IGenericTeamAgentInterface, enable bDetectNeutrals = true or AI will see nobody!

```cpp
TArray<AActor*> SeenActors;
PerceptionComp->GetCurrentlyPerceivedActors(UAISense_Sight::StaticClass(), SeenActors);
```
