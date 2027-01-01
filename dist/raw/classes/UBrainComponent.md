# UBrainComponent — Unreal Engine 5.9 Class Reference

> Base component for running, pausing, restarting, and stopping an AI character's decision-making logic.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "BrainComponent.h"`
- **Category:** AI Controllers, Perception Setup & Behavior Tree Assets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBrainComponent/

## Overview

An AI controller stores its active decision-maker in BrainComponent. UBehaviorTreeComponent and UStateTreeComponent both derive from UBrainComponent, so the same pause and stop calls work whether an enemy uses a Behavior Tree or a StateTree. A dialogue trigger, for example, can pause the enemy's brain while the player talks and resume it afterward.

**When to use:** Use UBrainComponent to control an AI brain without depending on its type. Use UBehaviorTreeComponent or UStateTreeComponent for features specific to that decision system.

## Key Properties

- `BlackboardComp` (`TObjectPtr<UBlackboardComponent>`): Protected reference to the blackboard used by this brain. Read it with GetBlackboardComponent().
- `AIOwner` (`TObjectPtr<AAIController>`): Protected reference to the AI controller that owns the brain. Read it with GetAIOwner().
- `AIMessage_MoveFinished` (`static const FName`): Name of the AI message sent when a movement request finishes.
- `AIMessage_RepathFailed` (`static const FName`): Name of the AI message sent when the AI fails to find a new path.
- `AIMessage_QueryFinished` (`static const FName`): Name of the AI message sent when an AI query finishes.

## Core Functions

### StartLogic

```cpp
UFUNCTION(BlueprintCallable, Category = "AI|Logic") virtual void StartLogic()
```

Starts the brain's logic. Does nothing if the brain is already running.

**Blueprint node:** Start Logic

```cpp
#include "AIController.h"
#include "BrainComponent.h"

void StartGuardLogic(AAIController* Guard)
{
    if (UBrainComponent* Brain = Guard ? Guard->GetBrainComponent() : nullptr)
    {
        Brain->StartLogic();
    }
}
```

### PauseLogic

```cpp
virtual void PauseLogic(const FString& Reason)
```

Pauses the AI logic and blackboard updates. The implementation determines the behavior; the base function itself does nothing.

- `Reason`: Text describing why the logic is paused.

**Blueprint node:** C++ only

**Gotcha:** Pausing the brain does not by itself cancel a movement that the character already started. Call StopMovement on the controller if the character should stand still.

```cpp
#include "AIController.h"
#include "BrainComponent.h"

void BeginDialog(AAIController* NPC)
{
    if (UBrainComponent* Brain = NPC ? NPC->GetBrainComponent() : nullptr)
    {
        Brain->PauseLogic(TEXT("Dialog"));
        NPC->StopMovement();
    }
}
```

### ResumeLogic

```cpp
virtual EAILogicResuming::Type ResumeLogic(const FString& Reason)
```

Resumes paused logic. Returns Continue when the child implementation should continue resuming, or RestartedInstead when resuming has already been handled another way.

**Blueprint node:** C++ only

```cpp
#include "AIController.h"
#include "BrainComponent.h"

void EndDialog(AAIController* NPC)
{
    UBrainComponent* Brain = NPC ? NPC->GetBrainComponent() : nullptr;
    if (Brain && Brain->IsPaused())
    {
        Brain->ResumeLogic(TEXT("Dialog ended"));
    }
}
```

### StopLogic

```cpp
UFUNCTION(BlueprintCallable, Category = "AI|Logic") virtual void StopLogic(const FString& Reason)
```

Stops the brain logic that is currently running, such as when an enemy dies or the match ends.

**Blueprint node:** Stop Logic

```cpp
#include "AIController.h"
#include "BrainComponent.h"

void OnEnemyDefeated(AAIController* Enemy)
{
    if (UBrainComponent* Brain = Enemy ? Enemy->GetBrainComponent() : nullptr)
    {
        Brain->StopLogic(TEXT("Defeated"));
        Enemy->StopMovement();
    }
}
```

### RestartLogic

```cpp
UFUNCTION(BlueprintCallable, Category = "AI|Logic") virtual void RestartLogic()
```

Restarts the logic that is running now or that ran previously. If the brain is currently locked, RequestLogicRestartOnUnlock schedules a restart for the next ResumeLogic.

**Blueprint node:** Restart Logic

```cpp
#include "AIController.h"
#include "BrainComponent.h"

void ResetGuardAfterResetRound(AAIController* Guard)
{
    UBrainComponent* Brain = Guard ? Guard->GetBrainComponent() : nullptr;
    if (Brain)
    {
        if (Brain->IsResourceLocked())
        {
            Brain->RequestLogicRestartOnUnlock();
        }
        else
        {
            Brain->RestartLogic();
        }
    }
}
```

### IsRunning

```cpp
UFUNCTION(BlueprintPure, Category = "AI|Logic") virtual bool IsRunning() const
```

Returns whether the brain logic is running. IsPaused separately reports whether it is paused.

**Blueprint node:** Is Running

```cpp
#include "BrainComponent.h"

void LogBrainState(UBrainComponent* Brain)
{
    if (Brain)
    {
        UE_LOG(LogTemp, Log, TEXT("Brain running: %d, paused: %d"), Brain->IsRunning(), Brain->IsPaused());
    }
}
```
