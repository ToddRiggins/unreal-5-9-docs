// Wave 13 — Actor Spawning, Attachment, Timers & Levels (7 classes)
export const WAVE13_SPAWNING_TIMERS_LEVELS = [
  {
    "name": "FActorSpawnParameters",
    "category": "Actor Spawning, Attachment, Timers & Levels",
    "categoryId": "wave13-spawning-timers-levels",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/World.h",
    "kind": "Struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Options passed to UWorld::SpawnActor to control ownership, naming, level placement, and collision handling.",
    "overview": "FActorSpawnParameters describes how a new actor should be created. A turret firing a projectile can set itself as Owner, set the player who controls it as Instigator, and decide what happens if the projectile would appear inside a wall. A default-constructed structure lets the engine choose the name and level and uses the actor class collision settings.",
    "whenToUse": "Fill in this structure when calling UWorld::SpawnActor from C++. Use UWorld::SpawnActorDeferred when you need to set exposed properties before the Blueprint construction script runs.",
    "properties": [
      {
        "name": "Name",
        "type": "FName",
        "desc": "Optional name for the new actor. If unspecified, the engine generates a name from the class and a number."
      },
      {
        "name": "NameMode",
        "type": "FActorSpawnParameters::ESpawnActorNameMode",
        "desc": "Determines what happens when a supplied name is already used: assert, report an error and return null, return null, or generate an unused name with Requested."
      },
      {
        "name": "Template",
        "type": "AActor*",
        "desc": "Optional actor whose property values initialize the new actor. If null, the class default object is used."
      },
      {
        "name": "Owner",
        "type": "AActor*",
        "desc": "The actor that spawned this actor. May be left null."
      },
      {
        "name": "Instigator",
        "type": "APawn*",
        "desc": "The pawn responsible for damage caused by the spawned actor."
      },
      {
        "name": "OverrideLevel",
        "type": "ULevel*",
        "desc": "Level in which to create the actor. If null, the owner level is used, or the persistent level if there is no owner."
      },
      {
        "name": "SpawnCollisionHandlingOverride",
        "type": "ESpawnActorCollisionHandlingMethod",
        "desc": "Overrides collision handling at the spawn point. Undefined uses the actor setting; other values include AlwaysSpawn, AdjustIfPossibleButAlwaysSpawn, AdjustIfPossibleButDontSpawnIfColliding, and DontSpawnIfColliding."
      },
      {
        "name": "TransformScaleMethod",
        "type": "ESpawnActorScaleMethod",
        "desc": "Controls whether the supplied spawn scale multiplies the root component scale or overrides it. Defaults to MultiplyWithRoot."
      },
      {
        "name": "bDeferConstruction",
        "type": "bool",
        "desc": "If true, skips the construction script for a Blueprint actor so the caller can finish spawning later."
      },
      {
        "name": "CustomPreSpawnInitialization",
        "type": "TFunction<void(AActor*)>",
        "desc": "Optional callback that runs after actor construction and before other systems see the spawned actor."
      },
      {
        "name": "ObjectFlags",
        "type": "EObjectFlags",
        "desc": "Flags used to describe the spawned actor instance."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FActorSpawnParameters",
        "signature": "FActorSpawnParameters()",
        "summary": "Creates a parameter structure with default values. Set only the fields your spawn needs, then pass it to UWorld::SpawnActor.",
        "params": [],
        "blueprint": "Spawn Actor from Class",
        "snippetTitle": "Fire a projectile owned by a turret",
        "snippet": "#include \"Engine/World.h\"\n#include \"GameFramework/Actor.h\"\n#include \"GameFramework/Pawn.h\"\n\nAActor* FireTurretProjectile(AActor* Turret, TSubclassOf<AActor> ProjectileClass,\n    APawn* Operator, const FTransform& Muzzle)\n{\n    if (!Turret || !Turret->GetWorld() || !ProjectileClass) return nullptr;\n\n    FActorSpawnParameters Params;\n    Params.Owner = Turret;\n    Params.Instigator = Operator;\n    Params.SpawnCollisionHandlingOverride =\n        ESpawnActorCollisionHandlingMethod::AdjustIfPossibleButAlwaysSpawn;\n\n    return Turret->GetWorld()->SpawnActor<AActor>(ProjectileClass, Muzzle, Params);\n}"
      },
      {
        "name": "IsRemoteOwned",
        "signature": "bool IsRemoteOwned() const",
        "summary": "Returns whether the actor being created is remotely owned. The engine sets this internal flag when creating a replicated actor on a client.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "SpawnActor can return nullptr, for example when collision handling prevents spawning. Check the result before using the new actor.",
        "snippetTitle": "Spawn an enemy only where there is free space",
        "snippet": "#include \"Engine/World.h\"\n#include \"Engine/Level.h\"\n#include \"GameFramework/Actor.h\"\n\nAActor* SpawnEnemyInLevel(UWorld* World, ULevel* Level, TSubclassOf<AActor> EnemyClass,\n    const FVector& Location)\n{\n    if (!World || !EnemyClass) return nullptr;\n    FActorSpawnParameters Params;\n    Params.OverrideLevel = Level;\n    Params.Name = FName(TEXT(\"WaveEnemy\"));\n    Params.NameMode = FActorSpawnParameters::ESpawnActorNameMode::Requested;\n    Params.SpawnCollisionHandlingOverride =\n        ESpawnActorCollisionHandlingMethod::DontSpawnIfColliding;\n\n    // A null result means the engine could not spawn the enemy here.\n    return World->SpawnActor<AActor>(EnemyClass, Location, FRotator::ZeroRotator, Params);\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "UObject, AActor, Components & Lifecycle",
        "slug": "cpp/architecture-and-lifecycle"
      },
      {
        "title": "C++ Cookbook: Recipes for Gameplay",
        "slug": "cpp/cookbook"
      },
      {
        "title": "Using C++ and Blueprints Together (Hybrid Workflow)",
        "slug": "cpp/cpp-and-blueprints-together"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/FActorSpawnParameters?application_version=5.9",
    "related": [
      "UWorld",
      "AActor",
      "APawn",
      "ULevel",
      "FSoftClassPath",
      "FAttachmentTransformRules"
    ]
  },
  {
    "name": "FAttachmentTransformRules",
    "category": "Actor Spawning, Attachment, Timers & Levels",
    "categoryId": "wave13-spawning-timers-levels",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/EngineTypes.h",
    "kind": "Struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Rules that determine the location, rotation, and scale of an actor or component when it is attached to a parent.",
    "overview": "FAttachmentTransformRules tells Unreal what to do with a child transform when you attach it. A sword snapped to a character hand socket usually snaps to the socket, while an item picked up by a magnetic field may need to keep its current world position. Each of location, rotation, and scale can keep the relative value, preserve the world value, or snap to the target. Four ready-made presets cover the common combinations.",
    "whenToUse": "Pass a preset or a custom rule set to AActor::AttachToActor, AActor::AttachToComponent, or USceneComponent::AttachToComponent. Use FDetachmentTransformRules when separating the objects again.",
    "properties": [
      {
        "name": "LocationRule",
        "type": "EAttachmentRule",
        "desc": "How to handle location: KeepRelative, KeepWorld, or SnapToTarget."
      },
      {
        "name": "RotationRule",
        "type": "EAttachmentRule",
        "desc": "How to handle rotation, using the same EAttachmentRule values."
      },
      {
        "name": "ScaleRule",
        "type": "EAttachmentRule",
        "desc": "How to handle scale, using the same EAttachmentRule values."
      },
      {
        "name": "bWeldSimulatedBodies",
        "type": "bool",
        "desc": "Whether to weld simulated physics bodies together during attachment. The default presets do not weld bodies."
      },
      {
        "name": "KeepRelativeTransform",
        "type": "FAttachmentTransformRules",
        "desc": "Static preset that keeps the child current relative transform as its relative transform to the new parent."
      },
      {
        "name": "KeepWorldTransform",
        "type": "FAttachmentTransformRules",
        "desc": "Static preset that calculates a new relative transform so the child stays in the same place in the world."
      },
      {
        "name": "SnapToTargetNotIncludingScale",
        "type": "FAttachmentTransformRules",
        "desc": "Static preset that snaps location and rotation to the attachment point while preserving the child scale."
      },
      {
        "name": "SnapToTargetIncludingScale",
        "type": "FAttachmentTransformRules",
        "desc": "Static preset that snaps location, rotation, and scale to the attachment point."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FAttachmentTransformRules",
        "signature": "FAttachmentTransformRules(EAttachmentRule InRule, bool bInWeldSimulatedBodies)",
        "summary": "Creates rules that apply the same attachment behavior to location, rotation, and scale. For most attachments, use one of the static presets.",
        "params": [
          [
            "InRule",
            "Rule applied to location, rotation, and scale."
          ],
          [
            "bInWeldSimulatedBodies",
            "Whether to weld simulated bodies."
          ]
        ],
        "blueprint": "Attach Actor To Component",
        "gotcha": "Make sure the named socket exists on the parent component, and check the boolean returned by the attachment call.",
        "snippetTitle": "Put a sword in a character hand",
        "snippet": "#include \"GameFramework/Actor.h\"\n#include \"Components/SceneComponent.h\"\n#include \"Engine/EngineTypes.h\"\n\nbool EquipSword(AActor* Sword, USceneComponent* CharacterMesh)\n{\n    if (!Sword || !CharacterMesh) return false;\n    return Sword->AttachToComponent(\n        CharacterMesh,\n        FAttachmentTransformRules::SnapToTargetNotIncludingScale,\n        FName(TEXT(\"Hand_R\")));\n}"
      },
      {
        "name": "FAttachmentTransformRules",
        "signature": "FAttachmentTransformRules(EAttachmentRule InLocationRule, EAttachmentRule InRotationRule, EAttachmentRule InScaleRule, bool bInWeldSimulatedBodies)",
        "summary": "Creates separate rules for location, rotation, and scale.",
        "params": [],
        "blueprint": "Attach Component To Component",
        "snippetTitle": "Mount a turret while preserving its orientation",
        "snippet": "#include \"Components/SceneComponent.h\"\n#include \"Engine/EngineTypes.h\"\n\nbool MountTurret(USceneComponent* Turret, USceneComponent* VehicleSocket)\n{\n    if (!Turret || !VehicleSocket) return false;\n\n    // Snap the position, but preserve the turret's world rotation and relative scale.\n    const FAttachmentTransformRules Rules(\n        EAttachmentRule::SnapToTarget,\n        EAttachmentRule::KeepWorld,\n        EAttachmentRule::KeepRelative,\n        false);\n    return Turret->AttachToComponent(VehicleSocket, Rules, FName(TEXT(\"TurretMount\")));\n}"
      },
      {
        "name": "KeepWorldTransform",
        "signature": "static FAttachmentTransformRules KeepWorldTransform",
        "summary": "Preset for attaching an object while preserving its current world position, rotation, and scale.",
        "params": [],
        "blueprint": "Attach Actor To Actor",
        "snippetTitle": "Have a moving platform carry a nearby crate",
        "snippet": "#include \"GameFramework/Actor.h\"\n#include \"Engine/EngineTypes.h\"\n\nbool PlaceCrateOnPlatform(AActor* Crate, AActor* Platform)\n{\n    if (!Crate || !Platform) return false;\n    return Crate->AttachToActor(Platform, FAttachmentTransformRules::KeepWorldTransform);\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "UObject, AActor, Components & Lifecycle",
        "slug": "cpp/architecture-and-lifecycle"
      },
      {
        "title": "Actors, Levels & the Outliner",
        "slug": "editor/actors-levels-outliner"
      },
      {
        "title": "Physics & Collision",
        "slug": "gameplay/physics-collision"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/FAttachmentTransformRules?application_version=5.9",
    "related": [
      "FDetachmentTransformRules",
      "AActor",
      "USceneComponent",
      "FActorSpawnParameters"
    ]
  },
  {
    "name": "FDetachmentTransformRules",
    "category": "Actor Spawning, Attachment, Timers & Levels",
    "categoryId": "wave13-spawning-timers-levels",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/EngineTypes.h",
    "kind": "Struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Rules that determine the transform of an actor or component when it separates from its parent.",
    "overview": "FDetachmentTransformRules controls what happens when a child is detached. A dropped sword should normally remain where the character released it, which means keeping its world transform. The structure also controls whether Unreal calls Modify on the affected components, which records changes for editor transactions.",
    "whenToUse": "Use FDetachmentTransformRules with AActor::DetachFromActor or USceneComponent::DetachFromComponent.",
    "properties": [
      {
        "name": "LocationRule",
        "type": "EDetachmentRule",
        "desc": "How to handle location: KeepRelative or KeepWorld."
      },
      {
        "name": "RotationRule",
        "type": "EDetachmentRule",
        "desc": "How to handle rotation: KeepRelative or KeepWorld."
      },
      {
        "name": "ScaleRule",
        "type": "EDetachmentRule",
        "desc": "How to handle scale: KeepRelative or KeepWorld."
      },
      {
        "name": "bCallModify",
        "type": "bool",
        "desc": "Whether to call Modify on the components involved in the detachment."
      },
      {
        "name": "KeepWorldTransform",
        "type": "FDetachmentTransformRules",
        "desc": "Static preset that preserves the world transform when detaching."
      },
      {
        "name": "KeepRelativeTransform",
        "type": "FDetachmentTransformRules",
        "desc": "Static preset that retains the current relative transform when detaching."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FDetachmentTransformRules",
        "signature": "FDetachmentTransformRules(EDetachmentRule InRule, bool bInCallModify)",
        "summary": "Creates detachment rules with the same behavior for location, rotation, and scale.",
        "params": [],
        "blueprint": "Detach From Actor",
        "gotcha": "KeepRelative can make an object jump when it loses its parent, because the same relative values are then interpreted without that parent. Use KeepWorld to leave a dropped item in place.",
        "snippetTitle": "Drop a held item where the character stands",
        "snippet": "#include \"GameFramework/Actor.h\"\n#include \"Engine/EngineTypes.h\"\n\nvoid DropHeldItem(AActor* Item)\n{\n    if (!Item) return;\n    Item->DetachFromActor(FDetachmentTransformRules::KeepWorldTransform);\n}"
      },
      {
        "name": "FDetachmentTransformRules",
        "signature": "FDetachmentTransformRules(EDetachmentRule InLocationRule, EDetachmentRule InRotationRule, EDetachmentRule InScaleRule, bool bInCallModify)",
        "summary": "Creates separate detachment rules for each part of the transform.",
        "params": [],
        "blueprint": "Detach From Component",
        "snippetTitle": "Release an armor plate from a robot",
        "snippet": "#include \"Components/PrimitiveComponent.h\"\n#include \"Engine/EngineTypes.h\"\n\nvoid ReleaseArmorPlate(UPrimitiveComponent* Plate)\n{\n    if (!Plate) return;\n    const FDetachmentTransformRules Rules(\n        EDetachmentRule::KeepWorld,\n        EDetachmentRule::KeepWorld,\n        EDetachmentRule::KeepWorld,\n        false);\n    Plate->DetachFromComponent(Rules);\n    Plate->SetSimulatePhysics(true);\n}"
      },
      {
        "name": "FDetachmentTransformRules",
        "signature": "FDetachmentTransformRules(const FAttachmentTransformRules& AttachmentRules, bool bInCallModify)",
        "summary": "Converts attachment rules into detachment rules. KeepRelative remains KeepRelative; every other attachment rule becomes KeepWorld.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Undo an attachment with matching rules",
        "snippet": "#include \"Components/SceneComponent.h\"\n#include \"Engine/EngineTypes.h\"\n\nvoid DetachLikeAttachment(USceneComponent* Component, const FAttachmentTransformRules& UsedRules)\n{\n    if (Component)\n    {\n        const FDetachmentTransformRules Rules(UsedRules, true);\n        Component->DetachFromComponent(Rules);\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "UObject, AActor, Components & Lifecycle",
        "slug": "cpp/architecture-and-lifecycle"
      },
      {
        "title": "Actors, Levels & the Outliner",
        "slug": "editor/actors-levels-outliner"
      },
      {
        "title": "Physics & Collision",
        "slug": "gameplay/physics-collision"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/FDetachmentTransformRules?application_version=5.9",
    "related": [
      "FAttachmentTransformRules",
      "AActor",
      "USceneComponent"
    ]
  },
  {
    "name": "FTimerHandle",
    "category": "Actor Spawning, Attachment, Timers & Levels",
    "categoryId": "wave13-spawning-timers-levels",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/TimerHandle.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Identifier for a specific timer, used to pause, resume, inspect, or cancel delayed actions.",
    "overview": "FTimerHandle distinguishes one timer from another, even when several timers call the same function. FTimerManager fills in the handle when you start a timer. Store the handle on the actor, then pass it back to the timer manager to control a respawn countdown, a damage-over-time effect, or a periodic enemy wave.",
    "whenToUse": "Use a persistent FTimerHandle member whenever you need to control the timer after starting it. If you only need a delayed callback that will never be changed or canceled, you may not need to store one.",
    "properties": [
      {
        "name": "Handle",
        "type": "uint64",
        "desc": "Private transient value containing the timer index and a serial number. Only the timer manager assigns it."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "IsValid",
        "signature": "bool IsValid() const",
        "summary": "Returns true if the timer manager has ever initialized this handle and the handle has not since been invalidated. It does not by itself guarantee that the timer is still active.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Pass a persistent handle by reference. Never recreate or manually construct a handle to refer to an existing timer.",
        "snippetTitle": "Start a respawn countdown",
        "snippet": "#include \"Engine/World.h\"\n#include \"TimerManager.h\"\n#include \"GameFramework/Actor.h\"\n\nvoid StartRespawnTimer(AActor* Owner, FTimerHandle& RespawnHandle)\n{\n    if (!Owner || !Owner->GetWorld()) return;\n    TWeakObjectPtr<AActor> WeakOwner(Owner);\n    Owner->GetWorld()->GetTimerManager().SetTimer(\n        RespawnHandle,\n        [WeakOwner]()\n        {\n            if (WeakOwner.IsValid())\n            {\n                UE_LOG(LogTemp, Log, TEXT(\"%s can respawn now\"), *WeakOwner->GetName());\n            }\n        },\n        5.f,\n        false);\n}"
      },
      {
        "name": "Invalidate",
        "signature": "void Invalidate()",
        "summary": "Resets the stored handle to zero. This only forgets the identifier; it does not stop the timer itself.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Call FTimerManager::ClearTimer to cancel a running timer. Calling Invalidate directly loses the reference while leaving the timer able to fire.",
        "snippetTitle": "Cancel a countdown",
        "snippet": "#include \"Engine/World.h\"\n#include \"TimerManager.h\"\n\nvoid CancelRespawn(UWorld* World, FTimerHandle& RespawnHandle)\n{\n    if (World)\n    {\n        // ClearTimer stops the timer and invalidates the handle.\n        World->GetTimerManager().ClearTimer(RespawnHandle);\n    }\n}"
      },
      {
        "name": "ToString",
        "signature": "FString ToString() const",
        "summary": "Returns the internal handle value as a hexadecimal string for logging.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Log the remaining time before respawning",
        "snippet": "#include \"Engine/World.h\"\n#include \"TimerManager.h\"\n\nvoid LogRespawnTime(UWorld* World, const FTimerHandle& RespawnHandle)\n{\n    if (!World || !RespawnHandle.IsValid()) return;\n    FTimerManager& Timers = World->GetTimerManager();\n    if (Timers.TimerExists(RespawnHandle))\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Timer %s: %.1f seconds remaining\"),\n            *RespawnHandle.ToString(), Timers.GetTimerRemaining(RespawnHandle));\n    }\n}"
      },
      {
        "name": "operator==",
        "signature": "bool operator==(const FTimerHandle& Other) const",
        "summary": "Compares two handles to determine whether they identify the same timer.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Pause the selected countdown",
        "snippet": "#include \"Engine/World.h\"\n#include \"TimerManager.h\"\n\nvoid PauseSelectedTimer(UWorld* World, FTimerHandle Timer, FTimerHandle Selected)\n{\n    if (World && Timer == Selected && Timer.IsValid())\n    {\n        World->GetTimerManager().PauseTimer(Timer);\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "C++ Cookbook: Recipes for Gameplay",
        "slug": "cpp/cookbook"
      },
      {
        "title": "C++ Style & Performance",
        "slug": "cpp/performance-style"
      },
      {
        "title": "Side-by-Side Blueprint \u2194 C++ Pattern Cookbook",
        "slug": "gameplay/blueprint-cpp-cookbook"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/FTimerHandle?application_version=5.9",
    "related": [
      "FTimerManager",
      "UWorld",
      "AActor"
    ]
  },
  {
    "name": "FSubsystemCollectionBase",
    "category": "Actor Spawning, Attachment, Timers & Levels",
    "categoryId": "wave13-spawning-timers-levels",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Subsystems/SubsystemCollection.h",
    "kind": "Class",
    "inherits": [],
    "children": [],
    "oneLiner": "Collection that creates and manages a group of subsystems and controls the order in which dependent subsystems initialize.",
    "overview": "FSubsystemCollectionBase owns a set of subsystems, such as all game instance subsystems or all world subsystems. The engine creates the collection and initializes its subsystems. Your subsystem usually encounters the collection in its Initialize override. There, calling InitializeDependency ensures another subsystem in the same collection is ready before your subsystem uses it.",
    "whenToUse": "Use the collection passed to USubsystem::Initialize to declare dependencies. During normal gameplay, retrieve subsystems through UGameInstance, UWorld, or the other owning object instead of creating your own collection.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "InitializeDependency",
        "signature": "template <typename TSubsystemClass> TSubsystemClass* InitializeDependency()",
        "summary": "Ensures another subsystem of the same collection is initialized and returns it. Call this only from a subsystem Initialize function.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Dependencies work only within one collection. A world subsystem cannot use this function to initialize a game instance subsystem. The returned pointer can be null if the dependency was not created.",
        "snippetTitle": "Initialize quest tracking after the inventory system",
        "snippet": "// Fragment inside your UQuestSubsystem::Initialize override.\n// UInventorySubsystem is another UGameInstanceSubsystem.\nSuper::Initialize(Collection);\nUInventorySubsystem* Inventory = Collection.InitializeDependency<UInventorySubsystem>();\nif (Inventory)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Inventory is ready for quest tracking\"));\n}"
      },
      {
        "name": "InitializeDependency",
        "signature": "USubsystem* InitializeDependency(TSubclassOf<USubsystem> SubsystemClass)",
        "summary": "Non-template overload that takes the dependency class as a UClass value.",
        "params": [
          [
            "SubsystemClass",
            "Class of the subsystem that must be initialized first."
          ]
        ],
        "blueprint": "C++ only",
        "snippetTitle": "Initialize a dependency selected by class",
        "snippet": "#include \"Subsystems/Subsystem.h\"\n#include \"Subsystems/SubsystemCollection.h\"\n\n// Call from your subsystem's Initialize(FSubsystemCollectionBase& Collection).\nUSubsystem* PrepareRequiredSystem(FSubsystemCollectionBase& Collection,\n    TSubclassOf<USubsystem> RequiredClass)\n{\n    if (!RequiredClass) return nullptr;\n    return Collection.InitializeDependency(RequiredClass);\n}"
      },
      {
        "name": "IsInitialized",
        "signature": "bool IsInitialized() const",
        "summary": "Returns whether the collection has been initialized. It remains true during Deinitialize until teardown finishes.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Log the state of a subsystem collection",
        "snippet": "#include \"Subsystems/SubsystemCollection.h\"\n\nvoid LogSubsystemCollection(const FSubsystemCollectionBase& Collection)\n{\n    const UClass* Base = Collection.GetBaseType();\n    UE_LOG(LogTemp, Log, TEXT(\"Subsystem collection %s, initialized: %s\"),\n        Base ? *Base->GetName() : TEXT(\"None\"),\n        Collection.IsInitialized() ? TEXT(\"yes\") : TEXT(\"no\"));\n}"
      },
      {
        "name": "GetBaseType",
        "signature": "const UClass* GetBaseType() const",
        "summary": "Returns the base subsystem class managed by this collection, for example the class used for game instance subsystems.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Check which kind of subsystem a collection holds",
        "snippet": "#include \"Subsystems/SubsystemCollection.h\"\n#include \"Subsystems/GameInstanceSubsystem.h\"\n#include \"UObject/Class.h\"\n\nbool HoldsGameInstanceSystems(const FSubsystemCollectionBase& Collection)\n{\n    const UClass* Base = Collection.GetBaseType();\n    return Base && Base->IsChildOf(UGameInstanceSubsystem::StaticClass());\n}"
      },
      {
        "name": "IsPopulating",
        "signature": "bool IsPopulating() const",
        "summary": "Returns true while the collection is creating and initializing subsystems, either during Initialize or when adding individual subsystems.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Report whether subsystems are still starting",
        "snippet": "#include \"Subsystems/SubsystemCollection.h\"\n\nvoid LogSubsystemStartup(const FSubsystemCollectionBase& Collection)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Creating subsystems: %s\"),\n        Collection.IsPopulating() ? TEXT(\"yes\") : TEXT(\"no\"));\n}"
      },
      {
        "name": "ActivateExternalSubsystem",
        "signature": "static void ActivateExternalSubsystem(UClass* SubsystemClass)",
        "summary": "Registers a subsystem class and adds instances to existing collections of the correct type. Plugins use this when they are activated; DeactivateExternalSubsystem reverses the operation.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Do not activate or deactivate subsystems from inside the untyped ForEachSubsystem iteration, which walks the collection map directly.",
        "snippetTitle": "Add and remove a plugin subsystem",
        "snippet": "#include \"Subsystems/Subsystem.h\"\n#include \"Subsystems/SubsystemCollection.h\"\n\nvoid EnablePluginSubsystem(UClass* SubsystemClass, bool bEnable)\n{\n    if (!SubsystemClass || !SubsystemClass->IsChildOf(USubsystem::StaticClass())) return;\n    if (bEnable)\n    {\n        FSubsystemCollectionBase::ActivateExternalSubsystem(SubsystemClass);\n    }\n    else\n    {\n        FSubsystemCollectionBase::DeactivateExternalSubsystem(SubsystemClass);\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Framework",
        "slug": "gameplay/framework"
      },
      {
        "title": "Delegates, Interfaces & Subsystems",
        "slug": "cpp/delegates-interfaces"
      },
      {
        "title": "C++ Cookbook: Recipes for Gameplay",
        "slug": "cpp/cookbook"
      },
      {
        "title": "Plugins, Modules & Modular C++ Architecture in UE 5.9",
        "slug": "cpp/plugins-modules-architecture"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Subsystems/FSubsystemCollectionBase?application_version=5.9",
    "related": [
      "UGameInstanceSubsystem",
      "UWorldSubsystem",
      "UEngineSubsystem",
      "ULocalPlayerSubsystem",
      "UWorld"
    ]
  },
  {
    "name": "ULevel",
    "category": "Actor Spawning, Attachment, Timers & Levels",
    "categoryId": "wave13-spawning-timers-levels",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/Level.h",
    "kind": "UObject subclass",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Container for the actors that belong to one loaded level or sublevel of a world.",
    "overview": "ULevel stores the actors placed in a level. A world has one persistent level and can have additional streaming levels loaded alongside it. Gameplay can read a level to count the enemies it contains or to determine which part of the world an actor belongs to. With World Partition, a level can also represent a runtime cell.",
    "whenToUse": "Use ULevel when working with actors belonging to a particular level. Use UWorld for operations across the whole game world and ULevelStreaming to control loading and unloading of streamed levels.",
    "properties": [
      {
        "name": "Actors",
        "type": "TArray<TObjectPtr<AActor>>",
        "desc": "Actors in this level. Entries can be null or refer to actors that are no longer valid, so check each one."
      },
      {
        "name": "OwningWorld",
        "type": "TObjectPtr<UWorld>",
        "desc": "The world that contains this level in its Levels array. For a streaming level, this differs from the outer world object."
      },
      {
        "name": "bIsVisible",
        "type": "uint8:1",
        "desc": "Whether the level is visible."
      },
      {
        "name": "bUseExternalActors",
        "type": "bool",
        "desc": "Whether new actors spawned in this level are stored as external actors. IsUsingExternalActors reports the current behavior."
      },
      {
        "name": "bIsLightingScenario",
        "type": "uint8:1",
        "desc": "Whether this level is a lighting scenario."
      },
      {
        "name": "LevelScriptActor",
        "type": "TObjectPtr<ALevelScriptActor>",
        "desc": "Actor created from the level Blueprint that handles level scripting. May be null."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetWorld",
        "signature": "virtual UWorld* GetWorld() const override final",
        "summary": "Returns the world associated with this level.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Count the pawns in an actor current level",
        "snippet": "#include \"Engine/Level.h\"\n#include \"GameFramework/Actor.h\"\n#include \"GameFramework/Pawn.h\"\n\nint32 CountPawnsInSameLevel(const AActor* Context)\n{\n    const ULevel* Level = Context ? Context->GetLevel() : nullptr;\n    if (!Level) return 0;\n\n    int32 Count = 0;\n    for (const AActor* Actor : Level->Actors)\n    {\n        if (IsValid(Actor) && Actor->IsA<APawn>())\n        {\n            ++Count;\n        }\n    }\n    return Count;\n}"
      },
      {
        "name": "IsPersistentLevel",
        "signature": "bool IsPersistentLevel() const",
        "summary": "Returns true if this is the persistent level of its world.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Identify actors that belong to streamed levels",
        "snippet": "#include \"Engine/World.h\"\n#include \"Engine/Level.h\"\n#include \"GameFramework/Actor.h\"\n\nvoid LogStreamedLevelActors(const UWorld* World)\n{\n    if (!World) return;\n    for (const ULevel* Level : World->Levels)\n    {\n        if (Level && !Level->IsPersistentLevel())\n        {\n            UE_LOG(LogTemp, Log, TEXT(\"%s contains %d actor entries\"),\n                *Level->GetOuter()->GetName(), Level->Actors.Num());\n        }\n    }\n}"
      },
      {
        "name": "GetLevelScriptActor",
        "signature": "ALevelScriptActor* GetLevelScriptActor() const",
        "summary": "Returns the level scripting actor, or nullptr if the level does not have one.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Find the Blueprint actor that scripts a level",
        "snippet": "#include \"Engine/Level.h\"\n#include \"Engine/LevelScriptActor.h\"\n\nALevelScriptActor* FindLevelScript(const ULevel* Level)\n{\n    return Level ? Level->GetLevelScriptActor() : nullptr;\n}"
      },
      {
        "name": "IsWorldPartitionRuntimeCell",
        "signature": "bool IsWorldPartitionRuntimeCell() const",
        "summary": "Returns true if this level represents a World Partition runtime cell.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Check whether an actor is inside a streamed world cell",
        "snippet": "#include \"Engine/Level.h\"\n#include \"GameFramework/Actor.h\"\n\nbool IsInWorldPartitionCell(const AActor* Actor)\n{\n    const ULevel* Level = Actor ? Actor->GetLevel() : nullptr;\n    return Level && Level->IsWorldPartitionRuntimeCell();\n}"
      },
      {
        "name": "IsUsingExternalActors",
        "signature": "bool IsUsingExternalActors() const",
        "summary": "Returns whether the level stores actors as external objects, which allows individual actors to be saved in separate packages.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Report how a level stores its actors",
        "snippet": "#include \"Engine/Level.h\"\n\nvoid LogLevelActorStorage(const ULevel* Level)\n{\n    if (Level)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"External actors: %s\"),\n            Level->IsUsingExternalActors() ? TEXT(\"yes\") : TEXT(\"no\"));\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Actors, Levels & the Outliner",
        "slug": "editor/actors-levels-outliner"
      },
      {
        "title": "UObject, AActor, Components & Lifecycle",
        "slug": "cpp/architecture-and-lifecycle"
      },
      {
        "title": "World Partition, Streaming & Data Layers",
        "slug": "world/world-partition"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/ULevel?application_version=5.9",
    "related": [
      "UWorld",
      "ULevelStreaming",
      "ULevelStreamingDynamic",
      "FActorSpawnParameters",
      "FWorldContext",
      "UPackage"
    ]
  },
  {
    "name": "FWorldContext",
    "category": "Actor Spawning, Attachment, Timers & Levels",
    "categoryId": "wave13-spawning-timers-levels",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/Engine.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Engine record that tracks one world along with its game instance, viewport, and play-in-editor state.",
    "overview": "FWorldContext is the engine bookkeeping structure for a world. Several worlds can exist at once: the editor world, preview worlds, and one or more Play In Editor sessions. Each context records the world type, the owning game instance, and the viewport. Retrieve the context for a world from GEngine with GetWorldContextFromWorld.",
    "whenToUse": "Use FWorldContext mainly in engine tools, editor utilities, and debugging code that must distinguish between simultaneous worlds. Ordinary gameplay code usually needs only UWorld or UGameInstance.",
    "properties": [
      {
        "name": "WorldType",
        "type": "TEnumAsByte<EWorldType::Type>",
        "desc": "Type of the world, such as a game world, Play In Editor world, or editor world."
      },
      {
        "name": "ContextHandle",
        "type": "FName",
        "desc": "Name identifying this world context."
      },
      {
        "name": "OwningGameInstance",
        "type": "TObjectPtr<UGameInstance>",
        "desc": "Game instance that owns this context."
      },
      {
        "name": "GameViewport",
        "type": "TObjectPtr<UGameViewportClient>",
        "desc": "Viewport client displaying this world."
      },
      {
        "name": "PIEInstance",
        "type": "int32",
        "desc": "Index of the Play In Editor instance; defaults to -1."
      },
      {
        "name": "RunAsDedicated",
        "type": "bool",
        "desc": "Whether this context runs as a dedicated server."
      },
      {
        "name": "bIsPrimaryPIEInstance",
        "type": "bool",
        "desc": "Whether this is the primary Play In Editor instance, preferred for unique hardware such as a VR headset."
      },
      {
        "name": "TravelURL",
        "type": "FString",
        "desc": "URL to travel to for a pending client connection."
      },
      {
        "name": "LastURL",
        "type": "FURL",
        "desc": "URL used the last time this context traveled."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "World",
        "signature": "UWorld* World() const",
        "summary": "Returns the current world associated with this context.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "GetWorldContextFromWorld returns nullptr if no context matches. Use it instead of the checked version when the world may be shutting down or otherwise unregistered.",
        "snippetTitle": "Identify which play session contains the player",
        "snippet": "#include \"Engine/Engine.h\"\n#include \"Engine/World.h\"\n#include \"GameFramework/Actor.h\"\n\nvoid LogPlayerWorld(const AActor* Player)\n{\n    if (!GEngine || !Player || !Player->GetWorld()) return;\n    if (const FWorldContext* Context = GEngine->GetWorldContextFromWorld(Player->GetWorld()))\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"World %s, PIE instance %d, dedicated %s\"),\n            Context->World() ? *Context->World()->GetName() : TEXT(\"None\"),\n            Context->PIEInstance,\n            Context->RunAsDedicated ? TEXT(\"yes\") : TEXT(\"no\"));\n    }\n}"
      },
      {
        "name": "SetCurrentWorld",
        "signature": "void SetCurrentWorld(UWorld* World)",
        "summary": "Changes the current world of this context and updates external pointers registered with the context. The engine uses this during world transitions.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Do not use this to change maps during gameplay. Use the normal level travel functions.",
        "snippetTitle": "Keep a world pointer synchronized with its context",
        "snippet": "#include \"Engine/Engine.h\"\n#include \"Engine/World.h\"\n\n// Engine-level tooling only. Stop tracking before the pointer goes out of scope.\nvoid TrackContextWorld(FWorldContext& Context, UWorld*& TrackedWorld, bool bTrack)\n{\n    if (bTrack)\n    {\n        TrackedWorld = Context.World();\n        Context.AddRef(TrackedWorld);\n    }\n    else\n    {\n        Context.RemoveRef(TrackedWorld);\n    }\n}"
      },
      {
        "name": "AddRef",
        "signature": "void AddRef(UWorld*& WorldPtr)",
        "summary": "Registers an external world pointer so SetCurrentWorld keeps it synchronized with the context. RemoveRef unregisters that pointer.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "List all worlds currently managed by the engine",
        "snippet": "#include \"Engine/Engine.h\"\n#include \"Engine/World.h\"\n\nvoid LogAllWorldContexts()\n{\n    if (!GEngine) return;\n    for (const FWorldContext& Context : GEngine->GetWorldContexts())\n    {\n        const UWorld* World = Context.World();\n        UE_LOG(LogTemp, Log, TEXT(\"Context %s: %s\"),\n            *Context.ContextHandle.ToString(),\n            World ? *World->GetName() : TEXT(\"No world\"));\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Play In Editor, Simulation & Debugging",
        "slug": "editor/play-in-editor"
      },
      {
        "title": "UObject, AActor, Components & Lifecycle",
        "slug": "cpp/architecture-and-lifecycle"
      },
      {
        "title": "World Partition, Streaming & Data Layers",
        "slug": "world/world-partition"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/FWorldContext?application_version=5.9",
    "related": [
      "UWorld",
      "ULevel",
      "UGameInstance",
      "ULevelStreaming"
    ]
  }
];
