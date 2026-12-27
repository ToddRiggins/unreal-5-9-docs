# UAISense_Damage — Unreal Engine 5.9 Class Reference

> Combat-awareness AI sense that immediately notifies an AI agent when it takes damage—even from behind or outside sight range.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Perception/AISense_Damage.h"`
- **Category:** Custom AI Tasks, Senses & Dynamic Nav
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISense_Damage/

## Overview

UAISense_Damage solves the classic stealth/shooter problem where a player snipes an enemy from outside sight range and the enemy stands still. Calling UAISense_Damage::ReportDamageEvent() delivers both the hit location and the attacker's location directly into the enemy's UAIPerceptionComponent so it can spin around, take cover, or counter-attack.

**When to use:** Use UAISense_Damage alongside Sight and Hearing so AI enemies react immediately when damaged by bullets, melee hits, or GameplayEffects.

## Key Properties

- `RegisteredEvents` (`TArray<FAIDamageEvent>`): Pending damage events queued for delivery on the next perception tick.

## Key Lifecycle Events

- `ReportDamageEvent(...)`: Queues an FAIDamageEvent for the damaged AI actor's perception component.

## Core Functions

### ReportDamageEvent

```cpp
static void ReportDamageEvent(UObject* WorldContextObject, AActor* DamagedActor, AActor* Instigator, float DamageAmount, FVector EventLocation, FVector HitLocation, FName Tag = NAME_None)
```

Notifies DamagedActor's AI Perception system that it was hurt by Instigator, delivering both the attacker's position and impact point.

- `WorldContextObject`: Any UObject with access to the UWorld.
- `DamagedActor`: The AI pawn that took damage.
- `Instigator`: The attacker actor responsible for the damage.
- `DamageAmount`: Numeric damage dealt (stored in Stimulus.Strength).
- `EventLocation`: World location of the attacker (or damage source).
- `HitLocation`: Exact world location of the impact.

**Blueprint node:** Report Damage Event

**Gotcha:** If you apply damage through GAS GameplayEffects instead of AActor::TakeDamage, you must call ReportDamageEvent() manually in your AttributeSet or damage execution.

```cpp
UAISense_Damage::ReportDamageEvent(
    GetWorld(),
    HitEnemyPawn,
    AttackerPawn,
    DamageDealt,
    AttackerPawn->GetActorLocation(),
    HitResult.ImpactPoint
);
```

### RegisterEvent

```cpp
void RegisterEvent(const FAIDamageEvent& Event)
```

Queues a pre-constructed FAIDamageEvent directly on the UAISense_Damage instance.

- `Event`: Damage event struct describing damaged actor, instigator, amount, and locations.

**Blueprint node:** Report Damage Event

**Gotcha:** Add a UAISenseConfig_Damage to your AIController's UAIPerceptionComponent or ReportDamageEvent() will be ignored.

```cpp
UAISenseConfig_Damage* DamageConfig = CreateDefaultSubobject<UAISenseConfig_Damage>(TEXT("DamageConfig"));
DamageConfig->SetMaxAge(10.0f);
PerceptionComp->ConfigureSense(*DamageConfig);
```

### StaticClass

```cpp
static UClass* StaticClass()
```

Returns the UAISense_Damage class for identifying damage stimuli inside OnTargetPerceptionUpdated.

**Blueprint node:** Get Sense Class for Stimulus

**Gotcha:** Stimulus.Strength holds the DamageAmount passed to ReportDamageEvent, useful for threat-table weighting.

```cpp
if (UAIPerceptionSystem::GetSenseClassForStimulus(this, Stimulus) == UAISense_Damage::StaticClass())
{
    Blackboard->SetValueAsObject(FName("TargetActor"), Actor);
    Blackboard->SetValueAsVector(FName("LastKnownLocation"), Stimulus.StimulusLocation);
}
```

### GetSenseID

```cpp
FAISenseID GetSenseID() const
```

Returns the FAISenseID for querying damage-perceived actors.

**Blueprint node:** N/A (C++ perception API)

**Gotcha:** Use Stimulus.ReceiverLocation vs Stimulus.StimulusLocation to compute the incoming damage direction vector for directional hit-react animations.

```cpp
const FVector DirToAttacker = (Stimulus.StimulusLocation - Stimulus.ReceiverLocation).GetSafeNormal2D();
```
