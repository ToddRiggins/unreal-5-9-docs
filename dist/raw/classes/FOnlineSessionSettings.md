# FOnlineSessionSettings — Unreal Engine 5.9 Class Reference

> Settings for an Online Subsystem session, including public slots, LAN, presence, invites, and custom settings.

- **Module:** `OnlineSubsystem` (`PublicDependencyModuleNames.Add("OnlineSubsystem");`)
- **Include:** `#include "OnlineSessionSettings.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FOnlineSessionSettings/

## Overview

FOnlineSessionSettings belongs to the older Online Subsystem, not Online Services v2. It describes how a session is advertised: public and private connections, LAN, invites, and presence. Custom key/value settings are stored with Set and read with Get. It is included because session configuration is part of matchmaking. The module is OnlineSubsystem.

**When to use:** Use FOnlineSessionSettings with the Online Subsystem session interface. For Online Services v2, session creation uses ISessions parameters instead.

## Key Properties

- `NumPublicConnections` (`int32`): Number of public player slots.
- `NumPrivateConnections` (`int32`): Number of private player slots.
- `bShouldAdvertise` (`bool`): Whether the session is advertised.
- `bIsLANMatch` (`bool`): Whether this is a LAN match.
- `bAllowInvites` (`bool`): Whether invites are allowed.
- `bUsesPresence` (`bool`): Whether the session uses presence.
- `bAllowJoinInProgress` (`bool`): Whether players can join after the match starts.

## Core Functions

### Set

```cpp
void Set(FName Key, const ValueType& Value, EOnlineDataAdvertisementType::Type InType)
```

Sets a custom session setting.

- `Key (FName)`: Setting name.
- `Value (const ValueType&)`: Setting value.
- `InType (EOnlineDataAdvertisementType::Type)`: How the setting is advertised.

**Blueprint node:** C++ only

**Gotcha:** Custom settings are separate from the built-in flags.

```cpp
#include "OnlineSessionSettings.h"

FOnlineSessionSettings Settings;
Settings.NumPublicConnections = 4;
Settings.bShouldAdvertise = true;
Settings.Set(FName(TEXT("MAPNAME")), FString(TEXT("Arena")), EOnlineDataAdvertisementType::ViaOnlineService);
```

### Get

```cpp
bool Get(FName Key, ValueType& Value) const
```

Reads a custom session setting.

- `Key (FName)`: Setting name.
- `Value (ValueType&)`: Receives the value.

**Blueprint node:** C++ only

**Gotcha:** Returns false if the key is missing or the type does not match.

```cpp
FString MapName;
if (Settings.Get(FName(TEXT("MAPNAME")), MapName))
{
    // Use MapName.
}
```
