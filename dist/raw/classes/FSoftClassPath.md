# FSoftClassPath — Unreal Engine 5.9 Class Reference

> String reference to a class that can be stored without loading the class.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/SoftObjectPath.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FSoftClassPath/

## Overview

FSoftClassPath stores the path of a UClass, such as a Blueprint enemy class. Storing the path does not load the enemy. Call ResolveClass to see whether the class is already in memory, or TryLoadClass to load it synchronously. Blueprint classes use the generated class path, whose object name ends in _C, for example /Game/Enemies/BP_Goblin.BP_Goblin_C.

**When to use:** Use FSoftClassPath to save or configure a class reference as text. Use FSoftObjectPath for ordinary assets such as meshes and sounds, and FStreamableManager when you want to load assets asynchronously during play.

## Core Functions

### FSoftClassPath

```cpp
FSoftClassPath(const FString& PathString)
```

Creates a soft class path from a string. Another constructor creates the path from an existing UClass pointer.

**Blueprint node:** C++ only

```cpp
#include "UObject/SoftObjectPath.h"
#include "GameFramework/Actor.h"

FSoftClassPath RememberBossClass(const AActor* Boss)
{
    return Boss ? FSoftClassPath(Boss->GetClass()) : FSoftClassPath();
}
```

### ResolveClass

```cpp
UClass* ResolveClass() const
```

Returns the referenced class if it is currently loaded; otherwise returns nullptr without loading it.

**Blueprint node:** C++ only

**Gotcha:** A null result only means the class is not currently available in memory; it does not necessarily mean the path is wrong.

```cpp
#include "UObject/SoftObjectPath.h"
#include "UObject/Class.h"
#include "GameFramework/Actor.h"

bool IsBossClassLoaded()
{
    const FSoftClassPath Path(FString(TEXT("/Game/Enemies/BP_Goblin.BP_Goblin_C")));
    UClass* Loaded = Path.ResolveClass();
    return Loaded && Loaded->IsChildOf(AActor::StaticClass());
}
```

### TryLoadClass

```cpp
template<typename T> UClass* TryLoadClass() const
```

Loads the referenced class synchronously if the path is valid. T specifies the required base class. Returns nullptr if the class cannot be loaded or the reference is invalid.

**Blueprint node:** C++ only

**Gotcha:** Synchronous loading blocks until the class and its dependencies are loaded. Load during a loading screen, or use asynchronous streaming before the enemy is needed.

```cpp
#include "UObject/SoftObjectPath.h"
#include "UObject/UObjectGlobals.h"
#include "UObject/Class.h"
#include "Engine/World.h"
#include "GameFramework/Actor.h"

AActor* SpawnSavedEnemy(UWorld* World, const FSoftClassPath& EnemyPath, const FTransform& SpawnAt)
{
    if (!World || !EnemyPath.IsValid()) return nullptr;
    UClass* EnemyClass = EnemyPath.TryLoadClass<AActor>();
    if (!EnemyClass || !EnemyClass->IsChildOf(AActor::StaticClass())) return nullptr;
    return World->SpawnActor<AActor>(EnemyClass, SpawnAt);
}
```

### Reset

```cpp
void Reset()
```

Inherited from FSoftObjectPath. Clears the stored path. Inherited IsValid and IsNull distinguish a stored path from an empty one; neither function checks whether an asset exists.

**Blueprint node:** C++ only

```cpp
#include "UObject/SoftObjectPath.h"

void ClearEnemySelection(FSoftClassPath& Selection)
{
    Selection.Reset();
}
```
