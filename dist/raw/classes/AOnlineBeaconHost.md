# AOnlineBeaconHost — Unreal Engine 5.9 Class Reference

> Lightweight side-channel network listener that lets clients query a server, reserve party slots, or check ping without loading the full match map.

- **Module:** `OnlineSubsystemUtils` (`PublicDependencyModuleNames.Add("OnlineSubsystemUtils");`)
- **Include:** `#include "OnlineBeaconHost.h"`
- **Category:** Networking & Online
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AOnlineBeaconHost/

## Overview

AOnlineBeaconHost opens a lightweight secondary NetDriver on a dedicated port so remote clients (using AOnlineBeaconClient) can exchange quick RPCs — such as party reservation requests, live server metadata queries, or pre-join validation — before committing to a full map travel. Add "OnlineSubsystemUtils" to Build.cs.

**When to use:** Use AOnlineBeaconHost when building lobby reservation systems, pre-join party checks, or live server-browser ping/status queries without forcing clients to travel into the game level.

## Key Properties

- `ListenPort` (`int32`): UDP port on which the beacon host listens for incoming beacon clients (default 15000).
- `bAuthRequired` (`bool`): Whether connecting beacon clients must complete online authentication.

## Key Lifecycle Events

- `InitHost()`: Creates the beacon NetDriver and starts listening on ListenPort.
- `PauseBeaconRequests(bool bPause)`: Temporarily pauses or resumes accepting new beacon client connections.

## Core Functions

### InitHost

```cpp
virtual bool InitHost()
```

Initializes the beacon's dedicated NetDriver and begins listening for incoming AOnlineBeaconClient connections.

**Blueprint node:** C++ only

**Gotcha:** Ensure ListenPort is open in your firewall and distinct from your main game server port (default 7777).

```cpp
AOnlineBeaconHost* BeaconHost = GetWorld()->SpawnActor<AOnlineBeaconHost>();
if (BeaconHost && BeaconHost->InitHost())
{
    UMyPartyBeaconHostObject* PartyHost = GetWorld()->SpawnActor<UMyPartyBeaconHostObject>();
    BeaconHost->RegisterHost(PartyHost);
    BeaconHost->PauseBeaconRequests(false);
}
```

### RegisterHost

```cpp
virtual void RegisterHost(AOnlineBeaconHostObject* NewHostObject)
```

Registers a specific AOnlineBeaconHostObject handler (e.g. Party or Lobby beacon) so incoming clients of that type are routed to it.

- `NewHostObject`: Spawned host object implementing the RPC protocol for one beacon type.

**Blueprint node:** C++ only

**Gotcha:** You must call PauseBeaconRequests(false) after registering your host objects, as InitHost() starts paused by default.

```cpp
AMyStatusBeaconHostObject* StatusObj = GetWorld()->SpawnActor<AMyStatusBeaconHostObject>();
BeaconHost->RegisterHost(StatusObj);
```

### UnregisterHost

```cpp
virtual void UnregisterHost(const FString& BeaconType)
```

Stops routing incoming beacon connections for the specified beacon type name.

- `BeaconType`: Type string matching HostObject->GetBeaconType().

**Blueprint node:** C++ only

**Gotcha:** Unregistering a host object disconnects active beacon clients of that type.

```cpp
BeaconHost->UnregisterHost(PartyHost->GetBeaconType());
```

### PauseBeaconRequests

```cpp
void PauseBeaconRequests(bool bPause)
```

Pauses or resumes accepting new beacon client connections without tearing down the listener.

- `bPause`: True to reject/hold new requests; false to accept them.

**Blueprint node:** C++ only

**Gotcha:** Forgetting to call PauseBeaconRequests(false) is the #1 reason beacon clients time out when connecting.

```cpp
BeaconHost->PauseBeaconRequests(true);
```
