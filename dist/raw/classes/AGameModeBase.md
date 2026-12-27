# AGameModeBase — Unreal Engine 5.9 Class Reference

> Server-only referee defining the rules of the level: default Pawn/Controller classes, spawning, and win/loss conditions.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/GameModeBase.h"`
- **Category:** Framework & World
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameModeBase/

## Overview

AGameModeBase exists ONLY on the server (never on multiplayer clients). It tells Unreal which DefaultPawnClass, PlayerControllerClass, GameStateClass, and PlayerStateClass to use for the current map, chooses spawn points, and enforces match rules.

**When to use:** Put authoritative match rules, player spawning/respawning, and win/loss logic in AGameModeBase. Never store data clients need to read on their HUD here — put shared match data in AGameStateBase instead.

## Key Properties

- `DefaultPawnClass` (`TSubclassOf<APawn>`): The Pawn/Character class spawned automatically for each joining player.
- `PlayerControllerClass` (`TSubclassOf<APlayerController>`): The PlayerController class assigned to each human player.
- `GameStateClass` (`TSubclassOf<AGameStateBase>`): The replicated GameState class shared with all clients.
- `PlayerStateClass` (`TSubclassOf<APlayerState>`): The replicated PlayerState class created per player.

## Key Lifecycle Events

- `PostLogin(APlayerController* NewPlayer)`: Called on the server right after a new player connects and receives their PlayerController.
- `Logout(AController* Exiting)`: Called when a player disconnects.

## Core Functions

### RestartPlayer

```cpp
virtual void RestartPlayer(AController* NewPlayer)
```

Finds a PlayerStart, spawns the DefaultPawnClass, and possesses it with NewPlayer — ideal for respawning dead players.

- `NewPlayer`: The controller that needs a fresh Pawn.

**Blueprint node:** Restart Player

```cpp
void AMyGameMode::ScheduleRespawn(AController* DeadController)
{
    FTimerHandle Handle;
    GetWorldTimerManager().SetTimer(Handle, [this, DeadController]()
    {
        if (DeadController) RestartPlayer(DeadController);
    }, 3.0f, false);
}
```

### ChoosePlayerStart

```cpp
virtual AActor* ChoosePlayerStart_Implementation(AController* Player)
```

Override this to pick a custom spawn point (e.g. team-based spawns or farthest spawn from enemies).

- `Player`: The controller requesting a spawn location.

**Blueprint node:** Choose Player Start (Event)

```cpp
AActor* ATeamGameMode::ChoosePlayerStart_Implementation(AController* Player)
{
    return FindPlayerStart(Player, TEXT("BlueTeamSpawn"));
}
```

### GetNumPlayers

```cpp
virtual int32 GetNumPlayers()
```

Returns the number of currently connected human players on the server.

**Blueprint node:** Get Num Players

```cpp
void AMyGameMode::PostLogin(APlayerController* NewPlayer)
{
    Super::PostLogin(NewPlayer);
    if (GetNumPlayers() >= 2) StartMatchCountdown();
}
```

### GetGameState<T>

```cpp
template<class T> T* GetGameState() const
```

Convenience getter returning the active AGameStateBase cast to your custom subclass.

- `T`: Your custom AGameStateBase subclass.

**Blueprint node:** Get Game State

```cpp
if (AMyGameState* GS = GetGameState<AMyGameState>())
{
    GS->AddTeamScore(0, 1);
}
```
