// Wave 11 — Enhanced Input Values, Components & Remapping (6 classes)
export const WAVE11_ENHANCED_INPUT = [
  {
    "name": "FInputActionValue",
    "category": "Enhanced Input Values, Components & Remapping",
    "categoryId": "wave11-enhanced-input",
    "accent": "pink",
    "module": "EnhancedInput",
    "buildCs": "EnhancedInput",
    "include": "InputActionValue.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "The value delivered by an Enhanced Input action: a button state, a single axis, or a 2D or 3D vector.",
    "overview": "FInputActionValue packages the input produced by a UInputAction. Its type is Boolean, Axis1D, Axis2D, or Axis3D, matching the action's Value Type. A jump button uses Boolean, a throttle uses Axis1D, walking and looking usually use Axis2D, and a spacecraft that moves in every direction can use Axis3D. Input modifiers and triggers read and transform these values before your character receives them.",
    "whenToUse": "Use FInputActionValue in Enhanced Input callbacks when you only need the current input. Use FInputActionInstance when the callback also needs timing or the trigger event, such as showing how long the player has charged an attack.",
    "properties": [
      {
        "name": "Value",
        "type": "FVector",
        "desc": "Protected storage for up to three input components. Read it through Get(), the index operator, or the Blueprint conversion functions."
      },
      {
        "name": "ValueType",
        "type": "EInputActionValueType",
        "desc": "Protected type tag. A default-constructed value is a Boolean with a zero value."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Get",
        "signature": "template<typename T> T Get() const",
        "summary": "Returns the stored input as bool, float, FVector2D, or FVector.",
        "params": [
          [
            "T",
            "The input type to read: bool, float (Axis1D), FVector2D (Axis2D), or FVector (Axis3D)."
          ]
        ],
        "blueprint": "Break Input Action Value; automatic conversions to bool, axes, and string",
        "gotcha": "Match the template type to the Input Action asset. Only bool, float, FVector2D, and FVector are supported.",
        "snippetTitle": "Move a character with an Axis2D action",
        "snippet": "#include \"InputActionValue.h\"\n\n// In the callback bound to an Axis2D Move action:\nconst FVector2D MoveAxis = Value.Get<FVector2D>();\nAddMovementInput(GetActorForwardVector(), MoveAxis.Y);\nAddMovementInput(GetActorRightVector(), MoveAxis.X);"
      },
      {
        "name": "GetMagnitude",
        "signature": "float GetMagnitude() const",
        "summary": "Returns the strength of the input. For Boolean and Axis1D values it returns the X component; for Axis2D and Axis3D it returns the length of the vector.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "For a negative Axis1D value, such as steering left, GetMagnitude() returns the negative X value unchanged. Use FMath::Abs if you need an unsigned strength.",
        "snippetTitle": "Read vehicle throttle strength",
        "snippet": "// Drive a vehicle engine sound from the throttle input.\nconst float Throttle = ThrottleValue.GetMagnitude();\nUE_LOG(LogTemp, Log, TEXT(\"Throttle: %.2f\"), Throttle);"
      },
      {
        "name": "IsNonZero",
        "signature": "bool IsNonZero(float Tolerance = KINDA_SMALL_NUMBER) const",
        "summary": "Returns true when the input reaches the given tolerance. Useful for deciding whether an idle character should start moving or breathing effects should change.",
        "params": [
          [
            "Tolerance (float)",
            "Minimum input length treated as nonzero. Defaults to KINDA_SMALL_NUMBER."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "To reshape stick input for every consumer of an action, add a dead-zone input modifier to the action or mapping instead of repeating checks in callbacks.",
        "snippetTitle": "Detect meaningful steering input",
        "snippet": "const bool bHasSteering = Value.IsNonZero(0.15f);\nif (!bHasSteering)\n{\n    StopSteeringAnimation();\n}"
      },
      {
        "name": "GetValueType",
        "signature": "EInputActionValueType GetValueType() const",
        "summary": "Returns which kind of input this value stores.",
        "params": [],
        "blueprint": "Break Input Action Value",
        "snippetTitle": "Confirm an action uses 2D look input",
        "snippet": "if (Value.GetValueType() == EInputActionValueType::Axis2D)\n{\n    const FVector2D Look = Value.Get<FVector2D>();\n    AddControllerYawInput(Look.X);\n}"
      },
      {
        "name": "ConvertToType",
        "signature": "FInputActionValue& ConvertToType(EInputActionValueType Type)",
        "summary": "Changes the value type in place and returns the same value. Components that the new type does not use are cleared to zero.",
        "params": [
          [
            "Type (EInputActionValueType)",
            "The desired value type."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The bool constructor is explicit, so write FInputActionValue(true) when creating a button value.",
        "snippetTitle": "Flatten a 3D flight input into 2D",
        "snippet": "FInputActionValue Horizontal(EInputActionValueType::Axis3D, FVector(1.f, 0.5f, 1.f));\nHorizontal.ConvertToType(EInputActionValueType::Axis2D); // Z becomes 0"
      },
      {
        "name": "Reset",
        "signature": "void Reset()",
        "summary": "Sets the stored input to zero while keeping its type.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Clear a stored movement value",
        "snippet": "FInputActionValue SimulatedMove(FVector2D(0.f, 1.f));\nSimulatedMove.Reset(); // Still Axis2D, now (0, 0)\nconst FString Debug = SimulatedMove.ToString();"
      },
      {
        "name": "ToString",
        "signature": "FString ToString() const",
        "summary": "Returns a readable string suited to the value type, for debugging controls.",
        "params": [],
        "blueprint": "To String (InputActionValue)",
        "snippetTitle": "Log camera input while tuning sensitivity",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Look input: %s\"), *Value.ToString());"
      }
    ],
    "relatedGuides": [
      {
        "title": "Enhanced Input in 5.9",
        "slug": "gameplay/enhanced-input"
      },
      {
        "title": "Side-by-Side Blueprint ↔ C++ Pattern Cookbook",
        "slug": "gameplay/blueprint-cpp-cookbook"
      },
      {
        "title": "C++ Cookbook: Recipes for Gameplay",
        "slug": "cpp/cookbook"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/EnhancedInput/FInputActionValue?application_version=5.9",
    "related": [
      "UInputAction",
      "FInputActionInstance",
      "UEnhancedInputComponent",
      "UEnhancedPlayerInput",
      "UEnhancedInputLibrary",
      "UInputModifier"
    ]
  },
  {
    "name": "FInputActionInstance",
    "category": "Enhanced Input Values, Components & Remapping",
    "categoryId": "wave11-enhanced-input",
    "accent": "pink",
    "module": "EnhancedInput",
    "buildCs": "EnhancedInput",
    "include": "InputAction.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Runtime state of one Enhanced Input action, including its current trigger event, combined value, and how long it has been active.",
    "overview": "UEnhancedPlayerInput keeps an FInputActionInstance for each action it evaluates. The instance combines every key or stick mapped to that action, applies modifiers, and runs triggers. Bind an Enhanced Input handler that takes const FInputActionInstance& to read timing information directly, for example to draw a bow charge meter or decide whether releasing a button fires a weak or strong shot.",
    "whenToUse": "Use FInputActionInstance when your handler needs timing or trigger state. Use FInputActionValue for simple handlers that only move the character or camera.",
    "properties": [
      {
        "name": "SourceAction",
        "type": "TObjectPtr<const UInputAction>",
        "desc": "Private reference to the Input Action asset that created this instance. Read it with GetSourceAction()."
      },
      {
        "name": "TriggerEvent",
        "type": "ETriggerEvent",
        "desc": "Protected current trigger event."
      },
      {
        "name": "LastTriggeredWorldTime",
        "type": "float",
        "desc": "Protected world time when the action last evaluated as triggered."
      },
      {
        "name": "ElapsedProcessedTime",
        "type": "float",
        "desc": "Protected time accumulated while the action is being processed."
      },
      {
        "name": "ElapsedTriggeredTime",
        "type": "float",
        "desc": "Protected time accumulated while the action is triggered."
      },
      {
        "name": "Triggers",
        "type": "TArray<TObjectPtr<UInputTrigger>>",
        "desc": "Protected triggers attached to this runtime instance."
      },
      {
        "name": "Modifiers",
        "type": "TArray<TObjectPtr<UInputModifier>>",
        "desc": "Protected modifiers attached to this runtime instance."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetValue",
        "signature": "FInputActionValue GetValue() const",
        "summary": "Returns the current action value.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Returns zero whenever the current trigger event is not ETriggerEvent::Triggered.",
        "snippetTitle": "Read the sprint action value",
        "snippet": "// Handler: void OnSprint(const FInputActionInstance& Instance)\nconst float SprintAmount = Instance.GetValue().Get<float>();\nUE_LOG(LogTemp, Log, TEXT(\"Sprint amount %.2f\"), SprintAmount);"
      },
      {
        "name": "GetElapsedTime",
        "signature": "float GetElapsedTime() const",
        "summary": "Returns the total time the action has spent evaluating its triggers, covering both Ongoing and Triggered states.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Include \"InputAction.h\" to use FInputActionInstance.",
        "snippetTitle": "Update a charged-shot meter",
        "snippet": "void AHeroCharacter::OnChargeShot(const FInputActionInstance& Instance)\n{\n    const float Charge = FMath::Clamp(Instance.GetElapsedTime() / 1.5f, 0.f, 1.f);\n    UpdateChargeMeter(Charge);\n}"
      },
      {
        "name": "GetTriggeredTime",
        "signature": "float GetTriggeredTime() const",
        "summary": "Returns only the time during which the action has been actively triggered.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Overheat a beam after prolonged firing",
        "snippet": "// Bound to ETriggerEvent::Triggered on a hold action.\nif (Instance.GetTriggeredTime() > 2.f)\n{\n    OverheatBeamWeapon();\n}"
      },
      {
        "name": "GetTriggerEvent",
        "signature": "ETriggerEvent GetTriggerEvent() const",
        "summary": "Returns the current trigger event for the action.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Release or cancel a charged arrow",
        "snippet": "if (Instance.GetTriggerEvent() == ETriggerEvent::Completed)\n{\n    ReleaseChargedArrow();\n}\nelse if (Instance.GetTriggerEvent() == ETriggerEvent::Canceled)\n{\n    CancelChargedArrow();\n}"
      },
      {
        "name": "GetLastTriggeredWorldTime",
        "signature": "float GetLastTriggeredWorldTime() const",
        "summary": "Returns the world time at which the action was last actively triggered.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Use the same world clock as the player whose input you are inspecting.",
        "snippetTitle": "Measure time since the last dodge input",
        "snippet": "const float SinceLastDodge = GetWorld()->GetTimeSeconds() - Instance.GetLastTriggeredWorldTime();\nUE_LOG(LogTemp, Verbose, TEXT(\"Last dodge input %.2f seconds ago\"), SinceLastDodge);"
      },
      {
        "name": "GetSourceAction",
        "signature": "TObjectPtr<const UInputAction> GetSourceAction() const",
        "summary": "Returns the Input Action asset behind this instance, allowing one handler to serve several actions.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Handle several character actions in one callback",
        "snippet": "const UInputAction* Action = Instance.GetSourceAction();\nif (Action == JumpAction)\n{\n    Jump();\n}\nelse if (Action == CrouchAction)\n{\n    Crouch();\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Enhanced Input in 5.9",
        "slug": "gameplay/enhanced-input"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/EnhancedInput/FInputActionInstance?application_version=5.9",
    "related": [
      "FInputActionValue",
      "UInputAction",
      "UEnhancedPlayerInput",
      "UInputTrigger",
      "UInputModifier",
      "UEnhancedInputComponent"
    ]
  },
  {
    "name": "UInputComponent",
    "category": "Enhanced Input Values, Components & Remapping",
    "categoryId": "wave11-enhanced-input",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/InputComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UObject",
      "UActorComponent"
    ],
    "children": [
      "UEnhancedInputComponent"
    ],
    "oneLiner": "Component that connects player input to an actor's functions.",
    "overview": "UInputComponent stores input bindings. Pawns receive one when possessed, and any actor can enable input to receive its own bindings. The base component binds named actions and axes from the project input settings, or binds directly to keys. UEnhancedInputComponent derives from UInputComponent and adds bindings for Enhanced Input action assets. Each player has a stack of input components; priority and blocking decide which component receives input first.",
    "whenToUse": "Use UEnhancedInputComponent for new game controls. Keep using UInputComponent for legacy bindings, direct debug keys, or shared logic such as clearing bindings and blocking input to lower components.",
    "properties": [
      {
        "name": "Priority",
        "type": "int32",
        "desc": "Priority assigned to this component when it is pushed onto the input stack."
      },
      {
        "name": "bBlockInput",
        "type": "uint8",
        "desc": "When true, prevents input from reaching components lower on the input stack."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "BindAction",
        "signature": "template<class UserClass> FInputActionBinding& BindAction(const FName ActionName, const EInputEvent KeyEvent, UserClass* Object, typename FInputActionHandlerSignature::TMethodPtr<UserClass> Func)",
        "summary": "Binds a member function to an action mapping defined in the project input settings.",
        "params": [
          [
            "ActionName (FName)",
            "Name of the action mapping in project settings."
          ],
          [
            "KeyEvent (EInputEvent)",
            "Event that runs the handler, such as IE_Pressed or IE_Released."
          ],
          [
            "Object / Func",
            "Object to call and its handler function."
          ]
        ],
        "blueprint": "Input Action events",
        "gotcha": "UEnhancedInputComponent deletes this legacy overload by default. Call through the base UInputComponent pointer, or migrate the binding to an Input Action asset. The returned reference is valid only until another action is bound.",
        "snippetTitle": "Bind a legacy interact action",
        "snippet": "#include \"Components/InputComponent.h\"\n\n// PlayerInputComponent is the UInputComponent passed to SetupPlayerInputComponent.\nPlayerInputComponent->BindAction(TEXT(\"Interact\"), IE_Pressed, this, &AHeroCharacter::Interact);"
      },
      {
        "name": "BindKey",
        "signature": "template<class UserClass> FInputKeyBinding& BindKey(const FKey Key, const EInputEvent KeyEvent, UserClass* Object, typename FInputActionHandlerSignature::TMethodPtr<UserClass> Func)",
        "summary": "Binds a handler directly to a specific key without creating a named mapping.",
        "params": [
          [
            "Key (FKey)",
            "The key to listen for."
          ],
          [
            "KeyEvent (EInputEvent)",
            "Key event that triggers the handler."
          ]
        ],
        "blueprint": "Keyboard Event",
        "gotcha": "Hard-coded keys cannot be remapped easily by players. Prefer Enhanced Input actions for normal gameplay controls.",
        "snippetTitle": "Add a debug overlay hotkey",
        "snippet": "InputComponent->BindKey(EKeys::F9, IE_Pressed, this, &AMyPlayerController::ToggleDebugOverlay);"
      },
      {
        "name": "BindAxis",
        "signature": "template<class UserClass> FInputAxisBinding& BindAxis(const FName AxisName, UserClass* Object, typename FInputAxisHandlerSignature::TMethodPtr<UserClass> Func)",
        "summary": "Binds a handler that receives a float value from a named axis mapping.",
        "params": [
          [
            "AxisName (FName)",
            "Name of the axis mapping."
          ]
        ],
        "blueprint": "Input Axis events",
        "snippetTitle": "Bind a legacy forward-movement axis",
        "snippet": "InputComponent->BindAxis(TEXT(\"MoveForward\"), this, &AHeroCharacter::MoveForward);\n\n// void AHeroCharacter::MoveForward(float Amount);"
      },
      {
        "name": "GetAxisValue",
        "signature": "float GetAxisValue(const FName AxisName) const",
        "summary": "Returns the current value of the named axis.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Poll the current steering axis",
        "snippet": "if (InputComponent)\n{\n    const float Steering = InputComponent->GetAxisValue(TEXT(\"Turn\"));\n    UE_LOG(LogTemp, Verbose, TEXT(\"Steering %.2f\"), Steering);\n}"
      },
      {
        "name": "ClearBindingsForObject",
        "signature": "virtual void ClearBindingsForObject(UObject* InOwner)",
        "summary": "Removes input callback delegates that belong to a given object.",
        "params": [
          [
            "InOwner (UObject*)",
            "Object whose callback delegates should be removed."
          ]
        ],
        "blueprint": "C++ only",
        "snippetTitle": "Remove a dropped weapon's input callbacks",
        "snippet": "// Stop a dropped weapon from receiving input through its owner.\nPlayerInputComponent->ClearBindingsForObject(DroppedWeapon);"
      },
      {
        "name": "RemoveActionBinding",
        "signature": "void RemoveActionBinding(FName ActionName, EInputEvent KeyEvent)",
        "summary": "Removes the action binding for a named action and key event.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Use ClearActionBindings() to remove every action binding.",
        "snippetTitle": "Disable firing during a tutorial",
        "snippet": "// Disable the legacy fire action during a tutorial.\nInputComponent->RemoveActionBinding(TEXT(\"Fire\"), IE_Pressed);"
      }
    ],
    "relatedGuides": [
      {
        "title": "Enhanced Input in 5.9",
        "slug": "gameplay/enhanced-input"
      },
      {
        "title": "Side-by-Side Blueprint ↔ C++ Pattern Cookbook",
        "slug": "gameplay/blueprint-cpp-cookbook"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Components/UInputComponent?application_version=5.9",
    "related": [
      "UEnhancedInputComponent",
      "UPlayerInput",
      "UEnhancedPlayerInput",
      "APlayerController",
      "AActor"
    ]
  },
  {
    "name": "UEnhancedPlayerInput",
    "category": "Enhanced Input Values, Components & Remapping",
    "categoryId": "wave11-enhanced-input",
    "accent": "pink",
    "module": "EnhancedInput",
    "buildCs": "EnhancedInput",
    "include": "EnhancedPlayerInput.h",
    "kind": "UPlayerInput class",
    "inherits": [
      "UObject",
      "UPlayerInput"
    ],
    "children": [],
    "oneLiner": "Per-player object that evaluates Enhanced Input mappings and stores the runtime state of each action.",
    "overview": "Every local player controller owns a UPlayerInput. When the project uses Enhanced Input, that object is a UEnhancedPlayerInput. It holds the applied mapping contexts, evaluates keys, runs modifiers and triggers, and dispatches callbacks through the input component stack. Game code usually changes controls through UEnhancedInputLocalPlayerSubsystem and reads results from UEnhancedPlayerInput.",
    "whenToUse": "Use UEnhancedInputLocalPlayerSubsystem to add and remove mapping contexts. Use UEnhancedPlayerInput to poll an action's value, inspect its runtime instance, or inject simulated input. For callback-driven controls, bind actions on UEnhancedInputComponent.",
    "properties": [
      {
        "name": "ActionInstanceData",
        "type": "TMap<TObjectPtr<const UInputAction>, FInputActionInstance>",
        "desc": "Protected runtime instances, keyed by Input Action. Read individual entries with FindActionInstanceData()."
      },
      {
        "name": "EnhancedActionMappings",
        "type": "TArray<FEnhancedActionKeyMapping>",
        "desc": "Private list of currently active key mappings. Read it through GetEnhancedActionMappingsView()."
      },
      {
        "name": "CurrentInputMode",
        "type": "FGameplayTagContainer",
        "desc": "Private set of gameplay tags describing the current input mode. Read it with GetCurrentInputMode()."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetActionValue",
        "signature": "FInputActionValue GetActionValue(TObjectPtr<const UInputAction> ForAction) const",
        "summary": "Returns the current value of an action for this player.",
        "params": [
          [
            "ForAction (const UInputAction*)",
            "Input Action to read."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "If the action is not currently triggering, this returns a zero value of the appropriate type, even if the player is partway through a hold trigger.",
        "snippetTitle": "Poll movement input",
        "snippet": "#include \"EnhancedPlayerInput.h\"\n\nif (UEnhancedPlayerInput* Input = Cast<UEnhancedPlayerInput>(PC->PlayerInput))\n{\n    const FVector2D Move = Input->GetActionValue(MoveAction).Get<FVector2D>();\n    UE_LOG(LogTemp, Verbose, TEXT(\"Move: %s\"), *Move.ToString());\n}"
      },
      {
        "name": "FindActionInstanceData",
        "signature": "const FInputActionInstance* FindActionInstanceData(TObjectPtr<const UInputAction> ForAction) const",
        "summary": "Finds the runtime instance of an action, or returns nullptr if that action is not available.",
        "params": [
          [
            "ForAction (const UInputAction*)",
            "Input Action whose state is requested."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Check for nullptr before using the returned pointer.",
        "snippetTitle": "Show reload progress from the action state",
        "snippet": "if (const UEnhancedPlayerInput* Input = Cast<UEnhancedPlayerInput>(PC->PlayerInput))\n{\n    if (const FInputActionInstance* State = Input->FindActionInstanceData(ReloadAction))\n    {\n        ReloadProgress = State->GetElapsedTime();\n    }\n}"
      },
      {
        "name": "InjectInputForAction",
        "signature": "void InjectInputForAction(TObjectPtr<const UInputAction> Action, FInputActionValue RawValue, const TArray<UInputModifier*>& Modifiers = {}, const TArray<UInputTrigger*>& Triggers = {})",
        "summary": "Simulates input for an action, running its modifiers and delegates as if the input came from the underlying input system. The action's own modifiers and triggers are applied as well.",
        "params": [
          [
            "Action",
            "Input Action to simulate."
          ],
          [
            "RawValue (FInputActionValue)",
            "Raw simulated input."
          ],
          [
            "Modifiers",
            "Additional modifiers for this injected input."
          ],
          [
            "Triggers",
            "Additional triggers for this injected input."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Construct the value with the type declared by the target Input Action.",
        "snippetTitle": "Drive movement from a touch joystick",
        "snippet": "// An on-screen touch joystick drives the same movement action as the keyboard.\nif (UEnhancedPlayerInput* Input = Cast<UEnhancedPlayerInput>(PC->PlayerInput))\n{\n    Input->InjectInputForAction(MoveAction, FInputActionValue(TouchStickValue));\n}"
      },
      {
        "name": "GetEnhancedActionMappingsView",
        "signature": "TConstArrayView<const FEnhancedActionKeyMapping> GetEnhancedActionMappingsView() const",
        "summary": "Returns a read-only view of the current Enhanced Input action mappings.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Do not keep references to these mappings or their triggers and modifiers. They are recreated whenever control mappings are rebuilt.",
        "snippetTitle": "Count controls the player can remap",
        "snippet": "#include \"EnhancedInputLibrary.h\"\n\nint32 RemappableCount = 0;\nfor (const FEnhancedActionKeyMapping& Mapping : Input->GetEnhancedActionMappingsView())\n{\n    if (UEnhancedInputLibrary::IsActionKeyMappingPlayerMappable(Mapping))\n    {\n        ++RemappableCount;\n    }\n}"
      },
      {
        "name": "AddIgnoredKey",
        "signature": "void AddIgnoredKey(const FKey& Key, const UInputAction* Action)",
        "summary": "Skips one key-to-action mapping until the key is released or is observed to be no longer held.",
        "params": [
          [
            "Key (FKey)",
            "Key to ignore."
          ],
          [
            "Action (const UInputAction*)",
            "Action whose mapping to that key is skipped."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "RemoveIgnoredKey(Key) clears the ignored marker for every action mapped to that key.",
        "snippetTitle": "Ignore a held key after closing a menu",
        "snippet": "// Closing a menu with Space should not also make the character jump.\nInput->AddIgnoredKey(EKeys::SpaceBar, JumpAction);"
      },
      {
        "name": "FlushPressedKeys",
        "signature": "virtual void FlushPressedKeys() override",
        "summary": "Clears the player's pressed-key state, for example when control passes from gameplay to a menu.",
        "params": [],
        "blueprint": "Flush Player Input (UEnhancedInputLibrary)",
        "snippetTitle": "Clear held controls when pausing",
        "snippet": "void AMyPlayerController::OpenPauseMenu()\n{\n    if (PlayerInput)\n    {\n        PlayerInput->FlushPressedKeys();\n    }\n    SetPause(true);\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Enhanced Input in 5.9",
        "slug": "gameplay/enhanced-input"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/EnhancedInput/UEnhancedPlayerInput?application_version=5.9",
    "related": [
      "UPlayerInput",
      "UEnhancedInputLocalPlayerSubsystem",
      "FInputActionInstance",
      "FInputActionValue",
      "UInputMappingContext",
      "UEnhancedInputLibrary",
      "APlayerController"
    ]
  },
  {
    "name": "UPlayerMappableKeySettings",
    "category": "Enhanced Input Values, Components & Remapping",
    "categoryId": "wave11-enhanced-input",
    "accent": "pink",
    "module": "EnhancedInput",
    "buildCs": "EnhancedInput",
    "include": "PlayerMappableKeySettings.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Metadata that identifies a control the player is allowed to remap, including the name and category shown in a controls menu.",
    "overview": "UPlayerMappableKeySettings describes a remappable control. It can be attached to an Input Action or to an individual action key mapping. Its unique Name identifies the mapping when player choices are saved, while DisplayName and DisplayCategory provide localized text for the settings screen. UEnhancedInputUserSettings uses these settings when managing custom key bindings.",
    "whenToUse": "Use this class to define which controls appear in a key-rebinding menu. Use UEnhancedInputUserSettings to apply and save the player's chosen keys.",
    "properties": [
      {
        "name": "Name",
        "type": "FName",
        "desc": "Unique name under which this player mapping is saved."
      },
      {
        "name": "DisplayName",
        "type": "FText",
        "desc": "Localized name shown to the player, such as \"Jump\"."
      },
      {
        "name": "DisplayCategory",
        "type": "FText",
        "desc": "Localized category used to group controls, such as \"Movement\" or \"Combat\"."
      },
      {
        "name": "Metadata",
        "type": "TObjectPtr<UObject>",
        "desc": "Optional related data, such as an icon or an ability asset."
      },
      {
        "name": "SupportedKeyProfileIds",
        "type": "TArray<FString>",
        "desc": "Key profiles in which this mapping is added. If empty, the mapping is not filtered by profile."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetMappingName",
        "signature": "virtual FName GetMappingName() const",
        "summary": "Returns the stable Name of this player mapping.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Keep Name stable after release: it is the identifier saved with the player's controls. Changing localized DisplayName does not change this identifier.",
        "snippetTitle": "Find the saved identifier for Jump",
        "snippet": "#include \"InputAction.h\"\n#include \"PlayerMappableKeySettings.h\"\n\nif (const UPlayerMappableKeySettings* Settings = JumpAction->GetPlayerMappableKeySettings())\n{\n    const FName SavedMappingName = Settings->GetMappingName();\n    UE_LOG(LogTemp, Log, TEXT(\"Jump mapping: %s\"), *SavedMappingName.ToString());\n}"
      },
      {
        "name": "MakeMappingName",
        "signature": "virtual FName MakeMappingName(const FEnhancedActionKeyMapping* OwningActionKeyMapping) const",
        "summary": "Virtual function that produces a mapping name for an owning action key mapping. Custom subclasses can override it.",
        "params": [
          [
            "OwningActionKeyMapping",
            "The key mapping that owns these settings."
          ]
        ],
        "blueprint": "C++ only",
        "snippetTitle": "Extend mapping-name creation in a subclass",
        "snippet": "// HeroKeySettings.h: custom settings for a project-specific controls menu.\nUCLASS(EditInlineNew)\nclass UHeroKeySettings : public UPlayerMappableKeySettings\n{\n    GENERATED_BODY()\n\npublic:\n    virtual FName MakeMappingName(const FEnhancedActionKeyMapping* OwningActionKeyMapping) const override\n    {\n        return Super::MakeMappingName(OwningActionKeyMapping);\n    }\n};"
      },
      {
        "name": "GetKnownMappingNames",
        "signature": "static const TArray<FName>& GetKnownMappingNames()",
        "summary": "Editor-only list of mapping names currently in use. It is mainly intended for the GetOptions metadata that gives an FName property a dropdown in the Details panel.",
        "params": [],
        "blueprint": "C++ only (editor)",
        "gotcha": "This function is compiled only WITH_EDITOR. Do not call it unconditionally from runtime game code.",
        "snippetTitle": "Inspect known remappable controls in the editor",
        "snippet": "#if WITH_EDITOR\nconst TArray<FName>& KnownMappings = UPlayerMappableKeySettings::GetKnownMappingNames();\nUE_LOG(LogTemp, Log, TEXT(\"%d remappable controls\"), KnownMappings.Num());\n#endif"
      }
    ],
    "relatedGuides": [
      {
        "title": "Enhanced Input in 5.9",
        "slug": "gameplay/enhanced-input"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/EnhancedInput/UPlayerMappableKeySettings?application_version=5.9",
    "related": [
      "UEnhancedInputUserSettings",
      "UInputAction",
      "UInputMappingContext",
      "UEnhancedInputLibrary"
    ]
  },
  {
    "name": "UEnhancedInputLibrary",
    "category": "Enhanced Input Values, Components & Remapping",
    "categoryId": "wave11-enhanced-input",
    "accent": "pink",
    "module": "EnhancedInput",
    "buildCs": "EnhancedInput",
    "include": "EnhancedInputLibrary.h",
    "kind": "Blueprint function library",
    "inherits": [
      "UObject",
      "UBlueprintFunctionLibrary"
    ],
    "children": [],
    "oneLiner": "Static helper functions for converting input values, inspecting remappable mappings, rebuilding controls, and flushing player input.",
    "overview": "UEnhancedInputLibrary groups Enhanced Input utilities that do not belong to one player or component. Several of its functions power Blueprint nodes, including breaking and making input action values. C++ uses the same functions to list remappable controls and to request a mapping rebuild after changing a mapping context at runtime.",
    "whenToUse": "Use this library for standalone helper operations. Use UEnhancedInputLocalPlayerSubsystem to change one local player's active mapping contexts, and UEnhancedPlayerInput to read that player's current input.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetPlayerMappableKeySettings",
        "signature": "static UPlayerMappableKeySettings* GetPlayerMappableKeySettings(const FEnhancedActionKeyMapping& ActionKeyMapping)",
        "summary": "Returns the remapping settings owned by the key mapping or by its referenced Input Action, according to the mapping's setting behavior.",
        "params": [
          [
            "ActionKeyMapping (const FEnhancedActionKeyMapping&)",
            "Mapping to inspect."
          ]
        ],
        "blueprint": "Get Player Mappable Key Settings",
        "gotcha": "The result can be null for controls that the player cannot remap.",
        "snippetTitle": "Build a controls menu from a mapping context",
        "snippet": "#include \"EnhancedInputLibrary.h\"\n#include \"InputMappingContext.h\"\n#include \"PlayerMappableKeySettings.h\"\n\nfor (const FEnhancedActionKeyMapping& Mapping : DefaultMappingContext->GetMappings())\n{\n    if (UPlayerMappableKeySettings* Settings = UEnhancedInputLibrary::GetPlayerMappableKeySettings(Mapping))\n    {\n        AddControlsMenuRow(Settings->Name, Settings->DisplayName, Settings->DisplayCategory);\n    }\n}"
      },
      {
        "name": "GetMappingName",
        "signature": "static FName GetMappingName(const FEnhancedActionKeyMapping& ActionKeyMapping)",
        "summary": "Returns the player-mappable name of a key mapping.",
        "params": [],
        "blueprint": "Get Mapping Name",
        "snippetTitle": "Log a remappable mapping name",
        "snippet": "const FName MappingName = UEnhancedInputLibrary::GetMappingName(Mapping);\nif (!MappingName.IsNone())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Remappable control: %s\"), *MappingName.ToString());\n}"
      },
      {
        "name": "IsActionKeyMappingPlayerMappable",
        "signature": "static bool IsActionKeyMappingPlayerMappable(const FEnhancedActionKeyMapping& ActionKeyMapping)",
        "summary": "Returns true if the mapping has player-mappable key settings or is marked as player mappable.",
        "params": [],
        "blueprint": "Is Player Mappable",
        "snippetTitle": "Enable a rebind button for supported controls",
        "snippet": "const bool bCanRebind = UEnhancedInputLibrary::IsActionKeyMappingPlayerMappable(Mapping);\nSetRebindButtonEnabled(bCanRebind);"
      },
      {
        "name": "RequestRebuildControlMappingsUsingContext",
        "signature": "static void RequestRebuildControlMappingsUsingContext(const UInputMappingContext* Context, bool bForceImmediately = false)",
        "summary": "Flags every Enhanced Input subsystem using the given context to reapply its control mappings.",
        "params": [
          [
            "Context (const UInputMappingContext*)",
            "Context whose users need rebuilding."
          ],
          [
            "bForceImmediately (bool)",
            "If true, rebuild now instead of at the end of the frame."
          ]
        ],
        "blueprint": "Request Rebuild Control Mappings Using Context",
        "gotcha": "By default the rebuild happens at the end of the frame. Pass true for bForceImmediately to rebuild synchronously so the changes are available in the same frame.",
        "snippetTitle": "Apply runtime changes to vehicle controls",
        "snippet": "// DefaultMappingContext was edited at runtime.\nUEnhancedInputLibrary::RequestRebuildControlMappingsUsingContext(DefaultMappingContext);"
      },
      {
        "name": "BreakInputActionValue",
        "signature": "static void BreakInputActionValue(FInputActionValue InActionValue, double& X, double& Y, double& Z, EInputActionValueType& Type)",
        "summary": "Splits an input value into X, Y, and Z components and its type. Axes unused by that type are zero.",
        "params": [],
        "blueprint": "Break Input Action Value",
        "snippetTitle": "Inspect all components of drone input",
        "snippet": "double X = 0.0, Y = 0.0, Z = 0.0;\nEInputActionValueType Type;\nUEnhancedInputLibrary::BreakInputActionValue(Value, X, Y, Z, Type);\nUE_LOG(LogTemp, Log, TEXT(\"Drone input: %.2f %.2f %.2f\"), X, Y, Z);"
      },
      {
        "name": "MakeInputActionValueOfType",
        "signature": "static FInputActionValue MakeInputActionValueOfType(double X, double Y, double Z, const EInputActionValueType ValueType)",
        "summary": "Builds an input action value of a specified type, ignoring unused axes.",
        "params": [],
        "blueprint": "Make Input Action Value",
        "gotcha": "Epic notes that this function is intended for input modifiers that transform an existing value.",
        "snippetTitle": "Create an automatic forward input",
        "snippet": "const FInputActionValue AutoRun =\n    UEnhancedInputLibrary::MakeInputActionValueOfType(1.0, 0.0, 0.0, EInputActionValueType::Axis1D);"
      },
      {
        "name": "FlushPlayerInput",
        "signature": "static void FlushPlayerInput(APlayerController* PlayerController)",
        "summary": "Flushes the pressed keys of a player controller.",
        "params": [
          [
            "PlayerController (APlayerController*)",
            "Controller whose pressed keys should be cleared."
          ]
        ],
        "blueprint": "Flush Player Input",
        "snippetTitle": "Clear input after skipping a cutscene",
        "snippet": "// After a cutscene is skipped with a held button:\nUEnhancedInputLibrary::FlushPlayerInput(PC);"
      }
    ],
    "relatedGuides": [
      {
        "title": "Enhanced Input in 5.9",
        "slug": "gameplay/enhanced-input"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/EnhancedInput/UEnhancedInputLibrary?application_version=5.9",
    "related": [
      "UEnhancedInputLocalPlayerSubsystem",
      "UEnhancedPlayerInput",
      "FInputActionValue",
      "UInputMappingContext",
      "UPlayerMappableKeySettings"
    ]
  }
];
