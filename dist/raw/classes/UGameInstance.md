# UGameInstance — Unreal Engine 5.9 Class Reference

> App-lifetime singleton object that survives level transitions from launch until the game closes.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/GameInstance.h"`
- **Category:** Framework & World
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameInstance/

## Overview

Every time you load a new map (OpenLevel), Unreal destroys the old UWorld, GameMode, GameState, and Actors — EXCEPT UGameInstance. One UGameInstance is created when the game launches and lives until shutdown, making it the hub for cross-level state, save-slot selection, online sessions, and UGameInstanceSubsystems.

**When to use:** Use UGameInstance for data that must persist across level loads (selected save slot, player profile, persistent audio settings). For modular cross-level systems (SaveManager, AudioManager, EOSLobbyManager), prefer creating separate UGameInstanceSubsystem classes instead of bloating one giant UGameInstance!

## Key Lifecycle Events

- `Init()`: Runs once when the game starts (before the first map's BeginPlay).
- `Shutdown()`: Runs once when the application or PIE session exits.

## Core Functions

### GetSubsystem<T>

```cpp
template<typename TSubsystemClass> TSubsystemClass* GetSubsystem() const
```

Retrieves any auto-instantiated UGameInstanceSubsystem by type without needing manual singletons.

- `TSubsystemClass`: Your UGameInstanceSubsystem subclass (e.g. USaveGameSubsystem).

**Blueprint node:** Get Game Instance Subsystem

```cpp
if (USaveGameSubsystem* SaveSys = GetGameInstance()->GetSubsystem<USaveGameSubsystem>())
{
    SaveSys->SaveCurrentSlot();
}
```

### GetFirstLocalPlayerController

```cpp
APlayerController* GetFirstLocalPlayerController(const UWorld* World = nullptr) const
```

Returns the primary local player's APlayerController.

**Blueprint node:** Get Player Controller (Index 0)

```cpp
if (APlayerController* PC = GetGameInstance()->GetFirstLocalPlayerController())
{
    PC->ClientMessage(TEXT("Game saved!"));
}
```

### GetPrimaryPlayerUniqueIdRepl

```cpp
FUniqueNetIdRepl GetPrimaryPlayerUniqueIdRepl() const
```

Returns the primary local player's platform/EOS unique network ID for online services.

**Blueprint node:** N/A (C++ Online API)

```cpp
const FUniqueNetIdRepl NetId = GetGameInstance()->GetPrimaryPlayerUniqueIdRepl();
```

### GetWorld

```cpp
virtual UWorld* GetWorld() const override
```

Returns the currently active UWorld (useful inside cross-level managers).

**Blueprint node:** Get World

```cpp
if (UWorld* World = GetWorld())
{
    UGameplayStatics::OpenLevel(World, TEXT("L_MainMenu"));
}
```
