# AGameSession — Unreal Engine 5.9 Class Reference

> Server-side session gatekeeper spawned by AGameModeBase to enforce player limits, approve logins, register sessions, and kick or ban players.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/GameSession.h"`
- **Category:** Networking & Online
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameSession/

## Overview

AGameSession is the online-session authority attached to your GameMode on the server. It handles max player/spectator caps, login approval hooks (ApproveLogin), dedicated server registration with the Online Subsystem / EOS, and player moderation (KickPlayer, BanPlayer). Clients never have an AGameSession.

**When to use:** Subclass AGameSession when you need custom server capacity rules, password/token validation in ApproveLogin(), or clean player kick/ban messaging.

## Key Properties

- `MaxPlayers` (`int32`): Maximum number of active players allowed to join this server session.
- `MaxSpectators` (`int32`): Maximum number of spectators allowed.
- `SessionName` (`FName`): Online session identifier (typically NAME_GameSession).

## Key Lifecycle Events

- `ApproveLogin(const FString& Options)`: Runs before a player spawns; return a non-empty error string to reject the join.
- `RegisterServer()`: Registers a dedicated server session with the Online Subsystem on startup.

## Core Functions

### ApproveLogin

```cpp
virtual FString ApproveLogin(const FString& Options)
```

Validates a joining client's URL options and server capacity; returns an empty string to allow or an error message to reject.

- `Options`: URL option string passed by the connecting client (e.g. ?Name=Todd?Password=xyz).

**Blueprint node:** C++ only

**Gotcha:** Always call Super::ApproveLogin(Options) first so built-in MaxPlayers and capacity checks still run.

```cpp
FString AMyGameSession::ApproveLogin(const FString& Options)
{
    const FString SuperError = Super::ApproveLogin(Options);
    if (!SuperError.IsEmpty()) return SuperError;

    const FString Supplied = UGameplayStatics::ParseOption(Options, TEXT("Password"));
    if (!RequiredPassword.IsEmpty() && Supplied != RequiredPassword)
    {
        return TEXT("Invalid server password.");
    }
    return FString();
}
```

### KickPlayer

```cpp
virtual bool KickPlayer(APlayerController* KickedPlayer, const FText& KickReason)
```

Disconnects a player from the server and sends them a localized reason message for their UI.

- `KickedPlayer`: The server-side PlayerController to disconnect.
- `KickReason`: Localized FText displayed to the kicked client.

**Blueprint node:** C++ only (commonly wrapped in a BlueprintCallable GameMode helper)

**Gotcha:** KickPlayer returns false if the target is the local listen-server host.

```cpp
if (AGameSession* Session = GetWorld()->GetAuthGameMode()->GameSession)
{
    Session->KickPlayer(IdlePC, NSLOCTEXT("Session", "AFK", "Disconnected due to inactivity."));
}
```

### AtCapacity

```cpp
virtual bool AtCapacity(bool bSpectator)
```

Returns true if the server has reached MaxPlayers (or MaxSpectators when bSpectator is true).

- `bSpectator`: True to check spectator capacity instead of active player capacity.

**Blueprint node:** C++ only

**Gotcha:** Check AtCapacity(false) before advertising open slots in a server browser or lobby.

```cpp
const bool bCanJoin = GameSession && !GameSession->AtCapacity(false);
```

### RegisterPlayer

```cpp
virtual void RegisterPlayer(APlayerController* NewPlayer, const FUniqueNetIdRepl& UniqueId, bool bWasFromInvite)
```

Registers a newly joined player's UniqueNetId with the online session backend.

- `NewPlayer`: The newly joined PlayerController.
- `UniqueId`: Platform/EOS unique player identifier.
- `bWasFromInvite`: Whether the player joined via a platform invite.

**Blueprint node:** C++ only

**Gotcha:** Pair with UnregisterPlayer() on logout so online session player counts stay accurate.

```cpp
void AMyGameSession::RegisterPlayer(
    APlayerController* NewPlayer, const FUniqueNetIdRepl& UniqueId, bool bWasFromInvite)
{
    Super::RegisterPlayer(NewPlayer, UniqueId, bWasFromInvite);
    UE_LOG(LogTemp, Log, TEXT("Registered %s in session %s"), *NewPlayer->GetName(), *SessionName.ToString());
}
```
