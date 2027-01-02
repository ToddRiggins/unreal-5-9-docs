# ULevel — Unreal Engine 5.9 Class Reference

> Container for the actors that belong to one loaded level or sublevel of a world.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/Level.h"`
- **Category:** Actor Spawning, Attachment, Timers & Levels
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULevel/

## Overview

ULevel stores the actors placed in a level. A world has one persistent level and can have additional streaming levels loaded alongside it. Gameplay can read a level to count the enemies it contains or to determine which part of the world an actor belongs to. With World Partition, a level can also represent a runtime cell.

**When to use:** Use ULevel when working with actors belonging to a particular level. Use UWorld for operations across the whole game world and ULevelStreaming to control loading and unloading of streamed levels.

## Key Properties

- `Actors` (`TArray<TObjectPtr<AActor>>`): Actors in this level. Entries can be null or refer to actors that are no longer valid, so check each one.
- `OwningWorld` (`TObjectPtr<UWorld>`): The world that contains this level in its Levels array. For a streaming level, this differs from the outer world object.
- `bIsVisible` (`uint8:1`): Whether the level is visible.
- `bUseExternalActors` (`bool`): Whether new actors spawned in this level are stored as external actors. IsUsingExternalActors reports the current behavior.
- `bIsLightingScenario` (`uint8:1`): Whether this level is a lighting scenario.
- `LevelScriptActor` (`TObjectPtr<ALevelScriptActor>`): Actor created from the level Blueprint that handles level scripting. May be null.

## Core Functions

### GetWorld

```cpp
virtual UWorld* GetWorld() const override final
```

Returns the world associated with this level.

**Blueprint node:** C++ only

```cpp
#include "Engine/Level.h"
#include "GameFramework/Actor.h"
#include "GameFramework/Pawn.h"

int32 CountPawnsInSameLevel(const AActor* Context)
{
    const ULevel* Level = Context ? Context->GetLevel() : nullptr;
    if (!Level) return 0;

    int32 Count = 0;
    for (const AActor* Actor : Level->Actors)
    {
        if (IsValid(Actor) && Actor->IsA<APawn>())
        {
            ++Count;
        }
    }
    return Count;
}
```

### IsPersistentLevel

```cpp
bool IsPersistentLevel() const
```

Returns true if this is the persistent level of its world.

**Blueprint node:** C++ only

```cpp
#include "Engine/World.h"
#include "Engine/Level.h"
#include "GameFramework/Actor.h"

void LogStreamedLevelActors(const UWorld* World)
{
    if (!World) return;
    for (const ULevel* Level : World->Levels)
    {
        if (Level && !Level->IsPersistentLevel())
        {
            UE_LOG(LogTemp, Log, TEXT("%s contains %d actor entries"),
                *Level->GetOuter()->GetName(), Level->Actors.Num());
        }
    }
}
```

### GetLevelScriptActor

```cpp
ALevelScriptActor* GetLevelScriptActor() const
```

Returns the level scripting actor, or nullptr if the level does not have one.

**Blueprint node:** C++ only

```cpp
#include "Engine/Level.h"
#include "Engine/LevelScriptActor.h"

ALevelScriptActor* FindLevelScript(const ULevel* Level)
{
    return Level ? Level->GetLevelScriptActor() : nullptr;
}
```

### IsWorldPartitionRuntimeCell

```cpp
bool IsWorldPartitionRuntimeCell() const
```

Returns true if this level represents a World Partition runtime cell.

**Blueprint node:** C++ only

```cpp
#include "Engine/Level.h"
#include "GameFramework/Actor.h"

bool IsInWorldPartitionCell(const AActor* Actor)
{
    const ULevel* Level = Actor ? Actor->GetLevel() : nullptr;
    return Level && Level->IsWorldPartitionRuntimeCell();
}
```

### IsUsingExternalActors

```cpp
bool IsUsingExternalActors() const
```

Returns whether the level stores actors as external objects, which allows individual actors to be saved in separate packages.

**Blueprint node:** C++ only

```cpp
#include "Engine/Level.h"

void LogLevelActorStorage(const ULevel* Level)
{
    if (Level)
    {
        UE_LOG(LogTemp, Log, TEXT("External actors: %s"),
            Level->IsUsingExternalActors() ? TEXT("yes") : TEXT("no"));
    }
}
```
