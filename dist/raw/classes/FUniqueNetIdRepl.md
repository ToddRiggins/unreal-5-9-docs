# FUniqueNetIdRepl — Unreal Engine 5.9 Class Reference

> Replicable wrapper around a player's online unique net ID, used by PlayerState and online sessions.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/OnlineReplStructs.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FUniqueNetIdRepl/

## Overview

Online services identify players with a unique net ID (FUniqueNetId). FUniqueNetIdRepl wraps that ID so it can be a replicated UPROPERTY, serialized, and compared. APlayerState stores the player's unique ID in this form. It hides differences between online subsystems such as EOS, Steam, or the null subsystem.

**When to use:** Use FUniqueNetIdRepl when you store or replicate a player's online identity, for example to match saved progress or session members to players.

## Core Functions

### IsValid

```cpp
bool IsValid() const
```

Returns true if the wrapper contains a valid unique net ID.

**Blueprint node:** C++ only

**Gotcha:** In offline play with the null subsystem, IDs can still exist but are local only.

```cpp
#include "GameFramework/OnlineReplStructs.h"

const FUniqueNetIdRepl& NetId = PlayerState->GetUniqueId();
if (NetId.IsValid())
{
    UE_LOG(LogTemp, Log, TEXT("Player net id: %s"), *NetId.ToString());
}
```

### ToString

```cpp
FString ToString() const
```

Returns a string representation of the unique net ID.

**Blueprint node:** C++ only

**Gotcha:** String formats differ between online subsystems; treat the string as opaque.

```cpp
const FString SaveSlot = FString::Printf(TEXT("Profile_%s"), *PlayerState->GetUniqueId().ToString());
```

### GetUniqueNetId

```cpp
FUniqueNetIdPtr GetUniqueNetId() const
```

Returns the underlying unique net ID pointer for online subsystem calls.

**Blueprint node:** C++ only

**Gotcha:** Check IsValid() before dereferencing the returned pointer.

```cpp
FUniqueNetIdPtr Id = PlayerState->GetUniqueId().GetUniqueNetId();
if (Id.IsValid())
{
    // Use Id with online subsystem APIs.
}
```
