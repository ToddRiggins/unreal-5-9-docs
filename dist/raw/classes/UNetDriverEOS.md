# UNetDriverEOS — Unreal Engine 5.9 Class Reference

> The net driver that sends Unreal multiplayer traffic over Epic Online Services peer-to-peer connections.

- **Module:** `SocketSubsystemEOS` (`PublicDependencyModuleNames.Add("SocketSubsystemEOS");`)
- **Include:** `#include "NetDriverEOS.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNetDriverEOS/

## Overview

UNetDriverEOS replaces the default IP net driver when a project uses EOS peer-to-peer networking. It initializes listen and connect paths through the EOS socket subsystem so players can connect without exposing public IP addresses. Gameplay code rarely calls it directly, but it is the class behind EOS P2P sessions.

**When to use:** Know this class when configuring EOS peer-to-peer multiplayer, diagnosing EOS connection failures, or checking whether the EOS net driver is available.

## Core Functions

### IsAvailable

```cpp
virtual bool IsAvailable() const
```

Returns whether this net driver can be used.

**Gotcha:** If EOS is not configured, the driver may be unavailable and travel will fail.

```cpp
if (UNetDriver* Driver = GetWorld()->GetNetDriver())
{
    UE_LOG(LogTemp, Log, TEXT("Net driver available: %s"), Driver->IsAvailable() ? TEXT("yes") : TEXT("no"));
}
```

### InitListen

```cpp
virtual bool InitListen(FNetworkNotify* InNotify, FURL& LocalURL, bool bReuseAddressAndPort, FString& Error)
```

Starts listening for incoming connections.

- `InNotify`: Network notify target.
- `LocalURL`: Local listen URL.
- `bReuseAddressAndPort`: Whether to reuse the address and port.
- `Error`: Receives an error message on failure.

**Gotcha:** A false return means the listen failed. Log the Error string.

```cpp
FString Error;
if (!EOSDriver->InitListen(this, ListenURL, false, Error))
{
    UE_LOG(LogTemp, Error, TEXT("EOS listen failed: %s"), *Error);
}
```

### InitConnect

```cpp
virtual bool InitConnect(FNetworkNotify* InNotify, const FURL& ConnectURL, FString& Error)
```

Starts a client connection to a remote host.

- `InNotify`: Network notify target.
- `ConnectURL`: Destination URL.
- `Error`: Receives an error message on failure.

**Gotcha:** EOS URLs use the EOS connection format rather than a raw IP address.

```cpp
FString Error;
if (!EOSDriver->InitConnect(this, ConnectURL, Error))
{
    UE_LOG(LogTemp, Error, TEXT("EOS connect failed: %s"), *Error);
}
```

### FindWorld

```cpp
UWorld* FindWorld()
```

Finds the world associated with this net driver.

**Gotcha:** The world can be null during shutdown. Check the result before using it.

```cpp
if (UWorld* DriverWorld = EOSDriver->FindWorld())
{
    UE_LOG(LogTemp, Log, TEXT("EOS driver world: %s"), *DriverWorld->GetMapName());
}
```
