# UStateTreeAIComponent — Unreal Engine 5.9 Class Reference

> StateTree component designed to run on AI controllers, with AI-specific schema support.

- **Module:** `GameplayStateTreeModule` (`PublicDependencyModuleNames.Add("GameplayStateTreeModule");`)
- **Include:** `#include "Components/StateTreeAIComponent.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStateTreeAIComponent/

## Overview

UStateTreeAIComponent extends UStateTreeComponent for AI. It is meant to live on an AAIController and runs StateTree assets that use the AI schema, which provides context such as the AI controller and controlled pawn. It replaces Behavior Tree logic for many AI setups while keeping the component workflow: assign a StateTree, then start logic.

**When to use:** Add UStateTreeAIComponent to an AI controller when you want StateTree-driven AI with access to AI controller context.

## Key Properties

- `StateTreeRef` (`FStateTreeReference`): The StateTree asset (and parameter overrides) to run.
- `bStartLogicAutomatically` (`bool`): Start the tree automatically on begin play.

## Core Functions

### StartLogic

```cpp
virtual void StartLogic()
```

Starts running the assigned StateTree.

**Blueprint node:** Start Logic

**Gotcha:** Assign a StateTree asset first, otherwise nothing runs.

```cpp
#include "Components/StateTreeAIComponent.h"

void AEnemyAIController::OnPossess(APawn* InPawn)
{
    Super::OnPossess(InPawn);
    if (UStateTreeAIComponent* ST = FindComponentByClass<UStateTreeAIComponent>())
    {
        ST->StartLogic();
    }
}
```

### StopLogic

```cpp
virtual void StopLogic(const FString& Reason)
```

Stops the running StateTree.

- `Reason (const FString&)`: Debug reason for stopping.

**Blueprint node:** Stop Logic

**Gotcha:** Stopping exits active states and their tasks.

```cpp
StateTreeAI->StopLogic(TEXT("Stunned"));
```

### SendStateTreeEvent

```cpp
void SendStateTreeEvent(const FStateTreeEvent& Event)
```

Sends an event into the running tree to trigger event-based transitions.

- `Event (const FStateTreeEvent&)`: Event with a gameplay tag and optional payload.

**Blueprint node:** Send StateTree Event

**Gotcha:** The tree must have transitions that listen for the event tag.

```cpp
StateTreeAI->SendStateTreeEvent(FGameplayTag::RequestGameplayTag(TEXT("AI.Event.HeardNoise")));
```
