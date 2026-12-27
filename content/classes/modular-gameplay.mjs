// Wave 6 — Modular Gameplay & Movement Bases (7 classes)
export const MODULAR_GAMEPLAY = [
  {
    "name": "UGameFrameworkComponentManager",
    "category": "Modular Gameplay & Movement Bases",
    "categoryId": "modular-gameplay",
    "accent": "emerald",
    "module": "ModularGameplay",
    "buildCs": "ModularGameplay",
    "include": "Components/GameFrameworkComponentManager.h",
    "kind": "UGameInstanceSubsystem class",
    "inherits": [
      "UGameInstanceSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Lyra-style GameInstance subsystem that dynamically injects gameplay components onto actors at spawn and broadcasts extension events across decoupled features.",
    "overview": "UGameFrameworkComponentManager lets Game Feature Plugins and modular systems attach components (like inventory, health, or weapon managers) to ACharacter, APlayerController, or AGameState classes without editing those base classes directly. Actors opt in by calling AddReceiver() in PreInitializeComponents(), and feature modules register AddComponentRequest() or SendExtensionEvent() to coordinate initialization cleanly.",
    "whenToUse": "Use UGameFrameworkComponentManager when building modular, Lyra-style architectures or Game Feature Plugins where features inject components onto existing actors without tight coupling.",
    "properties": [],
    "lifecycle": [
      {
        "name": "AddReceiver(AActor* Receiver)",
        "desc": "Registers an actor so any pending or future component requests targeting its class are instantiated automatically."
      },
      {
        "name": "RemoveReceiver(AActor* Receiver)",
        "desc": "Unregisters the actor during EndPlay and cleans up extension handles."
      }
    ],
    "functions": [
      {
        "name": "AddReceiver",
        "signature": "void AddReceiver(AActor* Receiver, bool bAddOnlyInGameWorlds = true)",
        "summary": "Registers an actor as a receiver so modular component requests matching its class (or base class) are automatically spawned on it.",
        "params": [
          [
            "Receiver",
            "Actor opting in to modular component injection (typically called in PreInitializeComponents)."
          ],
          [
            "bAddOnlyInGameWorlds",
            "When true, skips editor preview worlds."
          ]
        ],
        "blueprint": "Add Receiver",
        "gotcha": "Call AddReceiver(this) in PreInitializeComponents() and RemoveReceiver(this) in EndPlay(), or derive from AModularCharacter / AModularPlayerController which do this automatically.",
        "snippetTitle": "Register a custom character as a modular component receiver",
        "snippet": "void AMyModularCharacter::PreInitializeComponents()\n{\n    Super::PreInitializeComponents();\n    UGameFrameworkComponentManager::AddGameFrameworkComponentReceiver(this);\n}"
      },
      {
        "name": "AddComponentRequest",
        "signature": "TSharedPtr<FComponentRequestHandle> AddComponentRequest(const TSoftClassPtr<AActor>& ReceiverClass, TSubclassOf<UActorComponent> ComponentClass, EComponentRequestOptions Options = EComponentRequestOptions::Default)",
        "summary": "Requests that ComponentClass be added to every existing and future actor matching ReceiverClass for as long as the returned handle stays alive.",
        "params": [
          [
            "ReceiverClass",
            "Soft class pointer to the target actor class (e.g. AMyHeroCharacter)."
          ],
          [
            "ComponentClass",
            "UActorComponent subclass to inject."
          ],
          [
            "Options",
            "Optional server-only / client-only creation flags."
          ]
        ],
        "blueprint": "Add Component Request (via GameFeatureAction_AddComponents)",
        "gotcha": "Store the returned TSharedPtr<FComponentRequestHandle>—as soon as the shared pointer goes out of scope, all injected components are automatically removed!",
        "snippetTitle": "Dynamically inject a GrapplingHook component onto all player characters",
        "snippet": "if (auto* GFCM = UGameInstance::GetSubsystem<UGameFrameworkComponentManager>(GetGameInstance()))\n{\n    GrappleRequestHandle = GFCM->AddComponentRequest(AMyHeroCharacter::StaticClass(), UGrapplingHookComponent::StaticClass());\n}"
      },
      {
        "name": "SendExtensionEvent",
        "signature": "static void SendExtensionEvent(AActor* Receiver, FName EventName, bool bOnlyInGameWorlds = true)",
        "summary": "Broadcasts a named lifecycle event (such as GameActorReady) to all extension handlers listening on Receiver.",
        "params": [
          [
            "Receiver",
            "Actor on which the milestone occurred."
          ],
          [
            "EventName",
            "Custom FName event tag (e.g. NAME_GameActorReady)."
          ],
          [
            "bOnlyInGameWorlds",
            "When true, ignores editor preview worlds."
          ]
        ],
        "blueprint": "Send Extension Event",
        "gotcha": "Use SendExtensionEvent() to notify injected components once replicated PlayerState or ASC initialization finishes, avoiding fragile BeginPlay ordering bugs.",
        "snippetTitle": "Notify modular components that the hero's gameplay systems are ready",
        "snippet": "UGameFrameworkComponentManager::SendGameFrameworkComponentExtensionEvent(this, UGameFrameworkComponentManager::NAME_GameActorReady);"
      },
      {
        "name": "AddExtensionHandler",
        "signature": "TSharedPtr<FComponentRequestHandle> AddExtensionHandler(const TSoftClassPtr<AActor>& ReceiverClass, FExtensionHandlerDelegate ExtensionHandler)",
        "summary": "Registers a delegate invoked whenever ReceiverClass spawns or receives an extension event.",
        "params": [
          [
            "ReceiverClass",
            "Target actor class to observe."
          ],
          [
            "ExtensionHandler",
            "Delegate receiving (AActor* Actor, FName EventName)."
          ]
        ],
        "blueprint": "N/A (C++ modular architecture)",
        "gotcha": "Just like AddComponentRequest(), keep the returned FComponentRequestHandle alive for as long as you want the handler active.",
        "snippetTitle": "Listen for actor readiness events across all spawned player pawns",
        "snippet": "ExtensionHandle = GFCM->AddExtensionHandler(\n    APawn::StaticClass(),\n    UGameFrameworkComponentManager::FExtensionHandlerDelegate::CreateUObject(this, &UMyFeatureSubsystem::HandlePawnExtension));"
      }
    ]
  },
  {
    "name": "UPawnComponent",
    "category": "Modular Gameplay & Movement Bases",
    "categoryId": "modular-gameplay",
    "accent": "emerald",
    "module": "ModularGameplay",
    "buildCs": "ModularGameplay",
    "include": "Components/PawnComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UGameFrameworkComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Modular actor component base class built for Pawns—providing typed GetPawn<T>(), GetController<T>(), and GetPlayerState<T>() helpers so combat, inventory, and health stay out of one monolithic Character class.",
    "overview": "UPawnComponent (from the ModularGameplay plugin) replaces ad-hoc UActorComponent subclasses attached to characters. It guarantees its owner is an APawn and gives clean templated accessors to the Pawn, owning Controller, and PlayerState—making it easy to split Health, Stamina, Equipment, Interaction, and Camera logic into clean, reusable components.",
    "whenToUse": "Subclass UPawnComponent for every reusable gameplay feature attached to a Pawn or Character (HealthComponent, CombatComponent, InteractionComponent, InventoryComponent).",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnRegister()",
        "desc": "Validates that the owning actor is an APawn."
      },
      {
        "name": "BeginPlay()",
        "desc": "Bind to Pawn or AbilitySystem delegates once the component initializes."
      }
    ],
    "functions": [
      {
        "name": "GetPawn",
        "signature": "template <class T> T* GetPawn() const",
        "summary": "Returns the owning actor already cast to your Pawn or Character subclass T (or nullptr if it does not match).",
        "params": [],
        "blueprint": "Get Owner -> Cast to Pawn",
        "gotcha": "Use GetPawnChecked<T>() when your component strictly requires a specific character subclass and should assert loudly if misattached.",
        "snippetTitle": "Access the owning character cleanly from a Health component",
        "snippet": "void UMyHealthComponent::HandleOutOfHealth()\n{\n    if (AMyHeroCharacter* Hero = GetPawn<AMyHeroCharacter>())\n    {\n        Hero->TriggerDeathSequence();\n    }\n}"
      },
      {
        "name": "GetController",
        "signature": "template <class T> T* GetController() const",
        "summary": "Returns the owning Pawn's current AController cast to T (such as APlayerController or AAIController).",
        "params": [],
        "blueprint": "Get Controller (via Pawn)",
        "gotcha": "Returns nullptr on simulated network proxies (other players' characters on a client) because only the server and owning client have a PlayerController.",
        "snippetTitle": "Play a camera shake on the local player's controller when damaged",
        "snippet": "if (APlayerController* PC = GetController<APlayerController>())\n{\n    PC->ClientStartCameraShake(DamageShakeClass);\n}"
      },
      {
        "name": "GetPlayerState",
        "signature": "template <class T> T* GetPlayerState() const",
        "summary": "Returns the owning Pawn's replicated APlayerState cast to your game's PlayerState subclass.",
        "params": [],
        "blueprint": "Get Player State (via Pawn)",
        "gotcha": "PlayerState may still be nullptr during early BeginPlay on network clients; wait for OnRep_PlayerState or a GameFrameworkComponentManager extension event.",
        "snippetTitle": "Fetch the AbilitySystemComponent stored on AMyPlayerState",
        "snippet": "if (AMyPlayerState* PS = GetPlayerState<AMyPlayerState>())\n{\n    UAbilitySystemComponent* ASC = PS->GetAbilitySystemComponent();\n}"
      },
      {
        "name": "GetPawnChecked",
        "signature": "template <class T> T* GetPawnChecked() const",
        "summary": "Returns the owning Pawn cast to T with a runtime check assertion, guaranteeing non-null in valid configurations.",
        "params": [],
        "blueprint": "N/A (C++ assertion helper)",
        "gotcha": "Only use GetPawnChecked<T>() when the component is exclusively valid on T; use GetPawn<T>() if it might also be attached to simpler pawns or AI.",
        "snippetTitle": "Read character movement state directly inside a Stamina component",
        "snippet": "AMyCharacter* Char = GetPawnChecked<AMyCharacter>();\nconst bool bSprinting = Char->GetCharacterMovement()->Velocity.Size2D() > 500.0f;"
      }
    ]
  },
  {
    "name": "UControllerComponent",
    "category": "Modular Gameplay & Movement Bases",
    "categoryId": "modular-gameplay",
    "accent": "emerald",
    "module": "ModularGameplay",
    "buildCs": "ModularGameplay",
    "include": "Components/ControllerComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UGameFrameworkComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Modular component base class for AController / APlayerController—ideal for persistent per-player features like quest trackers, quick-bar inventory, HUD managers, and input routers.",
    "overview": "Because APlayerController survives pawn death and respawns, placing persistent player systems (such as a QuestLogComponent, QuickBarComponent, or MatchStatsComponent) in UControllerComponent subclasses keeps your player state intact across respawns without bloating APlayerController itself.",
    "whenToUse": "Subclass UControllerComponent for modular systems that belong to the player's Controller rather than their temporary Pawn (inventory hotbars, quest logs, ping systems, HUD routers).",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnRegister()",
        "desc": "Ensures the owning actor is an AController."
      },
      {
        "name": "ReceivedPlayer()",
        "desc": "PlayerController-owned components can safely query LocalPlayer once the controller is initialized."
      }
    ],
    "functions": [
      {
        "name": "GetController",
        "signature": "template <class T> T* GetController() const",
        "summary": "Returns the owning AController cast to T (e.g. AMyPlayerController or AAIController).",
        "params": [],
        "blueprint": "Get Owner -> Cast to Controller",
        "gotcha": "Check GetController<APlayerController>()->IsLocalController() before creating UMG widgets so a listen server does not create HUD widgets for remote clients.",
        "snippetTitle": "Create a player's HUD widget only on the local controller",
        "snippet": "void UMyHUDControllerComponent::BeginPlay()\n{\n    Super::BeginPlay();\n    if (APlayerController* PC = GetController<APlayerController>())\n    {\n        if (PC->IsLocalController() && HUDClass)\n        {\n            HUDWidget = CreateWidget<UUserWidget>(PC, HUDClass);\n            HUDWidget->AddToViewport();\n        }\n    }\n}"
      },
      {
        "name": "GetPawn",
        "signature": "template <class T> T* GetPawn() const",
        "summary": "Returns the Pawn currently possessed by the owning Controller, cast to T.",
        "params": [],
        "blueprint": "Get Controlled Pawn",
        "gotcha": "The possessed Pawn changes on respawn or entering a vehicle—subscribe to Controller->GetOnNewPawnNotifier() to react whenever it swaps.",
        "snippetTitle": "Equip the active hotbar item on the currently possessed character",
        "snippet": "if (AMyHeroCharacter* Hero = GetPawn<AMyHeroCharacter>())\n{\n    Hero->EquipWeaponSlot(ActiveSlotIndex);\n}"
      },
      {
        "name": "GetPlayerState",
        "signature": "template <class T> T* GetPlayerState() const",
        "summary": "Returns the owning Controller's replicated APlayerState cast to T.",
        "params": [],
        "blueprint": "Get Player State",
        "gotcha": "AI Controllers have no PlayerState by default unless bWantsPlayerState = true is set in their constructor.",
        "snippetTitle": "Award quest XP through the controller's PlayerState",
        "snippet": "if (AMyPlayerState* PS = GetPlayerState<AMyPlayerState>())\n{\n    PS->ServerAddExperience(QuestRewardXP);\n}"
      },
      {
        "name": "HasAuthority",
        "signature": "bool HasAuthority() const",
        "summary": "Returns true if the owning Controller has network authority (running on the server or standalone).",
        "params": [],
        "blueprint": "Switch Has Authority",
        "gotcha": "Perform inventory mutations and quest completions inside HasAuthority() checks so clients cannot spoof rewards.",
        "snippetTitle": "Guard quest completion logic on the server",
        "snippet": "if (HasAuthority())\n{\n    CompleteObjectiveInternal(ObjectiveTag);\n}"
      }
    ]
  },
  {
    "name": "UGameStateComponent",
    "category": "Modular Gameplay & Movement Bases",
    "categoryId": "modular-gameplay",
    "accent": "emerald",
    "module": "ModularGameplay",
    "buildCs": "ModularGameplay",
    "include": "Components/GameStateComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UGameFrameworkComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Modular component base class attached to AGameStateBase for replicated match-wide systems like wave spawners, scoring rules, capture points, and extraction timers.",
    "overview": "Instead of creating dozens of incompatible AGameMode/AGameState inheritance chains for every game mode variant, UGameStateComponent lets you compose match rules—such as a WaveDirectorComponent, TeamScoreComponent, or StormCircleComponent—directly onto AGameState and even inject them per-map via Game Feature Plugins.",
    "whenToUse": "Subclass UGameStateComponent for replicated, match-wide gameplay managers (wave spawners, objective trackers, team scoreboards, countdown timers) that every client needs to observe.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnRegister()",
        "desc": "Validates that the owning actor is an AGameStateBase."
      },
      {
        "name": "GetLifetimeReplicatedProps(...)",
        "desc": "Enable SetIsReplicatedByDefault(true) to replicate match state to all clients."
      }
    ],
    "functions": [
      {
        "name": "GetGameState",
        "signature": "template <class T> T* GetGameState() const",
        "summary": "Returns the owning AGameStateBase cast to your project's GameState class T.",
        "params": [],
        "blueprint": "Get Game State",
        "gotcha": "Call SetIsReplicatedByDefault(true) in your UGameStateComponent constructor if it holds replicated UPROPERTY variables like CurrentWave or RemainingSeconds.",
        "snippetTitle": "Enable replication on a modular WaveManager GameState component",
        "snippet": "UWaveManagerComponent::UWaveManagerComponent(const FObjectInitializer& ObjectInitializer)\n    : Super(ObjectInitializer)\n{\n    SetIsReplicatedByDefault(true);\n}"
      },
      {
        "name": "GetGameMode",
        "signature": "template <class T> T* GetGameMode() const",
        "summary": "Returns the active AGameModeBase cast to T (valid on the server only; returns nullptr on network clients).",
        "params": [],
        "blueprint": "Get Game Mode (Server Only)",
        "gotcha": "Always check GetGameMode<T>() for nullptr because AGameMode does not exist on multiplayer clients.",
        "snippetTitle": "Notify the server's GameMode when the final wave is cleared",
        "snippet": "if (AMyCoopGameMode* GM = GetGameMode<AMyCoopGameMode>())\n{\n    GM->EndMatchWithVictory();\n}"
      },
      {
        "name": "GetServerWorldTimeSeconds",
        "signature": "double GetServerWorldTimeSeconds() const",
        "summary": "Returns the synchronized server world timestamp from AGameStateBase so every client's countdown timers stay aligned.",
        "params": [],
        "blueprint": "Get Server World Time Seconds",
        "gotcha": "Replicate a TargetEndTime timestamp (double) rather than replicating a ticking RemainingSeconds float every frame—each client computes TargetEndTime - GetServerWorldTimeSeconds() locally for zero bandwidth!",
        "snippetTitle": "Compute a smooth, zero-bandwidth match countdown on every client",
        "snippet": "const double Remaining = FMath::Max(0.0, MatchEndServerTime - GetServerWorldTimeSeconds());"
      },
      {
        "name": "HasAuthority",
        "signature": "bool HasAuthority() const",
        "summary": "Returns true when executing on the server or standalone instance.",
        "params": [],
        "blueprint": "Switch Has Authority",
        "gotcha": "Run enemy wave spawning and score increments exclusively inside if (HasAuthority()).",
        "snippetTitle": "Spawn the next enemy wave only on the server",
        "snippet": "if (HasAuthority())\n{\n    CurrentWave++;\n    SpawnEnemiesForWave(CurrentWave);\n}"
      }
    ]
  },
  {
    "name": "UMovementComponent",
    "category": "Modular Gameplay & Movement Bases",
    "categoryId": "modular-gameplay",
    "accent": "emerald",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/MovementComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "UNavMovementComponent",
      "UProjectileMovementComponent",
      "URotatingMovementComponent",
      "UInterpToMovementComponent"
    ],
    "oneLiner": "Foundational actor-movement base class providing swept collision moves, wall sliding, velocity tracking, and planar movement constraints.",
    "overview": "UMovementComponent is the ancestor of CharacterMovement, ProjectileMovement, InterpToMovement, and RotatingMovement. It moves a designated UpdatedComponent (usually the actor's root collider) using SafeMoveUpdatedComponent() and SlideAlongSurface() so custom moving actors—like hoverboards, drones, or sliding boulders—never tunnel through walls.",
    "whenToUse": "Subclass UMovementComponent when building custom non-pawn movers (like homing missiles, magnetic rails, or custom drones) that need swept collision and smooth wall sliding.",
    "properties": [
      {
        "name": "UpdatedComponent",
        "type": "TObjectPtr<USceneComponent>",
        "desc": "The scene/primitive component moved and swept by this movement component."
      },
      {
        "name": "Velocity",
        "type": "FVector",
        "desc": "Current linear velocity in centimeters per second."
      },
      {
        "name": "bConstrainToPlane",
        "type": "uint8",
        "desc": "Locks movement onto a 2D plane (ideal for 2.5D side-scrollers or top-down games)."
      }
    ],
    "lifecycle": [
      {
        "name": "TickComponent(float DeltaTime, ...)",
        "desc": "Computes displacement and calls SafeMoveUpdatedComponent()."
      },
      {
        "name": "SetUpdatedComponent(USceneComponent* NewUpdatedComponent)",
        "desc": "Assigns the component this mover translates and sweeps."
      }
    ],
    "functions": [
      {
        "name": "SafeMoveUpdatedComponent",
        "signature": "bool SafeMoveUpdatedComponent(const FVector& Delta, const FQuat& NewRotation, bool bSweep, FHitResult& OutHit, ETeleportType Teleport = ETeleportType::None)",
        "summary": "Moves UpdatedComponent by Delta with swept collision, automatically resolving initial penetration if the actor starts slightly overlapped.",
        "params": [
          [
            "Delta",
            "World-space translation offset for this frame."
          ],
          [
            "NewRotation",
            "Target world rotation."
          ],
          [
            "bSweep",
            "True to stop on blocking collisions and populate OutHit."
          ],
          [
            "OutHit",
            "Receives blocking hit details if a collision occurred."
          ]
        ],
        "blueprint": "N/A (C++ movement author helper)",
        "gotcha": "If OutHit.IsValidBlockingHit() is true after SafeMoveUpdatedComponent, call SlideAlongSurface() with the remaining delta so the actor glides smoothly along walls instead of sticking.",
        "snippetTitle": "Move a custom hover-drone with swept collision and wall sliding",
        "snippet": "FHitResult Hit;\nconst FVector Delta = Velocity * DeltaTime;\nSafeMoveUpdatedComponent(Delta, UpdatedComponent->GetComponentQuat(), true, Hit);\nif (Hit.IsValidBlockingHit())\n{\n    SlideAlongSurface(Delta, 1.0f - Hit.Time, Hit.Normal, Hit, true);\n}"
      },
      {
        "name": "SlideAlongSurface",
        "signature": "virtual float SlideAlongSurface(const FVector& Delta, float Time, const FVector& Normal, FHitResult& Hit, bool bHandleImpact = false)",
        "summary": "Projects remaining movement onto a blocking hit surface normal and sweeps again so actors glide smoothly along walls and slopes.",
        "params": [
          [
            "Delta",
            "Original attempted move vector."
          ],
          [
            "Time",
            "Fraction of the move remaining (1.0f - Hit.Time)."
          ],
          [
            "Normal",
            "Surface normal of the blocking hit."
          ],
          [
            "Hit",
            "In/out hit result struct."
          ],
          [
            "bHandleImpact",
            "Whether to invoke HandleImpact() on collision."
          ]
        ],
        "blueprint": "N/A (C++ movement helper)",
        "gotcha": "Returns the percentage of the remaining slide distance actually traveled—useful for damping velocity on grazing impacts.",
        "snippetTitle": "Slide smoothly along a wall after a blocking hit",
        "snippet": "if (Hit.IsValidBlockingHit())\n{\n    HandleImpact(Hit, DeltaTime, Delta);\n    SlideAlongSurface(Delta, 1.0f - Hit.Time, Hit.Normal, Hit, true);\n}"
      },
      {
        "name": "StopMovementImmediately",
        "signature": "virtual void StopMovementImmediately()",
        "summary": "Zeroes Velocity immediately and updates component velocity caches.",
        "params": [],
        "blueprint": "Stop Movement Immediately",
        "gotcha": "Call StopMovementImmediately() before teleporting an actor or starting a cutscene so residual momentum does not carry over.",
        "snippetTitle": "Halt a moving actor cleanly before teleporting it",
        "snippet": "MovementComp->StopMovementImmediately();\nSetActorLocation(CheckpointLocation, false, nullptr, ETeleportType::TeleportPhysics);"
      },
      {
        "name": "SetPlaneConstraintNormal",
        "signature": "virtual void SetPlaneConstraintNormal(FVector PlaneNormal)",
        "summary": "Locks movement to a 2D plane perpendicular to PlaneNormal (e.g. FVector(0, 1, 0) for a 2.5D side-scroller).",
        "params": [
          [
            "PlaneNormal",
            "Unit normal of the constraint plane."
          ]
        ],
        "blueprint": "Set Plane Constraint Normal",
        "gotcha": "You must also call SetPlaneConstraintEnabled(true) for the plane constraint to take effect.",
        "snippetTitle": "Lock a 2.5D side-scroller actor to the X-Z plane",
        "snippet": "MovementComp->SetPlaneConstraintEnabled(true);\nMovementComp->SetPlaneConstraintNormal(FVector(0.0f, 1.0f, 0.0f));"
      }
    ]
  },
  {
    "name": "UNavMovementComponent",
    "category": "Modular Gameplay & Movement Bases",
    "categoryId": "modular-gameplay",
    "accent": "emerald",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/NavMovementComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UMovementComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "UPawnMovementComponent",
      "UCharacterMovementComponent",
      "UFloatingPawnMovement"
    ],
    "oneLiner": "Navigation-aware movement base class that connects AI PathFollowingComponent move requests, agent capsule dimensions, and movement capabilities (walk, crouch, swim, fly) to the NavMesh.",
    "overview": "UNavMovementComponent sits between UMovementComponent and UPawnMovementComponent. It implements INavMovementInterface so UPathFollowingComponent can steer any actor—whether a Character, hovering drone, or quadruped pawn—along NavMesh paths via RequestDirectMove() and query whether the agent can crouch, jump, fly, or fall.",
    "whenToUse": "Interact with UNavMovementComponent when configuring AI NavAgentProps (radius/height), checking IsMovingOnGround()/IsFalling() polymorphically, or stopping active AI pathing.",
    "properties": [
      {
        "name": "NavAgentProps",
        "type": "FNavAgentProperties",
        "desc": "Agent radius, height, step height, and capability flags (bCanCrouch, bCanJump, bCanWalk, bCanFly)."
      },
      {
        "name": "bUseAccelerationForPaths",
        "type": "uint8",
        "desc": "When true, AI path following drives input acceleration rather than setting raw velocity directly."
      }
    ],
    "lifecycle": [
      {
        "name": "RequestDirectMove(const FVector& MoveVelocity, bool bForceMaxSpeed)",
        "desc": "Called every tick by UPathFollowingComponent to steer the actor toward the next path waypoint."
      }
    ],
    "functions": [
      {
        "name": "StopActiveMovement",
        "signature": "virtual void StopActiveMovement()",
        "summary": "Immediately halts both velocity and any active AI path-following request.",
        "params": [],
        "blueprint": "Stop Active Movement",
        "gotcha": "Prefer StopActiveMovement() over StopMovementImmediately() on AI-driven pawns so the PathFollowingComponent knows the move was aborted.",
        "snippetTitle": "Halt an AI enemy immediately when stunned",
        "snippet": "if (UNavMovementComponent* NavMove = EnemyPawn->FindComponentByClass<UNavMovementComponent>())\n{\n    NavMove->StopActiveMovement();\n}"
      },
      {
        "name": "IsFalling",
        "signature": "virtual bool IsFalling() const",
        "summary": "Polymorphic query returning true if the moving pawn is currently airborne without ground support.",
        "params": [],
        "blueprint": "Is Falling",
        "gotcha": "Works across any UNavMovementComponent subclass without needing to cast specifically to UCharacterMovementComponent.",
        "snippetTitle": "Check airborne state polymorphically on any pawn",
        "snippet": "const bool bAirborne = Pawn->GetMovementComponent() && Pawn->GetMovementComponent()->IsFalling();"
      },
      {
        "name": "IsMovingOnGround",
        "signature": "virtual bool IsMovingOnGround() const",
        "summary": "Returns true if the agent is currently grounded and walking/running on a walkable surface.",
        "params": [],
        "blueprint": "Is Moving On Ground",
        "gotcha": "Useful inside shared Gameplay Abilities or AI Decorators that work on both Characters and custom quadruped pawns.",
        "snippetTitle": "Allow dodge-roll only when the pawn is grounded",
        "snippet": "if (UNavMovementComponent* NavMove = Cast<UNavMovementComponent>(Pawn->GetMovementComponent()))\n{\n    if (NavMove->IsMovingOnGround()) { TriggerDodgeRoll(); }\n}"
      },
      {
        "name": "GetActorFeetLocation",
        "signature": "virtual FVector GetActorFeetLocation() const",
        "summary": "Returns the world-space position at the bottom center of the agent's collision capsule—the exact reference point used by NavMesh pathing.",
        "params": [],
        "blueprint": "Get Actor Feet Location",
        "gotcha": "Use GetActorFeetLocation() instead of GetActorLocation() when projecting points onto the NavMesh or checking waypoint arrival.",
        "snippetTitle": "Project an agent's exact feet position onto the NavMesh",
        "snippet": "FNavLocation Projected;\nNavSys->ProjectPointToNavigation(NavMove->GetActorFeetLocation(), Projected);"
      }
    ]
  },
  {
    "name": "UPawnMovementComponent",
    "category": "Modular Gameplay & Movement Bases",
    "categoryId": "modular-gameplay",
    "accent": "emerald",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/PawnMovementComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UNavMovementComponent",
      "UMovementComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "UCharacterMovementComponent",
      "UFloatingPawnMovement",
      "USpectatorPawnMovement",
      "UChaosVehicleMovementComponent"
    ],
    "oneLiner": "Base movement component for all APawns that bridges APawn::AddMovementInput() control vectors into frame-by-frame physics or kinematic motion.",
    "overview": "UPawnMovementComponent connects Unreal's input pipeline (APawn::AddMovementInput) to your pawn's movement simulation. Each tick, your movement component calls ConsumeInputVector() to read the accumulated directional input from player controls or AI pathing and converts it into acceleration and swept motion.",
    "whenToUse": "Subclass UPawnMovementComponent when creating a custom Pawn mover (hovercraft, mech, spider, swimming fish) that works with standard APawn::AddMovementInput() and AI MoveTo.",
    "properties": [
      {
        "name": "PawnOwner",
        "type": "TObjectPtr<APawn>",
        "desc": "Cached pointer to the APawn owning this movement component."
      }
    ],
    "lifecycle": [
      {
        "name": "TickComponent(float DeltaTime, ...)",
        "desc": "Calls ConsumeInputVector() and advances the pawn using SafeMoveUpdatedComponent()."
      }
    ],
    "functions": [
      {
        "name": "ConsumeInputVector",
        "signature": "virtual FVector ConsumeInputVector()",
        "summary": "Returns the accumulated movement input vector added this frame via AddMovementInput() and resets the pending vector to zero.",
        "params": [],
        "blueprint": "Consume Movement Input Vector",
        "gotcha": "Call ConsumeInputVector() once per TickComponent—calling it a second time in the same frame returns FVector::ZeroVector.",
        "snippetTitle": "Consume player/AI input inside a custom hover-tank movement component",
        "snippet": "void UHoverTankMovementComponent::TickComponent(float DeltaTime, ELevelTick TickType, FActorComponentTickFunction* ThisTickFunction)\n{\n    Super::TickComponent(DeltaTime, TickType, ThisTickFunction);\n    const FVector Input = ConsumeInputVector().GetClampedToMaxSize(1.0f);\n    Velocity = FMath::VInterpTo(Velocity, Input * MaxHoverSpeed, DeltaTime, 6.0f);\n    FHitResult Hit;\n    SafeMoveUpdatedComponent(Velocity * DeltaTime, UpdatedComponent->GetComponentQuat(), true, Hit);\n}"
      },
      {
        "name": "AddInputVector",
        "signature": "virtual void AddInputVector(FVector WorldVector, bool bForce = false)",
        "summary": "Adds a world-space movement direction to the pending input accumulator (called internally by APawn::AddMovementInput).",
        "params": [
          [
            "WorldVector",
            "World-space direction and scale to add."
          ],
          [
            "bForce",
            "If true, ignores IsMoveInputIgnored()."
          ]
        ],
        "blueprint": "Add Input Vector",
        "gotcha": "Input is automatically discarded when AController::SetIgnoreMoveInput(true) is active unless bForce is true.",
        "snippetTitle": "Push a scripted wind/conveyor impulse through AddInputVector",
        "snippet": "if (UPawnMovementComponent* MoveComp = Pawn->GetMovementComponent())\n{\n    MoveComp->AddInputVector(ConveyorDirection * 0.5f);\n}"
      },
      {
        "name": "GetLastInputVector",
        "signature": "FVector GetLastInputVector() const",
        "summary": "Returns the movement input vector consumed on the previous frame—safe to read multiple times from animation blueprints or gameplay abilities.",
        "params": [],
        "blueprint": "Get Last Movement Input Vector",
        "gotcha": "Use GetLastInputVector() in AnimInstances or dodge-direction logic rather than calling ConsumeInputVector() outside the movement tick!",
        "snippetTitle": "Dodge in the player's current stick direction without consuming input",
        "snippet": "FVector DodgeDir = Pawn->GetMovementComponent()->GetLastInputVector();\nif (DodgeDir.IsNearlyZero()) { DodgeDir = Pawn->GetActorForwardVector(); }\nDodgeDir.Normalize();"
      },
      {
        "name": "GetPawnOwner",
        "signature": "APawn* GetPawnOwner() const",
        "summary": "Returns the APawn that owns this movement component.",
        "params": [],
        "blueprint": "Get Pawn Owner",
        "gotcha": "Always check !PawnOwner || !UpdatedComponent || ShouldSkipUpdate(DeltaTime) at the top of custom TickComponent overrides.",
        "snippetTitle": "Guard custom movement TickComponent safely",
        "snippet": "if (!GetPawnOwner() || !UpdatedComponent || ShouldSkipUpdate(DeltaTime))\n{\n    return;\n}"
      }
    ]
  }
];
