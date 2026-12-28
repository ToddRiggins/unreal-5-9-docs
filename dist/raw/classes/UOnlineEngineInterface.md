# UOnlineEngineInterface — Unreal Engine 5.9 Class Reference

> Engine bridge that lets runtime networking code reach online services for login state, sessions, and voice.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Net/OnlineEngineInterface.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UOnlineEngineInterface/

## Overview

UOnlineEngineInterface is the engine-side UObject used by networking code to reach online services without depending directly on one online plugin. It can check login state and help with sessions and voice. Online plugins provide the implementation.

**When to use:** Use UOnlineEngineInterface when engine or gameplay code needs online helpers through the engine bridge. Use IOnlineServices for direct Online Services v2 calls.

## Core Functions

### Get

```cpp
static UOnlineEngineInterface* Get()
```

Returns the online engine interface.

**Blueprint node:** C++ only

**Gotcha:** A default implementation may be present when no online plugin is active.

```cpp
#include "Net/OnlineEngineInterface.h"

UOnlineEngineInterface* Online = UOnlineEngineInterface::Get();
```

### IsLoggedIn

```cpp
virtual bool IsLoggedIn(UWorld* World, int32 LocalUserNum)
```

Returns whether a local user is logged in to the online service.

- `World (UWorld*)`: World context.
- `LocalUserNum (int32)`: Local user index.

**Blueprint node:** C++ only

**Gotcha:** The result depends on the active online implementation.

```cpp
if (Online && Online->IsLoggedIn(GetWorld(), 0))
{
    // Local user 0 is logged in.
}
```
