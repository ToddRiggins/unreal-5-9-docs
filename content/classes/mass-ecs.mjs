// Wave 3 — Mass Entity & Large-Scale Systems (6 classes)
export const MASS_ECS = [
  {
    "name": "UMassEntitySubsystem",
    "category": "Mass Entity & Large-Scale Systems",
    "categoryId": "mass-ecs",
    "accent": "indigo",
    "module": "MassEntity",
    "buildCs": "MassEntity",
    "include": "MassEntitySubsystem.h",
    "kind": "UWorldSubsystem class",
    "inherits": [
      "UMassSubsystemBase",
      "UWorldSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "World subsystem owning Unreal's Mass Entity (ECS) manager — simulates tens of thousands of crowd pedestrians, traffic cars, or swarm enemies in cache-friendly chunks.",
    "overview": "UMassEntitySubsystem exposes the FMassEntityManager for the current UWorld. Instead of spawning heavy ACharacter actors for 10,000 city pedestrians or zombie hordes, Mass stores lightweight data structs (Fragments) in contiguous archetype chunks and processes them in parallel with UMassProcessor. Add \"MassEntity\" to Build.cs.",
    "whenToUse": "Use Mass Entity and UMassEntitySubsystem when you need hundreds or thousands of simultaneous agents (city crowds, traffic, flocks, RTS armies, bullet-hell swarms) at 60+ FPS.",
    "properties": [
      {
        "name": "EntityManager",
        "type": "TSharedPtr<FMassEntityManager>",
        "desc": "The underlying ECS database storing entity handles, archetypes, fragments, and tags."
      }
    ],
    "lifecycle": [
      {
        "name": "GetEntityManager() / GetMutableEntityManager()",
        "desc": "Accesses the live FMassEntityManager for creating, querying, or destroying Mass entities."
      }
    ],
    "functions": [
      {
        "name": "GetMutableEntityManager",
        "signature": "FMassEntityManager& GetMutableEntityManager()",
        "summary": "Returns a mutable reference to the FMassEntityManager so you can spawn entities, add/remove fragments, or flush deferred commands.",
        "params": [],
        "blueprint": "C++ Mass ECS API",
        "gotcha": "Never mutate entity structure (add/remove fragments or destroy entities) directly inside a parallel processor loop — queue structural changes via Context.Defer() instead!",
        "snippetTitle": "Access the Mass Entity Manager from any gameplay actor",
        "snippet": "if (UMassEntitySubsystem* MassSub = GetWorld()->GetSubsystem<UMassEntitySubsystem>())\n{\n    FMassEntityManager& EntityMgr = MassSub->GetMutableEntityManager();\n    const int32 ActiveArchetypes = EntityMgr.DebugGetEntityCount();\n}"
      },
      {
        "name": "GetEntityManager",
        "signature": "const FMassEntityManager& GetEntityManager() const",
        "summary": "Returns a read-only reference to the FMassEntityManager for inspecting entity validity or reading fragment data safely.",
        "params": [],
        "blueprint": "C++ Mass ECS API",
        "gotcha": "Always check EntityMgr.IsEntityValid(EntityHandle) before reading fragments from a cached FMassEntityHandle.",
        "snippetTitle": "Read a Mass entity's world transform fragment safely",
        "snippet": "const FMassEntityManager& EntityMgr = MassSub->GetEntityManager();\nif (EntityMgr.IsEntityValid(AgentHandle))\n{\n    const FTransformFragment& Xform = EntityMgr.GetFragmentDataChecked<FTransformFragment>(AgentHandle);\n    const FVector AgentPos = Xform.GetTransform().GetLocation();\n}"
      },
      {
        "name": "GetSharedEntityManager",
        "signature": "TSharedRef<FMassEntityManager> GetSharedEntityManager()",
        "summary": "Returns a TSharedRef to the FMassEntityManager when passing ownership or weak references to async tasks or Mass utilities.",
        "params": [],
        "blueprint": "C++ Mass ECS API",
        "gotcha": "Prefer GetMutableEntityManager() for synchronous game-thread code.",
        "snippetTitle": "Queue a deferred command to destroy a Mass entity cleanly",
        "snippet": "FMassEntityManager& EntityMgr = MassSub->GetMutableEntityManager();\nEntityMgr.Defer().DestroyEntity(DeadAgentHandle);"
      },
      {
        "name": "OnWorldBeginPlay",
        "signature": "virtual void OnWorldBeginPlay(UWorld& InWorld) override",
        "summary": "Lifecycle hook invoked when the world starts playing and the Mass simulation pipeline comes online.",
        "params": [
          [
            "InWorld",
            "Reference to the starting UWorld."
          ]
        ],
        "blueprint": "Subsystem Lifecycle",
        "gotcha": "Mass Entity is a plugin-backed architecture — make sure the MassEntity (and MassGameplay/MassCrowd) plugins are enabled in your .uproject.",
        "snippetTitle": "Check if MassEntitySubsystem is active in the current world",
        "snippet": "if (GetWorld()->GetSubsystem<UMassEntitySubsystem>())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Mass ECS is ready in this world.\"));\n}"
      }
    ]
  },
  {
    "name": "UMassProcessor",
    "category": "Mass Entity & Large-Scale Systems",
    "categoryId": "mass-ecs",
    "accent": "indigo",
    "module": "MassEntity",
    "buildCs": "MassEntity",
    "include": "MassProcessor.h",
    "kind": "UObject base class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "The \"System\" in Unreal Mass ECS — runs high-speed, data-oriented loops over every entity matching a specific set of Fragments and Tags.",
    "overview": "Subclass UMassProcessor to write custom Mass simulation logic (steering, health regen, projectile motion, LOD switching). In ConfigureQueries() you declare which Fragments you Read or ReadWrite, and in Execute() you iterate over contiguous TArrayView slices of fragment memory for maximum CPU cache efficiency. Add \"MassEntity\" to Build.cs.",
    "whenToUse": "Write a UMassProcessor whenever you want per-tick (or signal-driven) C++ logic to run across thousands of Mass entities cleanly and in parallel.",
    "properties": [
      {
        "name": "ProcessingPhase",
        "type": "EMassProcessingPhase",
        "desc": "Tick phase in which this processor runs (PrePhysics, StartPhysics, DuringPhysics, EndPhysics, FrameEnd)."
      },
      {
        "name": "ExecutionFlags",
        "type": "uint8",
        "desc": "Bitmask controlling where it runs (Server, Client, Standalone, Editor)."
      },
      {
        "name": "bAutoRegisterWithProcessingPhases",
        "type": "bool",
        "desc": "When true, Mass automatically registers this processor into the world simulation loop."
      }
    ],
    "lifecycle": [
      {
        "name": "ConfigureQueries(const TSharedRef<FMassEntityManager>& EntityManager)",
        "desc": "Declares Fragment and Tag requirements on your FMassEntityQuery members."
      },
      {
        "name": "Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context)",
        "desc": "Runs your chunk loop over all matching Mass entities."
      }
    ],
    "functions": [
      {
        "name": "ConfigureQueries",
        "signature": "virtual void ConfigureQueries(const TSharedRef<FMassEntityManager>& EntityManager)",
        "summary": "Declares which Fragments and Tags your processor reads or modifies so Mass can schedule it safely in parallel without data races.",
        "params": [
          [
            "EntityManager",
            "The world entity manager used to register queries."
          ]
        ],
        "blueprint": "C++ Mass Processor Override",
        "gotcha": "Always call EntityQuery.RegisterWithProcessor(*this) in your constructor or ConfigureQueries() — otherwise Execute() will iterate over zero chunks!",
        "snippetTitle": "Declare a read/write Transform + Velocity query in ConfigureQueries",
        "snippet": "void UMySwarmMoveProcessor::ConfigureQueries(const TSharedRef<FMassEntityManager>& EntityManager)\n{\n    EntityQuery.AddRequirement<FTransformFragment>(EMassFragmentAccess::ReadWrite);\n    EntityQuery.AddRequirement<FMassVelocityFragment>(EMassFragmentAccess::ReadOnly);\n}"
      },
      {
        "name": "Execute",
        "signature": "virtual void Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context)",
        "summary": "Iterates over matching entity chunks using EntityQuery.ForEachEntityChunk() and updates fragment arrays in tight, cache-friendly loops.",
        "params": [
          [
            "EntityManager",
            "Active FMassEntityManager."
          ],
          [
            "Context",
            "Provides DeltaTimeSeconds, chunk views, and Context.Defer() for structural changes."
          ]
        ],
        "blueprint": "C++ Mass Processor Override",
        "gotcha": "Use Context.GetMutableFragmentView<T>() for ReadWrite fragments and Context.GetFragmentView<T>() for ReadOnly fragments.",
        "snippetTitle": "Move thousands of swarm entities forward in Execute()",
        "snippet": "void UMySwarmMoveProcessor::Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context)\n{\n    EntityQuery.ForEachEntityChunk(Context, [](FMassExecutionContext& Ctx)\n    {\n        const float Dt = Ctx.GetDeltaTimeSeconds();\n        auto Transforms = Ctx.GetMutableFragmentView<FTransformFragment>();\n        auto Velocities = Ctx.GetFragmentView<FMassVelocityFragment>();\n        for (int32 i = 0; i < Ctx.GetNumEntities(); ++i)\n        {\n            Transforms[i].GetMutableTransform().AddToTranslation(Velocities[i].Value * Dt);\n        }\n    });\n}"
      },
      {
        "name": "GetProcessingPhase",
        "signature": "EMassProcessingPhase GetProcessingPhase() const",
        "summary": "Returns the simulation tick phase in which this processor executes.",
        "params": [],
        "blueprint": "C++ Mass API",
        "gotcha": "Set ProcessingPhase and ExecutionOrder.ExecuteInGroup inside your processor constructor.",
        "snippetTitle": "Configure execution flags and phase in a UMassProcessor constructor",
        "snippet": "UMySwarmMoveProcessor::UMySwarmMoveProcessor() : EntityQuery(*this)\n{\n    ExecutionFlags = static_cast<int32>(EProcessorExecutionFlags::AllNetModes);\n    ProcessingPhase = EMassProcessingPhase::PrePhysics;\n}"
      },
      {
        "name": "ShouldAutoAddToGlobalList",
        "signature": "bool ShouldAutoAddToGlobalList() const",
        "summary": "Returns whether this processor automatically registers itself with the global Mass simulation pipeline.",
        "params": [],
        "blueprint": "C++ Mass API",
        "gotcha": "Set bAutoRegisterWithProcessingPhases = false for signal-only or manually triggered processors so they do not tick every frame.",
        "snippetTitle": "Keep a signal-triggered Mass processor out of the every-frame tick loop",
        "snippet": "bAutoRegisterWithProcessingPhases = false;"
      }
    ]
  },
  {
    "name": "UMassEntityConfigAsset",
    "category": "Mass Entity & Large-Scale Systems",
    "categoryId": "mass-ecs",
    "accent": "indigo",
    "module": "MassSpawner",
    "buildCs": "MassSpawner",
    "include": "MassEntityConfigAsset.h",
    "kind": "UDataAsset class",
    "inherits": [
      "UDataAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The \"prefab\" Data Asset for a Mass Entity — composes Traits (Movement, Avoidance, Visualization, StateTree, Agent Sync) into a reusable spawnable archetype.",
    "overview": "UMassEntityConfigAsset is how designers define Mass crowd members, zombies, or vehicles without writing C++ boilerplate. You stack UMassEntityTraitBase entries (like Assorted Fragments, Movement, Steering, Visualization, StateTree) and optionally inherit from a Parent config asset. Add \"MassSpawner\" to Build.cs.",
    "whenToUse": "Create a UMassEntityConfigAsset for every distinct Mass entity type (Civilian, PoliceCar, DroneSwarm, SkeletonArcher) and feed it to AMassSpawner or UMassSpawnerSubsystem.",
    "properties": [
      {
        "name": "Config",
        "type": "FMassEntityConfig",
        "desc": "Holds the Parent config reference and the array of UMassEntityTraitBase entries."
      }
    ],
    "lifecycle": [
      {
        "name": "GetOrCreateEntityTemplate(const UWorld& World)",
        "desc": "Compiles all Traits into a cached FMassEntityTemplate ready for high-speed batch spawning."
      }
    ],
    "functions": [
      {
        "name": "GetOrCreateEntityTemplate",
        "signature": "const FMassEntityTemplate& GetOrCreateEntityTemplate(const UWorld& World) const",
        "summary": "Builds (or retrieves the cached) FMassEntityTemplate describing the archetype, initial fragment values, and shared fragments for this config.",
        "params": [
          [
            "World",
            "The UWorld in which entities will be spawned."
          ]
        ],
        "blueprint": "C++ Mass Spawning",
        "gotcha": "Pass this template directly to UMassSpawnerSubsystem::SpawnEntities() to spawn hundreds of entities in a single batch call.",
        "snippetTitle": "Batch-spawn 250 Mass swarm agents from a UMassEntityConfigAsset",
        "snippet": "if (UMassSpawnerSubsystem* SpawnerSub = GetWorld()->GetSubsystem<UMassSpawnerSubsystem>())\n{\n    const FMassEntityTemplate& Template = SwarmConfigAsset->GetOrCreateEntityTemplate(*GetWorld());\n    TArray<FMassEntityHandle> Spawned;\n    SpawnerSub->SpawnEntities(Template, 250, Spawned);\n}"
      },
      {
        "name": "GetConfig",
        "signature": "const FMassEntityConfig& GetConfig() const",
        "summary": "Returns the underlying FMassEntityConfig struct containing Parent config and Trait list.",
        "params": [],
        "blueprint": "C++ Mass Config",
        "gotcha": "Use Parent inheritance on FMassEntityConfig to share base movement/LOD traits across dozens of crowd variants.",
        "snippetTitle": "Inspect the config traits of a Mass Entity Config Asset",
        "snippet": "const FMassEntityConfig& Cfg = SwarmConfigAsset->GetConfig();"
      },
      {
        "name": "FindTrait",
        "signature": "const UMassEntityTraitBase* FindTrait(TSubclassOf<UMassEntityTraitBase> TraitClass, bool bExactMatch = false) const",
        "summary": "Searches this config asset (and its parent chain) for a specific Trait class such as UMassMovementTrait.",
        "params": [
          [
            "TraitClass",
            "Trait subclass to locate."
          ],
          [
            "bExactMatch",
            "If false, matches subclasses of TraitClass too."
          ]
        ],
        "blueprint": "C++ Mass Config",
        "gotcha": "Helpful in editor validators to verify every crowd asset has a Visualization or LOD trait configured.",
        "snippetTitle": "Verify a Mass config asset includes a specific Trait",
        "snippet": "const bool bHasTrait = SwarmConfigAsset->FindTrait(UMassEntityTraitBase::StaticClass()) != nullptr;"
      },
      {
        "name": "ValidateEntityConfig",
        "signature": "void ValidateEntityConfig()",
        "summary": "Checks for duplicate or conflicting Traits inside the config asset and logs warnings if misconfigured.",
        "params": [],
        "blueprint": "Editor Validation",
        "gotcha": "Call during automated content validation passes so broken Mass configs never slip into a build.",
        "snippetTitle": "Validate a Mass Entity Config Asset in an editor check",
        "snippet": "SwarmConfigAsset->ValidateEntityConfig();"
      }
    ]
  },
  {
    "name": "UMassAgentComponent",
    "category": "Mass Entity & Large-Scale Systems",
    "categoryId": "mass-ecs",
    "accent": "indigo",
    "module": "MassActors",
    "buildCs": "MassActors",
    "include": "MassAgentComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Bridges a regular Unreal Actor (like the Player Character or a hero NPC) into the Mass Entity simulation so crowds can see, avoid, and react to it.",
    "overview": "UMassAgentComponent registers an existing AActor as a \"puppet\" entity inside Mass Entity, syncing its world transform, velocity, and capsule radius into Mass Fragments via Translators. Add it to your Player Character so thousands of Mass pedestrians automatically steer around the player without needing full actor collisions. Add \"MassActors\" to Build.cs.",
    "whenToUse": "Add UMassAgentComponent to Player Characters, vehicles, or high-detail hero NPCs that need to interact with (or be avoided by) Mass Entity crowds.",
    "properties": [
      {
        "name": "EntityConfig",
        "type": "FMassEntityConfig",
        "desc": "Defines the Mass Traits (e.g., Agent Movement Sync, Avoidance Collider) attached to this actor."
      },
      {
        "name": "bAutoRegisterInEditorMode",
        "type": "bool",
        "desc": "Controls whether the agent registers with Mass outside Play-in-Editor."
      }
    ],
    "lifecycle": [
      {
        "name": "Enable() / Disable()",
        "desc": "Registers or unregisters the owning actor with the Mass Entity simulation at runtime."
      }
    ],
    "functions": [
      {
        "name": "Enable",
        "signature": "void Enable()",
        "summary": "Activates this component and registers its owning Actor with the Mass Entity simulation.",
        "params": [],
        "blueprint": "Enable",
        "gotcha": "Ensure the component has a valid EntityConfig (or Parent Asset) with an Agent Sync trait so Mass knows what fragments to create.",
        "snippetTitle": "Register a spawned vehicle with Mass crowds so pedestrians avoid it",
        "snippet": "MassAgentComp->Enable();"
      },
      {
        "name": "Disable",
        "signature": "void Disable()",
        "summary": "Unregisters the Actor from Mass Entity (useful when pooling or hiding actors).",
        "params": [],
        "blueprint": "Disable",
        "gotcha": "Disabling removes the backing Mass entity handle until Enable() is called again.",
        "snippetTitle": "Unregister a hidden or pooled actor from Mass avoidance",
        "snippet": "MassAgentComp->Disable();"
      },
      {
        "name": "GetEntityHandle",
        "signature": "FMassEntityHandle GetEntityHandle() const",
        "summary": "Returns the FMassEntityHandle representing this Actor inside the Mass Entity Manager.",
        "params": [],
        "blueprint": "C++ Mass Bridge",
        "gotcha": "Always verify Handle.IsSet() — the entity handle is created asynchronously once the Mass Agent Subsystem registers the component.",
        "snippetTitle": "Inspect the player's Mass Entity handle to send a Mass signal",
        "snippet": "const FMassEntityHandle PlayerMassHandle = MassAgentComp->GetEntityHandle();\nif (PlayerMassHandle.IsSet())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Player registered in Mass: %s\"), *PlayerMassHandle.DebugGetDescription());\n}"
      },
      {
        "name": "KillEntity",
        "signature": "void KillEntity(const bool bDestroyActor)",
        "summary": "Destroys the backing Mass entity and optionally destroys the owning Actor as well.",
        "params": [
          [
            "bDestroyActor",
            "If true, also calls Destroy() on the owning AActor."
          ]
        ],
        "blueprint": "Kill Entity",
        "gotcha": "Use KillEntity() when an actor spawned by Mass Representation dies so Mass does not try to respawn or recycle it.",
        "snippetTitle": "Cleanly remove a defeated Mass-backed NPC and its Actor",
        "snippet": "MassAgentComp->KillEntity(/*bDestroyActor=*/true);"
      }
    ]
  },
  {
    "name": "AMassSpawner",
    "category": "Mass Entity & Large-Scale Systems",
    "categoryId": "mass-ecs",
    "accent": "indigo",
    "module": "MassSpawner",
    "buildCs": "MassSpawner",
    "include": "MassSpawner.h",
    "kind": "AActor class",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Level-placed spawner actor that populates Mass Entity crowds, swarms, or traffic along ZoneGraph lanes, EQS points, or bounding volumes.",
    "overview": "AMassSpawner pairs one or more UMassEntityConfigAsset entries (with weighted proportions) with Spawn Data Generators (ZoneGraph, EQS, Random Box) to spawn hundreds or thousands of Mass entities cleanly on BeginPlay or on demand. Add \"MassSpawner\" to Build.cs.",
    "whenToUse": "Place AMassSpawner actors in your level for ambient city crowds, highway traffic, wildlife herds, or wave-based enemy swarms driven by Mass Entity.",
    "properties": [
      {
        "name": "Count",
        "type": "int32",
        "desc": "Total number of Mass entities this spawner generates."
      },
      {
        "name": "EntityTypes",
        "type": "TArray<FMassSpawnedEntityType>",
        "desc": "Weighted list of UMassEntityConfigAsset archetypes to spawn."
      },
      {
        "name": "bAutoSpawnOnBeginPlay",
        "type": "bool",
        "desc": "If true, automatically runs DoSpawning() when the level begins."
      }
    ],
    "lifecycle": [
      {
        "name": "OnSpawningFinishedEvent",
        "desc": "Blueprint-assignable delegate fired once all requested Mass entities finish spawning."
      }
    ],
    "functions": [
      {
        "name": "DoSpawning",
        "signature": "void DoSpawning()",
        "summary": "Runs the configured Spawn Data Generators and spawns up to Count Mass entities into the world.",
        "params": [],
        "blueprint": "Do Spawning",
        "gotcha": "Turn off bAutoSpawnOnBeginPlay if you want to trigger DoSpawning() dynamically when a player enters a district or wave.",
        "snippetTitle": "Trigger a zombie horde Mass Spawner when an alarm sounds",
        "snippet": "if (HordeSpawner)\n{\n    HordeSpawner->DoSpawning();\n}"
      },
      {
        "name": "DoDespawning",
        "signature": "void DoDespawning()",
        "summary": "Destroys all Mass entities currently owned by this AMassSpawner.",
        "params": [],
        "blueprint": "Do Despawning",
        "gotcha": "Great for resetting an arena wave or clearing crowds when transitioning to a boss cutscene.",
        "snippetTitle": "Despawn ambient crowd entities before starting a boss fight",
        "snippet": "PlazaCrowdSpawner->DoDespawning();"
      },
      {
        "name": "GetCount",
        "signature": "int32 GetCount() const",
        "summary": "Returns the effective entity spawn count (factoring in platform scalability multipliers).",
        "params": [],
        "blueprint": "Get Count",
        "gotcha": "Mass scalability settings can automatically scale Count down on lower-end hardware — use GetCount() rather than reading raw Count directly.",
        "snippetTitle": "Log the scalability-adjusted crowd size for this spawner",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Spawning %d Mass entities\"), PlazaCrowdSpawner->GetCount());"
      },
      {
        "name": "ScaleSpawningCount",
        "signature": "void ScaleSpawningCount(float Scale)",
        "summary": "Applies a runtime multiplier to the spawner count (for difficulty modes or crowd-density graphics options).",
        "params": [
          [
            "Scale",
            "Multiplier (e.g., 0.5f for Low Crowd Density, 1.5f for Dense Crowds)."
          ]
        ],
        "blueprint": "Scale Spawning Count",
        "gotcha": "Call ScaleSpawningCount() BEFORE calling DoSpawning() for it to affect the spawned batch.",
        "snippetTitle": "Adjust crowd spawner density from a graphics preset",
        "snippet": "PlazaCrowdSpawner->ScaleSpawningCount(CrowdDensityMultiplier);\nPlazaCrowdSpawner->DoSpawning();"
      }
    ]
  },
  {
    "name": "UStateTree",
    "category": "Mass Entity & Large-Scale Systems",
    "categoryId": "mass-ecs",
    "accent": "indigo",
    "module": "StateTreeModule",
    "buildCs": "StateTreeModule",
    "include": "StateTree.h",
    "kind": "UDataAsset class",
    "inherits": [
      "UDataAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "UE 5.9's unified hierarchical state machine + Behavior Tree asset — drives both individual AI/Gameplay actors and massive Mass Entity crowds.",
    "overview": "UStateTree is the compiled asset executed by UStateTreeComponent (for Actors/AI) and Mass StateTree processors (for thousands of Mass entities). It combines hierarchical states, enter conditions, tasks, evaluators, property bindings, and event-driven transitions in one fast, data-driven asset. Add \"StateTreeModule\" to Build.cs.",
    "whenToUse": "Use UStateTree as your primary modern UE 5.9 state-machine/AI asset for NPCs, Smart Objects, Mass crowd behaviors, boss phases, and interactive world puzzles.",
    "properties": [
      {
        "name": "Schema",
        "type": "TObjectPtr<UStateTreeSchema>",
        "desc": "Defines which context data, tasks, and evaluators are valid in this StateTree (e.g., Actor, AI, or Mass)."
      }
    ],
    "lifecycle": [
      {
        "name": "IsReadyToRun()",
        "desc": "Returns true if the StateTree asset compiled cleanly and is valid for runtime execution."
      }
    ],
    "functions": [
      {
        "name": "IsReadyToRun",
        "signature": "bool IsReadyToRun() const",
        "summary": "Verifies that the StateTree asset has valid compiled state data and can be started safely at runtime.",
        "params": [],
        "blueprint": "C++ StateTree Check",
        "gotcha": "Always check IsReadyToRun() before starting a dynamically swapped UStateTree asset — an uncompiled or broken asset will fail silently otherwise.",
        "snippetTitle": "Validate a StateTree asset before assigning it to an AI component",
        "snippet": "if (CombatStateTree && CombatStateTree->IsReadyToRun())\n{\n    StateTreeComp->SetStateTree(CombatStateTree);\n    StateTreeComp->StartLogic();\n}"
      },
      {
        "name": "GetSchema",
        "signature": "const UStateTreeSchema* GetSchema() const",
        "summary": "Returns the UStateTreeSchema asset governing this StateTree (for checking whether it targets AI, Mass, or SmartObjects).",
        "params": [],
        "blueprint": "C++ StateTree Inspection",
        "gotcha": "A StateTree authored with a Mass schema cannot run on a regular Actor UStateTreeComponent, and vice versa.",
        "snippetTitle": "Verify a StateTree uses the expected schema class",
        "snippet": "const UStateTreeSchema* Schema = CombatStateTree->GetSchema();"
      },
      {
        "name": "GetDefaultParameters",
        "signature": "const FInstancedPropertyBag& GetDefaultParameters() const",
        "summary": "Returns the root parameter property bag defining configurable inputs exposed on this StateTree asset.",
        "params": [],
        "blueprint": "StateTree Parameters",
        "gotcha": "Override per-instance parameters via FStateTreeReference on your component rather than mutating the shared UStateTree asset.",
        "snippetTitle": "Reference a UStateTree with per-instance parameter overrides in C++",
        "snippet": "UPROPERTY(EditAnywhere, Category=\"AI\")\nFStateTreeReference BehaviorTreeRef;"
      },
      {
        "name": "GetStates",
        "signature": "TConstArrayView<FCompactStateTreeState> GetStates() const",
        "summary": "Returns a read-only view of all compiled states inside the StateTree for debugging or automated testing.",
        "params": [],
        "blueprint": "C++ Debug Helper",
        "gotcha": "Compiled compact states are read-only at runtime; edit states via UStateTreeEditorData in editor tools.",
        "snippetTitle": "Log the number of compiled states in a StateTree asset",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"StateTree %s has %d compiled states\"), *CombatStateTree->GetName(), CombatStateTree->GetStates().Num());"
      }
    ]
  }
];
