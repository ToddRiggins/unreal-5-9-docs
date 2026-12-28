# IAuth — Unreal Engine 5.9 Class Reference

> Online Services v2 interface for login, logout, and login-state checks.

- **Module:** `OnlineServicesInterface` (`PublicDependencyModuleNames.Add("OnlineServicesInterface");`)
- **Include:** `#include "Online/Auth.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IAuth/

## Overview

UE::Online::IAuth handles authentication. Login and Logout are asynchronous and return an async operation handle. IsLoggedIn checks a platform user or an account id. Get this interface from IOnlineServices::GetAuthInterface(). The page name is URL-safe IAuth.

**When to use:** Use IAuth to sign a local player into the online service before lobbies, sessions, or stats calls.

## Core Functions

### Login

```cpp
TOnlineAsyncOpHandle<FAuthLogin> Login(FAuthLogin::Params&& Params)
```

Starts an asynchronous login.

- `Params (FAuthLogin::Params&&)`: Login parameters, including the platform user and credentials.

**Blueprint node:** C++ only

**Gotcha:** Login is not complete when Login returns. Handle the completion callback.

```cpp
#include "Online/Auth.h"

UE::Online::FAuthLogin::Params Params;
Params.PlatformUserId = PlatformUserId;
Auth->Login(MoveTemp(Params));
```

### Logout

```cpp
TOnlineAsyncOpHandle<FAuthLogout> Logout(FAuthLogout::Params&& Params)
```

Starts an asynchronous logout.

- `Params (FAuthLogout::Params&&)`: Logout parameters.

**Blueprint node:** C++ only

**Gotcha:** Other online operations can fail after logout.

```cpp
Auth->Logout(MoveTemp(LogoutParams));
```

### IsLoggedIn

```cpp
bool IsLoggedIn(const FPlatformUserId& PlatformUserId) const
```

Returns whether the platform user is logged in.

- `PlatformUserId (const FPlatformUserId&)`: Local platform user.

**Blueprint node:** C++ only

**Gotcha:** An overload also accepts an account id.

```cpp
if (!Auth->IsLoggedIn(PlatformUserId))
{
    // The local user is not logged in.
}
```
