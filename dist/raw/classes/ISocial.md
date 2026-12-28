# ISocial — Unreal Engine 5.9 Class Reference

> Online Services v2 interface for friends lists, friend invites, and blocked users.

- **Module:** `OnlineServicesInterface` (`PublicDependencyModuleNames.Add("OnlineServicesInterface");`)
- **Include:** `#include "Online/Social.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ISocial/

## Overview

UE::Online::ISocial is the friends and social relationships interface in Online Services v2. UE 5.9 does not define a UE::Online::IFriends interface; friends are handled by ISocial, which is why this page fills that slot. QueryFriends refreshes the list, GetFriends reads the cached list, and SendFriendInvite sends an invite.

**When to use:** Use ISocial for friends and blocked users. Use IPresence for the online status of those users.

## Core Functions

### QueryFriends

```cpp
TOnlineAsyncOpHandle<FQueryFriends> QueryFriends(FQueryFriends::Params&& Params)
```

Queries the friends list asynchronously.

- `Params (FQueryFriends::Params&&)`: Local user whose friends to query.

**Blueprint node:** C++ only

**Gotcha:** Query friends before reading the cached list.

```cpp
#include "Online/Social.h"

Social->QueryFriends(MoveTemp(QueryParams));
```

### GetFriends

```cpp
TOnlineResult<FGetFriends> GetFriends(FGetFriends::Params&& Params)
```

Returns the previously queried friends list.

- `Params (FGetFriends::Params&&)`: Local user.

**Blueprint node:** C++ only

**Gotcha:** The call fails if the friends list has not been queried.

```cpp
auto Friends = Social->GetFriends(MoveTemp(GetParams));
```

### SendFriendInvite

```cpp
TOnlineAsyncOpHandle<FSendFriendInvite> SendFriendInvite(FSendFriendInvite::Params&& Params)
```

Sends a friend invite asynchronously.

- `Params (FSendFriendInvite::Params&&)`: Target user.

**Blueprint node:** C++ only

**Gotcha:** The other user must accept the invite.

```cpp
Social->SendFriendInvite(MoveTemp(InviteParams));
```
