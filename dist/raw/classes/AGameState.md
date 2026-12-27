# AGameState — Unreal Engine 5.9 Class Reference

> Replicated counterpart to AGameMode that broadcasts MatchState transitions and ElapsedTime to every connected client.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/GameState.h"`
- **Category:** Match Flow, Volumes, Cameras & Platforms
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameState/

## Overview

AGameState extends AGameStateBase specifically to pair with AGameMode. Whenever the server changes MatchState (WaitingToStart -> InProgress -> WaitingPostMatch), AGameState replicates MatchState to every client and runs OnRep_MatchState() so HUDs, music systems, and announcers stay in perfect sync across the network.

**When to use:** Subclass AGameState whenever your GameMode inherits from AGameMode, and store replicated match-wide variables like team scores, round number, or match winner here.

## Key Properties

- `MatchState` (`FName`): Replicated current match phase matching AGameMode::MatchState.
- `PreviousMatchState` (`FName`): Previous match phase prior to the latest transition.
- `ElapsedTime` (`int32`): Replicated match elapsed seconds ticked once per second on the server.

## Key Lifecycle Events

- `OnRep_MatchState()`: Fires on every client when the match transitions phases (e.g. show 'FIGHT!' or Scoreboard).
- `DefaultTimer()`: Server-side 1-second timer incrementing ElapsedTime while the match is active.

## Core Functions

### GetMatchState

```cpp
FName GetMatchState() const
```

Returns the replicated MatchState FName (e.g. MatchState::InProgress or MatchState::WaitingPostMatch) on both server and clients.

**Blueprint node:** Get Match State

**Gotcha:** Remember to pair AGameMode with AGameState (not AGameStateBase), otherwise AGameMode logs a mismatch warning and MatchState will not replicate!

```cpp
void AMyGameState::OnRep_MatchState()
{
    Super::OnRep_MatchState();
    if (GetMatchState() == MatchState::InProgress)
    {
        OnMatchStartedDelegate.Broadcast();
    }
    else if (GetMatchState() == MatchState::WaitingPostMatch)
    {
        OnMatchEndedDelegate.Broadcast();
    }
}
```

### IsMatchInProgress

```cpp
virtual bool IsMatchInProgress() const
```

Client- and server-safe helper returning true while the match is actively in progress.

**Blueprint node:** Is Match in Progress

**Gotcha:** Prefer calling GameState->IsMatchInProgress() from UI widgets since clients do not have access to AGameMode.

```cpp
if (const AGameState* GS = GetWorld()->GetGameState<AGameState>())
{
    CombatHUD->SetVisibility(GS->IsMatchInProgress() ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);
}
```

### HasMatchEnded

```cpp
virtual bool HasMatchEnded() const
```

Returns true once the match has entered WaitingPostMatch, LeavingMap, or Aborted.

**Blueprint node:** Has Match Ended

**Gotcha:** Use HasMatchEnded() in client HUDs to show the post-game scoreboard even if the client joined late.

```cpp
if (GS && GS->HasMatchEnded())
{
    ShowScoreboardWidget();
}
```

### SetMatchState

```cpp
void SetMatchState(FName NewState)
```

Authoritative setter called by AGameMode to update MatchState and trigger replication to clients.

- `NewState`: New MatchState FName.

**Blueprint node:** N/A (Managed by AGameMode)

**Gotcha:** Do not call SetMatchState() directly from gameplay code; transition via AGameMode::StartMatch() / EndMatch() / SetMatchState().

```cpp
const int32 Mins = GameState->ElapsedTime / 60;
const int32 Secs = GameState->ElapsedTime % 60;
ClockText->SetText(FText::FromString(FString::Printf(TEXT("%02d:%02d"), Mins, Secs)));
```
