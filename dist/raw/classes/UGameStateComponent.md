# UGameStateComponent — Unreal Engine 5.9 Class Reference

> Modular component base class attached to AGameStateBase for replicated match-wide systems like wave spawners, scoring rules, capture points, and extraction timers.

- **Module:** `ModularGameplay` (`PublicDependencyModuleNames.Add("ModularGameplay");`)
- **Include:** `#include "Components/GameStateComponent.h"`
- **Category:** Modular Gameplay & Movement Bases
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameStateComponent/

## Overview

Instead of creating dozens of incompatible AGameMode/AGameState inheritance chains for every game mode variant, UGameStateComponent lets you compose match rules—such as a WaveDirectorComponent, TeamScoreComponent, or StormCircleComponent—directly onto AGameState and even inject them per-map via Game Feature Plugins.

**When to use:** Subclass UGameStateComponent for replicated, match-wide gameplay managers (wave spawners, objective trackers, team scoreboards, countdown timers) that every client needs to observe.

## Key Lifecycle Events

- `OnRegister()`: Validates that the owning actor is an AGameStateBase.
- `GetLifetimeReplicatedProps(...)`: Enable SetIsReplicatedByDefault(true) to replicate match state to all clients.

## Core Functions

### GetGameState

```cpp
template <class T> T* GetGameState() const
```

Returns the owning AGameStateBase cast to your project's GameState class T.

**Blueprint node:** Get Game State

**Gotcha:** Call SetIsReplicatedByDefault(true) in your UGameStateComponent constructor if it holds replicated UPROPERTY variables like CurrentWave or RemainingSeconds.

```cpp
UWaveManagerComponent::UWaveManagerComponent(const FObjectInitializer& ObjectInitializer)
    : Super(ObjectInitializer)
{
    SetIsReplicatedByDefault(true);
}
```

### GetGameMode

```cpp
template <class T> T* GetGameMode() const
```

Returns the active AGameModeBase cast to T (valid on the server only; returns nullptr on network clients).

**Blueprint node:** Get Game Mode (Server Only)

**Gotcha:** Always check GetGameMode<T>() for nullptr because AGameMode does not exist on multiplayer clients.

```cpp
if (AMyCoopGameMode* GM = GetGameMode<AMyCoopGameMode>())
{
    GM->EndMatchWithVictory();
}
```

### GetServerWorldTimeSeconds

```cpp
double GetServerWorldTimeSeconds() const
```

Returns the synchronized server world timestamp from AGameStateBase so every client's countdown timers stay aligned.

**Blueprint node:** Get Server World Time Seconds

**Gotcha:** Replicate a TargetEndTime timestamp (double) rather than replicating a ticking RemainingSeconds float every frame—each client computes TargetEndTime - GetServerWorldTimeSeconds() locally for zero bandwidth!

```cpp
const double Remaining = FMath::Max(0.0, MatchEndServerTime - GetServerWorldTimeSeconds());
```

### HasAuthority

```cpp
bool HasAuthority() const
```

Returns true when executing on the server or standalone instance.

**Blueprint node:** Switch Has Authority

**Gotcha:** Run enemy wave spawning and score increments exclusively inside if (HasAuthority()).

```cpp
if (HasAuthority())
{
    CurrentWave++;
    SpawnEnemiesForWave(CurrentWave);
}
```
