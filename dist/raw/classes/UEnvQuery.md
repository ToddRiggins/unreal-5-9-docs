# UEnvQuery — Unreal Engine 5.9 Class Reference

> Data asset defining an EQS spatial search — combining Generators (points/actors to consider) and Tests (distance, visibility, dot product, navmesh pathing).

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "EnvironmentQuery/EnvQuery.h"`
- **Category:** AI EQS, Smart Objects & Nav Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnvQuery/

## Overview

UEnvQuery is the authored asset you create in the Content Browser (Artificial Intelligence → Environment Query). It pairs one or more Generators (Simple Grid, Donut, Actors of Class, On Circle) with weighted Tests (Trace visibility, Distance to Enemy, PathExists, Dot Product) to score and filter candidate spots or targets for AI.

**When to use:** Reference UEnvQuery* UPROPERTY assets on your AI Controllers, StateTree tasks, or Behavior Tree nodes so designers can iterate on AI spatial reasoning without recompiling C++.

## Key Properties

- `QueryName` (`FName`): Internal identifier for this query asset.
- `Options` (`TArray<TObjectPtr<UEnvQueryOption>>`): Ordered generator + test stacks evaluated by the EQS Manager.

## Core Functions

### GetQueryName

```cpp
FName GetQueryName() const
```

Returns the query's identifier name for logging and Gameplay Debugger display.

**Blueprint node:** C++ only

**Gotcha:** Press apostrophe (') in PIE and enable EQS (key 3) to visualize every candidate sphere and its score live in 3D.

```cpp
UPROPERTY(EditDefaultsOnly, Category = "AI|EQS")
TObjectPtr<UEnvQuery> FindSnipeSpotQuery;

void AMySniperAI::SearchForSnipeSpot()
{
    if (!FindSnipeSpotQuery) return;
    FEnvQueryRequest(FindSnipeSpotQuery, GetPawn())
        .Execute(EEnvQueryRunMode::RandomBest5Pct, this, &AMySniperAI::OnSnipeSpotFound);
}
```

### CollectQueryParams

```cpp
void CollectQueryParams(UObject& Querier, TArray<FAIDynamicParam>& NamedValues) const
```

Collects all designer-exposed named parameters (e.g. SearchRadius, MinDistance) defined inside the query's generators and tests.

- `Querier`: The object running the query.
- `NamedValues`: Output array populated with the query's configurable dynamic parameters.

**Blueprint node:** C++ only

**Gotcha:** Parameter names set via FEnvQueryRequest::SetFloatParam() must match the exact Data Binding names inside the UEnvQuery asset.

```cpp
TArray<FAIDynamicParam> Params;
FindSnipeSpotQuery->CollectQueryParams(*GetPawn(), Params);
for (const FAIDynamicParam& P : Params)
{
    UE_LOG(LogTemp, Log, TEXT("EQS Param: %s"), *P.ParamName.ToString());
}
```
