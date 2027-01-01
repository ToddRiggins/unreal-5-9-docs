// Wave 12 — AI Controllers, Perception Setup & Behavior Tree Assets (8 classes)
export const WAVE12_AI_PERCEPTION_BEHAVIOR = [
  {
    "name": "AController",
    "category": "AI Controllers, Perception Setup & Behavior Tree Assets",
    "categoryId": "wave12-ai-perception-behavior",
    "accent": "orange",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/Controller.h",
    "kind": "AActor base class",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [
      "APlayerController",
      "AAIController"
    ],
    "oneLiner": "Base class for the non-physical actors that decide what a Pawn does, shared by human players and AI.",
    "overview": "Every controlled Pawn has a controller behind it. APlayerController represents a human player, and AAIController represents an AI-controlled character. AController stores the controlled Pawn and the control rotation, which describes the direction the controller wants to aim. Code that works for both players and enemies, such as an interactable door or a cutscene that stops movement, can use AController without casting to a specific subclass.",
    "whenToUse": "Use AController for shared logic that applies to players and AI. Use APlayerController for camera, HUD, and player input, or AAIController for path following, perception, and Behavior Trees.",
    "properties": [
      {
        "name": "Pawn",
        "type": "TObjectPtr<APawn>",
        "desc": "Private reference to the Pawn currently controlled. Read it with GetPawn()."
      },
      {
        "name": "Character",
        "type": "TObjectPtr<ACharacter>",
        "desc": "Private reference to the same Pawn when it is an ACharacter; otherwise null. Use GetCharacter() to read it publicly."
      },
      {
        "name": "PlayerState",
        "type": "TObjectPtr<APlayerState>",
        "desc": "Replicated player state associated with this controller. The engine documents it as existing for players, not NPCs."
      },
      {
        "name": "StateName",
        "type": "FName",
        "desc": "Current gameplay state of the controller."
      },
      {
        "name": "OnPossessedPawnChanged",
        "type": "FOnPossessedPawnChanged",
        "desc": "Dynamic delegate broadcast on the server and clients when the possessed Pawn changes. Either the old or the new Pawn can be null."
      },
      {
        "name": "OnInstigatedAnyDamage",
        "type": "FInstigatedAnyDamageSignature",
        "desc": "Dynamic delegate called when this controller instigates damage."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Possess",
        "signature": "virtual void Possess(APawn* InPawn) final",
        "summary": "Takes control of a Pawn. It runs only on the network authority, such as the server in a multiplayer game.",
        "params": [
          [
            "InPawn",
            "Pawn that this controller should take control of."
          ]
        ],
        "blueprint": "Possess",
        "gotcha": "Call Possess to change control. To customize possession in a derived controller, override the protected OnPossess or OnUnPossess functions instead.",
        "snippetTitle": "Put a driver into a vehicle",
        "snippet": "#include \"GameFramework/Controller.h\"\n#include \"GameFramework/Pawn.h\"\n\nvoid EnterVehicle(AController* Driver, APawn* Vehicle)\n{\n    if (Driver && Vehicle && Driver->HasAuthority())\n    {\n        Driver->Possess(Vehicle);\n    }\n}"
      },
      {
        "name": "UnPossess",
        "signature": "virtual void UnPossess() final",
        "summary": "Releases the currently controlled Pawn, for example when a character is knocked out or the player leaves a vehicle.",
        "params": [],
        "blueprint": "UnPossess",
        "snippetTitle": "Release control of a Pawn",
        "snippet": "#include \"GameFramework/Controller.h\"\n\nvoid ReleasePawn(AController* Controller)\n{\n    if (Controller && Controller->HasAuthority() && Controller->GetPawn())\n    {\n        Controller->StopMovement();\n        Controller->UnPossess();\n    }\n}"
      },
      {
        "name": "GetPawn",
        "signature": "inline TObjectPtr<APawn> GetPawn() const",
        "summary": "Returns the Pawn currently controlled, or null if there is none. A templated overload casts the result to a more specific Pawn type.",
        "params": [],
        "blueprint": "Get Controlled Pawn (K2_GetPawn)",
        "gotcha": "Controller use is not the only way a Pawn can lose its controller. Check for null after death, respawning, or switching Pawns.",
        "snippetTitle": "Get the controlled character",
        "snippet": "#include \"GameFramework/Controller.h\"\n#include \"GameFramework/Character.h\"\n\nACharacter* FindControlledCharacter(const AController* Controller)\n{\n    return Controller ? Controller->GetPawn<ACharacter>() : nullptr;\n}"
      },
      {
        "name": "GetControlRotation",
        "signature": "virtual FRotator GetControlRotation() const",
        "summary": "Returns the controller's full aim rotation. This can differ from the Pawn's visual rotation because a character may not pitch or roll with its aim.",
        "params": [],
        "blueprint": "Get Control Rotation",
        "snippetTitle": "Read the aiming direction",
        "snippet": "#include \"GameFramework/Controller.h\"\n#include \"GameFramework/Pawn.h\"\n\nFVector GetAimDirection(const AController* Controller)\n{\n    return Controller ? Controller->GetControlRotation().Vector() : FVector::ForwardVector;\n}"
      },
      {
        "name": "LineOfSightTo",
        "signature": "virtual bool LineOfSightTo(const class AActor* Other, FVector ViewPoint = FVector(ForceInit), bool bAlternateChecks = false) const",
        "summary": "Checks visibility toward the center and top of another actor. A zero ViewPoint uses the eye position of the current view target.",
        "params": [
          [
            "Other",
            "Actor to test for visibility."
          ],
          [
            "ViewPoint",
            "Eye position from which to check, or zero to use the current view target."
          ],
          [
            "bAlternateChecks",
            "Switches to the alternate visibility checks."
          ]
        ],
        "blueprint": "Line Of Sight To",
        "gotcha": "This is a direct visibility test. For an enemy that also needs a view cone and awareness over time, use UAIPerceptionComponent with UAISenseConfig_Sight.",
        "snippetTitle": "Check whether a turret can see its target",
        "snippet": "#include \"GameFramework/Controller.h\"\n\nbool CanTurretFire(const AController* Turret, const AActor* Target)\n{\n    return Turret && Target && Turret->LineOfSightTo(Target);\n}"
      },
      {
        "name": "StopMovement",
        "signature": "virtual void StopMovement()",
        "summary": "Aborts the movement the controller is currently performing.",
        "params": [],
        "blueprint": "Stop Movement",
        "gotcha": "Stopping a move does not stop an AI brain. Pause or stop UBrainComponent as well if the AI should not immediately request another move.",
        "snippetTitle": "Stop a character for a conversation",
        "snippet": "#include \"GameFramework/Controller.h\"\n\nvoid FreezeForDialog(AController* Controller)\n{\n    if (Controller)\n    {\n        Controller->StopMovement();\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Gameplay Framework",
        "slug": "gameplay/framework"
      },
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/AController?application_version=5.9",
    "related": [
      "AAIController",
      "APlayerController",
      "APawn",
      "ACharacter",
      "APlayerState",
      "FRotator"
    ]
  },
  {
    "name": "UBrainComponent",
    "category": "AI Controllers, Perception Setup & Behavior Tree Assets",
    "categoryId": "wave12-ai-perception-behavior",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "BrainComponent.h",
    "kind": "UActorComponent base class",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "UBehaviorTreeComponent",
      "UStateTreeComponent"
    ],
    "oneLiner": "Base component for running, pausing, restarting, and stopping an AI character's decision-making logic.",
    "overview": "An AI controller stores its active decision-maker in BrainComponent. UBehaviorTreeComponent and UStateTreeComponent both derive from UBrainComponent, so the same pause and stop calls work whether an enemy uses a Behavior Tree or a StateTree. A dialogue trigger, for example, can pause the enemy's brain while the player talks and resume it afterward.",
    "whenToUse": "Use UBrainComponent to control an AI brain without depending on its type. Use UBehaviorTreeComponent or UStateTreeComponent for features specific to that decision system.",
    "properties": [
      {
        "name": "BlackboardComp",
        "type": "TObjectPtr<UBlackboardComponent>",
        "desc": "Protected reference to the blackboard used by this brain. Read it with GetBlackboardComponent()."
      },
      {
        "name": "AIOwner",
        "type": "TObjectPtr<AAIController>",
        "desc": "Protected reference to the AI controller that owns the brain. Read it with GetAIOwner()."
      },
      {
        "name": "AIMessage_MoveFinished",
        "type": "static const FName",
        "desc": "Name of the AI message sent when a movement request finishes."
      },
      {
        "name": "AIMessage_RepathFailed",
        "type": "static const FName",
        "desc": "Name of the AI message sent when the AI fails to find a new path."
      },
      {
        "name": "AIMessage_QueryFinished",
        "type": "static const FName",
        "desc": "Name of the AI message sent when an AI query finishes."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "StartLogic",
        "signature": "UFUNCTION(BlueprintCallable, Category = \"AI|Logic\") virtual void StartLogic()",
        "summary": "Starts the brain's logic. Does nothing if the brain is already running.",
        "params": [],
        "blueprint": "Start Logic",
        "snippetTitle": "Wake a sleeping guard",
        "snippet": "#include \"AIController.h\"\n#include \"BrainComponent.h\"\n\nvoid StartGuardLogic(AAIController* Guard)\n{\n    if (UBrainComponent* Brain = Guard ? Guard->GetBrainComponent() : nullptr)\n    {\n        Brain->StartLogic();\n    }\n}"
      },
      {
        "name": "PauseLogic",
        "signature": "virtual void PauseLogic(const FString& Reason)",
        "summary": "Pauses the AI logic and blackboard updates. The implementation determines the behavior; the base function itself does nothing.",
        "params": [
          [
            "Reason",
            "Text describing why the logic is paused."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Pausing the brain does not by itself cancel a movement that the character already started. Call StopMovement on the controller if the character should stand still.",
        "snippetTitle": "Pause an NPC during dialogue",
        "snippet": "#include \"AIController.h\"\n#include \"BrainComponent.h\"\n\nvoid BeginDialog(AAIController* NPC)\n{\n    if (UBrainComponent* Brain = NPC ? NPC->GetBrainComponent() : nullptr)\n    {\n        Brain->PauseLogic(TEXT(\"Dialog\"));\n        NPC->StopMovement();\n    }\n}"
      },
      {
        "name": "ResumeLogic",
        "signature": "virtual EAILogicResuming::Type ResumeLogic(const FString& Reason)",
        "summary": "Resumes paused logic. Returns Continue when the child implementation should continue resuming, or RestartedInstead when resuming has already been handled another way.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Resume an NPC after dialogue",
        "snippet": "#include \"AIController.h\"\n#include \"BrainComponent.h\"\n\nvoid EndDialog(AAIController* NPC)\n{\n    UBrainComponent* Brain = NPC ? NPC->GetBrainComponent() : nullptr;\n    if (Brain && Brain->IsPaused())\n    {\n        Brain->ResumeLogic(TEXT(\"Dialog ended\"));\n    }\n}"
      },
      {
        "name": "StopLogic",
        "signature": "UFUNCTION(BlueprintCallable, Category = \"AI|Logic\") virtual void StopLogic(const FString& Reason)",
        "summary": "Stops the brain logic that is currently running, such as when an enemy dies or the match ends.",
        "params": [],
        "blueprint": "Stop Logic",
        "snippetTitle": "Stop a defeated enemy",
        "snippet": "#include \"AIController.h\"\n#include \"BrainComponent.h\"\n\nvoid OnEnemyDefeated(AAIController* Enemy)\n{\n    if (UBrainComponent* Brain = Enemy ? Enemy->GetBrainComponent() : nullptr)\n    {\n        Brain->StopLogic(TEXT(\"Defeated\"));\n        Enemy->StopMovement();\n    }\n}"
      },
      {
        "name": "RestartLogic",
        "signature": "UFUNCTION(BlueprintCallable, Category = \"AI|Logic\") virtual void RestartLogic()",
        "summary": "Restarts the logic that is running now or that ran previously. If the brain is currently locked, RequestLogicRestartOnUnlock schedules a restart for the next ResumeLogic.",
        "params": [],
        "blueprint": "Restart Logic",
        "snippetTitle": "Reset a guard for a new round",
        "snippet": "#include \"AIController.h\"\n#include \"BrainComponent.h\"\n\nvoid ResetGuardAfterResetRound(AAIController* Guard)\n{\n    UBrainComponent* Brain = Guard ? Guard->GetBrainComponent() : nullptr;\n    if (Brain)\n    {\n        if (Brain->IsResourceLocked())\n        {\n            Brain->RequestLogicRestartOnUnlock();\n        }\n        else\n        {\n            Brain->RestartLogic();\n        }\n    }\n}"
      },
      {
        "name": "IsRunning",
        "signature": "UFUNCTION(BlueprintPure, Category = \"AI|Logic\") virtual bool IsRunning() const",
        "summary": "Returns whether the brain logic is running. IsPaused separately reports whether it is paused.",
        "params": [],
        "blueprint": "Is Running",
        "snippetTitle": "Inspect the state of an AI brain",
        "snippet": "#include \"BrainComponent.h\"\n\nvoid LogBrainState(UBrainComponent* Brain)\n{\n    if (Brain)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Brain running: %d, paused: %d\"), Brain->IsRunning(), Brain->IsPaused());\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      },
      {
        "title": "StateTree, Mass & Mass Characters",
        "slug": "gameplay/state-tree-mass"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/UBrainComponent?application_version=5.9",
    "related": [
      "AAIController",
      "UBehaviorTreeComponent",
      "UStateTreeComponent",
      "UStateTreeAIComponent",
      "UBlackboardComponent",
      "UBlackboardData"
    ]
  },
  {
    "name": "UAISenseConfig",
    "category": "AI Controllers, Perception Setup & Behavior Tree Assets",
    "categoryId": "wave12-ai-perception-behavior",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Perception/AISenseConfig.h",
    "kind": "Abstract UObject configuration",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UAISenseConfig_Sight",
      "UAISenseConfig_Hearing",
      "UAISenseConfig_Damage"
    ],
    "oneLiner": "Shared configuration base for one AI sense, controlling its memory duration, initial enabled state, and debug color.",
    "overview": "An AI perception component holds a collection of sense configurations, one per sense. UAISenseConfig defines the settings common to all of them. Sight and hearing add their own settings in UAISenseConfig_Sight and UAISenseConfig_Hearing. MaxAge is useful when a guard should stop considering an old sound after a few seconds.",
    "whenToUse": "Use UAISenseConfig to work with any sense configuration. Use a concrete subclass to set up a particular sense such as sight, hearing, or damage.",
    "properties": [
      {
        "name": "MaxAge",
        "type": "float",
        "desc": "Protected age limit after which stimuli from this sense expire. A value of 0 means they never expire. Use SetMaxAge and GetMaxAge."
      },
      {
        "name": "bStartsEnabled",
        "type": "uint32",
        "desc": "Protected flag that determines whether the sense starts enabled. Use SetStartsEnabled before registering the configuration."
      },
      {
        "name": "DebugColor",
        "type": "FColor",
        "desc": "Protected color used to display this sense in debugging views. Read it with GetDebugColor()."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetMaxAge",
        "signature": "void SetMaxAge(const float NewMaxAge)",
        "summary": "Sets how long stimuli from this sense remain valid before expiring. Pass 0 for stimuli that never expire.",
        "params": [
          [
            "NewMaxAge",
            "Stimulus lifetime in seconds, or 0 for no expiry."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Whether expiry also removes the perceived actor and triggers the Forget event depends on AIPerceptionSystem.bForgetStaleActors in Project Settings.",
        "snippetTitle": "Let an enemy remember sounds for five seconds",
        "snippet": "#include \"Perception/AISenseConfig.h\"\n\nvoid RememberSoundsBriefly(UAISenseConfig* HearingConfig)\n{\n    if (HearingConfig)\n    {\n        HearingConfig->SetMaxAge(5.f);\n    }\n}"
      },
      {
        "name": "GetMaxAge",
        "signature": "float GetMaxAge() const",
        "summary": "Returns the configured stimulus lifetime. If MaxAge is 0, returns FAIStimulus::NeverHappenedAge.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Do not expect GetMaxAge() to return 0 for unlimited memory; it converts that setting to the never-happened value.",
        "snippetTitle": "Log a sense memory setting",
        "snippet": "#include \"Perception/AISenseConfig.h\"\n\nvoid LogMemory(const UAISenseConfig* Config)\n{\n    if (Config)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"%s memory: %.1f\"), *Config->GetSenseName(), Config->GetMaxAge());\n    }\n}"
      },
      {
        "name": "SetStartsEnabled",
        "signature": "void SetStartsEnabled(bool bEnabled)",
        "summary": "Chooses whether the sense is enabled when it is registered with a perception component. GetStartsEnabled reads the setting.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Calling this after the sense configuration has been registered has no effect.",
        "snippetTitle": "Prepare a sense that starts disabled",
        "snippet": "#include \"Perception/AIPerceptionComponent.h\"\n#include \"Perception/AISenseConfig_Sight.h\"\n\nvoid AddDisabledNightSight(UAIPerceptionComponent* Perception)\n{\n    if (!Perception) return;\n    UAISenseConfig_Sight* Sight = NewObject<UAISenseConfig_Sight>(Perception);\n    Sight->SetStartsEnabled(false);\n    Perception->ConfigureSense(*Sight);\n}"
      },
      {
        "name": "GetSenseImplementation",
        "signature": "virtual TSubclassOf<UAISense> GetSenseImplementation() const",
        "summary": "Returns the sense class that this configuration uses, such as UAISense_Sight or a custom sight subclass.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Identify the configured sense",
        "snippet": "#include \"Perception/AISenseConfig.h\"\n\nvoid LogSenseClass(const UAISenseConfig* Config)\n{\n    if (Config)\n    {\n        UClass* SenseClass = Config->GetSenseImplementation().Get();\n        UE_LOG(LogTemp, Log, TEXT(\"Sense implementation: %s\"), *GetNameSafe(SenseClass));\n    }\n}"
      },
      {
        "name": "GetSenseID",
        "signature": "FAISenseID GetSenseID() const",
        "summary": "Returns the runtime identifier of this sense. FAIStimulus stores the same kind of identifier in Type.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Match a stimulus to its sense",
        "snippet": "#include \"Perception/AISenseConfig.h\"\n#include \"Perception/AIPerceptionTypes.h\"\n\nbool CameFromSense(const UAISenseConfig* Config, const FAIStimulus& Stimulus)\n{\n    return Config && Stimulus.Type == Config->GetSenseID();\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/Perception/UAISenseConfig?application_version=5.9",
    "related": [
      "UAIPerceptionComponent",
      "UAISenseConfig_Sight",
      "UAISenseConfig_Hearing",
      "FAIStimulus",
      "UAISense_Damage"
    ]
  },
  {
    "name": "UAISenseConfig_Sight",
    "category": "AI Controllers, Perception Setup & Behavior Tree Assets",
    "categoryId": "wave12-ai-perception-behavior",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Perception/AISenseConfig_Sight.h",
    "kind": "UAISenseConfig subclass",
    "inherits": [
      "UAISenseConfig",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Settings that define how far an AI character can see, the width of its view, and which teams it notices.",
    "overview": "UAISenseConfig_Sight configures the sight sense of a UAIPerceptionComponent. A stealth guard might first notice the player within 1,500 cm in front of it and keep tracking the player until 2,000 cm. The separate LoseSightRadius prevents a target at the edge of the view from flickering between seen and unseen. Configure the object and pass it to the perception component with ConfigureSense.",
    "whenToUse": "Use this class to configure vision. UAISense_Sight is the engine system that performs the sight tests, and UAIPerceptionComponent receives and stores the results.",
    "properties": [
      {
        "name": "Implementation",
        "type": "TSubclassOf<UAISense_Sight>",
        "desc": "Sight implementation to use. Choose a custom subclass if your game changes how visibility is tested."
      },
      {
        "name": "SightRadius",
        "type": "float",
        "desc": "Maximum distance, in centimeters, at which the AI can first notice a target."
      },
      {
        "name": "LoseSightRadius",
        "type": "float",
        "desc": "Maximum distance, in centimeters, at which the AI can still see a target it has already seen."
      },
      {
        "name": "PeripheralVisionAngleDegrees",
        "type": "float",
        "desc": "Half-angle of vision in degrees, measured from the forward direction to one side. A value of 70 means a total field of view of 140 degrees."
      },
      {
        "name": "DetectionByAffiliation",
        "type": "FAISenseAffiliationFilter",
        "desc": "Chooses whether to detect enemies, neutral actors, and friendly actors. Each of these flags defaults to false in a default-constructed affiliation filter."
      },
      {
        "name": "AutoSuccessRangeFromLastSeenLocation",
        "type": "float",
        "desc": "If set to a valid range, an already seen target remains visible while it stays within this distance of its last seen location."
      },
      {
        "name": "PointOfViewBackwardOffset",
        "type": "float",
        "desc": "Moves the point of view backward when calculating the sight cone. Together with NearClippingRadius, it provides awareness of nearby and peripheral targets."
      },
      {
        "name": "NearClippingRadius",
        "type": "float",
        "desc": "Near clipping distance used with PointOfViewBackwardOffset for close-range and peripheral awareness."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetSenseImplementation",
        "signature": "virtual TSubclassOf<UAISense> GetSenseImplementation() const override",
        "summary": "Returns the sight implementation selected in Implementation.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Read the sight implementation",
        "snippet": "#include \"Perception/AISenseConfig_Sight.h\"\n\nvoid LogSightClass(const UAISenseConfig_Sight* Sight)\n{\n    if (Sight && Sight->GetSenseImplementation())\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Sight: %s\"), *Sight->GetSenseImplementation()->GetName());\n    }\n}"
      },
      {
        "name": "SetMaxAge",
        "signature": "void SetMaxAge(const float NewMaxAge)",
        "summary": "Inherited from UAISenseConfig. Sets how long sight stimuli remain valid. The example creates and registers a complete vision setup for a guard.",
        "params": [
          [
            "NewMaxAge",
            "Stimulus lifetime in seconds, or 0 for no expiry."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "PeripheralVisionAngleDegrees is a half-angle. Do not enter the full width of the desired view cone. If a guard fails to detect the player, check the affiliation filter as well as the radius.",
        "snippetTitle": "Give a guard forward vision",
        "snippet": "#include \"Perception/AIPerceptionComponent.h\"\n#include \"Perception/AISenseConfig_Sight.h\"\n#include \"Perception/AISense_Sight.h\"\n\nvoid ConfigureGuardSight(UAIPerceptionComponent* Perception)\n{\n    if (!Perception) return;\n    UAISenseConfig_Sight* Sight = NewObject<UAISenseConfig_Sight>(Perception);\n    Sight->Implementation = UAISense_Sight::StaticClass();\n    Sight->SightRadius = 1500.f;\n    Sight->LoseSightRadius = 2000.f;\n    Sight->PeripheralVisionAngleDegrees = 70.f;\n    Sight->DetectionByAffiliation = FAISenseAffiliationFilter(true, true, false);\n    Sight->SetMaxAge(5.f);\n    Perception->ConfigureSense(*Sight);\n    Perception->SetDominantSense(UAISense_Sight::StaticClass());\n    Perception->RequestStimuliListenerUpdate();\n}"
      },
      {
        "name": "SetStartsEnabled",
        "signature": "void SetStartsEnabled(bool bEnabled)",
        "summary": "Inherited from UAISenseConfig. Determines whether sight is enabled when the configuration is first registered.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Set this before calling ConfigureSense.",
        "snippetTitle": "Create a creature whose sight starts disabled",
        "snippet": "#include \"Perception/AIPerceptionComponent.h\"\n#include \"Perception/AISenseConfig_Sight.h\"\n\nvoid ConfigureBlindCreature(UAIPerceptionComponent* Perception)\n{\n    if (!Perception) return;\n    UAISenseConfig_Sight* Sight = NewObject<UAISenseConfig_Sight>(Perception);\n    Sight->SetStartsEnabled(false);\n    Perception->ConfigureSense(*Sight);\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/Perception/UAISenseConfig_Sight?application_version=5.9",
    "related": [
      "UAIPerceptionComponent",
      "UAISenseConfig",
      "UAISense_Sight",
      "UAISenseConfig_Hearing",
      "FAIStimulus",
      "AAIController"
    ]
  },
  {
    "name": "UAISenseConfig_Hearing",
    "category": "AI Controllers, Perception Setup & Behavior Tree Assets",
    "categoryId": "wave12-ai-perception-behavior",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Perception/AISenseConfig_Hearing.h",
    "kind": "UAISenseConfig subclass",
    "inherits": [
      "UAISenseConfig",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Settings that define how far an AI character hears reported noises and which teams' noises it notices.",
    "overview": "UAISenseConfig_Hearing configures hearing for a UAIPerceptionComponent. Hearing responds to noise events that gameplay code reports, for example a footstep, a gunshot, or a thrown bottle. Gameplay reports those events with UAISense_Hearing::ReportNoiseEvent. When the AI hears one, the resulting stimulus tells it where the noise came from, so it can walk over and investigate.",
    "whenToUse": "Use hearing when enemies should react to sounds even when the source is behind them or out of sight. Combine it with UAISenseConfig_Sight for enemies that investigate noises and then chase what they see.",
    "properties": [
      {
        "name": "Implementation",
        "type": "TSubclassOf<UAISense_Hearing>",
        "desc": "Hearing implementation to use."
      },
      {
        "name": "HearingRange",
        "type": "float",
        "desc": "Distance in centimeters over which this listener can hear noises."
      },
      {
        "name": "DetectionByAffiliation",
        "type": "FAISenseAffiliationFilter",
        "desc": "Selects the affiliations whose noises are detected: enemies, neutral actors, and friendly actors."
      },
      {
        "name": "LoSHearingRange",
        "type": "float",
        "desc": "Deprecated. Use HearingRange instead."
      },
      {
        "name": "bUseLoSHearing",
        "type": "uint32",
        "desc": "Deprecated toggle for the old separate line-of-sight hearing range."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetSenseImplementation",
        "signature": "virtual TSubclassOf<UAISense> GetSenseImplementation() const override",
        "summary": "Returns the hearing implementation selected in Implementation.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Read the hearing implementation",
        "snippet": "#include \"Perception/AISenseConfig_Hearing.h\"\n\nvoid LogHearingClass(const UAISenseConfig_Hearing* Hearing)\n{\n    if (Hearing && Hearing->GetSenseImplementation())\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Hearing: %s\"), *Hearing->GetSenseImplementation()->GetName());\n    }\n}"
      },
      {
        "name": "SetMaxAge",
        "signature": "void SetMaxAge(const float NewMaxAge)",
        "summary": "Inherited from UAISenseConfig. Sets how long heard stimuli remain valid.",
        "params": [
          [
            "NewMaxAge",
            "Stimulus lifetime in seconds, or 0 for no expiry."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "HearingRange is the current setting. LoSHearingRange and bUseLoSHearing are deprecated.",
        "snippetTitle": "Give a guard a hearing range",
        "snippet": "#include \"Perception/AIPerceptionComponent.h\"\n#include \"Perception/AISenseConfig_Hearing.h\"\n#include \"Perception/AISense_Hearing.h\"\n\nvoid ConfigureGuardHearing(UAIPerceptionComponent* Perception)\n{\n    if (!Perception) return;\n    UAISenseConfig_Hearing* Hearing = NewObject<UAISenseConfig_Hearing>(Perception);\n    Hearing->Implementation = UAISense_Hearing::StaticClass();\n    Hearing->HearingRange = 1200.f;\n    Hearing->DetectionByAffiliation = FAISenseAffiliationFilter(true, true, false);\n    Hearing->SetMaxAge(4.f);\n    Perception->ConfigureSense(*Hearing);\n    Perception->RequestStimuliListenerUpdate();\n}"
      },
      {
        "name": "GetSenseID",
        "signature": "FAISenseID GetSenseID() const",
        "summary": "Inherited from UAISenseConfig. Returns the identifier used to recognize hearing stimuli.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Playing an audio file does not itself call ReportNoiseEvent. Report a noise event from gameplay code when AI characters should react to that sound.",
        "snippetTitle": "Recognize a reported gunshot",
        "snippet": "#include \"Perception/AISenseConfig_Hearing.h\"\n#include \"Perception/AIPerceptionTypes.h\"\n\nbool IsGunshot(const UAISenseConfig_Hearing* Hearing, const FAIStimulus& Stimulus)\n{\n    return Hearing && Stimulus.Type == Hearing->GetSenseID()\n        && Stimulus.Tag == FName(TEXT(\"Gunshot\"));\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/Perception/UAISenseConfig_Hearing?application_version=5.9",
    "related": [
      "UAIPerceptionComponent",
      "UAISenseConfig",
      "UAISense_Hearing",
      "UAISenseConfig_Sight",
      "FAIStimulus"
    ]
  },
  {
    "name": "FAIStimulus",
    "category": "AI Controllers, Perception Setup & Behavior Tree Assets",
    "categoryId": "wave12-ai-perception-behavior",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Perception/AIPerceptionTypes.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "One piece of information perceived by an AI character, such as a player coming into view or a noise at a location.",
    "overview": "When UAIPerceptionComponent broadcasts OnTargetPerceptionUpdated, it sends the actor involved and an FAIStimulus. The stimulus records where the event happened, where the listener was, how strong it was, which sense detected it, and an optional tag. A guard can treat a successful sight stimulus as a reason to chase and a hearing stimulus as a reason to investigate the sound's location.",
    "whenToUse": "Read FAIStimulus inside perception callbacks to decide how the AI should respond to a specific event. Query UAIPerceptionComponent when you need a list of all currently perceived actors.",
    "properties": [
      {
        "name": "Strength",
        "type": "float",
        "desc": "Strength of the perceived stimulus."
      },
      {
        "name": "StimulusLocation",
        "type": "FVector",
        "desc": "World location where the stimulus occurred."
      },
      {
        "name": "ReceiverLocation",
        "type": "FVector",
        "desc": "World location of the AI listener that received the stimulus."
      },
      {
        "name": "Tag",
        "type": "FName",
        "desc": "Optional label that distinguishes events, such as Footstep or Gunshot."
      },
      {
        "name": "Type",
        "type": "FAISenseID",
        "desc": "Identifier of the sense that produced the stimulus."
      },
      {
        "name": "Age",
        "type": "float",
        "desc": "Protected time that has passed since the stimulus. Read it with GetAge()."
      },
      {
        "name": "ExpirationAge",
        "type": "float",
        "desc": "Protected age at which the stimulus expires."
      },
      {
        "name": "bSuccessfullySensed",
        "type": "uint32",
        "desc": "Protected flag indicating whether sensing succeeded. A sight stimulus can report failure when the target is no longer seen."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "WasSuccessfullySensed",
        "signature": "inline bool WasSuccessfullySensed() const",
        "summary": "Returns true if the stimulus was successfully sensed, and false for events such as losing sight of a target.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Do not treat every perception callback as a newly detected target. Check WasSuccessfullySensed() first.",
        "snippetTitle": "Update a guard when it sees or loses a target",
        "snippet": "#include \"Perception/AIPerceptionTypes.h\"\n#include \"Perception/AISense_Sight.h\"\n#include \"BehaviorTree/BlackboardComponent.h\"\n\nvoid StoreSighting(UBlackboardComponent* Blackboard, AActor* Actor, const FAIStimulus& Stimulus)\n{\n    if (!Blackboard || Stimulus.Type != UAISense::GetSenseID<UAISense_Sight>()) return;\n    if (Stimulus.WasSuccessfullySensed())\n    {\n        Blackboard->SetValueAsObject(TEXT(\"TargetActor\"), Actor);\n        Blackboard->SetValueAsVector(TEXT(\"LastKnownLocation\"), Stimulus.StimulusLocation);\n    }\n    else\n    {\n        Blackboard->SetValueAsObject(TEXT(\"TargetActor\"), nullptr);\n    }\n}"
      },
      {
        "name": "GetAge",
        "signature": "inline float GetAge() const",
        "summary": "Returns the stimulus age when Strength is greater than 0; otherwise returns NeverHappenedAge.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Check whether a noise is recent",
        "snippet": "#include \"Perception/AIPerceptionTypes.h\"\n\nbool IsRecentNoise(const FAIStimulus& Stimulus)\n{\n    return Stimulus.IsValid() && Stimulus.GetAge() < 3.f;\n}"
      },
      {
        "name": "IsValid",
        "signature": "inline bool IsValid() const",
        "summary": "Returns true if the stimulus belongs to a valid sense and its age indicates that the event happened.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Get a location to investigate",
        "snippet": "#include \"Perception/AIPerceptionTypes.h\"\n\nbool TryGetInvestigationPoint(const FAIStimulus& Stimulus, FVector& OutLocation)\n{\n    if (!Stimulus.IsValid()) return false;\n    OutLocation = Stimulus.StimulusLocation;\n    return true;\n}"
      },
      {
        "name": "IsActive",
        "signature": "inline bool IsActive() const",
        "summary": "Returns true when the stimulus was successfully sensed and is still valid.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Test whether a stimulus is active",
        "snippet": "#include \"Perception/AIPerceptionTypes.h\"\n\nbool ShouldChase(const FAIStimulus& Stimulus)\n{\n    return Stimulus.IsActive() && !Stimulus.IsExpired();\n}"
      },
      {
        "name": "IsExpired",
        "signature": "inline bool IsExpired() const",
        "summary": "Returns true after the stimulus lifetime has ended. MarkExpired marks a stimulus expired and no longer sensed.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "The lifetime comes from the sense configuration. Use UAISenseConfig::SetMaxAge to change it.",
        "snippetTitle": "Log an expired stimulus",
        "snippet": "#include \"Perception/AIPerceptionTypes.h\"\n\nvoid LogStimulus(const FAIStimulus& Stimulus)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"%s: expired=%d age=%.2f\"),\n        *Stimulus.Tag.ToString(), Stimulus.IsExpired(), Stimulus.GetAge());\n}"
      },
      {
        "name": "SetExpirationAge",
        "signature": "FAIStimulus& SetExpirationAge(float InExpirationAge)",
        "summary": "Sets the age at which this stimulus expires and returns the stimulus for chaining. This is mainly useful when writing a custom sense.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Set a custom stimulus lifetime",
        "snippet": "#include \"Perception/AIPerceptionTypes.h\"\n\nFAIStimulus MakeShortLived(FAIStimulus Stimulus)\n{\n    return Stimulus.SetExpirationAge(2.f);\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/Perception/FAIStimulus?application_version=5.9",
    "related": [
      "UAIPerceptionComponent",
      "UAISenseConfig",
      "UAISenseConfig_Sight",
      "UAISenseConfig_Hearing",
      "UAISense_Sight",
      "UBlackboardComponent"
    ]
  },
  {
    "name": "UBlackboardData",
    "category": "AI Controllers, Perception Setup & Behavior Tree Assets",
    "categoryId": "wave12-ai-perception-behavior",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "BehaviorTree/BlackboardData.h",
    "kind": "UDataAsset",
    "inherits": [
      "UDataAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Asset that defines the named memory keys an AI character uses, with optional inheritance from a parent Blackboard.",
    "overview": "UBlackboardData is the definition of an AI memory layout. Each entry has a name and a key type, for example an Object key named TargetActor or a Vector key named LastKnownLocation. A UBlackboardComponent stores the actual values for each AI character. A child Blackboard can reference a Parent, allowing all enemies to share common keys while specialists add their own.",
    "whenToUse": "Use UBlackboardData to inspect which keys exist and what types they have. Use UBlackboardComponent to read and write the current values while the game runs.",
    "properties": [
      {
        "name": "Parent",
        "type": "TObjectPtr<UBlackboardData>",
        "desc": "Parent Blackboard asset whose keys are included. Child entries can override parent keys."
      },
      {
        "name": "Keys",
        "type": "TArray<FBlackboardEntry>",
        "desc": "Key entries declared directly in this asset. Each FBlackboardEntry contains EntryName, KeyType, and bInstanceSynced."
      },
      {
        "name": "ParentKeys",
        "type": "TArray<FBlackboardEntry>",
        "desc": "Editor-only list of keys inherited through the parent chain."
      },
      {
        "name": "bHasSynchronizedKeys",
        "type": "uint32",
        "desc": "Private flag indicating whether this Blackboard has synchronized keys. Read it with HasSynchronizedKeys()."
      },
      {
        "name": "FirstKeyID",
        "type": "FBlackboard::FKey",
        "desc": "Protected identifier of the first key declared in this asset; inherited parent keys come first."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetKeyID",
        "signature": "FBlackboard::FKey GetKeyID(const FName& KeyName) const",
        "summary": "Looks up the numeric identifier of a key by its name.",
        "params": [
          [
            "KeyName",
            "Name of the Blackboard key."
          ]
        ],
        "blueprint": "C++ only",
        "snippetTitle": "Check that a required memory key exists",
        "snippet": "#include \"BehaviorTree/BlackboardData.h\"\n#include \"BehaviorTree/BlackboardComponent.h\"\n\nbool HasTargetKey(UBlackboardComponent* Blackboard)\n{\n    UBlackboardData* Data = Blackboard ? Blackboard->GetBlackboardAsset() : nullptr;\n    if (!Data) return false;\n    const FBlackboard::FKey Key = Data->GetKeyID(TEXT(\"TargetActor\"));\n    return Data->IsValidKey(Key);\n}"
      },
      {
        "name": "GetKeyName",
        "signature": "FName GetKeyName(FBlackboard::FKey KeyID) const",
        "summary": "Returns the name of the key with the given identifier.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "List all keys in an AI memory layout",
        "snippet": "#include \"BehaviorTree/BlackboardData.h\"\n\nvoid LogBlackboardKeys(UBlackboardData* Data)\n{\n    if (!Data) return;\n    for (int32 Index = 0; Index < Data->GetNumKeys(); ++Index)\n    {\n        const FBlackboard::FKey Key = static_cast<FBlackboard::FKey>(Index);\n        UE_LOG(LogTemp, Log, TEXT(\"Blackboard key %d: %s\"), Index, *Data->GetKeyName(Key).ToString());\n    }\n}"
      },
      {
        "name": "GetKeyType",
        "signature": "TSubclassOf<UBlackboardKeyType> GetKeyType(FBlackboard::FKey KeyID) const",
        "summary": "Returns the class that defines what kind of value the key stores.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Check that the key is valid before looking up its type.",
        "snippetTitle": "Verify the type of a target key",
        "snippet": "#include \"BehaviorTree/BlackboardData.h\"\n#include \"BehaviorTree/Blackboard/BlackboardKeyType_Object.h\"\n\nbool IsObjectTarget(UBlackboardData* Data)\n{\n    if (!Data) return false;\n    const FBlackboard::FKey Key = Data->GetKeyID(TEXT(\"TargetActor\"));\n    if (!Data->IsValidKey(Key)) return false;\n    UClass* Type = Data->GetKeyType(Key).Get();\n    return Type && Type->IsChildOf(UBlackboardKeyType_Object::StaticClass());\n}"
      },
      {
        "name": "GetNumKeys",
        "signature": "int32 GetNumKeys() const",
        "summary": "Returns the number of defined keys, including keys inherited from parent Blackboards.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "GetKeys() returns only the Keys array of this asset, whereas GetNumKeys() counts inherited keys too.",
        "snippetTitle": "Compare local and total key counts",
        "snippet": "#include \"BehaviorTree/BlackboardData.h\"\n\nvoid CompareKeyCounts(UBlackboardData* Data)\n{\n    if (Data)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"%d local keys, %d total keys\"),\n            Data->GetKeys().Num(), Data->GetNumKeys());\n    }\n}"
      },
      {
        "name": "IsChildOf",
        "signature": "bool IsChildOf(const UBlackboardData& OtherAsset) const",
        "summary": "Returns true if OtherAsset is somewhere in this asset's parent chain. An asset is not considered a child of itself.",
        "params": [
          [
            "OtherAsset",
            "Asset to look for among this Blackboard’s ancestors."
          ]
        ],
        "blueprint": "C++ only",
        "snippetTitle": "Check Blackboard inheritance",
        "snippet": "#include \"BehaviorTree/BlackboardData.h\"\n\nbool ExtendsBaseMemory(const UBlackboardData* EnemyMemory, const UBlackboardData* BaseMemory)\n{\n    return EnemyMemory && BaseMemory && EnemyMemory->IsChildOf(*BaseMemory);\n}"
      },
      {
        "name": "IsKeyInstanceSynced",
        "signature": "bool IsKeyInstanceSynced(FBlackboard::FKey KeyID) const",
        "summary": "Returns true if the key is synchronized across all instances of this Blackboard.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Check whether an alarm key is shared",
        "snippet": "#include \"BehaviorTree/BlackboardData.h\"\n\nvoid LogAlarmSharing(UBlackboardData* Data)\n{\n    if (!Data) return;\n    const FBlackboard::FKey Key = Data->GetKeyID(TEXT(\"BaseAlarm\"));\n    if (Data->IsValidKey(Key))\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Shared alarm: %d\"), Data->IsKeyInstanceSynced(Key));\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      },
      {
        "title": "Data Assets, Data Tables & Asset Manager",
        "slug": "gameplay/data-assets-tables"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/BehaviorTree/UBlackboardData?application_version=5.9",
    "related": [
      "UBlackboardComponent",
      "UBehaviorTreeComponent",
      "AAIController",
      "UDataAsset"
    ]
  },
  {
    "name": "UBTFunctionLibrary",
    "category": "AI Controllers, Perception Setup & Behavior Tree Assets",
    "categoryId": "wave12-ai-perception-behavior",
    "accent": "orange",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "BehaviorTree/BTFunctionLibrary.h",
    "kind": "UBlueprintFunctionLibrary",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Static helper functions that let a Behavior Tree node read, write, and clear the Blackboard values selected for that node.",
    "overview": "Behavior Tree nodes often expose an FBlackboardKeySelector, which lets a designer choose a memory key in the node's details. UBTFunctionLibrary uses that selector to access the Blackboard of the AI running the node. For example, a patrol task can read the selected patrol location, and an attack task can increment a counter or clear the target after the enemy escapes. In Blueprint, these functions are available inside Behavior Tree nodes and automatically use the current node.",
    "whenToUse": "Use UBTFunctionLibrary inside Behavior Tree nodes that work with Blackboard key selectors. Use UBlackboardComponent when working directly with a controller's Blackboard by key name.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetOwnersBlackboard",
        "signature": "static UBlackboardComponent* GetOwnersBlackboard(UBTNode* NodeOwner)",
        "summary": "Returns the Blackboard component belonging to the AI that is running the given node.",
        "params": [
          [
            "NodeOwner",
            "Behavior Tree node whose AI memory should be retrieved."
          ]
        ],
        "blueprint": "Get Owners Blackboard",
        "snippetTitle": "Find the Blackboard of a Behavior Tree node",
        "snippet": "#include \"BehaviorTree/BTFunctionLibrary.h\"\n#include \"BehaviorTree/BlackboardComponent.h\"\n\nbool NodeHasMemoryKey(UBTNode* Node, FName KeyName)\n{\n    UBlackboardComponent* Blackboard = Node ? UBTFunctionLibrary::GetOwnersBlackboard(Node) : nullptr;\n    return Blackboard && Blackboard->GetBlackboardAsset()\n        && Blackboard->GetBlackboardAsset()->GetKeyID(KeyName) != FBlackboard::InvalidKey;\n}"
      },
      {
        "name": "GetOwnerComponent",
        "signature": "static UBehaviorTreeComponent* GetOwnerComponent(UBTNode* NodeOwner)",
        "summary": "Returns the Behavior Tree component that owns and runs the given node.",
        "params": [],
        "blueprint": "Get Owner Component",
        "snippetTitle": "Get the running Behavior Tree",
        "snippet": "#include \"BehaviorTree/BTFunctionLibrary.h\"\n#include \"BehaviorTree/BTNode.h\"\n#include \"BehaviorTree/BehaviorTreeComponent.h\"\n\nUBehaviorTreeComponent* GetRunningTree(UBTNode* Node)\n{\n    return Node ? UBTFunctionLibrary::GetOwnerComponent(Node) : nullptr;\n}"
      },
      {
        "name": "GetBlackboardValueAsActor",
        "signature": "static AActor* GetBlackboardValueAsActor(UBTNode* NodeOwner, const FBlackboardKeySelector& Key)",
        "summary": "Reads the selected Blackboard key as an actor. Companion functions read other types, including bool, int, float, string, name, vector, and rotator.",
        "params": [
          [
            "NodeOwner",
            "Behavior Tree node reading the value."
          ],
          [
            "Key",
            "Selector identifying the Blackboard key."
          ]
        ],
        "blueprint": "Get Blackboard Value as Actor",
        "gotcha": "Choose a key whose type matches the getter.",
        "snippetTitle": "Read the selected attack target",
        "snippet": "#include \"BehaviorTree/BTFunctionLibrary.h\"\n\nAActor* ReadAttackTarget(UBTNode* Node, const FBlackboardKeySelector& TargetKey)\n{\n    if (!Node || !UBTFunctionLibrary::GetOwnersBlackboard(Node)) return nullptr;\n    return UBTFunctionLibrary::GetBlackboardValueAsActor(Node, TargetKey);\n}"
      },
      {
        "name": "SetBlackboardValueAsVector",
        "signature": "static void SetBlackboardValueAsVector(UBTNode* NodeOwner, const FBlackboardKeySelector& Key, FVector Value)",
        "summary": "Writes a vector to the selected Blackboard key, such as the location the AI should investigate.",
        "params": [],
        "blueprint": "Set Blackboard Value as Vector",
        "snippetTitle": "Remember where a target was seen",
        "snippet": "#include \"BehaviorTree/BTFunctionLibrary.h\"\n#include \"GameFramework/Actor.h\"\n\nvoid RememberActorLocation(UBTNode* Node, const FBlackboardKeySelector& LocationKey, const AActor* Target)\n{\n    if (Node && Target && UBTFunctionLibrary::GetOwnersBlackboard(Node))\n    {\n        UBTFunctionLibrary::SetBlackboardValueAsVector(Node, LocationKey, Target->GetActorLocation());\n    }\n}"
      },
      {
        "name": "SetBlackboardValueAsInt",
        "signature": "static void SetBlackboardValueAsInt(UBTNode* NodeOwner, const FBlackboardKeySelector& Key, int32 Value)",
        "summary": "Writes an integer to the selected Blackboard key.",
        "params": [],
        "blueprint": "Set Blackboard Value as Int",
        "snippetTitle": "Advance to the next patrol point",
        "snippet": "#include \"BehaviorTree/BTFunctionLibrary.h\"\n\nvoid AdvancePatrolIndex(UBTNode* Node, const FBlackboardKeySelector& IndexKey, int32 NumPoints)\n{\n    if (!Node || NumPoints <= 0 || !UBTFunctionLibrary::GetOwnersBlackboard(Node)) return;\n    const int32 Current = UBTFunctionLibrary::GetBlackboardValueAsInt(Node, IndexKey);\n    const int32 Next = (Current >= 0 && Current < NumPoints - 1) ? Current + 1 : 0;\n    UBTFunctionLibrary::SetBlackboardValueAsInt(Node, IndexKey, Next);\n}"
      },
      {
        "name": "ClearBlackboardValue",
        "signature": "static void ClearBlackboardValue(UBTNode* NodeOwner, const FBlackboardKeySelector& Key)",
        "summary": "Resets the selected key to the unset value appropriate for its type.",
        "params": [],
        "blueprint": "Clear Blackboard Value",
        "gotcha": "ClearBlackboardValue replaces the deprecated ClearBlackboardValueAsVector.",
        "snippetTitle": "Make the AI forget its target",
        "snippet": "#include \"BehaviorTree/BTFunctionLibrary.h\"\n\nvoid ForgetTarget(UBTNode* Node, const FBlackboardKeySelector& TargetKey)\n{\n    if (Node && UBTFunctionLibrary::GetOwnersBlackboard(Node))\n    {\n        UBTFunctionLibrary::ClearBlackboardValue(Node, TargetKey);\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "AI, Behavior Trees & Navigation",
        "slug": "gameplay/ai-navigation"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AIModule/BehaviorTree/UBTFunctionLibrary?application_version=5.9",
    "related": [
      "UBTTaskNode",
      "UBTDecorator",
      "UBTService",
      "UBlackboardComponent",
      "UBlackboardData"
    ]
  }
];
