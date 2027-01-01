// Wave 2 — AI & Navigation (6 classes)
export const AI_NAVIGATION = [
  {
    name: 'AAIController',
    related: ["AController", "FAIMoveRequest", "UBrainComponent", "UAIBlueprintHelperLibrary"],
    category: 'AI & Navigation',
    categoryId: 'ai-navigation',
    accent: 'orange',
    module: 'AIModule',
    buildCs: 'AIModule',
    include: 'AIController.h',
    kind: 'AActor class',
    inherits: ['AController', 'AActor', 'UObject'],
    children: [],
    oneLiner: 'The AI "brain" controller that possesses an APawn or ACharacter, issues NavMesh movement requests, manages focus, and runs Behavior Trees or StateTrees.',
    overview: 'Just as APlayerController translates human input into Pawn commands, AAIController drives autonomous NPCs on the server. It owns a UPathFollowingComponent for NavMesh movement, optionally owns a UAIPerceptionComponent for sight/hearing, and launches either a Behavior Tree (RunBehaviorTree) or a UStateTreeComponent.',
    whenToUse: 'Subclass AAIController for enemies, companions, villagers, and autonomous vehicles. Set your Pawn\'s AIControllerClass property to your subclass and AutoPossessAI to PlacedInWorldOrSpawned.',
    properties: [
      { name: 'BrainComponent', type: 'TObjectPtr<UBrainComponent>', desc: 'Active decision-making component (UBehaviorTreeComponent or UStateTreeComponent).' },
      { name: 'Blackboard', type: 'TObjectPtr<UBlackboardComponent>', desc: 'Shared key-value memory used by Behavior Trees.' },
      { name: 'PerceptionComponent', type: 'TObjectPtr<UAIPerceptionComponent>', desc: 'Optional sight/hearing/damage perception component.' },
    ],
    lifecycle: [
      { name: 'OnPossess(APawn* InPawn)', desc: 'Runs on the server when the controller takes over a Pawn. Start your Behavior Tree or StateTree here.' },
      { name: 'OnMoveCompleted(FAIRequestID RequestID, const FPathFollowingResult& Result)', desc: 'Runs when a MoveToActor/MoveToLocation finishes, fails, or is aborted.' },
    ],
    functions: [
      {
        name: 'MoveToActor',
        signature: 'EPathFollowingRequestResult::Type MoveToActor(AActor* Goal, float AcceptanceRadius = -1, bool bStopOnOverlap = true, bool bUsePathfinding = true, bool bCanStrafe = true, TSubclassOf<UNavigationQueryFilter> FilterClass = nullptr, bool bAllowPartialPath = true)',
        summary: 'Requests NavMesh pathfinding to continuously chase a moving target Actor until within AcceptanceRadius.',
        params: [
          ['Goal', 'Target Actor to follow (path automatically repaths as Goal moves).'],
          ['AcceptanceRadius', 'Distance in cm at which arrival succeeds (-1 uses default).'],
          ['bStopOnOverlap', 'Adds Pawn + Goal capsule radii to the acceptance threshold.'],
          ['bUsePathfinding', 'True to follow the NavMesh; false to walk in a straight line.'],
          ['bAllowPartialPath', 'Walk as close as possible if Goal is unreachable.'],
        ],
        blueprint: 'AI MoveTo / Move to Actor',
        gotcha: 'Ensure a NavMeshBoundsVolume covers the level and press P in the editor to confirm green walkable navmesh exists, otherwise MoveToActor returns Failed immediately.',
        snippetTitle: 'Chase a spotted player within melee range',
        snippet: `void AEnemyAIController::ChaseTarget(AActor* TargetActor)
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
}`,
      },
      {
        name: 'MoveToLocation',
        signature: 'EPathFollowingRequestResult::Type MoveToLocation(const FVector& Dest, float AcceptanceRadius = -1, bool bStopOnOverlap = true, bool bUsePathfinding = true, bool bProjectDestinationToNavigation = false, bool bCanStrafe = true, TSubclassOf<UNavigationQueryFilter> FilterClass = nullptr, bool bAllowPartialPath = true)',
        summary: 'Moves the possessed Pawn along the NavMesh to a fixed world-space coordinate.',
        params: [
          ['Dest', 'World-space target coordinate in centimeters.'],
          ['AcceptanceRadius', 'Arrival distance threshold in cm.'],
          ['bProjectDestinationToNavigation', 'Projects slightly off-mesh points onto the nearest walkable NavMesh polygon.'],
        ],
        blueprint: 'Move to Location',
        gotcha: 'Set bProjectDestinationToNavigation = true when moving to patrol points or cover spots that might sit slightly above or below the floor.',
        snippetTitle: 'Send an NPC to investigate a sound location',
        snippet: `MoveToLocation(HeardSoundLocation, /*AcceptanceRadius=*/75.f, true, true, /*bProject=*/true);`,
      },
      {
        name: 'RunBehaviorTree',
        signature: 'virtual bool RunBehaviorTree(UBehaviorTree* BTAsset)',
        summary: 'Initializes the Blackboard (if the tree references one) and starts executing the given Behavior Tree asset.',
        params: [
          ['BTAsset', 'UBehaviorTree asset to run on this AIController.'],
        ],
        blueprint: 'Run Behavior Tree',
        gotcha: 'Call RunBehaviorTree inside OnPossess(), not BeginPlay(), because the Pawn may not be possessed yet during BeginPlay().',
        snippetTitle: 'Start a Behavior Tree on possession',
        snippet: `void AEnemyAIController::OnPossess(APawn* InPawn)
{
    Super::OnPossess(InPawn);
    if (BehaviorTreeAsset)
    {
        RunBehaviorTree(BehaviorTreeAsset);
    }
}`,
      },
      {
        name: 'SetFocus / ClearFocus',
        signature: 'virtual void SetFocus(AActor* NewFocus, EAIFocusPriority::Type InPriority = EAIFocusPriority::Gameplay)',
        summary: 'Rotates the AI Pawn to look at a target Actor (ideal for strafing while aiming at the player) until ClearFocus is called.',
        params: [
          ['NewFocus', 'Actor the AI should face.'],
          ['InPriority', 'Priority lane (Default, Move, Gameplay) so combat focus overrides movement facing.'],
        ],
        blueprint: 'Set Focus / Clear Focus',
        gotcha: 'Remember to call ClearFocus(EAIFocusPriority::Gameplay) when combat ends, or the AI will keep staring backwards while patrolling.',
        snippetTitle: 'Lock AI aim onto a target during combat',
        snippet: `SetFocus(CombatTarget, EAIFocusPriority::Gameplay);
// Later when target dies or escapes:
ClearFocus(EAIFocusPriority::Gameplay);`,
      },
      {
        name: 'StopMovement',
        signature: 'virtual void StopMovement() override',
        summary: 'Immediately aborts any active NavMesh path-following request.',
        params: [],
        blueprint: 'Stop Movement',
        gotcha: 'Calling StopMovement() fires OnMoveCompleted with EPathFollowingResult::Aborted.',
        snippetTitle: 'Halt an enemy when stunned',
        snippet: `void AEnemyAIController::OnStunStarted()
{
    StopMovement();
    ClearFocus(EAIFocusPriority::Gameplay);
}`,
      },
    ],
  },
  {
    name: 'UBehaviorTreeComponent',
    related: ["UBrainComponent", "UBTFunctionLibrary"],
    category: 'AI & Navigation',
    categoryId: 'ai-navigation',
    accent: 'orange',
    module: 'AIModule',
    buildCs: 'AIModule',
    include: 'BehaviorTree/BehaviorTreeComponent.h',
    kind: 'UActorComponent class',
    inherits: ['UBrainComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Runtime component that executes a Behavior Tree asset, handles pause/resume, and injects dynamic subtrees at runtime.',
    overview: 'UBehaviorTreeComponent is created automatically when you call AAIController::RunBehaviorTree(). It ticks active BT tasks and services, responds to Blackboard decorator aborts, and lets you pause AI logic (for cutscenes or stuns) or swap dynamic subtrees by Gameplay Tag.',
    whenToUse: 'Use UBehaviorTreeComponent when you need runtime control over a running Behavior Tree (pausing during cinematics, stopping on death, or injecting combat phase subtrees). For new UE 5.9 projects, also evaluate UStateTreeComponent as a lighter-weight hierarchical alternative.',
    properties: [
      { name: 'DefaultBehaviorTreeAsset', type: 'TObjectPtr<UBehaviorTree>', desc: 'The root Behavior Tree asset currently executing.' },
    ],
    lifecycle: [
      { name: 'StartTree() / StopTree()', desc: 'Explicitly starts or stops Behavior Tree execution.' },
    ],
    functions: [
      {
        name: 'StartTree',
        signature: 'void StartTree(UBehaviorTree& Asset, EBTExecutionMode::Type ExecuteMode = EBTExecutionMode::Looped)',
        summary: 'Starts executing a Behavior Tree asset in either Looped (normal AI) or SingleRun mode.',
        params: [
          ['Asset', 'Reference to the UBehaviorTree to run.'],
          ['ExecuteMode', 'Looped (restarts from root) or SingleRun (stops after one pass).'],
        ],
        blueprint: 'Run Behavior Tree',
        gotcha: 'AAIController::RunBehaviorTree() is the higher-level wrapper that also creates the component and initializes its Blackboard.',
        snippetTitle: 'Switch an AI to a boss phase-2 Behavior Tree',
        snippet: `if (UBehaviorTreeComponent* BTComp = Cast<UBehaviorTreeComponent>(AIController->GetBrainComponent()))
{
    if (PhaseTwoTree)
    {
        BTComp->StartTree(*PhaseTwoTree, EBTExecutionMode::Looped);
    }
}`,
      },
      {
        name: 'StopTree',
        signature: 'void StopTree(EBTStopMode::Type StopMode = EBTStopMode::Safe)',
        summary: 'Stops the running Behavior Tree, aborting active latent tasks cleanly (Safe) or immediately (Forced).',
        params: [
          ['StopMode', 'Safe lets latent tasks run OnTaskFinished/AbortTask; Forced tears down immediately.'],
        ],
        blueprint: 'Stop Logic',
        gotcha: 'Always call StopTree() when an enemy dies so active MoveTo or attack tasks stop firing.',
        snippetTitle: 'Shut down AI logic when an enemy dies',
        snippet: `if (UBehaviorTreeComponent* BTComp = Cast<UBehaviorTreeComponent>(GetBrainComponent()))
{
    BTComp->StopTree(EBTStopMode::Safe);
}`,
      },
      {
        name: 'PauseLogic / ResumeLogic',
        signature: 'virtual void PauseLogic(const FString& Reason) override',
        summary: 'Temporarily suspends Behavior Tree evaluation and logs the reason for the AI Visual Logger.',
        params: [
          ['Reason', 'Human-readable string shown in the Gameplay Debugger and Visual Logger (e.g. "Stunned", "Cutscene").'],
        ],
        blueprint: 'Pause Logic / Resume Logic',
        gotcha: 'Pausing does not automatically cancel an active MoveTo — call AIController->StopMovement() too if the character should freeze.',
        snippetTitle: 'Pause AI during a stun debuff and resume afterward',
        snippet: `BTComp->PauseLogic(TEXT("Stunned"));
// When stun ends:
BTComp->ResumeLogic(TEXT("StunExpired"));`,
      },
      {
        name: 'SetDynamicSubtree',
        signature: 'virtual void SetDynamicSubtree(FGameplayTag InjectTag, UBehaviorTree* BehaviorAsset)',
        summary: 'Injects or replaces a modular Behavior Tree inside a "Run Behavior Dynamic" node matching InjectTag.',
        params: [
          ['InjectTag', 'FGameplayTag configured on the Run Behavior Dynamic node in the root tree.'],
          ['BehaviorAsset', 'Subtree asset to run in that slot (or nullptr to clear).'],
        ],
        blueprint: 'Set Dynamic Subtree',
        gotcha: 'Great for letting one shared enemy root tree swap weapon-specific combat subtrees (sword vs. bow) when the enemy switches weapons.',
        snippetTitle: 'Swap an enemy\'s combat subtree when equipping a rifle',
        snippet: `const FGameplayTag CombatTag = FGameplayTag::RequestGameplayTag(TEXT("AI.Behavior.Combat"));
BTComp->SetDynamicSubtree(CombatTag, RangedCombatSubtree);`,
      },
    ],
  },
  {
    name: 'UBlackboardComponent',
    related: ["UBlackboardData", "UBTFunctionLibrary"],
    category: 'AI & Navigation',
    categoryId: 'ai-navigation',
    accent: 'orange',
    module: 'AIModule',
    buildCs: 'AIModule',
    include: 'BehaviorTree/BlackboardComponent.h',
    kind: 'UActorComponent class',
    inherits: ['UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Typed key-value memory store that Behavior Trees, AI controllers, and perception systems read and write to coordinate AI state.',
    overview: 'UBlackboardComponent acts as an AI agent\'s short-term memory. Instead of coupling Behavior Tree tasks directly to your C++ Enemy class, your AIController writes facts like TargetActor, LastKnownLocation, or bIsAlerted into the Blackboard, and Behavior Tree decorators react automatically the instant a key changes.',
    whenToUse: 'Use UBlackboardComponent alongside Behavior Trees whenever AI state needs to drive decorator aborts or be shared across BT tasks and services. If you use StateTrees instead of Behavior Trees, prefer StateTree Parameters and Evaluators.',
    properties: [
      { name: 'BlackboardAsset', type: 'TObjectPtr<UBlackboardData>', desc: 'The UBlackboardData asset defining valid key names and their types.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetValueAsObject / GetValueAsObject',
        signature: 'void SetValueAsObject(const FName& KeyName, UObject* ObjectValue)',
        summary: 'Stores or retrieves a UObject/AActor reference (such as the current TargetActor) under KeyName.',
        params: [
          ['KeyName', 'Exact FName of the Object key defined in your Blackboard asset.'],
          ['ObjectValue', 'Pointer to store (must match the key\'s Base Class filter, or nullptr to clear).'],
        ],
        blueprint: 'Set Value as Object / Get Value as Object',
        gotcha: 'If KeyName has a typo or the wrong type in the Blackboard asset, SetValueAsObject silently does nothing — define static const FName constants in a shared header.',
        snippetTitle: 'Store a spotted player as TargetActor in the Blackboard',
        snippet: `static const FName BB_TargetActor(TEXT("TargetActor"));
if (UBlackboardComponent* BB = GetBlackboardComponent())
{
    BB->SetValueAsObject(BB_TargetActor, SpottedActor);
}`,
      },
      {
        name: 'SetValueAsVector / GetValueAsVector',
        signature: 'void SetValueAsVector(const FName& KeyName, FVector VectorValue)',
        summary: 'Writes or reads a world-space FVector key (such as PatrolPoint or LastHeardLocation).',
        params: [
          ['KeyName', 'Name of the Vector key in the Blackboard asset.'],
          ['VectorValue', '3D world coordinate to store.'],
        ],
        blueprint: 'Set Value as Vector / Get Value as Vector',
        gotcha: 'An unset Vector key returns FAISystem::InvalidLocation — check IsVectorValueSet(KeyName) before moving to it.',
        snippetTitle: 'Record the last seen player location',
        snippet: `static const FName BB_LastKnownPos(TEXT("LastKnownLocation"));
BB->SetValueAsVector(BB_LastKnownPos, TargetActor->GetActorLocation());`,
      },
      {
        name: 'SetValueAsBool / GetValueAsBool',
        signature: 'void SetValueAsBool(const FName& KeyName, bool BoolValue)',
        summary: 'Writes or reads a boolean flag (such as bHasLineOfSight or bInAttackRange).',
        params: [
          ['KeyName', 'Name of the Bool key.'],
          ['BoolValue', 'True or false state.'],
        ],
        blueprint: 'Set Value as Bool / Get Value as Bool',
        gotcha: 'Changing a Bool key immediately notifies any Behavior Tree Blackboard decorator observing that key.',
        snippetTitle: 'Toggle alert state when perception detects a stimulus',
        snippet: `BB->SetValueAsBool(FName("bIsAlerted"), true);`,
      },
      {
        name: 'ClearValue',
        signature: 'void ClearValue(const FName& KeyName)',
        summary: 'Resets a Blackboard key back to its unset/invalid state so "Is Set" decorators fail cleanly.',
        params: [
          ['KeyName', 'Name of the key to clear.'],
        ],
        blueprint: 'Clear Value',
        gotcha: 'Prefer ClearValue() over setting a Vector to FVector::ZeroVector — otherwise the AI may walk to the world origin (0,0,0)!',
        snippetTitle: 'Clear TargetActor when the enemy loses sight',
        snippet: `BB->ClearValue(FName("TargetActor"));`,
      },
    ],
  },
  {
    name: 'UAIPerceptionComponent',
    related: ["UAISenseConfig", "UAISenseConfig_Sight", "UAISenseConfig_Hearing", "FAIStimulus"],
    category: 'AI & Navigation',
    categoryId: 'ai-navigation',
    accent: 'orange',
    module: 'AIModule',
    buildCs: 'AIModule',
    include: 'Perception/AIPerceptionComponent.h',
    kind: 'UActorComponent class',
    inherits: ['UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Event-driven AI sensory component for Sight, Hearing, Damage, and Touch stimuli with automatic memory aging.',
    overview: 'UAIPerceptionComponent gives an AAIController realistic senses without expensive manual sphere overlaps every frame. You configure sense configs (UAISenseConfig_Sight, UAISenseConfig_Hearing, UAISenseConfig_Damage) and bind OnTargetPerceptionUpdated to react the moment an actor is seen, heard, damaged, or forgotten.',
    whenToUse: 'Use UAIPerceptionComponent on your AAIController for stealth games, shooters, and RPG enemies that react to sight cones, footsteps/gunshots (UAISense_Hearing::ReportNoiseEvent), and incoming damage.',
    properties: [
      { name: 'OnTargetPerceptionUpdated', type: 'FActorPerceptionUpdatedDelegate', desc: 'Fires with (AActor* Actor, FAIStimulus Stimulus) whenever a stimulus is sensed or lost.' },
      { name: 'SensesConfig', type: 'TArray<TObjectPtr<UAISenseConfig>>', desc: 'Configured sense profiles (Sight radius, vision angle, hearing range, max age).' },
      { name: 'DominantSense', type: 'TSubclassOf<UAISense>', desc: 'Sense whose location wins when multiple senses detect the same actor simultaneously.' },
    ],
    lifecycle: [
      { name: 'OnTargetPerceptionUpdated(AActor* Actor, FAIStimulus Stimulus)', desc: 'Bind in constructor or BeginPlay; check Stimulus.WasSuccessfullySensed() to distinguish spotting vs. losing sight.' },
    ],
    functions: [
      {
        name: 'ConfigureSense',
        signature: 'void ConfigureSense(UAISenseConfig& SenseConfig)',
        summary: 'Registers a sight, hearing, or damage sense config on the perception component (typically inside your AAIController constructor).',
        params: [
          ['SenseConfig', 'Reference to a created UAISenseConfig subclass (e.g. UAISenseConfig_Sight).'],
        ],
        blueprint: 'AI Perception Senses Config (Details Panel)',
        gotcha: 'By default, UAISenseConfig_Sight only detects Enemies — set DetectionByAffiliation.bDetectNeutrals = true (and bDetectFriendlies if needed) unless you implement IGenericTeamAgentInterface.',
        snippetTitle: 'Configure Sight perception in an AAIController constructor',
        snippet: `PerceptionComp = CreateDefaultSubobject<UAIPerceptionComponent>(TEXT("AIPerception"));
SightConfig = CreateDefaultSubobject<UAISenseConfig_Sight>(TEXT("SightConfig"));
SightConfig->SightRadius = 1800.f;
SightConfig->LoseSightRadius = 2200.f;
SightConfig->PeripheralVisionAngleDegrees = 65.f;
SightConfig->DetectionByAffiliation.bDetectEnemies = true;
SightConfig->DetectionByAffiliation.bDetectNeutrals = true;
PerceptionComp->ConfigureSense(*SightConfig);
PerceptionComp->SetDominantSense(SightConfig->GetSenseImplementation());`,
      },
      {
        name: 'GetCurrentlyPerceivedActors',
        signature: 'void GetCurrentlyPerceivedActors(TSubclassOf<UAISense> SenseToUse, TArray<AActor*>& OutActors) const',
        summary: 'Fills OutActors with every actor currently being actively sensed by SenseToUse (or any sense if nullptr).',
        params: [
          ['SenseToUse', 'Specific sense class (e.g. UAISense_Sight::StaticClass()) or nullptr for all senses.'],
          ['OutActors', 'Output array of actively perceived actors.'],
        ],
        blueprint: 'Get Currently Perceived Actors',
        gotcha: 'For actors that were recently seen but stepped behind cover and have not yet expired, use GetKnownPerceivedActors() instead.',
        snippetTitle: 'Pick the closest currently visible enemy',
        snippet: `TArray<AActor*> VisibleActors;
PerceptionComp->GetCurrentlyPerceivedActors(UAISense_Sight::StaticClass(), VisibleActors);
AActor* Closest = nullptr;
float BestDistSq = TNumericLimits<float>::Max();
for (AActor* Candidate : VisibleActors)
{
    const float DistSq = FVector::DistSquared(GetPawn()->GetActorLocation(), Candidate->GetActorLocation());
    if (DistSq < BestDistSq) { BestDistSq = DistSq; Closest = Candidate; }
}`,
      },
      {
        name: 'GetActorsPerception',
        signature: 'bool GetActorsPerception(AActor* Actor, FActorPerceptionBlueprintInfo& Info)',
        summary: 'Retrieves the full stimulus history (last sensed location, age, sense type) for a specific Actor.',
        params: [
          ['Actor', 'Target actor to inspect.'],
          ['Info', 'Filled with LastSensedStimuli array and bIsHostile flag.'],
        ],
        blueprint: 'Get Actors Perception',
        gotcha: 'Returns false if the AI has never perceived or has already forgotten that Actor.',
        snippetTitle: 'Inspect last sensed stimulus for a target',
        snippet: `FActorPerceptionBlueprintInfo Info;
if (PerceptionComp->GetActorsPerception(TargetActor, Info))
{
    for (const FAIStimulus& Stim : Info.LastSensedStimuli)
    {
        if (Stim.WasSuccessfullySensed())
        {
            LastKnownPos = Stim.StimulusLocation;
        }
    }
}`,
      },
      {
        name: 'ForgetAll',
        signature: 'void ForgetAll()',
        summary: 'Clears all remembered stimuli and perceived actors immediately (useful when resetting an encounter or respawning an AI).',
        params: [],
        blueprint: 'Forget All',
        gotcha: 'Does not automatically clear your Blackboard keys — clear TargetActor in the Blackboard too.',
        snippetTitle: 'Reset AI perception on stealth checkpoint reload',
        snippet: `PerceptionComp->ForgetAll();
if (UBlackboardComponent* BB = GetBlackboardComponent())
{
    BB->ClearValue(FName("TargetActor"));
}`,
      },
    ],
  },
  {
    name: 'UStateTreeComponent',
    related: ["UBrainComponent"],
    category: 'AI & Navigation',
    categoryId: 'ai-navigation',
    accent: 'orange',
    module: 'GameplayStateTreeModule',
    buildCs: 'GameplayStateTreeModule',
    include: 'Components/StateTreeComponent.h',
    kind: 'UActorComponent class',
    inherits: ['UBrainComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Modern UE 5.9 hierarchical state-machine + Behavior Tree hybrid component for AI, interactive props, and gameplay logic.',
    overview: 'UStateTreeComponent runs a UStateTree asset on any Actor or AAIController (add "GameplayStateTreeModule" and "StateTreeModule" to Build.cs and enable the GameplayStateTree plugin). StateTree combines the clean transitions of a Finite State Machine with the prioritized selectors of a Behavior Tree, with minimal memory overhead and strong property binding.',
    whenToUse: 'Use UStateTreeComponent in UE 5.9 for new AI agents, boss phases, smart objects, and stateful level actors (doors, turrets, puzzles). Choose Behavior Trees only if you rely heavily on legacy BT/EQS assets or team familiarity.',
    properties: [
      { name: 'StateTreeRef', type: 'FStateTreeReference', desc: 'Reference to the UStateTree asset and its overridden root parameters.' },
      { name: 'bStartLogicAutomatically', type: 'bool', desc: 'When true, starts the StateTree automatically on BeginPlay.' },
    ],
    lifecycle: [
      { name: 'StartLogic() / StopLogic()', desc: 'Starts or stops StateTree execution.' },
      { name: 'OnStateTreeRunStatusChanged', desc: 'Delegate broadcast when the StateTree transitions to Running, Succeeded, Failed, or Stopped.' },
    ],
    functions: [
      {
        name: 'StartLogic',
        signature: 'virtual void StartLogic() override',
        summary: 'Validates the configured UStateTree asset and enters the root state.',
        params: [],
        blueprint: 'Start Logic',
        gotcha: 'If bStartLogicAutomatically is true, you do not need to call StartLogic() manually unless you stopped it earlier.',
        snippetTitle: 'Start a turret\'s StateTree when power is restored',
        snippet: `void ATurretActor::OnPowerRestored()
{
    if (StateTreeComp && !StateTreeComp->IsRunning())
    {
        StateTreeComp->StartLogic();
    }
}`,
      },
      {
        name: 'StopLogic',
        signature: 'virtual void StopLogic(const FString& Reason) override',
        summary: 'Exits all active states cleanly (calling ExitState on each active task) and halts execution.',
        params: [
          ['Reason', 'Diagnostic reason string (e.g. "Destroyed", "Disabled").'],
        ],
        blueprint: 'Stop Logic',
        gotcha: 'Always prefer StopLogic() over SetComponentTickEnabled(false) so active StateTree tasks can clean up timers and delegates.',
        snippetTitle: 'Shut down a StateTree when an NPC is defeated',
        snippet: `StateTreeComp->StopLogic(TEXT("CharacterDied"));`,
      },
      {
        name: 'SendStateTreeEvent',
        signature: 'void SendStateTreeEvent(const FStateTreeEvent& Event)',
        summary: 'Pushes a GameplayTag-keyed event (optionally carrying a typed FInstancedStruct payload) into the StateTree to trigger event-driven transitions.',
        params: [
          ['Event', 'FStateTreeEvent constructed with an FGameplayTag (and optional payload struct).'],
        ],
        blueprint: 'Send StateTree Event',
        gotcha: 'Event-driven transitions avoid per-frame polling — pair SendStateTreeEvent with OnEvent transitions in your StateTree asset.',
        snippetTitle: 'Notify a StateTree that the actor took damage',
        snippet: `const FGameplayTag HitTag = FGameplayTag::RequestGameplayTag(TEXT("AI.Event.TookDamage"));
StateTreeComp->SendStateTreeEvent(FStateTreeEvent(HitTag));`,
      },
      {
        name: 'GetStateTreeRunStatus',
        signature: 'EStateTreeRunStatus GetStateTreeRunStatus() const',
        summary: 'Returns the current execution status: Running, Failed, Succeeded, Stopped, or Unset.',
        params: [],
        blueprint: 'Get StateTree Run Status',
        gotcha: 'Useful in automated tests and encounter managers to check whether a scripted NPC sequence finished.',
        snippetTitle: 'Check whether a scripted StateTree finished',
        snippet: `if (StateTreeComp->GetStateTreeRunStatus() == EStateTreeRunStatus::Succeeded)
{
    AdvanceQuestStage();
}`,
      },
    ],
  },
  {
    name: 'UNavigationSystemV1',
    related: ["ARecastNavMesh", "UNavigationPath", "UNavigationQueryFilter", "FNavAgentProperties"],
    category: 'AI & Navigation',
    categoryId: 'ai-navigation',
    accent: 'orange',
    module: 'NavigationSystem',
    buildCs: 'NavigationSystem',
    include: 'NavigationSystem.h',
    kind: 'UObject class',
    inherits: ['UNavigationSystemBase', 'UObject'],
    children: [],
    oneLiner: 'World-level NavMesh query service for picking random reachable patrol points, projecting coordinates to the floor, and computing synchronous paths.',
    overview: 'UNavigationSystemV1 manages every NavMesh in the active UWorld. Anytime you need to pick a random reachable wander destination, snap a spawn position onto walkable ground, or inspect path length before sending an AI, you query UNavigationSystemV1::GetCurrent(GetWorld()).',
    whenToUse: 'Use UNavigationSystemV1 for spatial NavMesh queries (random patrol points, spawn projection, path cost/reachability tests). For actually moving a Pawn along a path, call AAIController::MoveToLocation/MoveToActor.',
    properties: [
      { name: 'MainNavData', type: 'TObjectPtr<ANavigationData>', desc: 'The default Recast NavMesh actor for the world.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetCurrent',
        signature: 'static UNavigationSystemV1* GetCurrent(UWorld* World)',
        summary: 'Returns the active UNavigationSystemV1 instance for the given UWorld.',
        params: [
          ['World', 'Current UWorld* (typically GetWorld()).'],
        ],
        blueprint: 'Get Navigation System',
        gotcha: 'Always null-check the returned pointer — worlds without navigation enabled return nullptr.',
        snippetTitle: 'Fetch the active navigation system safely',
        snippet: `UNavigationSystemV1* NavSys = UNavigationSystemV1::GetCurrent(GetWorld());
if (!NavSys) return;`,
      },
      {
        name: 'GetRandomReachablePointInRadius',
        signature: 'bool GetRandomReachablePointInRadius(const FVector& Origin, float Radius, FNavLocation& ResultLocation, ANavigationData* NavData = nullptr, FSharedConstNavQueryFilter QueryFilter = nullptr) const',
        summary: 'Picks a random walkable NavMesh point within Radius cm that is actually reachable by walking from Origin (won\'t pick points across locked doors or cliffs).',
        params: [
          ['Origin', 'Center point on or near the NavMesh.'],
          ['Radius', 'Search radius in centimeters.'],
          ['ResultLocation', 'Output FNavLocation whose .Location is the chosen world point.'],
        ],
        blueprint: 'Get Random Reachable Point in Radius',
        gotcha: 'Prefer GetRandomReachablePointInRadius over GetRandomPointInNavigableRadius so AI does not pick unreachable rooftops or closed rooms.',
        snippetTitle: 'Pick a random reachable wander destination',
        snippet: `if (UNavigationSystemV1* NavSys = UNavigationSystemV1::GetCurrent(GetWorld()))
{
    FNavLocation Dest;
    if (NavSys->GetRandomReachablePointInRadius(GetActorLocation(), 900.f, Dest))
    {
        AIController->MoveToLocation(Dest.Location);
    }
}`,
      },
      {
        name: 'ProjectPointToNavigation',
        signature: 'bool ProjectPointToNavigation(const FVector& Point, FNavLocation& OutLocation, const FVector& Extent = INVALID_NAVEXTENT, const FNavAgentProperties* AgentProperties = nullptr, FSharedConstNavQueryFilter QueryFilter = nullptr) const',
        summary: 'Snaps an arbitrary 3D world point onto the nearest walkable NavMesh polygon within the given search box Extent.',
        params: [
          ['Point', 'Input 3D point (e.g. a procedural loot or enemy spawn location).'],
          ['OutLocation', 'Output FNavLocation on the NavMesh.'],
          ['Extent', 'Half-size of the search box (X, Y, Z in cm).'],
        ],
        blueprint: 'Project Point to Navigation',
        gotcha: 'If Extent is too small vertically, points slightly above steep slopes may fail to project — pass something like FVector(150.f, 150.f, 300.f).',
        snippetTitle: 'Snap a dynamic enemy spawn point onto the NavMesh',
        snippet: `FNavLocation ValidSpawn;
if (NavSys->ProjectPointToNavigation(RawSpawnPos, ValidSpawn, FVector(150.f, 150.f, 300.f)))
{
    GetWorld()->SpawnActor<AEnemyCharacter>(EnemyClass, ValidSpawn.Location, FRotator::ZeroRotator);
}`,
      },
      {
        name: 'FindPathToLocationSynchronously',
        signature: 'static UNavigationPath* FindPathToLocationSynchronously(UObject* WorldContextObject, const FVector& PathStart, const FVector& PathEnd, AActor* PathfindingContext = nullptr, TSubclassOf<UNavigationQueryFilter> FilterClass = nullptr)',
        summary: 'Computes a complete NavMesh path immediately and returns a UNavigationPath you can inspect for validity, partiality, waypoints, or total path length.',
        params: [
          ['WorldContextObject', 'Any UObject with a valid World (typically this).'],
          ['PathStart / PathEnd', 'Start and goal coordinates in world space.'],
          ['PathfindingContext', 'Optional Actor/Controller whose nav agent size is used.'],
        ],
        blueprint: 'Find Path to Location Synchronously',
        gotcha: 'Avoid calling synchronous pathfinding for dozens of agents in the same frame — use it sparingly for UI path previews or reachability checks.',
        snippetTitle: 'Verify a target is reachable before assigning an enemy',
        snippet: `UNavigationPath* Path = UNavigationSystemV1::FindPathToLocationSynchronously(this, StartPos, GoalPos, this);
const bool bFullyReachable = Path && Path->IsValid() && !Path->IsPartial();`,
      },
    ],
  },
];
