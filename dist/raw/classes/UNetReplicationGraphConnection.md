# UNetReplicationGraphConnection — Unreal Engine 5.9 Class Reference

> Per-client connection object used by the Replication Graph to track what that client sees.

- **Module:** `ReplicationGraph` (`PublicDependencyModuleNames.Add("ReplicationGraph");`)
- **Include:** `#include "ReplicationGraph.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNetReplicationGraphConnection/

## Overview

UReplicationGraph manages replication for many players. For each client connection it creates a UNetReplicationGraphConnection, which holds per-connection nodes, visible level names, and state used when gathering actors to replicate to that client.

**When to use:** Use it when writing a custom replication graph that needs per-connection data, such as team-specific relevancy.

## Key Properties

- `NetConnection` (`TObjectPtr<UNetConnection>`): The client connection this object represents.
- `ConnectionGraphNodes` (`TArray<TObjectPtr<UReplicationGraphNode>>`): Graph nodes specific to this connection.

## Core Functions

### TearDown

```cpp
virtual void TearDown() override
```

Cleans up the connection driver when the client disconnects.

**Blueprint node:** C++ only

**Gotcha:** Custom subclasses should release per-connection nodes here.

```cpp
UE_LOG(LogTemp, Log, TEXT("RepGraph connection torn down"));
```

### NotifyResetAllNetworkActors

```cpp
virtual void NotifyResetAllNetworkActors()
```

Called when all network actors are reset, for example after seamless travel.

**Blueprint node:** C++ only

**Gotcha:** Cached actor lists per connection must be rebuilt after this.

```cpp
RepGraphConnection->NotifyResetAllNetworkActors();
```
