# UAITask_MoveTo — Unreal Engine 5.9 Class Reference

> Asynchronous AI task that moves a character to a location or actor and reports when the movement finishes.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Tasks/AITask_MoveTo.h"`
- **Category:** AI Movement Requests, Paths & Navigation Areas
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAITask_MoveTo/

## Overview

UAITask_MoveTo wraps an AI movement request as a gameplay task. It tries to start the move, handles retries, and broadcasts completion through delegates. Use it when a scripted action should continue after movement ends, for example making a companion walk to a lever and then pull it. Continuous goal tracking repeatedly restarts movement toward an actor.

**When to use:** Use UAITask_MoveTo when you want a task object and completion notification. Use AAIController::MoveTo with FAIMoveRequest for a direct movement request, or the Move To task inside a Behavior Tree.

## Key Properties

- `OnMoveTaskFinished` (`FMoveTaskFinishedSignature`): Native multicast delegate reporting the movement result and the AI controller.
- `OnMoveFinished` (`FMoveTaskCompletedSignature`): Protected dynamic delegate broadcast when the move completes.
- `OnRequestFailed` (`FGenericGameplayTaskDelegate`): Protected dynamic delegate for a failed request.
- `MoveRequest` (`FAIMoveRequest`): Protected movement request used by the task.
- `MoveResult` (`TEnumAsByte<EPathFollowingResult::Type>`): Protected result of the movement. Read it with GetMoveResult().
- `MoveRetryTimerHandle` (`FTimerHandle`): Protected timer handle for retrying the movement.

## Core Functions

### AIMoveTo

```cpp
static UAITask_MoveTo* AIMoveTo(AAIController* Controller, FVector GoalLocation, AActor* GoalActor = nullptr, float AcceptanceRadius = -1.f, EAIOptionFlag::Type StopOnOverlap = EAIOptionFlag::Default, EAIOptionFlag::Type AcceptPartialPath = EAIOptionFlag::Default, bool bUsePathfinding = true, bool bLockAILogic = true, bool bUseContinuousGoalTracking = false, EAIOptionFlag::Type ProjectGoalOnNavigation = EAIOptionFlag::Default, EAIOptionFlag::Type RequireNavigableEndLocation = EAIOptionFlag::Default)
```

Creates a movement task toward a location or, if GoalActor is supplied, toward an actor.

- `Controller`: AI controller that performs the move.
- `GoalLocation`: Destination when moving to a location.
- `GoalActor`: Optional actor to follow.
- `AcceptanceRadius`: Distance at which the move is considered complete.

**Blueprint node:** Move To Location or Actor

**Gotcha:** The AIMoveTo function is marked BlueprintInternalUseOnly; the Blueprint graph exposes it through the Move To Location or Actor node. By default bLockAILogic is true.

```cpp
#include "Tasks/AITask_MoveTo.h"
#include "AIController.h"

UAITask_MoveTo* StartQuestMove(AAIController* Companion, AActor* Lever)
{
    if (!Companion || !Lever) return nullptr;
    UAITask_MoveTo* Task = UAITask_MoveTo::AIMoveTo(
        Companion, Lever->GetActorLocation(), Lever, 80.f);
    if (Task)
    {
        Task->ReadyForActivation();
    }
    return Task;
}
```

### SetContinuousGoalTracking

```cpp
void SetContinuousGoalTracking(bool bEnable)
```

Makes the task keep restarting movement toward its goal actor. In this mode, only a pathfinding failure or an external cancellation can stop the task.

**Blueprint node:** C++ only

```cpp
#include "Tasks/AITask_MoveTo.h"

void KeepFollowingLeader(UAITask_MoveTo* Task, bool bEnable)
{
    if (Task)
    {
        Task->SetContinuousGoalTracking(bEnable);
    }
}
```

### GetMoveRequestRef

```cpp
FAIMoveRequest& GetMoveRequestRef()
```

Returns a reference to the task's movement request so it can be customized before the move starts.

**Blueprint node:** C++ only

**Gotcha:** Make all changes to the move request before the task performs the move.

```cpp
#include "Tasks/AITask_MoveTo.h"

void PrepareStrafingMove(UAITask_MoveTo* Task, AAIController* Controller, const AActor* Target)
{
    if (!Task || !Controller || !Target) return;
    Task->SetUp(Controller, FAIMoveRequest(Target));
    Task->GetMoveRequestRef().SetCanStrafe(true).SetAcceptanceRadius(300.f);
}
```

### WasMoveSuccessful

```cpp
bool WasMoveSuccessful() const
```

Returns true if the movement result is EPathFollowingResult::Success.

**Blueprint node:** C++ only

```cpp
#include "Tasks/AITask_MoveTo.h"

bool CanUseLever(const UAITask_MoveTo* Task)
{
    return Task && Task->WasMoveSuccessful();
}
```

### WasMovePartial

```cpp
bool WasMovePartial() const
```

Returns true if the task has a path and that path is partial.

**Blueprint node:** C++ only

```cpp
#include "Tasks/AITask_MoveTo.h"

void LogPartialMove(const UAITask_MoveTo* Task)
{
    if (Task && Task->WasMovePartial())
    {
        UE_LOG(LogTemp, Warning, TEXT("The AI used a partial path."));
    }
}
```
