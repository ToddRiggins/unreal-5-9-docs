# AGameNetworkManager — Unreal Engine 5.9 Class Reference

> Server-side networking tuning actor controlling dynamic bandwidth allocation, standby cheat detection, and CharacterMovement error tolerances.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/GameNetworkManager.h"`
- **Category:** Networking & Online
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameNetworkManager/

## Overview

AGameNetworkManager is spawned by AGameModeBase on the server to configure network bandwidth scaling and movement anti-cheat/correction thresholds. It reads values from DefaultGame.ini ([/Script/Engine.GameNetworkManager]) such as TotalNetBandwidth, MaxDynamicBandwidth, and ClientErrorUpdateRateLimit so UCharacterMovementComponent knows when to correct clients.

**When to use:** Use or configure AGameNetworkManager when tuning multiplayer movement correction tolerances, dynamic per-client bandwidth caps, or standby-lag detection.

## Key Properties

- `TotalNetBandwidth` (`int32`): Total outgoing bandwidth budget (bytes/sec) split dynamically across connected clients.
- `MaxDynamicBandwidth` (`int32`): Upper cap (bytes/sec) allocated to any single client.
- `MinDynamicBandwidth` (`int32`): Minimum guaranteed bandwidth (bytes/sec) per client.
- `ClientErrorUpdateRateLimit` (`float`): Minimum seconds between server movement correction packets sent to a client.

## Key Lifecycle Events

- `UpdateNetSpeeds(bool bIsLanMatch)`: Recalculates per-client net speed whenever players join or leave.

## Core Functions

### CalculatedNetSpeed

```cpp
virtual int32 CalculatedNetSpeed()
```

Computes the per-client bandwidth cap (bytes/sec) by dividing TotalNetBandwidth across active connections.

**Blueprint node:** C++ only

**Gotcha:** If TotalNetBandwidth is too low in DefaultGame.ini, adding more players will silently throttle every client down to MinDynamicBandwidth and cause rubber-banding.

```cpp
if (AGameNetworkManager* NetMgr = GetWorld()->GetAuthGameMode()->GameNetworkManager)
{
    const int32 BytesPerSec = NetMgr->CalculatedNetSpeed();
    UE_LOG(LogNet, Log, TEXT("Per-client dynamic net speed: %d B/s"), BytesPerSec);
}
```

### UpdateNetSpeeds

```cpp
virtual void UpdateNetSpeeds(bool bIsLanMatch)
```

Applies the recalculated bandwidth cap to all connected clients.

- `bIsLanMatch`: True if running on LAN, which allows higher bandwidth ceilings.

**Blueprint node:** C++ only

**Gotcha:** Call this after dynamically changing TotalNetBandwidth at runtime so existing clients pick up the new rate.

```cpp
if (AGameNetworkManager* NetMgr = GetWorld()->GetAuthGameMode()->GameNetworkManager)
{
    NetMgr->TotalNetBandwidth = 640000;
    NetMgr->UpdateNetSpeeds(false);
}
```

### WithinUpdateDelayBounds

```cpp
virtual bool WithinUpdateDelayBounds(APlayerController* PC, float LastUpdateTime) const
```

Returns true if enough time has elapsed since LastUpdateTime to send another movement correction to PC.

- `PC`: Target PlayerController being evaluated.
- `LastUpdateTime`: World time of the previous correction packet.

**Blueprint node:** C++ only

**Gotcha:** Used internally by UCharacterMovementComponent to avoid flooding high-latency clients with redundant correction RPCs.

```cpp
if (NetMgr->WithinUpdateDelayBounds(PlayerController, LastCorrectionTime))
{
    LastCorrectionTime = GetWorld()->GetTimeSeconds();
}
```

### ExceedsAllowablePositionError

```cpp
virtual bool ExceedsAllowablePositionError(FVector LocDiff) const
```

Returns true if the squared position delta between client and server exceeds the configured movement error tolerance.

- `LocDiff`: Vector difference between the server's authoritative position and the client's predicted position.

**Blueprint node:** C++ only

**Gotcha:** Tightening MaxMoveDeltaTime or error tolerances too aggressively causes visible micro-snaps on Wi-Fi players.

```cpp
const FVector Delta = ServerLocation - ClientReportedLocation;
if (NetMgr->ExceedsAllowablePositionError(Delta))
{
    SendAuthoritativeCorrection(ServerLocation);
}
```
