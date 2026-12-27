// Wave 6 — Match Flow, Volumes, Cameras & Platforms (9 classes)
export const WORLD_VOLUMES_MATCH = [
  {
    "name": "AGameMode",
    "category": "Match Flow, Volumes, Cameras & Platforms",
    "categoryId": "world-volumes-match",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/GameMode.h",
    "kind": "AActor class",
    "inherits": [
      "AGameModeBase",
      "AInfo",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Full-featured multiplayer match state machine extending AGameModeBase with WaitingToStart, InProgress, WaitingPostMatch, and LeavingMap phases.",
    "overview": "While AGameModeBase is a minimal spawn-and-play base class, AGameMode adds a complete match lifecycle (MatchState namespace), delayed start for lobby countdowns, ready-to-start/ready-to-end virtual hooks, inactive player tracking for reconnects, and server-authoritative RestartGame() / AbortMatch() controls.",
    "whenToUse": "Subclass AGameMode (paired with AGameState) for round-based, lobby-driven, or competitive multiplayer games that need explicit WaitingToStart -> InProgress -> WaitingPostMatch phases.",
    "properties": [
      {
        "name": "MatchState",
        "type": "FName",
        "desc": "Current authoritative phase (EnteringMap, WaitingToStart, InProgress, WaitingPostMatch, LeavingMap)."
      },
      {
        "name": "bDelayedStart",
        "type": "uint32",
        "desc": "When true, players spawn as spectators in WaitingToStart until StartMatch() is called."
      },
      {
        "name": "NumPlayers",
        "type": "int32",
        "desc": "Count of active connected players currently in the match."
      },
      {
        "name": "NumSpectators",
        "type": "int32",
        "desc": "Count of connected spectators."
      }
    ],
    "lifecycle": [
      {
        "name": "HandleMatchIsWaitingToStart()",
        "desc": "Called when the map loads and waits for players or countdown."
      },
      {
        "name": "HandleMatchHasStarted()",
        "desc": "Called when transitioning to InProgress; spawns all waiting players."
      },
      {
        "name": "HandleMatchHasEnded()",
        "desc": "Called when transitioning to WaitingPostMatch for scoreboards and MVP screens."
      }
    ],
    "functions": [
      {
        "name": "StartMatch",
        "signature": "virtual void StartMatch()",
        "summary": "Transitions the match from WaitingToStart into InProgress, spawning pawns for all waiting players and notifying AGameState.",
        "params": [],
        "blueprint": "Start Match",
        "gotcha": "Set bDelayedStart = true in your constructor if you want to hold players in a pre-match countdown before calling StartMatch().",
        "snippetTitle": "Start the match once enough players have joined",
        "snippet": "bool AMyArenaGameMode::ReadyToStartMatch_Implementation()\n{\n    return GetNumPlayers() >= MinPlayersToStart;\n}"
      },
      {
        "name": "EndMatch",
        "signature": "virtual void EndMatch()",
        "summary": "Transitions the match from InProgress to WaitingPostMatch so clients can show the Victory/Defeat scoreboard before traveling.",
        "params": [],
        "blueprint": "End Match",
        "gotcha": "Only call EndMatch() on the server while IsMatchInProgress() is true.",
        "snippetTitle": "End the match when a team reaches the score limit",
        "snippet": "void AMyArenaGameMode::CheckWinCondition(int32 WinningTeamScore)\n{\n    if (IsMatchInProgress() && WinningTeamScore >= ScoreLimit)\n    {\n        EndMatch();\n    }\n}"
      },
      {
        "name": "RestartGame",
        "signature": "virtual void RestartGame()",
        "summary": "Reloads the current level cleanly via seamless or hard travel to start a fresh match.",
        "params": [],
        "blueprint": "Restart Game",
        "gotcha": "Enable bUseSeamlessTravel = true on your GameMode so clients stay connected smoothly without dropping back to the main menu.",
        "snippetTitle": "Restart the arena 10 seconds after the match ends",
        "snippet": "void AMyArenaGameMode::HandleMatchHasEnded()\n{\n    Super::HandleMatchHasEnded();\n    FTimerHandle TimerHandle;\n    GetWorldTimerManager().SetTimer(TimerHandle, this, &AGameMode::RestartGame, 10.0f, false);\n}"
      },
      {
        "name": "IsMatchInProgress",
        "signature": "virtual bool IsMatchInProgress() const override",
        "summary": "Returns true when MatchState == MatchState::InProgress (active gameplay).",
        "params": [],
        "blueprint": "Is Match in Progress",
        "gotcha": "Guard damage, scoring, and objective timers with IsMatchInProgress() so players cannot farm points during pre-match warmup or post-match screens.",
        "snippetTitle": "Ignore kill scoring outside active match play",
        "snippet": "if (!IsMatchInProgress()) { return; }"
      }
    ]
  },
  {
    "name": "AGameState",
    "category": "Match Flow, Volumes, Cameras & Platforms",
    "categoryId": "world-volumes-match",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/GameState.h",
    "kind": "AActor class",
    "inherits": [
      "AGameStateBase",
      "AInfo",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Replicated counterpart to AGameMode that broadcasts MatchState transitions and ElapsedTime to every connected client.",
    "overview": "AGameState extends AGameStateBase specifically to pair with AGameMode. Whenever the server changes MatchState (WaitingToStart -> InProgress -> WaitingPostMatch), AGameState replicates MatchState to every client and runs OnRep_MatchState() so HUDs, music systems, and announcers stay in perfect sync across the network.",
    "whenToUse": "Subclass AGameState whenever your GameMode inherits from AGameMode, and store replicated match-wide variables like team scores, round number, or match winner here.",
    "properties": [
      {
        "name": "MatchState",
        "type": "FName",
        "desc": "Replicated current match phase matching AGameMode::MatchState."
      },
      {
        "name": "PreviousMatchState",
        "type": "FName",
        "desc": "Previous match phase prior to the latest transition."
      },
      {
        "name": "ElapsedTime",
        "type": "int32",
        "desc": "Replicated match elapsed seconds ticked once per second on the server."
      }
    ],
    "lifecycle": [
      {
        "name": "OnRep_MatchState()",
        "desc": "Fires on every client when the match transitions phases (e.g. show 'FIGHT!' or Scoreboard)."
      },
      {
        "name": "DefaultTimer()",
        "desc": "Server-side 1-second timer incrementing ElapsedTime while the match is active."
      }
    ],
    "functions": [
      {
        "name": "GetMatchState",
        "signature": "FName GetMatchState() const",
        "summary": "Returns the replicated MatchState FName (e.g. MatchState::InProgress or MatchState::WaitingPostMatch) on both server and clients.",
        "params": [],
        "blueprint": "Get Match State",
        "gotcha": "Remember to pair AGameMode with AGameState (not AGameStateBase), otherwise AGameMode logs a mismatch warning and MatchState will not replicate!",
        "snippetTitle": "React to match phase changes on every client in OnRep_MatchState",
        "snippet": "void AMyGameState::OnRep_MatchState()\n{\n    Super::OnRep_MatchState();\n    if (GetMatchState() == MatchState::InProgress)\n    {\n        OnMatchStartedDelegate.Broadcast();\n    }\n    else if (GetMatchState() == MatchState::WaitingPostMatch)\n    {\n        OnMatchEndedDelegate.Broadcast();\n    }\n}"
      },
      {
        "name": "IsMatchInProgress",
        "signature": "virtual bool IsMatchInProgress() const",
        "summary": "Client- and server-safe helper returning true while the match is actively in progress.",
        "params": [],
        "blueprint": "Is Match in Progress",
        "gotcha": "Prefer calling GameState->IsMatchInProgress() from UI widgets since clients do not have access to AGameMode.",
        "snippetTitle": "Hide the combat HUD until the match is in progress",
        "snippet": "if (const AGameState* GS = GetWorld()->GetGameState<AGameState>())\n{\n    CombatHUD->SetVisibility(GS->IsMatchInProgress() ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);\n}"
      },
      {
        "name": "HasMatchEnded",
        "signature": "virtual bool HasMatchEnded() const",
        "summary": "Returns true once the match has entered WaitingPostMatch, LeavingMap, or Aborted.",
        "params": [],
        "blueprint": "Has Match Ended",
        "gotcha": "Use HasMatchEnded() in client HUDs to show the post-game scoreboard even if the client joined late.",
        "snippetTitle": "Display the end-of-match scoreboard when the match finishes",
        "snippet": "if (GS && GS->HasMatchEnded())\n{\n    ShowScoreboardWidget();\n}"
      },
      {
        "name": "SetMatchState",
        "signature": "void SetMatchState(FName NewState)",
        "summary": "Authoritative setter called by AGameMode to update MatchState and trigger replication to clients.",
        "params": [
          [
            "NewState",
            "New MatchState FName."
          ]
        ],
        "blueprint": "N/A (Managed by AGameMode)",
        "gotcha": "Do not call SetMatchState() directly from gameplay code; transition via AGameMode::StartMatch() / EndMatch() / SetMatchState().",
        "snippetTitle": "Format replicated ElapsedTime as MM:SS for a HUD clock",
        "snippet": "const int32 Mins = GameState->ElapsedTime / 60;\nconst int32 Secs = GameState->ElapsedTime % 60;\nClockText->SetText(FText::FromString(FString::Printf(TEXT(\"%02d:%02d\"), Mins, Secs)));"
      }
    ]
  },
  {
    "name": "AWorldSettings",
    "category": "Match Flow, Volumes, Cameras & Platforms",
    "categoryId": "world-volumes-match",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/WorldSettings.h",
    "kind": "AActor class",
    "inherits": [
      "AInfo",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Per-level configuration actor storing gravity, KillZ height, GameMode override, global time dilation, and World Partition settings.",
    "overview": "Every UWorld owns an AWorldSettings actor accessible via GetWorld()->GetWorldSettings(). Designers edit it in the World Settings panel to set a level's GameMode override, custom gravity (such as low-gravity moon maps), KillZ abyss floor, and audio reverb; programmers query or modify it at runtime for bullet-time slow motion, pause state, and world gravity.",
    "whenToUse": "Access AWorldSettings via GetWorld()->GetWorldSettings() to read or adjust global gravity, KillZ, time dilation (slow-motion), or custom per-map metadata.",
    "properties": [
      {
        "name": "DefaultGameMode",
        "type": "TSubclassOf<AGameModeBase>",
        "desc": "Per-level GameMode override taking priority over Project Settings."
      },
      {
        "name": "KillZ",
        "type": "float",
        "desc": "World Z coordinate below which actors receive FellOutOfWorld() and are destroyed."
      },
      {
        "name": "GlobalGravityZ",
        "type": "float",
        "desc": "Custom gravity Z override when bGlobalGravitySet is true (default -980 cm/s^2)."
      },
      {
        "name": "TimeDilation",
        "type": "float",
        "desc": "Global world simulation speed multiplier (1.0 = normal, 0.25 = bullet time)."
      }
    ],
    "lifecycle": [
      {
        "name": "NotifyBeginPlay()",
        "desc": "Invoked by the engine to kick off BeginPlay across all actors in the level."
      }
    ],
    "functions": [
      {
        "name": "GetGravityZ",
        "signature": "virtual float GetGravityZ() const",
        "summary": "Returns the effective world gravity in cm/s^2 (accounting for bGlobalGravitySet or default physics gravity).",
        "params": [],
        "blueprint": "Get World Gravity Z",
        "gotcha": "Gravity is negative on Z (default -980.0); use GetGravityZ() in projectile arc math so custom low-gravity maps work automatically.",
        "snippetTitle": "Compute projectile launch arc using the current level's gravity",
        "snippet": "const float GravityZ = GetWorld()->GetWorldSettings()->GetGravityZ();\nconst float FlightTime = (2.0f * InitialVelZ) / FMath::Abs(GravityZ);"
      },
      {
        "name": "SetTimeDilation",
        "signature": "virtual float SetTimeDilation(float NewTimeDilation)",
        "summary": "Sets global world time dilation (clamped between MinGlobalTimeDilation and MaxGlobalTimeDilation) for hit-stop or slow-motion effects.",
        "params": [
          [
            "NewTimeDilation",
            "Desired global time scale (e.g. 0.2f for slow-mo, 1.0f for normal)."
          ]
        ],
        "blueprint": "Set Global Time Dilation",
        "gotcha": "To keep the player moving at normal speed during global slow-mo, set PlayerActor->CustomTimeDilation = 1.0f / GlobalDilation.",
        "snippetTitle": "Trigger a brief 0.15x slow-motion finisher moment",
        "snippet": "if (AWorldSettings* WS = GetWorld()->GetWorldSettings())\n{\n    WS->SetTimeDilation(0.15f);\n}"
      },
      {
        "name": "GetEffectiveTimeDilation",
        "signature": "float GetEffectiveTimeDilation() const",
        "summary": "Returns the combined world time dilation including both TimeDilation and Cinematic/Matinee time dilation.",
        "params": [],
        "blueprint": "Get Global Time Dilation",
        "gotcha": "Always read GetEffectiveTimeDilation() instead of the raw TimeDilation property when compensating real-time UI or camera motion.",
        "snippetTitle": "Scale an actor's custom dilation to counter global slow motion",
        "snippet": "const float WorldScale = GetWorld()->GetWorldSettings()->GetEffectiveTimeDilation();\nHero->CustomTimeDilation = (WorldScale > KINDA_SMALL_NUMBER) ? (1.0f / WorldScale) : 1.0f;"
      },
      {
        "name": "GetDefaultPhysicsVolume",
        "signature": "APhysicsVolume* GetDefaultPhysicsVolume() const",
        "summary": "Returns the fallback APhysicsVolume applied to actors when they are not inside any placed volume (e.g. open air).",
        "params": [],
        "blueprint": "N/A (C++ physics query)",
        "gotcha": "Use this when resetting an actor's physics volume or checking default air fluid friction.",
        "snippetTitle": "Inspect default world fluid friction from WorldSettings",
        "snippet": "if (APhysicsVolume* DefaultVol = GetWorld()->GetWorldSettings()->GetDefaultPhysicsVolume())\n{\n    const float AirFriction = DefaultVol->FluidFriction;\n}"
      }
    ]
  },
  {
    "name": "APhysicsVolume",
    "category": "Match Flow, Volumes, Cameras & Platforms",
    "categoryId": "world-volumes-match",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/PhysicsVolume.h",
    "kind": "AActor class",
    "inherits": [
      "AVolume",
      "ABrush",
      "AActor",
      "UObject"
    ],
    "children": [
      "APainCausingVolume",
      "ADefaultPhysicsVolume"
    ],
    "oneLiner": "Level volume that overrides movement physics inside its bounds—powering swimmable water pools, zero-G space bays, icy friction zones, and wind tunnels.",
    "overview": "APhysicsVolume automatically notifies UCharacterMovementComponent and other physics movers whenever an actor enters or exits its brush bounds. Simply ticking bWaterVolume switches characters seamlessly into MOVE_Swimming, while Priority resolves overlapping volumes cleanly.",
    "whenToUse": "Place APhysicsVolume (or subclass it) for swimming pools, rivers, zero-gravity rooms, quicksand/high-drag mud, or custom environmental physics zones.",
    "properties": [
      {
        "name": "bWaterVolume",
        "type": "uint32",
        "desc": "When true, characters entering this volume automatically transition into Swimming mode."
      },
      {
        "name": "FluidFriction",
        "type": "float",
        "desc": "Drag resistance applied to actors moving inside the volume (higher for thick mud or deep water)."
      },
      {
        "name": "TerminalVelocity",
        "type": "float",
        "desc": "Maximum falling speed permitted inside the volume."
      },
      {
        "name": "Priority",
        "type": "int32",
        "desc": "Higher-priority volumes override lower-priority ones when two volumes overlap."
      }
    ],
    "lifecycle": [
      {
        "name": "ActorEnteredVolume(AActor* Other)",
        "desc": "Called when an actor's root component enters this volume."
      },
      {
        "name": "ActorLeavingVolume(AActor* Other)",
        "desc": "Called when an actor exits this volume."
      }
    ],
    "functions": [
      {
        "name": "ActorEnteredVolume",
        "signature": "virtual void ActorEnteredVolume(AActor* Other)",
        "summary": "Hook fired when an actor transitions into this PhysicsVolume—ideal for triggering splash VFX, muffled underwater audio, or zero-G thrusters.",
        "params": [
          [
            "Other",
            "Actor that just entered the volume."
          ]
        ],
        "blueprint": "Event Actor Entered Volume",
        "gotcha": "Make sure bPhysicsOnContact or overlap collision is enabled on the volume's BrushComponent; characters track volumes via GetPhysicsVolume().",
        "snippetTitle": "Trigger a water splash and underwater audio mix on volume entry",
        "snippet": "void AMyWaterVolume::ActorEnteredVolume(AActor* Other)\n{\n    Super::ActorEnteredVolume(Other);\n    if (Other && SplashVFX)\n    {\n        UNiagaraFunctionLibrary::SpawnSystemAtLocation(GetWorld(), SplashVFX, Other->GetActorLocation());\n    }\n}"
      },
      {
        "name": "ActorLeavingVolume",
        "signature": "virtual void ActorLeavingVolume(AActor* Other)",
        "summary": "Hook fired when an actor exits this PhysicsVolume—cleanly restore normal audio mixes, gravity, or movement state.",
        "params": [
          [
            "Other",
            "Actor that just exited the volume."
          ]
        ],
        "blueprint": "Event Actor Leaving Volume",
        "gotcha": "If two PhysicsVolumes overlap, the character switches directly to the lower-priority volume on exit without touching DefaultPhysicsVolume.",
        "snippetTitle": "Restore normal gravity when leaving a zero-G airlock",
        "snippet": "void AZeroGVolume::ActorLeavingVolume(AActor* Other)\n{\n    Super::ActorLeavingVolume(Other);\n    if (ACharacter* Char = Cast<ACharacter>(Other))\n    {\n        Char->GetCharacterMovement()->GravityScale = 1.0f;\n    }\n}"
      },
      {
        "name": "GetVolumeBounds",
        "signature": "FBoxSphereBounds GetVolumeBounds() const",
        "summary": "Returns the world-space bounding box and sphere of this volume's brush.",
        "params": [],
        "blueprint": "Get Actor Bounds",
        "gotcha": "Use GetVolumeBounds().Origin.Z + GetVolumeBounds().BoxExtent.Z to find the exact water surface plane height.",
        "snippetTitle": "Compute the water surface Z height of a swimming volume",
        "snippet": "const FBoxSphereBounds Bounds = WaterVolume->GetBounds();\nconst float WaterSurfaceZ = Bounds.Origin.Z + Bounds.BoxExtent.Z;"
      },
      {
        "name": "IsOverlapInVolume",
        "signature": "bool IsOverlapInVolume(const USceneComponent& TestComponent) const",
        "summary": "Tests whether a given scene component (such as a character's head/camera socket) is currently inside this volume.",
        "params": [
          [
            "TestComponent",
            "Scene component to test against the volume's bounds."
          ]
        ],
        "blueprint": "N/A (C++ check)",
        "gotcha": "Testing the camera component against bWaterVolume lets you toggle an underwater post-process tint only when the camera actually dips beneath the surface.",
        "snippetTitle": "Check if the player's camera is submerged inside a water volume",
        "snippet": "const bool bCameraUnderwater = WaterVolume->bWaterVolume && WaterVolume->IsOverlapInVolume(*CameraComponent);"
      }
    ]
  },
  {
    "name": "APainCausingVolume",
    "category": "Match Flow, Volumes, Cameras & Platforms",
    "categoryId": "world-volumes-match",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/PainCausingVolume.h",
    "kind": "AActor class",
    "inherits": [
      "APhysicsVolume",
      "AVolume",
      "ABrush",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Ready-to-use environmental hazard volume that deals periodic typed damage to actors inside it—ideal for lava pits, acid pools, poison gas, and electric floors.",
    "overview": "APainCausingVolume builds on APhysicsVolume by adding an automatic server-side damage timer. Configure DamagePerSec, PainInterval, DamageType, and bEntryPain in the Details panel, and any damageable actor inside takes periodic damage automatically—complete with optional bPainCausing toggles for trap switches.",
    "whenToUse": "Place APainCausingVolume in levels for lava, acid, radiation zones, fire pits, or electrified floors that can be toggled on/off by switches.",
    "properties": [
      {
        "name": "bPainCausing",
        "type": "uint32",
        "desc": "Master switch enabling or disabling damage dealing (toggleable at runtime for traps)."
      },
      {
        "name": "DamagePerSec",
        "type": "float",
        "desc": "Damage dealt per second to overlapping actors (scaled by PainInterval)."
      },
      {
        "name": "DamageType",
        "type": "TSubclassOf<UDamageType>",
        "desc": "UDamageType subclass passed into TakeDamage (e.g. UFireDamageType)."
      },
      {
        "name": "PainInterval",
        "type": "float",
        "desc": "Seconds between periodic damage ticks (default 1.0s)."
      }
    ],
    "lifecycle": [
      {
        "name": "CausePainTo(AActor* Other)",
        "desc": "Deals one tick of DamagePerSec * PainInterval damage to Other."
      },
      {
        "name": "PainTimer()",
        "desc": "Repeating server timer applying pain to every overlapping actor."
      }
    ],
    "functions": [
      {
        "name": "CausePainTo",
        "signature": "virtual void CausePainTo(AActor* Other)",
        "summary": "Applies one interval of typed damage to an actor inside the volume; override to apply a GAS GameplayEffect instead of legacy TakeDamage.",
        "params": [
          [
            "Other",
            "Overlapping actor receiving hazard damage."
          ]
        ],
        "blueprint": "N/A (C++ override for GAS integration)",
        "gotcha": "Override CausePainTo() in a small project subclass if your game uses GAS GameplayEffects for damage so lava and acid trigger hit-reacts and shields properly.",
        "snippetTitle": "Override CausePainTo to apply a GAS hazard GameplayEffect",
        "snippet": "void AMyHazardVolume::CausePainTo(AActor* Other)\n{\n    if (UAbilitySystemComponent* ASC = UAbilitySystemBlueprintLibrary::GetAbilitySystemComponent(Other))\n    {\n        FGameplayEffectContextHandle Ctx = ASC->MakeEffectContext();\n        Ctx.AddSourceObject(this);\n        ASC->ApplyGameplayEffectToSelf(HazardEffectClass.GetDefaultObject(), 1.0f, Ctx);\n    }\n}"
      },
      {
        "name": "ActorEnteredVolume",
        "signature": "virtual void ActorEnteredVolume(AActor* Other) override",
        "summary": "Deals immediate entry pain when bEntryPain is true and starts the repeating PainTimer on the server.",
        "params": [
          [
            "Other",
            "Actor entering the hazard."
          ]
        ],
        "blueprint": "Event Actor Entered Volume",
        "gotcha": "Set bEntryPain = true for instant-punish hazards like spikes or lava so players cannot bunny-hop across them between 1-second PainInterval ticks.",
        "snippetTitle": "Configure a lava hazard volume in C++",
        "snippet": "LavaVolume->bPainCausing = true;\nLavaVolume->bEntryPain = true;\nLavaVolume->DamagePerSec = 40.0f;\nLavaVolume->PainInterval = 0.5f;\nLavaVolume->DamageType = UFireDamageType::StaticClass();"
      },
      {
        "name": "PainTimer",
        "signature": "virtual void PainTimer()",
        "summary": "Periodic server callback that iterates overlapping actors and calls CausePainTo() on each.",
        "params": [],
        "blueprint": "Internal repeating timer",
        "gotcha": "PainTimer automatically clears itself when no actors remain inside the volume, so idle hazard volumes cost zero CPU.",
        "snippetTitle": "Toggle an electric floor trap on or off from a wall switch",
        "snippet": "void AElectricTrapSwitch::ToggleTrap(bool bActive)\n{\n    if (ElectricVolume)\n    {\n        ElectricVolume->bPainCausing = bActive;\n    }\n}"
      },
      {
        "name": "Reset",
        "signature": "virtual void Reset() override",
        "summary": "Restores bPainCausing to its initial level-load value (BACKUP_bPainCausing) when a round resets.",
        "params": [],
        "blueprint": "Reset",
        "gotcha": "Call Reset() during round restarts so traps that players disabled in Round 1 re-arm cleanly in Round 2.",
        "snippetTitle": "Re-arm all pain volumes when resetting a round",
        "snippet": "for (TActorIterator<APainCausingVolume> It(GetWorld()); It; ++It)\n{\n    It->Reset();\n}"
      }
    ]
  },
  {
    "name": "ATriggerVolume",
    "category": "Match Flow, Volumes, Cameras & Platforms",
    "categoryId": "world-volumes-match",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/TriggerVolume.h",
    "kind": "AActor class",
    "inherits": [
      "AVolume",
      "ABrush",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Arbitrary-shape BSP brush trigger zone for irregular room boundaries, boss arenas, cutscene entrances, and checkpoint corridors.",
    "overview": "While ATriggerBox is limited to a rectangular box, ATriggerVolume inherits from AVolume/ABrush so level designers can sculpt L-shaped rooms, polygonal boss arenas, or curved corridors using brush geometry. It exposes standard OnActorBeginOverlap and OnActorEndOverlap delegates with zero rendering cost.",
    "whenToUse": "Use ATriggerVolume whenever a trigger zone needs a custom non-box shape (polygonal arenas, curved hallways, irregular stealth zones) authored directly in the level viewport.",
    "properties": [
      {
        "name": "BrushComponent",
        "type": "TObjectPtr<UBrushComponent>",
        "desc": "Convex/brush collision component defining the trigger's exact shape."
      }
    ],
    "lifecycle": [
      {
        "name": "NotifyActorBeginOverlap(AActor* OtherActor)",
        "desc": "Fires when an overlapping actor enters the custom brush volume."
      },
      {
        "name": "NotifyActorEndOverlap(AActor* OtherActor)",
        "desc": "Fires when an overlapping actor exits the brush volume."
      }
    ],
    "functions": [
      {
        "name": "NotifyActorBeginOverlap",
        "signature": "virtual void NotifyActorBeginOverlap(AActor* OtherActor) override",
        "summary": "Called when an actor enters the trigger volume's custom brush shape.",
        "params": [
          [
            "OtherActor",
            "Actor that just overlapped the volume."
          ]
        ],
        "blueprint": "Event ActorBeginOverlap",
        "gotcha": "Filter OtherActor (e.g. Cast<AMyPlayerCharacter>(OtherActor)) so stray projectiles or physics debris do not accidentally trigger boss cutscenes.",
        "snippetTitle": "Start a boss encounter when a player enters a custom arena volume",
        "snippet": "void ABossArenaTrigger::NotifyActorBeginOverlap(AActor* OtherActor)\n{\n    Super::NotifyActorBeginOverlap(OtherActor);\n    if (HasAuthority() && !bTriggered && Cast<AMyHeroCharacter>(OtherActor))\n    {\n        bTriggered = true;\n        OnPlayerEnteredArena.Broadcast(OtherActor);\n    }\n}"
      },
      {
        "name": "EncompassesPoint",
        "signature": "bool EncompassesPoint(FVector Point, float SphereRadius = 0.0f, float* OutDistanceToPoint = nullptr) const",
        "summary": "Checks whether an arbitrary world-space point (or sphere) lies inside the volume's brush geometry without requiring overlap events.",
        "params": [
          [
            "Point",
            "World-space coordinate to test."
          ],
          [
            "SphereRadius",
            "Optional radius to expand the point test."
          ],
          [
            "OutDistanceToPoint",
            "Optional output distance from the surface if outside."
          ]
        ],
        "blueprint": "Encompasses Point",
        "gotcha": "EncompassesPoint() works even for actors with GenerateOverlapEvents disabled—great for checking whether a spawn point or AI waypoint is inside a safe zone.",
        "snippetTitle": "Check if a proposed enemy spawn point falls inside a player safe zone",
        "snippet": "if (SafeZoneVolume && SafeZoneVolume->EncompassesPoint(CandidateSpawnLoc))\n{\n    return false; // Do not spawn enemies inside the safe zone\n}"
      },
      {
        "name": "GetOverlappingActors",
        "signature": "void GetOverlappingActors(TArray<AActor*>& OverlappingActors, TSubclassOf<AActor> ClassFilter = nullptr) const",
        "summary": "Returns all actors currently inside the trigger volume, optionally filtered by class.",
        "params": [
          [
            "OverlappingActors",
            "Output array populated with currently overlapping actors."
          ],
          [
            "ClassFilter",
            "Optional actor subclass filter (e.g. ACharacter::StaticClass())."
          ]
        ],
        "blueprint": "Get Overlapping Actors",
        "gotcha": "Great for 'wait until all co-op players are inside the extraction zone' checks.",
        "snippetTitle": "Check if all alive players are standing inside an extraction zone",
        "snippet": "TArray<AActor*> PlayersInZone;\nExtractionTrigger->GetOverlappingActors(PlayersInZone, AMyHeroCharacter::StaticClass());\nconst bool bAllPlayersReady = (PlayersInZone.Num() >= ExpectedPlayerCount);"
      },
      {
        "name": "SetActorEnableCollision",
        "signature": "void SetActorEnableCollision(bool bNewActorEnableCollision)",
        "summary": "Enables or disables the trigger volume at runtime (for example turning off a one-shot story trigger after it fires).",
        "params": [
          [
            "bNewActorEnableCollision",
            "True to enable overlaps, false to disable."
          ]
        ],
        "blueprint": "Set Actor Enable Collision",
        "gotcha": "Disabling collision on completed one-shot triggers prevents unnecessary overlap checks for the rest of the match.",
        "snippetTitle": "Disable a one-shot checkpoint trigger after activation",
        "snippet": "CheckpointTrigger->SetActorEnableCollision(false);"
      }
    ]
  },
  {
    "name": "ABlockingVolume",
    "category": "Match Flow, Volumes, Cameras & Platforms",
    "categoryId": "world-volumes-match",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/BlockingVolume.h",
    "kind": "AActor class",
    "inherits": [
      "AVolume",
      "ABrush",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Invisible solid collision brush used for arena walls, cliff boundaries, boss fog gates, and smoothing jagged decorative geometry.",
    "overview": "ABlockingVolume creates an invisible, zero-render-cost solid barrier with custom collision presets. Level designers use it to keep players inside playable map bounds, prevent characters from getting snagged on detailed trim meshes, or toggle boss arena gates open and closed during encounters.",
    "whenToUse": "Use ABlockingVolume for invisible playable boundaries, smooth wall colliders over detailed art, and toggleable arena gates or locked corridors.",
    "properties": [
      {
        "name": "BrushComponent",
        "type": "TObjectPtr<UBrushComponent>",
        "desc": "Solid collision brush blocking configured object channels."
      }
    ],
    "lifecycle": [
      {
        "name": "PostLoad()",
        "desc": "Initializes collision profile on the brush component."
      }
    ],
    "functions": [
      {
        "name": "SetActorEnableCollision",
        "signature": "void SetActorEnableCollision(bool bNewActorEnableCollision)",
        "summary": "Enables or disables the invisible barrier at runtime—for example sealing a boss arena when the fight begins and opening it on victory.",
        "params": [
          [
            "bNewActorEnableCollision",
            "True to block passage, false to allow actors through."
          ]
        ],
        "blueprint": "Set Actor Enable Collision",
        "gotcha": "If your BlockingVolume affects AI navigation, make sure its BrushComponent has bCanEverAffectNavigation = true and RecastNavMesh uses Dynamic runtime generation.",
        "snippetTitle": "Seal and unseal a boss arena barrier dynamically",
        "snippet": "void ABossEncounterManager::SetArenaSealed(bool bSealed)\n{\n    if (ArenaGateBlocker)\n    {\n        ArenaGateBlocker->SetActorEnableCollision(bSealed);\n    }\n}"
      },
      {
        "name": "GetBrushComponent",
        "signature": "UBrushComponent* GetBrushComponent() const",
        "summary": "Returns the underlying UBrushComponent so you can adjust collision channels (e.g. block Pawns while allowing Projectiles and Camera rays through).",
        "params": [],
        "blueprint": "Get Brush Component",
        "gotcha": "Set ECC_Camera to ECR_Ignore on invisible boundary walls so third-person spring-arm cameras do not zoom awkwardly into the player's back!",
        "snippetTitle": "Block players while letting bullets and camera traces pass through",
        "snippet": "if (UBrushComponent* Brush = BarrierVolume->GetBrushComponent())\n{\n    Brush->SetCollisionResponseToChannel(ECC_Pawn, ECR_Block);\n    Brush->SetCollisionResponseToChannel(ECC_Visibility, ECR_Ignore);\n    Brush->SetCollisionResponseToChannel(ECC_Camera, ECR_Ignore);\n}"
      },
      {
        "name": "SetCollisionProfileName",
        "signature": "void UPrimitiveComponent::SetCollisionProfileName(FName InCollisionProfileName, bool bUpdateOverlaps = true)",
        "summary": "Swaps the brush's entire collision preset (e.g. BlockAll, InvisibleWall, NoCollision) in one call.",
        "params": [
          [
            "InCollisionProfileName",
            "Named collision profile from Project Settings."
          ],
          [
            "bUpdateOverlaps",
            "Whether to immediately refresh overlaps."
          ]
        ],
        "blueprint": "Set Collision Profile Name",
        "gotcha": "Using Unreal's built-in 'InvisibleWall' profile blocks Pawns and PhysicsBodies while ignoring Visibility/Camera traces out of the box.",
        "snippetTitle": "Switch a blocking volume to the InvisibleWall collision preset",
        "snippet": "BarrierVolume->GetBrushComponent()->SetCollisionProfileName(FName(\"InvisibleWall\"));"
      },
      {
        "name": "EncompassesPoint",
        "signature": "bool EncompassesPoint(FVector Point, float SphereRadius = 0.0f, float* OutDistanceToPoint = nullptr) const",
        "summary": "Tests if a world location lies inside the blocking volume—handy for validating blink/teleport destinations.",
        "params": [
          [
            "Point",
            "Candidate teleport destination."
          ],
          [
            "SphereRadius",
            "Character capsule radius to test."
          ]
        ],
        "blueprint": "Encompasses Point",
        "gotcha": "Always validate blink/dash targets against level boundaries and blocking volumes so players cannot teleport out of bounds.",
        "snippetTitle": "Reject a blink teleport target inside a blocking boundary",
        "snippet": "if (BoundaryBlocker->EncompassesPoint(TeleportTarget, 42.0f))\n{\n    return false;\n}"
      }
    ]
  },
  {
    "name": "UCameraModifier",
    "category": "Match Flow, Volumes, Cameras & Platforms",
    "categoryId": "world-volumes-match",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Camera/CameraModifier.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UCameraModifier_CameraShake"
    ],
    "oneLiner": "Composable camera post-processor attached to APlayerCameraManager for procedural recoil, sprint FOV kick, wall lean, lock-on framing, and damage vignettes.",
    "overview": "UCameraModifier runs in priority order inside APlayerCameraManager every frame after the active camera computes its base view. It can smoothly blend in and out (AlphaInTime / AlphaOutTime) to offset camera location, rotation, FOV, and post-process settings—making it the cleanest way to layer sprint FOV boosts, weapon recoil kick, or low-health desaturation without fighting your SpringArm.",
    "whenToUse": "Subclass UCameraModifier for layered camera effects (ADS FOV zoom, sprint FOV kick, procedural recoil, hit-flinch tilt, low-health post-process vignette).",
    "properties": [
      {
        "name": "Priority",
        "type": "uint8",
        "desc": "Execution order (0 runs first, 255 runs last)."
      },
      {
        "name": "AlphaInTime",
        "type": "float",
        "desc": "Seconds to blend smoothly from 0 to 1 when enabled."
      },
      {
        "name": "AlphaOutTime",
        "type": "float",
        "desc": "Seconds to blend smoothly from 1 back to 0 when disabled."
      },
      {
        "name": "Alpha",
        "type": "float",
        "desc": "Current active blend weight (0.0 to 1.0)."
      }
    ],
    "lifecycle": [
      {
        "name": "AddedToCamera(APlayerCameraManager* Camera)",
        "desc": "Called once when registered via PlayerCameraManager->AddNewCameraModifier()."
      },
      {
        "name": "ModifyCamera(float DeltaTime, FVector ViewLocation, FRotator ViewRotation, float FOV, FVector& NewViewLocation, FRotator& NewViewRotation, float& NewFOV)",
        "desc": "Applies blended camera transform and FOV adjustments each frame."
      }
    ],
    "functions": [
      {
        "name": "ModifyCamera",
        "signature": "virtual void ModifyCamera(float DeltaTime, FVector ViewLocation, FRotator ViewRotation, float FOV, FVector& NewViewLocation, FRotator& NewViewRotation, float& NewFOV)",
        "summary": "Adjusts the final camera location, rotation, and FOV every frame scaled by Alpha.",
        "params": [
          [
            "DeltaTime",
            "Frame delta time in seconds."
          ],
          [
            "ViewLocation",
            "Input camera world location."
          ],
          [
            "ViewRotation",
            "Input camera world rotation."
          ],
          [
            "FOV",
            "Input horizontal field of view in degrees."
          ],
          [
            "NewViewLocation",
            "Output modified location."
          ],
          [
            "NewViewRotation",
            "Output modified rotation."
          ],
          [
            "NewFOV",
            "Output modified FOV."
          ]
        ],
        "blueprint": "Blueprint Modify Camera",
        "gotcha": "Always multiply your offset by Alpha (the automatic blend weight) so EnableModifier() and DisableModifier() glide smoothly instead of snapping!",
        "snippetTitle": "Add a smooth +12 degree sprint FOV kick in a custom UCameraModifier",
        "snippet": "void USprintFOVModifier::ModifyCamera(float DeltaTime, FVector ViewLocation, FRotator ViewRotation, float FOV, FVector& NewViewLocation, FRotator& NewViewRotation, float& NewFOV)\n{\n    Super::ModifyCamera(DeltaTime, ViewLocation, ViewRotation, FOV, NewViewLocation, NewViewRotation, NewFOV);\n    NewFOV = FOV + (SprintFOVBoost * Alpha);\n}"
      },
      {
        "name": "ModifyPostProcess",
        "signature": "virtual void ModifyPostProcess(float DeltaTime, float& PostProcessBlendWeight, FPostProcessSettings& PostProcessSettings)",
        "summary": "Blends dynamic post-process overrides (vignette, chromatic aberration, saturation) directly onto the player's camera view.",
        "params": [
          [
            "DeltaTime",
            "Frame delta time."
          ],
          [
            "PostProcessBlendWeight",
            "Output blend weight (typically set to Alpha)."
          ],
          [
            "PostProcessSettings",
            "Output post-process struct with bOverride_* flags enabled."
          ]
        ],
        "blueprint": "Blueprint Modify Post Process",
        "gotcha": "Remember to set the matching bOverride_* boolean (e.g. bOverride_VignetteIntensity = true) or the post-process setting is ignored.",
        "snippetTitle": "Apply a red/dark vignette while low on health",
        "snippet": "void ULowHealthCameraModifier::ModifyPostProcess(float DeltaTime, float& PostProcessBlendWeight, FPostProcessSettings& PostProcessSettings)\n{\n    PostProcessBlendWeight = Alpha;\n    PostProcessSettings.bOverride_VignetteIntensity = true;\n    PostProcessSettings.VignetteIntensity = 0.85f;\n}"
      },
      {
        "name": "EnableModifier",
        "signature": "virtual void EnableModifier()",
        "summary": "Activates the modifier and smoothly blends Alpha from 0 to 1 over AlphaInTime seconds.",
        "params": [],
        "blueprint": "Enable Modifier",
        "gotcha": "Register your modifier once via PlayerCameraManager->AddNewCameraModifier(USprintFOVModifier::StaticClass()) and toggle it with EnableModifier() / DisableModifier().",
        "snippetTitle": "Register and toggle a sprint FOV modifier on APlayerCameraManager",
        "snippet": "if (APlayerCameraManager* CamMgr = PC->PlayerCameraManager)\n{\n    USprintFOVModifier* Mod = Cast<USprintFOVModifier>(CamMgr->AddNewCameraModifier(USprintFOVModifier::StaticClass()));\n    if (Mod) { Mod->EnableModifier(); }\n}"
      },
      {
        "name": "DisableModifier",
        "signature": "virtual void DisableModifier(bool bImmediate = false)",
        "summary": "Deactivates the modifier, blending Alpha back to 0 over AlphaOutTime (or immediately if bImmediate is true).",
        "params": [
          [
            "bImmediate",
            "True to snap Alpha to 0 instantly; false to blend out smoothly."
          ]
        ],
        "blueprint": "Disable Modifier",
        "gotcha": "Pass bImmediate = true when cutting to a cinematic camera so residual gameplay FOV or tilt does not bleed into the cutscene.",
        "snippetTitle": "Smoothly blend out sprint FOV when the player stops sprinting",
        "snippet": "if (SprintFOVMod)\n{\n    SprintFOVMod->DisableModifier(false);\n}"
      }
    ]
  },
  {
    "name": "UInterpToMovementComponent",
    "category": "Match Flow, Volumes, Cameras & Platforms",
    "categoryId": "world-volumes-match",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/InterpToMovementComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UMovementComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Zero-boilerplate waypoint mover for moving platforms, elevators, sliding doors, and patrolling hazards with OneShot, PingPong, and Loop modes.",
    "overview": "UInterpToMovementComponent moves an actor smoothly through an array of FInterpControlPoint waypoints over a configured Duration—supporting PingPong (elevators and platforms), Loop_Reset, OneShot, and OneShot_Reverse with swept collision checks and OnInterpToReverse / OnInterpToStop delegates.",
    "whenToUse": "Attach UInterpToMovementComponent to moving platforms, elevators, sliding sci-fi doors, swinging pistons, or moving shooting-range targets without writing manual Tick interpolation.",
    "properties": [
      {
        "name": "Duration",
        "type": "float",
        "desc": "Total seconds to traverse the entire ControlPoints path."
      },
      {
        "name": "BehaviourType",
        "type": "EInterpToBehaviourType",
        "desc": "Playback mode: OneShot, OneShot_Reverse, Loop_Reset, or PingPong."
      },
      {
        "name": "ControlPoints",
        "type": "TArray<FInterpControlPoint>",
        "desc": "Ordered waypoint list (relative or world-space positions)."
      },
      {
        "name": "bPauseOnImpact",
        "type": "uint8",
        "desc": "Pauses movement if the platform hits a blocking obstacle."
      }
    ],
    "lifecycle": [
      {
        "name": "FinaliseControlPoints()",
        "desc": "Converts relative control points to world space and computes path segment times."
      }
    ],
    "functions": [
      {
        "name": "AddControlPointPosition",
        "signature": "void AddControlPointPosition(FVector Pos, bool bPositionIsRelative = true)",
        "summary": "Appends a waypoint to the movement path (relative to the actor's starting location by default).",
        "params": [
          [
            "Pos",
            "Waypoint offset (if relative) or world coordinate."
          ],
          [
            "bPositionIsRelative",
            "True to interpret Pos relative to the actor's spawn transform."
          ]
        ],
        "blueprint": "Add Control Point Position",
        "gotcha": "After modifying ControlPoints at runtime, call FinaliseControlPoints() so the component recalculates total path distance and segment timing.",
        "snippetTitle": "Configure a PingPong vertical elevator platform in C++",
        "snippet": "ElevatorMover->Duration = 4.0f;\nElevatorMover->BehaviourType = EInterpToBehaviourType::PingPong;\nElevatorMover->AddControlPointPosition(FVector::ZeroVector, true);\nElevatorMover->AddControlPointPosition(FVector(0.0f, 0.0f, 600.0f), true);\nElevatorMover->FinaliseControlPoints();"
      },
      {
        "name": "RestartMovement",
        "signature": "void RestartMovement(float InitialDirection = 1.0f)",
        "summary": "Restarts movement along the control points from the beginning (1.0f) or in reverse (-1.0f)—ideal for triggered sliding doors.",
        "params": [
          [
            "InitialDirection",
            "1.0f to move forward through waypoints; -1.0f to move backward."
          ]
        ],
        "blueprint": "Restart Movement",
        "gotcha": "Call RestartMovement() when re-triggering a OneShot door or elevator after it reaches its destination.",
        "snippetTitle": "Open or close a OneShot sliding door via RestartMovement",
        "snippet": "void ASlidingDoor::SetDoorOpen(bool bOpen)\n{\n    DoorMover->RestartMovement(bOpen ? 1.0f : -1.0f);\n}"
      },
      {
        "name": "StopSimulating",
        "signature": "virtual void StopSimulating(const FHitResult& HitResult)",
        "summary": "Halts interpolation cleanly and fires OnInterpToStop.",
        "params": [
          [
            "HitResult",
            "Hit result context (pass FHitResult() for manual stops)."
          ]
        ],
        "blueprint": "Stop Simulating",
        "gotcha": "Bind OnInterpToReverse to play an elevator chime or brief door-hold pause at each floor.",
        "snippetTitle": "Bind a delegate when a moving platform reverses at an endpoint",
        "snippet": "ElevatorMover->OnInterpToReverse.AddDynamic(this, &AMovingPlatform::OnPlatformReversed);"
      },
      {
        "name": "ResetControlPoints",
        "signature": "void ResetControlPoints()",
        "summary": "Clears all waypoints so you can build a brand-new runtime path before calling FinaliseControlPoints().",
        "params": [],
        "blueprint": "Reset Control Points",
        "gotcha": "Make sure the platform's root StaticMeshComponent has Mobility = EComponentMobility::Movable or it will refuse to move at runtime!",
        "snippetTitle": "Re-target a moving platform to a new destination dynamically",
        "snippet": "PlatformMover->ResetControlPoints();\nPlatformMover->AddControlPointPosition(GetActorLocation(), false);\nPlatformMover->AddControlPointPosition(NewTargetLocation, false);\nPlatformMover->FinaliseControlPoints();\nPlatformMover->RestartMovement(1.0f);"
      }
    ]
  }
];
