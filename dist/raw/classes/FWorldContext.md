# FWorldContext — Unreal Engine 5.9 Class Reference

> Engine record that tracks one world along with its game instance, viewport, and play-in-editor state.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/Engine.h"`
- **Category:** Actor Spawning, Attachment, Timers & Levels
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FWorldContext/

## Overview

FWorldContext is the engine bookkeeping structure for a world. Several worlds can exist at once: the editor world, preview worlds, and one or more Play In Editor sessions. Each context records the world type, the owning game instance, and the viewport. Retrieve the context for a world from GEngine with GetWorldContextFromWorld.

**When to use:** Use FWorldContext mainly in engine tools, editor utilities, and debugging code that must distinguish between simultaneous worlds. Ordinary gameplay code usually needs only UWorld or UGameInstance.

## Key Properties

- `WorldType` (`TEnumAsByte<EWorldType::Type>`): Type of the world, such as a game world, Play In Editor world, or editor world.
- `ContextHandle` (`FName`): Name identifying this world context.
- `OwningGameInstance` (`TObjectPtr<UGameInstance>`): Game instance that owns this context.
- `GameViewport` (`TObjectPtr<UGameViewportClient>`): Viewport client displaying this world.
- `PIEInstance` (`int32`): Index of the Play In Editor instance; defaults to -1.
- `RunAsDedicated` (`bool`): Whether this context runs as a dedicated server.
- `bIsPrimaryPIEInstance` (`bool`): Whether this is the primary Play In Editor instance, preferred for unique hardware such as a VR headset.
- `TravelURL` (`FString`): URL to travel to for a pending client connection.
- `LastURL` (`FURL`): URL used the last time this context traveled.

## Core Functions

### World

```cpp
UWorld* World() const
```

Returns the current world associated with this context.

**Blueprint node:** C++ only

**Gotcha:** GetWorldContextFromWorld returns nullptr if no context matches. Use it instead of the checked version when the world may be shutting down or otherwise unregistered.

```cpp
#include "Engine/Engine.h"
#include "Engine/World.h"
#include "GameFramework/Actor.h"

void LogPlayerWorld(const AActor* Player)
{
    if (!GEngine || !Player || !Player->GetWorld()) return;
    if (const FWorldContext* Context = GEngine->GetWorldContextFromWorld(Player->GetWorld()))
    {
        UE_LOG(LogTemp, Log, TEXT("World %s, PIE instance %d, dedicated %s"),
            Context->World() ? *Context->World()->GetName() : TEXT("None"),
            Context->PIEInstance,
            Context->RunAsDedicated ? TEXT("yes") : TEXT("no"));
    }
}
```

### SetCurrentWorld

```cpp
void SetCurrentWorld(UWorld* World)
```

Changes the current world of this context and updates external pointers registered with the context. The engine uses this during world transitions.

**Blueprint node:** C++ only

**Gotcha:** Do not use this to change maps during gameplay. Use the normal level travel functions.

```cpp
#include "Engine/Engine.h"
#include "Engine/World.h"

// Engine-level tooling only. Stop tracking before the pointer goes out of scope.
void TrackContextWorld(FWorldContext& Context, UWorld*& TrackedWorld, bool bTrack)
{
    if (bTrack)
    {
        TrackedWorld = Context.World();
        Context.AddRef(TrackedWorld);
    }
    else
    {
        Context.RemoveRef(TrackedWorld);
    }
}
```

### AddRef

```cpp
void AddRef(UWorld*& WorldPtr)
```

Registers an external world pointer so SetCurrentWorld keeps it synchronized with the context. RemoveRef unregisters that pointer.

**Blueprint node:** C++ only

```cpp
#include "Engine/Engine.h"
#include "Engine/World.h"

void LogAllWorldContexts()
{
    if (!GEngine) return;
    for (const FWorldContext& Context : GEngine->GetWorldContexts())
    {
        const UWorld* World = Context.World();
        UE_LOG(LogTemp, Log, TEXT("Context %s: %s"),
            *Context.ContextHandle.ToString(),
            World ? *World->GetName() : TEXT("No world"));
    }
}
```
