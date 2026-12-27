# AGameStateBase — Unreal Engine 5.9 Class Reference

> Replicated scoreboard & match state visible to the server AND every connected client.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/GameStateBase.h"`
- **Category:** Framework & World
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameStateBase/

## Overview

While AGameModeBase stays private on the server, AGameStateBase is replicated to every client in the session. It holds match-wide public state: remaining round time, team scores, current wave number, active objectives, and the PlayerArray of every connected player's APlayerState.

**When to use:** Use AGameStateBase for match-wide state that client HUDs need to display (timers, team scores, wave count, objective progress). Put per-player stats (kills, ping, player name) in APlayerState instead.

## Key Properties

- `PlayerArray` (`TArray<TObjectPtr<APlayerState>>`): Replicated list of every player currently in the match.
- `AuthorityGameMode` (`TObjectPtr<AGameModeBase>`): Pointer to the GameMode (valid ONLY on the server; nullptr on clients).

## Core Functions

### GetServerWorldTimeSeconds

```cpp
virtual double GetServerWorldTimeSeconds() const
```

Returns the synchronized server world clock on both server and clients — essential for accurate countdown timers and cooldown sync.

**Blueprint node:** Get Server World Time Seconds

```cpp
const double Remaining = FMath::Max(0.0, MatchEndServerTime - GetServerWorldTimeSeconds());
```

### HasBegunPlay

```cpp
virtual bool HasBegunPlay() const
```

Returns true once the match has started BeginPlay across the world.

**Blueprint node:** Has Match Started

```cpp
if (AGameStateBase* GS = GetWorld()->GetGameState(); GS && GS->HasBegunPlay())
{
    UpdateObjectiveProgress(DeltaSeconds);
}
```

### PlayerArray iteration

```cpp
TArray<TObjectPtr<APlayerState>> PlayerArray
```

Iterate over all connected players on any client to render a live scoreboard.

**Blueprint node:** Get Game State → Player Array

```cpp
for (APlayerState* PS : GetWorld()->GetGameState()->PlayerArray)
{
    if (PS)
    {
        AddScoreboardRow(PS->GetPlayerName(), PS->GetScore());
    }
}
```

### GetDefaultPawnClassForController

```cpp
virtual TSubclassOf<APawn> GetDefaultPawnClassForController(AController* InController)
```

Returns the Pawn class that should be spawned for a given controller.

- `InController`: Controller being spawned.

**Blueprint node:** Get Default Pawn Class

```cpp
TSubclassOf<APawn> PawnClass = GetWorld()->GetGameState()->GetDefaultPawnClassForController(PC);
```
