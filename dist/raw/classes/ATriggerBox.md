# ATriggerBox — Unreal Engine 5.9 Class Reference

> Level-placeable box overlap volume that fires events when players, AI, or projectiles enter or exit a region.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/TriggerBox.h"`
- **Category:** Gameplay, Movement, Subsystems & World Actors
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ATriggerBox/

## Overview

ATriggerBox is an invisible UBoxComponent-backed actor placed directly in levels to detect spatial entry and exit—powering automatic doors, boss arena locks, tutorial prompts, checkpoints, ambush spawns, and cutscene triggers.

**When to use:** Use ATriggerBox (or subclass it) for rectangular level trigger zones; use ATriggerSphere or ATriggerCapsule for radial/cylindrical areas.

## Key Properties

- `CollisionComponent` (`TObjectPtr<UShapeComponent>`): Underlying UBoxComponent that generates overlap events.

## Key Lifecycle Events

- `NotifyActorBeginOverlap()`: Fires when another overlapping actor enters the box volume.
- `NotifyActorEndOverlap()`: Fires when an overlapping actor leaves the box volume.

## Core Functions

### GetCollisionComponent

```cpp
UShapeComponent* GetCollisionComponent() const
```

Returns the trigger's underlying UBoxComponent for resizing extents or binding component overlap delegates.

**Blueprint node:** Get Collision Component

**Gotcha:** Make sure the entering actor (e.g., player capsule) has bGenerateOverlapEvents = true and a compatible collision response to OverlapAllDynamic.

```cpp
void ABossArenaTrigger::BeginPlay()
{
    Super::BeginPlay();
    OnActorBeginOverlap.AddDynamic(this, &ABossArenaTrigger::HandleActorEntered);
}

void ABossArenaTrigger::HandleActorEntered(AActor* OverlappedActor, AActor* OtherActor)
{
    if (ACharacter* Player = Cast<ACharacter>(OtherActor); Player && Player->IsPlayerControlled())
    {
        StartBossEncounter();
        SetActorEnableCollision(false); // Fire once
    }
}
```

### GetOverlappingActors

```cpp
void GetOverlappingActors(TArray<AActor*>& OverlappingActors, TSubclassOf<AActor> ClassFilter = nullptr) const
```

Returns all actors currently inside the trigger box, optionally filtered to a specific base class.

- `OverlappingActors`: Output array populated with currently overlapping actors.
- `ClassFilter`: Optional AActor subclass filter (e.g., APawn::StaticClass()).

**Blueprint node:** Get Overlapping Actors

**Gotcha:** Essential for multiplayer extraction zones where ALL living players must stand inside the box simultaneously.

```cpp
TArray<AActor*> PlayersInside;
ExtractionBox->GetOverlappingActors(PlayersInside, AMyPlayerCharacter::StaticClass());
const bool bAllPlayersReady = (PlayersInside.Num() >= ActivePlayerCount);
```

### SetActorEnableCollision

```cpp
void SetActorEnableCollision(bool bNewActorEnableCollision)
```

Enables or disables overlap detection on the trigger box (e.g., disarming a one-shot checkpoint).

- `bNewActorEnableCollision`: False to disable future overlap events.

**Blueprint node:** Set Actor Enable Collision

**Gotcha:** Disabling collision after a one-shot cutscene trigger is cleaner and safer than destroying the actor if level scripts still reference it.

```cpp
TutorialTrigger->SetActorEnableCollision(false);
```

### IsOverlappingActor

```cpp
bool IsOverlappingActor(const AActor* Other) const
```

Fast check returning true if a specific actor is currently inside the trigger box.

- `Other`: Actor to test.

**Blueprint node:** Is Overlapping Actor

**Gotcha:** Useful when a lever is pulled and you need to verify whether the player or a crate is currently standing on a pressure plate.

```cpp
const bool bHidden = ShadowTrigger->IsOverlappingActor(PlayerCharacter);
```
