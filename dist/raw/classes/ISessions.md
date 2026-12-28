# ISessions — Unreal Engine 5.9 Class Reference

> Online Services v2 interface for creating, finding, joining, and updating online sessions, including matchmaking.

- **Module:** `OnlineServicesInterface` (`PublicDependencyModuleNames.Add("OnlineServicesInterface");`)
- **Include:** `#include "Online/Sessions.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ISessions/

## Overview

UE::Online::ISessions is the sessions interface in Online Services v2. It creates and finds sessions, joins and leaves them, sends invites, and can start matchmaking. It is separate from the older Online Subsystem session interface. The page name is URL-safe ISessions.

**When to use:** Use ISessions for session-based online matches in Online Services v2. Use ILobbies when the flow is lobby-based.

## Core Functions

### CreateSession

```cpp
TOnlineAsyncOpHandle<FCreateSession> CreateSession(FCreateSession::Params&& Params)
```

Creates a session asynchronously.

- `Params (FCreateSession::Params&&)`: Session creation settings.

**Blueprint node:** C++ only

**Gotcha:** Later calls identify the session by the name or id returned by the service.

```cpp
#include "Online/Sessions.h"

Sessions->CreateSession(MoveTemp(CreateParams));
```

### FindSessions

```cpp
TOnlineAsyncOpHandle<FFindSessions> FindSessions(FFindSessions::Params&& Params)
```

Finds sessions asynchronously.

- `Params (FFindSessions::Params&&)`: Search parameters.

**Blueprint node:** C++ only

**Gotcha:** Read results after the operation completes.

```cpp
Sessions->FindSessions(MoveTemp(FindParams));
```

### JoinSession

```cpp
TOnlineAsyncOpHandle<FJoinSession> JoinSession(FJoinSession::Params&& Params)
```

Joins a session asynchronously.

- `Params (FJoinSession::Params&&)`: Session join parameters.

**Blueprint node:** C++ only

**Gotcha:** Joining a session does not by itself travel the player to the host.

```cpp
Sessions->JoinSession(MoveTemp(JoinParams));
```

### StartMatchmaking

```cpp
TOnlineAsyncOpHandle<FStartMatchmaking> StartMatchmaking(FStartMatchmaking::Params&& Params)
```

Starts matchmaking asynchronously.

- `Params (FStartMatchmaking::Params&&)`: Matchmaking parameters.

**Blueprint node:** C++ only

**Gotcha:** Provider support for matchmaking varies.

```cpp
Sessions->StartMatchmaking(MoveTemp(MatchmakingParams));
```
