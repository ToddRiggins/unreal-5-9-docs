// Wave 9 — Chaos Vehicles, Cloth & Physics Control (10 classes)
export const WAVE9_CHAOS_VEHICLES_PHYSICS = [
  {
    "name": "AWheeledVehiclePawn",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "ChaosVehicles",
    "buildCs": "ChaosVehicles",
    "include": "WheeledVehiclePawn.h",
    "kind": "APawn (Chaos Vehicles plugin)",
    "inherits": [
      "APawn",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The ready-made pawn for cars, trucks, and bikes: a skeletal mesh chassis plus a Chaos wheeled vehicle movement component.",
    "overview": "AWheeledVehiclePawn is the Chaos Vehicles equivalent of a Unity car prefab built on WheelColliders, or a Godot VehicleBody3D scene. It derives from APawn and creates two default components: a USkeletalMeshComponent that is the root (the vehicle body, with physics bodies for the chassis and wheels) and a UChaosWheeledVehicleMovementComponent that runs the engine, transmission, suspension, and wheel simulation. You normally subclass it in C++ or Blueprint, assign a skeletal mesh and wheel setups, and feed throttle, brake, and steering input into the movement component.",
    "whenToUse": "Use AWheeledVehiclePawn when you want a drivable wheeled vehicle without building the physics setup yourself. For characters on foot use ACharacter; for custom vehicles assembled from separate simulated parts, look at the Chaos Modular Vehicle plugin instead.",
    "properties": [
      {
        "name": "Mesh",
        "type": "USkeletalMeshComponent*",
        "desc": "The skeletal mesh chassis. It is the root component and simulates physics."
      },
      {
        "name": "VehicleMovementComponent",
        "type": "UChaosVehicleMovementComponent*",
        "desc": "The movement component that simulates the vehicle. For wheeled vehicles this is a UChaosWheeledVehicleMovementComponent."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetMesh",
        "signature": "USkeletalMeshComponent* GetMesh() const",
        "summary": "Returns the vehicle's skeletal mesh component.",
        "params": [],
        "blueprint": "Get Mesh",
        "gotcha": "The mesh needs a Physics Asset with bodies for the chassis and wheels; a plain render mesh will not simulate.",
        "snippetTitle": "Read the chassis mesh",
        "snippet": "#include \"WheeledVehiclePawn.h\"\n\nvoid AMyCar::LogChassis()\n{\n    if (USkeletalMeshComponent* Chassis = GetMesh())\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Chassis: %s\"), *Chassis->GetName());\n    }\n}"
      },
      {
        "name": "GetVehicleMovementComponent",
        "signature": "UChaosVehicleMovementComponent* GetVehicleMovementComponent() const",
        "summary": "Returns the movement component that drives the simulation.",
        "params": [],
        "blueprint": "C++ accessor",
        "gotcha": "Cast the result to UChaosWheeledVehicleMovementComponent before calling wheel-specific functions such as SetThrottleInput.",
        "snippetTitle": "Get the wheeled movement component",
        "snippet": "#include \"ChaosWheeledVehicleMovementComponent.h\"\n\nUChaosWheeledVehicleMovementComponent* AMyCar::GetWheeledMovement() const\n{\n    return Cast<UChaosWheeledVehicleMovementComponent>(GetVehicleMovementComponent());\n}"
      },
      {
        "name": "GetVehicleMovement",
        "signature": "UChaosVehicleMovementComponent* GetVehicleMovement() const",
        "summary": "Blueprint-friendly accessor that returns the same movement component.",
        "params": [],
        "blueprint": "Get Vehicle Movement",
        "gotcha": "In C++ either accessor works; GetVehicleMovement is the one exposed to Blueprint as a pure node.",
        "snippetTitle": "Forward throttle input from an Enhanced Input action",
        "snippet": "void AMyCar::Throttle(const FInputActionValue& Value)\n{\n    if (UChaosWheeledVehicleMovementComponent* Move = GetWheeledMovement())\n    {\n        Move->SetThrottleInput(Value.Get<float>());\n    }\n}"
      }
    ],
    "related": [
      "UChaosWheeledVehicleMovementComponent",
      "UChaosVehicleWheel",
      "UChaosVehicleMovementComponent",
      "APawn"
    ]
  },
  {
    "name": "UChaosWheeledVehicleMovementComponent",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "ChaosVehicles",
    "buildCs": "ChaosVehicles",
    "include": "ChaosWheeledVehicleMovementComponent.h",
    "kind": "UPawnMovementComponent (Chaos Vehicles plugin)",
    "inherits": [
      "UChaosVehicleMovementComponent",
      "UPawnMovementComponent",
      "UNavMovementComponent",
      "UMovementComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The Chaos vehicle simulation component: engine, transmission, differential, suspension, wheels, steering, throttle, and brakes.",
    "overview": "UChaosWheeledVehicleMovementComponent is the brain of a wheeled vehicle, similar to combining Unity WheelColliders with a car controller script, or Godot's VehicleBody3D plus VehicleWheel3D nodes. Each physics step it reads the driver inputs, runs the engine and gearbox model, applies suspension and tire forces through the wheel setups, and moves the skeletal mesh chassis. It also exposes the current gear, engine RPM, and forward speed so HUDs and engine sounds can react.",
    "whenToUse": "Use it (through AWheeledVehiclePawn) for arcade-to-simulation cars. Tune EngineSetup, TransmissionSetup, DifferentialSetup, and WheelSetups in the Details panel or in C++, and drive it with SetThrottleInput, SetBrakeInput, and SetSteeringInput.",
    "properties": [
      {
        "name": "WheelSetups",
        "type": "TArray<FChaosWheelSetup>",
        "desc": "Which wheel class and bone each wheel uses."
      },
      {
        "name": "EngineSetup",
        "type": "FVehicleEngineConfig",
        "desc": "Torque curve, max RPM, and engine braking."
      },
      {
        "name": "TransmissionSetup",
        "type": "FVehicleTransmissionConfig",
        "desc": "Automatic or manual gearbox, gear ratios, and shift times."
      },
      {
        "name": "DifferentialSetup",
        "type": "FVehicleDifferentialConfig",
        "desc": "Front-wheel, rear-wheel, or all-wheel drive split."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetThrottleInput",
        "signature": "void SetThrottleInput(float Throttle)",
        "summary": "Sets the throttle input, usually from 0 to 1, for the simulation.",
        "params": [
          [
            "Throttle (float)",
            "Throttle amount, usually 0 to 1."
          ]
        ],
        "blueprint": "Set Throttle Input",
        "gotcha": "Call this continuously (for example from an input action's Triggered event) because the value represents the current pedal position.",
        "snippetTitle": "Apply throttle",
        "snippet": "#include \"ChaosWheeledVehicleMovementComponent.h\"\n\nvoid UMyCarMovement::ApplyThrottle(float Value)\n{\n    SetThrottleInput(FMath::Clamp(Value, 0.f, 1.f));\n}"
      },
      {
        "name": "SetSteeringInput",
        "signature": "void SetSteeringInput(float Steering)",
        "summary": "Sets the steering input from -1 (left) to 1 (right).",
        "params": [
          [
            "Steering (float)",
            "Steering amount."
          ]
        ],
        "blueprint": "Set Steering Input",
        "gotcha": "The steering setup scales the angle with speed, so raw input is not the final wheel angle.",
        "snippetTitle": "Steer left or right",
        "snippet": "void UMyCarMovement::ApplySteering(float Value)\n{\n    SetSteeringInput(FMath::Clamp(Value, -1.f, 1.f));\n}"
      },
      {
        "name": "GetForwardSpeed",
        "signature": "float GetForwardSpeed() const",
        "summary": "Returns the vehicle speed along its forward axis in cm/s.",
        "params": [],
        "blueprint": "Get Forward Speed",
        "gotcha": "Multiply by 0.036 to convert cm/s to km/h for a speedometer.",
        "snippetTitle": "Show speed in km/h",
        "snippet": "float UMyCarMovement::GetSpeedKmh() const\n{\n    return GetForwardSpeed() * 0.036f;\n}"
      },
      {
        "name": "SetTargetGear",
        "signature": "void SetTargetGear(int32 GearNum, bool bImmediate)",
        "summary": "Selects a target gear for manual shifting (negative for reverse, 0 for neutral).",
        "params": [
          [
            "GearNum (int32)",
            "Gear to shift to."
          ],
          [
            "bImmediate (bool)",
            "Skip the shift time and change immediately."
          ]
        ],
        "blueprint": "Set Target Gear",
        "gotcha": "Manual gear selection only matters when the transmission is not automatic (bUseAutomaticGears = false).",
        "snippetTitle": "Shift up manually",
        "snippet": "void UMyCarMovement::ShiftUp()\n{\n    SetTargetGear(GetCurrentGear() + 1, false);\n}"
      }
    ],
    "related": [
      "AWheeledVehiclePawn",
      "UChaosVehicleWheel",
      "UChaosVehicleMovementComponent",
      "UPawnMovementComponent"
    ]
  },
  {
    "name": "UChaosVehicleWheel",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "ChaosVehicles",
    "buildCs": "ChaosVehicles",
    "include": "ChaosVehicleWheel.h",
    "kind": "UObject wheel settings class (Chaos Vehicles plugin)",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Per-wheel settings for a Chaos vehicle: radius, width, suspension, friction, steering, and whether the wheel is driven or braked.",
    "overview": "UChaosVehicleWheel is a settings class, not a component. Think of it as the settings block of a Unity WheelCollider or a Godot VehicleWheel3D: radius, width, mass, suspension travel and stiffness, tire friction, and flags for steering, engine drive, handbrake, and ABS. A vehicle references wheel classes in its WheelSetups array, usually as Blueprint subclasses: one for front wheels (steering) and one for rear wheels (driven, handbrake).",
    "whenToUse": "Subclass UChaosVehicleWheel in Blueprint (or C++) for each wheel type, set the values, and assign the subclasses in the vehicle movement component's Wheel Setups together with the bone name of each wheel.",
    "properties": [
      {
        "name": "WheelRadius",
        "type": "float",
        "desc": "Radius of the wheel in cm, used for suspension traces and rolling."
      },
      {
        "name": "WheelWidth",
        "type": "float",
        "desc": "Width of the wheel in cm."
      },
      {
        "name": "SuspensionMaxRaise / SuspensionMaxDrop",
        "type": "float",
        "desc": "How far the suspension can compress and extend."
      },
      {
        "name": "FrictionForceMultiplier",
        "type": "float",
        "desc": "Scales tire grip; lower values make the wheel slide more."
      },
      {
        "name": "bAffectedBySteering / bAffectedByEngine / bAffectedByHandbrake",
        "type": "bool",
        "desc": "Whether this wheel steers, receives engine torque, or locks with the handbrake."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetSteerAngle",
        "signature": "float GetSteerAngle() const",
        "summary": "Returns the current steering angle of this wheel in degrees.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Only meaningful while the wheel belongs to a simulating vehicle.",
        "snippetTitle": "Read a wheel's steering angle",
        "snippet": "#include \"ChaosVehicleWheel.h\"\n\nvoid LogSteer(const UChaosVehicleWheel* Wheel)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Steer angle: %.1f\"), Wheel->GetSteerAngle());\n}"
      },
      {
        "name": "GetRotationAngle",
        "signature": "float GetRotationAngle() const",
        "summary": "Returns how far the wheel has rolled, in degrees, for spinning wheel visuals.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Wheel bones are usually animated by the Wheel Controller animation node, so you rarely need this unless you draw wheels yourself.",
        "snippetTitle": "Spin a separate wheel mesh",
        "snippet": "void UMyWheelVisual::UpdateSpin(const UChaosVehicleWheel* Wheel)\n{\n    SetRelativeRotation(FRotator(Wheel->GetRotationAngle(), 0.f, 0.f));\n}"
      },
      {
        "name": "GetSuspensionOffset",
        "signature": "float GetSuspensionOffset() const",
        "summary": "Returns the current suspension compression offset.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Use it for suspension animation or debug readouts; it changes every physics step.",
        "snippetTitle": "Read suspension compression",
        "snippet": "float ReadCompression(const UChaosVehicleWheel* Wheel)\n{\n    return Wheel->GetSuspensionOffset();\n}"
      }
    ],
    "related": [
      "UChaosWheeledVehicleMovementComponent",
      "AWheeledVehiclePawn",
      "UChaosVehicleMovementComponent"
    ]
  },
  {
    "name": "UPhysicsControlComponent",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "PhysicsControl",
    "buildCs": "PhysicsControl",
    "include": "PhysicsControlComponent.h",
    "kind": "UActorComponent (Physics Control plugin)",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Drives skeletal mesh bodies with spring-like physics controls so characters can be partly animated and partly simulated (active ragdolls, hit reactions).",
    "overview": "UPhysicsControlComponent creates controls between physics bodies. A control behaves like a configurable spring drive (similar to the drive on a Unity ConfigurableJoint, or a Godot Generic6DOFJoint3D with springs) that pulls a body toward a target transform or toward the animated pose. It also manages body modifiers, which switch bodies between simulated, kinematic, and static. This lets a character blend animation with physics: strong controls hold the pose, weaker controls let hits knock limbs around.",
    "whenToUse": "Enable the Physics Control plugin and add the component to a character that has a physics asset. Use it for active ragdolls, physical animation, grabbing, and procedural reactions. For the older, simpler per-bone blend, see UPhysicalAnimationComponent.",
    "properties": [
      {
        "name": "PhysicsControlAsset",
        "type": "TSoftObjectPtr<UPhysicsControlAsset>",
        "desc": "Optional asset that defines controls and modifiers to create automatically."
      },
      {
        "name": "bShowDebugVisualization",
        "type": "bool",
        "desc": "Draws controls and targets for debugging."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "CreateControlsAndBodyModifiersFromLimbBones",
        "signature": "void CreateControlsAndBodyModifiersFromLimbBones(FPhysicsControlNames& AllWorldSpaceControls, TMap<FName, FPhysicsControlNames>& LimbWorldSpaceControls, FPhysicsControlNames& AllParentSpaceControls, TMap<FName, FPhysicsControlNames>& LimbParentSpaceControls, FPhysicsControlNames& AllBodyModifiers, TMap<FName, FPhysicsControlNames>& LimbBodyModifiers, USkeletalMeshComponent* SkeletalMeshComponent, const TArray<FPhysicsControlLimbSetupData>& LimbSetupData, ...)",
        "summary": "Creates world-space and parent-space controls plus body modifiers for each limb (arms, legs, spine, head) of a skeletal mesh.",
        "params": [
          [
            "LimbSetupData (const TArray<FPhysicsControlLimbSetupData>&)",
            "Limbs to set up, each with a name and start bone."
          ],
          [
            "SkeletalMeshComponent (USkeletalMeshComponent*)",
            "Mesh whose physics asset supplies the bodies."
          ],
          [
            "WorldSpaceControls / ParentSpaceControls / BodyModifiers",
            "Default settings applied to the created controls and modifiers."
          ]
        ],
        "blueprint": "Create Controls And Body Modifiers From Limb Bones",
        "gotcha": "The mesh needs a physics asset with bodies for the limb bones. Output parameters receive the generated control names grouped by limb.",
        "snippetTitle": "Create arm controls",
        "snippet": "#include \"PhysicsControlComponent.h\"\n\nvoid AMyHero::SetupArmControls(UPhysicsControlComponent* Control, USkeletalMeshComponent* Mesh)\n{\n    FPhysicsControlNames AllWorld, AllParent, AllModifiers;\n    TMap<FName, FPhysicsControlNames> LimbWorld, LimbParent, LimbModifiers;\n\n    TArray<FPhysicsControlLimbSetupData> Limbs;\n    FPhysicsControlLimbSetupData LeftArm;\n    LeftArm.LimbName = TEXT(\"LeftArm\");\n    LeftArm.StartBone = TEXT(\"upperarm_l\");\n    Limbs.Add(LeftArm);\n\n    Control->CreateControlsAndBodyModifiersFromLimbBones(\n        AllWorld, LimbWorld, AllParent, LimbParent, AllModifiers, LimbModifiers,\n        Mesh, Limbs,\n        FPhysicsControlData(), FPhysicsControlData(), FPhysicsControlModifierData());\n}"
      },
      {
        "name": "SetControlDatasInSet",
        "signature": "bool SetControlDatasInSet(const FName SetName, const FPhysicsControlData& ControlData, const bool bEnableControl = true)",
        "summary": "Changes the strength and damping of every control in a named set, such as all parent-space controls.",
        "params": [
          [
            "SetName (const FName)",
            "Set name, for example ParentSpace or WorldSpace."
          ],
          [
            "ControlData (const FPhysicsControlData&)",
            "Strength, damping, and related settings."
          ],
          [
            "bEnableControl (bool)",
            "Enable the controls while applying the data."
          ]
        ],
        "blueprint": "Set Control Datas In Set",
        "gotcha": "Lower strength lets physics take over (a loose ragdoll); higher strength follows the animation closely.",
        "snippetTitle": "Loosen the arms for a hit reaction",
        "snippet": "void LoosenArms(UPhysicsControlComponent* Control)\n{\n    FPhysicsControlData Loose;\n    Loose.LinearStrength = 5.f;\n    Loose.AngularStrength = 5.f;\n    Control->SetControlDatasInSet(TEXT(\"ParentSpace\"), Loose);\n}"
      },
      {
        "name": "SetBodyModifiersInSetMovementType",
        "signature": "void SetBodyModifiersInSetMovementType(const FName SetName, EPhysicsMovementType MovementType)",
        "summary": "Switches every body in a modifier set between simulated, kinematic, and static.",
        "params": [
          [
            "SetName (const FName)",
            "Body modifier set name."
          ],
          [
            "MovementType (EPhysicsMovementType)",
            "Simulated, kinematic, or static."
          ]
        ],
        "blueprint": "Set Body Modifiers In Set Movement Type",
        "gotcha": "Bodies must be simulated for controls to move them physically; kinematic bodies just follow animation.",
        "snippetTitle": "Turn on simulation for all limb bodies",
        "snippet": "void EnableRagdollBodies(UPhysicsControlComponent* Control)\n{\n    Control->SetBodyModifiersInSetMovementType(TEXT(\"All\"), EPhysicsMovementType::Simulated);\n}"
      }
    ],
    "related": [
      "UPhysicalAnimationComponent",
      "USkeletalMeshComponent",
      "UPhysicsAsset"
    ]
  },
  {
    "name": "UPhysicalAnimationComponent",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "PhysicsEngine/PhysicalAnimationComponent.h",
    "kind": "UActorComponent",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Blends animation and physics on a skeletal mesh by driving simulated bodies toward the animated pose with motor constraints.",
    "overview": "UPhysicalAnimationComponent is the older, simpler cousin of UPhysicsControlComponent. You point it at a skeletal mesh, choose which bones simulate physics, and give those bones physical animation settings (orientation and velocity strength, damping). Each frame it drives the physics bodies toward the animated pose, so a character can keep walking while its arms flop or react to hits. It is similar to enabling partial ragdoll with joint drives in Unity or Godot.",
    "whenToUse": "Use UPhysicalAnimationComponent for quick hit reactions and partial ragdolls on characters. Choose UPhysicsControlComponent when you need named control sets, world-space targets, or finer control over individual bodies.",
    "properties": [
      {
        "name": "SkeletalMeshComponent",
        "type": "TObjectPtr<USkeletalMeshComponent>",
        "desc": "The mesh whose bodies are driven toward the animation."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetSkeletalMeshComponent",
        "signature": "void SetSkeletalMeshComponent(USkeletalMeshComponent* InSkeletalMeshComponent)",
        "summary": "Sets the skeletal mesh component that the physical animation drives.",
        "params": [
          [
            "InSkeletalMeshComponent (USkeletalMeshComponent*)",
            "Mesh with a physics asset."
          ]
        ],
        "blueprint": "Set Skeletal Mesh Component",
        "gotcha": "Call this before applying profiles or settings; otherwise there is nothing to drive.",
        "snippetTitle": "Bind the character mesh",
        "snippet": "#include \"PhysicsEngine/PhysicalAnimationComponent.h\"\n\nvoid AMyHero::BeginPlay()\n{\n    Super::BeginPlay();\n    PhysicalAnimation->SetSkeletalMeshComponent(GetMesh());\n}"
      },
      {
        "name": "ApplyPhysicalAnimationProfileBelow",
        "signature": "void ApplyPhysicalAnimationProfileBelow(FName BodyName, FName ProfileName, bool bIncludeSelf = true, bool bClearNotFound = false)",
        "summary": "Applies a physical animation profile (defined in the physics asset) to a bone and its children.",
        "params": [
          [
            "BodyName (FName)",
            "Root bone of the subtree."
          ],
          [
            "ProfileName (FName)",
            "Physical animation profile name."
          ],
          [
            "bIncludeSelf (bool)",
            "Also apply to BodyName itself."
          ]
        ],
        "blueprint": "Apply Physical Animation Profile Below",
        "gotcha": "The profile must exist in the physics asset, or nothing changes.",
        "snippetTitle": "Apply a hit-reaction profile to the spine and above",
        "snippet": "void AMyHero::EnableUpperBodyPhysics()\n{\n    PhysicalAnimation->ApplyPhysicalAnimationProfileBelow(TEXT(\"spine_01\"), TEXT(\"HitReact\"));\n    GetMesh()->SetAllBodiesBelowSimulatePhysics(TEXT(\"spine_01\"), true, true);\n}"
      },
      {
        "name": "ApplyPhysicalAnimationSettingsBelow",
        "signature": "void ApplyPhysicalAnimationSettingsBelow(FName BodyName, const FPhysicalAnimationData& PhysicalAnimationData, bool bIncludeSelf = true)",
        "summary": "Applies explicit strength and damping settings to a bone and its children.",
        "params": [
          [
            "BodyName (FName)",
            "Root bone of the subtree."
          ],
          [
            "PhysicalAnimationData (const FPhysicalAnimationData&)",
            "Orientation and velocity drive strengths."
          ]
        ],
        "blueprint": "Apply Physical Animation Settings Below",
        "gotcha": "Very high strengths make the body snap rigidly to animation; low strengths make it floppy.",
        "snippetTitle": "Set medium drive strength below the neck",
        "snippet": "FPhysicalAnimationData Data;\nData.bIsLocalSimulation = false;\nData.OrientationStrength = 1000.f;\nData.AngularVelocityStrength = 100.f;\nData.PositionStrength = 1000.f;\nData.VelocityStrength = 100.f;\nPhysicalAnimation->ApplyPhysicalAnimationSettingsBelow(TEXT(\"neck_01\"), Data);"
      }
    ],
    "related": [
      "UPhysicsControlComponent",
      "USkeletalMeshComponent",
      "UPhysicsAsset"
    ]
  },
  {
    "name": "FCollisionQueryParams",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "CollisionQueryParams.h",
    "kind": "Plain C++ struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Options for line, sweep, and overlap queries: which actors to ignore, whether to use complex collision, and whether to return physical materials.",
    "overview": "FCollisionQueryParams is the settings bag you pass to UWorld trace functions such as LineTraceSingleByChannel. It is the equivalent of a Unity QueryTriggerInteraction plus layer filtering options, or Godot's PhysicsRayQueryParameters3D. You can give the query a debug name, ignore specific actors or components, ask for complex (per-triangle) collision, and request physical materials in the hit result.",
    "whenToUse": "Create one FCollisionQueryParams per trace (or reuse one) whenever the default query is not enough: ignoring the shooter, tracing against complex collision, or needing the physical material of the surface hit.",
    "properties": [
      {
        "name": "TraceTag",
        "type": "FName",
        "desc": "Debug name shown by trace debugging tools."
      },
      {
        "name": "bTraceComplex",
        "type": "bool",
        "desc": "Trace against complex per-triangle collision instead of simple collision."
      },
      {
        "name": "bReturnPhysicalMaterial",
        "type": "bool",
        "desc": "Fill in the physical material on hit results."
      },
      {
        "name": "bFindInitialOverlaps",
        "type": "bool",
        "desc": "Report overlaps at the start of a sweep."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "AddIgnoredActor",
        "signature": "void AddIgnoredActor(const AActor* InIgnoreActor)",
        "summary": "Excludes an actor from the query.",
        "params": [
          [
            "InIgnoreActor (const AActor*)",
            "Actor to ignore."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Ignoring the instigator or the tracing actor prevents a weapon trace from hitting the shooter.",
        "snippetTitle": "Ignore the shooter in a weapon trace",
        "snippet": "#include \"CollisionQueryParams.h\"\n\nbool AMyWeapon::FireTrace(FHitResult& Hit)\n{\n    FCollisionQueryParams Params(SCENE_QUERY_STAT(WeaponTrace), false, GetOwner());\n    Params.AddIgnoredActor(GetInstigator());\n    return GetWorld()->LineTraceSingleByChannel(Hit, MuzzleStart, MuzzleEnd, ECC_Visibility, Params);\n}"
      },
      {
        "name": "AddIgnoredActors",
        "signature": "void AddIgnoredActors(const TArray<AActor*>& InIgnoreActors)",
        "summary": "Excludes several actors at once.",
        "params": [
          [
            "InIgnoreActors (const TArray<AActor*>&)",
            "Actors to ignore."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Pass actors, not components; use AddIgnoredComponent for individual components.",
        "snippetTitle": "Ignore a list of teammates",
        "snippet": "TArray<AActor*> Teammates;\nGetTeammates(Teammates);\nParams.AddIgnoredActors(Teammates);"
      },
      {
        "name": "FCollisionQueryParams constructor",
        "signature": "FCollisionQueryParams(FName InTraceTag = NAME_None, bool bInTraceComplex = false, const AActor* InIgnoreActor = nullptr)",
        "summary": "Creates query parameters with an optional debug tag, complex-collision flag, and one ignored actor.",
        "params": [
          [
            "InTraceTag (FName)",
            "Debug name."
          ],
          [
            "bInTraceComplex (bool)",
            "Use complex collision."
          ],
          [
            "InIgnoreActor (const AActor*)",
            "Optional actor to ignore."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "SCENE_QUERY_STAT(Name) gives a readable tag in non-shipping builds and compiles away in shipping builds.",
        "snippetTitle": "Trace against complex collision",
        "snippet": "FCollisionQueryParams ComplexParams(SCENE_QUERY_STAT(FootstepTrace), true);\nComplexParams.bReturnPhysicalMaterial = true;"
      }
    ],
    "related": [
      "FHitResult",
      "FOverlapResult",
      "UWorld"
    ]
  },
  {
    "name": "UClothingAssetBase",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "ClothingSystemRuntimeInterface",
    "buildCs": "ClothingSystemRuntimeInterface",
    "include": "ClothingAssetBase.h",
    "kind": "UObject abstract asset base",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base class for clothing assets that bind simulated cloth data to a skeletal mesh.",
    "overview": "UClothingAssetBase is the engine-facing base for cloth assets. A clothing asset stores the cloth mesh, simulation settings, and the binding that maps cloth vertices onto the skeletal mesh, similar to a cloth setup resource in Unity or a soft-body setup. Concrete implementations, such as the Chaos cloth asset, derive from it. Gameplay code usually meets it through USkeletalMesh, which keeps a list of clothing assets.",
    "whenToUse": "Use UClothingAssetBase when you need to inspect or bind clothing on a skeletal mesh from C++ without depending on a specific cloth solver. Author the cloth itself in the editor's clothing tools.",
    "properties": [
      {
        "name": "ImportedFilePath (FString, editor only)",
        "type": "FString",
        "desc": "Path of the file the clothing data was imported from."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "BindToSkeletalMesh",
        "signature": "virtual void BindToSkeletalMesh(USkeletalMesh* InSkelMesh, const int32 InMeshLodIndex, const int32 InSectionIndex, const int32 InAssetLodIndex)",
        "summary": "Binds this clothing asset to a section of a skeletal mesh LOD.",
        "params": [
          [
            "InSkelMesh (USkeletalMesh*)",
            "Mesh to bind to."
          ],
          [
            "InMeshLodIndex (int32)",
            "LOD of the skeletal mesh."
          ],
          [
            "InSectionIndex (int32)",
            "Section within that LOD."
          ],
          [
            "InAssetLodIndex (int32)",
            "LOD of the clothing asset."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Editor-time operation. Changing bindings at runtime is not supported for shipped content.",
        "snippetTitle": "Bind a cloth asset to LOD 0",
        "snippet": "#include \"ClothingAssetBase.h\"\n\n#if WITH_EDITOR\nvoid BindCape(UClothingAssetBase* Cloth, USkeletalMesh* Mesh)\n{\n    Cloth->BindToSkeletalMesh(Mesh, 0, 0, 0);\n}\n#endif"
      },
      {
        "name": "GetNumLods",
        "signature": "virtual int32 GetNumLods() const",
        "summary": "Returns how many clothing LODs the asset contains.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Clothing LODs are separate from skeletal mesh LODs; a mesh LOD references one clothing LOD.",
        "snippetTitle": "Log cloth LOD count",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Cloth LODs: %d\"), Cloth->GetNumLods());"
      },
      {
        "name": "GetAssetGuid",
        "signature": "virtual const FGuid& GetAssetGuid() const",
        "summary": "Returns the unique ID used to match clothing data to mesh sections.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Mesh sections store this GUID, so duplicating or reimporting cloth can change which asset a section uses.",
        "snippetTitle": "Find the cloth asset used by a mesh",
        "snippet": "for (UClothingAssetBase* Asset : Mesh->GetMeshClothingAssets())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Cloth %s\"), *Asset->GetAssetGuid().ToString());\n}"
      }
    ],
    "related": [
      "UChaosClothingSimulationFactory",
      "USkeletalMesh",
      "USkeletalMeshComponent"
    ]
  },
  {
    "name": "UChaosClothingSimulationFactory",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "ChaosCloth",
    "buildCs": "ChaosCloth",
    "include": "ChaosCloth/ChaosClothingSimulationFactory.h",
    "kind": "UClothingSimulationFactory (Chaos Cloth plugin)",
    "inherits": [
      "UClothingSimulationFactory",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Factory that tells a skeletal mesh to simulate its clothing with the Chaos cloth solver.",
    "overview": "UChaosClothingSimulationFactory connects the engine's clothing interface to Chaos Cloth. When a skeletal mesh component creates its clothing simulation, it asks a factory to build the solver, simulation cloth, and colliders. Chaos is the default cloth solver in UE 5. The factory is mostly used by the engine and by tools; gameplay code rarely calls it directly, but knowing it explains which solver runs your cloth and which module to depend on.",
    "whenToUse": "Enable the Chaos Cloth plugin for Chaos cloth simulation. Reference this class when you need to check or select the clothing simulation factory in C++, for example in tools that build skeletal meshes with cloth.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "StaticClass",
        "signature": "static UClass* StaticClass()",
        "summary": "Returns the reflected class of the Chaos clothing simulation factory.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Gameplay code normally never creates the factory itself; the engine picks the default clothing simulation factory when a skeletal mesh creates its cloth simulation.",
        "snippetTitle": "Check which clothing factory class is available",
        "snippet": "#include \"ChaosCloth/ChaosClothingSimulationFactory.h\"\n\nvoid LogClothFactory()\n{\n    UClass* FactoryClass = UChaosClothingSimulationFactory::StaticClass();\n    UE_LOG(LogTemp, Log, TEXT(\"Cloth factory: %s\"), *FactoryClass->GetName());\n}"
      },
      {
        "name": "GetClothingSimulationInteractor (on USkeletalMeshComponent)",
        "signature": "UClothingSimulationInteractor* USkeletalMeshComponent::GetClothingSimulationInteractor() const",
        "summary": "Returns the interactor that lets gameplay change cloth settings at runtime, such as wind or damping.",
        "params": [],
        "blueprint": "Get Clothing Simulation Interactor",
        "gotcha": "The interactor is created only after the mesh has clothing simulation running; check for nullptr.",
        "snippetTitle": "Adjust cloth through the mesh component",
        "snippet": "#include \"Components/SkeletalMeshComponent.h\"\n#include \"ClothingSimulationInteractor.h\"\n\nvoid CalmCape(USkeletalMeshComponent* Mesh)\n{\n    if (UClothingSimulationInteractor* Interactor = Mesh->GetClothingSimulationInteractor())\n    {\n        Interactor->SetAnimDriveSpringStiffness(0.5f);\n    }\n}"
      },
      {
        "name": "Build.cs dependency",
        "signature": "PublicDependencyModuleNames.Add(\"ChaosCloth\");",
        "summary": "Adds the Chaos Cloth module so C++ can include Chaos cloth headers.",
        "params": [],
        "blueprint": "N/A",
        "gotcha": "The Chaos Cloth plugin must be enabled in the project for the module to be available.",
        "snippetTitle": "Enable Chaos cloth in Build.cs",
        "snippet": "PublicDependencyModuleNames.AddRange(new string[] { \"Engine\", \"ChaosCloth\", \"ClothingSystemRuntimeInterface\" });"
      }
    ],
    "related": [
      "UClothingAssetBase",
      "USkeletalMeshComponent"
    ]
  },
  {
    "name": "UChaosDestructionListener",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "GeometryCollectionEngine",
    "buildCs": "GeometryCollectionEngine",
    "include": "ChaosBlueprint.h",
    "kind": "USceneComponent",
    "inherits": [
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Scene component that collects Chaos break, collision, trailing, and removal events from nearby Geometry Collections and reports them to Blueprint or C++.",
    "overview": "UChaosDestructionListener gathers destruction events from the Chaos solver and forwards them as sorted arrays. Think of it as a central event hub for breakable objects: instead of every fractured wall reporting separately, the listener collects breaks, collisions, trailing debris, and removals within its settings, sorts them (for example by size), and fires one event per type. It is useful for playing sounds, spawning particles, or scoring destruction.",
    "whenToUse": "Add a Chaos Destruction Listener component to an actor, enable the event types you care about, register Geometry Collection components if you want to limit the sources, and bind the OnChaosBreakEvent, OnChaosCollisionEvents, OnChaosTrailingEvents, or OnChaosRemovalEvents delegates.",
    "properties": [
      {
        "name": "bIsCollisionEventListeningEnabled",
        "type": "bool",
        "desc": "Collect collision events."
      },
      {
        "name": "bIsBreakingEventListeningEnabled",
        "type": "bool",
        "desc": "Collect break events."
      },
      {
        "name": "bIsTrailingEventListeningEnabled",
        "type": "bool",
        "desc": "Collect trailing (debris) events."
      },
      {
        "name": "bIsRemovalEventListeningEnabled",
        "type": "bool",
        "desc": "Collect removal events."
      },
      {
        "name": "CollisionEventRequestSettings",
        "type": "FChaosCollisionEventRequestSettings",
        "desc": "Filters and sorting for collision events."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "AddGeometryCollectionActor",
        "signature": "void AddGeometryCollectionActor(AGeometryCollectionActor* GeometryCollectionActor)",
        "summary": "Limits listening to events from the given Geometry Collection actor.",
        "params": [
          [
            "GeometryCollectionActor (AGeometryCollectionActor*)",
            "Actor to listen to."
          ]
        ],
        "blueprint": "Add Geometry Collection Actor",
        "gotcha": "If no actors or components are registered, the listener can receive events from all Geometry Collections depending on its settings.",
        "snippetTitle": "Listen to one breakable wall",
        "snippet": "#include \"ChaosBlueprint.h\"\n\nvoid AMyDestructionManager::WatchWall(AGeometryCollectionActor* Wall)\n{\n    DestructionListener->AddGeometryCollectionActor(Wall);\n}"
      },
      {
        "name": "SetBreakingEventEnabled",
        "signature": "void SetBreakingEventEnabled(bool bIsEnabled)",
        "summary": "Turns break event collection on or off.",
        "params": [
          [
            "bIsEnabled (bool)",
            "Whether to collect break events."
          ]
        ],
        "blueprint": "Set Breaking Event Enabled",
        "gotcha": "Enable only the event types you use; collecting every event has a cost in heavy destruction scenes.",
        "snippetTitle": "Enable break events at runtime",
        "snippet": "DestructionListener->SetBreakingEventEnabled(true);\nDestructionListener->SetTrailingEventEnabled(false);"
      },
      {
        "name": "IsEventListening",
        "signature": "bool IsEventListening() const",
        "summary": "Returns whether any event type is currently enabled.",
        "params": [],
        "blueprint": "Is Event Listening",
        "gotcha": "Use it to skip work when the listener is idle.",
        "snippetTitle": "Skip processing when idle",
        "snippet": "if (DestructionListener->IsEventListening())\n{\n    // Break events arrive through OnChaosBreakEvent.\n}"
      }
    ],
    "related": [
      "UGeometryCollectionComponent",
      "URadialForceComponent",
      "UPhysicsFieldComponent"
    ]
  },
  {
    "name": "UPhysicsThrusterComponent",
    "category": "Chaos Vehicles, Cloth & Physics Control",
    "categoryId": "wave9-chaos-vehicles-physics",
    "accent": "red",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "PhysicsEngine/PhysicsThrusterComponent.h",
    "kind": "USceneComponent",
    "inherits": [
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Scene component that continuously pushes the physics body it is attached to along its negative X axis.",
    "overview": "UPhysicsThrusterComponent applies a constant force to the simulating primitive it is attached to, like a rocket thruster or a boat motor. The force points along the component's negative X axis and is scaled by ThrustStrength. It is similar to calling AddForce every physics frame in Unity, or applying a constant force in Godot, but as a placeable component. APhysicsThruster is an actor wrapper around the same component.",
    "whenToUse": "Attach one or more thruster components to a simulating mesh for rockets, hovercraft, or space ships. Rotate the component to aim the thrust, and change ThrustStrength at runtime for throttle.",
    "properties": [
      {
        "name": "ThrustStrength",
        "type": "float",
        "desc": "Strength of the thrust force."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "ThrustStrength",
        "signature": "float ThrustStrength",
        "summary": "Property: magnitude of the continuous force applied to the attached body.",
        "params": [],
        "blueprint": "Thrust Strength",
        "gotcha": "The attached primitive must simulate physics, otherwise the thrust has nothing to move.",
        "snippetTitle": "Set throttle on a thruster",
        "snippet": "#include \"PhysicsEngine/PhysicsThrusterComponent.h\"\n\nvoid AMyShip::SetThrottle(float Throttle)\n{\n    MainThruster->ThrustStrength = Throttle * 50000.f;\n}"
      },
      {
        "name": "AttachToComponent",
        "signature": "bool AttachToComponent(USceneComponent* Parent, const FAttachmentTransformRules& Rules, FName SocketName = NAME_None)",
        "summary": "Attaches the thruster to the physics body it should push (inherited from USceneComponent).",
        "params": [
          [
            "Parent (USceneComponent*)",
            "Simulating component to push."
          ]
        ],
        "blueprint": "Attach Component To Component",
        "gotcha": "Place the thruster away from the center of mass if you want thrust to also rotate the body.",
        "snippetTitle": "Mount a thruster at the rear socket",
        "snippet": "MainThruster->AttachToComponent(HullMesh, FAttachmentTransformRules::SnapToTargetNotIncludingScale, TEXT(\"ThrusterSocket\"));"
      },
      {
        "name": "SetRelativeRotation",
        "signature": "void SetRelativeRotation(FRotator NewRotation)",
        "summary": "Aims the thruster; force is applied opposite the component's X axis (inherited from USceneComponent).",
        "params": [
          [
            "NewRotation (FRotator)",
            "New relative rotation."
          ]
        ],
        "blueprint": "Set Relative Rotation",
        "gotcha": "Remember the thrust direction is negative X, so a thruster pointing backward pushes the ship forward.",
        "snippetTitle": "Aim thrust downward for lift",
        "snippet": "LiftThruster->SetRelativeRotation(FRotator(90.f, 0.f, 0.f));"
      }
    ],
    "related": [
      "URadialForceComponent",
      "UPhysicsFieldComponent",
      "UPrimitiveComponent"
    ]
  }
];
