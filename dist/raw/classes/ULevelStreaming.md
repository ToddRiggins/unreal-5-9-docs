# ULevelStreaming — Unreal Engine 5.9 Class Reference

> Controls loading and visibility of a sublevel that can stream in and out while the game runs.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/LevelStreaming.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULevelStreaming/

## Overview

ULevelStreaming represents one streaming sublevel. Gameplay can request that the sublevel be loaded and visible, then query whether it has finished loading. ULevelStreamingDynamic is the runtime subclass used when a level is added from code. World Partition uses a different cell-streaming system, but classic sublevels still use ULevelStreaming.

**When to use:** Use ULevelStreaming for classic streamed sublevels, interiors, or additive maps that load and unload during play.

## Core Functions

### SetShouldBeLoaded

```cpp
void SetShouldBeLoaded(bool bInShouldBeLoaded)
```

Requests that the streaming level be loaded or unloaded.

- `bInShouldBeLoaded`: True to load, false to unload.

**Blueprint node:** Set Should Be Loaded

**Gotcha:** Loading is asynchronous. Do not assume the level is ready on the next line.

```cpp
DungeonStreaming->SetShouldBeLoaded(true);
```

### SetShouldBeVisible

```cpp
void SetShouldBeVisible(bool bInShouldBeVisible)
```

Requests that the streaming level be shown or hidden.

- `bInShouldBeVisible`: True to make the level visible.

**Blueprint node:** Set Should Be Visible

**Gotcha:** A level must be loaded before it can become visible.

```cpp
DungeonStreaming->SetShouldBeLoaded(true);
DungeonStreaming->SetShouldBeVisible(true);
```

### GetLoadedLevel

```cpp
ULevel* GetLoadedLevel() const
```

Returns the loaded ULevel, or null if it is not loaded.

**Blueprint node:** Get Loaded Level

**Gotcha:** Check for null before iterating actors in the streamed level.

```cpp
if (ULevel* Loaded = DungeonStreaming->GetLoadedLevel())
{
    UE_LOG(LogTemp, Log, TEXT("Dungeon actors: %d"), Loaded->Actors.Num());
}
```

### IsLevelLoaded

```cpp
bool IsLevelLoaded() const
```

Returns true if the streaming level is currently loaded.

**Blueprint node:** Is Level Loaded

**Gotcha:** Loaded does not always mean visible. Check visibility separately if the player must see it.

```cpp
if (ArenaStreaming->IsLevelLoaded())
{
    StartArenaMatch();
}
```
