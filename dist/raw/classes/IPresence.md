# IPresence — Unreal Engine 5.9 Class Reference

> Online Services v2 interface for querying and updating a user's online presence.

- **Module:** `OnlineServicesInterface` (`PublicDependencyModuleNames.Add("OnlineServicesInterface");`)
- **Include:** `#include "Online/Presence.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IPresence/

## Overview

UE::Online::IPresence reports online status and joinability. QueryPresence fetches presence, UpdatePresence publishes the local user's presence, and GetCachedPresence reads a previous query. The page name is URL-safe IPresence.

**When to use:** Use IPresence to show online status or joinability. Use ISocial to get the friends list itself.

## Core Functions

### QueryPresence

```cpp
TOnlineAsyncOpHandle<FQueryPresence> QueryPresence(FQueryPresence::Params&& Params)
```

Queries presence asynchronously.

- `Params (FQueryPresence::Params&&)`: Local user and target account.

**Blueprint node:** C++ only

**Gotcha:** Read cached presence after the query completes.

```cpp
#include "Online/Presence.h"

Presence->QueryPresence(MoveTemp(QueryParams));
```

### UpdatePresence

```cpp
TOnlineAsyncOpHandle<FUpdatePresence> UpdatePresence(FUpdatePresence::Params&& Params)
```

Updates the local user's presence asynchronously.

- `Params (FUpdatePresence::Params&&)`: Presence values to publish.

**Blueprint node:** C++ only

**Gotcha:** Partial updates use PartialUpdatePresence.

```cpp
Presence->UpdatePresence(MoveTemp(UpdateParams));
```

### GetCachedPresence

```cpp
TOnlineResult<FGetCachedPresence> GetCachedPresence(FGetCachedPresence::Params&& Params)
```

Returns previously queried presence.

- `Params (FGetCachedPresence::Params&&)`: User whose cached presence to read.

**Blueprint node:** C++ only

**Gotcha:** This fails if presence has not been queried.

```cpp
auto Cached = Presence->GetCachedPresence(MoveTemp(CacheParams));
```
