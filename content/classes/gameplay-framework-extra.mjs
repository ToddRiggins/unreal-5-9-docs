// Wave 5 — Gameplay, Movement, Subsystems & World Actors (9 classes)
export const GAMEPLAY_FRAMEWORK_EXTRA = [
  {
    "name": "ULocalPlayerSubsystem",
    "category": "Gameplay, Movement, Subsystems & World Actors",
    "categoryId": "gameplay-framework-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Subsystems/LocalPlayerSubsystem.h",
    "kind": "USubsystem class",
    "inherits": [
      "USubsystem",
      "UObject"
    ],
    "children": [
      "UEnhancedInputLocalPlayerSubsystem",
      "UCommonInputSubsystem"
    ],
    "oneLiner": "Auto-managed singleton subsystem scoped to each local player—ideal for split-screen-safe HUD managers, input profiles, and accessibility preferences.",
    "overview": "ULocalPlayerSubsystem is instantiated automatically by Unreal for every ULocalPlayer (1 in single-player/online, 2–4 in couch split-screen) and persists across level transitions for as long as that player remains signed in. It keeps player-specific client systems cleanly isolated without cluttering APlayerController.",
    "whenToUse": "Subclass ULocalPlayerSubsystem for per-player client features that survive map loads: HUD/UI routers, Enhanced Input helpers, controller vibration settings, or local player profiles.",
    "properties": [],
    "lifecycle": [
      {
        "name": "Initialize()",
        "desc": "Called once when the LocalPlayer is created."
      },
      {
        "name": "Deinitialize()",
        "desc": "Called when the LocalPlayer is removed or the game exits."
      }
    ],
    "functions": [
      {
        "name": "GetLocalPlayer",
        "signature": "template<typename LocalPlayerType = ULocalPlayer> LocalPlayerType* GetLocalPlayer() const",
        "summary": "Returns the owning ULocalPlayer (or your custom ULocalPlayer subclass).",
        "params": [],
        "blueprint": "N/A (C++ subsystem method)",
        "gotcha": "Use GetLocalPlayer()->GetPlayerController(GetWorld()) to reach the player's current APlayerController (which changes across Seamless/Non-Seamless map loads).",
        "snippetTitle": "Retrieve a custom ULocalPlayerSubsystem from any APlayerController",
        "snippet": "if (ULocalPlayer* LP = PlayerController->GetLocalPlayer())\n{\n    if (UPlayerProfileSubsystem* ProfileSub = LP->GetSubsystem<UPlayerProfileSubsystem>())\n    {\n        ProfileSub->ApplyAccessibilitySettings();\n    }\n}"
      },
      {
        "name": "Initialize",
        "signature": "virtual void Initialize(FSubsystemCollectionBase& Collection)",
        "summary": "Lifecycle hook invoked automatically when the subsystem is created for a LocalPlayer.",
        "params": [
          [
            "Collection",
            "Subsystem collection—call Collection.InitializeDependency<UOtherSub>() to guarantee init order."
          ]
        ],
        "blueprint": "N/A (C++ override)",
        "gotcha": "Dedicated servers have NO LocalPlayers, so ULocalPlayerSubsystems never instantiate on dedicated servers—perfect for client-only logic.",
        "snippetTitle": "Initialize a per-player HUD preferences subsystem with a dependency",
        "snippet": "void UMyPlayerSettingsSubsystem::Initialize(FSubsystemCollectionBase& Collection)\n{\n    Super::Initialize(Collection);\n    Collection.InitializeDependency<UEnhancedInputLocalPlayerSubsystem>();\n    LoadSavedPreferences();\n}"
      },
      {
        "name": "Deinitialize",
        "signature": "virtual void Deinitialize()",
        "summary": "Cleanup hook called when the LocalPlayer is destroyed or PIE stops.",
        "params": [],
        "blueprint": "N/A (C++ override)",
        "gotcha": "Always unbind delegates and flush unsaved settings in Deinitialize() to keep PIE restarts clean.",
        "snippetTitle": "Save pending user prefs and clean up on LocalPlayer teardown",
        "snippet": "void UMyPlayerSettingsSubsystem::Deinitialize()\n{\n    SavePreferencesToDisk();\n    Super::Deinitialize();\n}"
      },
      {
        "name": "ShouldCreateSubsystem",
        "signature": "virtual bool ShouldCreateSubsystem(UObject* Outer) const",
        "summary": "Optional filter returning false to skip creating this subsystem (for example, if a Blueprint subclass replaces it).",
        "params": [
          [
            "Outer",
            "The ULocalPlayer requesting subsystem creation."
          ]
        ],
        "blueprint": "N/A (C++ override)",
        "gotcha": "Return Super::ShouldCreateSubsystem(Outer) when overriding so engine rules stay respected.",
        "snippetTitle": "Prevent creating a C++ base subsystem when a derived subclass exists",
        "snippet": "bool UMyBaseLocalSubsystem::ShouldCreateSubsystem(UObject* Outer) const\n{\n    TArray<UClass*> Derived;\n    GetDerivedClasses(GetClass(), Derived, false);\n    return Derived.Num() == 0 && Super::ShouldCreateSubsystem(Outer);\n}"
      }
    ]
  },
  {
    "name": "UEngineSubsystem",
    "category": "Gameplay, Movement, Subsystems & World Actors",
    "categoryId": "gameplay-framework-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Subsystems/EngineSubsystem.h",
    "kind": "USubsystem class",
    "inherits": [
      "UDynamicSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Process-wide singleton subsystem managed by GEngine that lives for the entire lifetime of the engine (both Editor and packaged game).",
    "overview": "UEngineSubsystem is created once when GEngine initializes and persists across every world, PIE session, and map change until process shutdown. It replaces error-prone static C++ singletons with a garbage-collected, Blueprint-accessible service managed cleanly by the engine.",
    "whenToUse": "Subclass UEngineSubsystem for engine-wide services shared across Editor and Runtime (hardware device bridges, telemetry pipelines, custom audio/shader registries); use UGameInstanceSubsystem if it should reset per PIE session.",
    "properties": [],
    "lifecycle": [
      {
        "name": "Initialize()",
        "desc": "Called once during engine startup."
      },
      {
        "name": "Deinitialize()",
        "desc": "Called once during engine shutdown."
      }
    ],
    "functions": [
      {
        "name": "GetEngineSubsystem",
        "signature": "template<typename TSubsystemClass> TSubsystemClass* UEngine::GetEngineSubsystem() const",
        "summary": "Accesses your UEngineSubsystem singleton cleanly through GEngine->GetEngineSubsystem<T>().",
        "params": [],
        "blueprint": "Get Engine Subsystem (auto-generated node)",
        "gotcha": "In the Editor, UEngineSubsystem stays alive between PIE runs! Do NOT store PIE UWorld or AActor pointers inside a UEngineSubsystem without clearing them on world teardown.",
        "snippetTitle": "Fetch a custom telemetry UEngineSubsystem from anywhere in C++",
        "snippet": "if (GEngine)\n{\n    if (UMyTelemetryEngineSubsystem* Telemetry = GEngine->GetEngineSubsystem<UMyTelemetryEngineSubsystem>())\n    {\n        Telemetry->RecordEvent(TEXT(\"LevelLoaded\"));\n    }\n}"
      },
      {
        "name": "Initialize",
        "signature": "virtual void Initialize(FSubsystemCollectionBase& Collection)",
        "summary": "Runs once when GEngine starts up—ideal for initializing SDKs, caches, or global console commands.",
        "params": [
          [
            "Collection",
            "Engine subsystem collection."
          ]
        ],
        "blueprint": "N/A (C++ override)",
        "gotcha": "Remember Initialize() also runs in the Unreal Editor and commandlets—check IsRunningCommandlet() if your service should only run interactively.",
        "snippetTitle": "Skip initializing a hardware SDK during headless cooking commandlets",
        "snippet": "void UMyDeviceEngineSubsystem::Initialize(FSubsystemCollectionBase& Collection)\n{\n    Super::Initialize(Collection);\n    if (!IsRunningCommandlet())\n    {\n        ConnectHardwareBridge();\n    }\n}"
      },
      {
        "name": "Deinitialize",
        "signature": "virtual void Deinitialize()",
        "summary": "Runs once during engine shutdown to cleanly release threads, sockets, or native SDK handles.",
        "params": [],
        "blueprint": "N/A (C++ override)",
        "gotcha": "Always join worker threads or close native handles in Deinitialize() to prevent shutdown hangs.",
        "snippetTitle": "Disconnect external SDK cleanly at engine exit",
        "snippet": "void UMyDeviceEngineSubsystem::Deinitialize()\n{\n    DisconnectHardwareBridge();\n    Super::Deinitialize();\n}"
      },
      {
        "name": "ShouldCreateSubsystem",
        "signature": "virtual bool ShouldCreateSubsystem(UObject* Outer) const",
        "summary": "Controls whether the engine should instantiate this subsystem at startup.",
        "params": [
          [
            "Outer",
            "The UEngine instance."
          ]
        ],
        "blueprint": "N/A (C++ override)",
        "gotcha": "Return false on dedicated servers (IsRunningDedicatedServer()) for client-only hardware/UI engine subsystems.",
        "snippetTitle": "Disable a client-only engine subsystem on dedicated servers",
        "snippet": "bool UMyHapticsEngineSubsystem::ShouldCreateSubsystem(UObject* Outer) const\n{\n    return !IsRunningDedicatedServer() && Super::ShouldCreateSubsystem(Outer);\n}"
      }
    ]
  },
  {
    "name": "UChildActorComponent",
    "category": "Gameplay, Movement, Subsystems & World Actors",
    "categoryId": "gameplay-framework-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/ChildActorComponent.h",
    "kind": "USceneComponent class",
    "inherits": [
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Scene component that automatically spawns, attaches, and manages the lifetime of a nested child AActor (like a mounted turret, lantern, or modular room prop).",
    "overview": "UChildActorComponent lets you compose complex prefabs by embedding one Actor Blueprint inside another Actor's component hierarchy. When the parent actor spawns, moves, or is destroyed, Unreal spawns, transforms, and destroys the child actor automatically—making it handy for vehicle turrets, destructible doors on buildings, or modular ship hardpoints.",
    "whenToUse": "Use UChildActorComponent for simple attached sub-actors in single-player or editor prefabs; for heavily replicated multiplayer attachments (like equipped weapons), spawning and attaching an actor explicitly on the server is usually more predictable.",
    "properties": [
      {
        "name": "ChildActorClass",
        "type": "TSubclassOf<AActor>",
        "desc": "Actor class to spawn and attach automatically."
      },
      {
        "name": "ChildActor",
        "type": "TObjectPtr<AActor>",
        "desc": "Live spawned child actor instance."
      }
    ],
    "lifecycle": [
      {
        "name": "CreateChildActor()",
        "desc": "Spawns and attaches the child actor instance from ChildActorClass."
      },
      {
        "name": "DestroyChildActor()",
        "desc": "Destroys the currently spawned child actor."
      }
    ],
    "functions": [
      {
        "name": "SetChildActorClass",
        "signature": "void SetChildActorClass(TSubclassOf<AActor> InClass, AActor* NewChildActorTemplate = nullptr)",
        "summary": "Changes the child actor class at runtime, destroying any previous child actor and spawning the new one.",
        "params": [
          [
            "InClass",
            "New AActor subclass to spawn (pass nullptr to clear)."
          ],
          [
            "NewChildActorTemplate",
            "Optional template actor to copy property overrides from."
          ]
        ],
        "blueprint": "Set Child Actor Class",
        "gotcha": "Avoid deeply nesting ChildActorComponents inside other ChildActorComponents—especially in multiplayer—as serialization and replication edge cases grow quickly.",
        "snippetTitle": "Swap a spaceship hardpoint's mounted turret actor at runtime",
        "snippet": "HardpointComp->SetChildActorClass(SelectedTurretClass);"
      },
      {
        "name": "GetChildActor",
        "signature": "AActor* GetChildActor() const",
        "summary": "Returns the live spawned child actor instance so you can cast and call its gameplay functions.",
        "params": [],
        "blueprint": "Get Child Actor",
        "gotcha": "Always null-check and Cast<T>() the return value, as the child actor may not be spawned yet during early construction.",
        "snippetTitle": "Fire a mounted turret owned by a UChildActorComponent",
        "snippet": "if (ATurretActor* Turret = Cast<ATurretActor>(HardpointComp->GetChildActor()))\n{\n    Turret->FireAtTarget(TargetLocation);\n}"
      },
      {
        "name": "CreateChildActor",
        "signature": "void CreateChildActor(TFunction<void(AActor*)> CustomizerFunc = nullptr)",
        "summary": "Spawns the child actor from ChildActorClass, optionally running a lambda to initialize its properties before BeginPlay.",
        "params": [
          [
            "CustomizerFunc",
            "Optional callback invoked on the newly spawned child actor before FinishSpawning."
          ]
        ],
        "blueprint": "N/A (C++ customization hook)",
        "gotcha": "Using the CustomizerFunc callback lets you inject team IDs or owner data BEFORE the child actor's BeginPlay() runs!",
        "snippetTitle": "Spawn a child turret and assign its team ID before BeginPlay",
        "snippet": "HardpointComp->CreateChildActor([this](AActor* NewActor)\n{\n    if (ATurretActor* Turret = Cast<ATurretActor>(NewActor))\n    {\n        Turret->TeamId = this->TeamId;\n    }\n});"
      },
      {
        "name": "DestroyChildActor",
        "signature": "void DestroyChildActor()",
        "summary": "Destroys the currently attached child actor cleanly without removing the component itself.",
        "params": [],
        "blueprint": "N/A (C++ cleanup)",
        "gotcha": "Useful when unequipping a modular vehicle attachment while keeping the hardpoint socket ready.",
        "snippetTitle": "Unmount and destroy a vehicle roof attachment",
        "snippet": "RoofHardpointComp->DestroyChildActor();"
      }
    ]
  },
  {
    "name": "UFloatingPawnMovement",
    "category": "Gameplay, Movement, Subsystems & World Actors",
    "categoryId": "gameplay-framework-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/FloatingPawnMovement.h",
    "kind": "UPawnMovementComponent class",
    "inherits": [
      "UPawnMovementComponent",
      "UNavMovementComponent",
      "UMovementComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "USpectatorPawnMovement"
    ],
    "oneLiner": "Lightweight 3D free-flight movement component for drones, spectator cameras, flying AI, RTS camera pawns, and zero-G spaceships.",
    "overview": "UFloatingPawnMovement consumes standard APawn::AddMovementInput() vectors and applies smooth acceleration, deceleration, turning boost, and swept collision sliding in full 3D space—without the heavy bipedal walking, gravity, or capsule assumptions of UCharacterMovementComponent.",
    "whenToUse": "Use UFloatingPawnMovement for flying drones, RTS/god-game camera pawns, photo-mode cameras, hovering enemies, or arcade spaceships.",
    "properties": [
      {
        "name": "MaxSpeed",
        "type": "float",
        "desc": "Top flight speed in cm/s."
      },
      {
        "name": "Acceleration",
        "type": "float",
        "desc": "Rate of speed buildup in cm/s² when input is applied."
      },
      {
        "name": "Deceleration",
        "type": "float",
        "desc": "Braking rate in cm/s² when input stops."
      },
      {
        "name": "TurningBoost",
        "type": "float",
        "desc": "Multiplier that helps the pawn reverse direction crisply instead of drifting."
      }
    ],
    "lifecycle": [
      {
        "name": "TickComponent()",
        "desc": "Consumes pending Pawn input vector, integrates velocity, and moves UpdatedComponent with collision sweep."
      }
    ],
    "functions": [
      {
        "name": "AddInputVector",
        "signature": "virtual void AddInputVector(FVector WorldVector, bool bForce = false)",
        "summary": "Adds a world-space movement direction for the current frame (also called automatically by APawn::AddMovementInput).",
        "params": [
          [
            "WorldVector",
            "Desired movement direction in world space."
          ],
          [
            "bForce",
            "If true, ignores IsMoveInputIgnored()."
          ]
        ],
        "blueprint": "Add Movement Input (Pawn)",
        "gotcha": "UFloatingPawnMovement does NOT include client-side prediction/rollback for multiplayer—for competitive networked flying pawns, implement server authority or custom prediction.",
        "snippetTitle": "Drive a 3D reconnaissance drone pawn with forward, right, and vertical thrust",
        "snippet": "FloatingMovement->AddInputVector(GetActorForwardVector() * ForwardAxis);\nFloatingMovement->AddInputVector(GetActorRightVector() * RightAxis);\nFloatingMovement->AddInputVector(FVector::UpVector * AscendAxis);"
      },
      {
        "name": "StopMovementImmediately",
        "signature": "virtual void StopMovementImmediately()",
        "summary": "Zeros out velocity and pending input immediately so the pawn halts on a dime.",
        "params": [],
        "blueprint": "Stop Movement Immediately",
        "gotcha": "Great when docking a drone, locking a photo-mode camera, or hitting an EMP stun.",
        "snippetTitle": "Halt a hovering drone instantly when hit by an EMP",
        "snippet": "FloatingMovement->StopMovementImmediately();"
      },
      {
        "name": "GetMaxSpeed",
        "signature": "virtual float GetMaxSpeed() const",
        "summary": "Returns the pawn's current top speed in cm/s.",
        "params": [],
        "blueprint": "Get Max Speed",
        "gotcha": "Modify FloatingMovement->MaxSpeed directly to implement boost/afterburner or slow precision camera modes.",
        "snippetTitle": "Toggle turbo boost speed on a camera drone",
        "snippet": "FloatingMovement->MaxSpeed = bTurboActive ? 2400.f : 900.f;"
      },
      {
        "name": "IsExceedingMaxSpeed",
        "signature": "bool IsExceedingMaxSpeed(float MaxSpeed) const",
        "summary": "Returns true if current velocity magnitude exceeds the provided speed threshold.",
        "params": [
          [
            "MaxSpeed",
            "Threshold speed in cm/s."
          ]
        ],
        "blueprint": "Is Exceeding Max Speed",
        "gotcha": "Useful for triggering wind-rush audio or thruster trail VFX above cruise speed.",
        "snippetTitle": "Activate thruster contrails when the drone exceeds cruise speed",
        "snippet": "ThrusterNiagara->SetActive(FloatingMovement->IsExceedingMaxSpeed(1200.f));"
      }
    ]
  },
  {
    "name": "URotatingMovementComponent",
    "category": "Gameplay, Movement, Subsystems & World Actors",
    "categoryId": "gameplay-framework-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/RotatingMovementComponent.h",
    "kind": "UMovementComponent class",
    "inherits": [
      "UMovementComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Zero-code continuous rotation component for spinning collectibles, radar dishes, ceiling fans, windmills, and orbiting hazards.",
    "overview": "URotatingMovementComponent smoothly rotates an Actor's root (or any assigned UpdatedComponent) at a constant RotationRate every frame, with optional PivotTranslation offset for orbiting motion—saving you from writing boilerplate Tick rotation code on hundreds of props.",
    "whenToUse": "Use URotatingMovementComponent for spinning pickups, coins, radar scanners, turbines, windmills, and rotating laser traps.",
    "properties": [
      {
        "name": "RotationRate",
        "type": "FRotator",
        "desc": "Angular velocity in degrees per second (Pitch, Yaw, Roll)."
      },
      {
        "name": "PivotTranslation",
        "type": "FVector",
        "desc": "Offset from the component origin around which rotation orbits."
      },
      {
        "name": "bRotationInLocalSpace",
        "type": "bool",
        "desc": "True to spin around local axes (e.g., tilted propeller), false for world axes."
      }
    ],
    "lifecycle": [
      {
        "name": "TickComponent()",
        "desc": "Applies RotationRate * DeltaTime to UpdatedComponent."
      }
    ],
    "functions": [
      {
        "name": "SetUpdatedComponent",
        "signature": "virtual void SetUpdatedComponent(USceneComponent* NewUpdatedComponent)",
        "summary": "Assigns which specific SceneComponent to rotate (so you can spin just a radar dish or fan blade instead of the entire actor).",
        "params": [
          [
            "NewUpdatedComponent",
            "Target scene or mesh component to spin."
          ]
        ],
        "blueprint": "Set Updated Component",
        "gotcha": "By default, URotatingMovementComponent rotates the Actor's RootComponent—call SetUpdatedComponent(FanBladesMesh) in the constructor to spin only a sub-mesh!",
        "snippetTitle": "Spin only the helicopter rotor mesh without rotating the fuselage",
        "snippet": "RotorSpinner = CreateDefaultSubobject<URotatingMovementComponent>(TEXT(\"RotorSpinner\"));\nRotorSpinner->SetUpdatedComponent(MainRotorMesh);\nRotorSpinner->RotationRate = FRotator(0.f, 720.f, 0.f);\nRotorSpinner->bRotationInLocalSpace = true;"
      },
      {
        "name": "Activate",
        "signature": "virtual void Activate(bool bReset = false)",
        "summary": "Starts or resumes spinning the target component.",
        "params": [
          [
            "bReset",
            "True to force reactivation even if already active."
          ]
        ],
        "blueprint": "Activate",
        "gotcha": "Set bAutoActivate = false on traps or machinery that should stay still until powered on.",
        "snippetTitle": "Power on a spinning security laser trap",
        "snippet": "LaserSpinner->Activate(true);"
      },
      {
        "name": "Deactivate",
        "signature": "virtual void Deactivate()",
        "summary": "Stops ticking and freezes the component at its current rotation.",
        "params": [],
        "blueprint": "Deactivate",
        "gotcha": "Deactivating stops component Tick entirely, costing zero CPU while idle.",
        "snippetTitle": "Freeze a windmill rotor when its brake lever is pulled",
        "snippet": "WindmillSpinner->Deactivate();"
      },
      {
        "name": "SetComponentTickEnabled",
        "signature": "virtual void SetComponentTickEnabled(bool bEnabled)",
        "summary": "Enables or disables per-frame rotation updates directly.",
        "params": [
          [
            "bEnabled",
            "True to spin, false to pause."
          ]
        ],
        "blueprint": "Set Component Tick Enabled",
        "gotcha": "For distant decorative fans/props, disable tick when out of player range or drive rotation in a vertex shader instead.",
        "snippetTitle": "Pause rotation on an off-screen pickup",
        "snippet": "PickupSpinner->SetComponentTickEnabled(bIsNearby);"
      }
    ]
  },
  {
    "name": "ATriggerBox",
    "category": "Gameplay, Movement, Subsystems & World Actors",
    "categoryId": "gameplay-framework-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/TriggerBox.h",
    "kind": "AActor class",
    "inherits": [
      "ATriggerBase",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Level-placeable box overlap volume that fires events when players, AI, or projectiles enter or exit a region.",
    "overview": "ATriggerBox is an invisible UBoxComponent-backed actor placed directly in levels to detect spatial entry and exit—powering automatic doors, boss arena locks, tutorial prompts, checkpoints, ambush spawns, and cutscene triggers.",
    "whenToUse": "Use ATriggerBox (or subclass it) for rectangular level trigger zones; use ATriggerSphere or ATriggerCapsule for radial/cylindrical areas.",
    "properties": [
      {
        "name": "CollisionComponent",
        "type": "TObjectPtr<UShapeComponent>",
        "desc": "Underlying UBoxComponent that generates overlap events."
      }
    ],
    "lifecycle": [
      {
        "name": "NotifyActorBeginOverlap()",
        "desc": "Fires when another overlapping actor enters the box volume."
      },
      {
        "name": "NotifyActorEndOverlap()",
        "desc": "Fires when an overlapping actor leaves the box volume."
      }
    ],
    "functions": [
      {
        "name": "GetCollisionComponent",
        "signature": "UShapeComponent* GetCollisionComponent() const",
        "summary": "Returns the trigger's underlying UBoxComponent for resizing extents or binding component overlap delegates.",
        "params": [],
        "blueprint": "Get Collision Component",
        "gotcha": "Make sure the entering actor (e.g., player capsule) has bGenerateOverlapEvents = true and a compatible collision response to OverlapAllDynamic.",
        "snippetTitle": "Bind a boss-arena entry event on a placed ATriggerBox",
        "snippet": "void ABossArenaTrigger::BeginPlay()\n{\n    Super::BeginPlay();\n    OnActorBeginOverlap.AddDynamic(this, &ABossArenaTrigger::HandleActorEntered);\n}\n\nvoid ABossArenaTrigger::HandleActorEntered(AActor* OverlappedActor, AActor* OtherActor)\n{\n    if (ACharacter* Player = Cast<ACharacter>(OtherActor); Player && Player->IsPlayerControlled())\n    {\n        StartBossEncounter();\n        SetActorEnableCollision(false); // Fire once\n    }\n}"
      },
      {
        "name": "GetOverlappingActors",
        "signature": "void GetOverlappingActors(TArray<AActor*>& OverlappingActors, TSubclassOf<AActor> ClassFilter = nullptr) const",
        "summary": "Returns all actors currently inside the trigger box, optionally filtered to a specific base class.",
        "params": [
          [
            "OverlappingActors",
            "Output array populated with currently overlapping actors."
          ],
          [
            "ClassFilter",
            "Optional AActor subclass filter (e.g., APawn::StaticClass())."
          ]
        ],
        "blueprint": "Get Overlapping Actors",
        "gotcha": "Essential for multiplayer extraction zones where ALL living players must stand inside the box simultaneously.",
        "snippetTitle": "Check how many players are currently standing inside an extraction zone",
        "snippet": "TArray<AActor*> PlayersInside;\nExtractionBox->GetOverlappingActors(PlayersInside, AMyPlayerCharacter::StaticClass());\nconst bool bAllPlayersReady = (PlayersInside.Num() >= ActivePlayerCount);"
      },
      {
        "name": "SetActorEnableCollision",
        "signature": "void SetActorEnableCollision(bool bNewActorEnableCollision)",
        "summary": "Enables or disables overlap detection on the trigger box (e.g., disarming a one-shot checkpoint).",
        "params": [
          [
            "bNewActorEnableCollision",
            "False to disable future overlap events."
          ]
        ],
        "blueprint": "Set Actor Enable Collision",
        "gotcha": "Disabling collision after a one-shot cutscene trigger is cleaner and safer than destroying the actor if level scripts still reference it.",
        "snippetTitle": "Disarm a one-shot tutorial trigger after firing",
        "snippet": "TutorialTrigger->SetActorEnableCollision(false);"
      },
      {
        "name": "IsOverlappingActor",
        "signature": "bool IsOverlappingActor(const AActor* Other) const",
        "summary": "Fast check returning true if a specific actor is currently inside the trigger box.",
        "params": [
          [
            "Other",
            "Actor to test."
          ]
        ],
        "blueprint": "Is Overlapping Actor",
        "gotcha": "Useful when a lever is pulled and you need to verify whether the player or a crate is currently standing on a pressure plate.",
        "snippetTitle": "Check whether the player is still inside a stealth shadow zone",
        "snippet": "const bool bHidden = ShadowTrigger->IsOverlappingActor(PlayerCharacter);"
      }
    ]
  },
  {
    "name": "APlayerStart",
    "category": "Gameplay, Movement, Subsystems & World Actors",
    "categoryId": "gameplay-framework-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/PlayerStart.h",
    "kind": "ANavigationObjectBase class",
    "inherits": [
      "ANavigationObjectBase",
      "AActor",
      "UObject"
    ],
    "children": [
      "APlayerStartPIE"
    ],
    "oneLiner": "Level spawn marker defining where players appear on match start or respawn, tagged by PlayerStartTag for teams, checkpoints, and transitions.",
    "overview": "APlayerStart marks valid player spawn locations and facing rotations inside a level. AGameModeBase::ChoosePlayerStart() and FindPlayerStart() scan placed APlayerStart actors (matching PlayerStartTag when specified) and check their capsule clearance so players spawn cleanly without clipping into geometry or each other.",
    "whenToUse": "Place APlayerStart actors in every playable map and subclass or tag them with PlayerStartTag for team bases, coop slots, or doorway level transitions.",
    "properties": [
      {
        "name": "PlayerStartTag",
        "type": "FName",
        "desc": "Identifier tag used by GameMode::FindPlayerStart() (e.g., 'TeamRed', 'BossCheckpoint', 'NorthGate')."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FindPlayerStart",
        "signature": "virtual AActor* AGameModeBase::FindPlayerStart_Implementation(AController* Player, const FString& IncomingName = TEXT(\"\"))",
        "summary": "GameMode hook that selects a matching APlayerStart by PlayerStartTag (or falls back to ChoosePlayerStart).",
        "params": [
          [
            "Player",
            "Controller requesting a spawn point."
          ],
          [
            "IncomingName",
            "Optional tag string matching APlayerStart::PlayerStartTag."
          ]
        ],
        "blueprint": "Find Player Start (GameModeBase)",
        "gotcha": "Make sure APlayerStart capsules float slightly above the floor (never intersecting the ground)—if the capsule shows 'BAD SIZE' in the viewport, ChoosePlayerStart will skip it!",
        "snippetTitle": "Pick a team-specific APlayerStart in a custom GameMode",
        "snippet": "AActor* AMyTeamGameMode::ChoosePlayerStart_Implementation(AController* Player)\n{\n    const FName DesiredTag = GetTeamStartTag(Player); // e.g., \"TeamBlue\"\n    for (TActorIterator<APlayerStart> It(GetWorld()); It; ++It)\n    {\n        if (It->PlayerStartTag == DesiredTag)\n        {\n            return *It;\n        }\n    }\n    return Super::ChoosePlayerStart_Implementation(Player);\n}"
      },
      {
        "name": "GetActorTransform",
        "signature": "const FTransform& GetActorTransform() const",
        "summary": "Returns the world location and facing rotation where the player pawn will spawn.",
        "params": [],
        "blueprint": "Get Actor Transform",
        "gotcha": "The blue arrow on APlayerStart indicates the player's initial forward facing direction (+X).",
        "snippetTitle": "Teleport a respawning player cleanly to a checkpoint APlayerStart",
        "snippet": "PlayerPawn->TeleportTo(CheckpointStart->GetActorLocation(), CheckpointStart->GetActorRotation());"
      },
      {
        "name": "GetCapsuleComponent",
        "signature": "UCapsuleComponent* GetCapsuleComponent() const",
        "summary": "Returns the spawn clearance capsule used to verify that no blocking actor occupies the spawn point.",
        "params": [],
        "blueprint": "Get Capsule Component",
        "gotcha": "Check overlaps around GetCapsuleComponent() in multiplayer arenas to avoid spawning two players on top of each other.",
        "snippetTitle": "Check whether a spawn point is currently clear of other pawns",
        "snippet": "const float Radius = StartActor->GetCapsuleComponent()->GetScaledCapsuleRadius();\nconst bool bClear = !GetWorld()->OverlapAnyTestByChannel(\n    StartActor->GetActorLocation(), FQuat::Identity, ECC_Pawn, FCollisionShape::MakeSphere(Radius * 1.5f));"
      },
      {
        "name": "GetArrowComponent",
        "signature": "UArrowComponent* GetArrowComponent() const",
        "summary": "Returns the editor-only directional arrow visualizing spawn facing (compiled out in Shipping builds via WITH_EDITORONLY_DATA).",
        "params": [],
        "blueprint": "N/A (Editor visualization)",
        "gotcha": "Wrap any direct GetArrowComponent() access in #if WITH_EDITORONLY_DATA so packaged Shipping builds compile cleanly!",
        "snippetTitle": "Inspect spawn facing safely in both Editor and Shipping builds",
        "snippet": "const FVector SpawnForward = StartActor->GetActorForwardVector();"
      }
    ]
  },
  {
    "name": "ULevelStreamingDynamic",
    "category": "Gameplay, Movement, Subsystems & World Actors",
    "categoryId": "gameplay-framework-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/LevelStreamingDynamic.h",
    "kind": "ULevelStreaming class",
    "inherits": [
      "ULevelStreaming",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Runtime level-instancing loader that streams multiple copies of any map asset at arbitrary world positions and rotations—ideal for procedural dungeons and instanced rooms.",
    "overview": "ULevelStreamingDynamic lets you load any .umap level asset asynchronously at runtime, place it at a custom world Location and Rotation, and even spawn multiple independent copies of the same room map simultaneously with unique instance names.",
    "whenToUse": "Use ULevelStreamingDynamic for procedural roguelike rooms, dynamic interior streaming, seamless boss arenas, or instanced housing.",
    "properties": [
      {
        "name": "bInitiallyLoaded",
        "type": "uint32",
        "desc": "Whether the streamed level begins loading immediately upon creation."
      },
      {
        "name": "bInitiallyVisible",
        "type": "uint32",
        "desc": "Whether the streamed level becomes visible as soon as loading completes."
      }
    ],
    "lifecycle": [
      {
        "name": "OnLevelLoaded",
        "desc": "Delegate broadcast when the level package finishes async loading."
      },
      {
        "name": "OnLevelShown",
        "desc": "Delegate broadcast once the level's actors are visible and BeginPlay has run."
      }
    ],
    "functions": [
      {
        "name": "LoadLevelInstance",
        "signature": "static ULevelStreamingDynamic* LoadLevelInstance(UObject* WorldContextObject, FString LevelName, FVector Location, FRotator Rotation, bool& bOutSuccess, const FString& OptionalLevelNameOverride = TEXT(\"\"), TSubclassOf<ULevelStreamingDynamic> OptionalLevelStreamingClass = nullptr, bool bLoadAsTempPackage = false)",
        "summary": "Asynchronously loads and places an instance of a level map at the specified world transform.",
        "params": [
          [
            "WorldContextObject",
            "World context (typically this)."
          ],
          [
            "LevelName",
            "Long package path to the map (e.g., /Game/Maps/Rooms/Room_Crypt)."
          ],
          [
            "Location",
            "World-space offset for the room instance."
          ],
          [
            "Rotation",
            "World-space rotation for the room instance."
          ],
          [
            "bOutSuccess",
            "Set to true if the streaming request started validly."
          ]
        ],
        "blueprint": "Load Level Instance (by Name)",
        "gotcha": "Prefer LoadLevelInstanceBySoftObjectPtr(this, TSoftObjectPtr<UWorld>, ...) so Unreal's cooker automatically includes the room map in packaged builds without manual asset-directory rules!",
        "snippetTitle": "Stream a procedural dungeon room at a rotated doorway transform",
        "snippet": "bool bSuccess = false;\nULevelStreamingDynamic* RoomInstance = ULevelStreamingDynamic::LoadLevelInstanceBySoftObjectPtr(\n    this,\n    CryptRoomMap,\n    DoorwayWorldLocation,\n    DoorwayWorldRotation,\n    bSuccess);\nif (bSuccess && RoomInstance)\n{\n    RoomInstance->OnLevelShown.AddDynamic(this, &ADungeonGenerator::OnRoomReady);\n}"
      },
      {
        "name": "SetIsRequestingUnloadAndRemoval",
        "signature": "void SetIsRequestingUnloadAndRemoval(bool bInIsRequestingUnloadAndRemoval)",
        "summary": "Asynchronously hides, unloads, and removes this dynamic level instance from the world.",
        "params": [
          [
            "bInIsRequestingUnloadAndRemoval",
            "Pass true to unload and clean up the instance."
          ]
        ],
        "blueprint": "Set Is Requesting Unload and Removal",
        "gotcha": "Always unload dynamic rooms you've left behind so actor counts and memory stay flat during long procedural runs.",
        "snippetTitle": "Unload a cleared dungeon room behind the player",
        "snippet": "if (PreviousRoomInstance)\n{\n    PreviousRoomInstance->SetIsRequestingUnloadAndRemoval(true);\n    PreviousRoomInstance = nullptr;\n}"
      },
      {
        "name": "SetShouldBeVisible",
        "signature": "void SetShouldBeVisible(bool bInShouldBeVisible)",
        "summary": "Shows or hides an already-loaded level instance without unloading it from memory.",
        "params": [
          [
            "bInShouldBeVisible",
            "True to show actors, false to hide them."
          ]
        ],
        "blueprint": "Set Should Be Visible",
        "gotcha": "Preloading a boss arena with SetShouldBeVisible(false) and flipping it to true when the door opens gives instant zero-hitch transitions.",
        "snippetTitle": "Reveal a preloaded secret room immediately when a switch is pulled",
        "snippet": "SecretRoomInstance->SetShouldBeVisible(true);"
      },
      {
        "name": "IsLevelLoaded",
        "signature": "bool IsLevelLoaded() const",
        "summary": "Returns true once the streamed level package has finished loading into memory.",
        "params": [],
        "blueprint": "Is Level Loaded",
        "gotcha": "Pair with IsLevelVisible() when waiting for all actors in the streamed room to be active before teleporting the player inside.",
        "snippetTitle": "Wait until a streamed room is both loaded and visible before opening its door",
        "snippet": "if (NextRoomInstance && NextRoomInstance->IsLevelLoaded() && NextRoomInstance->IsLevelVisible())\n{\n    UnlockAirlockDoor();\n}"
      }
    ]
  },
  {
    "name": "UInputMappingContext",
    "category": "Gameplay, Movement, Subsystems & World Actors",
    "categoryId": "gameplay-framework-extra",
    "accent": "violet",
    "module": "EnhancedInput",
    "buildCs": "EnhancedInput",
    "include": "InputMappingContext.h",
    "kind": "UDataAsset class",
    "inherits": [
      "UDataAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Enhanced Input keybinding layer that maps physical keys, mouse axes, and gamepad inputs to UInputAction assets with triggers, modifiers, and priority stacking.",
    "overview": "UInputMappingContext (IMC) groups related control bindings into swappable priority layers—such as IMC_OnFoot, IMC_Vehicle, IMC_Swimming, and IMC_UI. You add or remove contexts dynamically on UEnhancedInputLocalPlayerSubsystem so entering a vehicle or opening a radial wheel cleanly overrides conflicting keys without tangled boolean branches.",
    "whenToUse": "Use UInputMappingContext for every control scheme layer in your game, and stack/swap them via UEnhancedInputLocalPlayerSubsystem::AddMappingContext().",
    "properties": [
      {
        "name": "Mappings",
        "type": "TArray<FEnhancedActionKeyMapping>",
        "desc": "List of key-to-UInputAction bindings, complete with per-key Triggers (Hold, Tap) and Modifiers (Swizzle, Negate, DeadZone)."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "MapKey",
        "signature": "FEnhancedActionKeyMapping& MapKey(const UInputAction* Action, FKey ToKey)",
        "summary": "Programmatically binds a physical FKey (keyboard, mouse, or gamepad button) to a UInputAction inside this context.",
        "params": [
          [
            "Action",
            "Target UInputAction asset."
          ],
          [
            "ToKey",
            "Physical key (e.g., EKeys::SpaceBar, EKeys::Gamepad_FaceButton_Bottom)."
          ]
        ],
        "blueprint": "Map Key",
        "gotcha": "For player-customizable key remapping at runtime, use UEnhancedInputUserSettings (UE 5.3+) rather than mutating the shared IMC asset directly.",
        "snippetTitle": "Activate a vehicle Input Mapping Context at higher priority when boarding",
        "snippet": "if (UEnhancedInputLocalPlayerSubsystem* InputSub = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))\n{\n    InputSub->AddMappingContext(VehicleMappingContext, /*Priority=*/ 10);\n}"
      },
      {
        "name": "UnmapKey",
        "signature": "void UnmapKey(const UInputAction* Action, FKey Key)",
        "summary": "Removes a specific key binding for the given UInputAction from this context.",
        "params": [
          [
            "Action",
            "Target UInputAction."
          ],
          [
            "Key",
            "Physical FKey to unbind."
          ]
        ],
        "blueprint": "Unmap Key",
        "gotcha": "After modifying mappings at runtime, call InputSub->RequestRebuildControlMappings() so active input processing reflects the change immediately.",
        "snippetTitle": "Remove a vehicle mapping context when exiting the car",
        "snippet": "if (UEnhancedInputLocalPlayerSubsystem* InputSub = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))\n{\n    InputSub->RemoveMappingContext(VehicleMappingContext);\n}"
      },
      {
        "name": "GetMappings",
        "signature": "const TArray<FEnhancedActionKeyMapping>& GetMappings() const",
        "summary": "Returns all action-to-key mappings configured inside this context—handy for generating dynamic controls-help screens.",
        "params": [],
        "blueprint": "Get Mappings",
        "gotcha": "Use InputSub->QueryKeysMappedToAction(Action) when you want the player's currently active keys across ALL stacked contexts (including user remaps).",
        "snippetTitle": "Find every key mapped to the Jump action in a mapping context",
        "snippet": "for (const FEnhancedActionKeyMapping& Mapping : OnFootContext->GetMappings())\n{\n    if (Mapping.Action == JumpAction)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Jump bound to: %s\"), *Mapping.Key.GetDisplayName().ToString());\n    }\n}"
      },
      {
        "name": "UnmapAllKeysFromAction",
        "signature": "void UnmapAllKeysFromAction(const UInputAction* Action)",
        "summary": "Clears every key binding associated with a specific UInputAction in this context.",
        "params": [
          [
            "Action",
            "UInputAction whose bindings should be cleared."
          ]
        ],
        "blueprint": "Unmap All Keys from Action",
        "gotcha": "Useful before re-populating a runtime-created transient UInputMappingContext.",
        "snippetTitle": "Rebind a runtime transient mapping context cleanly",
        "snippet": "RuntimeContext->UnmapAllKeysFromAction(InteractAction);\nRuntimeContext->MapKey(InteractAction, NewInteractKey);"
      }
    ]
  }
];
