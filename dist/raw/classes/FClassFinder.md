# FClassFinder — Unreal Engine 5.9 Class Reference

> Constructor helper that loads a default class, such as the Blueprint used for a player character or projectile.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/ConstructorHelpers.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FClassFinder/

## Overview

ConstructorHelpers::FClassFinder<T> finds or loads a class during construction and stores it as a TSubclassOf<T>. A game mode written in C++ can use it to select a Blueprint pawn as its default player class. If you pass a path without a dot, the helper appends the object name followed by _C to identify the generated Blueprint class.

**When to use:** Use FClassFinder for a default class in a constructor. Use FObjectFinder for assets such as meshes, and FSoftClassPath for class references that gameplay loads later.

## Key Properties

- `Class` (`TSubclassOf<T>`): The class that was found, or null if loading failed. TSubclassOf restricts the stored class to T and its subclasses.

## Core Functions

### FClassFinder

```cpp
FClassFinder(const TCHAR* ClassToFind)
```

Loads the specified class and requires it to derive from T. The helper checks that it is being called during construction.

- `ClassToFind`: Path to the class. For a Blueprint, the full path ends in _C.

**Blueprint node:** Class Defaults (select the class in the editor)

```cpp
// Include "UObject/ConstructorHelpers.h" and "GameFramework/Pawn.h".
// Inside the constructor of an AGameModeBase subclass:
ConstructorHelpers::FClassFinder<APawn> Player(
    TEXT("/Game/Player/BP_Player.BP_Player_C"));
if (Player.Succeeded())
{
    DefaultPawnClass = Player.Class;
}
```

### Succeeded

```cpp
bool Succeeded()
```

Returns true if a matching class was loaded. Keep the existing default when it returns false.

**Blueprint node:** C++ only

**Gotcha:** The loader adds found classes to the root set, so constructor lookups keep those classes in memory. Use soft references for large sets of classes that are only occasionally needed.

```cpp
#include "UObject/ConstructorHelpers.h"
#include "Templates/SubclassOf.h"
#include "GameFramework/Actor.h"

// Call only from a constructor.
TSubclassOf<AActor> FindTurretProjectile(TSubclassOf<AActor> Fallback)
{
    ConstructorHelpers::FClassFinder<AActor> Projectile(
        TEXT("/Game/Projectiles/BP_Bullet"));
    return Projectile.Succeeded() ? Projectile.Class : Fallback;
}
```

### AddReferencedObjects

```cpp
virtual void AddReferencedObjects(FReferenceCollector& Collector) override
```

Reports the stored class to the garbage collector. GetReferencerName returns FClassFinder to identify this helper during debugging.

**Blueprint node:** C++ only

```cpp
#include "UObject/ConstructorHelpers.h"
#include "GameFramework/Character.h"

// Call only from a constructor.
UClass* FindEnemyCharacterClass()
{
    ConstructorHelpers::FClassFinder<ACharacter> Enemy(
        TEXT("/Game/Enemies/BP_Guard.BP_Guard_C"));
    return Enemy.Succeeded() ? Enemy.Class.Get() : nullptr;
}
```
