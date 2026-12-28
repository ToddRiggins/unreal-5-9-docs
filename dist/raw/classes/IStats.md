# IStats — Unreal Engine 5.9 Class Reference

> Online Services v2 interface for querying and updating player stats.

- **Module:** `OnlineServicesInterface` (`PublicDependencyModuleNames.Add("OnlineServicesInterface");`)
- **Include:** `#include "Online/Stats.h"`
- **Category:** Online Services v2, Matchmaking & Platform Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IStats/

## Overview

UE::Online::IStats reads and writes online stats. QueryStats fetches stats, UpdateStats writes changes, and GetCachedStats returns previously queried stats. The page name is URL-safe IStats.

**When to use:** Use IStats for online player statistics. Use IAchievements for achievement unlocks.

## Core Functions

### QueryStats

```cpp
TOnlineAsyncOpHandle<FQueryStats> QueryStats(FQueryStats::Params&& Params)
```

Queries stats asynchronously.

- `Params (FQueryStats::Params&&)`: User and stats to query.

**Blueprint node:** C++ only

**Gotcha:** Query stats before reading them from the cache.

```cpp
#include "Online/Stats.h"

Stats->QueryStats(MoveTemp(QueryParams));
```

### UpdateStats

```cpp
TOnlineAsyncOpHandle<FUpdateStats> UpdateStats(FUpdateStats::Params&& Params)
```

Updates stats asynchronously.

- `Params (FUpdateStats::Params&&)`: Stat updates to send.

**Blueprint node:** C++ only

**Gotcha:** The service can reject an update.

```cpp
Stats->UpdateStats(MoveTemp(UpdateParams));
```

### GetCachedStats

```cpp
TOnlineResult<FGetCachedStats> GetCachedStats(FGetCachedStats::Params&& Params) const
```

Returns stats that were already queried.

- `Params (FGetCachedStats::Params&&)`: User whose cached stats to read.

**Blueprint node:** C++ only

**Gotcha:** This fails if the stats have not been queried yet.

```cpp
auto Cached = Stats->GetCachedStats(MoveTemp(CacheParams));
```
