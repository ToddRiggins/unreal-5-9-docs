# USubsystemBlueprintLibrary — Unreal Engine 5.9 Class Reference

> Static helpers that fetch Engine, Editor, Game Instance, World, and Local Player subsystems from Blueprints or C++.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Subsystems/SubsystemBlueprintLibrary.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USubsystemBlueprintLibrary/

## Overview

Unreal creates subsystems automatically and ties each one to a lifetime: the engine, a game instance, a world, or a local player. USubsystemBlueprintLibrary exposes getters for those subsystems so Blueprint graphs, and C++ code that wants the same lookup, can retrieve them by class.

**When to use:** Use it when a Blueprint or gameplay class needs a subsystem, such as a Game Instance subsystem that stores session data, without manually walking outer objects.

## Core Functions

### GetEngineSubsystem

```cpp
static UEngineSubsystem* GetEngineSubsystem(TSubclassOf<UEngineSubsystem> Class)
```

Returns the engine subsystem of the requested class.

- `Class`: Engine subsystem class to retrieve.

**Blueprint node:** Get Engine Subsystem

**Gotcha:** Engine subsystems live for the whole process, including the editor. Do not store per-match gameplay state there.

```cpp
UEngineSubsystem* Subsystem = USubsystemBlueprintLibrary::GetEngineSubsystem(UMyEngineSubsystem::StaticClass());
```

### GetGameInstanceSubsystem

```cpp
static UGameInstanceSubsystem* GetGameInstanceSubsystem(UObject* ContextObject, TSubclassOf<UGameInstanceSubsystem> Class)
```

Returns the game instance subsystem of the requested class.

- `ContextObject`: Object used to find the game instance.
- `Class`: Game instance subsystem class to retrieve.

**Blueprint node:** Get Game Instance Subsystem

**Gotcha:** The subsystem exists only while its game instance exists. Check the returned pointer before use.

```cpp
if (USaveServiceSubsystem* Saves = Cast<USaveServiceSubsystem>(USubsystemBlueprintLibrary::GetGameInstanceSubsystem(this, USaveServiceSubsystem::StaticClass())))
{
    Saves->LoadLatestSlot();
}
```

### GetWorldSubsystem

```cpp
static UWorldSubsystem* GetWorldSubsystem(UObject* ContextObject, TSubclassOf<UWorldSubsystem> Class)
```

Returns the world subsystem of the requested class.

- `ContextObject`: Object used to find the world.
- `Class`: World subsystem class to retrieve.

**Blueprint node:** Get World Subsystem

**Gotcha:** World subsystems are recreated when the world changes, such as after traveling to another map.

```cpp
UWorldSubsystem* Pickups = USubsystemBlueprintLibrary::GetWorldSubsystem(this, UPickupWorldSubsystem::StaticClass());
```

### GetLocalPlayerSubsystem

```cpp
static ULocalPlayerSubsystem* GetLocalPlayerSubsystem(UObject* ContextObject, TSubclassOf<ULocalPlayerSubsystem> Class)
```

Returns the local player subsystem of the requested class.

- `ContextObject`: Object used to find the local player.
- `Class`: Local player subsystem class to retrieve.

**Blueprint node:** Get Local Player Subsystem

**Gotcha:** Local player subsystems are per local player, which matters for split-screen.

```cpp
ULocalPlayerSubsystem* Input = USubsystemBlueprintLibrary::GetLocalPlayerSubsystem(this, UEnhancedInputLocalPlayerSubsystem::StaticClass());
```
