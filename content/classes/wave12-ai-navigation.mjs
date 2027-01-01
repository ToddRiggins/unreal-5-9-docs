// Wave 12 — AI Movement Requests, Paths & Navigation Areas (8 classes)
export const WAVE12_AI_NAVIGATION = [
  {
    "name": "FAIMoveRequest",
    "category": "AI Movement Requests, Paths & Navigation Areas",
    "categoryId": "wave12-ai-navigation",
    "accent": "lime",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "AITypes.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Description of an AI movement request: where to go, how close to get, and which pathfinding rules to follow.",
    "overview": "FAIMoveRequest describes a move toward either a world location or an actor. Its setter functions return the request itself, so calls can be chained before passing the request to AAIController::MoveTo. A melee enemy can chase the player and stop within attack range, while an archer can back away while strafing and facing its target.",
    "whenToUse": "Use FAIMoveRequest when you need control over pathfinding options. Use AAIController::MoveToLocation or MoveToActor, or UAIBlueprintHelperLibrary::SimpleMoveToLocation, for simpler moves.",
    "properties": [
      {
        "name": "GoalActor",
        "type": "TWeakObjectPtr<AActor>",
        "desc": "Protected weak reference to the actor being pursued. Read it with GetGoalActor()."
      },
      {
        "name": "GoalLocation",
        "type": "FVector",
        "desc": "Protected destination when moving to a fixed location."
      },
      {
        "name": "AcceptanceRadius",
        "type": "float",
        "desc": "Protected distance to the goal at which the move counts as complete."
      },
      {
        "name": "bUsePathfinding",
        "type": "uint32",
        "desc": "Protected flag. When disabled, the request uses a direct path between the two points."
      },
      {
        "name": "bAllowPartialPath",
        "type": "uint32",
        "desc": "Protected flag allowing a path that goes toward the goal without fully reaching it."
      },
      {
        "name": "bProjectGoalOnNavigation",
        "type": "uint32",
        "desc": "Protected flag that projects the goal location onto navigation data before use."
      },
      {
        "name": "bCanStrafe",
        "type": "uint32",
        "desc": "Protected flag that keeps the focal point at the move goal while moving."
      },
      {
        "name": "FilterClass",
        "type": "TSubclassOf<UNavigationQueryFilter>",
        "desc": "Protected navigation filter used to calculate the path."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FAIMoveRequest",
        "signature": "FAIMoveRequest(const AActor* InGoalActor)\nFAIMoveRequest(const FVector& InGoalLocation)",
        "summary": "Creates a request to move toward an actor or toward a fixed location. The default constructor creates an uninitialized request.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Send a guard to its post",
        "snippet": "#include \"AIController.h\"\n#include \"AITypes.h\"\n\nvoid SendGuardToPost(AAIController* Guard, const FVector& Post)\n{\n    if (!Guard) return;\n    FAIMoveRequest Request(Post);\n    Request.SetAcceptanceRadius(50.f).SetProjectGoalLocation(true);\n    Guard->MoveTo(Request);\n}"
      },
      {
        "name": "SetAcceptanceRadius",
        "signature": "FAIMoveRequest& SetAcceptanceRadius(float Radius)",
        "summary": "Sets how close the agent must get to the destination for the movement to finish.",
        "params": [
          [
            "Radius",
            "Arrival distance in centimeters."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "SetReachTestIncludesAgentRadius and SetReachTestIncludesGoalRadius add the agent’s and goal’s radii to the arrival test. Take that into account when choosing the distance.",
        "snippetTitle": "Chase a player into melee range",
        "snippet": "#include \"AIController.h\"\n#include \"AITypes.h\"\n\nvoid ChasePlayer(AAIController* Enemy, const AActor* Player)\n{\n    if (!Enemy || !Player) return;\n    FAIMoveRequest Request(Player);\n    Request.SetAcceptanceRadius(120.f)\n           .SetReachTestIncludesAgentRadius(true)\n           .SetReachTestIncludesGoalRadius(true);\n    Enemy->MoveTo(Request);\n}"
      },
      {
        "name": "SetCanStrafe",
        "signature": "FAIMoveRequest& SetCanStrafe(bool bStrafe)",
        "summary": "Controls whether the agent keeps its focal point at the move goal while moving.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Approach a target while facing it",
        "snippet": "#include \"AIController.h\"\n#include \"AITypes.h\"\n\nvoid ApproachFacingTarget(AAIController* Archer, const AActor* Player)\n{\n    if (!Archer || !Player) return;\n    FAIMoveRequest Request(Player);\n    Request.SetCanStrafe(true).SetAcceptanceRadius(600.f);\n    Archer->MoveTo(Request);\n}"
      },
      {
        "name": "SetAllowPartialPath",
        "signature": "FAIMoveRequest& SetAllowPartialPath(bool bAllowPartial)",
        "summary": "Controls whether the AI may follow an incomplete path that leads toward an unreachable goal.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Reject moves that cannot reach the goal",
        "snippet": "#include \"AIController.h\"\n#include \"AITypes.h\"\n\nvoid MoveOnlyIfReachable(AAIController* Guard, const FVector& DoorLocation)\n{\n    if (!Guard) return;\n    FAIMoveRequest Request(DoorLocation);\n    Request.SetAllowPartialPath(false);\n    Guard->MoveTo(Request);\n}"
      },
      {
        "name": "SetNavigationFilter",
        "signature": "FAIMoveRequest& SetNavigationFilter(TSubclassOf<UNavigationQueryFilter> Filter)",
        "summary": "Chooses the navigation query filter for this move, allowing different characters to prefer or avoid different areas.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Move using a custom navigation filter",
        "snippet": "#include \"AIController.h\"\n#include \"AITypes.h\"\n#include \"NavFilters/NavigationQueryFilter.h\"\n\nvoid MoveWithFilter(AAIController* Guard, const FVector& Goal, TSubclassOf<UNavigationQueryFilter> Filter)\n{\n    if (!Guard) return;\n    FAIMoveRequest Request(Goal);\n    Request.SetNavigationFilter(Filter);\n    Guard->MoveTo(Request);\n}"
      },
      {
        "name": "IsValid",
        "signature": "bool IsValid() const",
        "summary": "Returns true if the request has been initialized and, for an actor request, the goal actor is still valid.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Read a valid movement destination",
        "snippet": "#include \"AITypes.h\"\n\nFVector ReadDestination(const FAIMoveRequest& Request, const FVector& Fallback)\n{\n    return Request.IsValid() ? Request.GetDestination() : Fallback;\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/FAIMoveRequest?application_version=5.9",
    "related": [
      "AAIController",
      "UPathFollowingComponent",
      "UAITask_MoveTo",
      "UNavigationQueryFilter",
      "UNavigationPath",
      "UAIBlueprintHelperLibrary",
      "AController"
    ]
  },
  {
    "name": "UAITask_MoveTo",
    "category": "AI Movement Requests, Paths & Navigation Areas",
    "categoryId": "wave12-ai-navigation",
    "accent": "lime",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Tasks/AITask_MoveTo.h",
    "kind": "UGameplayTask subclass",
    "inherits": [
      "UAITask",
      "UGameplayTask",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Asynchronous AI task that moves a character to a location or actor and reports when the movement finishes.",
    "overview": "UAITask_MoveTo wraps an AI movement request as a gameplay task. It tries to start the move, handles retries, and broadcasts completion through delegates. Use it when a scripted action should continue after movement ends, for example making a companion walk to a lever and then pull it. Continuous goal tracking repeatedly restarts movement toward an actor.",
    "whenToUse": "Use UAITask_MoveTo when you want a task object and completion notification. Use AAIController::MoveTo with FAIMoveRequest for a direct movement request, or the Move To task inside a Behavior Tree.",
    "properties": [
      {
        "name": "OnMoveTaskFinished",
        "type": "FMoveTaskFinishedSignature",
        "desc": "Native multicast delegate reporting the movement result and the AI controller."
      },
      {
        "name": "OnMoveFinished",
        "type": "FMoveTaskCompletedSignature",
        "desc": "Protected dynamic delegate broadcast when the move completes."
      },
      {
        "name": "OnRequestFailed",
        "type": "FGenericGameplayTaskDelegate",
        "desc": "Protected dynamic delegate for a failed request."
      },
      {
        "name": "MoveRequest",
        "type": "FAIMoveRequest",
        "desc": "Protected movement request used by the task."
      },
      {
        "name": "MoveResult",
        "type": "TEnumAsByte<EPathFollowingResult::Type>",
        "desc": "Protected result of the movement. Read it with GetMoveResult()."
      },
      {
        "name": "MoveRetryTimerHandle",
        "type": "FTimerHandle",
        "desc": "Protected timer handle for retrying the movement."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "AIMoveTo",
        "signature": "static UAITask_MoveTo* AIMoveTo(AAIController* Controller, FVector GoalLocation, AActor* GoalActor = nullptr, float AcceptanceRadius = -1.f, EAIOptionFlag::Type StopOnOverlap = EAIOptionFlag::Default, EAIOptionFlag::Type AcceptPartialPath = EAIOptionFlag::Default, bool bUsePathfinding = true, bool bLockAILogic = true, bool bUseContinuousGoalTracking = false, EAIOptionFlag::Type ProjectGoalOnNavigation = EAIOptionFlag::Default, EAIOptionFlag::Type RequireNavigableEndLocation = EAIOptionFlag::Default)",
        "summary": "Creates a movement task toward a location or, if GoalActor is supplied, toward an actor.",
        "params": [
          [
            "Controller",
            "AI controller that performs the move."
          ],
          [
            "GoalLocation",
            "Destination when moving to a location."
          ],
          [
            "GoalActor",
            "Optional actor to follow."
          ],
          [
            "AcceptanceRadius",
            "Distance at which the move is considered complete."
          ]
        ],
        "blueprint": "Move To Location or Actor",
        "gotcha": "The AIMoveTo function is marked BlueprintInternalUseOnly; the Blueprint graph exposes it through the Move To Location or Actor node. By default bLockAILogic is true.",
        "snippetTitle": "Send a companion to a lever",
        "snippet": "#include \"Tasks/AITask_MoveTo.h\"\n#include \"AIController.h\"\n\nUAITask_MoveTo* StartQuestMove(AAIController* Companion, AActor* Lever)\n{\n    if (!Companion || !Lever) return nullptr;\n    UAITask_MoveTo* Task = UAITask_MoveTo::AIMoveTo(\n        Companion, Lever->GetActorLocation(), Lever, 80.f);\n    if (Task)\n    {\n        Task->ReadyForActivation();\n    }\n    return Task;\n}"
      },
      {
        "name": "SetContinuousGoalTracking",
        "signature": "void SetContinuousGoalTracking(bool bEnable)",
        "summary": "Makes the task keep restarting movement toward its goal actor. In this mode, only a pathfinding failure or an external cancellation can stop the task.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Keep a companion following its leader",
        "snippet": "#include \"Tasks/AITask_MoveTo.h\"\n\nvoid KeepFollowingLeader(UAITask_MoveTo* Task, bool bEnable)\n{\n    if (Task)\n    {\n        Task->SetContinuousGoalTracking(bEnable);\n    }\n}"
      },
      {
        "name": "GetMoveRequestRef",
        "signature": "FAIMoveRequest& GetMoveRequestRef()",
        "summary": "Returns a reference to the task's movement request so it can be customized before the move starts.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Make all changes to the move request before the task performs the move.",
        "snippetTitle": "Customize a prepared movement task",
        "snippet": "#include \"Tasks/AITask_MoveTo.h\"\n\nvoid PrepareStrafingMove(UAITask_MoveTo* Task, AAIController* Controller, const AActor* Target)\n{\n    if (!Task || !Controller || !Target) return;\n    Task->SetUp(Controller, FAIMoveRequest(Target));\n    Task->GetMoveRequestRef().SetCanStrafe(true).SetAcceptanceRadius(300.f);\n}"
      },
      {
        "name": "WasMoveSuccessful",
        "signature": "bool WasMoveSuccessful() const",
        "summary": "Returns true if the movement result is EPathFollowingResult::Success.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Check whether the companion arrived",
        "snippet": "#include \"Tasks/AITask_MoveTo.h\"\n\nbool CanUseLever(const UAITask_MoveTo* Task)\n{\n    return Task && Task->WasMoveSuccessful();\n}"
      },
      {
        "name": "WasMovePartial",
        "signature": "bool WasMovePartial() const",
        "summary": "Returns true if the task has a path and that path is partial.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Detect a partial movement path",
        "snippet": "#include \"Tasks/AITask_MoveTo.h\"\n\nvoid LogPartialMove(const UAITask_MoveTo* Task)\n{\n    if (Task && Task->WasMovePartial())\n    {\n        UE_LOG(LogTemp, Warning, TEXT(\"The AI used a partial path.\"));\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/Tasks/UAITask_MoveTo?application_version=5.9",
    "related": [
      "FAIMoveRequest",
      "AAIController",
      "UPathFollowingComponent",
      "UNavigationPath",
      "UAIBlueprintHelperLibrary",
      "UBrainComponent"
    ]
  },
  {
    "name": "UAIBlueprintHelperLibrary",
    "category": "AI Movement Requests, Paths & Navigation Areas",
    "categoryId": "wave12-ai-navigation",
    "accent": "lime",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Blueprint/AIBlueprintHelperLibrary.h",
    "kind": "UBlueprintFunctionLibrary",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Static helper functions for spawning AI characters, finding their controllers and Blackboards, reading paths, and starting simple movement.",
    "overview": "UAIBlueprintHelperLibrary collects common AI operations that are useful from both C++ and Blueprint. A wave spawner can call SpawnAIFromClass to create an enemy and start its Behavior Tree. A minimap can call GetCurrentPathPoints to draw the route an enemy is following. Other helpers retrieve the AI controller from either a Pawn or the controller itself.",
    "whenToUse": "Use this library for convenient operations when you only have an actor or a world context. Use AAIController, UPathFollowingComponent, or UNavigationSystemV1 for more detailed control.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "SpawnAIFromClass",
        "signature": "static APawn* SpawnAIFromClass(UObject* WorldContextObject, TSubclassOf<APawn> PawnClass, UBehaviorTree* BehaviorTree, FVector Location, FRotator Rotation = FRotator::ZeroRotator, bool bNoCollisionFail = false, AActor* Owner = nullptr)",
        "summary": "Spawns an AI Pawn and its AI controller, and starts the supplied Behavior Tree if one is provided.",
        "params": [
          [
            "WorldContextObject",
            "Object identifying the world."
          ],
          [
            "PawnClass",
            "Pawn class to spawn."
          ],
          [
            "BehaviorTree",
            "Behavior Tree to run after spawning."
          ],
          [
            "Location",
            "Spawn location."
          ],
          [
            "Rotation",
            "Spawn rotation."
          ],
          [
            "bNoCollisionFail",
            "Controls whether the spawn fails because of collision."
          ],
          [
            "Owner",
            "Optional owner of the spawned Pawn."
          ]
        ],
        "blueprint": "Spawn AIFrom Class",
        "gotcha": "The Pawn class must have an AI Controller Class set for this function to spawn a controller. Call this on the server in a multiplayer game.",
        "snippetTitle": "Spawn an enemy wave member",
        "snippet": "#include \"Blueprint/AIBlueprintHelperLibrary.h\"\n#include \"BehaviorTree/BehaviorTree.h\"\n\nAPawn* SpawnEnemy(AActor* Spawner, TSubclassOf<APawn> EnemyClass, UBehaviorTree* Tree)\n{\n    if (!Spawner || !EnemyClass) return nullptr;\n    return UAIBlueprintHelperLibrary::SpawnAIFromClass(\n        Spawner, EnemyClass, Tree, Spawner->GetActorLocation(), Spawner->GetActorRotation());\n}"
      },
      {
        "name": "GetAIController",
        "signature": "static AAIController* GetAIController(AActor* ControlledActor)",
        "summary": "If the actor is a Pawn, returns its controller cast to AAIController. Otherwise, returns the actor itself cast to AAIController.",
        "params": [],
        "blueprint": "Get AIController",
        "snippetTitle": "Stop an AI given its Pawn or controller",
        "snippet": "#include \"Blueprint/AIBlueprintHelperLibrary.h\"\n#include \"AIController.h\"\n\nvoid StopAnyAI(AActor* Actor)\n{\n    if (AAIController* AIController = Actor ? UAIBlueprintHelperLibrary::GetAIController(Actor) : nullptr)\n    {\n        AIController->StopMovement();\n    }\n}"
      },
      {
        "name": "GetBlackboard",
        "signature": "static UBlackboardComponent* GetBlackboard(AActor* Target)",
        "summary": "Returns the Blackboard component associated with the target actor.",
        "params": [],
        "blueprint": "Get Blackboard",
        "snippetTitle": "Assign a target to an enemy",
        "snippet": "#include \"Blueprint/AIBlueprintHelperLibrary.h\"\n#include \"BehaviorTree/BlackboardComponent.h\"\n\nvoid AssignTarget(AActor* Enemy, AActor* Player)\n{\n    if (UBlackboardComponent* Blackboard = Enemy ? UAIBlueprintHelperLibrary::GetBlackboard(Enemy) : nullptr)\n    {\n        Blackboard->SetValueAsObject(TEXT(\"TargetActor\"), Player);\n    }\n}"
      },
      {
        "name": "SimpleMoveToLocation",
        "signature": "static void SimpleMoveToLocation(AController* Controller, const FVector& Goal)",
        "summary": "Starts a simple movement to a world location. SimpleMoveToActor performs the equivalent movement toward an actor.",
        "params": [],
        "blueprint": "Simple Move to Location",
        "gotcha": "Use FAIMoveRequest when you need to set an acceptance radius, a navigation filter, or partial-path behavior.",
        "snippetTitle": "Send a character to an alarm",
        "snippet": "#include \"Blueprint/AIBlueprintHelperLibrary.h\"\n\nvoid GoToAlarm(AController* Controller, const FVector& AlarmLocation)\n{\n    if (Controller)\n    {\n        UAIBlueprintHelperLibrary::SimpleMoveToLocation(Controller, AlarmLocation);\n    }\n}"
      },
      {
        "name": "GetCurrentPathPoints",
        "signature": "static const TArray<FVector> GetCurrentPathPoints(AController* Controller)",
        "summary": "Returns the points of the path that the controller is currently following.",
        "params": [],
        "blueprint": "Get Current Path Points",
        "snippetTitle": "Inspect an AI character’s current route",
        "snippet": "#include \"Blueprint/AIBlueprintHelperLibrary.h\"\n\nvoid LogCurrentRoute(AController* Controller)\n{\n    if (!Controller) return;\n    const TArray<FVector> Points = UAIBlueprintHelperLibrary::GetCurrentPathPoints(Controller);\n    const int32 Index = UAIBlueprintHelperLibrary::GetCurrentPathIndex(Controller);\n    UE_LOG(LogTemp, Log, TEXT(\"Route has %d points; current index %d\"), Points.Num(), Index);\n}"
      },
      {
        "name": "GetCurrentPath",
        "signature": "static UNavigationPath* GetCurrentPath(AController* Controller)",
        "summary": "Returns a new UObject that is a copy of the path currently used by the controller.",
        "params": [],
        "blueprint": "Get Current Path",
        "gotcha": "Changing the returned copy does not change the path the agent follows. Use GetCurrentPathPoints if you only need the points.",
        "snippetTitle": "Measure the current route",
        "snippet": "#include \"Blueprint/AIBlueprintHelperLibrary.h\"\n#include \"NavigationPath.h\"\n\ndouble GetCurrentRouteLength(AController* Controller)\n{\n    UNavigationPath* Path = Controller ? UAIBlueprintHelperLibrary::GetCurrentPath(Controller) : nullptr;\n    return Path && Path->IsValid() ? Path->GetPathLength() : 0.0;\n}"
      },
      {
        "name": "SendAIMessage",
        "signature": "static void SendAIMessage(APawn* Target, FName Message, UObject* MessageSource, bool bSuccess = true)",
        "summary": "Sends a named AI message to the target Pawn, for example to tell a waiting task that an animation or interaction has finished.",
        "params": [],
        "blueprint": "Send AIMessage",
        "snippetTitle": "Tell an AI that a door opened",
        "snippet": "#include \"Blueprint/AIBlueprintHelperLibrary.h\"\n\nvoid NotifyDoorOpened(APawn* Enemy, UObject* Door)\n{\n    if (Enemy)\n    {\n        UAIBlueprintHelperLibrary::SendAIMessage(Enemy, TEXT(\"DoorOpened\"), Door, true);\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      },
      {
        "title": "End-to-End Mini-Game: Blank Project to Packaged Build",
        "slug": "start/end-to-end-mini-game"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/Blueprint/UAIBlueprintHelperLibrary?application_version=5.9",
    "related": [
      "AAIController",
      "AController",
      "UBlackboardComponent",
      "UBehaviorTreeComponent",
      "UNavigationPath",
      "UPathFollowingComponent",
      "FAIMoveRequest"
    ]
  },
  {
    "name": "UNavigationPath",
    "category": "AI Movement Requests, Paths & Navigation Areas",
    "categoryId": "wave12-ai-navigation",
    "accent": "lime",
    "module": "NavigationSystem",
    "buildCs": "NavigationSystem",
    "include": "NavigationPath.h",
    "kind": "UObject",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Object representing a calculated navigation path, with its world-space points, length, cost, and validity.",
    "overview": "UNavigationSystemV1 returns a UNavigationPath from functions such as FindPathToLocationSynchronously. PathPoints lists the corners of the route. A squad leader can compare path lengths to choose the closer of two exits, and a HUD can reject a partial path that does not reach the destination. The path can also report changes through PathUpdatedNotifier.",
    "whenToUse": "Use UNavigationPath to calculate or inspect a route before moving. Use AAIController to make a character actually walk along a route.",
    "properties": [
      {
        "name": "PathPoints",
        "type": "TArray<FVector>",
        "desc": "World-space points along the path."
      },
      {
        "name": "PathUpdatedNotifier",
        "type": "FOnNavigationPathUpdated",
        "desc": "Dynamic multicast delegate broadcast when the path changes, with the affected path and the path event."
      },
      {
        "name": "RecalculateOnInvalidation",
        "type": "ENavigationOptionFlag",
        "desc": "Whether the path requests recalculation when underlying navigation changes invalidate it."
      },
      {
        "name": "SharedPath",
        "type": "FNavPathSharedPtr",
        "desc": "Protected shared reference to the underlying native navigation path. Read it with GetPath()."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "IsValid",
        "signature": "bool IsValid() const",
        "summary": "Returns whether this path is valid.",
        "params": [],
        "blueprint": "Is Valid",
        "gotcha": "Check both that the returned pointer is non-null and that IsValid() is true.",
        "snippetTitle": "Find a valid route to a destination",
        "snippet": "#include \"NavigationSystem.h\"\n#include \"NavigationPath.h\"\n\nUNavigationPath* FindRoute(AActor* Enemy, const FVector& Goal)\n{\n    if (!Enemy) return nullptr;\n    UNavigationPath* Path = UNavigationSystemV1::FindPathToLocationSynchronously(\n        Enemy, Enemy->GetActorLocation(), Goal, Enemy);\n    return Path && Path->IsValid() ? Path : nullptr;\n}"
      },
      {
        "name": "IsPartial",
        "signature": "bool IsPartial() const",
        "summary": "Returns true if the path leads toward the destination but does not reach it.",
        "params": [],
        "blueprint": "Is Partial",
        "gotcha": "A partial path can still be valid. Check IsPartial separately when the character must reach the exact goal.",
        "snippetTitle": "Check whether an exit is fully reachable",
        "snippet": "#include \"NavigationPath.h\"\n\nbool CanReachExit(const UNavigationPath* Path)\n{\n    return Path && Path->IsValid() && !Path->IsPartial();\n}"
      },
      {
        "name": "GetPathLength",
        "signature": "double GetPathLength() const",
        "summary": "Returns the length of the path.",
        "params": [],
        "blueprint": "Get Path Length",
        "gotcha": "Path length measures travel around obstacles, so it is usually longer than the straight-line distance.",
        "snippetTitle": "Measure a walking route",
        "snippet": "#include \"NavigationPath.h\"\n\ndouble DistanceAlongPath(const UNavigationPath* Path)\n{\n    return Path && Path->IsValid() ? Path->GetPathLength() : TNumericLimits<double>::Max();\n}"
      },
      {
        "name": "GetLengthFromPosition",
        "signature": "double GetLengthFromPosition(FVector Position, int32 NextPathPointIndex) const",
        "summary": "Returns the remaining path length from a position, including the distance from that position to the next path point.",
        "params": [
          [
            "Position",
            "Current position of the character."
          ],
          [
            "NextPathPointIndex",
            "Index of the next point in PathPoints."
          ]
        ],
        "blueprint": "Get Length from Position",
        "snippetTitle": "Estimate the remaining journey",
        "snippet": "#include \"NavigationPath.h\"\n\ndouble RemainingRoute(const UNavigationPath* Path, const FVector& Position, int32 NextIndex)\n{\n    if (!Path || !Path->IsValid() || !Path->PathPoints.IsValidIndex(NextIndex)) return 0.0;\n    return Path->GetLengthFromPosition(Position, NextIndex);\n}"
      },
      {
        "name": "GetPathCost",
        "signature": "double GetPathCost() const",
        "summary": "Returns the navigation cost of the path, which includes the costs assigned to the navigation areas it crosses.",
        "params": [],
        "blueprint": "Get Path Cost",
        "snippetTitle": "Choose the cheaper of two routes",
        "snippet": "#include \"NavigationPath.h\"\n\nconst UNavigationPath* ChooseCheaperRoute(const UNavigationPath* A, const UNavigationPath* B)\n{\n    const bool bA = A && A->IsValid() && !A->IsPartial();\n    const bool bB = B && B->IsValid() && !B->IsPartial();\n    if (!bA) return bB ? B : nullptr;\n    if (!bB) return A;\n    return A->GetPathCost() <= B->GetPathCost() ? A : B;\n}"
      },
      {
        "name": "EnableDebugDrawing",
        "signature": "void EnableDebugDrawing(bool bShouldDrawDebugData, FLinearColor PathColor = FLinearColor::White)",
        "summary": "Turns debug drawing of this path on or off and sets its color.",
        "params": [],
        "blueprint": "Enable Debug Drawing",
        "snippetTitle": "Display a patrol route for debugging",
        "snippet": "#include \"NavigationPath.h\"\n\nvoid ShowPatrolRoute(UNavigationPath* Path, bool bShow)\n{\n    if (Path)\n    {\n        Path->EnableDebugDrawing(bShow, FLinearColor::Green);\n    }\n}"
      },
      {
        "name": "EnableRecalculationOnInvalidation",
        "signature": "void EnableRecalculationOnInvalidation(ENavigationOptionFlag DoRecalculation)",
        "summary": "Sets whether the path requests a new calculation if changes to the navigation data invalidate it.",
        "params": [],
        "blueprint": "Enable Recalculation on Invalidation",
        "snippetTitle": "Recalculate a route when the level changes",
        "snippet": "#include \"NavigationPath.h\"\n\nvoid KeepRouteUpdated(UNavigationPath* Path)\n{\n    if (Path)\n    {\n        Path->EnableRecalculationOnInvalidation(ENavigationOptionFlag::Enable);\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/NavigationSystem/UNavigationPath?application_version=5.9",
    "related": [
      "UNavigationSystemV1",
      "ARecastNavMesh",
      "FAIMoveRequest",
      "UNavigationQueryFilter",
      "UPathFollowingComponent",
      "UAIBlueprintHelperLibrary"
    ]
  },
  {
    "name": "ARecastNavMesh",
    "category": "AI Movement Requests, Paths & Navigation Areas",
    "categoryId": "wave12-ai-navigation",
    "accent": "lime",
    "module": "NavigationSystem",
    "buildCs": "NavigationSystem",
    "include": "NavMesh/RecastNavMesh.h",
    "kind": "AActor navigation data",
    "inherits": [
      "ANavigationData",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Navigation mesh that divides walkable level geometry into tiles and answers pathfinding and navigation queries.",
    "overview": "ARecastNavMesh is the navigation data actor generated for ordinary walking characters. Its settings describe the size of agents that can use it, the steepest walkable slope, and the size of its tiles. At runtime, gameplay code can project a position onto the mesh, choose a random nearby point for a wandering animal, or measure how close a character is to a wall.",
    "whenToUse": "Use ARecastNavMesh when you need details of a specific NavMesh. Use UNavigationSystemV1 to obtain navigation data and to run common queries that select the appropriate data for an agent.",
    "properties": [
      {
        "name": "AgentRadius",
        "type": "float",
        "desc": "Radius of the agent used when generating this NavMesh; the engine describes it as the radius of the smallest agent to traverse this mesh."
      },
      {
        "name": "AgentHeight",
        "type": "float",
        "desc": "Height of the tallest agent that will path on this NavMesh."
      },
      {
        "name": "AgentMaxSlope",
        "type": "float",
        "desc": "Maximum slope angle, in degrees, that an agent can walk on."
      },
      {
        "name": "TileSizeUU",
        "type": "float",
        "desc": "Size of a single NavMesh tile in world units. The minimum is 300."
      },
      {
        "name": "MinRegionArea",
        "type": "float",
        "desc": "Minimum region area. Smaller areas are discarded during generation."
      },
      {
        "name": "NavMeshResolutionParams",
        "type": "FNavMeshResolutionParam[]",
        "desc": "Per-resolution settings for cell size, cell height, and maximum step height."
      },
      {
        "name": "CellSize",
        "type": "float",
        "desc": "Deprecated property. Use NavMeshResolutionParams to configure cell size for each resolution."
      },
      {
        "name": "CellHeight",
        "type": "float",
        "desc": "Deprecated property. Use NavMeshResolutionParams to configure cell height for each resolution."
      },
      {
        "name": "AgentMaxStepHeight",
        "type": "float",
        "desc": "Deprecated property. Use NavMeshResolutionParams to configure maximum step height for each resolution."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "ProjectPoint",
        "signature": "virtual bool ProjectPoint(const FVector& Point, FNavLocation& OutLocation, const FVector& Extent, FSharedConstNavQueryFilter Filter = NULL, const UObject* Querier = NULL) const override",
        "summary": "Finds a point on the NavMesh near the given point, searching within the specified extent.",
        "params": [
          [
            "Point",
            "World position to project."
          ],
          [
            "OutLocation",
            "Receives the projected navigation location."
          ],
          [
            "Extent",
            "Half-size of the search box."
          ]
        ],
        "blueprint": "C++ only; use Project Point to Navigation in Blueprint",
        "snippetTitle": "Snap a clicked location onto the NavMesh",
        "snippet": "#include \"NavigationSystem.h\"\n#include \"NavMesh/RecastNavMesh.h\"\n\nbool SnapToNavMesh(UWorld* World, const FVector& Point, FVector& OutPoint)\n{\n    UNavigationSystemV1* Nav = UNavigationSystemV1::GetCurrent(World);\n    ARecastNavMesh* Mesh = Nav ? Cast<ARecastNavMesh>(Nav->GetDefaultNavDataInstance()) : nullptr;\n    if (!Mesh) return false;\n    FNavLocation Result;\n    if (!Mesh->ProjectPoint(Point, Result, FVector(100.f, 100.f, 250.f))) return false;\n    OutPoint = Result.Location;\n    return true;\n}"
      },
      {
        "name": "GetRandomPointInNavigableRadius",
        "signature": "virtual bool GetRandomPointInNavigableRadius(const FVector& Origin, float Radius, FNavLocation& OutResult, FSharedConstNavQueryFilter Filter = NULL, const UObject* Querier = NULL) const override",
        "summary": "Chooses a random navigable point within a radius of an origin.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Choose a nearby wandering destination",
        "snippet": "#include \"NavMesh/RecastNavMesh.h\"\n\nbool PickWanderPoint(ARecastNavMesh* Mesh, const FVector& Home, FVector& OutPoint)\n{\n    if (!Mesh) return false;\n    FNavLocation Result;\n    if (!Mesh->GetRandomPointInNavigableRadius(Home, 800.f, Result)) return false;\n    OutPoint = Result.Location;\n    return true;\n}"
      },
      {
        "name": "FindDistanceToWall",
        "signature": "FVector::FReal FindDistanceToWall(const FVector& StartLoc, FSharedConstNavQueryFilter Filter = nullptr, FVector::FReal MaxDistance = TNumericLimits<FVector::FReal>::Max(), FVector* OutClosestPointOnWall = nullptr) const",
        "summary": "Finds the distance to the closest wall and optionally returns the closest point on that wall.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "If no wall is found within MaxDistance, the function leaves OutClosestPointOnWall unchanged and the engine comment states that it returns 0.",
        "snippetTitle": "Avoid placing spawns too close to walls",
        "snippet": "#include \"NavMesh/RecastNavMesh.h\"\n\nbool IsNearNavMeshEdge(ARecastNavMesh* Mesh, const FVector& Position)\n{\n    if (!Mesh) return false;\n    FVector WallPoint = FVector::ZeroVector;\n    const FVector::FReal Distance = Mesh->FindDistanceToWall(Position, nullptr, 200.f, &WallPoint);\n    return Distance > 0.f && Distance < 150.f;\n}"
      },
      {
        "name": "GetNumActiveTiles",
        "signature": "int32 GetNumActiveTiles() const",
        "summary": "Returns the number of tiles that contain active navigation data.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "GetNavMeshTilesCount differs because it does not restrict the count to populated tiles.",
        "snippetTitle": "Log NavMesh tile usage",
        "snippet": "#include \"NavMesh/RecastNavMesh.h\"\n\nvoid LogNavMeshTiles(const ARecastNavMesh* Mesh)\n{\n    if (Mesh)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"NavMesh: %d active tiles, %d total\"),\n            Mesh->GetNumActiveTiles(), Mesh->GetNavMeshTilesCount());\n    }\n}"
      },
      {
        "name": "FindNearestPoly",
        "signature": "NavNodeRef FindNearestPoly(FVector const& Loc, FVector const& Extent, FSharedConstNavQueryFilter Filter = NULL, const UObject* Querier = NULL) const",
        "summary": "Returns the nearest NavMesh polygon to a location, or INVALID_NAVNODEREF if none is found.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Find the center of a nearby NavMesh polygon",
        "snippet": "#include \"NavMesh/RecastNavMesh.h\"\n\nbool GetNearbyPolygonCenter(const ARecastNavMesh* Mesh, const FVector& Position, FVector& OutCenter)\n{\n    if (!Mesh) return false;\n    const NavNodeRef Poly = Mesh->FindNearestPoly(Position, FVector(100.f, 100.f, 200.f));\n    return Poly != INVALID_NAVNODEREF && Mesh->GetPolyCenter(Poly, OutCenter);\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/NavigationSystem/NavMesh/ARecastNavMesh?application_version=5.9",
    "related": [
      "UNavigationSystemV1",
      "UNavigationPath",
      "FNavAgentProperties",
      "UNavArea",
      "UNavigationQueryFilter",
      "UNavigationInvokerComponent",
      "ANavLinkProxy"
    ]
  },
  {
    "name": "UNavArea",
    "category": "AI Movement Requests, Paths & Navigation Areas",
    "categoryId": "wave12-ai-navigation",
    "accent": "lime",
    "module": "NavigationSystem",
    "buildCs": "NavigationSystem",
    "include": "NavAreas/NavArea.h",
    "kind": "Abstract UObject navigation area",
    "inherits": [
      "UNavAreaBase",
      "UObject"
    ],
    "children": [
      "UNavArea_Default",
      "UNavArea_Obstacle",
      "UNavArea_Null"
    ],
    "oneLiner": "Definition of a type of navigation surface, including how costly it is to enter and travel through.",
    "overview": "Navigation areas let level designers label parts of the NavMesh, such as roads, mud, or hazardous ground. Pathfinding multiplies travel distance by DefaultCost and can add a fixed cost when entering the area. Apply an area with a UNavModifierComponent or a Nav Modifier Volume. Built-in subclasses include UNavArea_Default for regular ground, UNavArea_Obstacle for high-cost ground, and UNavArea_Null for areas that cannot be traversed.",
    "whenToUse": "Use UNavArea to define costs shared by all agents. Use UNavigationQueryFilter to change those costs or exclude areas for a particular kind of agent.",
    "properties": [
      {
        "name": "DefaultCost",
        "type": "float",
        "desc": "Multiplier applied to the distance traveled through this area."
      },
      {
        "name": "FixedAreaEnteringCost",
        "type": "float",
        "desc": "Protected fixed cost added when a path enters the area. Read it with GetFixedAreaEnteringCost()."
      },
      {
        "name": "DrawColor",
        "type": "FColor",
        "desc": "Color of this area in the navigation debug view."
      },
      {
        "name": "SupportedAgents",
        "type": "FNavAgentSelector",
        "desc": "Restricts the area to selected navigation agents."
      },
      {
        "name": "AreaFlags",
        "type": "uint16",
        "desc": "Protected flags applied to navigation data together with the area identifier."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetFixedAreaEnteringCost",
        "signature": "virtual float GetFixedAreaEnteringCost()",
        "summary": "Returns the fixed cost of entering this area.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Read the cost of entering an area",
        "snippet": "#include \"NavAreas/NavArea.h\"\n\nfloat ReadAreaEntryCost(TSubclassOf<UNavArea> AreaClass)\n{\n    UNavArea* Defaults = AreaClass ? AreaClass->GetDefaultObject<UNavArea>() : nullptr;\n    return Defaults ? Defaults->GetFixedAreaEnteringCost() : 0.f;\n}"
      },
      {
        "name": "HasFlags",
        "signature": "inline bool HasFlags(uint16 InFlags) const",
        "summary": "Returns true if the area has at least one of the given flags.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Test navigation area flags",
        "snippet": "#include \"NavAreas/NavArea.h\"\n\nbool AreaMatchesFlags(const UNavArea* Area, uint16 Flags)\n{\n    return Area && Area->HasFlags(Flags);\n}"
      },
      {
        "name": "IsSupportingAgent",
        "signature": "inline bool IsSupportingAgent(int32 AgentIndex) const",
        "summary": "Returns whether the area supports the navigation agent with the given index.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Check which agents an area supports",
        "snippet": "#include \"NavAreas/NavArea.h\"\n\nbool SupportsGuard(const UNavArea* Area, int32 GuardAgentIndex)\n{\n    return Area && Area->IsSupportingAgent(GuardAgentIndex);\n}"
      },
      {
        "name": "GetColor",
        "signature": "static FColor GetColor(UClass* AreaDefinitionClass)",
        "summary": "Returns the debug color declared for an area class.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Read the debug color of obstacle areas",
        "snippet": "#include \"NavAreas/NavArea.h\"\n#include \"NavAreas/NavArea_Obstacle.h\"\n\nFColor GetObstacleAreaColor()\n{\n    return UNavArea::GetColor(UNavArea_Obstacle::StaticClass());\n}"
      },
      {
        "name": "CopyFrom",
        "signature": "virtual void CopyFrom(TSubclassOf<UNavArea> AreaClass)",
        "summary": "Copies properties from another navigation area class.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Copy settings between navigation areas",
        "snippet": "#include \"NavAreas/NavArea.h\"\n#include \"NavModifierComponent.h\"\n#include \"NavAreas/NavArea_Default.h\"\n#include \"NavAreas/NavArea_Obstacle.h\"\n\nvoid CopyAreaDefaults(UNavArea* Area, TSubclassOf<UNavArea> Source)\n{\n    if (Area && Source)\n    {\n        Area->CopyFrom(Source);\n    }\n}\n\nvoid MakeDoorwayCostly(UNavModifierComponent* DoorModifier, bool bCostly)\n{\n    if (DoorModifier)\n    {\n        if (bCostly)\n        {\n            DoorModifier->SetAreaClass(UNavArea_Obstacle::StaticClass());\n        }\n        else\n        {\n            DoorModifier->SetAreaClass(UNavArea_Default::StaticClass());\n        }\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/NavigationSystem/NavAreas/UNavArea?application_version=5.9",
    "related": [
      "UNavModifierComponent",
      "UNavigationQueryFilter",
      "ARecastNavMesh",
      "UNavigationSystemV1",
      "UNavigationPath"
    ]
  },
  {
    "name": "UNavigationQueryFilter",
    "category": "AI Movement Requests, Paths & Navigation Areas",
    "categoryId": "wave12-ai-navigation",
    "accent": "lime",
    "module": "NavigationSystem",
    "buildCs": "NavigationSystem",
    "include": "NavFilters/NavigationQueryFilter.h",
    "kind": "Abstract UObject navigation filter",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Set of rules that changes navigation area costs or excludes areas for a particular pathfinding query.",
    "overview": "The same NavMesh can mean different things to different characters. A heavy vehicle may avoid mud, while a small scout ignores it, and a civilian may never enter a combat zone. UNavigationQueryFilter stores overrides per navigation area without changing the underlying NavMesh. Create a Blueprint or C++ subclass, configure its Areas, and pass the subclass to a movement request or a pathfinding query.",
    "whenToUse": "Use a query filter for agent-specific routing rules. Change UNavArea defaults when every agent should treat an area the same way.",
    "properties": [
      {
        "name": "Areas",
        "type": "TArray<FNavigationFilterArea>",
        "desc": "Overrides for navigation areas. Each entry selects an AreaClass and can override TravelCostOverride or EnteringCostOverride, or mark the area excluded with bIsExcluded."
      },
      {
        "name": "IncludeFlags",
        "type": "FNavigationFilterFlags",
        "desc": "Flags that navigation nodes must have to be used."
      },
      {
        "name": "ExcludeFlags",
        "type": "FNavigationFilterFlags",
        "desc": "Flags that prevent navigation nodes from being used."
      },
      {
        "name": "bInstantiateForQuerier",
        "type": "uint32",
        "desc": "Protected flag. When set, navigation data does not cache the filter, allowing it to be configured separately for each querier."
      },
      {
        "name": "bIsMetaFilter",
        "type": "uint32",
        "desc": "Protected flag. When set, GetSimpleFilterForAgent determines which filter class is actually used."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetQueryFilter",
        "signature": "static FSharedConstNavQueryFilter GetQueryFilter(const ANavigationData& NavData, TSubclassOf<UNavigationQueryFilter> FilterClass)",
        "summary": "Returns the runtime filter for the given navigation data, creating it on first access when needed.",
        "params": [
          [
            "NavData",
            "Navigation data on which the query runs."
          ],
          [
            "FilterClass",
            "Filter class to use."
          ]
        ],
        "blueprint": "C++ only",
        "snippetTitle": "Project a point using a navigation filter",
        "snippet": "#include \"NavFilters/NavigationQueryFilter.h\"\n#include \"NavMesh/RecastNavMesh.h\"\n\nbool ProjectWithFilter(ARecastNavMesh* Mesh, TSubclassOf<UNavigationQueryFilter> FilterClass,\n                       const FVector& Point, FVector& OutPoint)\n{\n    if (!Mesh) return false;\n    FSharedConstNavQueryFilter Filter = UNavigationQueryFilter::GetQueryFilter(*Mesh, FilterClass);\n    FNavLocation Result;\n    if (!Mesh->ProjectPoint(Point, Result, FVector(100.f, 100.f, 200.f), Filter)) return false;\n    OutPoint = Result.Location;\n    return true;\n}"
      },
      {
        "name": "AddTravelCostOverride",
        "signature": "void AddTravelCostOverride(TSubclassOf<UNavArea> AreaClass, float TravelCost)",
        "summary": "Protected helper for subclasses that adds or changes the travel-cost override for an area.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "This helper is protected. In a Blueprint subclass, configure the same overrides through the Areas array in Class Defaults.",
        "snippetTitle": "Use a custom travel cost",
        "snippet": "#include \"NavFilters/NavigationQueryFilter.h\"\n#include \"NavigationSystem.h\"\n#include \"NavigationPath.h\"\n\n// Inside the constructor of a UNavigationQueryFilter subclass:\n// AddTravelCostOverride(UNavArea_Mud::StaticClass(), 8.f);\n\ndouble MeasureFilteredRouteLength(AActor* Agent, const FVector& Goal,\n                                  TSubclassOf<UNavigationQueryFilter> FilterClass)\n{\n    if (!Agent) return 0.0;\n    UNavigationPath* Path = UNavigationSystemV1::FindPathToLocationSynchronously(\n        Agent, Agent->GetActorLocation(), Goal, Agent, FilterClass);\n    return Path && Path->IsValid() ? Path->GetPathLength() : 0.0;\n}"
      },
      {
        "name": "AddEnteringCostOverride",
        "signature": "void AddEnteringCostOverride(TSubclassOf<UNavArea> AreaClass, float EnteringCost)",
        "summary": "Protected helper that overrides the fixed cost paid when entering an area.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Make an agent reluctant to enter obstacles",
        "snippet": "#include \"NavFilters/NavigationQueryFilter.h\"\n#include \"NavAreas/NavArea_Obstacle.h\"\n\n// Inside the constructor of a UNavigationQueryFilter subclass:\nAddEnteringCostOverride(UNavArea_Obstacle::StaticClass(), 500.f);"
      },
      {
        "name": "AddExcludedArea",
        "signature": "void AddExcludedArea(TSubclassOf<UNavArea> AreaClass)",
        "summary": "Protected helper that prevents paths using this filter from entering an area.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Excluding an area can make a destination unreachable. Check UNavigationPath::IsPartial on the resulting path.",
        "snippetTitle": "Forbid an agent from entering an area",
        "snippet": "#include \"NavFilters/NavigationQueryFilter.h\"\n#include \"NavAreas/NavArea_Obstacle.h\"\n\n// Inside the constructor of a UNavigationQueryFilter subclass:\nAddExcludedArea(UNavArea_Obstacle::StaticClass());"
      },
      {
        "name": "InitializeFilter",
        "signature": "virtual void InitializeFilter(const ANavigationData& NavData, const UObject* Querier, FNavigationQueryFilter& Filter) const",
        "summary": "Protected virtual function that sets up the runtime filter for given navigation data. Override it in a C++ subclass to build a custom filter, calling Super::InitializeFilter to retain the configured behavior.",
        "params": [
          [
            "NavData",
            "Navigation data for which the filter is initialized."
          ],
          [
            "Querier",
            "Object requesting the filter."
          ],
          [
            "Filter",
            "Runtime filter to configure."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "bInstantiateForQuerier prevents caching when the filter must differ for each querier.",
        "snippetTitle": "Extend filter initialization",
        "snippet": "#include \"NavFilters/NavigationQueryFilter.h\"\n\nvoid UScoutNavFilter::InitializeFilter(const ANavigationData& NavData, const UObject* Querier,\n                                       FNavigationQueryFilter& Filter) const\n{\n    Super::InitializeFilter(NavData, Querier, Filter);\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/NavigationSystem/NavFilters/UNavigationQueryFilter?application_version=5.9",
    "related": [
      "UNavArea",
      "FAIMoveRequest",
      "UNavigationSystemV1",
      "UNavigationPath",
      "ARecastNavMesh",
      "UNavModifierComponent"
    ]
  },
  {
    "name": "FNavAgentProperties",
    "category": "AI Movement Requests, Paths & Navigation Areas",
    "categoryId": "wave12-ai-navigation",
    "accent": "lime",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "AI/Navigation/NavigationTypes.h",
    "kind": "Reflected struct",
    "inherits": [
      "FMovementProperties"
    ],
    "children": [],
    "oneLiner": "Size, movement capabilities, and preferred navigation data of a character that uses navigation.",
    "overview": "FNavAgentProperties describes an agent to the navigation system. Its radius and height help the system choose suitable navigation data, so a large monster and a small human can use different NavMeshes. Inherited movement flags say whether the agent can walk, jump, swim, or fly. Pass these properties to UNavigationSystemV1 when a navigation query must match a particular character.",
    "whenToUse": "Use FNavAgentProperties to describe an individual agent or query. Use ARecastNavMesh settings to control how a NavMesh itself is generated.",
    "properties": [
      {
        "name": "AgentRadius",
        "type": "float",
        "desc": "Radius, in centimeters, of the capsule used for navigation and pathfinding."
      },
      {
        "name": "AgentHeight",
        "type": "float",
        "desc": "Total height, in centimeters, of the capsule used for navigation and pathfinding."
      },
      {
        "name": "AgentStepHeight",
        "type": "float",
        "desc": "Step height for this agent. A value of -1 uses the default from the navigation data configuration."
      },
      {
        "name": "PreferredNavData",
        "type": "FSoftClassPath",
        "desc": "Preferred navigation data class. Null means any navigation data."
      },
      {
        "name": "NavWalkingSearchHeightScale",
        "type": "float",
        "desc": "Scale applied to the height of the bounds searched when projecting onto the NavMesh during nav walking."
      },
      {
        "name": "bCanWalk",
        "type": "uint8",
        "desc": "Inherited flag indicating that the agent can walk or move on the ground."
      },
      {
        "name": "bCanSwim",
        "type": "uint8",
        "desc": "Inherited flag indicating that the agent can swim."
      },
      {
        "name": "bCanFly",
        "type": "uint8",
        "desc": "Inherited flag indicating that the agent can fly. By default, the agent can use only navigation data with a matching flying capability."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FNavAgentProperties",
        "signature": "FNavAgentProperties(float Radius = -1.f, float Height = -1.f)",
        "summary": "Creates agent properties with the given radius and height. The default values of -1 produce an invalid description until dimensions are set.",
        "params": [],
        "blueprint": "Make Nav Agent Properties",
        "snippetTitle": "Find navigation data for a large monster",
        "snippet": "#include \"AI/Navigation/NavigationTypes.h\"\n#include \"NavigationSystem.h\"\n\nANavigationData* FindMonsterNavData(UWorld* World)\n{\n    UNavigationSystemV1* Nav = UNavigationSystemV1::GetCurrent(World);\n    if (!Nav) return nullptr;\n    FNavAgentProperties Monster(90.f, 260.f);\n    Monster.bCanWalk = true;\n    return Nav->GetNavDataForProps(Monster);\n}"
      },
      {
        "name": "IsValid",
        "signature": "inline bool IsValid() const",
        "summary": "Returns true if both AgentRadius and AgentHeight are greater than or equal to zero.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Check an agent description",
        "snippet": "#include \"AI/Navigation/NavigationTypes.h\"\n\nvoid LogAgent(const FNavAgentProperties& Agent)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Agent valid=%d radius=%.1f height=%.1f\"),\n        Agent.IsValid(), Agent.AgentRadius, Agent.AgentHeight);\n}"
      },
      {
        "name": "UpdateWithCollisionComponent",
        "signature": "void UpdateWithCollisionComponent(class UShapeComponent* CollisionComponent)",
        "summary": "Updates the agent properties from a collision shape component.",
        "params": [
          [
            "CollisionComponent",
            "Shape component whose dimensions describe the agent."
          ]
        ],
        "blueprint": "C++ only",
        "snippetTitle": "Derive navigation size from a character capsule",
        "snippet": "#include \"AI/Navigation/NavigationTypes.h\"\n#include \"Components/CapsuleComponent.h\"\n\nFNavAgentProperties MakeAgentFromCapsule(UCapsuleComponent* Capsule)\n{\n    FNavAgentProperties Agent;\n    if (Capsule)\n    {\n        Agent.UpdateWithCollisionComponent(Capsule);\n        Agent.bCanWalk = true;\n    }\n    return Agent;\n}"
      },
      {
        "name": "HasStepHeightOverride",
        "signature": "inline bool HasStepHeightOverride() const",
        "summary": "Returns true if AgentStepHeight is zero or greater, meaning this agent overrides the default step height.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Determine an agent’s step height",
        "snippet": "#include \"AI/Navigation/NavigationTypes.h\"\n\nfloat GetEffectiveStepHeight(const FNavAgentProperties& Agent, float DefaultStepHeight)\n{\n    return Agent.HasStepHeightOverride() ? Agent.AgentStepHeight : DefaultStepHeight;\n}"
      },
      {
        "name": "IsEquivalent",
        "signature": "inline bool IsEquivalent(const FNavAgentProperties& Other, float Precision = 5.f) const",
        "summary": "Compares two agent descriptions, allowing a tolerance in their dimensions and requiring matching navigation data.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Compare two navigation agents",
        "snippet": "#include \"AI/Navigation/NavigationTypes.h\"\n\nbool SameNavigationSize(const FNavAgentProperties& A, const FNavAgentProperties& B)\n{\n    return A.IsEquivalent(B, 5.f);\n}"
      },
      {
        "name": "IsNavDataMatching",
        "signature": "bool IsNavDataMatching(const FNavAgentProperties& Other) const",
        "summary": "Checks whether the navigation data requirements of two agent descriptions match.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Check navigation data compatibility",
        "snippet": "#include \"AI/Navigation/NavigationTypes.h\"\n\nbool CanShareNavData(const FNavAgentProperties& Agent, const FNavAgentProperties& MeshAgent)\n{\n    return Agent.IsNavDataMatching(MeshAgent);\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      },
      {
        "title": "Gameplay Framework",
        "slug": "gameplay/framework"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/AI/Navigation/FNavAgentProperties?application_version=5.9",
    "related": [
      "UNavigationSystemV1",
      "ARecastNavMesh",
      "UNavMovementComponent",
      "UCharacterMovementComponent",
      "UNavigationInvokerComponent",
      "UCapsuleComponent"
    ]
  }
];
