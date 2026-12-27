# UEnvQueryInstanceBlueprintWrapper — Unreal Engine 5.9 Class Reference

> Blueprint-accessible handle for a running EQS query — exposing named parameter setters, finish delegates, and scored location/actor getters.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "EnvironmentQuery/EnvQueryInstanceBlueprintWrapper.h"`
- **Category:** AI EQS, Smart Objects & Nav Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnvQueryInstanceBlueprintWrapper/

## Overview

UEnvQueryInstanceBlueprintWrapper bridges C++ EQS execution to Blueprints and hybrid C++/BP AI logic. Returned by UEnvQueryManager::RunEQSQuery(), it lets you set dynamic query parameters, bind OnQueryFinishedEvent, and read back winning locations, actors, and individual item scores.

**When to use:** Use UEnvQueryInstanceBlueprintWrapper when driving EQS queries from Blueprints, StateTree Blueprint tasks, or C++ classes that expose Blueprint-bindable EQS callbacks.

## Key Properties

- `OnQueryFinishedEvent` (`FEQSQueryDoneSignature`): Dynamic multicast delegate broadcast when the query completes or fails.
- `QueryID` (`int32`): Unique runtime ID assigned by UEnvQueryManager.

## Key Lifecycle Events

- `OnQueryFinishedEvent`: Fires with (QueryInstance, QueryStatus) once scoring finishes.

## Core Functions

### SetNamedParam

```cpp
void SetNamedParam(FName ParamName, float Value)
```

Overrides a named dynamic float parameter inside the query before execution completes.

- `ParamName`: Exact parameter name bound inside the EQS asset.
- `Value`: Float value to inject.

**Blueprint node:** Set Named Param

**Gotcha:** Call SetNamedParam() immediately after RunEQSQuery() on the same frame before the EQS Manager ticks the query.

```cpp
if (UEnvQueryInstanceBlueprintWrapper* Query = UEnvQueryManager::RunEQSQuery(
        this, PatrolPointQuery, GetPawn(), EEnvQueryRunMode::RandomBest25Pct, nullptr))
{
    Query->SetNamedParam(TEXT("MaxRadius"), 2500.f);
    Query->GetOnQueryFinishedEvent().AddDynamic(this, &AMyGuardAI::HandleEQSFinished);
}
```

### GetQueryResultsAsLocations

```cpp
bool GetQueryResultsAsLocations(TArray<FVector>& ResultLocations) const
```

Extracts the winning candidate items as world-space FVector locations (sorted best-first).

- `ResultLocations`: Output array of world locations.

**Blueprint node:** Get Query Results as Locations

**Gotcha:** Returns false if the query failed or returned 0 valid items; always check the boolean return before indexing ResultLocations[0].

```cpp
void AMyGuardAI::HandleEQSFinished(UEnvQueryInstanceBlueprintWrapper* QueryInstance, EEnvQueryStatus::Type QueryStatus)
{
    TArray<FVector> Locations;
    if (QueryStatus == EEnvQueryStatus::Success && QueryInstance->GetQueryResultsAsLocations(Locations))
    {
        MoveToLocation(Locations[0]);
    }
}
```

### GetQueryResultsAsActors

```cpp
bool GetQueryResultsAsActors(TArray<AActor*>& ResultActors) const
```

Extracts winning candidate items as AActor pointers (for actor-based generators like ActorsOfClass).

- `ResultActors`: Output array of scored actors.

**Blueprint node:** Get Query Results as Actors

**Gotcha:** Only succeeds when the EQS Generator outputs Actor items rather than Point items.

```cpp
TArray<AActor*> Pickups;
if (QueryInstance->GetQueryResultsAsActors(Pickups) && Pickups.Num() > 0)
{
    TargetPickup = Pickups[0];
}
```

### GetItemScore

```cpp
float GetItemScore(int32 ItemIndex) const
```

Returns the normalized final score (0.0–1.0) of a specific result item.

- `ItemIndex`: Index into the results array (0 = highest-scoring item).

**Blueprint node:** Get Item Score

**Gotcha:** Useful for rejecting low-confidence cover spots (e.g. score < 0.35) and falling back to an offensive behavior.

```cpp
if (QueryInstance->GetItemScore(0) >= 0.4f)
{
    MoveToLocation(Locations[0]);
}
```
