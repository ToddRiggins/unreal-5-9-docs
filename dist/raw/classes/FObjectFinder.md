# FObjectFinder — Unreal Engine 5.9 Class Reference

> Constructor helper that loads a default asset, such as the mesh of a pickup, while an object is being constructed.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/ConstructorHelpers.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FObjectFinder/

## Overview

ConstructorHelpers::FObjectFinder<T> finds or loads an asset by its path and stores the result in Object. It is intended for constructors, where it commonly gives a component a default mesh, material, or sound. If the path contains no dot, the helper appends the asset name to form a full object path. Always check Succeeded() before using the result.

**When to use:** Use this helper only inside a constructor to establish defaults. For loading during gameplay, use soft references and FStreamableManager. ConstructorHelpers::FClassFinder<T> performs the equivalent constructor lookup for classes.

## Key Properties

- `Object` (`TObjectPtr<T>`): The loaded object of type T, or a null pointer if the lookup failed.

## Core Functions

### FObjectFinder

```cpp
FObjectFinder(const TCHAR* ObjectToFind, uint32 InLoadFlags = LOAD_None)
```

Synchronously finds or loads the requested object and checks that the call occurs during construction. Use a static local finder in the constructor to reuse the lookup.

- `ObjectToFind`: Asset path, optionally including the object name after a dot.
- `InLoadFlags`: Loading flags. The default is LOAD_None.

**Blueprint node:** C++ only

**Gotcha:** Do not call this from BeginPlay or Tick; it checks that construction is in progress.

```cpp
#include "UObject/ConstructorHelpers.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"

// In the pickup actor constructor. Mesh is the UStaticMeshComponent created there.
ConstructorHelpers::FObjectFinder<UStaticMesh> CoinMesh(
    TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
if (CoinMesh.Succeeded() && Mesh)
{
    Mesh->SetStaticMesh(CoinMesh.Object);
}
```

### Succeeded

```cpp
bool Succeeded() const
```

Returns true when the requested object was found or loaded.

**Blueprint node:** C++ only

**Gotcha:** Treat a failed lookup as a missing default and allow the designer to assign an asset later.

```cpp
#include "UObject/ConstructorHelpers.h"
#include "Components/StaticMeshComponent.h"
#include "Materials/MaterialInterface.h"

// Call only from an actor constructor.
UMaterialInterface* FindPickupMaterial()
{
    ConstructorHelpers::FObjectFinder<UMaterialInterface> Material(
        TEXT("/Game/Pickups/M_Pickup.M_Pickup"));
    return Material.Succeeded() ? Material.Object.Get() : nullptr;
}
```

### AddReferencedObjects

```cpp
virtual void AddReferencedObjects(FReferenceCollector& Collector) override
```

Reports the loaded object to garbage collection through FGCObject. Store the result in a UPROPERTY or a component when your actor needs to retain it.

**Blueprint node:** C++ only

```cpp
// In an actor or game mode constructor.
// Include "UObject/ConstructorHelpers.h" and "GameFramework/Pawn.h".
ConstructorHelpers::FClassFinder<APawn> PlayerClass(
    TEXT("/Game/Player/BP_Player.BP_Player_C"));
if (PlayerClass.Succeeded())
{
    DefaultPawnClass = PlayerClass.Class;
}
```
