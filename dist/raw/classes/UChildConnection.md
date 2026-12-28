# UChildConnection — Unreal Engine 5.9 Class Reference

> Secondary connection representing an extra local player in split-screen, sharing the parent connection to the server.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/ChildConnection.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChildConnection/

## Overview

When a client has multiple local players (split-screen), only one network connection to the server exists. Additional local players are represented by UChildConnection objects attached to the parent UNetConnection. The server uses them to route data for each local player.

**When to use:** Relevant when supporting split-screen multiplayer or when iterating connections and you must account for child connections.

## Key Properties

- `Parent` (`TObjectPtr<UNetConnection>`): The parent connection that actually communicates with the remote machine.

## Core Functions

### GetParentConnection

```cpp
virtual UNetConnection* GetParentConnection() override
```

Returns the parent connection.

**Blueprint node:** C++ only

**Gotcha:** For normal connections this returns the connection itself.

```cpp
#include "Engine/ChildConnection.h"

if (UChildConnection* Child = Cast<UChildConnection>(Connection))
{
    UNetConnection* Parent = Child->GetParentConnection();
}
```

### IsNetReady

```cpp
virtual bool IsNetReady(bool Saturate) override
```

Reports readiness based on the parent connection.

- `Saturate (bool)`: Whether to treat the connection as saturated.

**Blueprint node:** C++ only

**Gotcha:** Child connections share bandwidth with their parent.

```cpp
const bool bReady = Connection->IsNetReady(false);
```
