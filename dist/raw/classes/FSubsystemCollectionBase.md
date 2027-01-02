# FSubsystemCollectionBase — Unreal Engine 5.9 Class Reference

> Collection that creates and manages a group of subsystems and controls the order in which dependent subsystems initialize.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Subsystems/SubsystemCollection.h"`
- **Category:** Actor Spawning, Attachment, Timers & Levels
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FSubsystemCollectionBase/

## Overview

FSubsystemCollectionBase owns a set of subsystems, such as all game instance subsystems or all world subsystems. The engine creates the collection and initializes its subsystems. Your subsystem usually encounters the collection in its Initialize override. There, calling InitializeDependency ensures another subsystem in the same collection is ready before your subsystem uses it.

**When to use:** Use the collection passed to USubsystem::Initialize to declare dependencies. During normal gameplay, retrieve subsystems through UGameInstance, UWorld, or the other owning object instead of creating your own collection.

## Core Functions

### InitializeDependency

```cpp
template <typename TSubsystemClass> TSubsystemClass* InitializeDependency()
```

Ensures another subsystem of the same collection is initialized and returns it. Call this only from a subsystem Initialize function.

**Blueprint node:** C++ only

**Gotcha:** Dependencies work only within one collection. A world subsystem cannot use this function to initialize a game instance subsystem. The returned pointer can be null if the dependency was not created.

```cpp
// Fragment inside your UQuestSubsystem::Initialize override.
// UInventorySubsystem is another UGameInstanceSubsystem.
Super::Initialize(Collection);
UInventorySubsystem* Inventory = Collection.InitializeDependency<UInventorySubsystem>();
if (Inventory)
{
    UE_LOG(LogTemp, Log, TEXT("Inventory is ready for quest tracking"));
}
```

### InitializeDependency

```cpp
USubsystem* InitializeDependency(TSubclassOf<USubsystem> SubsystemClass)
```

Non-template overload that takes the dependency class as a UClass value.

- `SubsystemClass`: Class of the subsystem that must be initialized first.

**Blueprint node:** C++ only

```cpp
#include "Subsystems/Subsystem.h"
#include "Subsystems/SubsystemCollection.h"

// Call from your subsystem's Initialize(FSubsystemCollectionBase& Collection).
USubsystem* PrepareRequiredSystem(FSubsystemCollectionBase& Collection,
    TSubclassOf<USubsystem> RequiredClass)
{
    if (!RequiredClass) return nullptr;
    return Collection.InitializeDependency(RequiredClass);
}
```

### IsInitialized

```cpp
bool IsInitialized() const
```

Returns whether the collection has been initialized. It remains true during Deinitialize until teardown finishes.

**Blueprint node:** C++ only

```cpp
#include "Subsystems/SubsystemCollection.h"

void LogSubsystemCollection(const FSubsystemCollectionBase& Collection)
{
    const UClass* Base = Collection.GetBaseType();
    UE_LOG(LogTemp, Log, TEXT("Subsystem collection %s, initialized: %s"),
        Base ? *Base->GetName() : TEXT("None"),
        Collection.IsInitialized() ? TEXT("yes") : TEXT("no"));
}
```

### GetBaseType

```cpp
const UClass* GetBaseType() const
```

Returns the base subsystem class managed by this collection, for example the class used for game instance subsystems.

**Blueprint node:** C++ only

```cpp
#include "Subsystems/SubsystemCollection.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "UObject/Class.h"

bool HoldsGameInstanceSystems(const FSubsystemCollectionBase& Collection)
{
    const UClass* Base = Collection.GetBaseType();
    return Base && Base->IsChildOf(UGameInstanceSubsystem::StaticClass());
}
```

### IsPopulating

```cpp
bool IsPopulating() const
```

Returns true while the collection is creating and initializing subsystems, either during Initialize or when adding individual subsystems.

**Blueprint node:** C++ only

```cpp
#include "Subsystems/SubsystemCollection.h"

void LogSubsystemStartup(const FSubsystemCollectionBase& Collection)
{
    UE_LOG(LogTemp, Log, TEXT("Creating subsystems: %s"),
        Collection.IsPopulating() ? TEXT("yes") : TEXT("no"));
}
```

### ActivateExternalSubsystem

```cpp
static void ActivateExternalSubsystem(UClass* SubsystemClass)
```

Registers a subsystem class and adds instances to existing collections of the correct type. Plugins use this when they are activated; DeactivateExternalSubsystem reverses the operation.

**Blueprint node:** C++ only

**Gotcha:** Do not activate or deactivate subsystems from inside the untyped ForEachSubsystem iteration, which walks the collection map directly.

```cpp
#include "Subsystems/Subsystem.h"
#include "Subsystems/SubsystemCollection.h"

void EnablePluginSubsystem(UClass* SubsystemClass, bool bEnable)
{
    if (!SubsystemClass || !SubsystemClass->IsChildOf(USubsystem::StaticClass())) return;
    if (bEnable)
    {
        FSubsystemCollectionBase::ActivateExternalSubsystem(SubsystemClass);
    }
    else
    {
        FSubsystemCollectionBase::DeactivateExternalSubsystem(SubsystemClass);
    }
}
```
