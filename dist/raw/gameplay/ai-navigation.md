# AI, Behavior Trees & Navigation

> Unreal Engine 5.9 AI guide: AIController, AI Perception, Behavior Trees and Blackboard, custom C++ tasks, EQS, NavMesh setup, MoveTo requests, avoidance, and debugging.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/ai-navigation/
Section: Gameplay Systems
Updated: 2027-01-01

Non-player characters in Unreal come from four cooperating pieces: an **`AAIController`** that possesses the pawn and runs its "brain", a **Behavior Tree** (or StateTree) with a **Blackboard** that decides what to do, **AI Perception** that feeds the Blackboard, and a **NavMesh** with `MoveTo` requests that carries the pawn around the level. Class names and signatures below are verified against the 5.9 `AIModule` and `NavigationSystem` headers. Build a patrol/chase AI first, then add perception, custom tasks, and EQS.

## AIController: possessing and running the brain

`AAIController` derives from [`AController`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AController/), exists on the server, possesses an AI pawn, and owns the [`UBrainComponent`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBrainComponent/) that runs either a `UBehaviorTreeComponent` or a `UStateTreeComponent`. In a typical setup:

- The AI character's `AIControllerClass` points at your `AMyAIController` subclass (or a Blueprint child).
- Auto Possess AI is set to **Placed in World or Spawned** on the AI pawn (or you call `SpawnDefaultController()` in C++).
- `bStartAILogicOnPossess` (default true on `AAIController`) makes the controller start its logic when it possesses a pawn.

```cpp
// MyAIController.h
#pragma once

#include "CoreMinimal.h"
#include "AIController.h"
#include "MyAIController.generated.h"

class UBehaviorTree;
class UAISenseConfig_Sight;

UCLASS()
class MYGAME_API AMyAIController : public AAIController
{
    GENERATED_BODY()

public:
    AMyAIController();

protected:
    virtual void OnPossess(APawn* InPawn) override;

    UPROPERTY(EditDefaultsOnly, Category = "AI")
    TObjectPtr<UBehaviorTree> BehaviorTreeAsset;

    UFUNCTION()
    void OnTargetPerceptionUpdated(AActor* Actor, FAIStimulus Stimulus);
};
```

```cpp
#include "MyAIController.h"
#include "BehaviorTree/BehaviorTree.h"
#include "BehaviorTree/BlackboardComponent.h"
#include "Perception/AIPerceptionComponent.h"
#include "Perception/AISenseConfig_Sight.h"

AMyAIController::AMyAIController()
{
    // Perception component is created here; sight sense configured below.
}

void AMyAIController::OnPossess(APawn* InPawn)
{
    Super::OnPossess(InPawn);

    if (BehaviorTreeAsset)
    {
        RunBehaviorTree(BehaviorTreeAsset); // creates/starts UBehaviorTreeComponent
    }
}
```

In Blueprint, create a child of `AIController`, set **Behavior Tree** under its AI category (or call **Run Behavior Tree** on `Event On Possess` / `BeginPlay`), and assign the controller class on your pawn's **AI Controller Class**.

Once running, the controller exposes `MoveTo`, `MoveToActor`, `MoveToLocation`, `StopMovement`, `SetFocus`, `ClearFocus`, and `GetPathFollowingComponent()`. `GetMoveStatus()` reports whether it is moving; `OnMoveCompleted` fires when a move request ends.

## AI Perception

`UAIPerceptionComponent` gathers stimuli from senses and notifies your controller. The most common sense is sight ([`UAISenseConfig_Sight`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISenseConfig_Sight/)), configured with:

| Property | Meaning |
| --- | --- |
| `SightRadius` | Distance at which targets are detected |
| `LoseSightRadius` | Distance at which a seen target is lost (usually larger than SightRadius) |
| `PeripheralVisionAngleDegrees` | Half-angle of the vision cone |
| `DetectionByAffiliation` | Which team affiliations (enemy/friendly/neutral) are detected |
| `AutoSuccessRangeFromLastSeenLocation` | Radius around last known position that succeeds without line of sight |

```cpp
// In the AIController constructor or BeginPlay
PerceptionComponent = CreateDefaultSubobject<UAIPerceptionComponent>(TEXT("Perception"));
UAISenseConfig_Sight* SightConfig = CreateDefaultSubobject<UAISenseConfig_Sight>(TEXT("SightConfig"));
SightConfig->SightRadius = 1500.f;
SightConfig->LoseSightRadius = 2000.f;
SightConfig->PeripheralVisionAngleDegrees = 60.f;
SightConfig->DetectionByAffiliation.bDetectEnemies = true;
SightConfig->DetectionByAffiliation.bDetectNeutrals = true;
PerceptionComponent->ConfigureSense(*SightConfig);
PerceptionComponent->OnTargetPerceptionUpdated.AddDynamic(this, &AMyAIController::OnTargetPerceptionUpdated);

void AMyAIController::OnTargetPerceptionUpdated(AActor* Actor, FAIStimulus Stimulus)
{
    if (!Actor)
    {
        return;
    }

    if (UBlackboardComponent* BB = GetBlackboardComponent())
    {
        if (Stimulus.WasSuccessfullySensed())
        {
            BB->SetValueAsObject(TEXT("TargetActor"), Actor);
        }
        else if (BB->GetValueAsObject(TEXT("TargetActor")) == Actor)
        {
            BB->ClearValue(TEXT("TargetActor"));
        }
    }
}
```

The delegate signature is `void(AActor* Actor, FAIStimulus Stimulus)`; every perception event delivers an [`FAIStimulus`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAIStimulus/), and `Stimulus.WasSuccessfullySensed()` distinguishes gaining from losing a target. Other senses include hearing ([`UAISenseConfig_Hearing`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISenseConfig_Hearing/)), damage, team, touch, and prediction; `GetKnownPerceivedActors` and `GetActorsPerception` query the current state. Perception runs on the server, like the rest of the AI brain.

```blueprint
{
  "id": "controller",
  "graph": "Event Graph",
  "gapX": 52,
  "rowGap": 44,
  "title": "AIController Blueprint: Event On Possess runs BT_Enemy with Run Behavior Tree; On Target Perception Updated writes the sensed actor to the TargetActor Blackboard key or clears it when sight is lost",
  "caption": "BP_EnemyController: Event On Possess starts the Behavior Tree with Run Behavior Tree. On Target Perception Updated (bound from the AIPerception component) breaks the stimulus: when Successfully Sensed is true the actor goes into the TargetActor Blackboard key, otherwise the key is cleared so the tree falls back to patrolling.",
  "nodes": [
    {"id":"pos","type":"event","title":"Event On Possess","col":0,"row":0,"outputs":["exec","object:Possessed Pawn"]},
    {"id":"rbt","type":"function","title":"Run Behavior Tree","subtitle":"Target is AIController","col":1,"row":0,"inputs":["exec","object:Target=self","object:BTAsset=BT_Enemy"],"outputs":["exec","bool:Return Value"]},
    {"id":"tpu","type":"event","title":"On Target Perception Updated (AIPerception)","col":0,"row":1,"outputs":["exec","actor:Actor","struct:Stimulus"]},
    {"id":"bks","type":"pure","title":"Break AIStimulus","col":1,"row":1,"dy":170,"inputs":["struct:AIStimulus"],"outputs":["float:Age","vector:Stimulus Location","name:Tag","bool:Successfully Sensed"]},
    {"id":"br","type":"flow","title":"Branch","col":2,"row":1,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"],"dy":150},
    {"id":"gbb","type":"pure","title":"Get Blackboard","subtitle":"Target is AIBlueprint Helper Library","col":2,"row":1,"dy":10,"inputs":["actor:Target=self"],"outputs":["object:Return Value"]},
    {"id":"set","type":"function","title":"Set Value as Object","subtitle":"Target is Blackboard Component","col":3,"row":1,"inputs":["exec","object:Target","name:Key Name=TargetActor","object:Object Value"],"outputs":["exec"]},
    {"id":"clr","type":"function","title":"Clear Value","subtitle":"Target is Blackboard Component","col":3,"row":1,"dy":6,"inputs":["exec","object:Target","name:Key Name=TargetActor"],"outputs":["exec"]}
  ],
  "links": ["pos -> rbt","tpu -> br","tpu.stimulus -> bks.aistimulus","bks.successfullysensed -> br.condition","br.true -> set","br.false -> clr","gbb.returnvalue -> set.target","gbb.returnvalue -> clr.target","tpu.actor -> set.objectvalue"]
}
```

## Behavior Trees and Blackboard

A **Behavior Tree** asset is a decision graph executed by `UBehaviorTreeComponent`; its **Blackboard** asset stores named keys (`Object`, `Class`, `Bool`, `Int`, `Float`, `Vector`, `Rotator`, `Enum`, `Name`, `String`) shared between tasks, decorators, services, and perception. The Behavior Tree editor opens both assets side by side; the Blackboard keys you define appear in node dropdowns.

| Node type | Role |
| --- | --- |
| **Root** | Single entry point; runs one child |
| **Selector** | Tries children left to right; succeeds as soon as one succeeds (choices / fallbacks) |
| **Sequence** | Runs children in order; fails as soon as one fails (steps in a plan) |
| **Simple Parallel** | Runs a main task alongside a background branch |
| **Task** | Leaf action: Move To, Wait, Play Animation, Run EQS Query, custom task |
| **Decorator** | Condition attached to a node or branch (Blackboard key, cooldown, cone check, tag, custom). Sets abort mode: None, Self, Lower Priority, Both |
| **Service** | Ticks on an interval while its branch is active (update Blackboard keys, perception scans, custom service) |

Execution is event-driven: the tree ticks from the Root when something changes or a task finishes. Tasks return `Succeeded`, `Failed`, or `InProgress` (`EBTNodeResult::Type`); an `InProgress` task calls `FinishLatentTask(OwnerComp, Result)` when it completes. Decorator **abort mode** decides whether a condition change interrupts the running branch (`Self`), lower-priority siblings, both, or nothing — the usual reason a tree "ignores" a newly true condition.

```blueprint
{
  "id": "bt-flow",
  "graph": "Behavior Tree",
  "gapX": 70,
  "rowGap": 34,
  "title": "Example Behavior Tree BT_Enemy: Root runs a Selector; its first child is a Chase sequence guarded by a Blackboard decorator (TargetActor Is Set, Observer Aborts Lower Priority) that runs Move To TargetActor; its second child is a Patrol sequence that runs Move To PatrolLocation then Wait 2 s",
  "caption": "An example tree (the key and node names are illustrative). The Selector tries its children in order (left to right in the editor, top to bottom here) and stops at the first that succeeds. The Blackboard decorator on Chase uses Observer Aborts: Lower Priority. When TargetActor becomes set, the Patrol branch is aborted and Chase takes over. Each Sequence runs its tasks in order and fails as soon as one fails.",
  "nodes": [
    {"id":"root","type":"sm-entry","title":"Root","col":0,"row":1},
    {"id":"sel","type":"state","title":"Selector","subtitle":"First child that succeeds","col":1,"row":1},
    {"id":"chase","type":"state","title":"Sequence: Chase","subtitle":"Decorator: TargetActor Is Set (Aborts Lower Priority)","col":2,"row":0},
    {"id":"patrol","type":"state","title":"Sequence: Patrol","subtitle":"No decorator · runs when nothing higher applies","col":2,"row":2},
    {"id":"mt1","type":"state","title":"Move To","subtitle":"Blackboard Key: TargetActor","col":3,"row":0},
    {"id":"mt2","type":"state","title":"Move To","subtitle":"Blackboard Key: PatrolLocation","col":3,"row":2,"dy":-30},
    {"id":"wait","type":"state","title":"Wait","subtitle":"Wait Time: 2.0 s","col":3,"row":2,"dy":10}
  ],
  "links": [
    "root => sel",
    "sel => chase : 1st",
    "sel => patrol : 2nd",
    "chase => mt1",
    "patrol => mt2 : 1",
    "patrol => wait : 2"
  ]
}
```

### Custom C++ task

Subclass `UBTTaskNode` and override `ExecuteTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)`. Use `OwnerComp.GetOwner()` (the AIController) and `OwnerComp.GetBlackboardComponent()` (available because `UBehaviorTreeComponent` derives from `UBrainComponent`). Set `bNotifyTick = true` if you need `TickTask`.

```cpp
// MoveToTargetTask.h
#pragma once

#include "CoreMinimal.h"
#include "BehaviorTree/BTTaskNode.h"
#include "BehaviorTree/BehaviorTreeTypes.h"
#include "MoveToTargetTask.generated.h"

UCLASS()
class MYGAME_API UMoveToTargetTask : public UBTTaskNode
{
    GENERATED_BODY()

public:
    UMoveToTargetTask();

    virtual EBTNodeResult::Type ExecuteTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory) override;
    virtual void TickTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds) override;

    UPROPERTY(EditAnywhere, Category = "Blackboard")
    FBlackboardKeySelector TargetKey;

    UPROPERTY(EditAnywhere, Category = "Move")
    float AcceptanceRadius = 100.f;
};
```

```cpp
// MoveToTargetTask.cpp
#include "MoveToTargetTask.h"
#include "AIController.h"
#include "Navigation/PathFollowingComponent.h"
#include "BehaviorTree/BlackboardComponent.h"

UMoveToTargetTask::UMoveToTargetTask()
{
    NodeName = TEXT("Move To Blackboard Target");
    bNotifyTick = true;
}

EBTNodeResult::Type UMoveToTargetTask::ExecuteTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)
{
    AAIController* AIController = Cast<AAIController>(OwnerComp.GetOwner());
    UBlackboardComponent* Blackboard = OwnerComp.GetBlackboardComponent();
    if (!AIController || !Blackboard)
    {
        return EBTNodeResult::Failed;
    }

    AActor* Target = Cast<AActor>(Blackboard->GetValueAsObject(TargetKey.SelectedKeyName));
    if (!Target)
    {
        return EBTNodeResult::Failed;
    }

    FAIMoveRequest MoveRequest(Target);
    MoveRequest.SetAcceptanceRadius(AcceptanceRadius);
    MoveRequest.SetUsePathfinding(true);
    MoveRequest.SetAllowPartialPath(true);
    MoveRequest.SetReachTestIncludesGoalRadius(true);

    const FPathFollowingRequestResult Result = AIController->MoveTo(MoveRequest);
    return Result.Code == EPathFollowingRequestResult::Failed
        ? EBTNodeResult::Failed
        : EBTNodeResult::InProgress;
}

void UMoveToTargetTask::TickTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds)
{
    AAIController* AIController = Cast<AAIController>(OwnerComp.GetOwner());
    if (!AIController)
    {
        FinishLatentTask(OwnerComp, EBTNodeResult::Failed);
        return;
    }

    // The path-following component stops reporting Moving when the request ends.
    if (AIController->GetMoveStatus() != EPathFollowingStatus::Moving)
    {
        FinishLatentTask(OwnerComp, EBTNodeResult::Succeeded);
    }
}
```

[`FAIMoveRequest`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAIMoveRequest/) wraps the parameters of a move request (`SetGoalActor`, `SetGoalLocation`, `SetAcceptanceRadius`, `SetUsePathfinding`, `SetAllowPartialPath`, `SetProjectGoalLocation`, `SetCanStrafe`, `SetReachTestIncludesAgentRadius/GoalRadius`). `FinishLatentTask` is the C++ equivalent of the Blueprint task's **Finish Execute** node; in a Blueprint task (child of `BTTask_BlueprintBase`) you override **Receive Execute AI** / **Receive Tick AI** and call `FinishExecute(bool bSuccess)`. Custom decorators subclass `UBTDecorator` and calculate a condition in `CalculateRawConditionValue`; custom services subclass `UBTService` and override `TickNode`.

```blueprint
{
  "id": "bt-task",
  "graph": "Event Graph",
  "gapX": 56,
  "title": "Blueprint Behavior Tree task: Event Receive Execute AI calls AI MoveTo to the PatrolLocation Blackboard vector; On Success calls Finish Execute with Success true, On Fail with Success false",
  "caption": "BTTask_MoveToPatrol (a Blueprint child of BTTask_BlueprintBase): Receive Execute AI reads the PatrolLocation key with Get Blackboard Value as Vector and starts the latent AI MoveTo. The task stays InProgress until Finish Execute reports the result — forget it and the tree hangs on this task.",
  "nodes": [
    {"id":"ev","type":"event","title":"Event Receive Execute AI","col":0,"outputs":["exec","object:Owner Controller","object:Controlled Pawn"]},
    {"id":"key","type":"variable","title":"Patrol Location","col":0,"dy":60,"outputs":["struct"]},
    {"id":"bbv","type":"pure","title":"Get Blackboard Value as Vector","subtitle":"Target is BTFunction Library","col":1,"dy":120,"inputs":["struct:Key"],"outputs":["vector:Return Value"]},
    {"id":"mv","type":"function","title":"AI MoveTo","subtitle":"Target is AIBlueprint Helper Library","latent":true,"col":2,"inputs":["exec","object:Pawn","vector:Destination","actor:Target Actor","float:Acceptance Radius=50.0","bool:Stop on Overlap=false"],"outputs":["exec","exec:On Success","exec:On Fail","enum:Movement Result"]},
    {"id":"fs","type":"function","title":"Finish Execute","subtitle":"Target is BTTask Blueprint Base","col":3,"inputs":["exec","object:Target=self","bool:Success=true"],"outputs":["exec"]},
    {"id":"ff","type":"function","title":"Finish Execute","subtitle":"Target is BTTask Blueprint Base","col":3,"dy":6,"inputs":["exec","object:Target=self","bool:Success=false"],"outputs":["exec"]}
  ],
  "links": ["ev -> mv","ev.controlledpawn -> mv.pawn","key.out -> bbv.key","bbv.returnvalue -> mv.destination","mv.onsuccess -> fs","mv.onfail -> ff"]
}
```

### EQS overview

The **Environment Query System** scores candidate locations against a set of tests. A `UEnvQuery` asset combines **generators** (Grid, Circle, Donut, Actors of Class, Composite), **tests** (distance, trace visibility, pathfinding cost, dot product, Gameplay Tags — each with a scoring factor and filter), and **contexts** (`UEnvQueryContext` subclasses or `UEnvQueryContext_BlueprintBase` that say who the querier or target is). A common pattern is a context that reads the Blackboard target.

Run EQS from a Behavior Tree with the built-in **Run EQS Query** task (writing the best item into a Blackboard key) or in C++ with `FEnvQueryRequest` and `UEnvQueryManager`. Queries run asynchronously and the node stays `InProgress` until results arrive. Keep grids sparse and reuse results instead of querying every tick per agent.

## Navigation: NavMesh, modifiers, avoidance

Pathfinding is handled by the **Navigation System** (`UNavigationSystemV1`), which builds a navigation mesh from the world using **Recast** ([`ARecastNavMesh`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ARecastNavMesh/)). Navigation is a runtime module in the engine (`NavigationSystem`, `AIModule`); add `"AIModule"` and `"NavigationSystem"` to your `Build.cs` dependencies when you call nav APIs in C++.

### Getting a NavMesh into the level

1. Place a **`ANavMeshBoundsVolume`** (Place Actors > Volumes > NavMeshBoundsVolume) and scale it so its box covers the walkable area; the NavMesh is generated inside the volume's bounds. Press `P` in the level viewport or PIE to visualize the NavMesh (the `Show > Navigation` option toggles the same display). Add a second volume for distant areas.
2. Recast automatically generates a NavMesh around static blocking geometry. Mark walkable surfaces, walls, and steps by geometry; the agent radius/height determines where the mesh pulls back from walls.
3. Configure agents in **Project Settings > Navigation System**: supported agents, agent radius/height, step height, max slope, cell size, and runtime generation mode. Each agent's `NavAgentProps` decides which NavMesh instance it uses.
4. Use a **`UNavModifierComponent`** with an area class ([`UNavArea`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavArea/), `UNavArea_Null`, `UNavArea_Obstacle`, or your own subclasses with cost/enter/exit modifiers) to cut holes, mark doors, or make regions expensive; use **Nav Link Proxy** actors (`ANavLinkProxy`) for off-mesh connections like jumps, ladders, or a door that only opens with an animation.
5. In 5.9, the release notes add `UNavigationSystemV1::GetProjectSettingsNavigationSystemCDO()` (returns the CDO of the navigation system class configured in Project Settings) and `UNavigationSystemV1::GetSupportedAgentNames()` (agent names from the Navigation System settings, usable with `GetOptions` metadata for dropdowns).

### Moving agents with `MoveTo` and `FAIMoveRequest`

`AAIController` exposes three levels of API:

- `MoveToLocation(Dest, AcceptanceRadius, bStopOnOverlap, ...)` and `MoveToActor(Goal, AcceptanceRadius, bStopOnOverlap, ...)` — quick Blueprint-friendly calls; `MoveToActor` follows a moving goal (it updates the destination as the goal moves).
- `MoveTo(const FAIMoveRequest& MoveRequest)` — full control via `FAIMoveRequest` setters (acceptance radius, partial paths, strafing, reach test options, goal projection). Returns an `FPathFollowingRequestResult`.
- `MoveTo` requires a `UPathFollowingComponent` on the controller (present by default). It follows the computed path, handles rotation toward the movement direction, and fires `OnMoveCompleted` (overrideable on `AAIController`) with the request ID and reason. `StopMovement()` aborts the current request.

For code outside an AIController, use `UNavigationSystemV1` directly:

```cpp
#include "NavigationSystem.h"
#include "NavigationPath.h"

void AMyActor::QueryNav(const FVector& Point)
{
    UNavigationSystemV1* NavSys = UNavigationSystemV1::GetNavigationSystem(GetWorld());
    if (!NavSys)
    {
        return;
    }

    // Snap a point onto the NavMesh.
    FNavLocation Projected;
    if (NavSys->ProjectPointToNavigation(Point, Projected, FVector(200.f, 200.f, 200.f)))
    {
        // Projected.Location is the nearest navigable point.
    }

    // Synchronous path query (avoid doing this every tick for many agents).
    if (UNavigationPath* Path = UNavigationSystemV1::FindPathToLocationSynchronously(
            this, GetActorLocation(), Point, this))
    {
        if (Path->IsValid())
        {
            UE_LOG(LogTemp, Log, TEXT("Path points: %d"), Path->PathPoints.Num());
        }
    }
}
```

`UNavigationSystemV1::FindPathSync(FPathFindingQuery)` and `K2_ProjectPointToNavigation` (Blueprint **Project Point to Navigation**) are also available, along with `GetRandomReachablePointInRadius` / `GetRandomPointInNavigableRadius` for wander and patrol goals.

### Avoidance

- **RVO avoidance** lives on `UCharacterMovementComponent`: enable it with `bUseRVOAvoidance = true` (or `SetAvoidanceEnabled(true)`), then tune `AvoidanceConsiderationRadius` and `AvoidanceWeight`. The AI still needs its path-following request running.
- **Detour Crowd** suits many moving agents: add **`UCrowdFollowingComponent`** to the AIController for crowd simulation with the NavMesh.
- Avoidance only changes velocity; it never re-plans paths.

## Common issues

- **`P` shows no NavMesh:** no `NavMeshBoundsVolume` covers the area (or it is too small/floating), geometry is not blocking, or navigation needs rebuilding. Check Project Settings > Navigation System and the Navigation visualization.
- **AI won't move:** no `NavMovementComponent` on the pawn, the AIController is not possessing it, the destination is off the NavMesh, the path is unreachable with partial paths off, or `MoveTo` returned failure.
- **AI never quite arrives:** the acceptance radius is below mesh precision or the reach test excludes the goal radius. Increase `AcceptanceRadius` or enable `SetReachTestIncludesGoalRadius`.
- **Behavior tree never reacts:** check the decorator's **Observer Aborts** setting, Blackboard key names, and whether `RunBehaviorTree` is called (the tree runs on the server, not clients).
- **Task stays `InProgress` forever:** return `Failed` when prerequisites are missing and call `FinishLatentTask` (or `FinishExecute` in Blueprint) when async work ends.
- **Perception never fires:** perception is not registered on the controller, the target is not registered as a stimuli source, affiliations are wrong, or no sight cone reaches it.
- **EQS runs too often:** trigger it from an interval service or when Blackboard values change.
- **NavMesh ignores dynamic doors:** use a Nav Modifier, a dynamic NavArea update, or a Nav Link Proxy enabled when the door opens.

## Related AI controller, perception, and Behavior Tree class references

- [`AController`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AController/) — Base class for the non-physical actors that decide what a Pawn does, shared by human players and AI.
- [`UBrainComponent`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBrainComponent/) — Base component for running, pausing, restarting, and stopping an AI character's decision-making logic.
- [`UAISenseConfig`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISenseConfig/) — Shared configuration base for one AI sense, controlling its memory duration, initial enabled state, and debug color.
- [`UAISenseConfig_Sight`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISenseConfig_Sight/) — Settings that define how far an AI character can see, the width of its view, and which teams it notices.
- [`UAISenseConfig_Hearing`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISenseConfig_Hearing/) — Settings that define how far an AI character hears reported noises and which teams' noises it notices.
- [`FAIStimulus`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAIStimulus/) — One piece of information perceived by an AI character, such as a player coming into view or a noise at a location.
- [`UBlackboardData`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlackboardData/) — Asset that defines the named memory keys an AI character uses, with optional inheritance from a parent Blackboard.
- [`UBTFunctionLibrary`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBTFunctionLibrary/) — Static helper functions that let a Behavior Tree node read, write, and clear the Blackboard values selected for that node.

## Related AI movement and navigation class references

- [`FAIMoveRequest`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAIMoveRequest/) — Description of an AI movement request: where to go, how close to get, and which pathfinding rules to follow.
- [`UAITask_MoveTo`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAITask_MoveTo/) — Asynchronous AI task that moves a character to a location or actor and reports when the movement finishes.
- [`UAIBlueprintHelperLibrary`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAIBlueprintHelperLibrary/) — Static helper functions for spawning AI characters, finding their controllers and Blackboards, reading paths, and starting simple movement.
- [`UNavigationPath`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavigationPath/) — Object representing a calculated navigation path, with its world-space points, length, cost, and validity.
- [`ARecastNavMesh`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ARecastNavMesh/) — Navigation mesh that divides walkable level geometry into tiles and answers pathfinding and navigation queries.
- [`UNavArea`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavArea/) — Definition of a type of navigation surface, including how costly it is to enter and travel through.
- [`UNavigationQueryFilter`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNavigationQueryFilter/) — Set of rules that changes navigation area costs or excludes areas for a particular pathfinding query.
- [`FNavAgentProperties`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FNavAgentProperties/) — Size, movement capabilities, and preferred navigation data of a character that uses navigation.

## Where to go next

- [StateTree, Mass & Mass Characters](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/state-tree-mass/) for StateTree, an alternative logic model to Behavior Trees, and Mass crowds.
- [Physics & Collision](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/physics-collision/) for traces and collision queries used by perception, EQS, and line-of-sight checks.
- [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) for AIController's place in the framework and server-only AI logic.
