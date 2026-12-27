# AAIController — Unreal Engine 5.9 Class Reference

> The AI "brain" controller that possesses an APawn or ACharacter, issues NavMesh movement requests, manages focus, and runs Behavior Trees or StateTrees.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "AIController.h"`
- **Category:** AI & Navigation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AAIController/

## Overview

Just as APlayerController translates human input into Pawn commands, AAIController drives autonomous NPCs on the server. It owns a UPathFollowingComponent for NavMesh movement, optionally owns a UAIPerceptionComponent for sight/hearing, and launches either a Behavior Tree (RunBehaviorTree) or a UStateTreeComponent.

**When to use:** Subclass AAIController for enemies, companions, villagers, and autonomous vehicles. Set your Pawn's AIControllerClass property to your subclass and AutoPossessAI to PlacedInWorldOrSpawned.

## Key Properties

- `BrainComponent` (`TObjectPtr<UBrainComponent>`): Active decision-making component (UBehaviorTreeComponent or UStateTreeComponent).
- `Blackboard` (`TObjectPtr<UBlackboardComponent>`): Shared key-value memory used by Behavior Trees.
- `PerceptionComponent` (`TObjectPtr<UAIPerceptionComponent>`): Optional sight/hearing/damage perception component.

## Key Lifecycle Events

- `OnPossess(APawn* InPawn)`: Runs on the server when the controller takes over a Pawn. Start your Behavior Tree or StateTree here.
- `OnMoveCompleted(FAIRequestID RequestID, const FPathFollowingResult& Result)`: Runs when a MoveToActor/MoveToLocation finishes, fails, or is aborted.

## Core Functions

### MoveToActor

```cpp
EPathFollowingRequestResult::Type MoveToActor(AActor* Goal, float AcceptanceRadius = -1, bool bStopOnOverlap = true, bool bUsePathfinding = true, bool bCanStrafe = true, TSubclassOf<UNavigationQueryFilter> FilterClass = nullptr, bool bAllowPartialPath = true)
```

Requests NavMesh pathfinding to continuously chase a moving target Actor until within AcceptanceRadius.

- `Goal`: Target Actor to follow (path automatically repaths as Goal moves).
- `AcceptanceRadius`: Distance in cm at which arrival succeeds (-1 uses default).
- `bStopOnOverlap`: Adds Pawn + Goal capsule radii to the acceptance threshold.
- `bUsePathfinding`: True to follow the NavMesh; false to walk in a straight line.
- `bAllowPartialPath`: Walk as close as possible if Goal is unreachable.

**Blueprint node:** AI MoveTo / Move to Actor

**Gotcha:** Ensure a NavMeshBoundsVolume covers the level and press P in the editor to confirm green walkable navmesh exists, otherwise MoveToActor returns Failed immediately.

```cpp
void AEnemyAIController::ChaseTarget(AActor* TargetActor)
{
    if (!TargetActor) return;
    const EPathFollowingRequestResult::Type Result = MoveToActor(
        TargetActor,
        /*AcceptanceRadius=*/120.f,
        /*bStopOnOverlap=*/true);
    if (Result == EPathFollowingRequestResult::Failed)
    {
        UE_LOG(LogTemp, Warning, TEXT("Enemy could not find path to %s"), *TargetActor->GetName());
    }
}
```

### MoveToLocation

```cpp
EPathFollowingRequestResult::Type MoveToLocation(const FVector& Dest, float AcceptanceRadius = -1, bool bStopOnOverlap = true, bool bUsePathfinding = true, bool bProjectDestinationToNavigation = false, bool bCanStrafe = true, TSubclassOf<UNavigationQueryFilter> FilterClass = nullptr, bool bAllowPartialPath = true)
```

Moves the possessed Pawn along the NavMesh to a fixed world-space coordinate.

- `Dest`: World-space target coordinate in centimeters.
- `AcceptanceRadius`: Arrival distance threshold in cm.
- `bProjectDestinationToNavigation`: Projects slightly off-mesh points onto the nearest walkable NavMesh polygon.

**Blueprint node:** Move to Location

**Gotcha:** Set bProjectDestinationToNavigation = true when moving to patrol points or cover spots that might sit slightly above or below the floor.

```cpp
MoveToLocation(HeardSoundLocation, /*AcceptanceRadius=*/75.f, true, true, /*bProject=*/true);
```

### RunBehaviorTree

```cpp
virtual bool RunBehaviorTree(UBehaviorTree* BTAsset)
```

Initializes the Blackboard (if the tree references one) and starts executing the given Behavior Tree asset.

- `BTAsset`: UBehaviorTree asset to run on this AIController.

**Blueprint node:** Run Behavior Tree

**Gotcha:** Call RunBehaviorTree inside OnPossess(), not BeginPlay(), because the Pawn may not be possessed yet during BeginPlay().

```cpp
void AEnemyAIController::OnPossess(APawn* InPawn)
{
    Super::OnPossess(InPawn);
    if (BehaviorTreeAsset)
    {
        RunBehaviorTree(BehaviorTreeAsset);
    }
}
```

### SetFocus / ClearFocus

```cpp
virtual void SetFocus(AActor* NewFocus, EAIFocusPriority::Type InPriority = EAIFocusPriority::Gameplay)
```

Rotates the AI Pawn to look at a target Actor (ideal for strafing while aiming at the player) until ClearFocus is called.

- `NewFocus`: Actor the AI should face.
- `InPriority`: Priority lane (Default, Move, Gameplay) so combat focus overrides movement facing.

**Blueprint node:** Set Focus / Clear Focus

**Gotcha:** Remember to call ClearFocus(EAIFocusPriority::Gameplay) when combat ends, or the AI will keep staring backwards while patrolling.

```cpp
SetFocus(CombatTarget, EAIFocusPriority::Gameplay);
// Later when target dies or escapes:
ClearFocus(EAIFocusPriority::Gameplay);
```

### StopMovement

```cpp
virtual void StopMovement() override
```

Immediately aborts any active NavMesh path-following request.

**Blueprint node:** Stop Movement

**Gotcha:** Calling StopMovement() fires OnMoveCompleted with EPathFollowingResult::Aborted.

```cpp
void AEnemyAIController::OnStunStarted()
{
    StopMovement();
    ClearFocus(EAIFocusPriority::Gameplay);
}
```
