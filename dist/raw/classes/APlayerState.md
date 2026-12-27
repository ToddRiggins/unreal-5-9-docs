# APlayerState — Unreal Engine 5.9 Class Reference

> Replicated per-player data (name, score, team, ping, GAS attributes) visible to everyone in the match.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/PlayerState.h"`
- **Category:** Framework & World
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APlayerState/

## Overview

Unreal creates one APlayerState per connected player and replicates it to every client. Unlike a Pawn (which can be destroyed on death) or APlayerController (which only replicates to its own owner), APlayerState survives respawns and is readable by every player's scoreboard and overhead nametag.

**When to use:** Store public per-player stats (kills, deaths, team ID, display name, loadout, or a multiplayer UAbilitySystemComponent) on APlayerState.

## Key Properties

- `Score` (`float`): Built-in replicated player score (read via GetScore()).
- `PlayerId` (`int32`): Unique session-scoped integer ID for this player.

## Core Functions

### GetPlayerName

```cpp
FString GetPlayerName() const
```

Returns the player's replicated display name for scoreboards, kill feeds, and nametags.

**Blueprint node:** Get Player Name

```cpp
if (const APlayerState* PS = Character->GetPlayerState())
{
    NameplateText->SetText(FText::FromString(PS->GetPlayerName()));
}
```

### GetScore / SetScore

```cpp
float GetScore() const
```

Reads or updates (on the server) the player's replicated score.

**Blueprint node:** Get Score

```cpp
if (HasAuthority())
{
    KillerPS->SetScore(KillerPS->GetScore() + 100.f);
}
```

### GetPingInMilliseconds

```cpp
float GetPingInMilliseconds() const
```

Returns the player's replicated round-trip latency in milliseconds (replaces the old compressed Ping byte).

**Blueprint node:** Get Ping in Milliseconds

```cpp
const int32 PingMs = FMath::RoundToInt(PS->GetPingInMilliseconds());
```

### GetPawn / GetPlayerController

```cpp
APawn* GetPawn() const
```

Gets the Pawn currently controlled by this player (or nullptr while dead/spectating).

**Blueprint node:** Get Pawn

```cpp
const bool bIsAlive = (PS->GetPawn() != nullptr);
```
