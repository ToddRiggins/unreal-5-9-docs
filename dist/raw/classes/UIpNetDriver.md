# UIpNetDriver — Unreal Engine 5.9 Class Reference

> Net driver that sends game traffic over IP/UDP sockets, the default for direct-connect multiplayer.

- **Module:** `OnlineSubsystemUtils` (`PublicDependencyModuleNames.Add("OnlineSubsystemUtils");`)
- **Include:** `#include "IpNetDriver.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UIpNetDriver/

## Overview

UIpNetDriver implements UNetDriver on top of platform sockets. It listens on a port for servers and connects to IP addresses for clients. Online-service drivers such as UNetDriverEOS derive from it and add peer-to-peer or relay transport.

**When to use:** Relevant for LAN or direct IP multiplayer, port configuration, and diagnosing socket creation failures.

## Key Properties

- `MaxPortCountToTry` (`uint32`): How many ports to try if the requested port is in use.

## Core Functions

### IsAvailable

```cpp
virtual bool IsAvailable() const override
```

Returns whether socket networking is available on this platform.

**Blueprint node:** C++ only

**Gotcha:** Can be false on platforms without socket support.

```cpp
#include "IpNetDriver.h"

if (UIpNetDriver* IpDriver = Cast<UIpNetDriver>(GetWorld()->GetNetDriver()))
{
    UE_LOG(LogNet, Log, TEXT("IP driver available: %d"), IpDriver->IsAvailable());
}
```

### RecreateSocket

```cpp
virtual bool RecreateSocket(int32 Port)
```

Recreates the network socket on the given port.

- `Port (int32)`: Port to bind.

**Blueprint node:** C++ only

**Gotcha:** Used when recovering from socket errors; existing connections may be affected.

```cpp
IpDriver->RecreateSocket(7777);
```
