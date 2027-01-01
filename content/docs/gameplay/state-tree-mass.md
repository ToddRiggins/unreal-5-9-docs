---
title: "StateTree, Mass & Mass Characters"
description: "Unreal Engine 5.9 guide to StateTree, Mass Entity crowds, Mass Gameplay, and the new experimental Mass Characters plugin, with 5.9 completion and forced transition changes."
section: gameplay
order: 9
level: Advanced
badge: "5.9"
tags: [state-tree, mass-entity, mass-gameplay, mass-characters, crowds, 5.9]
updated: "2027-01-01"
official:
  - title: "State Tree in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/state-tree-in-unreal-engine?application_version=5.9"
  - title: "Overview of Mass Gameplay in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-mass-gameplay-in-unreal-engine?application_version=5.9"
  - title: "MassCharactersRuntime API Reference (5.9)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/MassCharactersRuntime?application_version=5.9"
---

Two systems in 5.9 target logic and scale beyond a single Pawn: **StateTree**, a hierarchical state machine combining states with behavior-tree selectors, and **Mass Entity**, a data-oriented framework that simulates thousands of lightweight agents as plain structs processed in batches. Mass Gameplay adds spawning, representation, LOD, movement, and replication, and 5.9 introduces the experimental **Mass Characters** plugin for crowds that upgrade to full Pawns when they matter.

This page covers StateTree and its 5.9 changes, the `UStateTreeComponent` API, Mass Entity with a processor example, Mass Gameplay's subsystems, and what is new — and experimental — in 5.9.

:::important 5.9 status
The 5.9 release notes label **Mass Animation and Movement**, the **Mass Characters** plugin, and the **DebugDraw** plugin as experimental. Mass Replication is also experimental in the docs. Treat the APIs here as subject to change, and expect to enable the plugins explicitly.
:::

## StateTree

StateTree is a general-purpose hierarchical state machine: it combines the **selectors** of behavior trees with the **states and transitions** of state machines, with data binding between nodes. Epic describes it as highly performant, flexible logic organized as a tree of states. It is used for AI, character logic, gameplay objects, and — through Mass — per-entity configuration.

### Concepts

| Concept | What it is |
| --- | --- |
| **State** | Hierarchy node holding tasks, conditions, and transitions; groups can be selected like behavior-tree branches |
| **Task** | Action on a state: `EnterState`, optional `Tick`, `ExitState`; reports running/succeeded/failed |
| **Evaluator** | Runs each update (or on start/stop) and exposes computed values to conditions, transitions, and parameters |
| **Condition** | Predicate deciding whether a transition or state selection is allowed |
| **Transition** | Rule leaving the current state, triggered by completion, tick, event, or delegate, with a priority and target (`GotoState`, `NextState`, `Parent`, `Succeeded`, `Failed`, ...) |
| **Parameter** | Data bound into an instance: constants, owner properties, or evaluator outputs |
| **Global task / evaluator** | Nodes running for the lifetime of the tree rather than one state |
| **External data** | Host-supplied typed data (component, actor, controller) via `FStateTreeExternalDataHandle` / `FStateTreeExternalDataDesc`, collected by `CollectExternalData` |

Transition triggers are `OnStateSucceeded`, `OnStateFailed`, `OnStateCompleted`, `OnTick`, `OnEvent` (tagged event), and `OnDelegate`; targets are `Succeeded`, `Failed`, `GotoState`, `Parent`, `NextState`, `NextSelectableState`, and the next-parent variants. When several trigger at once, higher `EStateTreeTransitionPriority` wins.

```blueprint
{
  "id": "guard",
  "graph": "StateTree",
  "gapX": 120,
  "rowGap": 60,
  "title": "Example StateTree for a guard: Root selects its children in order (Combat if it has a target, Investigate if it heard a noise, otherwise Patrol); transitions move between them on events and completion",
  "caption": "An example StateTree (the state names, conditions, and event tags are illustrative). Root tries its children top to bottom and enters the first whose Enter Conditions pass. Each state runs its tasks, and its transitions fire on a trigger (OnEvent, OnStateSucceeded, OnStateCompleted) toward a target state. A global evaluator would supply perception values to the conditions.",
  "nodes": [
    {"id":"root","type":"sm-entry","title":"Root","col":0,"row":1},
    {"id":"combat","type":"state","title":"Combat","subtitle":"Enter: Has Target · Task: Attack","col":1,"row":0},
    {"id":"inv","type":"state","title":"Investigate","subtitle":"Enter: Heard Noise · Task: Move To","col":1,"row":1},
    {"id":"patrol","type":"state","title":"Patrol","subtitle":"No condition · Task: Move To point","col":1,"row":2},
    {"id":"lost","type":"state","title":"Return To Patrol","subtitle":"Task: Wait 2 s","col":2,"row":1}
  ],
  "links": [
    "root => combat : 1st",
    "root => inv : 2nd",
    "root => patrol : 3rd",
    "inv => combat : OnEvent AI.TargetSeen",
    "patrol => inv : OnEvent AI.Noise",
    "combat => lost : OnStateCompleted",
    "inv => lost : OnStateSucceeded",
    "lost => patrol : OnStateSucceeded"
  ]
}
```

### 5.9 changes

From the official 5.9 release notes:

- **Completion status at runtime:** StateTree reports each state's and task's completion status, including whether a task counts toward its state completing (`bConsideredForCompletion`; Blueprint tasks receive **State Completed** via `ReceiveStateCompleted`). The context exposes `GetCompletionStatus()`.
- **Forced transitions:** `FStateTreeExecutionContext::ForceTransition(FStateTreeStateHandle)` jumps directly to a target state **without evaluating entry conditions**; ordinary `RequestTransition` still respects conditions and priorities.
- **Root switches preserve data:** global evaluators and global tasks keep their data across a root-to-root transition instead of restarting.
- **Editor and animation:** a new graph view for StateTree, and the experimental Unreal Animation Framework rebuilds State Tree (with choosers, motion matching, montages, and layer stacks) on its new runtime.

### StateTree component API (C++)

`UStateTreeComponent` (plugin `GameplayStateTree`, module `GameplayStateTreeModule`) derives from [`UBrainComponent`](../../../api/classes/UBrainComponent/index.html); `UStateTreeAIComponent` is its `AAIController` variant. Verified 5.9 public API:

```cpp
// Components/StateTreeComponent.h
class UStateTreeComponent : public UBrainComponent, ...
{
public:
    virtual void StartLogic() override;
    virtual void RestartLogic() override;
    virtual void StopLogic(const FString& Reason) override;
    virtual bool IsRunning() const override;

    void SetStateTree(UStateTree* StateTree);               // only when not running
    void SetStartLogicAutomatically(const bool bInStartLogicAutomatically);
    void SendStateTreeEvent(const FStateTreeEvent& Event);
    void SendStateTreeEvent(const FGameplayTag Tag, const FConstStructView Payload = FConstStructView(), const FName Origin = FName());
    EStateTreeRunStatus GetStateTreeRunStatus() const;

    FStateTreeRunStatusChanged OnStateTreeRunStatusChanged;
};
```

`bStartLogicAutomatically` defaults to `true` (started in `BeginPlay`); run statuses are `Running`, `Stopped`, `Succeeded`, and `Failed`.

```cpp
#include "Components/StateTreeComponent.h"
#include "StateTree.h"

// Usually created as a subobject in a constructor
StateTreeComponent = CreateDefaultSubobject<UStateTreeComponent>(TEXT("StateTree"));
StateTreeComponent->SetStartLogicAutomatically(false);

// Later, after assigning a tree or from BeginPlay:
StateTreeComponent->StartLogic();

// Wake a waiting state
StateTreeComponent->SendStateTreeEvent(FGameplayTag::RequestGameplayTag(TEXT("AI.Alert")), FConstStructView(), NAME_None);

// Read status
if (StateTreeComponent->GetStateTreeRunStatus() == EStateTreeRunStatus::Running)
{
    // ...
}
```

Add `"GameplayStateTreeModule"` and `"StateTreeModule"` to `Build.cs` when using this in C++. Component-hosted trees use the StateTree Component schema; AI controllers use `UStateTreeAIComponent` with the AI schema.

Tasks are Blueprint or native:

- **Blueprint:** subclass `UStateTreeTaskBlueprintBase`; implement `EnterState`, `ExitState`, and `Tick`, and call `FinishTask(bool bSucceeded)` to complete. `bConsideredForCompletion` decides whether the task gates state completion; `bShouldStateChangeOnReselect` controls re-entry on reselect.
- **Native C++:** subclass `FStateTreeTaskBase` (`USTRUCT`) and override the verified const virtuals `EnterState(FStateTreeExecutionContext&, const FStateTreeTransitionResult&)`, `ExitState(...)`, and `Tick(..., float DeltaTime)`, returning `EStateTreeRunStatus`. Per-node data comes from `Context.GetInstanceData(*this)`; external data from `Context.GetExternalData(...)` / `GetExternalDataPtr(...)`.

### StateTree vs Behavior Trees vs Animation Blueprint state machines

| Need | Best fit | Why |
| --- | --- | --- |
| Tactical AI, perception-driven behavior, patrol/chase/cover | **Behavior Tree + Blackboard** | Reactive decision tree, Blackboard, debugger, EQS integration |
| Gameplay state on characters/props with data binding, useful outside AI | **StateTree** | States + tasks + bound parameters; runs on any component, with Mass and UAF |
| Animation poses, blending, locomotion state machines | **Animation Blueprint** | Animates; should not own gameplay decisions |
| Thousands of lightweight agents | **Mass + StateTree** | Per-entity StateTree data configures which Mass processors run |

These layer: a Behavior Tree picks *what* to do, StateTree or abilities run *how* a character or object behaves, and the Animation Blueprint plays poses from replicated velocity and state.

## Mass Entity

Mass Entity is a data-oriented framework in Unreal: instead of one Actor per agent, entities are lightweight IDs whose data lives in plain `USTRUCT` **fragments** stored in contiguous memory per **archetype** and processed in batches by **processors**. The 5.9 engine source puts the core module at `Engine/Source/Runtime/MassEntity` (module `MassEntity`), and Mass Gameplay plugins build on it.

| Concept | Type / API | Meaning |
| --- | --- | --- |
| **Entity** | `FMassEntityHandle` | Lightweight ID; not a `UObject` or Actor |
| **Fragment** | `USTRUCT` deriving from `FMassFragment` | Plain data on entities (transform, velocity, health); keep it POD-style, no `UObject` pointers |
| **Tag** | `USTRUCT` deriving from `FMassTag` | Empty marker that changes archetype/query matching (e.g. `FMassStaticRepresentationTag`) |
| **Shared / chunk fragment** | `FMassSharedFragment` etc. | Data shared by many entities or computed per chunk |
| **Archetype** | `FMassArchetypeHandle` | Unique combination of fragments and tags; entities with the same composition live in chunks together |
| **Processor** | `UMassProcessor` | Logic class with an `FMassEntityQuery` and `Execute(FMassEntityManager&, FMassExecutionContext&)`; runs in a processing phase |
| **Query** | `FMassEntityQuery` | Fragment/tag/subsystem requirements selecting archetypes; `ForEachEntityChunk` iterates them |
| **Entity Manager** | `FMassEntityManager` | Owns archetypes, creates/destroys entities in batches, queues deferred commands |
| **Subsystem** | `UMassEntitySubsystem` | Per-world subsystem owning the `FMassEntityManager`; `GetEntityManager()` / `GetMutableEntityManager()` |
| **Processing phases** | `EMassProcessingPhase` | `PrePhysics`, `StartPhysics`, `DuringPhysics`, `EndPhysics`, `PostPhysics`, `FrameEnd`; `ExecutionFlags` (`Standalone`, `Server`, `Client`, ...) selects worlds where a processor runs |

### Writing a fragment and processor

```cpp
// MoveTargetFragment.h
#pragma once

#include "CoreMinimal.h"
#include "Mass/EntityElementTypes.h"
#include "MoveTargetFragment.generated.h"

USTRUCT()
struct FMoveTargetFragment : public FMassFragment
{
    GENERATED_BODY()

    UPROPERTY()
    FVector Target = FVector::ZeroVector;

    UPROPERTY()
    float Speed = 300.f;
};
```

```cpp
// MoveTargetProcessor.h
#pragma once

#include "CoreMinimal.h"
#include "MassProcessor.h"
#include "MassEntityQuery.h"
#include "MoveTargetProcessor.generated.h"

UCLASS()
class MYGAME_API UMoveTargetProcessor : public UMassProcessor
{
    GENERATED_BODY()

public:
    UMoveTargetProcessor();

protected:
    virtual void ConfigureQueries(const TSharedRef<FMassEntityManager>& EntityManager) override;
    virtual void Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context) override;

    FMassEntityQuery EntityQuery;
};
```

```cpp
// MoveTargetProcessor.cpp
#include "MoveTargetProcessor.h"
#include "MassExecutionContext.h"
#include "Mass/EntityFragments.h"   // FTransformFragment
#include "MoveTargetFragment.h"

UMoveTargetProcessor::UMoveTargetProcessor()
    : EntityQuery(*this)
{
    ExecutionFlags = (int32)(EProcessorExecutionFlags::Standalone | EProcessorExecutionFlags::Server);
    ProcessingPhase = EMassProcessingPhase::PrePhysics;
}

void UMoveTargetProcessor::ConfigureQueries(const TSharedRef<FMassEntityManager>& EntityManager)
{
    EntityQuery.AddRequirement<FMoveTargetFragment>(EMassFragmentAccess::ReadOnly);
    EntityQuery.AddRequirement<FTransformFragment>(EMassFragmentAccess::ReadWrite);
}

void UMoveTargetProcessor::Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context)
{
    EntityQuery.ForEachEntityChunk(Context, [](FMassExecutionContext& Context)
    {
        const int32 NumEntities = Context.GetNumEntities();
        const TConstArrayView<FMoveTargetFragment> Targets = Context.GetFragmentView<FMoveTargetFragment>();
        const TArrayView<FTransformFragment> Transforms = Context.GetMutableFragmentView<FTransformFragment>();

        for (int32 i = 0; i < NumEntities; ++i)
        {
            const FVector Current = Transforms[i].GetTransform().GetLocation();
            const FVector Delta = Targets[i].Target - Current;
            if (!Delta.IsNearlyZero())
            {
                const FVector Step = Delta.GetClampedToMaxSize(Targets[i].Speed * Context.GetDeltaTimeSeconds());
                Transforms[i].GetMutableTransform().SetLocation(Current + Step);
            }
        }
    });
}
```

This mirrors the engine's `UMassUpdateISMProcessor`: constructor `EntityQuery(*this)`, `ConfigureQueries` declaring `AddRequirement<...>` and `AddTagRequirement<...>`, then `Execute` looping `ForEachEntityChunk` and using `Context.GetFragmentView<T>()` / `Context.GetMutableFragmentView<T>()`. `FTransformFragment::GetTransform()` / `GetMutableTransform()` come from `Mass/EntityFragments.h`.

Entities are normally created through **Mass Spawner** data:

- Place an **`AMassSpawner`** actor, assign **`UMassEntityConfigAsset`** assets (traits such as `UMassAssortedFragmentsTrait` become fragments/tags), and assign a spawn-data generator (a built-in Mass Entity distribution generator or a custom `UMassEntitySpawnDataGeneratorBase`).
- Or use `FMassEntityManager` directly: `CreateArchetype(FragmentsAndTagsList)` then `CreateEntity(Archetype)`, typically via deferred commands.

## Mass Gameplay subsystems

The **MassGameplay** plugin (experimental; disabled by default) provides the subsystems listed in Epic's 5.9 overview:

| Subsystem | Responsibility |
| --- | --- |
| **Representation** | Visualizes entities per LOD: high/low-res Actor, Instanced Static Mesh (ISM), or none; pools and recycles actors |
| **Spawner** | Spawns entities from `MassSpawner` actors using `MassEntityConfigAsset` + distribution generators; holds the template registry |
| **LOD** | Computes `High`/`Medium`/`Low`/`Off` per entity and significance (0 = high … 3 = off); drives Visualization, Simulation, and Replication LOD |
| **Visualization LOD** | Adds visibility/frustum checks and per-LOD distances; groups entities into visible/culled chunks |
| **Simulation LOD** | Groups entities by LOD to vary update frequency and balance load |
| **Replication LOD** | Computes per-client relevancy to limit bandwidth |
| **Replication** (experimental) | One-way server → client entity replication with relevancy/frequency via Replication LOD; custom values need C++ |
| **StateTree** | Runs per-entity StateTree logic to set data so the right processors run; uses Mass Signals |
| **Signals** | Named, payload-free signal telling an entity it has processing to do |
| **Movement** | Fragments/processors combining velocity and force from steering and avoidance into final movement |
| **SmartObject / EQS** | Integrates Smart Objects with Mass; environment queries over Mass entities |
| **Actors (MassAgent)** | `UMassAgentComponent` links an Actor (e.g. a player pawn) to a Mass entity so it joins crowd systems |

Enable the **MassGameplay** plugin (it pulls in ZoneGraph, PoseSearch, SmartObjects, StateTree, and more) and add `MassEntity` to `Build.cs`; enable **StateTree** for Mass StateTree.

### Mass Animation & Movement (5.9, experimental)

From the 5.9 release notes: Mass representation now supports **layered animation on instanced skinned meshes**. Large groups of agents can blend and layer animations instead of playing a single clip each, with **blend spaces and manual layers** both supported. **Movement parameters** gain optional **minimum speed clamps** for slowing down and speeding up (off by default). In the Gameplay category of the release notes, three new Mass traits are listed: `USpringMovementTrait` (spring-damped movement), `UTrajectoryTrait` (trajectory generation), and `UTrajectoryMovementTrait` (overrides movement to follow the trajectory and sets `FMassCustomMovementTag`).

### Mass Characters plugin (5.9, experimental)

The 5.9 **Mass Characters** plugin (`Engine/Plugins/Experimental/MassCharacters`, module `MassCharactersRuntime`) brings **replicated character support** to Mass Entity:

- **Importance-driven replication:** for each client, the few **most significant** characters replicate as **full Pawns** (full gameplay, animation, replication), while the rest replicate as **lightweight Mass entities** drawn with instanced skeletal meshes. As significance changes, characters upgrade to Pawns or downgrade back to entities.
- **Included** (per release notes): a **Game Feature setup action**, animation handling, LOD and significance handling, and debug tools; plugin CVars can be driven from scalability settings.
- **Verified in 5.9 headers:** `UGameFeatureAction_MassCharactersSetup` injects `UMassCharacterComponent` on the pawn and `UMassCharacterClientConfigComponent` on the PlayerController; `UMassCharacterSettings` holds `CharacterEntityConfigsToRegister`; also `UMassCharacterAnimationHandler`, `AMassCharacterClientBubbleInfo`, and processors such as `UMassCharacterInstanceProcessor` and `UMassCharacterPawnReplicationFilterProcessor`. Dependencies include Chooser, AnimToTexture, DataRegistry, WorldConditions, GameFeatures, MassGameplay, and ModularGameplay.

#### Selective Pawn Replication & Client Config API (5.9)

From the official 5.9 `MassCharactersRuntime` C++ API reference:

- **Archetype registration & setup:** `UMassCharacterSettings` (`Config=Mass`, DisplayName **Mass Characters**, `MassCharacterSettings.h`) lists `CharacterEntityConfigsToRegister` (`TArray<TSoftObjectPtr<UMassEntityConfigAsset>>`). `UGameFeatureAction_MassCharactersSetup` wires up each archetype by registering its entity config's CVar prefixes and entity template with each matching world, and injecting `UMassCharacterComponent` onto the Pawn class and `UMassCharacterClientConfigComponent` onto the `APlayerController` class via `UGameFrameworkComponentManager`.
- **Selective Pawn Replication trait:** Add `UMassCharacterSelectivePawnReplicationTrait` (DisplayName **Character Selective Pawn Replication**, `MassCharacterTraits.h`) to an entity config to author its pawn-upgrade tuning and bind it to a CVar prefix and server-side clamp ranges (`FMassCharacterClientConfigBindings`).
- **Per-client tuning struct (`FMassCharacterClientConfig`, `MassCharacterClientConfig.h`):** `UMassCharacterClientConfigComponent` (replicated to its owning client only) subscribes to each registered CVar's `OnChangedDelegate`, seeds the server on `BeginPlay`, and pushes overrides via `Server_SetConfig` to `UMassCharacterSubsystem` (stored per `PlayerController` and CVar prefix). Iris filtering is handled by `UMassCharacterGridFilter`, and per-controller Mass fidelity replication by `AMassCharacterClientBubbleInfo`.

| Field (`FMassCharacterClientConfig`) | Type | Server clamp binding (`FMassCharacterClientConfigBindings`) |
| --- | --- | --- |
| `bOptedIn` | `bool` | Starts `false` in `MakeInitialClientConfig()` so clients explicitly opt in. |
| `MaxPawnsPerClient` | `int32` | `MaxPawnsPerClientRange` (`FInt32Interval`) |
| `MinPawnsPerClient` | `int32` | `MinPawnsPerClientRange` (`FInt32Interval`) |
| `MinReplicatedTimeSeconds` | `float` | `MinReplicatedTimeSecondsRange` (`FFloatInterval`) |
| `ProximityReplicateCount` | `int32` | `ProximityReplicateCountRange` (`FInt32Interval`) |
| `ProximityReplicateDistance` | `float` | `ProximityReplicateDistanceRange` (`FFloatInterval`) |
| `SetFieldsMask` | `uint8` | Bitmask indicating which fields in `FMassCharacterCVarRegistry::GetFields()` carry explicit client-side CVar overrides. |

- **CVar naming & server clamps (`FMassCharacterCVarRegistry`, `MassCharacterCVarRegistry.h`):** Setting `CVarPrefix` to `NAME_None` registers global CVars under `mass.characters.*` (for example `mass.characters.MaxPawnsPerClient`); a non-empty prefix scopes CVars under `mass.characters.<Prefix>.*` so different archetype families can be tuned independently via scalability or `[PluginCVars_*]` / `[ConsoleVariables]` INI entries (`ApplyINIOverridesFromMergedConfigs()`). On the server, `ClampToBindings()` clamps client-reported values to each prefix's configured ranges to prevent DoS or misconfiguration. Author numeric defaults on each archetype's `UMassCharacterSelectivePawnReplicationTrait` asset or via project INI/scalability profiles.

## Debugging: DebugDraw in 5.9

The 5.9 release notes add the experimental **DebugDraw** plugin (`UE::DebugDraw`): a shader-based renderer drawing shapes and text **after tonemapping** through a lock-free pipeline, with wire/solid shapes, world-space thickness, and per-shape depth testing — built for very high volume (crowd and AI debugging) and keeping colors intact under post-processing. Rewind Debugger's Visual Logger track draws through DebugDraw, and `RewindDebugger.DebugRender.*` CVars are renamed `UE.DebugDraw.*` with no aliases.

## Pitfalls

- **StateTree does not start:** `bStartLogicAutomatically` is off and `StartLogic()` was never called, the tree/schema is invalid, or external data collection fails.
- **Transitions never fire:** check the trigger (`OnStateSucceeded` needs every considered task to finish; `bConsideredForCompletion` off removes a task's gate), the condition, and priority. Use the 5.9 completion API to see which states/tasks completed.
- **Expecting forced transitions to evaluate conditions:** `ForceTransition` skips entry conditions by design; use `RequestTransition` when conditions matter.
- **Mass processor never runs:** `ExecutionFlags` excludes the current net mode, `bAutoRegisterWithProcessingPhases` is off without manual registration, or `ConfigureQueries` requires fragments/tags no archetype has.
- **`UObject` pointers in fragments:** fragments are copied and packed by value; use entity handles or IDs.
- **Mutating entities during iteration:** structural changes go through deferred commands, not direct manager calls mid-chunk.
- **Ignoring LOD/relevancy costs:** spawning full Actors for every entity defeats Mass; configure representation and replication LOD.
- **Treating experimental plugins as stable:** Mass Replication, Mass Animation & Movement, Mass Characters, and DebugDraw are experimental in 5.9.

## Where to go next

- [AI, Behavior Trees & Navigation](doc:gameplay/ai-navigation) for the Behavior Tree and NavMesh side of AI that complements StateTree and Mass.
- [Gameplay Framework](doc:gameplay/framework) for how Pawns, Controllers, and the GameMode fit around Mass Characters' Pawn upgrades.
- [Multiplayer & Networking](doc:gameplay/networking) for replication concepts behind Mass Replication and Mass Characters.
- [Instancing & Large Worlds](doc:world/instancing-large-worlds) for world structures that pair with Mass crowds.
