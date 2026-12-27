# AGameMode — Unreal Engine 5.9 Class Reference

> Full-featured multiplayer match state machine extending AGameModeBase with WaitingToStart, InProgress, WaitingPostMatch, and LeavingMap phases.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/GameMode.h"`
- **Category:** Match Flow, Volumes, Cameras & Platforms
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameMode/

## Overview

While AGameModeBase is a minimal spawn-and-play base class, AGameMode adds a complete match lifecycle (MatchState namespace), delayed start for lobby countdowns, ready-to-start/ready-to-end virtual hooks, inactive player tracking for reconnects, and server-authoritative RestartGame() / AbortMatch() controls.

**When to use:** Subclass AGameMode (paired with AGameState) for round-based, lobby-driven, or competitive multiplayer games that need explicit WaitingToStart -> InProgress -> WaitingPostMatch phases.

## Key Properties

- `MatchState` (`FName`): Current authoritative phase (EnteringMap, WaitingToStart, InProgress, WaitingPostMatch, LeavingMap).
- `bDelayedStart` (`uint32`): When true, players spawn as spectators in WaitingToStart until StartMatch() is called.
- `NumPlayers` (`int32`): Count of active connected players currently in the match.
- `NumSpectators` (`int32`): Count of connected spectators.

## Key Lifecycle Events

- `HandleMatchIsWaitingToStart()`: Called when the map loads and waits for players or countdown.
- `HandleMatchHasStarted()`: Called when transitioning to InProgress; spawns all waiting players.
- `HandleMatchHasEnded()`: Called when transitioning to WaitingPostMatch for scoreboards and MVP screens.

## Core Functions

### StartMatch

```cpp
virtual void StartMatch()
```

Transitions the match from WaitingToStart into InProgress, spawning pawns for all waiting players and notifying AGameState.

**Blueprint node:** Start Match

**Gotcha:** Set bDelayedStart = true in your constructor if you want to hold players in a pre-match countdown before calling StartMatch().

```cpp
bool AMyArenaGameMode::ReadyToStartMatch_Implementation()
{
    return GetNumPlayers() >= MinPlayersToStart;
}
```

### EndMatch

```cpp
virtual void EndMatch()
```

Transitions the match from InProgress to WaitingPostMatch so clients can show the Victory/Defeat scoreboard before traveling.

**Blueprint node:** End Match

**Gotcha:** Only call EndMatch() on the server while IsMatchInProgress() is true.

```cpp
void AMyArenaGameMode::CheckWinCondition(int32 WinningTeamScore)
{
    if (IsMatchInProgress() && WinningTeamScore >= ScoreLimit)
    {
        EndMatch();
    }
}
```

### RestartGame

```cpp
virtual void RestartGame()
```

Reloads the current level cleanly via seamless or hard travel to start a fresh match.

**Blueprint node:** Restart Game

**Gotcha:** Enable bUseSeamlessTravel = true on your GameMode so clients stay connected smoothly without dropping back to the main menu.

```cpp
void AMyArenaGameMode::HandleMatchHasEnded()
{
    Super::HandleMatchHasEnded();
    FTimerHandle TimerHandle;
    GetWorldTimerManager().SetTimer(TimerHandle, this, &AGameMode::RestartGame, 10.0f, false);
}
```

### IsMatchInProgress

```cpp
virtual bool IsMatchInProgress() const override
```

Returns true when MatchState == MatchState::InProgress (active gameplay).

**Blueprint node:** Is Match in Progress

**Gotcha:** Guard damage, scoring, and objective timers with IsMatchInProgress() so players cannot farm points during pre-match warmup or post-match screens.

```cpp
if (!IsMatchInProgress()) { return; }
```
