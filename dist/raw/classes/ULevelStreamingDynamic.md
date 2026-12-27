# ULevelStreamingDynamic — Unreal Engine 5.9 Class Reference

> Runtime level-instancing loader that streams multiple copies of any map asset at arbitrary world positions and rotations—ideal for procedural dungeons and instanced rooms.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/LevelStreamingDynamic.h"`
- **Category:** Gameplay, Movement, Subsystems & World Actors
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULevelStreamingDynamic/

## Overview

ULevelStreamingDynamic lets you load any .umap level asset asynchronously at runtime, place it at a custom world Location and Rotation, and even spawn multiple independent copies of the same room map simultaneously with unique instance names.

**When to use:** Use ULevelStreamingDynamic for procedural roguelike rooms, dynamic interior streaming, seamless boss arenas, or instanced housing.

## Key Properties

- `bInitiallyLoaded` (`uint32`): Whether the streamed level begins loading immediately upon creation.
- `bInitiallyVisible` (`uint32`): Whether the streamed level becomes visible as soon as loading completes.

## Key Lifecycle Events

- `OnLevelLoaded`: Delegate broadcast when the level package finishes async loading.
- `OnLevelShown`: Delegate broadcast once the level's actors are visible and BeginPlay has run.

## Core Functions

### LoadLevelInstance

```cpp
static ULevelStreamingDynamic* LoadLevelInstance(UObject* WorldContextObject, FString LevelName, FVector Location, FRotator Rotation, bool& bOutSuccess, const FString& OptionalLevelNameOverride = TEXT(""), TSubclassOf<ULevelStreamingDynamic> OptionalLevelStreamingClass = nullptr, bool bLoadAsTempPackage = false)
```

Asynchronously loads and places an instance of a level map at the specified world transform.

- `WorldContextObject`: World context (typically this).
- `LevelName`: Long package path to the map (e.g., /Game/Maps/Rooms/Room_Crypt).
- `Location`: World-space offset for the room instance.
- `Rotation`: World-space rotation for the room instance.
- `bOutSuccess`: Set to true if the streaming request started validly.

**Blueprint node:** Load Level Instance (by Name)

**Gotcha:** Prefer LoadLevelInstanceBySoftObjectPtr(this, TSoftObjectPtr<UWorld>, ...) so Unreal's cooker automatically includes the room map in packaged builds without manual asset-directory rules!

```cpp
bool bSuccess = false;
ULevelStreamingDynamic* RoomInstance = ULevelStreamingDynamic::LoadLevelInstanceBySoftObjectPtr(
    this,
    CryptRoomMap,
    DoorwayWorldLocation,
    DoorwayWorldRotation,
    bSuccess);
if (bSuccess && RoomInstance)
{
    RoomInstance->OnLevelShown.AddDynamic(this, &ADungeonGenerator::OnRoomReady);
}
```

### SetIsRequestingUnloadAndRemoval

```cpp
void SetIsRequestingUnloadAndRemoval(bool bInIsRequestingUnloadAndRemoval)
```

Asynchronously hides, unloads, and removes this dynamic level instance from the world.

- `bInIsRequestingUnloadAndRemoval`: Pass true to unload and clean up the instance.

**Blueprint node:** Set Is Requesting Unload and Removal

**Gotcha:** Always unload dynamic rooms you've left behind so actor counts and memory stay flat during long procedural runs.

```cpp
if (PreviousRoomInstance)
{
    PreviousRoomInstance->SetIsRequestingUnloadAndRemoval(true);
    PreviousRoomInstance = nullptr;
}
```

### SetShouldBeVisible

```cpp
void SetShouldBeVisible(bool bInShouldBeVisible)
```

Shows or hides an already-loaded level instance without unloading it from memory.

- `bInShouldBeVisible`: True to show actors, false to hide them.

**Blueprint node:** Set Should Be Visible

**Gotcha:** Preloading a boss arena with SetShouldBeVisible(false) and flipping it to true when the door opens gives instant zero-hitch transitions.

```cpp
SecretRoomInstance->SetShouldBeVisible(true);
```

### IsLevelLoaded

```cpp
bool IsLevelLoaded() const
```

Returns true once the streamed level package has finished loading into memory.

**Blueprint node:** Is Level Loaded

**Gotcha:** Pair with IsLevelVisible() when waiting for all actors in the streamed room to be active before teleporting the player inside.

```cpp
if (NextRoomInstance && NextRoomInstance->IsLevelLoaded() && NextRoomInstance->IsLevelVisible())
{
    UnlockAirlockDoor();
}
```
