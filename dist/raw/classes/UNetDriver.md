# UNetDriver — Unreal Engine 5.9 Class Reference

> Low-level networking transport manager that owns client/server UNetConnections, drives actor replication, and handles packet bandwidth.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/NetDriver.h"`
- **Category:** Systems, Rendering & Net
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNetDriver/

## Overview

UNetDriver sits beneath UWorld's multiplayer layer (IpNetDriver for UDP sockets, NetDriverEOSBase for Epic Online Services P2P relay). Most gameplay code uses UPROPERTY(Replicated) and RPCs, but inspecting GetWorld()->GetNetDriver() is essential when diagnosing connection count, ping, server authority, replication frequency, or custom network failures.

**When to use:** Query UNetDriver for multiplayer diagnostics, iterating connected ClientConnections on a server, checking whether a world is networked, or configuring Iris / Replication Graph drivers.

## Key Properties

- `ServerConnection` (`TObjectPtr<UNetConnection>`): On a client, the single connection to the game server (nullptr on servers).
- `ClientConnections` (`TArray<TObjectPtr<UNetConnection>>`): On a server, all currently connected remote client connections.
- `NetServerMaxTickRate` (`int32`): Maximum replication updates per second on the server (e.g. 30 or 60 Hz).

## Core Functions

### IsServer

```cpp
bool IsServer() const
```

Returns true if this NetDriver is acting as a Dedicated Server or Listen Server (i.e. ServerConnection == nullptr).

**Blueprint node:** Has Authority / Is Server

**Gotcha:** In standalone single-player, GetWorld()->GetNetDriver() is nullptr — always null-check NetDriver first.

```cpp
if (UNetDriver* NetDriver = GetWorld()->GetNetDriver())
{
    if (NetDriver->IsServer())
    {
        const int32 RemoteClients = NetDriver->ClientConnections.Num();
        UE_LOG(LogTemp, Log, TEXT("Connected remote clients: %d"), RemoteClients);
    }
}
```

### GetNetMode

```cpp
ENetMode GetNetMode() const
```

Returns the active network mode (NM_DedicatedServer, NM_ListenServer, NM_Client, or NM_Standalone).

**Blueprint node:** Get Net Mode

**Gotcha:** For everyday Actor code, GetWorld()->GetNetMode() or HasAuthority() is simpler and works even when NetDriver is null.

```cpp
if (UNetDriver* NetDriver = GetWorld()->GetNetDriver())
{
    UE_LOG(LogTemp, Log, TEXT("Driver: %s | Mode: %d"), *NetDriver->GetClass()->GetName(), (int32)NetDriver->GetNetMode());
}
```

### ForceNetUpdate (on AActor)

```cpp
void ForceNetUpdate()
```

Tells the active UNetDriver to replicate this Actor on the very next network tick instead of waiting for its normal NetUpdateFrequency interval.

**Blueprint node:** Force Net Update

**Gotcha:** Call ForceNetUpdate() on critical state flips (door opened, boss phase changed, pickup collected) so low-frequency actors feel instant.

```cpp
void ALootChest::ServerOpenChest()
{
    if (HasAuthority())
    {
        bIsOpen = true;
        ForceNetUpdate();
    }
}
```

### GetElapsedTime

```cpp
double GetElapsedTime() const
```

Returns the NetDriver's elapsed time in seconds since it started, useful for connection timeout diagnostics and bandwidth metrics.

**Blueprint node:** C++ Networking Diagnostics

**Gotcha:** Use AGameStateBase::GetServerWorldTimeSeconds() for synchronized gameplay timestamps across clients rather than NetDriver elapsed time.

```cpp
if (UNetDriver* ND = GetWorld()->GetNetDriver())
{
    UE_LOG(LogTemp, Verbose, TEXT("NetDriver uptime: %.1fs, Clients: %d"), ND->GetElapsedTime(), ND->ClientConnections.Num());
}
```
