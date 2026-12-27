# UEnvQueryManager — Unreal Engine 5.9 Class Reference

> World-level Environment Query System (EQS) scheduler that executes spatial AI queries asynchronously with time-slicing.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "EnvironmentQuery/EnvQueryManager.h"`
- **Category:** AI EQS, Smart Objects & Nav Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnvQueryManager/

## Overview

UEnvQueryManager runs UEnvQuery assets (find cover, find flanking position, pick best firing spot, locate nearest health pack) across multiple frames using a per-tick time budget so dozens of AI agents can evaluate hundreds of candidate locations without spiking frame time. Add "AIModule" to Build.cs.

**When to use:** Use UEnvQueryManager in C++ whenever an AI controller, StateTree task, or squad manager needs to run an EQS query and receive scored results asynchronously.

## Key Properties

- `MaxAllowedTestingTime` (`float`): Per-frame CPU time slice (seconds) shared across all active EQS queries.
- `bTestQueriesUsingBreadth` (`bool`): Runs one step of each queued query in round-robin order instead of finishing one query completely first.

## Key Lifecycle Events

- `Tick(float DeltaTime)`: Advances active EQS queries within the configured time-slicing budget.

## Core Functions

### GetCurrent

```cpp
static UEnvQueryManager* GetCurrent(UObject* WorldContextObject)
```

Returns the active UEnvQueryManager for the current world.

- `WorldContextObject`: Any UObject with access to the world (e.g. this on an Actor or AIController).

**Blueprint node:** C++ only

**Gotcha:** Can return nullptr in worlds without an AISystem (such as menu maps); always null-check.

```cpp
UEnvQueryManager* EQSManager = UEnvQueryManager::GetCurrent(this);
```

### RunQuery

```cpp
int32 RunQuery(const FEnvQueryRequest& Request, EEnvQueryRunMode::Type RunMode, FQueryFinishedSignature const& FinishDelegate)
```

Queues an asynchronous EQS query and invokes FinishDelegate with the scored result items when complete.

- `Request`: FEnvQueryRequest specifying the UEnvQuery asset, querier UObject, and optional named params.
- `RunMode`: SingleResult, RandomBest5Pct, RandomBest25Pct, or AllMatching.
- `FinishDelegate`: Callback receiving TSharedPtr<FEnvQueryResult>.

**Blueprint node:** Run EQS Query

**Gotcha:** Use RandomBest5Pct or RandomBest25Pct instead of SingleResult for squad cover so multiple enemies do not all sprint to the exact same corner.

```cpp
FEnvQueryRequest Request(FindCoverQuery, GetPawn());
Request.SetFloatParam(TEXT("SearchRadius"), 1500.f);
Request.Execute(EEnvQueryRunMode::RandomBest5Pct, this, &AMyAIController::OnCoverQueryFinished);

void AMyAIController::OnCoverQueryFinished(TSharedPtr<FEnvQueryResult> Result)
{
    if (Result.IsValid() && Result->IsSuccessful())
    {
        MoveToLocation(Result->GetItemAsLocation(0));
    }
}
```

### AbortQuery

```cpp
bool AbortQuery(int32 RequestID)
```

Cancels an in-flight EQS query by its RequestID so its finish callback will not fire.

- `RequestID`: Integer ID returned by RunQuery() or FEnvQueryRequest::Execute().

**Blueprint node:** C++ only

**Gotcha:** Always abort pending queries if your AI dies or switches combat state to prevent stale movement commands.

```cpp
if (ActiveEQSRequestId != INDEX_NONE)
{
    if (UEnvQueryManager* Mgr = UEnvQueryManager::GetCurrent(this))
    {
        Mgr->AbortQuery(ActiveEQSRequestId);
    }
    ActiveEQSRequestId = INDEX_NONE;
}
```

### RunEQSQuery

```cpp
static UEnvQueryInstanceBlueprintWrapper* RunEQSQuery(UObject* WorldContextObject, UEnvQuery* QueryTemplate, UObject* Querier, EEnvQueryRunMode::Type RunMode, TSubclassOf<UEnvQueryInstanceBlueprintWrapper> WrapperClass)
```

Blueprint-friendly static helper that executes an EQS query and returns a wrapper object with OnQueryFinishedEvent.

- `WorldContextObject`: World context object.
- `QueryTemplate`: The UEnvQuery asset to run.
- `Querier`: The AI pawn or actor acting as the query origin.
- `RunMode`: How winning items are selected.
- `WrapperClass`: Optional custom wrapper subclass (can be nullptr for default).

**Blueprint node:** Run EQS Query

**Gotcha:** Bind OnQueryFinishedEvent immediately on the returned wrapper before the next tick.

```cpp
UEnvQueryInstanceBlueprintWrapper* Wrapper = UEnvQueryManager::RunEQSQuery(
    this, FlankQuery, GetPawn(), EEnvQueryRunMode::RandomBest5Pct, nullptr);
```
