# ALevelScriptActor — Unreal Engine 5.9 Class Reference

> C++ base class behind every Level Blueprint, enabling strongly typed C++ hooks and events for level-specific scripting.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/LevelScriptActor.h"`
- **Category:** Replays, Game Features & Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ALevelScriptActor/

## Overview

Every Unreal level has a single Level Blueprint whose parent class defaults to ALevelScriptActor. By creating a custom C++ subclass of ALevelScriptActor and reparenting a map's Level Blueprint to it, you can expose C++ properties, helper functions, and BlueprintImplementableEvents cleanly to level designers.

**When to use:** Use ALevelScriptActor when a level needs custom C++ boss-arena triggers, scripted cinematic hooks, or designer-facing level events without relying on slow console RemoteEvent strings.

## Key Lifecycle Events

- `BeginPlay()`: Runs when the owning level begins play or finishes streaming in.
- `WorldOriginLocationChanged(FIntVector, FIntVector)`: Notifies the level script when world origin rebasing shifts coordinates.

## Core Functions

### RemoteEvent

```cpp
virtual bool RemoteEvent(FName EventName)
```

Invokes a named Custom Event defined inside the Level Blueprint from C++ or console commands.

- `EventName`: Exact FName of the Custom Event node in the Level Blueprint.

**Blueprint node:** Remote Event

**Gotcha:** RemoteEvent uses reflection lookup by name; for frequent gameplay calls, prefer a strongly typed C++ ALevelScriptActor subclass with a BlueprintImplementableEvent.

```cpp
if (ALevelScriptActor* LevelScript = GetWorld()->GetLevelScriptActor())
{
    LevelScript->RemoteEvent(FName(TEXT("OnPowerRestored")));
}
```

### SetCinematicMode

```cpp
virtual void SetCinematicMode(bool bCinematicMode, bool bHidePlayer = true, bool bAffectsHUD = true, bool bAffectsMovement = false, bool bAffectsTurning = false)
```

Toggles cinematic mode for all local player controllers in the level.

- `bCinematicMode`: True to enter cinematic mode, false to restore normal gameplay.
- `bHidePlayer`: When true, hides the player pawn mesh during the cutscene.
- `bAffectsHUD`: When true, hides the standard HUD while in cinematic mode.
- `bAffectsMovement`: When true, locks player movement input.
- `bAffectsTurning`: When true, locks player camera look input.

**Blueprint node:** Set Cinematic Mode

**Gotcha:** Always restore SetCinematicMode(false) if a cutscene is skipped early, or the player will remain locked out of movement.

```cpp
if (ALevelScriptActor* LevelScript = GetWorld()->GetLevelScriptActor())
{
    LevelScript->SetCinematicMode(true, false, true, true, true);
}
```

### LevelReset

```cpp
void LevelReset()
```

BlueprintImplementableEvent called when the level resets (for example, between arcade rounds without reloading the map).

**Blueprint node:** Event Level Reset

**Gotcha:** LevelReset is only called when your GameMode explicitly invokes AGameModeBase::ResetLevel().

```cpp
if (AGameModeBase* GM = GetWorld()->GetAuthGameMode())
{
    GM->ResetLevel();
}
```

### GetLevelScriptActor (via UWorld)

```cpp
ALevelScriptActor* UWorld::GetLevelScriptActor(ULevel* OwnerLevel = nullptr) const
```

Retrieves the persistent level's (or a specific sublevel's) ALevelScriptActor so C++ can cast to a custom level script subclass.

- `OwnerLevel`: Optional streaming ULevel; nullptr returns the persistent level script.

**Blueprint node:** C++ only

**Gotcha:** Cast to your custom AMyLevelScriptActor subclass and null-check it, because maps using the default Level Blueprint will return the base class.

```cpp
if (AMyArenaLevelScript* ArenaScript = Cast<AMyArenaLevelScript>(GetWorld()->GetLevelScriptActor()))
{
    ArenaScript->OnBossPhaseStarted(2);
}
```
