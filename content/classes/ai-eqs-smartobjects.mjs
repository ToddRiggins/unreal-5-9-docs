// Wave 4 — AI EQS, Smart Objects & Navigation Extras (6 classes)
export const AI_EQS_SMARTOBJECTS = [
  {
    name: 'UEnvQueryManager',
    category: 'AI EQS, Smart Objects & Nav Extras',
    categoryId: 'ai-eqs-smartobjects',
    accent: 'orange',
    module: 'AIModule',
    buildCs: 'AIModule',
    include: 'EnvironmentQuery/EnvQueryManager.h',
    kind: 'UAISubsystem class',
    inherits: ['UAISubsystem', 'UObject'],
    children: [],
    oneLiner: 'World-level Environment Query System (EQS) scheduler that executes spatial AI queries asynchronously with time-slicing.',
    overview: 'UEnvQueryManager runs UEnvQuery assets (find cover, find flanking position, pick best firing spot, locate nearest health pack) across multiple frames using a per-tick time budget so dozens of AI agents can evaluate hundreds of candidate locations without spiking frame time. Add "AIModule" to Build.cs.',
    whenToUse: 'Use UEnvQueryManager in C++ whenever an AI controller, StateTree task, or squad manager needs to run an EQS query and receive scored results asynchronously.',
    properties: [
      { name: 'MaxAllowedTestingTime', type: 'float', desc: 'Per-frame CPU time slice (seconds) shared across all active EQS queries.' },
      { name: 'bTestQueriesUsingBreadth', type: 'bool', desc: 'Runs one step of each queued query in round-robin order instead of finishing one query completely first.' },
    ],
    lifecycle: [
      { name: 'Tick(float DeltaTime)', desc: 'Advances active EQS queries within the configured time-slicing budget.' },
    ],
    functions: [
      {
        name: 'GetCurrent',
        signature: 'static UEnvQueryManager* GetCurrent(UObject* WorldContextObject)',
        summary: 'Returns the active UEnvQueryManager for the current world.',
        params: [
          ['WorldContextObject', 'Any UObject with access to the world (e.g. this on an Actor or AIController).'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Can return nullptr in worlds without an AISystem (such as menu maps); always null-check.',
        snippetTitle: 'Fetch the world\'s EQS Manager from an AIController',
        snippet: `UEnvQueryManager* EQSManager = UEnvQueryManager::GetCurrent(this);`,
      },
      {
        name: 'RunQuery',
        signature: 'int32 RunQuery(const FEnvQueryRequest& Request, EEnvQueryRunMode::Type RunMode, FQueryFinishedSignature const& FinishDelegate)',
        summary: 'Queues an asynchronous EQS query and invokes FinishDelegate with the scored result items when complete.',
        params: [
          ['Request', 'FEnvQueryRequest specifying the UEnvQuery asset, querier UObject, and optional named params.'],
          ['RunMode', 'SingleResult, RandomBest5Pct, RandomBest25Pct, or AllMatching.'],
          ['FinishDelegate', 'Callback receiving TSharedPtr<FEnvQueryResult>.'],
        ],
        blueprint: 'Run EQS Query',
        gotcha: 'Use RandomBest5Pct or RandomBest25Pct instead of SingleResult for squad cover so multiple enemies do not all sprint to the exact same corner.',
        snippetTitle: 'Run a cover-finding EQS query from C++ and move the AI to the winning spot',
        snippet: `FEnvQueryRequest Request(FindCoverQuery, GetPawn());
Request.SetFloatParam(TEXT("SearchRadius"), 1500.f);
Request.Execute(EEnvQueryRunMode::RandomBest5Pct, this, &AMyAIController::OnCoverQueryFinished);

void AMyAIController::OnCoverQueryFinished(TSharedPtr<FEnvQueryResult> Result)
{
    if (Result.IsValid() && Result->IsSuccessful())
    {
        MoveToLocation(Result->GetItemAsLocation(0));
    }
}`,
      },
      {
        name: 'AbortQuery',
        signature: 'bool AbortQuery(int32 RequestID)',
        summary: 'Cancels an in-flight EQS query by its RequestID so its finish callback will not fire.',
        params: [
          ['RequestID', 'Integer ID returned by RunQuery() or FEnvQueryRequest::Execute().'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Always abort pending queries if your AI dies or switches combat state to prevent stale movement commands.',
        snippetTitle: 'Cancel an active EQS query when an AI enters Stunned state',
        snippet: `if (ActiveEQSRequestId != INDEX_NONE)
{
    if (UEnvQueryManager* Mgr = UEnvQueryManager::GetCurrent(this))
    {
        Mgr->AbortQuery(ActiveEQSRequestId);
    }
    ActiveEQSRequestId = INDEX_NONE;
}`,
      },
      {
        name: 'RunEQSQuery',
        signature: 'static UEnvQueryInstanceBlueprintWrapper* RunEQSQuery(UObject* WorldContextObject, UEnvQuery* QueryTemplate, UObject* Querier, EEnvQueryRunMode::Type RunMode, TSubclassOf<UEnvQueryInstanceBlueprintWrapper> WrapperClass)',
        summary: 'Blueprint-friendly static helper that executes an EQS query and returns a wrapper object with OnQueryFinishedEvent.',
        params: [
          ['WorldContextObject', 'World context object.'],
          ['QueryTemplate', 'The UEnvQuery asset to run.'],
          ['Querier', 'The AI pawn or actor acting as the query origin.'],
          ['RunMode', 'How winning items are selected.'],
          ['WrapperClass', 'Optional custom wrapper subclass (can be nullptr for default).'],
        ],
        blueprint: 'Run EQS Query',
        gotcha: 'Bind OnQueryFinishedEvent immediately on the returned wrapper before the next tick.',
        snippetTitle: 'Start an EQS query via the Blueprint wrapper in C++',
        snippet: `UEnvQueryInstanceBlueprintWrapper* Wrapper = UEnvQueryManager::RunEQSQuery(
    this, FlankQuery, GetPawn(), EEnvQueryRunMode::RandomBest5Pct, nullptr);`,
      },
    ],
    related: ['UEnvQuery', 'UEnvQueryInstanceBlueprintWrapper', 'AAIController', 'UStateTreeComponent'],
  },
  {
    name: 'UEnvQuery',
    category: 'AI EQS, Smart Objects & Nav Extras',
    categoryId: 'ai-eqs-smartobjects',
    accent: 'orange',
    module: 'AIModule',
    buildCs: 'AIModule',
    include: 'EnvironmentQuery/EnvQuery.h',
    kind: 'UDataAsset class',
    inherits: ['UDataAsset', 'UObject'],
    children: [],
    oneLiner: 'Data asset defining an EQS spatial search — combining Generators (points/actors to consider) and Tests (distance, visibility, dot product, navmesh pathing).',
    overview: 'UEnvQuery is the authored asset you create in the Content Browser (Artificial Intelligence → Environment Query). It pairs one or more Generators (Simple Grid, Donut, Actors of Class, On Circle) with weighted Tests (Trace visibility, Distance to Enemy, PathExists, Dot Product) to score and filter candidate spots or targets for AI.',
    whenToUse: 'Reference UEnvQuery* UPROPERTY assets on your AI Controllers, StateTree tasks, or Behavior Tree nodes so designers can iterate on AI spatial reasoning without recompiling C++.',
    properties: [
      { name: 'QueryName', type: 'FName', desc: 'Internal identifier for this query asset.' },
      { name: 'Options', type: 'TArray<TObjectPtr<UEnvQueryOption>>', desc: 'Ordered generator + test stacks evaluated by the EQS Manager.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetQueryName',
        signature: 'FName GetQueryName() const',
        summary: 'Returns the query\'s identifier name for logging and Gameplay Debugger display.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Press apostrophe (\') in PIE and enable EQS (key 3) to visualize every candidate sphere and its score live in 3D.',
        snippetTitle: 'Expose a UEnvQuery asset property to designers on an AI Controller',
        snippet: `UPROPERTY(EditDefaultsOnly, Category = "AI|EQS")
TObjectPtr<UEnvQuery> FindSnipeSpotQuery;

void AMySniperAI::SearchForSnipeSpot()
{
    if (!FindSnipeSpotQuery) return;
    FEnvQueryRequest(FindSnipeSpotQuery, GetPawn())
        .Execute(EEnvQueryRunMode::RandomBest5Pct, this, &AMySniperAI::OnSnipeSpotFound);
}`,
      },
      {
        name: 'CollectQueryParams',
        signature: 'void CollectQueryParams(UObject& Querier, TArray<FAIDynamicParam>& NamedValues) const',
        summary: 'Collects all designer-exposed named parameters (e.g. SearchRadius, MinDistance) defined inside the query\'s generators and tests.',
        params: [
          ['Querier', 'The object running the query.'],
          ['NamedValues', 'Output array populated with the query\'s configurable dynamic parameters.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Parameter names set via FEnvQueryRequest::SetFloatParam() must match the exact Data Binding names inside the UEnvQuery asset.',
        snippetTitle: 'Inspect what dynamic parameters an EQS query expects',
        snippet: `TArray<FAIDynamicParam> Params;
FindSnipeSpotQuery->CollectQueryParams(*GetPawn(), Params);
for (const FAIDynamicParam& P : Params)
{
    UE_LOG(LogTemp, Log, TEXT("EQS Param: %s"), *P.ParamName.ToString());
}`,
      },
    ],
    related: ['UEnvQueryManager', 'UEnvQueryInstanceBlueprintWrapper', 'AAIController'],
  },
  {
    name: 'UEnvQueryInstanceBlueprintWrapper',
    category: 'AI EQS, Smart Objects & Nav Extras',
    categoryId: 'ai-eqs-smartobjects',
    accent: 'orange',
    module: 'AIModule',
    buildCs: 'AIModule',
    include: 'EnvironmentQuery/EnvQueryInstanceBlueprintWrapper.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Blueprint-accessible handle for a running EQS query — exposing named parameter setters, finish delegates, and scored location/actor getters.',
    overview: 'UEnvQueryInstanceBlueprintWrapper bridges C++ EQS execution to Blueprints and hybrid C++/BP AI logic. Returned by UEnvQueryManager::RunEQSQuery(), it lets you set dynamic query parameters, bind OnQueryFinishedEvent, and read back winning locations, actors, and individual item scores.',
    whenToUse: 'Use UEnvQueryInstanceBlueprintWrapper when driving EQS queries from Blueprints, StateTree Blueprint tasks, or C++ classes that expose Blueprint-bindable EQS callbacks.',
    properties: [
      { name: 'OnQueryFinishedEvent', type: 'FEQSQueryDoneSignature', desc: 'Dynamic multicast delegate broadcast when the query completes or fails.' },
      { name: 'QueryID', type: 'int32', desc: 'Unique runtime ID assigned by UEnvQueryManager.' },
    ],
    lifecycle: [
      { name: 'OnQueryFinishedEvent', desc: 'Fires with (QueryInstance, QueryStatus) once scoring finishes.' },
    ],
    functions: [
      {
        name: 'SetNamedParam',
        signature: 'void SetNamedParam(FName ParamName, float Value)',
        summary: 'Overrides a named dynamic float parameter inside the query before execution completes.',
        params: [
          ['ParamName', 'Exact parameter name bound inside the EQS asset.'],
          ['Value', 'Float value to inject.'],
        ],
        blueprint: 'Set Named Param',
        gotcha: 'Call SetNamedParam() immediately after RunEQSQuery() on the same frame before the EQS Manager ticks the query.',
        snippetTitle: 'Configure search radius on an EQS Blueprint wrapper',
        snippet: `if (UEnvQueryInstanceBlueprintWrapper* Query = UEnvQueryManager::RunEQSQuery(
        this, PatrolPointQuery, GetPawn(), EEnvQueryRunMode::RandomBest25Pct, nullptr))
{
    Query->SetNamedParam(TEXT("MaxRadius"), 2500.f);
    Query->GetOnQueryFinishedEvent().AddDynamic(this, &AMyGuardAI::HandleEQSFinished);
}`,
      },
      {
        name: 'GetQueryResultsAsLocations',
        signature: 'bool GetQueryResultsAsLocations(TArray<FVector>& ResultLocations) const',
        summary: 'Extracts the winning candidate items as world-space FVector locations (sorted best-first).',
        params: [
          ['ResultLocations', 'Output array of world locations.'],
        ],
        blueprint: 'Get Query Results as Locations',
        gotcha: 'Returns false if the query failed or returned 0 valid items; always check the boolean return before indexing ResultLocations[0].',
        snippetTitle: 'Read the top-scored location from an EQS finish callback',
        snippet: `void AMyGuardAI::HandleEQSFinished(UEnvQueryInstanceBlueprintWrapper* QueryInstance, EEnvQueryStatus::Type QueryStatus)
{
    TArray<FVector> Locations;
    if (QueryStatus == EEnvQueryStatus::Success && QueryInstance->GetQueryResultsAsLocations(Locations))
    {
        MoveToLocation(Locations[0]);
    }
}`,
      },
      {
        name: 'GetQueryResultsAsActors',
        signature: 'bool GetQueryResultsAsActors(TArray<AActor*>& ResultActors) const',
        summary: 'Extracts winning candidate items as AActor pointers (for actor-based generators like ActorsOfClass).',
        params: [
          ['ResultActors', 'Output array of scored actors.'],
        ],
        blueprint: 'Get Query Results as Actors',
        gotcha: 'Only succeeds when the EQS Generator outputs Actor items rather than Point items.',
        snippetTitle: 'Pick the best nearby ammo pickup actor found by EQS',
        snippet: `TArray<AActor*> Pickups;
if (QueryInstance->GetQueryResultsAsActors(Pickups) && Pickups.Num() > 0)
{
    TargetPickup = Pickups[0];
}`,
      },
      {
        name: 'GetItemScore',
        signature: 'float GetItemScore(int32 ItemIndex) const',
        summary: 'Returns the normalized final score (0.0–1.0) of a specific result item.',
        params: [
          ['ItemIndex', 'Index into the results array (0 = highest-scoring item).'],
        ],
        blueprint: 'Get Item Score',
        gotcha: 'Useful for rejecting low-confidence cover spots (e.g. score < 0.35) and falling back to an offensive behavior.',
        snippetTitle: 'Only take cover if the winning EQS spot scored above 0.4',
        snippet: `if (QueryInstance->GetItemScore(0) >= 0.4f)
{
    MoveToLocation(Locations[0]);
}`,
      },
    ],
    related: ['UEnvQueryManager', 'UEnvQuery', 'AAIController'],
  },
  {
    name: 'USmartObjectSubsystem',
    category: 'AI EQS, Smart Objects & Nav Extras',
    categoryId: 'ai-eqs-smartobjects',
    accent: 'orange',
    module: 'SmartObjectsModule',
    buildCs: 'SmartObjectsModule',
    include: 'SmartObjectSubsystem.h',
    kind: 'UWorldSubsystem class',
    inherits: ['UWorldSubsystem', 'USubsystem', 'UObject'],
    children: [],
    oneLiner: 'World subsystem that lets AI agents and Mass crowds discover, claim, use, and release interactive world slots (benches, workbenches, cover points, vending machines).',
    overview: 'USmartObjectSubsystem powers Unreal\'s Smart Objects framework — decoupling "what an object offers" from "who uses it." Level objects expose typed slots with Gameplay Tag filters and behavior definitions; AI agents query USmartObjectSubsystem::FindSmartObjects(), claim an exclusive slot via MarkSlotAsClaimed(), navigate to GetSlotLocation(), run the interaction, and release it when done. Add "SmartObjectsModule" to Build.cs.',
    whenToUse: 'Use USmartObjectSubsystem for living-world NPC routines (sitting on benches, leaning on railings, operating consoles), Mass crowd interactions, or shared tactical slots without hardcoding actor classes.',
    properties: [],
    lifecycle: [
      { name: 'Initialize()', desc: 'Builds the spatial Smart Object index for the current world.' },
    ],
    functions: [
      {
        name: 'FindSmartObjects',
        signature: 'bool FindSmartObjects(const FSmartObjectRequest& Request, TArray<FSmartObjectRequestResult>& OutResults, const FConstStructView UserData = FConstStructView()) const',
        summary: 'Searches a 3D bounding box for available Smart Object slots matching a Gameplay Tag query and behavior definition.',
        params: [
          ['Request', 'FSmartObjectRequest defining QueryBox and FSmartObjectRequestFilter (ActivityRequirements, UserTags).'],
          ['OutResults', 'Output array of matching Smart Object + Slot handles.'],
          ['UserData', 'Optional struct view with caller context for slot validation.'],
        ],
        blueprint: 'Find Smart Objects',
        gotcha: 'Always filter by ActivityRequirements Gameplay Tags so a civilian NPC does not claim a military turret slot.',
        snippetTitle: 'Find an unoccupied café seat within 15 meters of an NPC',
        snippet: `USmartObjectSubsystem* SOSub = GetWorld()->GetSubsystem<USmartObjectSubsystem>();
FSmartObjectRequest Req;
Req.QueryBox = FBox::BuildAABB(NPC->GetActorLocation(), FVector(1500.f));
Req.Filter.ActivityRequirements = FGameplayTagQuery::MakeQuery_MatchTag(
    FGameplayTag::RequestGameplayTag(TEXT("Activity.Sit")));

TArray<FSmartObjectRequestResult> Results;
if (SOSub && SOSub->FindSmartObjects(Req, Results) && Results.Num() > 0)
{
    const FSmartObjectClaimHandle Claim = SOSub->MarkSlotAsClaimed(
        Results[0].SlotHandle, ESmartObjectClaimPriority::Normal);
}`,
      },
      {
        name: 'MarkSlotAsClaimed',
        signature: 'FSmartObjectClaimHandle MarkSlotAsClaimed(const FSmartObjectSlotHandle SlotHandle, ESmartObjectClaimPriority ClaimPriority, const FConstStructView UserData = FConstStructView())',
        summary: 'Reserves a Smart Object slot exclusively for an agent so no other AI claims it while this agent walks over.',
        params: [
          ['SlotHandle', 'Slot handle returned from FindSmartObjects().'],
          ['ClaimPriority', 'Priority level (None, Low, BelowNormal, Normal, AboveNormal, High).'],
          ['UserData', 'Optional user context data.'],
        ],
        blueprint: 'Claim Smart Object',
        gotcha: 'Always check ClaimHandle.IsValid() — another AI may have claimed the slot on the same frame. Always pair with MarkSlotAsReleased()!',
        snippetTitle: 'Claim a slot and check validity before moving the NPC',
        snippet: `FSmartObjectClaimHandle Claim = SOSub->MarkSlotAsClaimed(SlotHandle, ESmartObjectClaimPriority::Normal);
if (Claim.IsValid())
{
    ActiveClaim = Claim;
}`,
      },
      {
        name: 'MarkSlotAsOccupied',
        signature: 'const USmartObjectBehaviorDefinition* MarkSlotAsOccupied(const FSmartObjectClaimHandle ClaimHandle, TSubclassOf<USmartObjectBehaviorDefinition> DefinitionClass)',
        summary: 'Transitions a claimed slot to Occupied once the agent arrives and returns its behavior definition (such as a StateTree or animation asset).',
        params: [
          ['ClaimHandle', 'Valid handle returned by MarkSlotAsClaimed().'],
          ['DefinitionClass', 'Expected USmartObjectBehaviorDefinition subclass.'],
        ],
        blueprint: 'Use Smart Object',
        gotcha: 'Call MarkSlotAsOccupied() only after the agent reaches the slot location, not when first claiming it.',
        snippetTitle: 'Begin using a claimed Smart Object slot upon arrival',
        snippet: `if (const UMyInteractBehaviorDef* Def = Cast<UMyInteractBehaviorDef>(
        SOSub->MarkSlotAsOccupied(ActiveClaim, UMyInteractBehaviorDef::StaticClass())))
{
    NPC->PlayAnimMontage(Def->InteractionMontage);
}`,
      },
      {
        name: 'MarkSlotAsReleased',
        signature: 'bool MarkSlotAsReleased(const FSmartObjectClaimHandle ClaimHandle)',
        summary: 'Frees a claimed or occupied Smart Object slot so other AI agents can use it.',
        params: [
          ['ClaimHandle', 'The handle to release.'],
        ],
        blueprint: 'Release Smart Object',
        gotcha: 'Call MarkSlotAsReleased() in EndPlay / OnDeath / OnInterrupted too, or dead NPCs will permanently lock world benches and cover points.',
        snippetTitle: 'Release the Smart Object slot when an NPC finishes or is interrupted',
        snippet: `if (ActiveClaim.IsValid())
{
    SOSub->MarkSlotAsReleased(ActiveClaim);
    ActiveClaim.Invalidate();
}`,
      },
    ],
    related: ['USmartObjectComponent', 'UStateTreeComponent', 'UWorldSubsystem'],
  },
  {
    name: 'USmartObjectComponent',
    category: 'AI EQS, Smart Objects & Nav Extras',
    categoryId: 'ai-eqs-smartobjects',
    accent: 'orange',
    module: 'SmartObjectsModule',
    buildCs: 'SmartObjectsModule',
    include: 'SmartObjectComponent.h',
    kind: 'USceneComponent class',
    inherits: ['USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Component placed on any world Actor (bench, terminal, turret, campfire) to expose Smart Object slots to AI and Mass crowds.',
    overview: 'USmartObjectComponent registers an actor\'s USmartObjectDefinition asset with USmartObjectSubsystem when the actor spawns or streams in via World Partition. Designers can preview exact slot locations and facing arrows right in the level viewport, and toggle slot availability dynamically at runtime. Add "SmartObjectsModule" to Build.cs.',
    whenToUse: 'Add USmartObjectComponent to any interactive world prop or level actor that AI agents should discover and use without hardcoding references.',
    properties: [
      { name: 'DefinitionAsset', type: 'TObjectPtr<USmartObjectDefinition>', desc: 'Asset defining slot transforms, Gameplay Tags, and behavior definitions.' },
      { name: 'bCanBePartOfCollection', type: 'bool', desc: 'Allows this component\'s slots to be baked into a level Smart Object Collection for World Partition streaming.' },
    ],
    lifecycle: [
      { name: 'OnRegister()', desc: 'Registers the component\'s slots with USmartObjectSubsystem.' },
    ],
    functions: [
      {
        name: 'GetRegisteredHandle',
        signature: 'FSmartObjectHandle GetRegisteredHandle() const',
        summary: 'Returns the runtime FSmartObjectHandle identifying this component inside USmartObjectSubsystem.',
        params: [],
        blueprint: 'Get Registered Handle',
        gotcha: 'Returns an invalid handle before BeginPlay or if DefinitionAsset is null.',
        snippetTitle: 'Check if a prop\'s Smart Object is registered in the world',
        snippet: `const FSmartObjectHandle Handle = SmartObjectComp->GetRegisteredHandle();
if (Handle.IsValid())
{
    UE_LOG(LogTemp, Log, TEXT("Bench Smart Object is live and queryable."));
}`,
      },
      {
        name: 'SetSmartObjectEnabled',
        signature: 'bool SetSmartObjectEnabled(const bool bEnable) const',
        summary: 'Enables or disables all Smart Object slots on this component at runtime (e.g. when a terminal loses power or a chair breaks).',
        params: [
          ['bEnable', 'True to allow AI to find and claim slots; false to disable them.'],
        ],
        blueprint: 'Set Smart Object Enabled',
        gotcha: 'Disabling a Smart Object triggers slot invalidation events so any AI currently using it can cleanly abort.',
        snippetTitle: 'Disable a vending machine\'s Smart Object slots when it is destroyed',
        snippet: `void AVendingMachine::OnDestroyedByPlayer()
{
    SmartObjectComp->SetSmartObjectEnabled(false);
}`,
      },
      {
        name: 'GetDefinition',
        signature: 'const USmartObjectDefinition* GetDefinition() const',
        summary: 'Returns the assigned USmartObjectDefinition asset describing the slots on this component.',
        params: [],
        blueprint: 'Get Definition',
        gotcha: 'Definition assets are shared across all instances — never mutate the asset at runtime; use slot Gameplay Tags or SetSmartObjectEnabled() instead.',
        snippetTitle: 'Verify a prop has a valid Smart Object definition assigned',
        snippet: `if (const USmartObjectDefinition* Def = SmartObjectComp->GetDefinition())
{
    UE_LOG(LogTemp, Log, TEXT("Slots available: %d"), Def->GetSlots().Num());
}`,
      },
    ],
    related: ['USmartObjectSubsystem', 'UStateTreeComponent', 'USceneComponent'],
  },
  {
    name: 'ANavLinkProxy',
    category: 'AI EQS, Smart Objects & Nav Extras',
    categoryId: 'ai-eqs-smartobjects',
    accent: 'orange',
    module: 'AIModule',
    buildCs: 'AIModule',
    include: 'Navigation/NavLinkProxy.h',
    kind: 'AActor class',
    inherits: ['AActor', 'UObject'],
    children: [],
    oneLiner: 'Level actor that bridges disconnected NavMesh islands — letting AI jump gaps, drop off ledges, climb ladders, or use teleporters.',
    overview: 'ANavLinkProxy connects two points on a NavMesh that ordinary walking cannot bridge. Simple links let the NavMesh pathfinder route across the gap automatically, while Smart Links (bSmartLinkIsRelevant = true) fire OnSmartLinkReached so you can trigger custom jump arcs, mantle animations, or elevator rides and then resume navigation.',
    whenToUse: 'Place ANavLinkProxy wherever AI agents need to jump across chasms, hop down from balconies, climb ladders, or cross dynamic drawbridges.',
    properties: [
      { name: 'PointLinks', type: 'TArray<FNavigationLink>', desc: 'Simple point-to-point NavMesh links editable in the viewport.' },
      { name: 'bSmartLinkIsRelevant', type: 'bool', desc: 'Enables the runtime-toggleable Smart Link component and OnSmartLinkReached event.' },
      { name: 'OnSmartLinkReached', type: 'FSmartLinkReachedSignature', desc: 'Delegate broadcast when an AI agent reaches the start of the Smart Link.' },
    ],
    lifecycle: [
      { name: 'ReceiveSmartLinkReached(AActor* Agent, const FVector& Destination)', desc: 'Blueprint/C++ hook triggered when an agent arrives at the link entrance.' },
    ],
    functions: [
      {
        name: 'SetSmartLinkEnabled',
        signature: 'void SetSmartLinkEnabled(bool bEnabled)',
        summary: 'Enables or disables the Smart Link at runtime (for example, raising/lowering a drawbridge or locking a shortcut).',
        params: [
          ['bEnabled', 'True to allow AI pathfinding across this link; false to block it.'],
        ],
        blueprint: 'Set Smart Link Enabled',
        gotcha: 'Only affects the Smart Link component; clear PointLinks (size 0) if you want SetSmartLinkEnabled(false) to completely block the gap.',
        snippetTitle: 'Toggle a drawbridge NavLinkProxy when the bridge lowers or raises',
        snippet: `void ADrawbridge::SetBridgeLowered(bool bLowered)
{
    if (BridgeNavLink)
    {
        BridgeNavLink->SetSmartLinkEnabled(bLowered);
    }
}`,
      },
      {
        name: 'ResumePathFollowing',
        signature: 'void ResumePathFollowing(AActor* Agent)',
        summary: 'Tells the agent\'s PathFollowingComponent that your custom jump/climb finished so it can continue along the rest of its path.',
        params: [
          ['Agent', 'The AI pawn or character that just finished traversing the link.'],
        ],
        blueprint: 'Resume Path Following',
        gotcha: 'Always call ResumePathFollowing(Agent) after launching or animating the AI across the gap, or the AI will stall at the landing point.',
        snippetTitle: 'Launch an AI character across a chasm when it hits a Smart Link',
        snippet: `void AJumpNavLinkProxy::HandleSmartLinkReached(AActor* Agent, const FVector& DestPoint)
{
    if (ACharacter* Char = Cast<ACharacter>(Agent))
    {
        FVector LaunchVel;
        UGameplayStatics::SuggestProjectileVelocity_CustomArc(
            this, LaunchVel, Char->GetActorLocation(), DestPoint, 0.f, 0.5f);
        Char->LaunchCharacter(LaunchVel, true, true);
        ResumePathFollowing(Agent);
    }
}`,
      },
      {
        name: 'IsSmartLinkEnabled',
        signature: 'bool IsSmartLinkEnabled() const',
        summary: 'Returns true if the Smart Link is currently open for AI pathfinding.',
        params: [],
        blueprint: 'Is Smart Link Enabled',
        gotcha: 'Requires bSmartLinkIsRelevant = true on the actor to participate in NavMesh queries.',
        snippetTitle: 'Check whether a ladder link is currently usable',
        snippet: `const bool bCanClimb = LadderNavLink->IsSmartLinkEnabled();`,
      },
      {
        name: 'HasMovingAgents',
        signature: 'bool HasMovingAgents() const',
        summary: 'Returns true if one or more AI agents are actively traversing this Smart Link right now.',
        params: [],
        blueprint: 'Has Moving Agents',
        gotcha: 'Check HasMovingAgents() before closing a drawbridge or disabling a moving platform link so you don\'t strand an AI mid-jump.',
        snippetTitle: 'Wait until no AI is mid-jump before retracting a bridge',
        snippet: `if (!BridgeNavLink->HasMovingAgents())
{
    BridgeNavLink->SetSmartLinkEnabled(false);
    RetractBridge();
}`,
      },
    ],
    related: ['UNavigationSystemV1', 'AAIController', 'UCharacterMovementComponent'],
  },
];
