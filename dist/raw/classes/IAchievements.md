# IAchievements — Unreal Engine 5.9 Class Reference

> Online Services v2 interface for querying achievement definitions and unlocking achievements.

- **Module:** `OnlineServicesInterface` (`PublicDependencyModuleNames.Add("OnlineServicesInterface");`)
- **Include:** `#include "Online/Achievements.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IAchievements/

## Overview

UE::Online::IAchievements queries achievement definitions and player achievement state, and unlocks achievements. The page name is URL-safe IAchievements.

**When to use:** Use IAchievements for service achievements. Use IStats for numeric stats that are not achievements.

## Core Functions

### QueryAchievementDefinitions

```cpp
TOnlineAsyncOpHandle<FQueryAchievementDefinitions> QueryAchievementDefinitions(FQueryAchievementDefinitions::Params&& Params)
```

Queries achievement definitions asynchronously.

- `Params (FQueryAchievementDefinitions::Params&&)`: Query parameters.

**Blueprint node:** C++ only

**Gotcha:** Definitions describe achievements; states describe player progress.

```cpp
#include "Online/Achievements.h"

Achievements->QueryAchievementDefinitions(MoveTemp(DefParams));
```

### QueryAchievementStates

```cpp
TOnlineAsyncOpHandle<FQueryAchievementStates> QueryAchievementStates(FQueryAchievementStates::Params&& Params)
```

Queries achievement states asynchronously.

- `Params (FQueryAchievementStates::Params&&)`: User to query.

**Blueprint node:** C++ only

**Gotcha:** Query states before reading them with GetAchievementState.

```cpp
Achievements->QueryAchievementStates(MoveTemp(StateParams));
```

### UnlockAchievements

```cpp
TOnlineAsyncOpHandle<FUnlockAchievements> UnlockAchievements(FUnlockAchievements::Params&& Params)
```

Unlocks achievements asynchronously.

- `Params (FUnlockAchievements::Params&&)`: Achievement ids to unlock.

**Blueprint node:** C++ only

**Gotcha:** Check the completion result to see whether the service accepted the unlock.

```cpp
Achievements->UnlockAchievements(MoveTemp(UnlockParams));
```
