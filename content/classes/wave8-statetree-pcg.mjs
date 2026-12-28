// Wave 8 — StateTree & PCG Deep-Dive (10 classes)
// Note: UStateTree was already documented (Mass Entity & Large-Scale Systems),
// so this wave documents FStateTreeExecutionContext in its place.
export const WAVE8_STATETREE_PCG = [
  {
    name: 'FStateTreeExecutionContext',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'indigo',
    module: 'StateTreeModule',
    buildCs: 'StateTreeModule',
    include: 'StateTreeExecutionContext.h',
    kind: 'Plain C++ execution context struct',
    inherits: ['FStateTreeMinimalExecutionContext', 'FStateTreeReadOnlyExecutionContext'],
    children: [],
    oneLiner: 'Runtime context that starts, ticks, and stops a StateTree for one owner, and sends events into it.',
    overview: 'A UStateTree asset is shared data. When a component runs it for a specific owner (an AI controller, actor, or Mass entity), it creates an FStateTreeExecutionContext that holds the instance data and drives execution. The context collects external data such as the owner actor and AI controller, then Start(), Tick(), and Stop() run the tree. You can also send events that trigger transitions. UStateTreeComponent and UStateTreeAIComponent create and use this context internally.',
    whenToUse: 'Use FStateTreeExecutionContext directly when running a StateTree from custom C++ code, such as a custom component, a Mass processor, or an editor test, instead of using the built-in StateTree components.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'Start',
        signature: 'EStateTreeRunStatus Start(const FInstancedPropertyBag* InitialParameters = nullptr, int32 RandomSeed = -1)',
        summary: 'Starts executing the StateTree and selects the initial state.',
        params: [
          ['InitialParameters (const FInstancedPropertyBag*)', 'Optional initial values for the tree\'s global parameters.'],
          ['RandomSeed (int32)', 'Seed for random transitions; -1 uses a default seed.'],
        ],
        blueprint: 'C++ only (component: Start Logic)',
        gotcha: 'The context must have valid context data (owner, and any required schema data) before Start().',
        snippetTitle: 'Create a context and start a tree for an actor',
        snippet: `#include "StateTreeExecutionContext.h"

FStateTreeExecutionContext Context(*OwnerActor, *StateTreeAsset, InstanceData);
if (Context.IsValid())
{
    Context.Start();
}`,
      },
      {
        name: 'Tick',
        signature: 'EStateTreeRunStatus Tick(float DeltaTime)',
        summary: 'Ticks active evaluators and tasks and evaluates transitions.',
        params: [['DeltaTime (float)', 'Time since the last tick.']],
        blueprint: 'C++ only',
        gotcha: 'Returns Succeeded or Failed when the tree finishes; restart it if it should loop.',
        snippetTitle: 'Tick the tree from a component',
        snippet: `const EStateTreeRunStatus Status = Context.Tick(DeltaTime);
if (Status != EStateTreeRunStatus::Running)
{
    Context.Stop();
}`,
      },
      {
        name: 'Stop',
        signature: 'EStateTreeRunStatus Stop(EStateTreeRunStatus CompletionStatus = EStateTreeRunStatus::Stopped)',
        summary: 'Stops the tree and exits active states.',
        params: [['CompletionStatus (EStateTreeRunStatus)', 'Status reported to exiting tasks.']],
        blueprint: 'C++ only (component: Stop Logic)',
        gotcha: 'Stopping calls ExitState on active tasks so they can clean up.',
        snippetTitle: 'Stop the tree when the owner dies',
        snippet: `Context.Stop();`,
      },
      {
        name: 'GetMutableEventQueue',
        signature: 'FStateTreeEventQueue& GetMutableEventQueue()',
        summary: 'Returns the context\'s event queue so C++ code can add gameplay tag events that trigger event-based transitions.',
        params: [],
        blueprint: 'Send State Tree Event (via UStateTreeComponent)',
        gotcha: 'Queued events are processed on the next tick, not immediately. From gameplay code, prefer the component\'s SendStateTreeEvent().',
        snippetTitle: 'Queue an alert event into the tree',
        snippet: `Context.GetMutableEventQueue().SendEvent(
    OwnerActor,
    FGameplayTag::RequestGameplayTag(TEXT("AI.Event.HeardNoise")));`,
      },
    ],
    related: ['UStateTree', 'UStateTreeComponent', 'UStateTreeAIComponent', 'FInstancedStruct'],
  },
  {
    name: 'FStateTreeTaskCommonBase',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'indigo',
    module: 'StateTreeModule',
    buildCs: 'StateTreeModule',
    include: 'StateTreeTaskBase.h',
    kind: 'USTRUCT base for common StateTree tasks',
    inherits: ['FStateTreeTaskBase', 'FStateTreeNodeBase'],
    children: [],
    oneLiner: 'Base struct for built-in and custom StateTree tasks that do work while a state is active.',
    overview: 'StateTree tasks are lightweight structs, not UObjects. FStateTreeTaskCommonBase is the common base used by engine tasks and a convenient base for custom C++ tasks. A task overrides EnterState() when the state starts, Tick() while it runs, and ExitState() when it ends. Tasks return EStateTreeRunStatus to report Running, Succeeded, or Failed.',
    whenToUse: 'Derive from FStateTreeTaskCommonBase to write custom C++ tasks such as "Move to target", "Play animation", or "Wait for event". Blueprint users can derive from UStateTreeTaskBlueprintBase instead.',
    properties: [
      { name: 'bTaskEnabled', type: 'bool', desc: 'Whether the task is enabled.' },
      { name: 'TransitionHandlingPriority', type: 'EStateTreeTransitionPriority', desc: 'Priority used when the task requests transitions.' },
    ],
    lifecycle: [
      { name: 'EnterState()', desc: 'Called when the state containing the task becomes active.' },
      { name: 'Tick()', desc: 'Called every tick while the state is active.' },
      { name: 'ExitState()', desc: 'Called when the state ends or the tree stops.' },
    ],
    functions: [
      {
        name: 'EnterState',
        signature: 'virtual EStateTreeRunStatus EnterState(FStateTreeExecutionContext& Context, const FStateTreeTransitionResult& Transition) const',
        summary: 'Called when the task\'s state is entered. Return Running to keep ticking, or Succeeded/Failed to finish immediately.',
        params: [
          ['Context (FStateTreeExecutionContext&)', 'Execution context with instance and external data.'],
          ['Transition (const FStateTreeTransitionResult&)', 'Information about the transition that entered the state.'],
        ],
        blueprint: 'C++ only (Blueprint task: Enter State)',
        gotcha: 'Tasks are const; mutable per-instance data lives in the task\'s instance data struct.',
        snippetTitle: 'Start a custom wait task',
        snippet: `#include "StateTreeTaskBase.h"

USTRUCT()
struct FWaitTaskInstanceData
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere) float Duration = 2.f;
    float Elapsed = 0.f;
};

USTRUCT(meta = (DisplayName = "Wait"))
struct FStateTreeWaitTask : public FStateTreeTaskCommonBase
{
    GENERATED_BODY()
    using FInstanceDataType = FWaitTaskInstanceData;

    virtual const UStruct* GetInstanceDataType() const override { return FInstanceDataType::StaticStruct(); }

    virtual EStateTreeRunStatus EnterState(FStateTreeExecutionContext& Context, const FStateTreeTransitionResult& Transition) const override
    {
        Context.GetInstanceData<FInstanceDataType>(*this).Elapsed = 0.f;
        return EStateTreeRunStatus::Running;
    }
};`,
      },
      {
        name: 'Tick',
        signature: 'virtual EStateTreeRunStatus Tick(FStateTreeExecutionContext& Context, float DeltaTime) const',
        summary: 'Called each tick while the task is running.',
        params: [
          ['Context (FStateTreeExecutionContext&)', 'Execution context.'],
          ['DeltaTime (float)', 'Frame delta time.'],
        ],
        blueprint: 'C++ only (Blueprint task: Tick)',
        gotcha: 'Return Succeeded when the task is done so transitions on completion can fire.',
        snippetTitle: 'Finish the wait task after its duration',
        snippet: `virtual EStateTreeRunStatus Tick(FStateTreeExecutionContext& Context, float DeltaTime) const override
{
    FInstanceDataType& Data = Context.GetInstanceData<FInstanceDataType>(*this);
    Data.Elapsed += DeltaTime;
    return Data.Elapsed >= Data.Duration ? EStateTreeRunStatus::Succeeded : EStateTreeRunStatus::Running;
}`,
      },
      {
        name: 'ExitState',
        signature: 'virtual void ExitState(FStateTreeExecutionContext& Context, const FStateTreeTransitionResult& Transition) const',
        summary: 'Called when the task\'s state is exited, for cleanup.',
        params: [
          ['Context (FStateTreeExecutionContext&)', 'Execution context.'],
          ['Transition (const FStateTreeTransitionResult&)', 'Transition information.'],
        ],
        blueprint: 'C++ only (Blueprint task: Exit State)',
        gotcha: 'Release claimed resources here, such as movement or animation locks.',
        snippetTitle: 'Clean up when leaving the state',
        snippet: `virtual void ExitState(FStateTreeExecutionContext& Context, const FStateTreeTransitionResult& Transition) const override
{
    // Stop any movement or effects started by this task.
}`,
      },
    ],
    related: ['UStateTree', 'FStateTreeExecutionContext', 'FStateTreeConditionCommonBase', 'FStateTreeEvaluatorCommonBase'],
  },
  {
    name: 'FStateTreeConditionCommonBase',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'indigo',
    module: 'StateTreeModule',
    buildCs: 'StateTreeModule',
    include: 'StateTreeConditionBase.h',
    kind: 'USTRUCT base for common StateTree conditions',
    inherits: ['FStateTreeConditionBase', 'FStateTreeNodeBase'],
    children: [],
    oneLiner: 'Base struct for StateTree conditions that decide whether a transition or enter condition passes.',
    overview: 'Conditions are tests such as "health below 30%" or "has gameplay tag". FStateTreeConditionCommonBase is the common base for engine conditions (like gameplay tag matches) and for custom C++ conditions. A condition implements TestCondition(), returning true or false. Conditions can be inverted and combined with AND/OR in the StateTree editor.',
    whenToUse: 'Derive from FStateTreeConditionCommonBase to add custom C++ checks that control StateTree transitions.',
    properties: [
      { name: 'bInvert', type: 'bool', desc: 'Inverts the condition result.' },
      { name: 'Operand', type: 'EStateTreeExpressionOperand', desc: 'How this condition combines with the previous one (And/Or).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'TestCondition',
        signature: 'virtual bool TestCondition(FStateTreeExecutionContext& Context) const',
        summary: 'Returns true if the condition passes.',
        params: [['Context (FStateTreeExecutionContext&)', 'Execution context used to read instance and external data.']],
        blueprint: 'C++ only',
        gotcha: 'Keep conditions cheap; they can be evaluated often.',
        snippetTitle: 'Custom condition that checks actor health',
        snippet: `#include "StateTreeConditionBase.h"

USTRUCT(meta = (DisplayName = "Health Below"))
struct FStateTreeHealthBelowCondition : public FStateTreeConditionCommonBase
{
    GENERATED_BODY()

    virtual bool TestCondition(FStateTreeExecutionContext& Context) const override
    {
        const FInstanceDataType& Data = Context.GetInstanceData<FInstanceDataType>(*this);
        return Data.CurrentHealth < Data.Threshold;
    }
};`,
      },
    ],
    related: ['FStateTreeTaskCommonBase', 'FStateTreeEvaluatorCommonBase', 'UStateTree'],
  },
  {
    name: 'FStateTreeEvaluatorCommonBase',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'indigo',
    module: 'StateTreeModule',
    buildCs: 'StateTreeModule',
    include: 'StateTreeEvaluatorBase.h',
    kind: 'USTRUCT base for common StateTree evaluators',
    inherits: ['FStateTreeEvaluatorBase', 'FStateTreeNodeBase'],
    children: [],
    oneLiner: 'Base struct for StateTree evaluators that compute and expose data for tasks and conditions to bind to.',
    overview: 'Evaluators run while their state (or the whole tree, for global evaluators) is active and update output data, such as distance to the target or whether the AI can see the player. Tasks and conditions bind to evaluator outputs instead of recomputing the same values. FStateTreeEvaluatorCommonBase is the common base for C++ evaluators, with TreeStart(), TreeStop(), and Tick() callbacks.',
    whenToUse: 'Write a custom evaluator when several tasks or conditions need the same computed value each tick.',
    properties: [],
    lifecycle: [
      { name: 'TreeStart()', desc: 'Called when the tree starts.' },
      { name: 'Tick()', desc: 'Called every tick while the evaluator is active.' },
      { name: 'TreeStop()', desc: 'Called when the tree stops.' },
    ],
    functions: [
      {
        name: 'Tick',
        signature: 'virtual void Tick(FStateTreeExecutionContext& Context, float DeltaTime) const',
        summary: 'Updates the evaluator\'s output data.',
        params: [
          ['Context (FStateTreeExecutionContext&)', 'Execution context.'],
          ['DeltaTime (float)', 'Frame delta time.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Write results into instance data so bindings can read them.',
        snippetTitle: 'Evaluator that tracks distance to a target',
        snippet: `#include "StateTreeEvaluatorBase.h"

virtual void Tick(FStateTreeExecutionContext& Context, float DeltaTime) const override
{
    FInstanceDataType& Data = Context.GetInstanceData<FInstanceDataType>(*this);
    if (Data.TargetActor)
    {
        Data.DistanceToTarget = FVector::Dist(Data.OwnerActor->GetActorLocation(), Data.TargetActor->GetActorLocation());
    }
}`,
      },
      {
        name: 'TreeStart',
        signature: 'virtual void TreeStart(FStateTreeExecutionContext& Context) const',
        summary: 'Called once when the StateTree starts, to initialize evaluator data.',
        params: [['Context (FStateTreeExecutionContext&)', 'Execution context.']],
        blueprint: 'C++ only',
        gotcha: 'Cache references here rather than looking them up every tick.',
        snippetTitle: 'Initialize evaluator outputs',
        snippet: `virtual void TreeStart(FStateTreeExecutionContext& Context) const override
{
    Context.GetInstanceData<FInstanceDataType>(*this).DistanceToTarget = 0.f;
}`,
      },
    ],
    related: ['FStateTreeTaskCommonBase', 'FStateTreeConditionCommonBase', 'FStateTreeExecutionContext'],
  },
  {
    name: 'UStateTreeAIComponent',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'indigo',
    module: 'GameplayStateTreeModule',
    buildCs: 'GameplayStateTreeModule',
    include: 'Components/StateTreeAIComponent.h',
    kind: 'UStateTreeComponent subclass for AI controllers',
    inherits: ['UStateTreeComponent', 'UBrainComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'StateTree component designed to run on AI controllers, with AI-specific schema support.',
    overview: 'UStateTreeAIComponent extends UStateTreeComponent for AI. It is meant to live on an AAIController and runs StateTree assets that use the AI schema, which provides context such as the AI controller and controlled pawn. It replaces Behavior Tree logic for many AI setups while keeping the component workflow: assign a StateTree, then start logic.',
    whenToUse: 'Add UStateTreeAIComponent to an AI controller when you want StateTree-driven AI with access to AI controller context.',
    properties: [
      { name: 'StateTreeRef', type: 'FStateTreeReference', desc: 'The StateTree asset (and parameter overrides) to run.' },
      { name: 'bStartLogicAutomatically', type: 'bool', desc: 'Start the tree automatically on begin play.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'StartLogic',
        signature: 'virtual void StartLogic()',
        summary: 'Starts running the assigned StateTree.',
        params: [],
        blueprint: 'Start Logic',
        gotcha: 'Assign a StateTree asset first, otherwise nothing runs.',
        snippetTitle: 'Start AI logic when the AI possesses a pawn',
        snippet: `#include "Components/StateTreeAIComponent.h"

void AEnemyAIController::OnPossess(APawn* InPawn)
{
    Super::OnPossess(InPawn);
    if (UStateTreeAIComponent* ST = FindComponentByClass<UStateTreeAIComponent>())
    {
        ST->StartLogic();
    }
}`,
      },
      {
        name: 'StopLogic',
        signature: 'virtual void StopLogic(const FString& Reason)',
        summary: 'Stops the running StateTree.',
        params: [['Reason (const FString&)', 'Debug reason for stopping.']],
        blueprint: 'Stop Logic',
        gotcha: 'Stopping exits active states and their tasks.',
        snippetTitle: 'Stop AI when stunned',
        snippet: `StateTreeAI->StopLogic(TEXT("Stunned"));`,
      },
      {
        name: 'SendStateTreeEvent',
        signature: 'void SendStateTreeEvent(const FStateTreeEvent& Event)',
        summary: 'Sends an event into the running tree to trigger event-based transitions.',
        params: [['Event (const FStateTreeEvent&)', 'Event with a gameplay tag and optional payload.']],
        blueprint: 'Send StateTree Event',
        gotcha: 'The tree must have transitions that listen for the event tag.',
        snippetTitle: 'Notify the AI that it heard a noise',
        snippet: `StateTreeAI->SendStateTreeEvent(FGameplayTag::RequestGameplayTag(TEXT("AI.Event.HeardNoise")));`,
      },
    ],
    related: ['UStateTreeComponent', 'UStateTree', 'AAIController', 'FStateTreeExecutionContext'],
  },
  {
    name: 'UPCGData',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'emerald',
    module: 'PCG',
    buildCs: 'PCG',
    include: 'PCGData.h',
    kind: 'UObject base PCG data',
    inherits: ['UObject'],
    children: ['UPCGSpatialData', 'UPCGParamData'],
    oneLiner: 'Base class for all data that flows between PCG nodes, such as point data, spline data, and attribute sets.',
    overview: 'PCG graphs pass data objects along edges. UPCGData is the base class of those objects. It owns metadata (attributes) and knows its data type. Spatial data types such as point data, spline data, and volume data derive from UPCGSpatialData, which derives from UPCGData.',
    whenToUse: 'Use UPCGData in custom PCG elements when reading inputs or producing outputs generically, before casting to a specific data type.',
    properties: [
      { name: 'UID', type: 'uint64', desc: 'Unique ID used for caching.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'ConstMetadata',
        signature: 'virtual const UPCGMetadata* ConstMetadata() const',
        summary: 'Returns the metadata (attributes) stored on this data, read-only.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Some data types store metadata differently; check for nullptr.',
        snippetTitle: 'Read metadata from generic PCG data',
        snippet: `#include "PCGData.h"

if (const UPCGMetadata* Metadata = InputData->ConstMetadata())
{
    UE_LOG(LogPCG, Log, TEXT("Attributes: %d"), Metadata->GetAttributeCount());
}`,
      },
      {
        name: 'DuplicateData',
        signature: 'UPCGData* DuplicateData(FPCGContext* Context, bool bInitializeMetadata = true) const',
        summary: 'Creates a copy of this data, optionally initializing metadata.',
        params: [
          ['Context (FPCGContext*)', 'Current PCG execution context.'],
          ['bInitializeMetadata (bool)', 'Initialize metadata on the copy.'],
        ],
        blueprint: 'Duplicate Data',
        gotcha: 'Modify the duplicate instead of shared input data.',
        snippetTitle: 'Duplicate input before modifying it',
        snippet: `UPCGData* Copy = InputData->DuplicateData(Context);`,
      },
      {
        name: 'GetDataType',
        signature: 'virtual EPCGDataType GetDataType() const',
        summary: 'Returns the PCG data type flags for this data.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Prefer casting to the concrete class when you need type-specific functions.',
        snippetTitle: 'Check whether data is point data',
        snippet: `if (const UPCGPointData* Points = Cast<UPCGPointData>(InputData))
{
    UE_LOG(LogPCG, Log, TEXT("Points: %d"), Points->GetNumPoints());
}`,
      },
    ],
    related: ['UPCGPointData', 'UPCGSplineData', 'UPCGMetadata', 'UPCGComponent'],
  },
  {
    name: 'UPCGPointData',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'emerald',
    module: 'PCG',
    buildCs: 'PCG',
    include: 'Data/PCGPointData.h',
    kind: 'UObject PCG point data',
    inherits: ['UPCGBasePointData', 'UPCGSpatialData', 'UPCGData', 'UObject'],
    children: [],
    oneLiner: 'PCG data that stores an array of points, each with transform, density, bounds, color, seed, and metadata.',
    overview: 'Points are the most common PCG data. UPCGPointData holds FPCGPoint entries. Each point has a transform, density, bounds, steepness, color, seed, and a metadata entry key for custom attributes. Samplers create points, filters remove them, and spawners turn them into meshes. In newer engine versions, UPCGBasePointData is the common base, and UPCGPointData is the array-backed implementation.',
    whenToUse: 'Use UPCGPointData in custom PCG nodes or Blueprint elements that generate, filter, or inspect points.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'GetPoints',
        signature: 'const TArray<FPCGPoint>& GetPoints() const',
        summary: 'Returns the points array, read-only.',
        params: [],
        blueprint: 'Get Points (Blueprint element helpers)',
        gotcha: 'In UE 5.9, prefer the base point data accessors when writing generic code that supports all point data types.',
        snippetTitle: 'Count points above a density threshold',
        snippet: `#include "Data/PCGPointData.h"

int32 DenseCount = 0;
for (const FPCGPoint& Point : PointData->GetPoints())
{
    if (Point.Density > 0.5f) ++DenseCount;
}`,
      },
      {
        name: 'GetMutablePoints',
        signature: 'TArray<FPCGPoint>& GetMutablePoints()',
        summary: 'Returns the points array for modification.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Changing points can dirty the octree used for spatial queries.',
        snippetTitle: 'Lift all points by 100 units',
        snippet: `for (FPCGPoint& Point : PointData->GetMutablePoints())
{
    Point.Transform.AddToTranslation(FVector(0, 0, 100));
}`,
      },
      {
        name: 'GetNumPoints',
        signature: 'virtual int32 GetNumPoints() const',
        summary: 'Returns the number of points.',
        params: [],
        blueprint: 'Get Num Points',
        gotcha: 'An empty point data is valid and simply spawns nothing.',
        snippetTitle: 'Skip empty point sets',
        snippet: `if (PointData->GetNumPoints() == 0) return;`,
      },
    ],
    related: ['UPCGData', 'UPCGMetadata', 'UPCGSettings', 'UPCGComponent'],
  },
  {
    name: 'UPCGSettings',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'emerald',
    module: 'PCG',
    buildCs: 'PCG',
    include: 'PCGSettings.h',
    kind: 'UObject base settings for PCG nodes',
    inherits: ['UPCGSettingsInterface', 'UPCGData', 'UObject'],
    children: [],
    oneLiner: 'Base class for PCG node settings, which define a node\'s pins, properties, and the element that executes it.',
    overview: 'Every PCG graph node has a settings object derived from UPCGSettings. Settings store the node\'s editable properties and describe input and output pins. They create the FPCGElement that does the work at execution time. Custom C++ nodes are made by subclassing UPCGSettings and implementing an element.',
    whenToUse: 'Subclass UPCGSettings when creating custom PCG nodes in C++, or read settings when inspecting graph nodes.',
    properties: [
      { name: 'Seed', type: 'int32', desc: 'Random seed used by the node.' },
      { name: 'bEnabled', type: 'bool', desc: 'Whether the node executes (via settings interface).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'InputPinProperties',
        signature: 'virtual TArray<FPCGPinProperties> InputPinProperties() const',
        summary: 'Describes the node\'s input pins.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Pin labels must match what the element reads from the input.',
        snippetTitle: 'Declare a single point input pin',
        snippet: `#include "PCGSettings.h"

TArray<FPCGPinProperties> UMyPCGSettings::InputPinProperties() const
{
    TArray<FPCGPinProperties> Pins;
    Pins.Emplace(PCGPinConstants::DefaultInputLabel, EPCGDataType::Point);
    return Pins;
}`,
      },
      {
        name: 'OutputPinProperties',
        signature: 'virtual TArray<FPCGPinProperties> OutputPinProperties() const',
        summary: 'Describes the node\'s output pins.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Most nodes output on the default output pin.',
        snippetTitle: 'Declare a point output pin',
        snippet: `TArray<FPCGPinProperties> UMyPCGSettings::OutputPinProperties() const
{
    TArray<FPCGPinProperties> Pins;
    Pins.Emplace(PCGPinConstants::DefaultOutputLabel, EPCGDataType::Point);
    return Pins;
}`,
      },
      {
        name: 'CreateElement',
        signature: 'virtual FPCGElementPtr CreateElement() const',
        summary: 'Creates the element object that executes the node.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Elements should be stateless; store state in the context.',
        snippetTitle: 'Return a custom element',
        snippet: `FPCGElementPtr UMyPCGSettings::CreateElement() const
{
    return MakeShared<FMyPCGElement>();
}`,
      },
    ],
    related: ['UPCGGraph', 'UPCGComponent', 'UPCGBlueprintElement', 'UPCGData'],
  },
  {
    name: 'UPCGMetadata',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'emerald',
    module: 'PCG',
    buildCs: 'PCG',
    include: 'Metadata/PCGMetadata.h',
    kind: 'UObject PCG attribute storage',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Stores named attributes (floats, ints, vectors, strings, and more) associated with PCG points and other data.',
    overview: 'PCG metadata is like a table of custom columns attached to data. UPCGMetadata holds attributes by name and type. Points reference metadata entries by key. Attributes flow through the graph and can drive filters, transforms, or spawner choices, for example storing a "Biome" or "Scale" value per point.',
    whenToUse: 'Use UPCGMetadata in custom nodes to add or read per-point attributes.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'FindOrCreateAttribute',
        signature: 'template<typename T> FPCGMetadataAttribute<T>* FindOrCreateAttribute(FName AttributeName, const T& DefaultValue, bool bAllowsInterpolation, bool bOverrideParent)',
        summary: 'Finds an attribute by name or creates it with a default value.',
        params: [
          ['AttributeName (FName)', 'Attribute name.'],
          ['DefaultValue (const T&)', 'Default value for entries without a value.'],
          ['bAllowsInterpolation (bool)', 'Whether values can be interpolated.'],
          ['bOverrideParent (bool)', 'Override a parent attribute with the same name.'],
        ],
        blueprint: 'Create Attribute (Blueprint)',
        gotcha: 'The template type must match the existing attribute type.',
        snippetTitle: 'Create a float attribute for point scale',
        snippet: `#include "Metadata/PCGMetadata.h"

FPCGMetadataAttribute<float>* ScaleAttr = Metadata->FindOrCreateAttribute<float>(TEXT("Scale"), 1.0f, true, false);`,
      },
      {
        name: 'HasAttribute',
        signature: 'bool HasAttribute(FName AttributeName) const',
        summary: 'Returns true if an attribute with this name exists.',
        params: [['AttributeName (FName)', 'Attribute name.']],
        blueprint: 'Has Attribute',
        gotcha: 'Check before reading to avoid null attributes.',
        snippetTitle: 'Check for a biome attribute',
        snippet: `if (Metadata->HasAttribute(TEXT("Biome")))
{
    // Read biome values.
}`,
      },
      {
        name: 'GetAttributeCount',
        signature: 'int32 GetAttributeCount() const',
        summary: 'Returns the number of attributes stored.',
        params: [],
        blueprint: 'Get Attribute Count',
        gotcha: 'Includes attributes inherited from parent metadata.',
        snippetTitle: 'Log attribute count',
        snippet: `UE_LOG(LogPCG, Log, TEXT("Metadata attributes: %d"), Metadata->GetAttributeCount());`,
      },
    ],
    related: ['UPCGPointData', 'UPCGData', 'UPCGBlueprintElement'],
  },
  {
    name: 'UPCGSplineData',
    category: 'StateTree & PCG Deep-Dive',
    categoryId: 'wave8-statetree-pcg',
    accent: 'emerald',
    module: 'PCG',
    buildCs: 'PCG',
    include: 'Data/PCGSplineData.h',
    kind: 'UObject PCG spline data',
    inherits: ['UPCGPolyLineData', 'UPCGSpatialDataWithPointCache', 'UPCGSpatialData', 'UPCGData', 'UObject'],
    children: [],
    oneLiner: 'PCG data representing a spline, used to sample points along paths, roads, and rivers.',
    overview: 'UPCGSplineData wraps spline curves for PCG graphs. It can come from spline components in the level (via Get Spline Data) and be sampled into points along the spline, used as a path for spawning fences, roads, or props, or projected onto surfaces.',
    whenToUse: 'Use spline data when procedural content follows a curve, such as fences along a road or lights along a path.',
    properties: [
      { name: 'SplineStruct', type: 'FPCGSplineStruct', desc: 'The spline curve data.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'Initialize',
        signature: 'void Initialize(const USplineComponent* InSpline)',
        summary: 'Initializes the spline data from a spline component.',
        params: [['InSpline (const USplineComponent*)', 'Source spline component.']],
        blueprint: 'C++ only (graph: Get Spline Data)',
        gotcha: 'The spline data copies the curve; later edits to the component are not reflected automatically.',
        snippetTitle: 'Build spline data from a level spline',
        snippet: `#include "Data/PCGSplineData.h"

UPCGSplineData* SplineData = NewObject<UPCGSplineData>();
SplineData->Initialize(RoadSpline);`,
      },
      {
        name: 'GetSplinePoints',
        signature: 'const TArray<FSplinePoint>& GetSplinePoints() const',
        summary: 'Returns the spline control points.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Control points are not evenly spaced samples along the curve.',
        snippetTitle: 'Count spline control points',
        snippet: `UE_LOG(LogPCG, Log, TEXT("Spline control points: %d"), SplineData->GetSplinePoints().Num());`,
      },
      {
        name: 'IsClosed',
        signature: 'virtual bool IsClosed() const',
        summary: 'Returns true if the spline forms a closed loop.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Closed splines connect the last point back to the first.',
        snippetTitle: 'Handle closed loops differently',
        snippet: `const bool bLoop = SplineData->IsClosed();`,
      },
    ],
    related: ['UPCGData', 'UPCGPointData', 'USplineComponent', 'UPCGComponent'],
  },
];
