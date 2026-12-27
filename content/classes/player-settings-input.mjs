// Wave 6 — Player Settings, Input & Haptics (8 classes)
export const PLAYER_SETTINGS_INPUT = [
  {
    "name": "UGameUserSettings",
    "category": "Player Settings, Input & Haptics",
    "categoryId": "player-settings-input",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/GameUserSettings.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Built-in persistent settings manager for display resolution, window mode, VSync, frame-rate cap, scalability presets, and custom INI-backed game options.",
    "overview": "UGameUserSettings reads and writes GameUserSettings.ini automatically, letting you wire up a full PC/console graphics and gameplay options menu without manual file I/O. You can subclass it (and point GameUserSettingsClassName in DefaultEngine.ini to your subclass) to persist mouse sensitivity, FOV, audio bus volumes, and accessibility toggles alongside engine video settings.",
    "whenToUse": "Use UGameUserSettings (or a project subclass) for every graphics settings screen, auto-detect hardware benchmark, and INI-persisted user preference.",
    "properties": [
      {
        "name": "bUseVSync",
        "type": "bool",
        "desc": "Whether vertical synchronization is enabled."
      },
      {
        "name": "ResolutionSizeX",
        "type": "uint32",
        "desc": "Configured horizontal screen resolution in pixels."
      },
      {
        "name": "ResolutionSizeY",
        "type": "uint32",
        "desc": "Configured vertical screen resolution in pixels."
      },
      {
        "name": "FrameRateLimit",
        "type": "float",
        "desc": "Maximum FPS cap (0.0 means uncapped)."
      }
    ],
    "lifecycle": [
      {
        "name": "LoadSettings(bool bForceReload)",
        "desc": "Reads saved values from GameUserSettings.ini on engine startup."
      },
      {
        "name": "ApplySettings(bool bCheckForCommandLineOverrides)",
        "desc": "Applies pending video, scalability, and resolution changes live and saves them to disk."
      }
    ],
    "functions": [
      {
        "name": "GetGameUserSettings",
        "signature": "static UGameUserSettings* GetGameUserSettings()",
        "summary": "Returns the global engine UGameUserSettings singleton (cast to your custom subclass if configured in DefaultEngine.ini).",
        "params": [],
        "blueprint": "Get Game User Settings",
        "gotcha": "Always null-check GEngine/GetGameUserSettings() in early startup or commandlet code.",
        "snippetTitle": "Configure resolution, fullscreen, and VSync from an options menu",
        "snippet": "if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())\n{\n    Settings->SetScreenResolution(FIntPoint(2560, 1440));\n    Settings->SetFullscreenMode(EWindowMode::WindowedFullscreen);\n    Settings->SetVSyncEnabled(true);\n    Settings->ApplySettings(false);\n}"
      },
      {
        "name": "RunHardwareBenchmark",
        "signature": "virtual void RunHardwareBenchmark(int32 WorkScale = 10, float CPUMultiplier = 1.0f, float GPUMultiplier = 1.0f)",
        "summary": "Benchmarks the player's CPU and GPU and computes recommended scalability tiers (Low/Medium/High/Epic) for shadows, textures, and post-processing.",
        "params": [
          [
            "WorkScale",
            "Workload intensity for the benchmark pass (default 10)."
          ],
          [
            "CPUMultiplier",
            "Bias multiplier applied to the measured CPU index."
          ],
          [
            "GPUMultiplier",
            "Bias multiplier applied to the measured GPU index."
          ]
        ],
        "blueprint": "Run Hardware Benchmark",
        "gotcha": "RunHardwareBenchmark only computes results; call ApplyHardwareBenchmarkResults() afterwards to actually apply and save them.",
        "snippetTitle": "Auto-detect optimal graphics quality on first launch",
        "snippet": "if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())\n{\n    Settings->RunHardwareBenchmark();\n    Settings->ApplyHardwareBenchmarkResults();\n}"
      },
      {
        "name": "SetOverallScalabilityLevel",
        "signature": "virtual void SetOverallScalabilityLevel(int32 Value)",
        "summary": "Sets all engine scalability groups (ViewDistance, Shadows, GlobalIllumination, Reflections, Foliage, Textures, Shading) to one preset tier (0=Low to 4=Cinematic).",
        "params": [
          [
            "Value",
            "Quality tier from 0 (Low) to 3 (Epic) or 4 (Cinematic)."
          ]
        ],
        "blueprint": "Set Overall Scalability Level",
        "gotcha": "Changes do not take effect visually until you call ApplyNonResolutionSettings() or ApplySettings(false).",
        "snippetTitle": "Switch to a High graphics preset without changing screen resolution",
        "snippet": "if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())\n{\n    Settings->SetOverallScalabilityLevel(2); // High\n    Settings->ApplyNonResolutionSettings();\n    Settings->SaveSettings();\n}"
      },
      {
        "name": "ApplySettings",
        "signature": "virtual void ApplySettings(bool bCheckForCommandLineOverrides)",
        "summary": "Applies pending resolution, window mode, VSync, frame rate, and scalability changes and writes GameUserSettings.ini to disk.",
        "params": [
          [
            "bCheckForCommandLineOverrides",
            "If true, respects -ResX/-ResY/-Windowed command-line flags."
          ]
        ],
        "blueprint": "Apply Settings",
        "gotcha": "For an 'Are you sure you want to keep this resolution?' countdown dialog, call ConfirmVideoMode() on accept or RevertVideoMode() if the timer expires.",
        "snippetTitle": "Revert a broken resolution if the player does not confirm",
        "snippet": "if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())\n{\n    Settings->RevertVideoMode();\n    Settings->ApplyResolutionSettings(false);\n}"
      }
    ]
  },
  {
    "name": "UPlayerInput",
    "category": "Player Settings, Input & Haptics",
    "categoryId": "player-settings-input",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/PlayerInput.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UEnhancedPlayerInput"
    ],
    "oneLiner": "Per-player input state tracker owned by APlayerController that holds raw key states, mouse sensitivity, and axis values beneath Enhanced Input.",
    "overview": "UPlayerInput processes hardware key and axis events every frame before routing them to Enhanced Input (via its UEnhancedPlayerInput subclass) and input components. Even when using Enhanced Input for gameplay actions, UPlayerInput remains handy for querying raw key press state, checking key hold durations, or flushing stuck keys when opening a pause menu.",
    "whenToUse": "Access PlayerController->PlayerInput to inspect raw key states, flush pressed keys on UI transitions, or query mouse sensitivity settings.",
    "properties": [
      {
        "name": "InvertedAxis",
        "type": "TArray<FName>",
        "desc": "List of axis names currently marked inverted."
      },
      {
        "name": "DebugExecBindings",
        "type": "TArray<FKeyBind>",
        "desc": "Debug console key bindings active in non-shipping builds."
      }
    ],
    "lifecycle": [
      {
        "name": "ProcessInputStack(const TArray<UInputComponent*>& InputComponentStack, const float DeltaTime, const bool bGamePaused)",
        "desc": "Evaluates active input components and dispatches triggers each frame."
      }
    ],
    "functions": [
      {
        "name": "IsPressed",
        "signature": "bool IsPressed(FKey InKey) const",
        "summary": "Returns true if the specified hardware key, mouse button, or gamepad button is currently held down.",
        "params": [
          [
            "InKey",
            "Hardware key from EKeys (e.g. EKeys::LeftShift or EKeys::Gamepad_FaceButton_Bottom)."
          ]
        ],
        "blueprint": "Is Input Key Down (on PlayerController)",
        "gotcha": "Prefer Enhanced Input actions for rebindable gameplay controls; use IsPressed() mainly for debug shortcuts or UI modifier checks like Shift-click.",
        "snippetTitle": "Check if Shift is held during an inventory click",
        "snippet": "if (PC && PC->PlayerInput && PC->PlayerInput->IsPressed(EKeys::LeftShift))\n{\n    SplitItemStack(ClickedSlot);\n}"
      },
      {
        "name": "GetTimeDown",
        "signature": "float GetTimeDown(FKey InKey) const",
        "summary": "Returns how many seconds a key has been continuously held down (0.0 if not currently pressed).",
        "params": [
          [
            "InKey",
            "Hardware key to query."
          ]
        ],
        "blueprint": "Get Input Key Time Down (on PlayerController)",
        "gotcha": "For gameplay charge-ups, use UInputTriggerHold or Enhanced Input's ElapsedSeconds instead so rebinding works automatically.",
        "snippetTitle": "Measure how long a skip-cutscene button has been held",
        "snippet": "const float HoldSeconds = PC->PlayerInput->GetTimeDown(EKeys::SpaceBar);\nSkipProgressBar->SetPercent(FMath::Clamp(HoldSeconds / 1.5f, 0.0f, 1.0f));"
      },
      {
        "name": "FlushPressedKeys",
        "signature": "virtual void FlushPressedKeys()",
        "summary": "Clears all currently held key states so movement or fire inputs do not stay stuck when opening a modal menu or alt-tabbing.",
        "params": [],
        "blueprint": "Flush Input Keys",
        "gotcha": "Call FlushPressedKeys() right after switching to FInputModeUIOnly so the character stops running immediately.",
        "snippetTitle": "Clear held movement keys when opening the pause menu",
        "snippet": "if (APlayerController* PC = GetOwningPlayer())\n{\n    PC->SetInputMode(FInputModeUIOnly());\n    if (PC->PlayerInput) { PC->PlayerInput->FlushPressedKeys(); }\n}"
      },
      {
        "name": "GetKeyValue",
        "signature": "float GetKeyValue(FKey InKey) const",
        "summary": "Returns the raw analog value (typically -1.0 to 1.0 or 0.0 to 1.0) of a gamepad trigger, thumbstick axis, or key.",
        "params": [
          [
            "InKey",
            "Analog key such as EKeys::Gamepad_RightTriggerAxis."
          ]
        ],
        "blueprint": "Get Input Analog Key State",
        "gotcha": "Raw analog values bypass Enhanced Input deadzones and modifiers.",
        "snippetTitle": "Read raw right-trigger pressure for a debug telemetry overlay",
        "snippet": "const float RawThrottle = PC->PlayerInput->GetKeyValue(EKeys::Gamepad_RightTriggerAxis);"
      }
    ]
  },
  {
    "name": "UInputTrigger",
    "category": "Player Settings, Input & Haptics",
    "categoryId": "player-settings-input",
    "accent": "pink",
    "module": "EnhancedInput",
    "buildCs": "EnhancedInput",
    "include": "InputTriggers.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UInputTriggerDown",
      "UInputTriggerPressed",
      "UInputTriggerReleased",
      "UInputTriggerHold",
      "UInputTriggerTap",
      "UInputTriggerChordAction"
    ],
    "oneLiner": "Base class for Enhanced Input activation rules that decide when a raw button or axis transitions an Input Action to Ongoing, Triggered, or Cancelled.",
    "overview": "UInputTrigger evaluates the modified FInputActionValue each frame and returns an ETriggerState (None, Ongoing, or Triggered). Built-in triggers handle press, release, hold, tap, pulse, and chorded combos, and subclassing UInputTrigger in C++ lets you build custom rules like double-tap dodge or hold-while-grounded.",
    "whenToUse": "Configure built-in UInputTrigger subclasses on Input Actions/Mapping Contexts, or subclass UInputTrigger when you need custom gesture or timing logic.",
    "properties": [
      {
        "name": "ActuationThreshold",
        "type": "float",
        "desc": "Minimum magnitude required for an analog value to count as actuated (default 0.5)."
      },
      {
        "name": "LastValue",
        "type": "FInputActionValue",
        "desc": "Action value from the previous evaluation tick."
      }
    ],
    "lifecycle": [
      {
        "name": "UpdateState(const UEnhancedPlayerInput* PlayerInput, FInputActionValue ModifiedValue, float DeltaTime)",
        "desc": "Evaluated every tick to return None, Ongoing, or Triggered."
      }
    ],
    "functions": [
      {
        "name": "UpdateState",
        "signature": "virtual ETriggerState UpdateState_Implementation(const UEnhancedPlayerInput* PlayerInput, FInputActionValue ModifiedValue, float DeltaTime)",
        "summary": "Core per-frame evaluation method that inspects ModifiedValue and DeltaTime to decide if the action is Ongoing or Triggered.",
        "params": [
          [
            "PlayerInput",
            "Owning Enhanced Player Input instance."
          ],
          [
            "ModifiedValue",
            "Action value after all UInputModifiers have run."
          ],
          [
            "DeltaTime",
            "Frame delta time in seconds."
          ]
        ],
        "blueprint": "Override Update State (Blueprintable subclass)",
        "gotcha": "Return ETriggerState::Ongoing while charging or waiting for a second tap so Enhanced Input fires Started and Ongoing events for UI progress bars.",
        "snippetTitle": "Implement a custom double-tap trigger in C++",
        "snippet": "ETriggerState UDoubleTapTrigger::UpdateState_Implementation(const UEnhancedPlayerInput* PlayerInput, FInputActionValue ModifiedValue, float DeltaTime)\n{\n    const bool bActuated = IsActuated(ModifiedValue);\n    const bool bJustPressed = bActuated && !IsActuated(LastValue);\n    if (bJustPressed)\n    {\n        const float Now = PlayerInput->GetOuterAPlayerController()->GetWorld()->GetRealTimeSeconds();\n        if (Now - LastTapTime <= MaxTapInterval) { LastTapTime = 0.0f; return ETriggerState::Triggered; }\n        LastTapTime = Now;\n    }\n    return ETriggerState::None;\n}"
      },
      {
        "name": "IsActuated",
        "signature": "bool IsActuated(const FInputActionValue& ForValue) const",
        "summary": "Returns true if ForValue's squared magnitude meets or exceeds ActuationThreshold.",
        "params": [
          [
            "ForValue",
            "Input action value to test against ActuationThreshold."
          ]
        ],
        "blueprint": "Is Actuated",
        "gotcha": "Use IsActuated() instead of checking != 0.0f so analog triggers and thumbsticks respect deadzones cleanly.",
        "snippetTitle": "Check whether an analog trigger crosses the actuation threshold",
        "snippet": "if (IsActuated(ModifiedValue))\n{\n    return ETriggerState::Triggered;\n}"
      },
      {
        "name": "GetTriggerType",
        "signature": "virtual ETriggerType GetTriggerType_Implementation() const",
        "summary": "Returns whether this trigger is Explicit (fires on its own), Implicit (must all pass), or Blocker (prevents firing when triggered).",
        "params": [],
        "blueprint": "Override Get Trigger Type",
        "gotcha": "Chorded triggers (like LB + X) use Implicit so the action only fires when the chord action is also active.",
        "snippetTitle": "Declare a custom trigger as an Explicit activation rule",
        "snippet": "ETriggerType UDoubleTapTrigger::GetTriggerType_Implementation() const\n{\n    return ETriggerType::Explicit;\n}"
      },
      {
        "name": "GetDebugState",
        "signature": "virtual FString GetDebugState() const",
        "summary": "Returns custom debug text shown in 'showdebug enhancedinput' while inspecting live trigger states.",
        "params": [],
        "blueprint": "N/A (Debug HUD)",
        "gotcha": "Keep GetDebugState() lightweight because it runs every frame while the Enhanced Input debugger is open.",
        "snippetTitle": "Display remaining tap window in the Enhanced Input debug overlay",
        "snippet": "FString UDoubleTapTrigger::GetDebugState() const\n{\n    return FString::Printf(TEXT(\"LastTap=%.2fs Window=%.2fs\"), LastTapTime, MaxTapInterval);\n}"
      }
    ]
  },
  {
    "name": "UInputModifier",
    "category": "Player Settings, Input & Haptics",
    "categoryId": "player-settings-input",
    "accent": "pink",
    "module": "EnhancedInput",
    "buildCs": "EnhancedInput",
    "include": "InputModifiers.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UInputModifierDeadZone",
      "UInputModifierScalar",
      "UInputModifierNegate",
      "UInputModifierSwizzleAxis",
      "UInputModifierSmooth"
    ],
    "oneLiner": "Pipeline transform step in Enhanced Input that reshapes raw input values—handling deadzones, axis swizzling, Y-inversion, and player look sensitivity.",
    "overview": "UInputModifier instances run in sequence on an FInputActionValue before any UInputTrigger evaluates it. Built-in modifiers cover WASD swizzling, radial deadzones, and negation, while custom C++ modifiers are the cleanest way to apply runtime user settings like mouse sensitivity, ADS zoom scaling, or invert-Y directly inside the input pipeline.",
    "whenToUse": "Use UInputModifier subclasses to transform input values (sensitivity, invert-Y, deadzones, response curves) before they reach your character's bound action callbacks.",
    "properties": [],
    "lifecycle": [
      {
        "name": "ModifyRaw(const UEnhancedPlayerInput* PlayerInput, FInputActionValue CurrentValue, float DeltaTime)",
        "desc": "Transforms CurrentValue and returns the modified FInputActionValue."
      }
    ],
    "functions": [
      {
        "name": "ModifyRaw",
        "signature": "virtual FInputActionValue ModifyRaw_Implementation(const UEnhancedPlayerInput* PlayerInput, FInputActionValue CurrentValue, float DeltaTime)",
        "summary": "Transforms the incoming FInputActionValue (1D, 2D, or 3D) and returns the reshaped result for the next modifier in the chain.",
        "params": [
          [
            "PlayerInput",
            "Owning Enhanced Player Input instance."
          ],
          [
            "CurrentValue",
            "Input value coming from the hardware or previous modifier."
          ],
          [
            "DeltaTime",
            "Frame delta time in seconds."
          ]
        ],
        "blueprint": "Override Modify Raw",
        "gotcha": "Modifiers run in array order—place DeadZone before Scalar or ResponseCurve so tiny stick drift is zeroed before scaling.",
        "snippetTitle": "Apply user mouse sensitivity and Invert-Y from GameUserSettings",
        "snippet": "FInputActionValue ULookSensitivityModifier::ModifyRaw_Implementation(const UEnhancedPlayerInput* PlayerInput, FInputActionValue CurrentValue, float DeltaTime)\n{\n    FVector2D Look = CurrentValue.Get<FVector2D>();\n    if (const UMyUserSettings* Settings = UMyUserSettings::GetMyUserSettings())\n    {\n        Look *= Settings->LookSensitivity;\n        if (Settings->bInvertLookY) { Look.Y *= -1.0f; }\n    }\n    return FInputActionValue(Look);\n}"
      },
      {
        "name": "GetVisualizationColor",
        "signature": "virtual FLinearColor GetVisualizationColor_Implementation(FInputActionValue SampleValue, FInputActionValue FinalValue) const",
        "summary": "Returns a color used by the Enhanced Input debugger to visualize how strongly this modifier altered the input.",
        "params": [
          [
            "SampleValue",
            "Input value before this modifier ran."
          ],
          [
            "FinalValue",
            "Output value after this modifier ran."
          ]
        ],
        "blueprint": "Override Get Visualization Color",
        "gotcha": "Only used in development builds with 'showdebug enhancedinput' active.",
        "snippetTitle": "Highlight an active ADS sensitivity reduction in cyan",
        "snippet": "FLinearColor ULookSensitivityModifier::GetVisualizationColor_Implementation(FInputActionValue SampleValue, FInputActionValue FinalValue) const\n{\n    return FLinearColor(0.2f, 0.8f, 1.0f, 1.0f);\n}"
      },
      {
        "name": "GetExecutionPhase",
        "signature": "virtual EInputModifierExecutionPhase GetExecutionPhase() const",
        "summary": "Controls whether this modifier runs per-key before combining mappings or once on the combined action value.",
        "params": [],
        "blueprint": "N/A (C++ override)",
        "gotcha": "Axis swizzles (turning W/S into Y-axis) belong on the individual key mapping, while radial deadzones belong on the Input Action itself.",
        "snippetTitle": "Add a radial deadzone modifier to an Input Action in C++",
        "snippet": "UInputModifierDeadZone* DeadZone = NewObject<UInputModifierDeadZone>(MoveAction);\nDeadZone->LowerThreshold = 0.2f;\nDeadZone->Type = EDeadZoneType::Radial;\nMoveAction->Modifiers.Add(DeadZone);"
      },
      {
        "name": "NewObject",
        "signature": "UInputModifierScalar* NewObject<UInputModifierScalar>(UObject* Outer)",
        "summary": "Instantiates a built-in modifier dynamically when constructing runtime InputMappingContexts in C++.",
        "params": [
          [
            "Outer",
            "Outer UObject (usually the UInputAction or UInputMappingContext)."
          ]
        ],
        "blueprint": "Modifiers array in Input Action / Mapping Context editor",
        "gotcha": "When attaching modifiers to a FEnhancedActionKeyMapping at runtime, call RequestRebuildControlMappings() on the EnhancedInputLocalPlayerSubsystem.",
        "snippetTitle": "Attach a negate modifier to the S key in a runtime mapping",
        "snippet": "FEnhancedActionKeyMapping& BackKey = IMC->MapKey(MoveAction, EKeys::S);\nBackKey.Modifiers.Add(NewObject<UInputModifierSwizzleAxis>(IMC));\nBackKey.Modifiers.Add(NewObject<UInputModifierNegate>(IMC));"
      }
    ]
  },
  {
    "name": "ULocalPlayer",
    "category": "Player Settings, Input & Haptics",
    "categoryId": "player-settings-input",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/LocalPlayer.h",
    "kind": "UObject class",
    "inherits": [
      "UPlayer",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Represents each physical human player seated at the local machine—owning their split-screen viewport, platform user ID, and ULocalPlayerSubsystems.",
    "overview": "ULocalPlayer persists across level transitions (unlike APlayerController, which is recreated on every map load). It owns all ULocalPlayerSubsystems—including UEnhancedInputLocalPlayerSubsystem and UCommonInputSubsystem—handles split-screen viewport rectangles, and provides the player's FPlatformUserId and FUniqueNetId for online services and save games.",
    "whenToUse": "Access ULocalPlayer via PlayerController->GetLocalPlayer() to retrieve LocalPlayerSubsystems, query the player's UniqueNetId, or project/deproject screen coordinates.",
    "properties": [
      {
        "name": "ViewportClient",
        "type": "TObjectPtr<UGameViewportClient>",
        "desc": "Shared game viewport rendering this local player's view."
      },
      {
        "name": "Origin",
        "type": "FVector2D",
        "desc": "Normalized top-left viewport origin for split-screen layouts (0..1)."
      },
      {
        "name": "Size",
        "type": "FVector2D",
        "desc": "Normalized viewport width and height for split-screen layouts (0..1)."
      }
    ],
    "lifecycle": [
      {
        "name": "PlayerAdded(UGameViewportClient* InViewportClient, FPlatformUserId InUserId)",
        "desc": "Called when a local player joins (single-player startup or local co-op join)."
      },
      {
        "name": "PlayerRemoved()",
        "desc": "Called when a local co-op player leaves or the game exits."
      }
    ],
    "functions": [
      {
        "name": "GetSubsystem",
        "signature": "template<typename TSubsystemClass> TSubsystemClass* GetSubsystem() const",
        "summary": "Retrieves a ULocalPlayerSubsystem instance (such as UEnhancedInputLocalPlayerSubsystem) scoped specifically to this local player.",
        "params": [],
        "blueprint": "Get Local Player Subsystem",
        "gotcha": "GetLocalPlayer() returns nullptr for remote multiplayer players and AI controllers—always null-check it before calling GetSubsystem.",
        "snippetTitle": "Fetch the Enhanced Input subsystem from a PlayerController",
        "snippet": "if (ULocalPlayer* LP = PlayerController->GetLocalPlayer())\n{\n    if (auto* InputSys = LP->GetSubsystem<UEnhancedInputLocalPlayerSubsystem>())\n    {\n        InputSys->AddMappingContext(CombatMappingContext, 1);\n    }\n}"
      },
      {
        "name": "GetPreferredUniqueNetId",
        "signature": "FUniqueNetIdRepl GetPreferredUniqueNetId() const",
        "summary": "Returns the player's platform/online unique ID (Steam, EOS, console) for leaderboards, lobbies, and cloud saves.",
        "params": [],
        "blueprint": "Get Unique Net Id",
        "gotcha": "In offline PIE without an online subsystem logged in, the returned FUniqueNetIdRepl may be invalid; check IsValid() first.",
        "snippetTitle": "Read the local player's online ID for a lobby invite",
        "snippet": "if (ULocalPlayer* LP = GetLocalPlayer())\n{\n    FUniqueNetIdRepl NetId = LP->GetPreferredUniqueNetId();\n    if (NetId.IsValid())\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Local Player NetId: %s\"), *NetId->ToString());\n    }\n}"
      },
      {
        "name": "GetPlatformUserId",
        "signature": "FPlatformUserId GetPlatformUserId() const",
        "summary": "Returns the OS/console platform user handle associated with this local player's controller and profile.",
        "params": [],
        "blueprint": "Get Platform User Id",
        "gotcha": "Prefer FPlatformUserId over raw int32 ControllerId in UE 5.9, as console SDKs map multiple devices to one platform user.",
        "snippetTitle": "Identify which platform user owns the local player",
        "snippet": "if (ULocalPlayer* LP = PC->GetLocalPlayer())\n{\n    const FPlatformUserId UserId = LP->GetPlatformUserId();\n}"
      },
      {
        "name": "GetPlayerController",
        "signature": "APlayerController* GetPlayerController(const UWorld* InWorld) const",
        "summary": "Returns the APlayerController currently bound to this LocalPlayer in the specified world.",
        "params": [
          [
            "InWorld",
            "Active UWorld to look up the controller in."
          ]
        ],
        "blueprint": "Get Player Controller",
        "gotcha": "Passing nullptr for InWorld may return a stale controller during seamless travel; always pass GetWorld().",
        "snippetTitle": "Retrieve the PlayerController from inside a LocalPlayerSubsystem",
        "snippet": "if (APlayerController* PC = GetLocalPlayer()->GetPlayerController(GetWorld()))\n{\n    PC->ClientPlayForceFeedback(ImpactRumble);\n}"
      }
    ]
  },
  {
    "name": "UForceFeedbackEffect",
    "category": "Player Settings, Input & Haptics",
    "categoryId": "player-settings-input",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/ForceFeedbackEffect.h",
    "kind": "UObject asset",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Data asset defining gamepad rumble waveforms across left/right heavy and light motors for gunshots, impacts, footsteps, and engine revs.",
    "overview": "UForceFeedbackEffect stores one or more FForceFeedbackChannelDetails curves targeting the left/right large (low-frequency) and small (high-frequency) rumble motors on Xbox, PlayStation, and PC controllers. Play it directly on an APlayerController for UI/weapon feedback or attach it to a UForceFeedbackComponent in the world for distance-attenuated explosions.",
    "whenToUse": "Use UForceFeedbackEffect to add tactile controller rumble to weapon recoil, melee hits, damage taken, explosions, and vehicle terrain feedback.",
    "properties": [
      {
        "name": "ChannelDetails",
        "type": "TArray<FForceFeedbackChannelDetails>",
        "desc": "Per-motor float curves controlling intensity over time for large and small left/right motors."
      },
      {
        "name": "Duration",
        "type": "float",
        "desc": "Total playback length in seconds, automatically computed from the longest channel curve."
      }
    ],
    "lifecycle": [
      {
        "name": "GetDuration()",
        "desc": "Returns the total duration of the rumble waveform."
      }
    ],
    "functions": [
      {
        "name": "GetDuration",
        "signature": "float GetDuration()",
        "summary": "Returns the total duration of the force feedback effect in seconds across all motor channels.",
        "params": [],
        "blueprint": "Get Duration (ForceFeedbackEffect)",
        "gotcha": "Looping effects played via ClientPlayForceFeedback continue until explicitly stopped with ClientStopForceFeedback.",
        "snippetTitle": "Play a tagged rumble effect when firing a weapon",
        "snippet": "if (APlayerController* PC = Cast<APlayerController>(GetController()))\n{\n    FForceFeedbackParameters Params;\n    Params.Tag = FName(\"WeaponRecoil\");\n    Params.bLooping = false;\n    PC->ClientPlayForceFeedback(RecoilRumbleAsset, Params);\n}"
      },
      {
        "name": "GetValues",
        "signature": "void GetValues(const float EvalTime, FForceFeedbackValues& Values, const FPlatformUserId PlatformUser, float ValueMultiplier = 1.0f) const",
        "summary": "Samples all four motor intensities at EvalTime seconds, scaled by ValueMultiplier.",
        "params": [
          [
            "EvalTime",
            "Playback timestamp in seconds."
          ],
          [
            "Values",
            "Output struct receiving LeftLarge, LeftSmall, RightLarge, and RightSmall intensities."
          ],
          [
            "PlatformUser",
            "Target platform user for device-specific overrides."
          ],
          [
            "ValueMultiplier",
            "Global intensity scale (e.g. distance attenuation or user rumble setting)."
          ]
        ],
        "blueprint": "N/A (C++ evaluation)",
        "gotcha": "Respect the player's accessibility setting—disable or scale down rumble when the user turns off controller vibration.",
        "snippetTitle": "Stop a looping engine rumble when exiting a vehicle",
        "snippet": "if (APlayerController* PC = Cast<APlayerController>(DriverController))\n{\n    PC->ClientStopForceFeedback(EngineRumbleAsset, FName(\"VehicleEngine\"));\n}"
      },
      {
        "name": "PlayDynamicForceFeedback",
        "signature": "void APlayerController::PlayDynamicForceFeedback(float Intensity, float Duration, bool bAffectsLeftLarge, bool bAffectsLeftSmall, bool bAffectsRightLarge, bool bAffectsRightSmall, TEnumAsByte<EDynamicForceFeedbackAction::Type> Action, FLatentActionInfo LatentInfo)",
        "summary": "Complementary PlayerController helper for quick procedural rumble without creating a UForceFeedbackEffect asset.",
        "params": [
          [
            "Intensity",
            "Motor strength from 0.0 to 1.0."
          ],
          [
            "Duration",
            "Length of the pulse in seconds (-1 for indefinite)."
          ],
          [
            "bAffectsLeftLarge",
            "Drive the left heavy motor."
          ]
        ],
        "blueprint": "Play Dynamic Force Feedback",
        "gotcha": "For repeatable designer-tuned curves (like a double-thump shotgun kick), author a UForceFeedbackEffect asset instead of hardcoded dynamic pulses.",
        "snippetTitle": "Trigger a short procedural hit-confirm pulse",
        "snippet": "if (APlayerController* PC = GetOwningPlayerController())\n{\n    PC->ClientPlayForceFeedback(HitConfirmRumble, FForceFeedbackParameters());\n}"
      },
      {
        "name": "GetTotalDuration",
        "signature": "float GetTotalDuration() const",
        "summary": "Const query returning the cached duration of the effect for timing follow-up haptics or UI sync.",
        "params": [],
        "blueprint": "Get Duration",
        "gotcha": "If you modify ChannelDetails at runtime in C++, call GetDuration() to refresh the cached length.",
        "snippetTitle": "Log rumble duration before triggering a boss roar shake",
        "snippet": "if (BossRoarRumble)\n{\n    UE_LOG(LogTemp, Verbose, TEXT(\"Playing rumble for %.2fs\"), BossRoarRumble->GetDuration());\n}"
      }
    ]
  },
  {
    "name": "ASpectatorPawn",
    "category": "Player Settings, Input & Haptics",
    "categoryId": "player-settings-input",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/SpectatorPawn.h",
    "kind": "APawn class",
    "inherits": [
      "ADefaultPawn",
      "APawn",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Lightweight free-flying spectator pawn with smooth 6-DOF camera movement used for dead players, kill-cams, photo mode, and replay viewing.",
    "overview": "ASpectatorPawn is automatically spawned by AGameMode when a player enters NAME_Spectating state (such as waiting for respawn or joining mid-round). It uses USpectatorPawnMovement to fly smoothly through the level with optional world-collision checks and zero skeletal mesh or combat overhead.",
    "whenToUse": "Subclass ASpectatorPawn when you need custom free-cam spectator controls, photo mode cameras, or restricted spectator flight bounds in multiplayer matches.",
    "properties": [
      {
        "name": "MovementComponent",
        "type": "TObjectPtr<UPawnMovementComponent>",
        "desc": "USpectatorPawnMovement driving smooth 6-DOF flight and acceleration."
      },
      {
        "name": "CollisionComponent",
        "type": "TObjectPtr<USphereComponent>",
        "desc": "Small sphere collider preventing spectators from clipping through level walls if enabled."
      }
    ],
    "lifecycle": [
      {
        "name": "PossessedBy(AController* NewController)",
        "desc": "Called when a PlayerController switches to spectating."
      },
      {
        "name": "SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)",
        "desc": "Binds free-fly movement and look inputs."
      }
    ],
    "functions": [
      {
        "name": "MoveForward",
        "signature": "virtual void MoveForward(float Val) override",
        "summary": "Flies the spectator pawn forward or backward along the current camera control rotation (including pitch).",
        "params": [
          [
            "Val",
            "Input axis from -1.0 (backward) to 1.0 (forward)."
          ]
        ],
        "blueprint": "Add Movement Input",
        "gotcha": "Because ASpectatorPawn uses USpectatorPawnMovement, flying up/down follows camera pitch automatically unless you override MoveForward.",
        "snippetTitle": "Switch a dead player into spectator mode on the server",
        "snippet": "void AMyGameMode::EnterSpectatorMode(APlayerController* PC)\n{\n    if (PC)\n    {\n        PC->StartSpectatingOnly();\n        PC->ChangeState(NAME_Spectating);\n    }\n}"
      },
      {
        "name": "MoveRight",
        "signature": "virtual void MoveRight(float Val) override",
        "summary": "Strafes the spectator camera left or right perpendicular to the current view direction.",
        "params": [
          [
            "Val",
            "Input axis from -1.0 (left) to 1.0 (right)."
          ]
        ],
        "blueprint": "Add Movement Input",
        "gotcha": "Disable default legacy bindings by setting bAddDefaultMovementBindings = false in your subclass constructor when using Enhanced Input.",
        "snippetTitle": "Disable legacy movement bindings in a custom Enhanced Input spectator",
        "snippet": "AMySpectatorPawn::AMySpectatorPawn()\n{\n    bAddDefaultMovementBindings = false;\n}"
      },
      {
        "name": "MoveUp_World",
        "signature": "virtual void MoveUp_World(float Val) override",
        "summary": "Moves the spectator camera vertically along world +Z/-Z (like Q/E drone altitude controls).",
        "params": [
          [
            "Val",
            "Vertical input axis from -1.0 (down) to 1.0 (up)."
          ]
        ],
        "blueprint": "Add Movement Input (World Up)",
        "gotcha": "Set AGameModeBase::SpectatorClass to your custom subclass so the engine spawns it automatically.",
        "snippetTitle": "Bind altitude flight in a custom spectator pawn",
        "snippet": "void AMySpectatorPawn::HandleFlyVertical(const FInputActionValue& Value)\n{\n    MoveUp_World(Value.Get<float>());\n}"
      },
      {
        "name": "GetMovementComponent",
        "signature": "virtual UPawnMovementComponent* GetMovementComponent() const override",
        "summary": "Returns the USpectatorPawnMovement component so you can adjust spectator MaxSpeed or Acceleration dynamically (e.g. Shift to boost speed).",
        "params": [],
        "blueprint": "Get Movement Component",
        "gotcha": "Cast to USpectatorPawnMovement (or UFloatingPawnMovement) to modify MaxSpeed at runtime.",
        "snippetTitle": "Boost spectator flight speed while holding sprint",
        "snippet": "if (auto* MoveComp = Cast<UFloatingPawnMovement>(GetMovementComponent()))\n{\n    MoveComp->MaxSpeed = bBoostHeld ? 3000.0f : 1200.0f;\n}"
      }
    ]
  },
  {
    "name": "UCheatManager",
    "category": "Player Settings, Input & Haptics",
    "categoryId": "player-settings-input",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/CheatManager.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Developer console command hub owned by APlayerController for god mode, noclip, spawning items, skipping levels, and QA testing shortcuts.",
    "overview": "UCheatManager exposes Exec-flagged UFUNCTIONs directly to the in-game tilde console (~) without polluting your PlayerController or Character with debug code. Unreal automatically strips CheatManager from Shipping builds unless explicitly enabled, keeping production builds safe while supercharging QA and solo development.",
    "whenToUse": "Subclass UCheatManager and assign CheatClass on your APlayerController to add custom console cheats like GiveItem, SetHealth, UnlockAll, or SpawnBoss.",
    "properties": [
      {
        "name": "DebugCameraControllerRef",
        "type": "TObjectPtr<ADebugCameraController>",
        "desc": "Active debug camera controller when ToggleDebugCamera is enabled."
      }
    ],
    "lifecycle": [
      {
        "name": "InitCheatManager()",
        "desc": "Called when the CheatManager is created on the PlayerController."
      }
    ],
    "functions": [
      {
        "name": "God",
        "signature": "virtual void God()",
        "summary": "Toggles invulnerability (bCanBeDamaged = false) on the controlled pawn for rapid combat and level testing.",
        "params": [],
        "blueprint": "Console command: God",
        "gotcha": "Built-in God() toggles AActor::bCanBeDamaged; if you use GAS, also check or grant a Cheat.GodMode tag in your damage execution.",
        "snippetTitle": "Define custom Exec console commands in a UCheatManager subclass",
        "snippet": "UCLASS()\nclass UMyCheatManager : public UCheatManager\n{\n    GENERATED_BODY()\npublic:\n    UFUNCTION(Exec)\n    void GiveGold(int32 Amount);\n\n    UFUNCTION(Exec)\n    void TeleportToBoss();\n};"
      },
      {
        "name": "Ghost",
        "signature": "virtual void Ghost()",
        "summary": "Disables pawn collision and switches to flying mode (noclip) so you can inspect geometry and out-of-bounds triggers.",
        "params": [],
        "blueprint": "Console command: Ghost (restore with Walk)",
        "gotcha": "Call Walk to restore normal collision and gravity when finished.",
        "snippetTitle": "Assign your custom CheatManager class in APlayerController",
        "snippet": "AMyPlayerController::AMyPlayerController()\n{\n    CheatClass = UMyCheatManager::StaticClass();\n}"
      },
      {
        "name": "Slomo",
        "signature": "virtual void Slomo(float NewTimeDilation)",
        "summary": "Changes global world time dilation (e.g. Slomo 0.25 for quarter-speed animation inspection, Slomo 1 to reset).",
        "params": [
          [
            "NewTimeDilation",
            "Global time scale multiplier (e.g. 0.1 to 4.0)."
          ]
        ],
        "blueprint": "Console command: Slomo 0.25",
        "gotcha": "Extreme values below 0.01 or above 10.0 are clamped by AWorldSettings.",
        "snippetTitle": "Implement a custom GiveGold cheat targeting the player's pawn",
        "snippet": "void UMyCheatManager::GiveGold(int32 Amount)\n{\n    if (AMyPlayerController* PC = Cast<AMyPlayerController>(GetOuterAPlayerController()))\n    {\n        PC->ServerDebugGiveGold(Amount);\n    }\n}"
      },
      {
        "name": "GetOuterAPlayerController",
        "signature": "APlayerController* GetOuterAPlayerController() const",
        "summary": "Returns the owning APlayerController from inside any custom Exec cheat method.",
        "params": [],
        "blueprint": "Get Player Controller",
        "gotcha": "In multiplayer PIE, CheatManager runs on the client that typed the command—route state-changing cheats through a Server RPC guarded by #if !UE_BUILD_SHIPPING.",
        "snippetTitle": "Safely access the controlled pawn from a custom cheat",
        "snippet": "void UMyCheatManager::RefillHealth()\n{\n    if (APawn* Pawn = GetOuterAPlayerController()->GetPawn())\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Refilling health on %s\"), *Pawn->GetName());\n    }\n}"
      }
    ]
  }
];
