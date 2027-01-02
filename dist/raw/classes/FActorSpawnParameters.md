# FActorSpawnParameters — Unreal Engine 5.9 Class Reference

> Options passed to UWorld::SpawnActor to control ownership, naming, level placement, and collision handling.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/World.h"`
- **Category:** Actor Spawning, Attachment, Timers & Levels
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FActorSpawnParameters/

## Overview

FActorSpawnParameters describes how a new actor should be created. A turret firing a projectile can set itself as Owner, set the player who controls it as Instigator, and decide what happens if the projectile would appear inside a wall. A default-constructed structure lets the engine choose the name and level and uses the actor class collision settings.

**When to use:** Fill in this structure when calling UWorld::SpawnActor from C++. Use UWorld::SpawnActorDeferred when you need to set exposed properties before the Blueprint construction script runs.

## Key Properties

- `Name` (`FName`): Optional name for the new actor. If unspecified, the engine generates a name from the class and a number.
- `NameMode` (`FActorSpawnParameters::ESpawnActorNameMode`): Determines what happens when a supplied name is already used: assert, report an error and return null, return null, or generate an unused name with Requested.
- `Template` (`AActor*`): Optional actor whose property values initialize the new actor. If null, the class default object is used.
- `Owner` (`AActor*`): The actor that spawned this actor. May be left null.
- `Instigator` (`APawn*`): The pawn responsible for damage caused by the spawned actor.
- `OverrideLevel` (`ULevel*`): Level in which to create the actor. If null, the owner level is used, or the persistent level if there is no owner.
- `SpawnCollisionHandlingOverride` (`ESpawnActorCollisionHandlingMethod`): Overrides collision handling at the spawn point. Undefined uses the actor setting; other values include AlwaysSpawn, AdjustIfPossibleButAlwaysSpawn, AdjustIfPossibleButDontSpawnIfColliding, and DontSpawnIfColliding.
- `TransformScaleMethod` (`ESpawnActorScaleMethod`): Controls whether the supplied spawn scale multiplies the root component scale or overrides it. Defaults to MultiplyWithRoot.
- `bDeferConstruction` (`bool`): If true, skips the construction script for a Blueprint actor so the caller can finish spawning later.
- `CustomPreSpawnInitialization` (`TFunction<void(AActor*)>`): Optional callback that runs after actor construction and before other systems see the spawned actor.
- `ObjectFlags` (`EObjectFlags`): Flags used to describe the spawned actor instance.

## Core Functions

### FActorSpawnParameters

```cpp
FActorSpawnParameters()
```

Creates a parameter structure with default values. Set only the fields your spawn needs, then pass it to UWorld::SpawnActor.

**Blueprint node:** Spawn Actor from Class

```cpp
#include "Engine/World.h"
#include "GameFramework/Actor.h"
#include "GameFramework/Pawn.h"

AActor* FireTurretProjectile(AActor* Turret, TSubclassOf<AActor> ProjectileClass,
    APawn* Operator, const FTransform& Muzzle)
{
    if (!Turret || !Turret->GetWorld() || !ProjectileClass) return nullptr;

    FActorSpawnParameters Params;
    Params.Owner = Turret;
    Params.Instigator = Operator;
    Params.SpawnCollisionHandlingOverride =
        ESpawnActorCollisionHandlingMethod::AdjustIfPossibleButAlwaysSpawn;

    return Turret->GetWorld()->SpawnActor<AActor>(ProjectileClass, Muzzle, Params);
}
```

### IsRemoteOwned

```cpp
bool IsRemoteOwned() const
```

Returns whether the actor being created is remotely owned. The engine sets this internal flag when creating a replicated actor on a client.

**Blueprint node:** C++ only

**Gotcha:** SpawnActor can return nullptr, for example when collision handling prevents spawning. Check the result before using the new actor.

```cpp
#include "Engine/World.h"
#include "Engine/Level.h"
#include "GameFramework/Actor.h"

AActor* SpawnEnemyInLevel(UWorld* World, ULevel* Level, TSubclassOf<AActor> EnemyClass,
    const FVector& Location)
{
    if (!World || !EnemyClass) return nullptr;
    FActorSpawnParameters Params;
    Params.OverrideLevel = Level;
    Params.Name = FName(TEXT("WaveEnemy"));
    Params.NameMode = FActorSpawnParameters::ESpawnActorNameMode::Requested;
    Params.SpawnCollisionHandlingOverride =
        ESpawnActorCollisionHandlingMethod::DontSpawnIfColliding;

    // A null result means the engine could not spawn the enemy here.
    return World->SpawnActor<AActor>(EnemyClass, Location, FRotator::ZeroRotator, Params);
}
```
