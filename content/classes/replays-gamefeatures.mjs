// Wave 7 — Replays, Game Features & Streaming (8 classes)
export const REPLAYS_GAMEFEATURES = [
  {
    "name": "UDemoNetDriver",
    "category": "Replays, Game Features & Streaming",
    "categoryId": "replays-gamefeatures",
    "accent": "cyan",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/DemoNetDriver.h",
    "kind": "UNetDriver class",
    "inherits": [
      "UNetDriver",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Specialized network driver that records and plays back Unreal Engine replays by capturing replicated actor state and RPCs over time.",
    "overview": "UDemoNetDriver powers Unreal's built-in kill-cam, spectator replay, and match-review recording system. Because it hooks directly into Unreal's replication pipeline, any actor or property that replicates cleanly in multiplayer automatically records and scrubs in replays with minimal extra work.",
    "whenToUse": "Use UDemoNetDriver when you need fine-grained replay control beyond UReplaySubsystem, such as custom checkpoint scrubbing, playback speed curves, or reading replay time and total duration.",
    "properties": [],
    "lifecycle": [
      {
        "name": "InitListen / InitConnect",
        "desc": "Initializes the driver for recording a new replay stream or opening an existing replay for playback."
      },
      {
        "name": "GotoTimeInSeconds(float Time)",
        "desc": "Jumps to a timestamp using the nearest saved checkpoint and fast-forwards replicated deltas."
      }
    ],
    "functions": [
      {
        "name": "GotoTimeInSeconds",
        "signature": "void GotoTimeInSeconds(const float TimeInSeconds, const FOnGotoTimeDelegate& InOnGotoTimeDelegate = FOnGotoTimeDelegate())",
        "summary": "Scrubs an active replay to a target timestamp in seconds and fires a callback when the checkpoint seek completes.",
        "params": [
          [
            "TimeInSeconds",
            "Target playback time in seconds from the start of the replay."
          ],
          [
            "InOnGotoTimeDelegate",
            "Optional delegate invoked once the seek finishes."
          ]
        ],
        "blueprint": "C++ only (wrap in a BlueprintFunctionLibrary for replay UI timelines)",
        "gotcha": "Scrubbing triggers a checkpoint reload that destroys and recreates dynamic actors; rebind HUD or camera references inside the completion delegate.",
        "snippetTitle": "Scrub a match replay timeline to a highlight timestamp",
        "snippet": "if (UDemoNetDriver* DemoDriver = GetWorld()->GetDemoNetDriver())\n{\n    DemoDriver->GotoTimeInSeconds(42.5f, FOnGotoTimeDelegate::CreateWeakLambda(this, [this](bool bWasSuccessful)\n    {\n        if (bWasSuccessful)\n        {\n            RefreshReplayTimelineHUD();\n        }\n    }));\n}"
      },
      {
        "name": "GetDemoCurrentTime",
        "signature": "float GetDemoCurrentTime() const",
        "summary": "Returns the current playback or recording timestamp of the replay stream in seconds.",
        "params": [],
        "blueprint": "C++ only (or UReplaySubsystem::GetReplayCurrentTime)",
        "gotcha": "Check IsPlaying() before driving a scrub bar so you do not display live recording time as a playback position.",
        "snippetTitle": "Update a replay progress slider each frame",
        "snippet": "if (UDemoNetDriver* DemoDriver = GetWorld()->GetDemoNetDriver())\n{\n    const float Current = DemoDriver->GetDemoCurrentTime();\n    const float Total = DemoDriver->GetDemoTotalTime();\n    const float Alpha = (Total > 0.f) ? (Current / Total) : 0.f;\n    TimelineSlider->SetValue(Alpha);\n}"
      },
      {
        "name": "GetDemoTotalTime",
        "signature": "float GetDemoTotalTime() const",
        "summary": "Returns the total recorded length of the currently loaded replay in seconds.",
        "params": [],
        "blueprint": "C++ only (or UReplaySubsystem::GetReplayTotalTime)",
        "gotcha": "During live streaming replays, total time grows continuously as new packets arrive.",
        "snippetTitle": "Format current and total replay timestamps for a HUD label",
        "snippet": "if (UDemoNetDriver* DemoDriver = GetWorld()->GetDemoNetDriver())\n{\n    const FTimespan Cur = FTimespan::FromSeconds(DemoDriver->GetDemoCurrentTime());\n    const FTimespan Tot = FTimespan::FromSeconds(DemoDriver->GetDemoTotalTime());\n    TimeLabel->SetText(FText::FromString(FString::Printf(TEXT(\"%02d:%02d / %02d:%02d\"), Cur.GetMinutes(), Cur.GetSeconds(), Tot.GetMinutes(), Tot.GetSeconds())));\n}"
      },
      {
        "name": "AddEvent",
        "signature": "void AddEvent(const FString& Group, const FString& Meta, const TArray<uint8>& Data)",
        "summary": "Embeds a searchable bookmark event (such as a kill, goal, or boss phase) into the active replay stream.",
        "params": [
          [
            "Group",
            "Logical event category such as Eliminations or Goals."
          ],
          [
            "Meta",
            "Short metadata string describing the event."
          ],
          [
            "Data",
            "Optional binary payload serialized alongside the timestamp."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Only call AddEvent while IsRecording() is true; calls during playback are ignored.",
        "snippetTitle": "Record a boss elimination highlight marker in a replay",
        "snippet": "if (UDemoNetDriver* DemoDriver = GetWorld()->GetDemoNetDriver(); DemoDriver && DemoDriver->IsRecording())\n{\n    TArray<uint8> Payload;\n    DemoDriver->AddEvent(TEXT(\"Highlights\"), TEXT(\"BossDefeated\"), Payload);\n}"
      }
    ]
  },
  {
    "name": "UReplaySubsystem",
    "category": "Replays, Game Features & Streaming",
    "categoryId": "replays-gamefeatures",
    "accent": "cyan",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "ReplaySubsystem.h",
    "kind": "UGameInstanceSubsystem class",
    "inherits": [
      "UGameInstanceSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "High-level GameInstance subsystem for starting, stopping, playing, and inspecting match replays without manually wiring DemoNetDriver.",
    "overview": "UReplaySubsystem is the recommended entry point in UE 5.9 for recording and playing back game replays. It lives on UGameInstance so replay state cleanly survives level transitions, and it exposes simple methods for recording matches, requesting checkpoints, and querying playback state.",
    "whenToUse": "Use UReplaySubsystem whenever you want kill-cams, match theaters, or QA bug-repro recordings with clean C++ lifecycle management.",
    "properties": [],
    "lifecycle": [
      {
        "name": "RecordReplay(...)",
        "desc": "Begins writing the current world's replicated network stream to disk or a replay streamer."
      },
      {
        "name": "StopReplay()",
        "desc": "Ends active recording or playback and flushes the replay archive."
      }
    ],
    "functions": [
      {
        "name": "RecordReplay",
        "signature": "void RecordReplay(const FString& Name, const FString& FriendlyName, const TArray<FString>& AdditionalOptions, TSharedPtr<IAnalyticsProvider> AnalyticsProvider = nullptr)",
        "summary": "Starts recording a new replay using the active game world.",
        "params": [
          [
            "Name",
            "Unique storage identifier or filename for the replay."
          ],
          [
            "FriendlyName",
            "Human-readable title shown in a replay browser UI."
          ],
          [
            "AdditionalOptions",
            "Optional URL-style options such as ReplayStreamerOverride."
          ],
          [
            "AnalyticsProvider",
            "Optional analytics provider for replay telemetry."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Set bLoadDefaultMapOnStop to true if you want StopReplay() to return players cleanly to the main menu.",
        "snippetTitle": "Start recording a competitive match replay",
        "snippet": "if (UReplaySubsystem* Replays = GetGameInstance()->GetSubsystem<UReplaySubsystem>())\n{\n    const FString SlotName = FString::Printf(TEXT(\"Match_%s\"), *FDateTime::Now().ToString());\n    Replays->RecordReplay(SlotName, TEXT(\"Ranked Arena Match\"), {});\n}"
      },
      {
        "name": "PlayReplay",
        "signature": "void PlayReplay(const FString& Name, UWorld* WorldOverride = nullptr, const TArray<FString>& AdditionalOptions = TArray<FString>())",
        "summary": "Loads and begins playing a previously recorded replay by name.",
        "params": [
          [
            "Name",
            "Identifier of the recorded replay to play back."
          ],
          [
            "WorldOverride",
            "Optional target world; defaults to the GameInstance world."
          ],
          [
            "AdditionalOptions",
            "Optional playback options such as DemoSkipTime."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "PlayReplay triggers a map load for the recorded level, so clear any transient UI widgets before calling it.",
        "snippetTitle": "Launch playback of a saved replay from the theater menu",
        "snippet": "if (UReplaySubsystem* Replays = GetGameInstance()->GetSubsystem<UReplaySubsystem>())\n{\n    Replays->PlayReplay(SelectedReplayId);\n}"
      },
      {
        "name": "StopReplay",
        "signature": "void StopReplay()",
        "summary": "Stops the active replay recording or exits replay playback.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Always call StopReplay() before shutting down a match cleanly so the final replay header and index are flushed to disk.",
        "snippetTitle": "Stop recording when the match concludes",
        "snippet": "if (UReplaySubsystem* Replays = GetGameInstance()->GetSubsystem<UReplaySubsystem>())\n{\n    if (Replays->IsRecording() || Replays->IsPlaying())\n    {\n        Replays->StopReplay();\n    }\n}"
      },
      {
        "name": "RequestCheckpoint",
        "signature": "void RequestCheckpoint()",
        "summary": "Requests an immediate full-state replay checkpoint so future scrubbing to this moment is fast.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Avoid spamming RequestCheckpoint every frame; trigger it at round starts or major combat milestones.",
        "snippetTitle": "Drop a replay checkpoint at the start of every round",
        "snippet": "if (UReplaySubsystem* Replays = GetGameInstance()->GetSubsystem<UReplaySubsystem>())\n{\n    if (Replays->IsRecording())\n    {\n        Replays->RequestCheckpoint();\n    }\n}"
      }
    ]
  },
  {
    "name": "UGameFeaturesSubsystem",
    "category": "Replays, Game Features & Streaming",
    "categoryId": "replays-gamefeatures",
    "accent": "cyan",
    "module": "GameFeatures",
    "buildCs": "GameFeatures",
    "include": "GameFeaturesSubsystem.h",
    "kind": "UEngineSubsystem class",
    "inherits": [
      "UEngineSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Engine subsystem that loads, activates, deactivates, and unloads modular Game Feature Plugins at runtime.",
    "overview": "UGameFeaturesSubsystem is the backbone of Unreal's modular plugin architecture (used extensively in Lyra). Instead of baking every game mode, seasonal event, or weapon pack into the base game, you package features as self-contained Game Feature Plugins and toggle them cleanly through this subsystem.",
    "whenToUse": "Use UGameFeaturesSubsystem when loading DLC packs, toggling game modes, or hot-activating modular gameplay features at runtime.",
    "properties": [],
    "lifecycle": [
      {
        "name": "LoadAndActivateGameFeaturePlugin(...)",
        "desc": "Mounts the plugin, loads its GameFeatureData asset, and executes all its UGameFeatureAction entries."
      },
      {
        "name": "DeactivateGameFeaturePlugin(...)",
        "desc": "Reverses all actions (removing injected components, input mappings, and abilities) cleanly."
      }
    ],
    "functions": [
      {
        "name": "GetPluginURLByName",
        "signature": "bool GetPluginURLByName(const FString& PluginName, FString& OutPluginURL) const",
        "summary": "Resolves a Game Feature Plugin's short name to the canonical plugin URL required by load and activate calls.",
        "params": [
          [
            "PluginName",
            "Name of the plugin folder and .uplugin descriptor."
          ],
          [
            "OutPluginURL",
            "Receives the resolved plugin URL string if found."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Never hardcode file paths as plugin URLs; always resolve via GetPluginURLByName so packaged builds and editor PIE both work.",
        "snippetTitle": "Resolve a Game Feature Plugin URL before activating it",
        "snippet": "UGameFeaturesSubsystem& GF = UGameFeaturesSubsystem::Get();\nFString PluginURL;\nif (GF.GetPluginURLByName(TEXT(\"CaptureTheFlagFeature\"), PluginURL))\n{\n    GF.LoadAndActivateGameFeaturePlugin(PluginURL, FGameFeaturePluginLoadComplete());\n}"
      },
      {
        "name": "LoadAndActivateGameFeaturePlugin",
        "signature": "void LoadAndActivateGameFeaturePlugin(const FString& PluginURL, const FGameFeaturePluginLoadComplete& CompleteDelegate)",
        "summary": "Asynchronously mounts, registers, loads, and activates a Game Feature Plugin and all its actions.",
        "params": [
          [
            "PluginURL",
            "Canonical plugin URL returned by GetPluginURLByName."
          ],
          [
            "CompleteDelegate",
            "Callback invoked with a UE::GameFeatures::FResult when activation finishes."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Activation is asynchronous because assets must stream in; wait for the completion delegate before spawning actors that depend on the feature.",
        "snippetTitle": "Load and activate a seasonal arena feature plugin",
        "snippet": "UGameFeaturesSubsystem::Get().LoadAndActivateGameFeaturePlugin(\n    PluginURL,\n    FGameFeaturePluginLoadComplete::CreateWeakLambda(this, [this](const UE::GameFeatures::FResult& Result)\n    {\n        if (Result.HasValue())\n        {\n            OnArenaFeatureReady();\n        }\n    }));"
      },
      {
        "name": "DeactivateGameFeaturePlugin",
        "signature": "void DeactivateGameFeaturePlugin(const FString& PluginURL, const FGameFeaturePluginDeactivateComplete& CompleteDelegate = FGameFeaturePluginDeactivateComplete())",
        "summary": "Deactivates an active Game Feature Plugin, reversing all of its registered GameFeatureActions without unloading its pak files.",
        "params": [
          [
            "PluginURL",
            "Plugin URL to deactivate."
          ],
          [
            "CompleteDelegate",
            "Optional callback triggered once deactivation finishes."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Use Deactivate when switching modes frequently; use UnloadGameFeaturePlugin only when you want to reclaim memory completely.",
        "snippetTitle": "Cleanly deactivate a game mode feature when returning to the lobby",
        "snippet": "FString PluginURL;\nif (UGameFeaturesSubsystem::Get().GetPluginURLByName(TEXT(\"CaptureTheFlagFeature\"), PluginURL))\n{\n    UGameFeaturesSubsystem::Get().DeactivateGameFeaturePlugin(PluginURL);\n}"
      },
      {
        "name": "IsGameFeaturePluginActive",
        "signature": "bool IsGameFeaturePluginActive(const FString& PluginURL, bool bCheckForActivating = false) const",
        "summary": "Returns true if the specified Game Feature Plugin is currently active (or optionally in the process of activating).",
        "params": [
          [
            "PluginURL",
            "Canonical plugin URL to query."
          ],
          [
            "bCheckForActivating",
            "When true, also returns true while activation is in progress."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Pass bCheckForActivating = true when guarding against duplicate activation requests triggered by rapid UI clicks.",
        "snippetTitle": "Check whether a feature plugin is already active before enabling UI",
        "snippet": "FString PluginURL;\nif (UGameFeaturesSubsystem::Get().GetPluginURLByName(TEXT(\"PhotoModeFeature\"), PluginURL))\n{\n    const bool bReady = UGameFeaturesSubsystem::Get().IsGameFeaturePluginActive(PluginURL);\n    PhotoModeButton->SetIsEnabled(bReady);\n}"
      }
    ]
  },
  {
    "name": "UGameFeatureData",
    "category": "Replays, Game Features & Streaming",
    "categoryId": "replays-gamefeatures",
    "accent": "cyan",
    "module": "GameFeatures",
    "buildCs": "GameFeatures",
    "include": "GameFeatureData.h",
    "kind": "UPrimaryDataAsset class",
    "inherits": [
      "UPrimaryDataAsset",
      "UDataAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Primary data asset at the root of every Game Feature Plugin that declares its actions and Asset Manager scan rules.",
    "overview": "Every Game Feature Plugin contains one UGameFeatureData asset named after the plugin. It holds the ordered array of UGameFeatureAction objects (such as Add Components, Add Input Mapping, or Add Abilities) and the primary asset rules that tell the Asset Manager what content to cook and scan when the plugin is active.",
    "whenToUse": "Use UGameFeatureData to inspect a plugin's configured actions or subclass it when your project needs custom metadata per Game Feature Plugin.",
    "properties": [],
    "lifecycle": [
      {
        "name": "GetActions()",
        "desc": "Returns the list of UGameFeatureAction instances executed when the plugin activates."
      },
      {
        "name": "GetPrimaryAssetTypesToScan()",
        "desc": "Returns Asset Manager scan rules bundled inside the plugin."
      }
    ],
    "functions": [
      {
        "name": "GetActions",
        "signature": "const TArray<UGameFeatureAction*>& GetActions() const",
        "summary": "Returns the array of GameFeatureAction objects configured on this Game Feature Data asset.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Always null-check elements when iterating GetActions() because designers can occasionally leave empty slots in the array.",
        "snippetTitle": "Inspect all actions registered on a GameFeatureData asset",
        "snippet": "for (const UGameFeatureAction* Action : FeatureData->GetActions())\n{\n    if (Action)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Feature action: %s\"), *Action->GetName());\n    }\n}"
      },
      {
        "name": "GetPrimaryAssetTypesToScan",
        "signature": "const TArray<FPrimaryAssetTypeInfo>& GetPrimaryAssetTypesToScan() const",
        "summary": "Returns the list of Primary Asset Type rules that the plugin registers with UAssetManager upon loading.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Remember to mark Directories in these rules relative to the plugin's Content root so packaging includes them.",
        "snippetTitle": "Log primary asset scan rules defined by a Game Feature Plugin",
        "snippet": "for (const FPrimaryAssetTypeInfo& Info : FeatureData->GetPrimaryAssetTypesToScan())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Scans primary asset type: %s\"), *Info.PrimaryAssetType.ToString());\n}"
      },
      {
        "name": "GetPluginName",
        "signature": "static void GetPluginName(const UGameFeatureData* GFD, FString& PluginName)",
        "summary": "Extracts the owning plugin name from a UGameFeatureData asset's package path.",
        "params": [
          [
            "GFD",
            "GameFeatureData asset to inspect."
          ],
          [
            "PluginName",
            "Output string receiving the owning plugin name."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The asset must reside inside a mounted plugin's Content folder; assets in /Game will not resolve to a plugin name.",
        "snippetTitle": "Resolve the owning plugin name for telemetry logging",
        "snippet": "FString OwningPlugin;\nUGameFeatureData::GetPluginName(FeatureData, OwningPlugin);\nUE_LOG(LogTemp, Log, TEXT(\"Loaded feature plugin: %s\"), *OwningPlugin);"
      },
      {
        "name": "GetPrimaryAssetId",
        "signature": "virtual FPrimaryAssetId GetPrimaryAssetId() const override",
        "summary": "Returns the Asset Manager PrimaryAssetId identifying this GameFeatureData asset.",
        "params": [],
        "blueprint": "Get Primary Asset Id",
        "gotcha": "Keep the GameFeatureData asset name identical to the plugin name so UGameFeaturesSubsystem locates it automatically.",
        "snippetTitle": "Query the PrimaryAssetId of a GameFeatureData asset",
        "snippet": "const FPrimaryAssetId AssetId = FeatureData->GetPrimaryAssetId();\nUE_LOG(LogTemp, Log, TEXT(\"GameFeatureData ID: %s\"), *AssetId.ToString());"
      }
    ]
  },
  {
    "name": "UGameFeatureAction",
    "category": "Replays, Game Features & Streaming",
    "categoryId": "replays-gamefeatures",
    "accent": "cyan",
    "module": "GameFeatures",
    "buildCs": "GameFeatures",
    "include": "GameFeatureAction.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UGameFeatureAction_AddComponents",
      "UGameFeatureAction_AddCheats"
    ],
    "oneLiner": "Base class for modular actions that automatically apply and cleanly revert gameplay changes when a Game Feature Plugin activates or deactivates.",
    "overview": "UGameFeatureAction is how Game Feature Plugins wire themselves into a game without modifying core classes. Subclass it to inject Enhanced Input mapping contexts, register HUD widgets, add gameplay abilities, or bind custom world hooks whenever your plugin activates, and cleanly undo every change on deactivation.",
    "whenToUse": "Subclass UGameFeatureAction whenever you want designers to toggle a reusable feature behavior directly inside a GameFeatureData asset.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnGameFeatureActivating(FGameFeatureActivatingContext&)",
        "desc": "Called when the owning plugin becomes active; bind delegates or inject components here."
      },
      {
        "name": "OnGameFeatureDeactivating(FGameFeatureDeactivatingContext&)",
        "desc": "Called when the plugin deactivates; remove every handle and reference created during activation."
      }
    ],
    "functions": [
      {
        "name": "OnGameFeatureActivating",
        "signature": "virtual void OnGameFeatureActivating(FGameFeatureActivatingContext& Context)",
        "summary": "Executes the action's runtime setup when its owning Game Feature Plugin activates.",
        "params": [
          [
            "Context",
            "Activation context identifying the target world or plugin state."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "In PIE with multiple worlds, store per-world handles keyed by FGameFeatureStateChangeContext so client and server worlds never stomp on each other.",
        "snippetTitle": "Inject a custom gameplay system when a Game Feature Plugin activates",
        "snippet": "void UMyFeatureAction_AddInput::OnGameFeatureActivating(FGameFeatureActivatingContext& Context)\n{\n    Super::OnGameFeatureActivating(Context);\n    FPerContextData& Data = ContextData.FindOrAdd(Context);\n    RegisterInputForActiveWorlds(Data);\n}"
      },
      {
        "name": "OnGameFeatureDeactivating",
        "signature": "virtual void OnGameFeatureDeactivating(FGameFeatureDeactivatingContext& Context)",
        "summary": "Reverts all runtime changes applied by this action when the plugin deactivates.",
        "params": [
          [
            "Context",
            "Deactivation context matching the earlier activation context."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Always release TSharedPtr handles and remove delegates here, or hot-toggling plugins in PIE will leak references.",
        "snippetTitle": "Clean up handles when a Game Feature Plugin deactivates",
        "snippet": "void UMyFeatureAction_AddInput::OnGameFeatureDeactivating(FGameFeatureDeactivatingContext& Context)\n{\n    if (FPerContextData* Data = ContextData.Find(Context))\n    {\n        ResetContextData(*Data);\n        ContextData.Remove(Context);\n    }\n    Super::OnGameFeatureDeactivating(Context);\n}"
      },
      {
        "name": "OnGameFeatureRegistering",
        "signature": "virtual void OnGameFeatureRegistering()",
        "summary": "Called once when the Game Feature Plugin is registered before activation.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Keep registration lightweight; defer heavy asset loading to OnGameFeatureLoading or OnGameFeatureActivating.",
        "snippetTitle": "Log registration of a custom GameFeatureAction",
        "snippet": "void UMyFeatureAction_AddInput::OnGameFeatureRegistering()\n{\n    Super::OnGameFeatureRegistering();\n    UE_LOG(LogTemp, Verbose, TEXT(\"Registered custom input feature action\"));\n}"
      },
      {
        "name": "AddAdditionalAssetBundleData",
        "signature": "virtual void AddAdditionalAssetBundleData(FAssetBundleData& AssetBundleData)",
        "summary": "Registers soft-referenced assets used by this action into the plugin's Asset Manager bundles so they load automatically.",
        "params": [
          [
            "AssetBundleData",
            "Bundle container to populate with soft object paths."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "If you forget to add your TSoftObjectPtr assets here, they will stay unloaded in packaged builds until loaded synchronously.",
        "snippetTitle": "Register a soft-referenced InputMappingContext in the plugin bundle",
        "snippet": "void UMyFeatureAction_AddInput::AddAdditionalAssetBundleData(FAssetBundleData& AssetBundleData)\n{\n    if (!InputMapping.IsNull())\n    {\n        AssetBundleData.AddBundleAsset(TEXT(\"Client\"), InputMapping.ToSoftObjectPath());\n    }\n}"
      }
    ]
  },
  {
    "name": "UBlueprintAsyncActionBase",
    "category": "Replays, Game Features & Streaming",
    "categoryId": "replays-gamefeatures",
    "accent": "cyan",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Kismet/BlueprintAsyncActionBase.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UCancellableAsyncAction"
    ],
    "oneLiner": "Base class for creating custom latent Blueprint nodes in C++ with multiple asynchronous output execution pins.",
    "overview": "UBlueprintAsyncActionBase lets C++ programmers expose asynchronous operations—like HTTP requests, matchmaking queries, async asset loads, or countdown timers—as clean single-node Blueprint actions with OnSuccess and OnFailed execution pins.",
    "whenToUse": "Subclass UBlueprintAsyncActionBase whenever you want to give Blueprint designers a clean async node with completion delegates.",
    "properties": [],
    "lifecycle": [
      {
        "name": "Activate()",
        "desc": "Automatically invoked by the Blueprint VM right after the static factory function returns the node instance."
      },
      {
        "name": "SetReadyToDestroy()",
        "desc": "Releases the action from the active game instance root set so Garbage Collection can reclaim it."
      }
    ],
    "functions": [
      {
        "name": "Activate",
        "signature": "virtual void Activate()",
        "summary": "Starts the asynchronous operation after Blueprint binds its output delegate pins.",
        "params": [],
        "blueprint": "Automatically called by Blueprint async node",
        "gotcha": "Always start your async work inside Activate()—never inside the static factory function—or Blueprint output pins will not be bound yet if the work finishes synchronously.",
        "snippetTitle": "Start an async timer inside a custom Blueprint async action",
        "snippet": "void UAsyncCountdownAction::Activate()\n{\n    if (UWorld* World = WorldContext.Get())\n    {\n        World->GetTimerManager().SetTimer(TimerHandle, this, &UAsyncCountdownAction::HandleFinished, Duration, false);\n    }\n    else\n    {\n        OnFailed.Broadcast();\n        SetReadyToDestroy();\n    }\n}"
      },
      {
        "name": "RegisterWithGameInstance",
        "signature": "virtual void RegisterWithGameInstance(const UObject* WorldContextObject)",
        "summary": "Keeps the async action alive in memory while the async task is in flight so Garbage Collection does not destroy it prematurely.",
        "params": [
          [
            "WorldContextObject",
            "Any object belonging to the active world or GameInstance."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Call RegisterWithGameInstance() in your static factory function and always pair it with SetReadyToDestroy() on every completion or error path.",
        "snippetTitle": "Create and register a Blueprint async action in a factory function",
        "snippet": "UAsyncCountdownAction* UAsyncCountdownAction::StartCountdown(UObject* WorldContextObject, float Seconds)\n{\n    UAsyncCountdownAction* Action = NewObject<UAsyncCountdownAction>();\n    Action->Duration = Seconds;\n    Action->WorldContext = GEngine->GetWorldFromContextObject(WorldContextObject, EGetWorldErrorMode::ReturnNull);\n    Action->RegisterWithGameInstance(WorldContextObject);\n    return Action;\n}"
      },
      {
        "name": "SetReadyToDestroy",
        "signature": "virtual void SetReadyToDestroy()",
        "summary": "Unregisters the action from the GameInstance so it becomes eligible for Garbage Collection.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Forgetting to call SetReadyToDestroy() on failure branches causes a permanent memory leak for the lifetime of the GameInstance.",
        "snippetTitle": "Broadcast completion and release the async action",
        "snippet": "void UAsyncCountdownAction::HandleFinished()\n{\n    OnCompleted.Broadcast();\n    SetReadyToDestroy();\n}"
      },
      {
        "name": "RegisterWithGameInstance (GameInstance overload)",
        "signature": "virtual void RegisterWithGameInstance(UGameInstance* GameInstance)",
        "summary": "Directly registers the action with a known UGameInstance pointer.",
        "params": [
          [
            "GameInstance",
            "Owning GameInstance that keeps the action referenced until completion."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Prefer the WorldContextObject overload when exposing static Blueprint factories via meta=(WorldContext=\"WorldContextObject\").",
        "snippetTitle": "Register an async action directly with a GameInstance",
        "snippet": "if (UGameInstance* GI = GetGameInstance())\n{\n    Action->RegisterWithGameInstance(GI);\n}"
      }
    ]
  },
  {
    "name": "UCancellableAsyncAction",
    "category": "Replays, Game Features & Streaming",
    "categoryId": "replays-gamefeatures",
    "accent": "cyan",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/CancellableAsyncAction.h",
    "kind": "UBlueprintAsyncActionBase class",
    "inherits": [
      "UBlueprintAsyncActionBase",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Cancellable subclass of UBlueprintAsyncActionBase that lets gameplay code cleanly abort in-flight async tasks and check active state.",
    "overview": "UCancellableAsyncAction extends UBlueprintAsyncActionBase with a standard Cancel() contract and IsActive() query. It is ideal for long-running gameplay actions—such as waiting for a gameplay message, polling a server lobby, or streaming optional assets—that must abort cleanly when a widget closes or a player dies.",
    "whenToUse": "Prefer UCancellableAsyncAction over UBlueprintAsyncActionBase whenever an async operation might outlive the actor or UI screen that started it.",
    "properties": [],
    "lifecycle": [
      {
        "name": "Activate()",
        "desc": "Starts the async work and registers listeners or timers."
      },
      {
        "name": "Cancel()",
        "desc": "Stops in-flight work, unbinds delegates, and calls SetReadyToDestroy()."
      }
    ],
    "functions": [
      {
        "name": "Cancel",
        "signature": "virtual void Cancel()",
        "summary": "Cancels the running async action, cleans up its resources, and marks it ready for Garbage Collection.",
        "params": [],
        "blueprint": "Cancel",
        "gotcha": "Override Cancel() to clear timers, cancel HTTP requests, or unbind delegates before calling Super::Cancel().",
        "snippetTitle": "Cancel an in-flight lobby search when the player closes the menu",
        "snippet": "void ULobbyWidget::NativeDestruct()\n{\n    if (ActiveSearchAction && ActiveSearchAction->IsActive())\n    {\n        ActiveSearchAction->Cancel();\n    }\n    Super::NativeDestruct();\n}"
      },
      {
        "name": "IsActive",
        "signature": "virtual bool IsActive() const",
        "summary": "Returns true if the async action is currently running and has not completed or been cancelled.",
        "params": [],
        "blueprint": "Is Active",
        "gotcha": "Always override IsActive() if your subclass holds custom completion flags so callers get an accurate status.",
        "snippetTitle": "Avoid starting duplicate async requests while one is active",
        "snippet": "if (ActiveSearchAction && ActiveSearchAction->IsActive())\n{\n    return;\n}\nActiveSearchAction = UAsyncFindLobbies::FindLobbies(this);"
      },
      {
        "name": "ShouldBroadcastDelegates",
        "signature": "virtual bool ShouldBroadcastDelegates() const",
        "summary": "Returns true when the action is still active and safe to broadcast Blueprint output delegates.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Check ShouldBroadcastDelegates() right before firing OnSuccess/OnFailed inside async callbacks so cancelled actions never fire stale events.",
        "snippetTitle": "Guard async callback broadcasts with ShouldBroadcastDelegates",
        "snippet": "void UAsyncFindLobbies::HandleHttpResponse(bool bOk)\n{\n    if (ShouldBroadcastDelegates())\n    {\n        bOk ? OnSuccess.Broadcast(FoundLobbies) : OnFailed.Broadcast();\n    }\n    SetReadyToDestroy();\n}"
      },
      {
        "name": "SetReadyToDestroy",
        "signature": "virtual void SetReadyToDestroy() override",
        "summary": "Marks the cancellable action inactive and unregisters it from the GameInstance for Garbage Collection.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Super::Cancel() calls SetReadyToDestroy() for you, so do not broadcast completion delegates after calling Cancel().",
        "snippetTitle": "Cleanly cancel a custom timer inside Cancel override",
        "snippet": "void UAsyncDelayedTrigger::Cancel()\n{\n    if (UWorld* World = GetWorld())\n    {\n        World->GetTimerManager().ClearTimer(DelayHandle);\n    }\n    Super::Cancel();\n}"
      }
    ]
  },
  {
    "name": "ALevelScriptActor",
    "category": "Replays, Game Features & Streaming",
    "categoryId": "replays-gamefeatures",
    "accent": "cyan",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/LevelScriptActor.h",
    "kind": "AActor class",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "C++ base class behind every Level Blueprint, enabling strongly typed C++ hooks and events for level-specific scripting.",
    "overview": "Every Unreal level has a single Level Blueprint whose parent class defaults to ALevelScriptActor. By creating a custom C++ subclass of ALevelScriptActor and reparenting a map's Level Blueprint to it, you can expose C++ properties, helper functions, and BlueprintImplementableEvents cleanly to level designers.",
    "whenToUse": "Use ALevelScriptActor when a level needs custom C++ boss-arena triggers, scripted cinematic hooks, or designer-facing level events without relying on slow console RemoteEvent strings.",
    "properties": [],
    "lifecycle": [
      {
        "name": "BeginPlay()",
        "desc": "Runs when the owning level begins play or finishes streaming in."
      },
      {
        "name": "WorldOriginLocationChanged(FIntVector, FIntVector)",
        "desc": "Notifies the level script when world origin rebasing shifts coordinates."
      }
    ],
    "functions": [
      {
        "name": "RemoteEvent",
        "signature": "virtual bool RemoteEvent(FName EventName)",
        "summary": "Invokes a named Custom Event defined inside the Level Blueprint from C++ or console commands.",
        "params": [
          [
            "EventName",
            "Exact FName of the Custom Event node in the Level Blueprint."
          ]
        ],
        "blueprint": "Remote Event",
        "gotcha": "RemoteEvent uses reflection lookup by name; for frequent gameplay calls, prefer a strongly typed C++ ALevelScriptActor subclass with a BlueprintImplementableEvent.",
        "snippetTitle": "Trigger a Level Blueprint scripted sequence from C++",
        "snippet": "if (ALevelScriptActor* LevelScript = GetWorld()->GetLevelScriptActor())\n{\n    LevelScript->RemoteEvent(FName(TEXT(\"OnPowerRestored\")));\n}"
      },
      {
        "name": "SetCinematicMode",
        "signature": "virtual void SetCinematicMode(bool bCinematicMode, bool bHidePlayer = true, bool bAffectsHUD = true, bool bAffectsMovement = false, bool bAffectsTurning = false)",
        "summary": "Toggles cinematic mode for all local player controllers in the level.",
        "params": [
          [
            "bCinematicMode",
            "True to enter cinematic mode, false to restore normal gameplay."
          ],
          [
            "bHidePlayer",
            "When true, hides the player pawn mesh during the cutscene."
          ],
          [
            "bAffectsHUD",
            "When true, hides the standard HUD while in cinematic mode."
          ],
          [
            "bAffectsMovement",
            "When true, locks player movement input."
          ],
          [
            "bAffectsTurning",
            "When true, locks player camera look input."
          ]
        ],
        "blueprint": "Set Cinematic Mode",
        "gotcha": "Always restore SetCinematicMode(false) if a cutscene is skipped early, or the player will remain locked out of movement.",
        "snippetTitle": "Enter cinematic mode from a custom LevelScriptActor",
        "snippet": "if (ALevelScriptActor* LevelScript = GetWorld()->GetLevelScriptActor())\n{\n    LevelScript->SetCinematicMode(true, false, true, true, true);\n}"
      },
      {
        "name": "LevelReset",
        "signature": "void LevelReset()",
        "summary": "BlueprintImplementableEvent called when the level resets (for example, between arcade rounds without reloading the map).",
        "params": [],
        "blueprint": "Event Level Reset",
        "gotcha": "LevelReset is only called when your GameMode explicitly invokes AGameModeBase::ResetLevel().",
        "snippetTitle": "Reset the level and notify the Level Blueprint",
        "snippet": "if (AGameModeBase* GM = GetWorld()->GetAuthGameMode())\n{\n    GM->ResetLevel();\n}"
      },
      {
        "name": "GetLevelScriptActor (via UWorld)",
        "signature": "ALevelScriptActor* UWorld::GetLevelScriptActor(ULevel* OwnerLevel = nullptr) const",
        "summary": "Retrieves the persistent level's (or a specific sublevel's) ALevelScriptActor so C++ can cast to a custom level script subclass.",
        "params": [
          [
            "OwnerLevel",
            "Optional streaming ULevel; nullptr returns the persistent level script."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Cast to your custom AMyLevelScriptActor subclass and null-check it, because maps using the default Level Blueprint will return the base class.",
        "snippetTitle": "Call a typed C++ event on a custom LevelScriptActor subclass",
        "snippet": "if (AMyArenaLevelScript* ArenaScript = Cast<AMyArenaLevelScript>(GetWorld()->GetLevelScriptActor()))\n{\n    ArenaScript->OnBossPhaseStarted(2);\n}"
      }
    ]
  }
];
