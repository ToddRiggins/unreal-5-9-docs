# UNetConnection — Unreal Engine 5.9 Class Reference

> Represents a single live network link between a client and the server — tracking latency, packet loss, channels, and the owning PlayerController.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/NetConnection.h"`
- **Category:** Networking & Online
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNetConnection/

## Overview

UNetConnection is the per-peer network socket abstraction owned by UNetDriver. On a server, there is one UNetConnection per connected client; on a client, there is a single ServerConnection pointing to the host. It manages reliable/unreliable packet framing, bandwidth saturation, active UActorChannels, and the linked APlayerController.

**When to use:** Use UNetConnection when inspecting a client's ping/packet loss, identifying a player's remote IP/UniqueNetId, throttling bandwidth, or diagnosing actor channel saturation.

## Key Properties

- `PlayerController` (`TObjectPtr<APlayerController>`): The primary APlayerController owned by this connection.
- `OwningActor` (`TObjectPtr<AActor>`): Top-level actor that owns this connection (normally the PlayerController).
- `AvgLag` (`float`): Smoothed round-trip latency estimate in seconds.
- `InPacketsLost` (`int32`): Number of incoming packets lost during the current stat window.

## Key Lifecycle Events

- `Tick(float DeltaSeconds)`: Processes timeouts, flushes queued packets, and updates bandwidth/lag stats.
- `Close()`: Gracefully terminates the network connection and tears down all open channels.

## Core Functions

### GetConnectionState

```cpp
EConnectionState GetConnectionState() const
```

Returns the current connection state (USOCK_Open, USOCK_Pending, USOCK_Closed, or USOCK_Invalid).

**Blueprint node:** C++ only

**Gotcha:** Always check GetConnectionState() == USOCK_Open before sending custom data or kicking/closing a connection.

```cpp
if (UNetConnection* Conn = PlayerController->GetNetConnection())
{
    if (Conn->GetConnectionState() == USOCK_Open)
    {
        UE_LOG(LogTemp, Log, TEXT("Client ping: %.1f ms"), Conn->AvgLag * 1000.f);
    }
}
```

### FindActorChannelRef

```cpp
UActorChannel* FindActorChannelRef(const TWeakObjectPtr<AActor>& Actor)
```

Looks up the active UActorChannel replicating a specific actor to this client, or returns nullptr if not currently relevant.

- `Actor`: Weak pointer to the replicated actor to look up.

**Blueprint node:** C++ only

**Gotcha:** A nullptr return simply means the actor is currently culled/irrelevant for this client — it is not an error.

```cpp
if (UNetConnection* Conn = PC->GetNetConnection())
{
    const bool bIsReplicatingToClient = (Conn->FindActorChannelRef(BossActor) != nullptr);
}
```

### RemoteAddressToString

```cpp
virtual FString RemoteAddressToString()
```

Returns the remote peer's IP address and port formatted as a string.

**Blueprint node:** C++ only

**Gotcha:** Avoid logging raw player IP addresses in public/client-visible logs for privacy reasons.

```cpp
if (UNetConnection* Conn = NewPlayer->GetNetConnection())
{
    UE_LOG(LogNet, Log, TEXT("Player joined from %s"), *Conn->RemoteAddressToString());
}
```

### Close

```cpp
virtual void Close(FNetCloseResult&& CloseReason)
```

Closes the network connection immediately and notifies the remote peer with a reason code.

- `CloseReason`: Structured close reason explaining why the connection was terminated.

**Blueprint node:** C++ only

**Gotcha:** For normal gameplay kicks, prefer AGameSession::KickPlayer() so the client receives a clean UI disconnect message.

```cpp
if (UNetConnection* Conn = SuspectPC->GetNetConnection())
{
    Conn->Close();
}
```
