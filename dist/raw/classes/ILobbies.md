# ILobbies — Unreal Engine 5.9 Class Reference

> Online Services v2 interface for creating, finding, joining, and leaving lobbies.

- **Module:** `OnlineServicesInterface` (`PublicDependencyModuleNames.Add("OnlineServicesInterface");`)
- **Include:** `#include "Online/Lobbies.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ILobbies/

## Overview

UE::Online::ILobbies manages lobbies, which group players before or during a match. CreateLobby, FindLobbies, JoinLobby, and LeaveLobby are asynchronous. Lobby attributes can be modified, and events such as OnLobbyMemberJoined report changes. The page name is URL-safe ILobbies.

**When to use:** Use ILobbies for party and pre-game lobby flow in Online Services v2. Use ISessions when the provider flow is session-based.

## Core Functions

### CreateLobby

```cpp
TOnlineAsyncOpHandle<FCreateLobby> CreateLobby(FCreateLobby::Params&& Params)
```

Creates a lobby asynchronously.

- `Params (FCreateLobby::Params&&)`: Lobby creation parameters.

**Blueprint node:** C++ only

**Gotcha:** The local user must be logged in.

```cpp
#include "Online/Lobbies.h"

UE::Online::FCreateLobby::Params Params;
Params.LocalAccountId = AccountId;
Lobbies->CreateLobby(MoveTemp(Params));
```

### FindLobbies

```cpp
TOnlineAsyncOpHandle<FFindLobbies> FindLobbies(FFindLobbies::Params&& Params)
```

Searches for lobbies asynchronously.

- `Params (FFindLobbies::Params&&)`: Search filters.

**Blueprint node:** C++ only

**Gotcha:** Results arrive when the operation completes.

```cpp
Lobbies->FindLobbies(MoveTemp(FindParams));
```

### JoinLobby

```cpp
TOnlineAsyncOpHandle<FJoinLobby> JoinLobby(FJoinLobby::Params&& Params)
```

Joins a lobby asynchronously.

- `Params (FJoinLobby::Params&&)`: Lobby to join and the local user.

**Blueprint node:** C++ only

**Gotcha:** Joining can fail if the lobby is full or closed.

```cpp
Lobbies->JoinLobby(MoveTemp(JoinParams));
```

### LeaveLobby

```cpp
TOnlineAsyncOpHandle<FLeaveLobby> LeaveLobby(FLeaveLobby::Params&& Params)
```

Leaves a lobby asynchronously.

- `Params (FLeaveLobby::Params&&)`: Lobby to leave.

**Blueprint node:** C++ only

**Gotcha:** Handle the completion result before assuming the local user has left.

```cpp
Lobbies->LeaveLobby(MoveTemp(LeaveParams));
```
