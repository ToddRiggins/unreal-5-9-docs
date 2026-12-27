# ATriggerVolume — Unreal Engine 5.9 Class Reference

> Arbitrary-shape BSP brush trigger zone for irregular room boundaries, boss arenas, cutscene entrances, and checkpoint corridors.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/TriggerVolume.h"`
- **Category:** Match Flow, Volumes, Cameras & Platforms
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ATriggerVolume/

## Overview

While ATriggerBox is limited to a rectangular box, ATriggerVolume inherits from AVolume/ABrush so level designers can sculpt L-shaped rooms, polygonal boss arenas, or curved corridors using brush geometry. It exposes standard OnActorBeginOverlap and OnActorEndOverlap delegates with zero rendering cost.

**When to use:** Use ATriggerVolume whenever a trigger zone needs a custom non-box shape (polygonal arenas, curved hallways, irregular stealth zones) authored directly in the level viewport.

## Key Properties

- `BrushComponent` (`TObjectPtr<UBrushComponent>`): Convex/brush collision component defining the trigger's exact shape.

## Key Lifecycle Events

- `NotifyActorBeginOverlap(AActor* OtherActor)`: Fires when an overlapping actor enters the custom brush volume.
- `NotifyActorEndOverlap(AActor* OtherActor)`: Fires when an overlapping actor exits the brush volume.

## Core Functions

### NotifyActorBeginOverlap

```cpp
virtual void NotifyActorBeginOverlap(AActor* OtherActor) override
```

Called when an actor enters the trigger volume's custom brush shape.

- `OtherActor`: Actor that just overlapped the volume.

**Blueprint node:** Event ActorBeginOverlap

**Gotcha:** Filter OtherActor (e.g. Cast<AMyPlayerCharacter>(OtherActor)) so stray projectiles or physics debris do not accidentally trigger boss cutscenes.

```cpp
void ABossArenaTrigger::NotifyActorBeginOverlap(AActor* OtherActor)
{
    Super::NotifyActorBeginOverlap(OtherActor);
    if (HasAuthority() && !bTriggered && Cast<AMyHeroCharacter>(OtherActor))
    {
        bTriggered = true;
        OnPlayerEnteredArena.Broadcast(OtherActor);
    }
}
```

### EncompassesPoint

```cpp
bool EncompassesPoint(FVector Point, float SphereRadius = 0.0f, float* OutDistanceToPoint = nullptr) const
```

Checks whether an arbitrary world-space point (or sphere) lies inside the volume's brush geometry without requiring overlap events.

- `Point`: World-space coordinate to test.
- `SphereRadius`: Optional radius to expand the point test.
- `OutDistanceToPoint`: Optional output distance from the surface if outside.

**Blueprint node:** Encompasses Point

**Gotcha:** EncompassesPoint() works even for actors with GenerateOverlapEvents disabled—great for checking whether a spawn point or AI waypoint is inside a safe zone.

```cpp
if (SafeZoneVolume && SafeZoneVolume->EncompassesPoint(CandidateSpawnLoc))
{
    return false; // Do not spawn enemies inside the safe zone
}
```

### GetOverlappingActors

```cpp
void GetOverlappingActors(TArray<AActor*>& OverlappingActors, TSubclassOf<AActor> ClassFilter = nullptr) const
```

Returns all actors currently inside the trigger volume, optionally filtered by class.

- `OverlappingActors`: Output array populated with currently overlapping actors.
- `ClassFilter`: Optional actor subclass filter (e.g. ACharacter::StaticClass()).

**Blueprint node:** Get Overlapping Actors

**Gotcha:** Great for 'wait until all co-op players are inside the extraction zone' checks.

```cpp
TArray<AActor*> PlayersInZone;
ExtractionTrigger->GetOverlappingActors(PlayersInZone, AMyHeroCharacter::StaticClass());
const bool bAllPlayersReady = (PlayersInZone.Num() >= ExpectedPlayerCount);
```

### SetActorEnableCollision

```cpp
void SetActorEnableCollision(bool bNewActorEnableCollision)
```

Enables or disables the trigger volume at runtime (for example turning off a one-shot story trigger after it fires).

- `bNewActorEnableCollision`: True to enable overlaps, false to disable.

**Blueprint node:** Set Actor Enable Collision

**Gotcha:** Disabling collision on completed one-shot triggers prevents unnecessary overlap checks for the rest of the match.

```cpp
CheckpointTrigger->SetActorEnableCollision(false);
```
