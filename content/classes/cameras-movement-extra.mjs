// Wave 7 — Cameras, Mover & Movement Extras (8 classes)
export const CAMERAS_MOVEMENT_EXTRA = [
  {
    "name": "ACameraActor",
    "category": "Cameras, Mover & Movement Extras",
    "categoryId": "cameras-movement-extra",
    "accent": "blue",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Camera/CameraActor.h",
    "kind": "AActor class",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [
      "ACineCameraActor"
    ],
    "oneLiner": "Placeable camera actor wrapping a UCameraComponent for fixed security cameras, menu backdrops, dialogue shots, and level view targets.",
    "overview": "ACameraActor is the simplest standalone camera you can place in a level or spawn at runtime and pass to APlayerController::SetViewTargetWithBlend(). It owns a UCameraComponent with standard field-of-view, aspect ratio, and post-process settings without the physical lens overhead of ACineCameraActor.",
    "whenToUse": "Use ACameraActor for main-menu cameras, fixed surveillance feeds, shop inspection angles, or lightweight scripted camera cuts.",
    "properties": [],
    "lifecycle": [
      {
        "name": "GetCameraComponent()",
        "desc": "Returns the inner UCameraComponent for adjusting FOV, projection mode, or post-process overrides."
      },
      {
        "name": "SetViewTargetWithBlend(...)",
        "desc": "Blends a PlayerController smoothly onto this ACameraActor."
      }
    ],
    "functions": [
      {
        "name": "GetCameraComponent",
        "signature": "UCameraComponent* GetCameraComponent() const",
        "summary": "Returns the UCameraComponent owned by this camera actor.",
        "params": [],
        "blueprint": "Get Camera Component",
        "gotcha": "Modify FOV and post-process settings on the returned UCameraComponent, not on the actor transform.",
        "snippetTitle": "Adjust a fixed menu camera's field of view at runtime",
        "snippet": "if (UCameraComponent* CamComp = MenuCameraActor->GetCameraComponent())\n{\n    CamComp->SetFieldOfView(65.0f);\n}"
      },
      {
        "name": "GetAutoActivatePlayerIndex",
        "signature": "int32 GetAutoActivatePlayerIndex() const",
        "summary": "Returns the player index that automatically uses this camera as its view target on BeginPlay, or INDEX_NONE if disabled.",
        "params": [],
        "blueprint": "Get Auto Activate Player Index",
        "gotcha": "Be careful leaving AutoActivateForPlayer set to Player 0 on test cameras in a level, as it overrides the player pawn's camera on spawn.",
        "snippetTitle": "Check whether a placed camera auto-activates for Player 0",
        "snippet": "if (MenuCameraActor->GetAutoActivatePlayerIndex() == 0)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Menu camera takes over Player 0 automatically\"));\n}"
      },
      {
        "name": "SetViewTargetWithBlend (usage)",
        "signature": "void APlayerController::SetViewTargetWithBlend(AActor* NewViewTarget, float BlendTime = 0.f, EViewTargetBlendFunction BlendFunc = VTBlend_Linear, float BlendExp = 0.f, bool bLockOutgoing = false)",
        "summary": "Smoothly transitions the local player's active view onto this ACameraActor.",
        "params": [
          [
            "NewViewTarget",
            "Target ACameraActor to view through."
          ],
          [
            "BlendTime",
            "Transition duration in seconds."
          ]
        ],
        "blueprint": "Set View Target with Blend",
        "gotcha": "Pass VTBlend_Cubic for natural ease-in/ease-out camera transitions instead of robotic linear blends.",
        "snippetTitle": "Blend the player view to a workbench inspection camera",
        "snippet": "if (APlayerController* PC = GetWorld()->GetFirstPlayerController())\n{\n    PC->SetViewTargetWithBlend(WorkbenchCamera, 0.65f, VTBlend_Cubic);\n}"
      },
      {
        "name": "SetActorLocationAndRotation",
        "signature": "bool SetActorLocationAndRotation(FVector NewLocation, FRotator NewRotation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)",
        "summary": "Moves and aims the camera actor toward a world target.",
        "params": [
          [
            "NewLocation",
            "New world position for the camera."
          ],
          [
            "NewRotation",
            "New world orientation for the camera."
          ]
        ],
        "blueprint": "Set Actor Location and Rotation",
        "gotcha": "Use UKismetMathLibrary::FindLookAtRotation() to compute clean aim rotations toward a character or prop.",
        "snippetTitle": "Aim a dialogue camera directly at an NPC's face",
        "snippet": "const FVector CamPos = NpcHeadPos + NpcForward * 180.f + FVector(0.f, 0.f, 15.f);\nconst FRotator LookRot = (NpcHeadPos - CamPos).Rotation();\nDialogueCamera->SetActorLocationAndRotation(CamPos, LookRot);"
      }
    ]
  },
  {
    "name": "ACameraRig_Rail",
    "category": "Cameras, Mover & Movement Extras",
    "categoryId": "cameras-movement-extra",
    "accent": "blue",
    "module": "CinematicCamera",
    "buildCs": "CinematicCamera",
    "include": "CameraRig_Rail.h",
    "kind": "AActor class",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Dolly-track camera rig that moves an attached camera smoothly along a spline path using a normalized 0-to-1 position.",
    "overview": "ACameraRig_Rail simulates a real-world film dolly track. You attach an ACineCameraActor or ACameraActor to its RailCameraMount component and animate CurrentPositionOnRail from 0.0 to 1.0 in Sequencer or C++ to achieve smooth tracking shots.",
    "whenToUse": "Use ACameraRig_Rail for cinematic establishing shots, side-scrolling camera tracks, or smooth boss-reveal dolly movements.",
    "properties": [],
    "lifecycle": [
      {
        "name": "Tick(float DeltaTime)",
        "desc": "Updates the RailCameraMount transform along the spline based on CurrentPositionOnRail."
      }
    ],
    "functions": [
      {
        "name": "GetRailSplineComponent",
        "signature": "USplineComponent* GetRailSplineComponent()",
        "summary": "Returns the underlying USplineComponent defining the dolly track path.",
        "params": [],
        "blueprint": "Get Rail Spline Component",
        "gotcha": "Use the spline's GetSplineLength() if you want constant world-speed motion instead of normalized 0-to-1 speed.",
        "snippetTitle": "Compute normalized rail advance for constant world-space dolly speed",
        "snippet": "if (USplineComponent* Spline = CameraRail->GetRailSplineComponent())\n{\n    const float Length = FMath::Max(Spline->GetSplineLength(), 1.f);\n    const float SpeedCmPerSec = 250.f;\n    CameraRail->CurrentPositionOnRail = FMath::Clamp(CameraRail->CurrentPositionOnRail + (SpeedCmPerSec * DeltaTime) / Length, 0.f, 1.f);\n}"
      },
      {
        "name": "GetDefaultAttachComponent",
        "signature": "virtual USceneComponent* GetDefaultAttachComponent() const override",
        "summary": "Returns the RailCameraMount component that moves along the spline track.",
        "params": [],
        "blueprint": "Get Default Attach Component",
        "gotcha": "Attach your camera to GetDefaultAttachComponent() rather than the root component, or the camera will stay stationary at the spline start.",
        "snippetTitle": "Attach a runtime CineCameraActor to a camera rail mount",
        "snippet": "CineCamera->AttachToComponent(CameraRail->GetDefaultAttachComponent(), FAttachmentTransformRules::SnapToTargetNotIncludingScale);"
      },
      {
        "name": "bLockOrientationToRail (property)",
        "signature": "bool bLockOrientationToRail",
        "summary": "When enabled, rotates the mounted camera automatically to follow the spline tangent along the track.",
        "params": [],
        "blueprint": "Set Lock Orientation to Rail",
        "gotcha": "Set bLockOrientationToRail = false when pairing the rail with ACineCameraActor's LookAtTrackingSettings so the camera stays aimed at a moving actor.",
        "snippetTitle": "Unlock rail orientation so the camera tracks a moving boss",
        "snippet": "CameraRail->bLockOrientationToRail = false;\nCameraRail->CurrentPositionOnRail = 0.0f;"
      },
      {
        "name": "CurrentPositionOnRail (property)",
        "signature": "float CurrentPositionOnRail",
        "summary": "Normalized position along the rail spline from 0.0 (start) to 1.0 (end).",
        "params": [],
        "blueprint": "Set Current Position on Rail",
        "gotcha": "In C++, if you modify CurrentPositionOnRail outside Tick while paused, call UpdateRailComponents() or let the next tick refresh the mount transform.",
        "snippetTitle": "Snap the camera rail to the midpoint of a tracking shot",
        "snippet": "CameraRail->CurrentPositionOnRail = 0.5f;"
      }
    ]
  },
  {
    "name": "ACameraRig_Crane",
    "category": "Cameras, Mover & Movement Extras",
    "categoryId": "cameras-movement-extra",
    "accent": "blue",
    "module": "CinematicCamera",
    "buildCs": "CinematicCamera",
    "include": "CameraRig_Crane.h",
    "kind": "AActor class",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Film jib and crane camera rig controlled by pitch, yaw, and telescoping arm length for sweeping vertical and orbital shots.",
    "overview": "ACameraRig_Crane models a real-world camera jib with CranePitch, CraneYaw, and CraneArmLength parameters. Attaching a camera to its mount lets you pull up and over environments, sweep around heroes, or perform dramatic reveal shots with minimal keyframes.",
    "whenToUse": "Use ACameraRig_Crane for sweeping vertical reveals, victory-screen crane lifts, and orbital showcase cameras.",
    "properties": [],
    "lifecycle": [
      {
        "name": "Tick(float DeltaTime)",
        "desc": "Updates the crane arm pitch, yaw, and extension transforms each frame."
      }
    ],
    "functions": [
      {
        "name": "GetDefaultAttachComponent",
        "signature": "virtual USceneComponent* GetDefaultAttachComponent() const override",
        "summary": "Returns the CraneCameraMount scene component at the tip of the crane arm.",
        "params": [],
        "blueprint": "Get Default Attach Component",
        "gotcha": "Always attach your camera to GetDefaultAttachComponent() so it rides at the end of the extending crane arm.",
        "snippetTitle": "Mount a CineCameraActor onto the tip of a crane rig",
        "snippet": "VictoryCamera->AttachToComponent(CameraCrane->GetDefaultAttachComponent(), FAttachmentTransformRules::SnapToTargetNotIncludingScale);"
      },
      {
        "name": "CranePitch (property)",
        "signature": "float CranePitch",
        "summary": "Vertical elevation angle of the crane arm in degrees.",
        "params": [],
        "blueprint": "Set Crane Pitch",
        "gotcha": "Combine CranePitch with bLockMountPitch = false when you want the camera to stay level with the horizon while rising.",
        "snippetTitle": "Animate a rising crane reveal shot",
        "snippet": "CameraCrane->CranePitch = FMath::FInterpTo(CameraCrane->CranePitch, 35.0f, DeltaTime, 1.5f);\nCameraCrane->CraneArmLength = FMath::FInterpTo(CameraCrane->CraneArmLength, 900.0f, DeltaTime, 1.5f);"
      },
      {
        "name": "CraneYaw (property)",
        "signature": "float CraneYaw",
        "summary": "Horizontal swing angle of the crane arm in degrees.",
        "params": [],
        "blueprint": "Set Crane Yaw",
        "gotcha": "Smoothly interpolate CraneYaw with FInterpTo to avoid sudden angular snaps.",
        "snippetTitle": "Orbit a victory crane smoothly around a character podium",
        "snippet": "CameraCrane->CraneYaw = FMath::Fmod(CameraCrane->CraneYaw + 18.0f * DeltaTime, 360.0f);"
      },
      {
        "name": "CraneArmLength (property)",
        "signature": "float CraneArmLength",
        "summary": "Telescoping reach of the crane arm in centimeters.",
        "params": [],
        "blueprint": "Set Crane Arm Length",
        "gotcha": "Remember Unreal units are centimeters—a 6-meter crane arm is 600.0f.",
        "snippetTitle": "Set initial crane jib reach and lock settings",
        "snippet": "CameraCrane->CraneArmLength = 600.0f;\nCameraCrane->bLockMountPitch = false;\nCameraCrane->bLockMountYaw = false;"
      }
    ]
  },
  {
    "name": "ADefaultPawn",
    "category": "Cameras, Mover & Movement Extras",
    "categoryId": "cameras-movement-extra",
    "accent": "blue",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/DefaultPawn.h",
    "kind": "AActor class",
    "inherits": [
      "APawn",
      "AActor",
      "UObject"
    ],
    "children": [
      "ASpectatorPawn"
    ],
    "oneLiner": "Ready-to-fly 6-DOF pawn with a sphere collider, static mesh, and UFloatingPawnMovement for fast prototyping, photo modes, and debug flycams.",
    "overview": "ADefaultPawn is Unreal's built-in free-flying pawn class used as the default Pawn in AGameModeBase and as the parent of ASpectatorPawn. It comes pre-wired with collision, floating movement, and basic forward/right/up/turn bindings so you can fly around a level immediately.",
    "whenToUse": "Use or subclass ADefaultPawn for photo-mode cameras, drone controllers, RTS free-cameras, or lightweight level-inspection pawns.",
    "properties": [],
    "lifecycle": [
      {
        "name": "SetupPlayerInputComponent(UInputComponent*)",
        "desc": "Optionally binds default movement inputs when bAddDefaultMovementBindings is true."
      }
    ],
    "functions": [
      {
        "name": "MoveForward",
        "signature": "virtual void MoveForward(float Val)",
        "summary": "Adds floating movement input along the pawn's current control rotation forward vector.",
        "params": [
          [
            "Val",
            "Signed axis scale (-1 to 1)."
          ]
        ],
        "blueprint": "Move Forward",
        "gotcha": "Set bAddDefaultMovementBindings = false in your subclass constructor if you are binding Enhanced Input actions instead of legacy defaults.",
        "snippetTitle": "Drive a custom photo-mode pawn with Enhanced Input",
        "snippet": "void APhotoModePawn::OnMoveAction(const FInputActionValue& Value)\n{\n    const FVector2D Axis = Value.Get<FVector2D>();\n    MoveForward(Axis.Y);\n    MoveRight(Axis.X);\n}"
      },
      {
        "name": "MoveUp_World",
        "signature": "virtual void MoveUp_World(float Val)",
        "summary": "Adds vertical movement input along world +Z/-Z regardless of camera pitch.",
        "params": [
          [
            "Val",
            "Signed vertical scale (-1 to 1)."
          ]
        ],
        "blueprint": "Move Up World",
        "gotcha": "Using MoveUp_World feels far more intuitive for drones and photo cameras than local camera-up movement.",
        "snippetTitle": "Elevate or descend a drone pawn smoothly",
        "snippet": "void APhotoModePawn::OnElevateAction(const FInputActionValue& Value)\n{\n    MoveUp_World(Value.Get<float>());\n}"
      },
      {
        "name": "GetCollisionComponent",
        "signature": "USphereComponent* GetCollisionComponent() const",
        "summary": "Returns the default root USphereComponent used for pawn collision.",
        "params": [],
        "blueprint": "Get Collision Component",
        "gotcha": "For a noclip debug camera, set GetCollisionComponent()->SetCollisionProfileName(UCollisionProfile::NoCollision_ProfileName).",
        "snippetTitle": "Configure a photo-mode pawn to collide only with world geometry",
        "snippet": "if (USphereComponent* Sphere = GetCollisionComponent())\n{\n    Sphere->SetSphereRadius(24.0f);\n    Sphere->SetCollisionResponseToChannel(ECC_Pawn, ECR_Ignore);\n}"
      },
      {
        "name": "GetMeshComponent",
        "signature": "UStaticMeshComponent* GetMeshComponent() const",
        "summary": "Returns the default UStaticMeshComponent attached to the pawn.",
        "params": [],
        "blueprint": "Get Mesh Component",
        "gotcha": "Hide the default sphere mesh in photo-mode or first-person drone subclasses via SetHiddenInGame(true).",
        "snippetTitle": "Hide the default debug sphere mesh on a drone pawn",
        "snippet": "if (UStaticMeshComponent* Mesh = GetMeshComponent())\n{\n    Mesh->SetHiddenInGame(true);\n    Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);\n}"
      }
    ]
  },
  {
    "name": "UPathFollowingComponent",
    "category": "Cameras, Mover & Movement Extras",
    "categoryId": "cameras-movement-extra",
    "accent": "blue",
    "module": "AIModule",
    "buildCs": "AIModule",
    "include": "Navigation/PathFollowingComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "UCrowdFollowingComponent"
    ],
    "oneLiner": "AI controller component that steers an AI pawn along a generated NavigationSystem path and reports arrival, blockage, or abortion.",
    "overview": "Every AAIController owns a UPathFollowingComponent that translates NavMesh paths into movement input on the possessed pawn's UPawnMovementComponent. It tracks segment progression, acceptance radius, partial paths, and exposes OnRequestFinished so AI code can react cleanly when a move finishes.",
    "whenToUse": "Use UPathFollowingComponent to inspect active AI path status, pause or abort movement, or bind arrival callbacks directly in C++.",
    "properties": [],
    "lifecycle": [
      {
        "name": "RequestMove(const FAIMoveRequest&, FNavPathSharedPtr)",
        "desc": "Starts following a computed navigation path and returns a unique FAIRequestID."
      },
      {
        "name": "OnRequestFinished",
        "desc": "Multicast delegate broadcast with FPathFollowingResult when movement completes or fails."
      }
    ],
    "functions": [
      {
        "name": "GetStatus",
        "signature": "EPathFollowingStatus::Type GetStatus() const",
        "summary": "Returns the current movement state: Idle, Waiting, Paused, or Moving.",
        "params": [],
        "blueprint": "Get Move Status",
        "gotcha": "Always check GetStatus() == EPathFollowingStatus::Moving before assuming GetCurrentDirection() is non-zero.",
        "snippetTitle": "Check whether an AI guard is currently moving along a path",
        "snippet": "if (UPathFollowingComponent* PFC = AIController->GetPathFollowingComponent())\n{\n    const bool bIsWalking = (PFC->GetStatus() == EPathFollowingStatus::Moving);\n    UpdatePatrolAnimation(bIsWalking);\n}"
      },
      {
        "name": "AbortMove",
        "signature": "void AbortMove(const UObject& Instigator, FPathFollowingResultFlags::Type AbortFlags, FAIRequestID RequestID = FAIRequestID::CurrentRequest, EPathFollowingVelocityMode VelocityMode = EPathFollowingVelocityMode::Reset)",
        "summary": "Immediately stops the active path-following request and broadcasts completion with the supplied abort flags.",
        "params": [
          [
            "Instigator",
            "Object requesting the abort (for debugging and AI logs)."
          ],
          [
            "AbortFlags",
            "Reason flags such as FPathFollowingResultFlags::UserAbort."
          ],
          [
            "RequestID",
            "Target move request ID or CurrentRequest."
          ],
          [
            "VelocityMode",
            "Whether to zero pawn velocity or keep momentum."
          ]
        ],
        "blueprint": "Stop Movement (via AAIController)",
        "gotcha": "Use EPathFollowingVelocityMode::Keep when interrupting a dash or knockback so you do not freeze physics momentum.",
        "snippetTitle": "Abort an AI patrol move cleanly when combat begins",
        "snippet": "if (UPathFollowingComponent* PFC = AIController->GetPathFollowingComponent())\n{\n    PFC->AbortMove(*this, FPathFollowingResultFlags::UserAbort);\n}"
      },
      {
        "name": "PauseMove",
        "signature": "void PauseMove(FAIRequestID RequestID = FAIRequestID::CurrentRequest, EPathFollowingVelocityMode VelocityMode = EPathFollowingVelocityMode::Reset)",
        "summary": "Temporarily pauses path following without discarding the computed path so ResumeMove() can continue later.",
        "params": [
          [
            "RequestID",
            "Request ID to pause."
          ],
          [
            "VelocityMode",
            "Whether to zero movement velocity while paused."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Pair PauseMove() with ResumeMove() for brief stagger or dialogue interruptions instead of recomputing NavMesh paths from scratch.",
        "snippetTitle": "Pause an NPC's walk while it plays a greeting gesture",
        "snippet": "if (UPathFollowingComponent* PFC = AIController->GetPathFollowingComponent())\n{\n    PFC->PauseMove();\n}"
      },
      {
        "name": "GetCurrentPathDestination",
        "signature": "FVector GetCurrentPathDestination() const",
        "summary": "Returns the final world-space destination of the active navigation path.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Check HasValidPath() before reading GetCurrentPathDestination() so you do not use a zero vector when idle.",
        "snippetTitle": "Measure remaining straight-line distance to an AI's goal",
        "snippet": "if (UPathFollowingComponent* PFC = AIController->GetPathFollowingComponent(); PFC && PFC->HasValidPath())\n{\n    const float Dist = FVector::Dist(Pawn->GetActorLocation(), PFC->GetCurrentPathDestination());\n    UE_LOG(LogTemp, Verbose, TEXT(\"Distance to goal: %.1f cm\"), Dist);\n}"
      }
    ]
  },
  {
    "name": "UMoverComponent",
    "category": "Cameras, Mover & Movement Extras",
    "categoryId": "cameras-movement-extra",
    "accent": "blue",
    "module": "Mover",
    "buildCs": "Mover",
    "include": "MoverComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "UCharacterMoverComponent"
    ],
    "oneLiner": "Unreal Engine 5's next-generation modular, rollback-ready movement component supporting composable movement modes and layered moves.",
    "overview": "UMoverComponent is Epic's modern successor architecture to UCharacterMovementComponent. Built on the Mover plugin, it separates input production, movement mode simulation (Walking, Falling, Flying, Swimming, custom modes), and additive layered moves (dashes, knockbacks, root motion) with native Network Prediction rollback support.",
    "whenToUse": "Use UMoverComponent when building new UE 5.9 games that need clean custom movement modes, deterministic network rollback, or modular physics-agnostic traversal.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnPreSimulationTick / OnPostSimulationTick",
        "desc": "Delegates firing before and after each deterministic movement simulation step."
      },
      {
        "name": "QueueNextMode(FName DesiredModeName)",
        "desc": "Requests a transition to a registered movement mode on the next simulation tick."
      }
    ],
    "functions": [
      {
        "name": "QueueNextMode",
        "signature": "void QueueNextMode(FName DesiredModeName, bool bShouldReenter = false)",
        "summary": "Queues a transition to another registered movement mode (such as Walking, Flying, or a custom WallRun mode) on the next simulation step.",
        "params": [
          [
            "DesiredModeName",
            "FName key of the movement mode registered in MovementModes."
          ],
          [
            "bShouldReenter",
            "When true, re-enters the mode even if it is already active."
          ]
        ],
        "blueprint": "Queue Next Mode",
        "gotcha": "Never mutate active movement mode pointers directly outside the simulation tick; always use QueueNextMode so networked rollback stays deterministic.",
        "snippetTitle": "Transition a Mover pawn into a custom WallRun movement mode",
        "snippet": "if (UMoverComponent* Mover = GetOwner()->FindComponentByClass<UMoverComponent>())\n{\n    Mover->QueueNextMode(FName(TEXT(\"WallRun\")));\n}"
      },
      {
        "name": "QueueLayeredMove",
        "signature": "void QueueLayeredMove(TSharedPtr<FLayeredMoveBase> Move)",
        "summary": "Queues an additive or overriding layered move (such as a dash impulse, knockback, or jump boost) that blends cleanly with the active movement mode.",
        "params": [
          [
            "Move",
            "Shared pointer to a configured FLayeredMoveBase struct."
          ]
        ],
        "blueprint": "Queue Layered Move",
        "gotcha": "Always allocate layered moves with MakeShared<T>() because the simulation history buffer retains them for rollback resimulation.",
        "snippetTitle": "Apply a networked dash impulse using a Mover layered move",
        "snippet": "TSharedPtr<FLayeredMove_LinearVelocity> Dash = MakeShared<FLayeredMove_LinearVelocity>();\nDash->Velocity = GetActorForwardVector() * 1400.f;\nDash->DurationMs = 220.f;\nDash->MixMode = EMoveMixMode::OverrideVelocity;\nMoverComponent->QueueLayeredMove(Dash);"
      },
      {
        "name": "GetVelocity",
        "signature": "FVector GetVelocity() const",
        "summary": "Returns the pawn's current world-space velocity from the latest Mover simulation sync state.",
        "params": [],
        "blueprint": "Get Velocity",
        "gotcha": "Use UMoverComponent::GetVelocity() rather than reading primitive physics velocity directly when driving Animation Blueprints.",
        "snippetTitle": "Read Mover ground speed for an Animation Blueprint",
        "snippet": "const FVector Vel = MoverComponent->GetVelocity();\nconst float GroundSpeed = Vel.Size2D();"
      },
      {
        "name": "GetMovementModeName",
        "signature": "FName GetMovementModeName() const",
        "summary": "Returns the FName of the currently active movement mode.",
        "params": [],
        "blueprint": "Get Movement Mode Name",
        "gotcha": "Compare against DefaultModeNames constants (such as DefaultModeNames::Walking or DefaultModeNames::Falling) to avoid typo bugs.",
        "snippetTitle": "Check whether the pawn is currently airborne in Mover",
        "snippet": "const bool bAirborne = (MoverComponent->GetMovementModeName() == DefaultModeNames::Falling);"
      }
    ]
  },
  {
    "name": "UCharacterMoverComponent",
    "category": "Cameras, Mover & Movement Extras",
    "categoryId": "cameras-movement-extra",
    "accent": "blue",
    "module": "Mover",
    "buildCs": "Mover",
    "include": "DefaultMovementSet/CharacterMoverComponent.h",
    "kind": "UMoverComponent class",
    "inherits": [
      "UMoverComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Humanoid character specialization of UMoverComponent with built-in walking, falling, swimming, crouching, and jump-state queries.",
    "overview": "UCharacterMoverComponent pre-configures UMoverComponent with standard character movement modes (Walking, Falling, Flying, Swimming) and exposes convenient gameplay queries like IsOnGround(), IsFalling(), IsCrouching(), and CanCrouch() so character code and animation graphs stay concise.",
    "whenToUse": "Use UCharacterMoverComponent on bipedal characters and heroes when adopting the UE 5.9 Mover plugin instead of legacy UCharacterMovementComponent.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnStanceChanged",
        "desc": "Multicast delegate fired whenever the character enters or exits crouch/stance states."
      }
    ],
    "functions": [
      {
        "name": "IsOnGround",
        "signature": "virtual bool IsOnGround() const",
        "summary": "Returns true when the character is currently grounded on a walkable floor.",
        "params": [],
        "blueprint": "Is On Ground",
        "gotcha": "Use IsOnGround() instead of checking vertical velocity near zero, which can falsely trigger at the apex of a jump.",
        "snippetTitle": "Allow jumping only when the Mover character is grounded",
        "snippet": "if (CharacterMover && CharacterMover->IsOnGround())\n{\n    bWantsToJump = true;\n}"
      },
      {
        "name": "IsFalling",
        "signature": "virtual bool IsFalling() const",
        "summary": "Returns true when the character is currently airborne in the Falling movement mode.",
        "params": [],
        "blueprint": "Is Falling",
        "gotcha": "Remember that IsFalling() is true both while rising during a jump and while descending.",
        "snippetTitle": "Trigger a double-jump ability while airborne",
        "snippet": "if (CharacterMover && CharacterMover->IsFalling() && RemainingAirJumps > 0)\n{\n    --RemainingAirJumps;\n    TriggerAirJump();\n}"
      },
      {
        "name": "IsCrouching",
        "signature": "virtual bool IsCrouching() const",
        "summary": "Returns true if the character is currently in the crouched stance.",
        "params": [],
        "blueprint": "Is Crouching",
        "gotcha": "Drive stealth noise multipliers and capsule eye-height interpolation from IsCrouching() or OnStanceChanged.",
        "snippetTitle": "Reduce footstep noise loudness while crouched",
        "snippet": "const float Loudness = CharacterMover->IsCrouching() ? 0.35f : 1.0f;\nUAISense_Hearing::ReportNoiseEvent(GetWorld(), GetActorLocation(), Loudness, this);"
      },
      {
        "name": "CanCrouch",
        "signature": "virtual bool CanCrouch()",
        "summary": "Checks whether the character is allowed to enter crouch based on current movement mode and settings.",
        "params": [],
        "blueprint": "Can Crouch",
        "gotcha": "Check CanCrouch() before setting your crouch input intent so air-crouching rules stay consistent across client and server.",
        "snippetTitle": "Validate crouch input before requesting stance change",
        "snippet": "if (CharacterMover && CharacterMover->CanCrouch())\n{\n    CharacterMover->Crouch();\n}"
      }
    ]
  },
  {
    "name": "UCableComponent",
    "category": "Cameras, Mover & Movement Extras",
    "categoryId": "cameras-movement-extra",
    "accent": "blue",
    "module": "CableComponent",
    "buildCs": "CableComponent",
    "include": "CableComponent.h",
    "kind": "UMeshComponent class",
    "inherits": [
      "UMeshComponent",
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Procedural Verlet-simulated rope, wire, grappling-hook line, and power-cable mesh component with runtime endpoint attachment.",
    "overview": "UCableComponent simulates a flexible chain of particles between its own world transform and an optional attached end actor or socket, rendering a smooth procedural tube mesh around the particles. It is widely used for grappling hooks, hanging power lines, winch cables, and sci-fi tether beams.",
    "whenToUse": "Use UCableComponent whenever you need lightweight, visually convincing ropes, hoses, grappling lines, or hanging cables without heavy skeletal physics assets.",
    "properties": [],
    "lifecycle": [
      {
        "name": "SetAttachEndTo(AActor*, FName, FName)",
        "desc": "Pins the far end of the cable to a target actor, component, and optional socket."
      },
      {
        "name": "GetCableParticleLocations(TArray<FVector>&)",
        "desc": "Reads the current simulated world positions of every particle along the rope."
      }
    ],
    "functions": [
      {
        "name": "SetAttachEndTo",
        "signature": "void SetAttachEndTo(AActor* Actor, FName ComponentProperty, FName SocketName = NAME_None)",
        "summary": "Attaches the far end of the cable to a specific component and optional socket on another actor.",
        "params": [
          [
            "Actor",
            "Target actor to anchor the cable end to."
          ],
          [
            "ComponentProperty",
            "Name of the target USceneComponent property on Actor."
          ],
          [
            "SocketName",
            "Optional socket name on the target component."
          ]
        ],
        "blueprint": "Set Attach End To",
        "gotcha": "Prefer SetAttachEndToComponent() in C++ when you already hold a direct USceneComponent pointer—it avoids property name lookups.",
        "snippetTitle": "Attach a grappling hook cable to a target anchor actor",
        "snippet": "GrappleCable->bAttachEnd = true;\nGrappleCable->SetAttachEndToComponent(TargetAnchorComp, FName(TEXT(\"HookSocket\")));\nGrappleCable->CableLength = FVector::Dist(GetActorLocation(), TargetAnchorComp->GetComponentLocation());"
      },
      {
        "name": "SetAttachEndToComponent",
        "signature": "void SetAttachEndToComponent(USceneComponent* Component, FName SocketName = NAME_None)",
        "summary": "Directly pins the far end of the cable to a USceneComponent pointer and optional socket.",
        "params": [
          [
            "Component",
            "Scene component to anchor the cable end to."
          ],
          [
            "SocketName",
            "Optional socket on the target component."
          ]
        ],
        "blueprint": "Set Attach End To Component",
        "gotcha": "Set EndLocation = FVector::ZeroVector when attaching to a socket so the cable tip lands squarely on the socket.",
        "snippetTitle": "Connect a power tether between a generator and a turret",
        "snippet": "PowerCable->EndLocation = FVector::ZeroVector;\nPowerCable->SetAttachEndToComponent(TurretMesh, FName(TEXT(\"PowerPort\")));"
      },
      {
        "name": "GetCableParticleLocations",
        "signature": "void GetCableParticleLocations(TArray<FVector>& Locations) const",
        "summary": "Copies the current world-space positions of all simulated particles along the cable into an array.",
        "params": [
          [
            "Locations",
            "Output array filled with particle world coordinates from start to end."
          ]
        ],
        "blueprint": "Get Cable Particle Locations",
        "gotcha": "Use these particle positions to spawn sparks or audio along a snapped cable, or to perform custom line traces along the rope.",
        "snippetTitle": "Spawn electric sparks at the midpoint of a live power cable",
        "snippet": "TArray<FVector> Points;\nPowerCable->GetCableParticleLocations(Points);\nif (Points.Num() > 2)\n{\n    const FVector Mid = Points[Points.Num() / 2];\n    UNiagaraFunctionLibrary::SpawnSystemAtLocation(GetWorld(), SparkVFX, Mid);\n}"
      },
      {
        "name": "GetAttachedComponent",
        "signature": "USceneComponent* GetAttachedComponent() const",
        "summary": "Returns the USceneComponent currently pinned to the far end of the cable, or nullptr if unattached.",
        "params": [],
        "blueprint": "Get Attached Component",
        "gotcha": "Clear attachment cleanly by setting bAttachEnd = false when reeling a grappling hook back in.",
        "snippetTitle": "Detach a grappling cable if the anchor component is destroyed",
        "snippet": "if (!IsValid(GrappleCable->GetAttachedComponent()))\n{\n    GrappleCable->bAttachEnd = false;\n    GrappleCable->SetVisibility(false);\n}"
      }
    ]
  }
];
