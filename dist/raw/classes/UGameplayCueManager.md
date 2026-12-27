# UGameplayCueManager — Unreal Engine 5.9 Class Reference

> Global GAS singleton that discovers GameplayCue assets, caches them, and routes networked cosmetic VFX, SFX, and camera shake cues to the right notify handlers.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayCueManager.h"`
- **Category:** Combat, Damage & GAS Execution
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayCueManager/

## Overview

UGameplayCueManager scans configured asset directories for GameplayCueNotify Blueprints and C++ classes, maps them to GameplayCue.* tags, and executes them when GameplayEffects or ExecuteGameplayCue calls fire. It runs purely for presentation on clients and listen servers, keeping bandwidth minimal by replicating only compact cue tags and parameters.

**When to use:** Access UGameplayCueManager via UAbilitySystemGlobals::Get().GetGameplayCueManager() to preload cues, suppress cues during replays/fast-forward, or trigger local non-replicated cosmetic cues.

## Key Properties

- `RuntimeGameplayCueObjectLibrary` (`FGameplayCueObjectLibrary`): Asset library holding loaded GameplayCueNotify classes for runtime lookup.
- `bDisableAsyncLoad` (`bool`): When true, forces synchronous loading of GameplayCue assets if not yet preloaded.

## Key Lifecycle Events

- `OnCreated()`: Initializes the cue library and registers asset scan paths from DefaultGame.ini.

## Core Functions

### HandleGameplayCue

```cpp
virtual void HandleGameplayCue(AActor* TargetActor, FGameplayTag GameplayCueTag, EGameplayCueEvent::Type EventType, const FGameplayCueParameters& Parameters)
```

Dispatches a GameplayCue event (Executed, OnActive, WhileActive, or Removed) to the matching GameplayCueNotify handler for TargetActor.

- `TargetActor`: Actor on which the visual/audio effect should play.
- `GameplayCueTag`: Tag starting with GameplayCue. identifying the effect.
- `EventType`: Lifecycle phase of the cue (Executed for bursts, WhileActive/Removed for loops).
- `Parameters`: Hit result, location, magnitude, and source context for the cue.

**Blueprint node:** Execute Gameplay Cue / Add Gameplay Cue on ASC

**Gotcha:** Every GameplayCue tag MUST start with the prefix GameplayCue. or the manager ignores it silently.

```cpp
if (UGameplayCueManager* CueManager = UAbilitySystemGlobals::Get().GetGameplayCueManager())
{
    FGameplayCueParameters Params;
    Params.Location = ImpactPoint;
    Params.Normal = ImpactNormal;
    CueManager->HandleGameplayCue(HitActor, FGameplayTag::RequestGameplayTag(FName("GameplayCue.Impact.Metal")), EGameplayCueEvent::Executed, Params);
}
```

### FlushPendingCues

```cpp
virtual void FlushPendingCues()
```

Immediately executes any queued GameplayCues that were batched during the current network frame.

**Blueprint node:** N/A (C++ only)

**Gotcha:** Normally called automatically at the end of the frame; only call manually in custom net-serialization or cutscenes.

```cpp
if (UGameplayCueManager* CueManager = UAbilitySystemGlobals::Get().GetGameplayCueManager())
{
    CueManager->FlushPendingCues();
}
```

### ShouldAsyncLoadRuntimeObjectLibraries

```cpp
virtual bool ShouldAsyncLoadRuntimeObjectLibraries() const
```

Override in a project subclass to control whether GameplayCue assets stream asynchronously or load upfront.

**Blueprint node:** Configured via DefaultGame.ini GameplayCueManagerClassName

**Gotcha:** Set GameplayCueNotifyPaths in DefaultGame.ini to a narrow folder (e.g. /Game/GameplayCues) so editor startup does not scan the entire project.

```cpp
bool UMyGameplayCueManager::ShouldAsyncLoadRuntimeObjectLibraries() const
{
    return false; // Load GameplayCue assets synchronously during loading screen
}
```

### PrintGameplayCueNotifyMap

```cpp
void PrintGameplayCueNotifyMap()
```

Dumps all registered GameplayCue tags and their bound notify classes to the output log for troubleshooting missing VFX/SFX.

**Blueprint node:** Console command: AbilitySystem.PrintGameplayCueNotifyMap

**Gotcha:** If a Blueprint GameplayCueNotify does not appear in this list, check that its asset lives inside a configured GameplayCueNotifyPaths directory.

```cpp
if (UGameplayCueManager* CueManager = UAbilitySystemGlobals::Get().GetGameplayCueManager())
{
    CueManager->PrintGameplayCueNotifyMap();
}
```
