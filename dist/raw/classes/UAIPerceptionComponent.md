# UAIPerceptionComponent — Unreal Engine 5.9 Class Reference

> Event-driven AI sensory component for Sight, Hearing, Damage, and Touch stimuli with automatic memory aging.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Perception/AIPerceptionComponent.h"`
- **Category:** AI & Navigation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAIPerceptionComponent/

## Overview

UAIPerceptionComponent gives an AAIController realistic senses without expensive manual sphere overlaps every frame. You configure sense configs (UAISenseConfig_Sight, UAISenseConfig_Hearing, UAISenseConfig_Damage) and bind OnTargetPerceptionUpdated to react the moment an actor is seen, heard, damaged, or forgotten.

**When to use:** Use UAIPerceptionComponent on your AAIController for stealth games, shooters, and RPG enemies that react to sight cones, footsteps/gunshots (UAISense_Hearing::ReportNoiseEvent), and incoming damage.

## Key Properties

- `OnTargetPerceptionUpdated` (`FActorPerceptionUpdatedDelegate`): Fires with (AActor* Actor, FAIStimulus Stimulus) whenever a stimulus is sensed or lost.
- `SensesConfig` (`TArray<TObjectPtr<UAISenseConfig>>`): Configured sense profiles (Sight radius, vision angle, hearing range, max age).
- `DominantSense` (`TSubclassOf<UAISense>`): Sense whose location wins when multiple senses detect the same actor simultaneously.

## Key Lifecycle Events

- `OnTargetPerceptionUpdated(AActor* Actor, FAIStimulus Stimulus)`: Bind in constructor or BeginPlay; check Stimulus.WasSuccessfullySensed() to distinguish spotting vs. losing sight.

## Core Functions

### ConfigureSense

```cpp
void ConfigureSense(UAISenseConfig& SenseConfig)
```

Registers a sight, hearing, or damage sense config on the perception component (typically inside your AAIController constructor).

- `SenseConfig`: Reference to a created UAISenseConfig subclass (e.g. UAISenseConfig_Sight).

**Blueprint node:** AI Perception Senses Config (Details Panel)

**Gotcha:** By default, UAISenseConfig_Sight only detects Enemies — set DetectionByAffiliation.bDetectNeutrals = true (and bDetectFriendlies if needed) unless you implement IGenericTeamAgentInterface.

```cpp
PerceptionComp = CreateDefaultSubobject<UAIPerceptionComponent>(TEXT("AIPerception"));
SightConfig = CreateDefaultSubobject<UAISenseConfig_Sight>(TEXT("SightConfig"));
SightConfig->SightRadius = 1800.f;
SightConfig->LoseSightRadius = 2200.f;
SightConfig->PeripheralVisionAngleDegrees = 65.f;
SightConfig->DetectionByAffiliation.bDetectEnemies = true;
SightConfig->DetectionByAffiliation.bDetectNeutrals = true;
PerceptionComp->ConfigureSense(*SightConfig);
PerceptionComp->SetDominantSense(SightConfig->GetSenseImplementation());
```

### GetCurrentlyPerceivedActors

```cpp
void GetCurrentlyPerceivedActors(TSubclassOf<UAISense> SenseToUse, TArray<AActor*>& OutActors) const
```

Fills OutActors with every actor currently being actively sensed by SenseToUse (or any sense if nullptr).

- `SenseToUse`: Specific sense class (e.g. UAISense_Sight::StaticClass()) or nullptr for all senses.
- `OutActors`: Output array of actively perceived actors.

**Blueprint node:** Get Currently Perceived Actors

**Gotcha:** For actors that were recently seen but stepped behind cover and have not yet expired, use GetKnownPerceivedActors() instead.

```cpp
TArray<AActor*> VisibleActors;
PerceptionComp->GetCurrentlyPerceivedActors(UAISense_Sight::StaticClass(), VisibleActors);
AActor* Closest = nullptr;
float BestDistSq = TNumericLimits<float>::Max();
for (AActor* Candidate : VisibleActors)
{
    const float DistSq = FVector::DistSquared(GetPawn()->GetActorLocation(), Candidate->GetActorLocation());
    if (DistSq < BestDistSq) { BestDistSq = DistSq; Closest = Candidate; }
}
```

### GetActorsPerception

```cpp
bool GetActorsPerception(AActor* Actor, FActorPerceptionBlueprintInfo& Info)
```

Retrieves the full stimulus history (last sensed location, age, sense type) for a specific Actor.

- `Actor`: Target actor to inspect.
- `Info`: Filled with LastSensedStimuli array and bIsHostile flag.

**Blueprint node:** Get Actors Perception

**Gotcha:** Returns false if the AI has never perceived or has already forgotten that Actor.

```cpp
FActorPerceptionBlueprintInfo Info;
if (PerceptionComp->GetActorsPerception(TargetActor, Info))
{
    for (const FAIStimulus& Stim : Info.LastSensedStimuli)
    {
        if (Stim.WasSuccessfullySensed())
        {
            LastKnownPos = Stim.StimulusLocation;
        }
    }
}
```

### ForgetAll

```cpp
void ForgetAll()
```

Clears all remembered stimuli and perceived actors immediately (useful when resetting an encounter or respawning an AI).

**Blueprint node:** Forget All

**Gotcha:** Does not automatically clear your Blackboard keys — clear TargetActor in the Blackboard too.

```cpp
PerceptionComp->ForgetAll();
if (UBlackboardComponent* BB = GetBlackboardComponent())
{
    BB->ClearValue(FName("TargetActor"));
}
```
