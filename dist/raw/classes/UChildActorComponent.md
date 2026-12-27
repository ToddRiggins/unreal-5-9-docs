# UChildActorComponent — Unreal Engine 5.9 Class Reference

> Scene component that automatically spawns, attaches, and manages the lifetime of a nested child AActor (like a mounted turret, lantern, or modular room prop).

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/ChildActorComponent.h"`
- **Category:** Gameplay, Movement, Subsystems & World Actors
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChildActorComponent/

## Overview

UChildActorComponent lets you compose complex prefabs by embedding one Actor Blueprint inside another Actor's component hierarchy. When the parent actor spawns, moves, or is destroyed, Unreal spawns, transforms, and destroys the child actor automatically—making it handy for vehicle turrets, destructible doors on buildings, or modular ship hardpoints.

**When to use:** Use UChildActorComponent for simple attached sub-actors in single-player or editor prefabs; for heavily replicated multiplayer attachments (like equipped weapons), spawning and attaching an actor explicitly on the server is usually more predictable.

## Key Properties

- `ChildActorClass` (`TSubclassOf<AActor>`): Actor class to spawn and attach automatically.
- `ChildActor` (`TObjectPtr<AActor>`): Live spawned child actor instance.

## Key Lifecycle Events

- `CreateChildActor()`: Spawns and attaches the child actor instance from ChildActorClass.
- `DestroyChildActor()`: Destroys the currently spawned child actor.

## Core Functions

### SetChildActorClass

```cpp
void SetChildActorClass(TSubclassOf<AActor> InClass, AActor* NewChildActorTemplate = nullptr)
```

Changes the child actor class at runtime, destroying any previous child actor and spawning the new one.

- `InClass`: New AActor subclass to spawn (pass nullptr to clear).
- `NewChildActorTemplate`: Optional template actor to copy property overrides from.

**Blueprint node:** Set Child Actor Class

**Gotcha:** Avoid deeply nesting ChildActorComponents inside other ChildActorComponents—especially in multiplayer—as serialization and replication edge cases grow quickly.

```cpp
HardpointComp->SetChildActorClass(SelectedTurretClass);
```

### GetChildActor

```cpp
AActor* GetChildActor() const
```

Returns the live spawned child actor instance so you can cast and call its gameplay functions.

**Blueprint node:** Get Child Actor

**Gotcha:** Always null-check and Cast<T>() the return value, as the child actor may not be spawned yet during early construction.

```cpp
if (ATurretActor* Turret = Cast<ATurretActor>(HardpointComp->GetChildActor()))
{
    Turret->FireAtTarget(TargetLocation);
}
```

### CreateChildActor

```cpp
void CreateChildActor(TFunction<void(AActor*)> CustomizerFunc = nullptr)
```

Spawns the child actor from ChildActorClass, optionally running a lambda to initialize its properties before BeginPlay.

- `CustomizerFunc`: Optional callback invoked on the newly spawned child actor before FinishSpawning.

**Blueprint node:** N/A (C++ customization hook)

**Gotcha:** Using the CustomizerFunc callback lets you inject team IDs or owner data BEFORE the child actor's BeginPlay() runs!

```cpp
HardpointComp->CreateChildActor([this](AActor* NewActor)
{
    if (ATurretActor* Turret = Cast<ATurretActor>(NewActor))
    {
        Turret->TeamId = this->TeamId;
    }
});
```

### DestroyChildActor

```cpp
void DestroyChildActor()
```

Destroys the currently attached child actor cleanly without removing the component itself.

**Blueprint node:** N/A (C++ cleanup)

**Gotcha:** Useful when unequipping a modular vehicle attachment while keeping the hardpoint socket ready.

```cpp
RoofHardpointComp->DestroyChildActor();
```
