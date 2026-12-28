# IOnlineServices — Unreal Engine 5.9 Class Reference

> Root Online Services v2 interface. It returns the auth, lobbies, sessions, stats, achievements, social, and presence interfaces.

- **Module:** `OnlineServicesInterface` (`PublicDependencyModuleNames.Add("OnlineServicesInterface");`)
- **Include:** `#include "Online/OnlineServices.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IOnlineServices/

## Overview

IOnlineServices is UE::Online::IOnlineServices, the entry point for Online Services v2. Get the services instance, then ask for a feature interface such as GetAuthInterface() or GetLobbiesInterface(). It is a plain C++ class, not a UObject. The page name is the URL-safe IOnlineServices; code uses the UE::Online namespace. Include Online/OnlineServices.h and add OnlineServicesInterface to Build.cs.

**When to use:** Use Online Services v2 for new online features. The older Online Subsystem is a separate API. Enable the Online Services plugins for the provider you use.

## Core Functions

### GetAuthInterface

```cpp
IAuthPtr GetAuthInterface()
```

Returns the auth interface for login and account queries.

**Blueprint node:** C++ only

**Gotcha:** The pointer can be null if the provider does not implement auth.

```cpp
#include "Online/OnlineServices.h"

UE::Online::IOnlineServicesPtr Services = UE::Online::GetServices();
UE::Online::IAuthPtr Auth = Services.IsValid() ? Services->GetAuthInterface() : nullptr;
```

### GetLobbiesInterface

```cpp
ILobbiesPtr GetLobbiesInterface()
```

Returns the lobbies interface.

**Blueprint node:** C++ only

**Gotcha:** Check the pointer before calling lobby functions.

```cpp
UE::Online::ILobbiesPtr Lobbies = Services->GetLobbiesInterface();
```

### GetServicesProvider

```cpp
EOnlineServices GetServicesProvider()
```

Returns which online provider this instance uses.

**Blueprint node:** C++ only

**Gotcha:** Provider availability depends on plugin configuration.

```cpp
EOnlineServices Provider = Services->GetServicesProvider();
```
