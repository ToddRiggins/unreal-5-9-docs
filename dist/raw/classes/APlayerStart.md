# APlayerStart — Unreal Engine 5.9 Class Reference

> Level spawn marker defining where players appear on match start or respawn, tagged by PlayerStartTag for teams, checkpoints, and transitions.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/PlayerStart.h"`
- **Category:** Gameplay, Movement, Subsystems & World Actors
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APlayerStart/

## Overview

APlayerStart marks valid player spawn locations and facing rotations inside a level. AGameModeBase::ChoosePlayerStart() and FindPlayerStart() scan placed APlayerStart actors (matching PlayerStartTag when specified) and check their capsule clearance so players spawn cleanly without clipping into geometry or each other.

**When to use:** Place APlayerStart actors in every playable map and subclass or tag them with PlayerStartTag for team bases, coop slots, or doorway level transitions.

## Key Properties

- `PlayerStartTag` (`FName`): Identifier tag used by GameMode::FindPlayerStart() (e.g., 'TeamRed', 'BossCheckpoint', 'NorthGate').

## Core Functions

### FindPlayerStart

```cpp
virtual AActor* AGameModeBase::FindPlayerStart_Implementation(AController* Player, const FString& IncomingName = TEXT(""))
```

GameMode hook that selects a matching APlayerStart by PlayerStartTag (or falls back to ChoosePlayerStart).

- `Player`: Controller requesting a spawn point.
- `IncomingName`: Optional tag string matching APlayerStart::PlayerStartTag.

**Blueprint node:** Find Player Start (GameModeBase)

**Gotcha:** Make sure APlayerStart capsules float slightly above the floor (never intersecting the ground)—if the capsule shows 'BAD SIZE' in the viewport, ChoosePlayerStart will skip it!

```cpp
AActor* AMyTeamGameMode::ChoosePlayerStart_Implementation(AController* Player)
{
    const FName DesiredTag = GetTeamStartTag(Player); // e.g., "TeamBlue"
    for (TActorIterator<APlayerStart> It(GetWorld()); It; ++It)
    {
        if (It->PlayerStartTag == DesiredTag)
        {
            return *It;
        }
    }
    return Super::ChoosePlayerStart_Implementation(Player);
}
```

### GetActorTransform

```cpp
const FTransform& GetActorTransform() const
```

Returns the world location and facing rotation where the player pawn will spawn.

**Blueprint node:** Get Actor Transform

**Gotcha:** The blue arrow on APlayerStart indicates the player's initial forward facing direction (+X).

```cpp
PlayerPawn->TeleportTo(CheckpointStart->GetActorLocation(), CheckpointStart->GetActorRotation());
```

### GetCapsuleComponent

```cpp
UCapsuleComponent* GetCapsuleComponent() const
```

Returns the spawn clearance capsule used to verify that no blocking actor occupies the spawn point.

**Blueprint node:** Get Capsule Component

**Gotcha:** Check overlaps around GetCapsuleComponent() in multiplayer arenas to avoid spawning two players on top of each other.

```cpp
const float Radius = StartActor->GetCapsuleComponent()->GetScaledCapsuleRadius();
const bool bClear = !GetWorld()->OverlapAnyTestByChannel(
    StartActor->GetActorLocation(), FQuat::Identity, ECC_Pawn, FCollisionShape::MakeSphere(Radius * 1.5f));
```

### GetArrowComponent

```cpp
UArrowComponent* GetArrowComponent() const
```

Returns the editor-only directional arrow visualizing spawn facing (compiled out in Shipping builds via WITH_EDITORONLY_DATA).

**Blueprint node:** N/A (Editor visualization)

**Gotcha:** Wrap any direct GetArrowComponent() access in #if WITH_EDITORONLY_DATA so packaged Shipping builds compile cleanly!

```cpp
const FVector SpawnForward = StartActor->GetActorForwardVector();
```
