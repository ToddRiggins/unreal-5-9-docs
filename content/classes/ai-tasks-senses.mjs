// Wave 6 — Custom AI Tasks, Senses & Dynamic Nav (9 classes)
export const AI_TASKS_SENSES = [
  {
    "name": "UBTTaskNode",
    "related": ["UBTFunctionLibrary"],
    "category": "Custom AI Tasks, Senses & Dynamic Nav",
    "categoryId": "ai-tasks-senses",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "BehaviorTree/BTTaskNode.h",
    "kind": "UObject class",
    "inherits": [
      "UBTNode",
      "UObject"
    ],
    "children": [
      "UBTTask_BlackboardBase",
      "UBTTask_MoveTo",
      "UBTTask_Wait",
      "UBTTask_PlayAnimation"
    ],
    "oneLiner": "Leaf action node in a Behavior Tree where AI executes concrete gameplay actions like attacking, taking cover, reloading, or patrolling.",
    "overview": "UBTTaskNode (and its common subclass UBTTask_BlackboardBase) is the C++ base class for custom Behavior Tree actions. Tasks are instanced once per Behavior Tree asset by default (shared across all AI agents using that tree!), so per-agent runtime state should live in node memory structs or Blackboard keys rather than plain member variables.",
    "whenToUse": "Subclass UBTTaskNode (or UBTTask_BlackboardBase) whenever your AI needs a custom C++ leaf action—such as firing a burst, choosing a flank point, or activating a Gameplay Ability.",
    "properties": [
      {
        "name": "bNotifyTick",
        "type": "uint32",
        "desc": "Set true in the constructor if the task overrides TickTask() while InProgress."
      },
      {
        "name": "bNotifyTaskFinished",
        "type": "uint32",
        "desc": "Set true to receive OnTaskFinished() cleanup callbacks."
      },
      {
        "name": "bCreateNodeInstance",
        "type": "uint32",
        "desc": "Optional flag to instantiate one UObject per AI agent (slower; prefer node memory structs)."
      }
    ],
    "lifecycle": [
      {
        "name": "ExecuteTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)",
        "desc": "Runs when the tree enters this task; returns Succeeded, Failed, or InProgress."
      },
      {
        "name": "TickTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds)",
        "desc": "Runs each frame while the task is InProgress."
      },
      {
        "name": "AbortTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)",
        "desc": "Runs when a higher-priority branch aborts this task mid-execution."
      }
    ],
    "functions": [
      {
        "name": "ExecuteTask",
        "signature": "virtual EBTNodeResult::Type ExecuteTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)",
        "summary": "Entry point for the AI action; returns Succeeded/Failed immediately for instant tasks or InProgress for latent multi-frame actions.",
        "params": [
          [
            "OwnerComp",
            "Running BehaviorTreeComponent (provides GetAIOwner() and GetBlackboardComponent())."
          ],
          [
            "NodeMemory",
            "Per-agent scratchpad memory block allocated by the Behavior Tree."
          ]
        ],
        "blueprint": "Event Receive Execute AI (on BTTask_BlueprintBase)",
        "gotcha": "Do NOT store per-AI state in regular C++ member variables unless bCreateNodeInstance = true, because all AI agents share the same UBTTaskNode instance.",
        "snippetTitle": "Execute a melee attack task from C++",
        "snippet": "EBTNodeResult::Type UBTTask_MeleeAttack::ExecuteTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)\n{\n    AAIController* AICon = OwnerComp.GetAIOwner();\n    AMyEnemyCharacter* Enemy = AICon ? Cast<AMyEnemyCharacter>(AICon->GetPawn()) : nullptr;\n    if (!Enemy) return EBTNodeResult::Failed;\n\n    return Enemy->TryStartMeleeAttack() ? EBTNodeResult::Succeeded : EBTNodeResult::Failed;\n}"
      },
      {
        "name": "FinishLatentTask",
        "signature": "void FinishLatentTask(UBehaviorTreeComponent& OwnerComp, EBTNodeResult::Type TaskResult) const",
        "summary": "Completes an InProgress task from TickTask() or an async callback with either Succeeded or Failed.",
        "params": [
          [
            "OwnerComp",
            "The BehaviorTreeComponent running this task."
          ],
          [
            "TaskResult",
            "Final result (EBTNodeResult::Succeeded or EBTNodeResult::Failed)."
          ]
        ],
        "blueprint": "Finish Execute",
        "gotcha": "Forgetting to call FinishLatentTask() when ExecuteTask returns InProgress permanently stalls the AI agent's Behavior Tree.",
        "snippetTitle": "Complete a latent wait-for-reload task inside TickTask",
        "snippet": "void UBTTask_ReloadWeapon::TickTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds)\n{\n    if (AMyEnemyCharacter* Enemy = Cast<AMyEnemyCharacter>(OwnerComp.GetAIOwner()->GetPawn()))\n    {\n        if (!Enemy->IsReloading()) { FinishLatentTask(OwnerComp, EBTNodeResult::Succeeded); }\n    }\n}"
      },
      {
        "name": "AbortTask",
        "signature": "virtual EBTNodeResult::Type AbortTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)",
        "summary": "Cancels an InProgress task when a Decorator aborts the branch, stopping animations or timers and returning EBTNodeResult::Aborted.",
        "params": [
          [
            "OwnerComp",
            "Owning BehaviorTreeComponent."
          ],
          [
            "NodeMemory",
            "Per-agent node memory block."
          ]
        ],
        "blueprint": "Event Receive Abort AI",
        "gotcha": "If abort cleanup is async, return EBTNodeResult::InProgress and call FinishLatentAbort() once cleanup completes.",
        "snippetTitle": "Stop an enemy's charge attack cleanly on branch abort",
        "snippet": "EBTNodeResult::Type UBTTask_Charge::AbortTask(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)\n{\n    if (AMyEnemyCharacter* Enemy = Cast<AMyEnemyCharacter>(OwnerComp.GetAIOwner()->GetPawn()))\n    {\n        Enemy->CancelCharge();\n    }\n    return EBTNodeResult::Aborted;\n}"
      },
      {
        "name": "GetStaticDescription",
        "signature": "virtual FString GetStaticDescription() const override",
        "summary": "Returns concise summary text displayed directly inside the Behavior Tree editor graph node (e.g. target Blackboard key and range).",
        "params": [],
        "blueprint": "N/A (Editor node label)",
        "gotcha": "Implementing GetStaticDescription() makes complex Behavior Trees dramatically easier for designers to read at a glance.",
        "snippetTitle": "Show configured attack range right on the Behavior Tree node",
        "snippet": "FString UBTTask_MeleeAttack::GetStaticDescription() const\n{\n    return FString::Printf(TEXT(\"Melee Attack (Range: %.0f cm)\"), AttackRange);\n}"
      }
    ]
  },
  {
    "name": "UBTDecorator",
    "category": "Custom AI Tasks, Senses & Dynamic Nav",
    "categoryId": "ai-tasks-senses",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "BehaviorTree/BTDecorator.h",
    "kind": "UObject class",
    "inherits": [
      "UBTAuxiliaryNode",
      "UBTNode",
      "UObject"
    ],
    "children": [
      "UBTDecorator_Blackboard",
      "UBTDecorator_Cooldown",
      "UBTDecorator_DoesPathExist"
    ],
    "oneLiner": "Conditional gate attached to Behavior Tree branches that allows or blocks execution—and can abort lower-priority branches reactively when conditions flip.",
    "overview": "UBTDecorator acts as an if-statement on any Behavior Tree composite or task node. Beyond simple entry checks via CalculateRawConditionValue(), Decorators support FlowAbortMode (Self, LowerPriority, Both) so an AI patrol branch can immediately abort the instant a player enters line of sight.",
    "whenToUse": "Subclass UBTDecorator for reusable C++ AI conditions—such as checking if a target is within melee range, whether ammo is low, or whether a GameplayTag is present.",
    "properties": [
      {
        "name": "FlowAbortMode",
        "type": "TEnumAsByte<EBTFlowAbortMode::Type>",
        "desc": "Determines whether condition changes abort Self, LowerPriority, Both, or None."
      },
      {
        "name": "bInverseCondition",
        "type": "uint32",
        "desc": "Flips the boolean result of CalculateRawConditionValue() right in the Behavior Tree editor."
      }
    ],
    "lifecycle": [
      {
        "name": "CalculateRawConditionValue(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)",
        "desc": "Evaluates the boolean condition."
      },
      {
        "name": "OnBecomeRelevant(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)",
        "desc": "Subscribe to delegates or Blackboard observers when the branch becomes active."
      }
    ],
    "functions": [
      {
        "name": "CalculateRawConditionValue",
        "signature": "virtual bool CalculateRawConditionValue(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory) const",
        "summary": "Evaluates whether the attached Behavior Tree branch is permitted to run (before bInverseCondition is applied).",
        "params": [
          [
            "OwnerComp",
            "Running BehaviorTreeComponent."
          ],
          [
            "NodeMemory",
            "Per-agent node memory block."
          ]
        ],
        "blueprint": "Perform Condition Check AI (on BTDecorator_BlueprintBase)",
        "gotcha": "Keep CalculateRawConditionValue() fast and side-effect free because it may be evaluated multiple times per branch switch.",
        "snippetTitle": "Check if the enemy's target is inside melee attack range",
        "snippet": "bool UBTDecorator_InMeleeRange::CalculateRawConditionValue(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory) const\n{\n    const APawn* SelfPawn = OwnerComp.GetAIOwner() ? OwnerComp.GetAIOwner()->GetPawn() : nullptr;\n    const AActor* Target = Cast<AActor>(OwnerComp.GetBlackboardComponent()->GetValueAsObject(TargetKey.SelectedKeyName));\n    if (!SelfPawn || !Target) return false;\n    return FVector::DistSquared(SelfPawn->GetActorLocation(), Target->GetActorLocation()) <= FMath::Square(MeleeRange);\n}"
      },
      {
        "name": "ConditionalFlowAbort",
        "signature": "void ConditionalFlowAbort(UBehaviorTreeComponent& OwnerComp, EBTDecoratorAbortRequest RequestMode) const",
        "summary": "Requests the Behavior Tree to re-evaluate and abort Self or LowerPriority branches when an event-driven condition changes.",
        "params": [
          [
            "OwnerComp",
            "Owning BehaviorTreeComponent."
          ],
          [
            "RequestMode",
            "Whether to abort on condition passing or failing."
          ]
        ],
        "blueprint": "Automatic on Observer Aborts setting",
        "gotcha": "Calling OwnerComp.RequestExecution(this) from a delegate or TickNode triggers clean event-driven aborts without polling every frame.",
        "snippetTitle": "Trigger a reactive branch abort when a GameplayTag changes",
        "snippet": "void UBTDecorator_HasTag::OnTagChanged(UBehaviorTreeComponent* OwnerComp)\n{\n    if (OwnerComp)\n    {\n        OwnerComp->RequestExecution(this);\n    }\n}"
      },
      {
        "name": "IsInversed",
        "signature": "bool IsInversed() const",
        "summary": "Returns true if the designer checked Inverse Condition on this decorator node in the Behavior Tree editor.",
        "params": [],
        "blueprint": "Inverse Condition checkbox",
        "gotcha": "You do not need to negate your return value inside CalculateRawConditionValue(); the engine applies bInverseCondition automatically.",
        "snippetTitle": "Reflect the Inverse Condition flag in GetStaticDescription",
        "snippet": "FString UBTDecorator_InMeleeRange::GetStaticDescription() const\n{\n    return FString::Printf(TEXT(\"%sWithin %.0f cm of %s\"), IsInversed() ? TEXT(\"NOT \") : TEXT(\"\"), MeleeRange, *TargetKey.SelectedKeyName.ToString());\n}"
      },
      {
        "name": "GetFlowAbortMode",
        "signature": "EBTFlowAbortMode::Type GetFlowAbortMode() const",
        "summary": "Returns the decorator's configured abort policy (None, LowerPriority, Self, or Both).",
        "params": [],
        "blueprint": "Observer Aborts dropdown",
        "gotcha": "Only enable Observer Aborts on decorators that actually need reactive interruption; excessive ticking observers waste CPU in large AI crowds.",
        "snippetTitle": "Only subscribe to observers when FlowAbortMode is enabled",
        "snippet": "void UBTDecorator_HasTag::OnBecomeRelevant(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)\n{\n    if (GetFlowAbortMode() != EBTFlowAbortMode::None)\n    {\n        BindTagDelegate(OwnerComp);\n    }\n}"
      }
    ]
  },
  {
    "name": "UBTService",
    "category": "Custom AI Tasks, Senses & Dynamic Nav",
    "categoryId": "ai-tasks-senses",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "BehaviorTree/BTService.h",
    "kind": "UObject class",
    "inherits": [
      "UBTAuxiliaryNode",
      "UBTNode",
      "UObject"
    ],
    "children": [
      "UBTService_BlackboardBase",
      "UBTService_DefaultFocus",
      "UBTService_RunEQS"
    ],
    "oneLiner": "Periodic background updater attached to a Behavior Tree branch that refreshes Blackboard values (target distance, threat score, line of sight) at a configurable interval.",
    "overview": "UBTService runs on a timer (with optional RandomDeviation to stagger AI agents across frames) only while its parent branch is active. Instead of ticking expensive AI perception or target-selection logic every frame on AAIController::Tick, Services let you update Blackboard keys every 0.25–0.5 seconds solely during relevant states like Combat.",
    "whenToUse": "Subclass UBTService for periodic AI perception/evaluation jobs—such as picking the highest-threat enemy, updating distance to target, or checking flanking cover availability.",
    "properties": [
      {
        "name": "Interval",
        "type": "float",
        "desc": "Seconds between TickNode() executions (e.g. 0.5f)."
      },
      {
        "name": "RandomDeviation",
        "type": "float",
        "desc": "Random +/- seconds added to Interval to prevent all AI from ticking on the exact same frame."
      },
      {
        "name": "bCallTickOnSearchStart",
        "type": "uint32",
        "desc": "When true, runs TickNode() immediately when the branch starts instead of waiting one full Interval."
      }
    ],
    "lifecycle": [
      {
        "name": "TickNode(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds)",
        "desc": "Runs at the configured Interval while the parent branch is active."
      },
      {
        "name": "OnBecomeRelevant(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)",
        "desc": "Called when the parent branch activates."
      }
    ],
    "functions": [
      {
        "name": "TickNode",
        "signature": "virtual void TickNode(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds) override",
        "summary": "Periodic callback that evaluates world state and writes updated values to the agent's Blackboard.",
        "params": [
          [
            "OwnerComp",
            "Running BehaviorTreeComponent."
          ],
          [
            "NodeMemory",
            "Per-agent node memory block."
          ],
          [
            "DeltaSeconds",
            "Elapsed time since the previous service tick."
          ]
        ],
        "blueprint": "Event Receive Tick AI (on BTService_BlueprintBase)",
        "gotcha": "Always call Super::TickNode(OwnerComp, NodeMemory, DeltaSeconds) so the internal interval scheduler stays intact.",
        "snippetTitle": "Periodically update distance-to-target on the Blackboard",
        "snippet": "void UBTService_UpdateTargetDist::TickNode(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory, float DeltaSeconds)\n{\n    Super::TickNode(OwnerComp, NodeMemory, DeltaSeconds);\n    UBlackboardComponent* BB = OwnerComp.GetBlackboardComponent();\n    const APawn* SelfPawn = OwnerComp.GetAIOwner() ? OwnerComp.GetAIOwner()->GetPawn() : nullptr;\n    const AActor* Target = Cast<AActor>(BB->GetValueAsObject(TargetKey.SelectedKeyName));\n    const float Dist = (SelfPawn && Target) ? FVector::Dist(SelfPawn->GetActorLocation(), Target->GetActorLocation()) : BIG_NUMBER;\n    BB->SetValueAsFloat(DistanceKey.SelectedKeyName, Dist);\n}"
      },
      {
        "name": "OnSearchStart",
        "signature": "virtual void OnSearchStart(FBehaviorTreeSearchData& SearchData)",
        "summary": "Runs as the Behavior Tree begins searching down the composite branch this service is attached to.",
        "params": [
          [
            "SearchData",
            "Current Behavior Tree search context."
          ]
        ],
        "blueprint": "Event Receive Search Start AI",
        "gotcha": "Set bCallTickOnSearchStart = true in your constructor if Decorators inside the branch depend on fresh Blackboard values immediately on entry.",
        "snippetTitle": "Configure a service to tick immediately with staggered 0.25s intervals",
        "snippet": "UBTService_UpdateTargetDist::UBTService_UpdateTargetDist()\n{\n    NodeName = TEXT(\"Update Target Distance\");\n    Interval = 0.25f;\n    RandomDeviation = 0.05f;\n    bCallTickOnSearchStart = true;\n}"
      },
      {
        "name": "ScheduleNextTick",
        "signature": "void ScheduleNextTick(UBehaviorTreeComponent& OwnerComp, uint8* NodeMemory)",
        "summary": "Resets the service's interval timer using Interval and RandomDeviation.",
        "params": [
          [
            "OwnerComp",
            "Owning BehaviorTreeComponent."
          ],
          [
            "NodeMemory",
            "Per-agent node memory block."
          ]
        ],
        "blueprint": "N/A (C++ scheduler)",
        "gotcha": "Only call manually if you override custom timer scheduling; normal services schedule automatically.",
        "snippetTitle": "Use RandomDeviation to spread 50 AI ticks across frames",
        "snippet": "Interval = 0.5f;\nRandomDeviation = 0.15f; // Spreads service updates across 0.35s - 0.65s"
      },
      {
        "name": "GetStaticTickIntervalDescription",
        "signature": "FString GetStaticTickIntervalDescription() const",
        "summary": "Formats the service's tick interval and random deviation for display inside the Behavior Tree editor.",
        "params": [],
        "blueprint": "N/A (Editor display helper)",
        "gotcha": "Include this in GetStaticDescription() so designers immediately see how often the service runs.",
        "snippetTitle": "Display tick cadence inside the service's node description",
        "snippet": "FString UBTService_UpdateTargetDist::GetStaticDescription() const\n{\n    return FString::Printf(TEXT(\"Update %s (%s)\"), *DistanceKey.SelectedKeyName.ToString(), *GetStaticTickIntervalDescription());\n}"
      }
    ]
  },
  {
    "name": "UAISense_Sight",
    "related": ["UAISenseConfig_Sight", "FAIStimulus"],
    "category": "Custom AI Tasks, Senses & Dynamic Nav",
    "categoryId": "ai-tasks-senses",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Perception/AISense_Sight.h",
    "kind": "UAISense class",
    "inherits": [
      "UAISense",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Vision sense for UAIPerceptionComponent that performs budgeted async visibility traces within configurable sight radius, lose-sight radius, and peripheral FOV.",
    "overview": "UAISense_Sight manages all line-of-sight checks across the entire world inside UAIPerceptionSystem, time-slicing traces per frame so dozens of guards do not tank performance. Actors become visible by registering as sight stimuli (auto-registered for Pawns by default, or explicitly via UAIPerceptionStimuliSourceComponent).",
    "whenToUse": "Configure UAISenseConfig_Sight on an AIController's UAIPerceptionComponent for stealth guards, turret targeting, and enemy aggro detection.",
    "properties": [
      {
        "name": "MaxTracesPerTick",
        "type": "int32",
        "desc": "Budget cap on line-of-sight traces performed per frame across all listeners."
      },
      {
        "name": "MinQueriesPerTimeSliceCheck",
        "type": "int32",
        "desc": "Number of queries evaluated before checking the per-frame time slice budget."
      },
      {
        "name": "MaxTimeSlicePerTick",
        "type": "double",
        "desc": "Maximum CPU seconds spent on sight checks in a single tick."
      }
    ],
    "lifecycle": [
      {
        "name": "Update()",
        "desc": "Time-sliced visibility query pass that updates listeners and fires OnTargetPerceptionUpdated."
      }
    ],
    "functions": [
      {
        "name": "RegisterSource",
        "signature": "void RegisterSource(AActor& SourceActor)",
        "summary": "Registers an actor as a detectable visual stimulus so AI listeners with UAISenseConfig_Sight can spot it.",
        "params": [
          [
            "SourceActor",
            "Actor (such as a player pawn or decoy) to make visible to AI sight."
          ]
        ],
        "blueprint": "Register For Sense (UAIPerceptionStimuliSourceComponent)",
        "gotcha": "Non-pawn actors (like explosive barrels or dropped decoys) are invisible to AI sight unless registered via RegisterSource or UAIPerceptionStimuliSourceComponent.",
        "snippetTitle": "Configure a guard's Sight sense on UAIPerceptionComponent",
        "snippet": "UAISenseConfig_Sight* SightConfig = CreateDefaultSubobject<UAISenseConfig_Sight>(TEXT(\"SightConfig\"));\nSightConfig->SightRadius = 2000.0f;\nSightConfig->LoseSightRadius = 2400.0f;\nSightConfig->PeripheralVisionAngleDegrees = 65.0f;\nSightConfig->DetectionByAffiliation.bDetectEnemies = true;\nSightConfig->DetectionByAffiliation.bDetectNeutrals = true;\nPerceptionComp->ConfigureSense(*SightConfig);\nPerceptionComp->SetDominantSense(SightConfig->GetSenseImplementation());"
      },
      {
        "name": "StaticClass",
        "signature": "static UClass* StaticClass()",
        "summary": "Returns the UAISense_Sight class used to identify sight stimuli in OnTargetPerceptionUpdated callbacks.",
        "params": [],
        "blueprint": "Get Sense Class for Stimulus",
        "gotcha": "Always compare UAIPerceptionSystem::GetSenseClassForStimulus(this, Stimulus) == UAISense_Sight::StaticClass() when handling multiple senses.",
        "snippetTitle": "Branch on Sight vs Hearing inside OnTargetPerceptionUpdated",
        "snippet": "void AMyAIController::OnTargetPerceived(AActor* Actor, FAIStimulus Stimulus)\n{\n    if (UAIPerceptionSystem::GetSenseClassForStimulus(this, Stimulus) == UAISense_Sight::StaticClass())\n    {\n        bCanSeeTarget = Stimulus.WasSuccessfullySensed();\n        LastKnownLocation = Stimulus.StimulusLocation;\n    }\n}"
      },
      {
        "name": "RegisterTarget",
        "signature": "bool RegisterTarget(AActor& TargetActor, const TFunction<void(FAISightQuery&)>& OnAddedFunc = nullptr)",
        "summary": "Explicitly registers a target actor with the sight sense system, optionally customizing initial sight query state.",
        "params": [
          [
            "TargetActor",
            "Actor to add to the sight target registry."
          ],
          [
            "OnAddedFunc",
            "Optional callback invoked for each created sight query."
          ]
        ],
        "blueprint": "Register Perception Stimuli Source",
        "gotcha": "For custom visibility points (like checking shoulders/chest instead of just actor origin), implement IAISightTargetInterface on your character.",
        "snippetTitle": "Request immediate sight registration for a newly spawned decoy",
        "snippet": "UAIPerceptionSystem::RegisterPerceptionStimuliSource(GetWorld(), UAISense_Sight::StaticClass(), DecoyActor);"
      },
      {
        "name": "GetSenseID",
        "signature": "FAISenseID GetSenseID() const",
        "summary": "Returns the compact numeric ID identifying Sight inside UAIPerceptionSystem.",
        "params": [],
        "blueprint": "N/A (C++ perception API)",
        "gotcha": "By default, DetectionByAffiliation only detects Enemies; if you have not implemented IGenericTeamAgentInterface, enable bDetectNeutrals = true or AI will see nobody!",
        "snippetTitle": "Query all actors currently seen by an AI controller",
        "snippet": "TArray<AActor*> SeenActors;\nPerceptionComp->GetCurrentlyPerceivedActors(UAISense_Sight::StaticClass(), SeenActors);"
      }
    ]
  },
  {
    "name": "UAISense_Hearing",
    "related": ["UAISenseConfig_Hearing", "FAIStimulus"],
    "category": "Custom AI Tasks, Senses & Dynamic Nav",
    "categoryId": "ai-tasks-senses",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Perception/AISense_Hearing.h",
    "kind": "UAISense class",
    "inherits": [
      "UAISense",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Event-driven AI hearing sense that alerts guards to footsteps, gunshots, thrown distractions, and opening doors via ReportNoiseEvent.",
    "overview": "UAISense_Hearing decouples gameplay sound alerts from audio playback: whenever a player sprints, fires a rifle, or throws a bottle, you call UAISense_Hearing::ReportNoiseEvent() with a loudness, max range, and optional FName tag. Any AI with UAISenseConfig_Hearing inside range receives an FAIStimulus with the exact noise location and tag.",
    "whenToUse": "Use UAISense_Hearing for stealth games, guard investigations, gunshot alerts, and thrown-object distractions.",
    "properties": [
      {
        "name": "SpeedOfSoundSq",
        "type": "float",
        "desc": "Optional squared speed of sound for delayed hearing across large open worlds (0 = instant)."
      }
    ],
    "lifecycle": [
      {
        "name": "ReportNoiseEvent(...)",
        "desc": "Queues a noise event evaluated on the next perception update."
      }
    ],
    "functions": [
      {
        "name": "ReportNoiseEvent",
        "signature": "static void ReportNoiseEvent(UObject* WorldContextObject, FVector NoiseLocation, float Loudness = 1.0f, AActor* Instigator = nullptr, float MaxRange = 0.0f, FName Tag = NAME_None)",
        "summary": "Broadcasts a gameplay noise event at NoiseLocation so nearby AI listeners with UAISenseConfig_Hearing react.",
        "params": [
          [
            "WorldContextObject",
            "Any UObject with access to the active UWorld (e.g. this)."
          ],
          [
            "NoiseLocation",
            "World position where the sound originated."
          ],
          [
            "Loudness",
            "Multiplier scaling the listener's HearingRange (1.0 = normal)."
          ],
          [
            "Instigator",
            "Actor responsible for making the sound (used for affiliation checks)."
          ],
          [
            "MaxRange",
            "Hard radius cap in cm beyond which no AI hears the sound (0 = uncapped)."
          ],
          [
            "Tag",
            "Optional FName label such as 'Footstep', 'Gunshot', or 'GlassBreak'."
          ]
        ],
        "blueprint": "Report Noise Event",
        "gotcha": "Playing a USoundBase does NOT automatically alert AI—you must explicitly call ReportNoiseEvent() (or PawnNoiseEmitter) when you want guards to hear it.",
        "snippetTitle": "Alert nearby guards when a player fires an unsuppressed weapon",
        "snippet": "UAISense_Hearing::ReportNoiseEvent(\n    GetWorld(),\n    MuzzleLocation,\n    1.5f,\n    this,\n    3500.0f,\n    FName(\"Gunshot\")\n);"
      },
      {
        "name": "RegisterNoiseEvent",
        "signature": "void RegisterNoiseEvent(const FAINoiseEvent& Event)",
        "summary": "Instance method on the Hearing sense that queues a pre-built FAINoiseEvent struct directly.",
        "params": [
          [
            "Event",
            "FAINoiseEvent containing location, loudness, instigator, max range, and tag."
          ]
        ],
        "blueprint": "Report Noise Event",
        "gotcha": "Just like Sight, remember to set DetectionByAffiliation.bDetectNeutrals = true on UAISenseConfig_Hearing if you do not use Team IDs.",
        "snippetTitle": "Configure a guard's Hearing sense with a 15m radius",
        "snippet": "UAISenseConfig_Hearing* HearingConfig = CreateDefaultSubobject<UAISenseConfig_Hearing>(TEXT(\"HearingConfig\"));\nHearingConfig->HearingRange = 1500.0f;\nHearingConfig->DetectionByAffiliation.bDetectEnemies = true;\nHearingConfig->DetectionByAffiliation.bDetectNeutrals = true;\nPerceptionComp->ConfigureSense(*HearingConfig);"
      },
      {
        "name": "StaticClass",
        "signature": "static UClass* StaticClass()",
        "summary": "Returns the UAISense_Hearing UClass for filtering incoming FAIStimulus events by sense type.",
        "params": [],
        "blueprint": "Get Sense Class for Stimulus",
        "gotcha": "Inspect Stimulus.Tag inside OnTargetPerceptionUpdated to distinguish minor footsteps from high-priority gunshots.",
        "snippetTitle": "Investigate a heard noise location in OnTargetPerceptionUpdated",
        "snippet": "if (UAIPerceptionSystem::GetSenseClassForStimulus(this, Stimulus) == UAISense_Hearing::StaticClass())\n{\n    if (Stimulus.WasSuccessfullySensed())\n    {\n        Blackboard->SetValueAsVector(FName(\"InvestigateLocation\"), Stimulus.StimulusLocation);\n    }\n}"
      },
      {
        "name": "GetSenseID",
        "signature": "FAISenseID GetSenseID() const",
        "summary": "Returns the unique FAISenseID for querying or forgetting hearing stimuli on UAIPerceptionComponent.",
        "params": [],
        "blueprint": "N/A (C++ perception API)",
        "gotcha": "Set HearingConfig->SetMaxAge(5.0f) so old noise stimuli expire cleanly instead of lingering forever.",
        "snippetTitle": "Query all actors heard recently by this AI",
        "snippet": "TArray<AActor*> HeardActors;\nPerceptionComp->GetKnownPerceivedActors(UAISense_Hearing::StaticClass(), HeardActors);"
      }
    ]
  },
  {
    "name": "UAISense_Damage",
    "category": "Custom AI Tasks, Senses & Dynamic Nav",
    "categoryId": "ai-tasks-senses",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Perception/AISense_Damage.h",
    "kind": "UAISense class",
    "inherits": [
      "UAISense",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Combat-awareness AI sense that immediately notifies an AI agent when it takes damage—even from behind or outside sight range.",
    "overview": "UAISense_Damage solves the classic stealth/shooter problem where a player snipes an enemy from outside sight range and the enemy stands still. Calling UAISense_Damage::ReportDamageEvent() delivers both the hit location and the attacker's location directly into the enemy's UAIPerceptionComponent so it can spin around, take cover, or counter-attack.",
    "whenToUse": "Use UAISense_Damage alongside Sight and Hearing so AI enemies react immediately when damaged by bullets, melee hits, or GameplayEffects.",
    "properties": [
      {
        "name": "RegisteredEvents",
        "type": "TArray<FAIDamageEvent>",
        "desc": "Pending damage events queued for delivery on the next perception tick."
      }
    ],
    "lifecycle": [
      {
        "name": "ReportDamageEvent(...)",
        "desc": "Queues an FAIDamageEvent for the damaged AI actor's perception component."
      }
    ],
    "functions": [
      {
        "name": "ReportDamageEvent",
        "signature": "static void ReportDamageEvent(UObject* WorldContextObject, AActor* DamagedActor, AActor* Instigator, float DamageAmount, FVector EventLocation, FVector HitLocation, FName Tag = NAME_None)",
        "summary": "Notifies DamagedActor's AI Perception system that it was hurt by Instigator, delivering both the attacker's position and impact point.",
        "params": [
          [
            "WorldContextObject",
            "Any UObject with access to the UWorld."
          ],
          [
            "DamagedActor",
            "The AI pawn that took damage."
          ],
          [
            "Instigator",
            "The attacker actor responsible for the damage."
          ],
          [
            "DamageAmount",
            "Numeric damage dealt (stored in Stimulus.Strength)."
          ],
          [
            "EventLocation",
            "World location of the attacker (or damage source)."
          ],
          [
            "HitLocation",
            "Exact world location of the impact."
          ]
        ],
        "blueprint": "Report Damage Event",
        "gotcha": "If you apply damage through GAS GameplayEffects instead of AActor::TakeDamage, you must call ReportDamageEvent() manually in your AttributeSet or damage execution.",
        "snippetTitle": "Alert an enemy AI when it takes damage from a sniper shot",
        "snippet": "UAISense_Damage::ReportDamageEvent(\n    GetWorld(),\n    HitEnemyPawn,\n    AttackerPawn,\n    DamageDealt,\n    AttackerPawn->GetActorLocation(),\n    HitResult.ImpactPoint\n);"
      },
      {
        "name": "RegisterEvent",
        "signature": "void RegisterEvent(const FAIDamageEvent& Event)",
        "summary": "Queues a pre-constructed FAIDamageEvent directly on the UAISense_Damage instance.",
        "params": [
          [
            "Event",
            "Damage event struct describing damaged actor, instigator, amount, and locations."
          ]
        ],
        "blueprint": "Report Damage Event",
        "gotcha": "Add a UAISenseConfig_Damage to your AIController's UAIPerceptionComponent or ReportDamageEvent() will be ignored.",
        "snippetTitle": "Enable the Damage sense on an AIController's perception component",
        "snippet": "UAISenseConfig_Damage* DamageConfig = CreateDefaultSubobject<UAISenseConfig_Damage>(TEXT(\"DamageConfig\"));\nDamageConfig->SetMaxAge(10.0f);\nPerceptionComp->ConfigureSense(*DamageConfig);"
      },
      {
        "name": "StaticClass",
        "signature": "static UClass* StaticClass()",
        "summary": "Returns the UAISense_Damage class for identifying damage stimuli inside OnTargetPerceptionUpdated.",
        "params": [],
        "blueprint": "Get Sense Class for Stimulus",
        "gotcha": "Stimulus.Strength holds the DamageAmount passed to ReportDamageEvent, useful for threat-table weighting.",
        "snippetTitle": "Turn toward an unseen attacker when taking damage",
        "snippet": "if (UAIPerceptionSystem::GetSenseClassForStimulus(this, Stimulus) == UAISense_Damage::StaticClass())\n{\n    Blackboard->SetValueAsObject(FName(\"TargetActor\"), Actor);\n    Blackboard->SetValueAsVector(FName(\"LastKnownLocation\"), Stimulus.StimulusLocation);\n}"
      },
      {
        "name": "GetSenseID",
        "signature": "FAISenseID GetSenseID() const",
        "summary": "Returns the FAISenseID for querying damage-perceived actors.",
        "params": [],
        "blueprint": "N/A (C++ perception API)",
        "gotcha": "Use Stimulus.ReceiverLocation vs Stimulus.StimulusLocation to compute the incoming damage direction vector for directional hit-react animations.",
        "snippetTitle": "Compute incoming damage direction from a Damage stimulus",
        "snippet": "const FVector DirToAttacker = (Stimulus.StimulusLocation - Stimulus.ReceiverLocation).GetSafeNormal2D();"
      }
    ]
  },
  {
    "name": "UCrowdFollowingComponent",
    "category": "Custom AI Tasks, Senses & Dynamic Nav",
    "categoryId": "ai-tasks-senses",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Navigation/CrowdFollowingComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UPathFollowingComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Detour Crowd drop-in replacement for UPathFollowingComponent that steers groups of AI characters smoothly around each other without clumping or deadlocking.",
    "overview": "Standard UPathFollowingComponent walks blindly along navmesh corridors, causing enemies to pile up in doorways. Swapping it for UCrowdFollowingComponent in your AAIController constructor enables Recast/Detour local crowd avoidance, separation forces, and obstacle anticipation across dozens of simultaneous AI agents.",
    "whenToUse": "Use UCrowdFollowingComponent (or inherit from ADetourCrowdAIController) whenever multiple AI agents navigate tight corridors, doorways, or melee swarms together.",
    "properties": [
      {
        "name": "CrowdSimulationState",
        "type": "ECrowdSimulationState",
        "desc": "Enables or disables Detour crowd steering for this agent."
      }
    ],
    "lifecycle": [
      {
        "name": "Initialize()",
        "desc": "Registers the AI agent with the world's UCrowdManager."
      },
      {
        "name": "Cleanup()",
        "desc": "Unregisters the agent from UCrowdManager when destroyed or unpossessed."
      }
    ],
    "functions": [
      {
        "name": "SetCrowdSeparation",
        "signature": "void SetCrowdSeparation(bool bEnable, bool bFromCrowdManager = false)",
        "summary": "Enables or disables local separation steering so nearby agents push gently away from one another.",
        "params": [
          [
            "bEnable",
            "True to enable separation steering."
          ],
          [
            "bFromCrowdManager",
            "Internal flag; leave false in gameplay code."
          ]
        ],
        "blueprint": "N/A (C++ AIController setup)",
        "gotcha": "Install UCrowdFollowingComponent in your AAIController constructor using ObjectInitializer.SetDefaultSubobjectClass<UCrowdFollowingComponent>(TEXT(\"PathFollowingComponent\")).",
        "snippetTitle": "Wire Detour Crowd avoidance in a custom AAIController constructor",
        "snippet": "AMyCrowdAIController::AMyCrowdAIController(const FObjectInitializer& ObjectInitializer)\n    : Super(ObjectInitializer.SetDefaultSubobjectClass<UCrowdFollowingComponent>(TEXT(\"PathFollowingComponent\")))\n{\n}\n\nvoid AMyCrowdAIController::BeginPlay()\n{\n    Super::BeginPlay();\n    if (auto* CrowdComp = Cast<UCrowdFollowingComponent>(GetPathFollowingComponent()))\n    {\n        CrowdComp->SetCrowdSeparation(true);\n        CrowdComp->SetCrowdSeparationWeight(50.0f);\n        CrowdComp->SetCrowdAvoidanceQuality(ECrowdAvoidanceQuality::Good);\n    }\n}"
      },
      {
        "name": "SetCrowdSeparationWeight",
        "signature": "void SetCrowdSeparationWeight(float Weight, bool bFromCrowdManager = false)",
        "summary": "Controls how strongly agents push apart from neighboring crowd members (higher values keep wider personal space).",
        "params": [
          [
            "Weight",
            "Separation weight (typical values 20.0 to 100.0)."
          ],
          [
            "bFromCrowdManager",
            "Leave false in gameplay code."
          ]
        ],
        "blueprint": "N/A (C++ tuning)",
        "gotcha": "Very high separation weights can push agents off narrow bridges or out of melee range; tune alongside CrowdAvoidanceRangeMultiplier.",
        "snippetTitle": "Tighten separation for a swarming zombie horde",
        "snippet": "CrowdComp->SetCrowdSeparationWeight(15.0f);\nCrowdComp->SetCrowdAvoidanceRangeMultiplier(0.8f);"
      },
      {
        "name": "SetCrowdAvoidanceQuality",
        "signature": "void SetCrowdAvoidanceQuality(ECrowdAvoidanceQuality::Type Quality, bool bFromCrowdManager = false)",
        "summary": "Selects the Detour velocity-obstacle sampling quality (Low, Medium, Good, High) trading CPU for smoother avoidance.",
        "params": [
          [
            "Quality",
            "Sampling quality tier from ECrowdAvoidanceQuality."
          ],
          [
            "bFromCrowdManager",
            "Leave false in gameplay code."
          ]
        ],
        "blueprint": "N/A (C++ tuning)",
        "gotcha": "Use Medium or Good for 20–50 active agents; High quality is best reserved for hero companions or small squads.",
        "snippetTitle": "Set High avoidance quality on a player companion AI",
        "snippet": "CrowdComp->SetCrowdAvoidanceQuality(ECrowdAvoidanceQuality::High);"
      },
      {
        "name": "SetCrowdSimulationState",
        "signature": "void SetCrowdSimulationState(ECrowdSimulationState NewState)",
        "summary": "Switches between full crowd steering (Enabled), obstacle-only avoidance (ObstacleOnly), or Disabled.",
        "params": [
          [
            "NewState",
            "Desired ECrowdSimulationState mode."
          ]
        ],
        "blueprint": "N/A (C++ runtime control)",
        "gotcha": "Temporarily set ObstacleOnly or Disabled when playing scripted root-motion cutscenes or synchronized finishers so crowd forces do not shove the actor.",
        "snippetTitle": "Suspend crowd steering during a scripted takedown animation",
        "snippet": "CrowdComp->SetCrowdSimulationState(ECrowdSimulationState::Disabled);"
      }
    ]
  },
  {
    "name": "UNavigationInvokerComponent",
    "category": "Custom AI Tasks, Senses & Dynamic Nav",
    "categoryId": "ai-tasks-senses",
    "accent": "orange",
    "module": "NavigationSystem",
    "buildCs": "NavigationSystem",
    "include": "NavigationInvokerComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Streaming navmesh generator component that dynamically builds NavMesh tiles only around active players and AI in large open worlds.",
    "overview": "Baking a static NavMesh across a multi-kilometer open world consumes gigabytes of memory and takes forever to rebuild. Enabling 'Generate Navigation Only Around Navigation Invokers' in Project Settings and attaching UNavigationInvokerComponent to players and active AI dynamically generates navmesh tiles within TileGenerationRadius and evicts them outside TileRemovalRadius.",
    "whenToUse": "Attach UNavigationInvokerComponent to players, AI characters, or dynamic encounter spawners in World Partition open worlds or procedurally generated levels.",
    "properties": [
      {
        "name": "TileGenerationRadius",
        "type": "float",
        "desc": "Radius in cm around this actor within which NavMesh tiles are generated (default 3000)."
      },
      {
        "name": "TileRemovalRadius",
        "type": "float",
        "desc": "Radius in cm beyond which generated tiles are evicted when no other invoker overlaps them (default 5000)."
      },
      {
        "name": "SupportedAgents",
        "type": "FNavAgentSelector",
        "desc": "Which NavMesh agent sizes this invoker generates tiles for."
      }
    ],
    "lifecycle": [
      {
        "name": "Activate()",
        "desc": "Registers the owning actor with UNavigationSystemV1 as a live navigation invoker."
      },
      {
        "name": "Deactivate()",
        "desc": "Unregisters the invoker so tiles around it can be freed."
      }
    ],
    "functions": [
      {
        "name": "SetGenerationRadii",
        "signature": "void SetGenerationRadii(const float GenerationRadius, const float RemovalRadius)",
        "summary": "Configures the inner generation radius and outer eviction radius in centimeters.",
        "params": [
          [
            "GenerationRadius",
            "Radius around the actor where navmesh tiles are built."
          ],
          [
            "RemovalRadius",
            "Larger radius beyond which tiles are removed (must exceed GenerationRadius to avoid thrashing)."
          ]
        ],
        "blueprint": "Set Generation Radii",
        "gotcha": "Always keep RemovalRadius significantly larger than GenerationRadius (e.g. 3500 vs 5500) so moving back and forth does not constantly rebuild and discard tiles.",
        "snippetTitle": "Attach and configure a Navigation Invoker on an open-world character",
        "snippet": "NavInvoker = CreateDefaultSubobject<UNavigationInvokerComponent>(TEXT(\"NavInvoker\"));\nNavInvoker->SetGenerationRadii(3500.0f, 5500.0f);"
      },
      {
        "name": "RegisterWithNavigationSystem",
        "signature": "void RegisterWithNavigationSystem(UNavigationSystemV1& NavSys)",
        "summary": "Explicitly registers this invoker with the world's navigation system (called automatically on Activate).",
        "params": [
          [
            "NavSys",
            "Active UNavigationSystemV1 reference."
          ]
        ],
        "blueprint": "Automatic when component is active",
        "gotcha": "Remember to enable Project Settings -> Navigation System -> Generate Navigation Only Around Navigation Invokers AND set RecastNavMesh Runtime Generation to Dynamic.",
        "snippetTitle": "Toggle an AI's Navigation Invoker when entering or leaving dormancy",
        "snippet": "void AMyOpenWorldAI::SetAISleeping(bool bSleep)\n{\n    NavInvoker->SetActive(!bSleep);\n}"
      },
      {
        "name": "GetGenerationRadius",
        "signature": "float GetGenerationRadius() const",
        "summary": "Returns the current tile generation radius in centimeters.",
        "params": [],
        "blueprint": "Get Generation Radius",
        "gotcha": "Ensure GenerationRadius is larger than your AI's patrol or combat engagement distance so paths never terminate at an ungenerated tile edge.",
        "snippetTitle": "Scale patrol radius safely inside the invoker's generation radius",
        "snippet": "const float SafePatrolRadius = NavInvoker->GetGenerationRadius() * 0.75f;"
      },
      {
        "name": "GetRemovalRadius",
        "signature": "float GetRemovalRadius() const",
        "summary": "Returns the current tile eviction radius in centimeters.",
        "params": [],
        "blueprint": "Get Removal Radius",
        "gotcha": "In multiplayer, attach Navigation Invokers to every player character on the server so AI around each player have valid navmesh.",
        "snippetTitle": "Expand invoker radii when mounting a fast vehicle",
        "snippet": "void AMyHero::OnMountVehicle()\n{\n    NavInvoker->SetGenerationRadii(6000.0f, 9000.0f);\n}"
      }
    ]
  },
  {
    "name": "UNavModifierComponent",
    "related": ["UNavArea", "UNavigationQueryFilter"],
    "category": "Custom AI Tasks, Senses & Dynamic Nav",
    "categoryId": "ai-tasks-senses",
    "accent": "orange",
    "module": "NavigationSystem",
    "buildCs": "NavigationSystem",
    "include": "NavModifierComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UNavRelevantComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Component that stamps a custom NavArea cost (Obstacle, Null/Blocked, Swamp, Hazard) onto the NavMesh around doors, traps, fire pools, or barricades.",
    "overview": "UNavModifierComponent marks a region of the NavMesh with a specific UNavArea class—such as UNavArea_Null to block AI completely behind a locked door, or a custom UNavArea_Hazard with high travel cost so AI steer around fire puddles unless forced through. With Dynamic Modifiers Only enabled on the NavMesh, runtime swaps are super fast.",
    "whenToUse": "Attach UNavModifierComponent to locked doors, destructible barricades, fire/acid hazards, mud patches, or dynamic cover props to steer AI cleanly.",
    "properties": [
      {
        "name": "AreaClass",
        "type": "TSubclassOf<UNavArea>",
        "desc": "NavArea class stamped onto the NavMesh (e.g. UNavArea_Null, UNavArea_Obstacle, or custom hazard area)."
      },
      {
        "name": "FailsafeExtent",
        "type": "FVector",
        "desc": "Box half-extent used when the owning actor has no colliding primitive components."
      },
      {
        "name": "bIncludeAgentHeight",
        "type": "uint8",
        "desc": "Expands the modifier vertically to cover the agent's full capsule height."
      }
    ],
    "lifecycle": [
      {
        "name": "CalcAndCacheBounds()",
        "desc": "Computes the world bounding box stamped into the NavMesh."
      }
    ],
    "functions": [
      {
        "name": "SetAreaClass",
        "signature": "void SetAreaClass(TSubclassOf<UNavArea> NewAreaClass)",
        "summary": "Swaps the NavArea class at runtime and marks the overlapping NavMesh tiles dirty so AI immediately re-route.",
        "params": [
          [
            "NewAreaClass",
            "New UNavArea subclass (e.g. UNavArea_Default when a door unlocks, UNavArea_Null when locked)."
          ]
        ],
        "blueprint": "Set Area Class",
        "gotcha": "Set RecastNavMesh Runtime Generation to 'Dynamic Modifiers Only' (or 'Dynamic') in Project Settings, otherwise runtime SetAreaClass() calls have no effect.",
        "snippetTitle": "Block or unblock AI pathfinding when a door locks or opens",
        "snippet": "void AMyDoorActor::SetDoorLocked(bool bLocked)\n{\n    bIsLocked = bLocked;\n    NavModifier->SetAreaClass(bLocked ? UNavArea_Null::StaticClass() : UNavArea_Default::StaticClass());\n}"
      },
      {
        "name": "RefreshNavigationModifiers",
        "signature": "void RefreshNavigationModifiers()",
        "summary": "Recomputes cached bounds and pushes an updated navigation modifier entry to UNavigationSystemV1 after resizing or moving the actor.",
        "params": [],
        "blueprint": "Refresh Navigation Modifiers",
        "gotcha": "Call RefreshNavigationModifiers() after dynamically scaling a fire hazard or expanding a barricade mesh.",
        "snippetTitle": "Update NavMesh hazard area when a fire pool expands",
        "snippet": "void AFireHazard::SetRadius(float NewRadius)\n{\n    NavModifier->FailsafeExtent = FVector(NewRadius, NewRadius, 120.0f);\n    NavModifier->RefreshNavigationModifiers();\n}"
      },
      {
        "name": "SetNavigationRelevancy",
        "signature": "void SetNavigationRelevancy(bool bRelevant)",
        "summary": "Turns the modifier's effect on the NavMesh completely on or off without destroying the component.",
        "params": [
          [
            "bRelevant",
            "True to affect the NavMesh; false to ignore."
          ]
        ],
        "blueprint": "Set Navigation Relevancy",
        "gotcha": "Turning off relevancy when a hazard extinguishes is cleaner than leaving a UNavArea_Default stamp behind.",
        "snippetTitle": "Disable a fire hazard's NavModifier once extinguished",
        "snippet": "NavModifier->SetNavigationRelevancy(false);"
      },
      {
        "name": "GetNavigationBounds",
        "signature": "virtual FBox GetNavigationBounds() const override",
        "summary": "Returns the world-space FBox currently being stamped onto the NavMesh.",
        "params": [],
        "blueprint": "N/A (C++ debug/query)",
        "gotcha": "Press 'P' in the viewport (or run 'show Navigation') to visualize NavModifier colors live—red for Null, custom colors for hazard areas.",
        "snippetTitle": "Draw the active NavModifier bounds for debugging",
        "snippet": "const FBox Bounds = NavModifier->GetNavigationBounds();\nDrawDebugBox(GetWorld(), Bounds.GetCenter(), Bounds.GetExtent(), FColor::Red, false, 2.0f);"
      }
    ]
  }
];
