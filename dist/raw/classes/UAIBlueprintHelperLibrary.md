# UAIBlueprintHelperLibrary — Unreal Engine 5.9 Class Reference

> Static helper functions for spawning AI characters, finding their controllers and Blackboards, reading paths, and starting simple movement.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Blueprint/AIBlueprintHelperLibrary.h"`
- **Category:** AI Movement Requests, Paths & Navigation Areas
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAIBlueprintHelperLibrary/

## Overview

UAIBlueprintHelperLibrary collects common AI operations that are useful from both C++ and Blueprint. A wave spawner can call SpawnAIFromClass to create an enemy and start its Behavior Tree. A minimap can call GetCurrentPathPoints to draw the route an enemy is following. Other helpers retrieve the AI controller from either a Pawn or the controller itself.

**When to use:** Use this library for convenient operations when you only have an actor or a world context. Use AAIController, UPathFollowingComponent, or UNavigationSystemV1 for more detailed control.

## Core Functions

### SpawnAIFromClass

```cpp
static APawn* SpawnAIFromClass(UObject* WorldContextObject, TSubclassOf<APawn> PawnClass, UBehaviorTree* BehaviorTree, FVector Location, FRotator Rotation = FRotator::ZeroRotator, bool bNoCollisionFail = false, AActor* Owner = nullptr)
```

Spawns an AI Pawn and its AI controller, and starts the supplied Behavior Tree if one is provided.

- `WorldContextObject`: Object identifying the world.
- `PawnClass`: Pawn class to spawn.
- `BehaviorTree`: Behavior Tree to run after spawning.
- `Location`: Spawn location.
- `Rotation`: Spawn rotation.
- `bNoCollisionFail`: Controls whether the spawn fails because of collision.
- `Owner`: Optional owner of the spawned Pawn.

**Blueprint node:** Spawn AIFrom Class

**Gotcha:** The Pawn class must have an AI Controller Class set for this function to spawn a controller. Call this on the server in a multiplayer game.

```cpp
#include "Blueprint/AIBlueprintHelperLibrary.h"
#include "BehaviorTree/BehaviorTree.h"

APawn* SpawnEnemy(AActor* Spawner, TSubclassOf<APawn> EnemyClass, UBehaviorTree* Tree)
{
    if (!Spawner || !EnemyClass) return nullptr;
    return UAIBlueprintHelperLibrary::SpawnAIFromClass(
        Spawner, EnemyClass, Tree, Spawner->GetActorLocation(), Spawner->GetActorRotation());
}
```

### GetAIController

```cpp
static AAIController* GetAIController(AActor* ControlledActor)
```

If the actor is a Pawn, returns its controller cast to AAIController. Otherwise, returns the actor itself cast to AAIController.

**Blueprint node:** Get AIController

```cpp
#include "Blueprint/AIBlueprintHelperLibrary.h"
#include "AIController.h"

void StopAnyAI(AActor* Actor)
{
    if (AAIController* AIController = Actor ? UAIBlueprintHelperLibrary::GetAIController(Actor) : nullptr)
    {
        AIController->StopMovement();
    }
}
```

### GetBlackboard

```cpp
static UBlackboardComponent* GetBlackboard(AActor* Target)
```

Returns the Blackboard component associated with the target actor.

**Blueprint node:** Get Blackboard

```cpp
#include "Blueprint/AIBlueprintHelperLibrary.h"
#include "BehaviorTree/BlackboardComponent.h"

void AssignTarget(AActor* Enemy, AActor* Player)
{
    if (UBlackboardComponent* Blackboard = Enemy ? UAIBlueprintHelperLibrary::GetBlackboard(Enemy) : nullptr)
    {
        Blackboard->SetValueAsObject(TEXT("TargetActor"), Player);
    }
}
```

### SimpleMoveToLocation

```cpp
static void SimpleMoveToLocation(AController* Controller, const FVector& Goal)
```

Starts a simple movement to a world location. SimpleMoveToActor performs the equivalent movement toward an actor.

**Blueprint node:** Simple Move to Location

**Gotcha:** Use FAIMoveRequest when you need to set an acceptance radius, a navigation filter, or partial-path behavior.

```cpp
#include "Blueprint/AIBlueprintHelperLibrary.h"

void GoToAlarm(AController* Controller, const FVector& AlarmLocation)
{
    if (Controller)
    {
        UAIBlueprintHelperLibrary::SimpleMoveToLocation(Controller, AlarmLocation);
    }
}
```

### GetCurrentPathPoints

```cpp
static const TArray<FVector> GetCurrentPathPoints(AController* Controller)
```

Returns the points of the path that the controller is currently following.

**Blueprint node:** Get Current Path Points

```cpp
#include "Blueprint/AIBlueprintHelperLibrary.h"

void LogCurrentRoute(AController* Controller)
{
    if (!Controller) return;
    const TArray<FVector> Points = UAIBlueprintHelperLibrary::GetCurrentPathPoints(Controller);
    const int32 Index = UAIBlueprintHelperLibrary::GetCurrentPathIndex(Controller);
    UE_LOG(LogTemp, Log, TEXT("Route has %d points; current index %d"), Points.Num(), Index);
}
```

### GetCurrentPath

```cpp
static UNavigationPath* GetCurrentPath(AController* Controller)
```

Returns a new UObject that is a copy of the path currently used by the controller.

**Blueprint node:** Get Current Path

**Gotcha:** Changing the returned copy does not change the path the agent follows. Use GetCurrentPathPoints if you only need the points.

```cpp
#include "Blueprint/AIBlueprintHelperLibrary.h"
#include "NavigationPath.h"

double GetCurrentRouteLength(AController* Controller)
{
    UNavigationPath* Path = Controller ? UAIBlueprintHelperLibrary::GetCurrentPath(Controller) : nullptr;
    return Path && Path->IsValid() ? Path->GetPathLength() : 0.0;
}
```

### SendAIMessage

```cpp
static void SendAIMessage(APawn* Target, FName Message, UObject* MessageSource, bool bSuccess = true)
```

Sends a named AI message to the target Pawn, for example to tell a waiting task that an animation or interaction has finished.

**Blueprint node:** Send AIMessage

```cpp
#include "Blueprint/AIBlueprintHelperLibrary.h"

void NotifyDoorOpened(APawn* Enemy, UObject* Door)
{
    if (Enemy)
    {
        UAIBlueprintHelperLibrary::SendAIMessage(Enemy, TEXT("DoorOpened"), Door, true);
    }
}
```
