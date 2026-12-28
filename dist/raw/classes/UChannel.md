# UChannel — Unreal Engine 5.9 Class Reference

> Base class for network channels, the logical streams (control, actor, voice) multiplexed over one connection.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/Channel.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChannel/

## Overview

A UNetConnection carries several channels. Each UChannel is a stream with its own reliability and ordering: the control channel handles connection handshake messages, actor channels replicate individual actors, and voice channels carry voice data. UChannel provides sending bunches, tracking acknowledgements, and closing.

**When to use:** Look at UChannel when debugging replication flow, channel counts, or custom channel types.

## Key Properties

- `Connection` (`TObjectPtr<UNetConnection>`): The connection that owns this channel.
- `ChIndex` (`int32`): Index of this channel within the connection.
- `OpenedLocally` (`uint32`): True if this side opened the channel.

## Core Functions

### SendBunch

```cpp
virtual FPacketIdRange SendBunch(FOutBunch* Bunch, bool Merge)
```

Sends a bunch of data on this channel.

- `Bunch (FOutBunch*)`: Data to send.
- `Merge (bool)`: Allow merging with queued bunches.

**Blueprint node:** C++ only

**Gotcha:** Engine-internal; gameplay code normally uses RPCs and replicated properties.

```cpp
UE_LOG(LogNet, Log, TEXT("Channel %d open locally: %d"), Channel->ChIndex, Channel->OpenedLocally);
```

### IsNetReady

```cpp
bool IsNetReady(bool Saturate)
```

Returns whether the channel can send more data without saturating the connection.

- `Saturate (bool)`: Whether to consider the connection saturated.

**Blueprint node:** C++ only

**Gotcha:** When false, reliable data is queued and can build up.

```cpp
if (!Channel->IsNetReady(false))
{
    UE_LOG(LogNet, Verbose, TEXT("Channel saturated"));
}
```

### Describe

```cpp
virtual FString Describe()
```

Returns a human-readable description of the channel for logging.

**Blueprint node:** C++ only

**Gotcha:** Useful in custom net logs.

```cpp
UE_LOG(LogNet, Log, TEXT("%s"), *Channel->Describe());
```
