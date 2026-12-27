// Wave 3 — Sequencer, Camera & Post-Process (7 classes)
export const CINEMATICS_CAMERA = [
  {
    "name": "ALevelSequenceActor",
    "category": "Sequencer, Camera & Post-Process",
    "categoryId": "cinematics-camera",
    "accent": "amber",
    "module": "LevelSequence",
    "buildCs": "LevelSequence",
    "include": "LevelSequenceActor.h",
    "kind": "AActor class",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "World actor that hosts, binds, and plays a Sequencer Level Sequence asset — driving cutscenes, animated doors, camera rails, and boss intros.",
    "overview": "ALevelSequenceActor bridges a ULevelSequence asset and the live UWorld. It owns a ULevelSequencePlayer, supports runtime actor binding overrides (so a cutscene can animate the player's actual customized character), and replicates playback state across multiplayer clients. Add \"LevelSequence\" and \"MovieScene\" to Build.cs.",
    "whenToUse": "Place an ALevelSequenceActor in your level (or spawn one via ULevelSequencePlayer::CreateLevelSequencePlayer) whenever you need Sequencer playback with world actor bindings.",
    "properties": [
      {
        "name": "PlaybackSettings",
        "type": "FMovieSceneSequencePlaybackSettings",
        "desc": "Loop count, play rate, auto-play, hide HUD, and disable movement/input options."
      },
      {
        "name": "SequencePlayer",
        "type": "TObjectPtr<ULevelSequencePlayer>",
        "desc": "The runtime player controller that starts, pauses, scrubs, and stops the sequence."
      }
    ],
    "lifecycle": [
      {
        "name": "GetSequencePlayer()",
        "desc": "Returns the underlying ULevelSequencePlayer; call Play(), Pause(), or Stop() on it."
      }
    ],
    "functions": [
      {
        "name": "GetSequencePlayer",
        "signature": "ULevelSequencePlayer* GetSequencePlayer() const",
        "summary": "Returns the ULevelSequencePlayer owned by this actor so you can start, pause, reverse, or bind completion events.",
        "params": [],
        "blueprint": "Get Sequence Player",
        "gotcha": "Always null-check GetSequencePlayer() — if no ULevelSequence asset is assigned yet, it can be null.",
        "snippetTitle": "Play a placed Level Sequence Actor and bind an OnFinished handler",
        "snippet": "if (ULevelSequencePlayer* Player = BossIntroSequenceActor->GetSequencePlayer())\n{\n    Player->OnFinished.AddDynamic(this, &ABossArena::OnIntroCutsceneFinished);\n    Player->Play();\n}"
      },
      {
        "name": "SetSequence",
        "signature": "void SetSequence(ULevelSequence* InSequence)",
        "summary": "Assigns a new ULevelSequence asset to this actor at runtime.",
        "params": [
          [
            "InSequence",
            "The ULevelSequence asset to load and prepare for playback."
          ]
        ],
        "blueprint": "Set Sequence",
        "gotcha": "Stop any currently playing sequence before calling SetSequence() to avoid lingering camera cuts.",
        "snippetTitle": "Swap and play a victory cutscene on a reusable sequence actor",
        "snippet": "CutsceneActor->SetSequence(VictorySequence);\nif (ULevelSequencePlayer* Player = CutsceneActor->GetSequencePlayer())\n{\n    Player->Play();\n}"
      },
      {
        "name": "SetBindingByTag",
        "signature": "void SetBindingByTag(FName BindingTag, const TArray<AActor*>& Actors, bool bAllowBindingsFromAsset = false)",
        "summary": "Rebinds a tagged Sequencer track (such as \"Hero\") to a live runtime actor (such as the player's spawned Character).",
        "params": [
          [
            "BindingTag",
            "Tag name assigned to the object binding inside Sequencer."
          ],
          [
            "Actors",
            "Live world actor(s) to animate in place of the placeholder track."
          ],
          [
            "bAllowBindingsFromAsset",
            "If false, replaces the original Sequencer binding instead of appending."
          ]
        ],
        "blueprint": "Set Binding by Tag",
        "gotcha": "Tag the binding in Sequencer (Right-click track -> Tags -> Add Tag) so you never have to hardcode fragile GUIDs in C++.",
        "snippetTitle": "Bind the live player character into a cutscene before playing",
        "snippet": "CutsceneActor->SetBindingByTag(TEXT(\"Hero\"), { PlayerCharacter }, /*bAllowBindingsFromAsset=*/false);\nCutsceneActor->GetSequencePlayer()->Play();"
      },
      {
        "name": "ResetBindings",
        "signature": "void ResetBindings()",
        "summary": "Clears all runtime actor binding overrides and restores the sequence's default asset bindings.",
        "params": [],
        "blueprint": "Reset Bindings",
        "gotcha": "Call ResetBindings() if you reuse the same ALevelSequenceActor across multiple encounters.",
        "snippetTitle": "Clean up dynamic bindings after a cutscene finishes",
        "snippet": "CutsceneActor->ResetBindings();"
      }
    ]
  },
  {
    "name": "ULevelSequencePlayer",
    "category": "Sequencer, Camera & Post-Process",
    "categoryId": "cinematics-camera",
    "accent": "amber",
    "module": "LevelSequence",
    "buildCs": "LevelSequence",
    "include": "LevelSequencePlayer.h",
    "kind": "UObject player class",
    "inherits": [
      "UMovieSceneSequencePlayer",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Runtime playback controller for Sequencer — spawns Level Sequences on the fly, controls play/pause/reverse/scrub, and fires OnFinished events.",
    "overview": "ULevelSequencePlayer inherits from UMovieSceneSequencePlayer and drives the actual evaluation of Sequencer tracks every frame. You can grab it from an existing ALevelSequenceActor or spawn one dynamically from any ULevelSequence asset via CreateLevelSequencePlayer(). Add \"LevelSequence\" and \"MovieScene\" to Build.cs.",
    "whenToUse": "Use ULevelSequencePlayer whenever gameplay code triggers cutscenes, camera flythroughs, animated machinery, or skippable cinematics.",
    "properties": [
      {
        "name": "OnPlay / OnPause / OnStop / OnFinished",
        "type": "FOnMovieSceneSequencePlayerEvent",
        "desc": "Multicast delegates for syncing HUD hiding, input locking, and post-cutscene gameplay."
      },
      {
        "name": "OnCameraCut",
        "type": "FOnLevelSequencePlayerCameraCutEvent",
        "desc": "Broadcast whenever Sequencer switches active cine cameras."
      }
    ],
    "lifecycle": [
      {
        "name": "CreateLevelSequencePlayer()",
        "desc": "Static factory that spawns an ALevelSequenceActor and returns a ready-to-play ULevelSequencePlayer."
      }
    ],
    "functions": [
      {
        "name": "CreateLevelSequencePlayer",
        "signature": "static ULevelSequencePlayer* CreateLevelSequencePlayer(UObject* WorldContextObject, ULevelSequence* LevelSequence, FMovieSceneSequencePlaybackSettings Settings, ALevelSequenceActor*& OutActor)",
        "summary": "Creates a ULevelSequencePlayer and spawns its backing ALevelSequenceActor in the world for immediate playback.",
        "params": [
          [
            "WorldContextObject",
            "Any Actor or UWorld context."
          ],
          [
            "LevelSequence",
            "The ULevelSequence asset to play."
          ],
          [
            "Settings",
            "Playback options (looping, play rate, disable input/movement)."
          ],
          [
            "OutActor",
            "Out pointer to the spawned ALevelSequenceActor (keep or destroy it when done)."
          ]
        ],
        "blueprint": "Create Level Sequence Player",
        "gotcha": "Hold a UPROPERTY() reference to the returned player (or OutActor) while playing so garbage collection never kills an active cutscene mid-playback.",
        "snippetTitle": "Spawn and play a boss intro cutscene from C++",
        "snippet": "FMovieSceneSequencePlaybackSettings Settings;\nSettings.bDisableMovementInput = true;\nSettings.bHideHud = true;\n\nALevelSequenceActor* SeqActor = nullptr;\nActivePlayer = ULevelSequencePlayer::CreateLevelSequencePlayer(this, BossIntroSeq, Settings, SeqActor);\nif (ActivePlayer)\n{\n    ActivePlayer->OnFinished.AddDynamic(this, &AMyGameMode::OnBossIntroDone);\n    ActivePlayer->Play();\n}"
      },
      {
        "name": "Play",
        "signature": "void Play()",
        "summary": "Starts (or resumes) forward playback of the Level Sequence.",
        "params": [],
        "blueprint": "Play",
        "gotcha": "If the sequence already finished and sits at the end frame, Play() rewinds to the start automatically.",
        "snippetTitle": "Start or resume a paused cinematic",
        "snippet": "if (ActivePlayer && !ActivePlayer->IsPlaying())\n{\n    ActivePlayer->Play();\n}"
      },
      {
        "name": "PlayReverse",
        "signature": "void PlayReverse()",
        "summary": "Plays the sequence backward from its current time — ideal for reversible vault doors, bridges, and UI cinematics.",
        "params": [],
        "blueprint": "Play Reverse",
        "gotcha": "Avoid relying on one-way Event Tracks when playing in reverse unless your event handler checks playback direction.",
        "snippetTitle": "Close an animated vault door by reversing its opening sequence",
        "snippet": "VaultDoorPlayer->PlayReverse();"
      },
      {
        "name": "GoToEndAndStop",
        "signature": "void GoToEndAndStop()",
        "summary": "Instantly jumps to the final frame (applying end-state transforms/events) and stops playback — the cleanest way to implement \"Skip Cutscene\".",
        "params": [],
        "blueprint": "Go to End and Stop",
        "gotcha": "Using GoToEndAndStop() instead of Stop() ensures characters and doors end up at their post-cutscene positions and fires OnFinished.",
        "snippetTitle": "Implement a Hold-to-Skip Cutscene button cleanly",
        "snippet": "if (ActivePlayer && ActivePlayer->IsPlaying())\n{\n    ActivePlayer->GoToEndAndStop();\n}"
      }
    ]
  },
  {
    "name": "ULevelSequence",
    "category": "Sequencer, Camera & Post-Process",
    "categoryId": "cinematics-camera",
    "accent": "amber",
    "module": "LevelSequence",
    "buildCs": "LevelSequence",
    "include": "LevelSequence.h",
    "kind": "UObject asset class",
    "inherits": [
      "UMovieSceneSequence",
      "UMovieSceneSignedObject",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The Sequencer asset storing timeline tracks — camera cuts, character animations, audio cues, Niagara triggers, material curves, and gameplay events.",
    "overview": "ULevelSequence is the Content Browser asset authored in Unreal's Sequencer editor. Reference it via TSoftObjectPtr<ULevelSequence> on Quest Data Assets, Triggers, or GameModes, stream it asynchronously before playback, and hand it to ULevelSequencePlayer.",
    "whenToUse": "Use ULevelSequence assets for narrative cutscenes, level intros, scripted set-pieces, animated level mechanisms, and trailer/photo-mode renders.",
    "properties": [
      {
        "name": "MovieScene",
        "type": "TObjectPtr<UMovieScene>",
        "desc": "The underlying timeline container holding tracks, sections, display rate, and playback range."
      }
    ],
    "lifecycle": [
      {
        "name": "GetMovieScene()",
        "desc": "Returns the UMovieScene timeline to inspect duration, frame rate, or marked frames."
      }
    ],
    "functions": [
      {
        "name": "GetMovieScene",
        "signature": "virtual UMovieScene* GetMovieScene() const override",
        "summary": "Returns the UMovieScene timeline asset inside this Level Sequence for querying frame rate, duration, or marked frames.",
        "params": [],
        "blueprint": "C++ Timeline Inspection",
        "gotcha": "Include \"MovieScene.h\" (module \"MovieScene\") when dereferencing the returned UMovieScene*.",
        "snippetTitle": "Calculate the duration in seconds of a ULevelSequence asset",
        "snippet": "if (UMovieScene* MS = IntroSequence->GetMovieScene())\n{\n    const FFrameRate TickRes = MS->GetTickResolution();\n    const double DurationSec = TickRes.AsSeconds(MS->GetPlaybackRange().Size<FFrameNumber>());\n    UE_LOG(LogTemp, Log, TEXT(\"Cutscene length: %.2fs\"), DurationSec);\n}"
      },
      {
        "name": "FindBindingByTag",
        "signature": "FMovieSceneObjectBindingID FindBindingByTag(FName InBindingName) const",
        "summary": "Looks up the binding ID for a tagged Sequencer track (like \"Hero\" or \"Boss\") so you can override or inspect it.",
        "params": [
          [
            "InBindingName",
            "Tag name configured on the track binding inside Sequencer."
          ]
        ],
        "blueprint": "Find Binding by Tag",
        "gotcha": "For simple actor swapping, ALevelSequenceActor::SetBindingByTag() is even shorter and handles lookup internally.",
        "snippetTitle": "Verify a sequence has a \"Hero\" binding tag before playing",
        "snippet": "const FMovieSceneObjectBindingID HeroID = CutsceneAsset->FindBindingByTag(TEXT(\"Hero\"));\nconst bool bHasHeroTrack = HeroID.IsValid();"
      },
      {
        "name": "FindBindingsByTag",
        "signature": "const TArray<FMovieSceneObjectBindingID>& FindBindingsByTag(FName InBindingName) const",
        "summary": "Returns all binding IDs sharing a given tag inside the sequence (useful when multiple tracks target a group of squadmates).",
        "params": [
          [
            "InBindingName",
            "Tag name to query."
          ]
        ],
        "blueprint": "Find Bindings by Tag",
        "gotcha": "Returns an empty array if no track carries that tag.",
        "snippetTitle": "Count how many tracks are tagged \"SquadMember\" in a sequence",
        "snippet": "const int32 SquadSlots = CutsceneAsset->FindBindingsByTag(TEXT(\"SquadMember\")).Num();"
      },
      {
        "name": "FindMetaDataByClass",
        "signature": "UObject* FindMetaDataByClass(TSubclassOf<UObject> InClass) const",
        "summary": "Retrieves custom metadata objects attached to the Level Sequence asset (such as dialogue or localization metadata).",
        "params": [
          [
            "InClass",
            "Metadata UObject class to search for."
          ]
        ],
        "blueprint": "Find Meta Data by Class",
        "gotcha": "Returns nullptr if no metadata of that class is attached to the sequence.",
        "snippetTitle": "Store Level Sequences as soft references to avoid bloating map load times",
        "snippet": "UPROPERTY(EditAnywhere, Category=\"Cinematics\")\nTSoftObjectPtr<ULevelSequence> IntroCutsceneAsset;"
      }
    ]
  },
  {
    "name": "ACineCameraActor",
    "category": "Sequencer, Camera & Post-Process",
    "categoryId": "cinematics-camera",
    "accent": "amber",
    "module": "CinematicCamera",
    "buildCs": "CinematicCamera",
    "include": "CineCameraActor.h",
    "kind": "AActor class",
    "inherits": [
      "ACameraActor",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Film-grade camera actor with real-world lens presets (35mm, 50mm, 85mm), sensor filmback, aperture/depth-of-field, and automatic Look-At actor tracking.",
    "overview": "ACineCameraActor wraps a UCineCameraComponent and adds built-in Look-At Tracking so the camera smoothly pans to follow a target actor or bone. It is the standard camera for Sequencer cutscenes, dialogue close-ups, photo mode, and main-menu backdrops. Add \"CinematicCamera\" to Build.cs.",
    "whenToUse": "Use ACineCameraActor for cutscenes, conversation cameras, boss reveals, and photo modes where real-world focal length and shallow depth-of-field matter. For ordinary third-person gameplay, a UCameraComponent on a USpringArmComponent is lighter.",
    "properties": [
      {
        "name": "LookatTrackingSettings",
        "type": "FCameraLookatTrackingSettings",
        "desc": "Configures automatic target actor tracking, interpolation speed, and relative offset."
      }
    ],
    "lifecycle": [
      {
        "name": "GetCineCameraComponent()",
        "desc": "Returns the typed UCineCameraComponent to adjust focal length, aperture, and focus distance."
      }
    ],
    "functions": [
      {
        "name": "GetCineCameraComponent",
        "signature": "UCineCameraComponent* GetCineCameraComponent() const",
        "summary": "Returns the actor's UCineCameraComponent so you can tweak focal length, aperture (f-stop), and focus settings.",
        "params": [],
        "blueprint": "Get Cine Camera Component",
        "gotcha": "Remember to include \"CineCameraComponent.h\" and add \"CinematicCamera\" to Build.cs.",
        "snippetTitle": "Switch to a dialogue Cine Camera with a shallow 85mm portrait lens",
        "snippet": "if (UCineCameraComponent* CineCam = DialogueCam->GetCineCameraComponent())\n{\n    CineCam->CurrentFocalLength = 85.f;\n    CineCam->CurrentAperture = 2.0f;\n}\nPC->SetViewTargetWithBlend(DialogueCam, 0.5f, VTBlend_Cubic);"
      },
      {
        "name": "GetLookatTrackingPosition",
        "signature": "FVector GetLookatTrackingPosition() const",
        "summary": "Returns the current world-space point the Cine Camera is aiming at when Look-At Tracking is enabled.",
        "params": [],
        "blueprint": "C++ Camera Helper",
        "gotcha": "Enable LookatTrackingSettings.bEnableLookAtTracking = true and assign ActorToTrack for automatic smooth framing.",
        "snippetTitle": "Enable smooth Look-At tracking on a dialogue NPC",
        "snippet": "DialogueCam->LookatTrackingSettings.bEnableLookAtTracking = true;\nDialogueCam->LookatTrackingSettings.ActorToTrack = TargetNPC;\nDialogueCam->LookatTrackingSettings.RelativeOffset = FVector(0.f, 0.f, 65.f); // Head height\nDialogueCam->LookatTrackingSettings.LookAtTrackingInterpSpeed = 6.f;"
      },
      {
        "name": "GetCameraComponent",
        "signature": "UCameraComponent* GetCameraComponent() const",
        "summary": "Inherited accessor returning the camera as a base UCameraComponent pointer.",
        "params": [],
        "blueprint": "Get Camera Component",
        "gotcha": "Prefer GetCineCameraComponent() when you need focal length, filmback, or focus settings.",
        "snippetTitle": "Blend cleanly from the Cine Camera back to the player character",
        "snippet": "PC->SetViewTargetWithBlend(PlayerCharacter, 0.6f, VTBlend_EaseInOut, 2.0f);"
      },
      {
        "name": "SetActorTransform",
        "signature": "bool SetActorTransform(const FTransform& NewTransform, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)",
        "summary": "Repositions the Cine Camera cleanly before blending into a shot (pass ETeleportType::TeleportPhysics to avoid motion blur streaks).",
        "params": [
          [
            "NewTransform",
            "World transform for the camera cut."
          ],
          [
            "bSweep",
            "Usually false for cinematic cameras."
          ],
          [
            "OutSweepHitResult",
            "Optional sweep result."
          ],
          [
            "Teleport",
            "Use ETeleportType::TeleportPhysics to reset temporal AA / motion blur history."
          ]
        ],
        "blueprint": "Set Actor Transform",
        "gotcha": "Also call PC->PlayerCameraManager->SetGameCameraCutThisFrame() on hard cuts so Lumen and TSR reset temporal history cleanly.",
        "snippetTitle": "Hard-cut a Cine Camera to a new vantage point without ghosting",
        "snippet": "CineCamActor->SetActorTransform(NewShotTransform, false, nullptr, ETeleportType::TeleportPhysics);\nPC->PlayerCameraManager->SetGameCameraCutThisFrame();"
      }
    ]
  },
  {
    "name": "UCineCameraComponent",
    "category": "Sequencer, Camera & Post-Process",
    "categoryId": "cinematics-camera",
    "accent": "amber",
    "module": "CinematicCamera",
    "buildCs": "CinematicCamera",
    "include": "CineCameraComponent.h",
    "kind": "UCameraComponent class",
    "inherits": [
      "UCameraComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Physically modeled cinema camera component with real-world focal length (mm), f-stop aperture, filmback presets, and auto-focus tracking.",
    "overview": "UCineCameraComponent extends UCameraComponent with optical camera math: instead of guessing raw FOV degrees, you set CurrentFocalLength (e.g., 24mm wide, 50mm standard, 85mm portrait), CurrentAperture (f/1.4 for creamy bokeh, f/11 for deep focus), and FocusSettings (Manual or Tracking an Actor). Add \"CinematicCamera\" to Build.cs.",
    "whenToUse": "Use UCineCameraComponent on ACineCameraActor or directly on a photo-mode/dialogue rig whenever you want cinematic depth-of-field and real lens controls.",
    "properties": [
      {
        "name": "CurrentFocalLength",
        "type": "float",
        "desc": "Active lens focal length in millimeters (controls horizontal/vertical FOV)."
      },
      {
        "name": "CurrentAperture",
        "type": "float",
        "desc": "Active f-stop (lower values like 1.8 produce shallower depth-of-field blur)."
      },
      {
        "name": "FocusSettings",
        "type": "FCameraFocusSettings",
        "desc": "Controls Manual vs Tracking focus method, focus distance, and smooth focus interpolation."
      }
    ],
    "lifecycle": [
      {
        "name": "GetCameraView()",
        "desc": "Automatically computes FOV and Depth-of-Field post-process settings from filmback, focal length, and aperture."
      }
    ],
    "functions": [
      {
        "name": "SetCurrentFocalLength",
        "signature": "void SetCurrentFocalLength(float InFocalLength)",
        "summary": "Sets the active lens focal length in millimeters, clamping to the current LensSettings min/max range.",
        "params": [
          [
            "InFocalLength",
            "Focal length in mm (e.g., 24.f, 35.f, 50.f, 85.f)."
          ]
        ],
        "blueprint": "Set Current Focal Length",
        "gotcha": "If your value gets clamped unexpectedly, check LensSettings.MinFocalLength and MaxFocalLength (default prime/zoom preset limits).",
        "snippetTitle": "Zoom smoothly from a 35mm establishing shot to an 85mm close-up",
        "snippet": "const float TargetFL = bIsAimingClose ? 85.f : 35.f;\nCineCam->SetCurrentFocalLength(FMath::FInterpTo(CineCam->CurrentFocalLength, TargetFL, DeltaTime, 6.f));"
      },
      {
        "name": "SetFilmbackPresetByName",
        "signature": "void SetFilmbackPresetByName(const FString& InPresetName)",
        "summary": "Switches sensor dimensions to a standard filmback preset (such as \"16:9 Digital Film\" or \"Super 35mm\").",
        "params": [
          [
            "InPresetName",
            "Exact name of a preset from GetFilmbackPresetsCopy()."
          ]
        ],
        "blueprint": "Set Filmback Preset by Name",
        "gotcha": "Changing the filmback changes the effective FOV for a given focal length — just like switching between Full Frame and APS-C sensors.",
        "snippetTitle": "Configure a 16:9 Digital Film sensor on a photo-mode camera",
        "snippet": "CineCam->SetFilmbackPresetByName(TEXT(\"16:9 Digital Film\"));"
      },
      {
        "name": "SetLensPresetByName",
        "signature": "void SetLensPresetByName(const FString& InPresetName)",
        "summary": "Applies a physical lens preset (such as \"35mm Prime f/1.4\" or \"Universal Zoom\") setting focal length and aperture bounds.",
        "params": [
          [
            "InPresetName",
            "Exact preset name from GetLensPresetsCopy()."
          ]
        ],
        "blueprint": "Set Lens Preset by Name",
        "gotcha": "Use \"Universal Zoom\" if your photo mode lets players freely slide focal length from 12mm to 200mm.",
        "snippetTitle": "Switch a photo-mode camera to the Universal Zoom lens",
        "snippet": "CineCam->SetLensPresetByName(TEXT(\"Universal Zoom\"));"
      },
      {
        "name": "GetHorizontalFieldOfView",
        "signature": "float GetHorizontalFieldOfView() const",
        "summary": "Returns the computed horizontal FOV in degrees derived from the current filmback width and focal length.",
        "params": [],
        "blueprint": "Get Horizontal Field of View",
        "gotcha": "Read-only convenience value — adjust CurrentFocalLength rather than FieldOfView directly on a UCineCameraComponent.",
        "snippetTitle": "Track focus automatically onto the speaking character's face",
        "snippet": "CineCam->FocusSettings.FocusMethod = ECameraFocusMethod::Tracking;\nCineCam->FocusSettings.TrackingFocusSettings.ActorToTrack = SpeakerActor;\nCineCam->FocusSettings.TrackingFocusSettings.RelativeOffset = FVector(0.f, 0.f, 68.f);"
      }
    ]
  },
  {
    "name": "UCameraShakeBase",
    "category": "Sequencer, Camera & Post-Process",
    "categoryId": "cinematics-camera",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Camera/CameraShakeBase.h",
    "kind": "UObject base class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base class for procedural camera shakes (Perlin noise, sine waves, weapon recoil kicks, footsteps, and radial explosion tremors).",
    "overview": "UCameraShakeBase drives modular camera shake patterns (Wave Oscillator, Perlin Noise, Composite, or Sequence shakes) via APlayerCameraManager::StartCameraShake() or UGameplayStatics::PlayWorldCameraShake(). You design the shake pattern in a Blueprint subclass and trigger it with a single C++ line.",
    "whenToUse": "Use UCameraShakeBase for gunfire recoil, melee hit-stop impacts, heavy landings, vehicle rumble, earthquakes, and nearby explosions.",
    "properties": [
      {
        "name": "bSingleInstance",
        "type": "bool",
        "desc": "If true, only one instance of this shake class runs at a time (restarting or blending instead of stacking)."
      },
      {
        "name": "ShakeScale",
        "type": "float",
        "desc": "Runtime intensity multiplier (0.0 to 1.0+ — great for wiring to a user Accessibility Camera Shake slider)."
      }
    ],
    "lifecycle": [
      {
        "name": "StartShake() / UpdateShake() / StopShake()",
        "desc": "Managed automatically by APlayerCameraManager's CameraModifier_CameraShake."
      }
    ],
    "functions": [
      {
        "name": "StartShake",
        "signature": "void StartShake(APlayerCameraManager* Camera, float Scale, ECameraShakePlaySpace PlaySpace, FRotator UserPlaySpaceRot = FRotator::ZeroRotator)",
        "summary": "Initializes the shake with a scale and coordinate space (normally invoked for you by APlayerCameraManager::StartCameraShake).",
        "params": [
          [
            "Camera",
            "Owning player's APlayerCameraManager."
          ],
          [
            "Scale",
            "Intensity multiplier (1.0 = normal)."
          ],
          [
            "PlaySpace",
            "CameraLocal, World, or UserDefined."
          ],
          [
            "UserPlaySpaceRot",
            "Custom rotation when PlaySpace is UserDefined."
          ]
        ],
        "blueprint": "Start Camera Shake",
        "gotcha": "In gameplay code, call PC->ClientStartCameraShake(MyShakeClass, Scale) or UGameplayStatics::PlayWorldCameraShake() rather than instantiating UCameraShakeBase manually.",
        "snippetTitle": "Trigger a weapon recoil camera shake on the local player",
        "snippet": "if (APlayerController* PC = Cast<APlayerController>(GetController()))\n{\n    PC->ClientStartCameraShake(RecoilShakeClass, /*Scale=*/1.0f);\n}"
      },
      {
        "name": "StopShake",
        "signature": "void StopShake(bool bImmediately = true)",
        "summary": "Stops an active looping camera shake either immediately or gracefully via its Blend-Out time.",
        "params": [
          [
            "bImmediately",
            "False to let the shake smoothly blend out; true to snap off instantly."
          ]
        ],
        "blueprint": "Stop Camera Shake",
        "gotcha": "For looping shakes (like sprinting or engine rumble), pass bImmediately = false so the camera doesn't pop.",
        "snippetTitle": "Smoothly stop a looping earthquake shake via PlayerCameraManager",
        "snippet": "if (APlayerController* PC = GetWorld()->GetFirstPlayerController())\n{\n    PC->PlayerCameraManager->StopAllInstancesOfCameraShake(EarthquakeShakeClass, /*bImmediately=*/false);\n}"
      },
      {
        "name": "SetRootShakePattern",
        "signature": "void SetRootShakePattern(UCameraShakePattern* InPattern)",
        "summary": "Assigns the modular UCameraShakePattern (such as UPerlinNoiseCameraShakePattern or UWaveOscillatorCameraShakePattern) that generates offsets.",
        "params": [
          [
            "InPattern",
            "Pattern subobject driving pitch/yaw/roll/location/FOV offsets."
          ]
        ],
        "blueprint": "Root Shake Pattern",
        "gotcha": "In UE 5.9, legacy UMatineeCameraShake is deprecated — always subclass UCameraShakeBase with a RootShakePattern.",
        "snippetTitle": "Play a distance-attenuated explosion shake for all nearby players",
        "snippet": "UGameplayStatics::PlayWorldCameraShake(\n    this,\n    ExplosionShakeClass,\n    GetActorLocation(),\n    /*InnerRadius=*/400.f,\n    /*OuterRadius=*/2200.f,\n    /*Falloff=*/1.5f\n);"
      },
      {
        "name": "IsFinished",
        "signature": "bool IsFinished() const",
        "summary": "Returns true once the shake pattern has completed its duration and blend-out.",
        "params": [],
        "blueprint": "Is Finished",
        "gotcha": "APlayerCameraManager automatically cleans up finished shake instances each tick.",
        "snippetTitle": "Respect a player's Accessibility Camera Shake intensity setting",
        "snippet": "const float FinalScale = BaseScale * UserSettings->GetCameraShakeIntensity();\nif (FinalScale > KINDA_SMALL_NUMBER)\n{\n    PC->ClientStartCameraShake(ImpactShakeClass, FinalScale);\n}"
      }
    ]
  },
  {
    "name": "APostProcessVolume",
    "category": "Sequencer, Camera & Post-Process",
    "categoryId": "cinematics-camera",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/PostProcessVolume.h",
    "kind": "AVolume actor class",
    "inherits": [
      "AVolume",
      "ABrush",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Controls Lumen GI/reflections, exposure, bloom, color grading, vignette, and custom post-process shader materials globally or inside a spatial zone.",
    "overview": "APostProcessVolume defines FPostProcessSettings that blend smoothly as the player camera enters its brush volume (or affects the entire map when bUnbound = true). You can stack multiple volumes by Priority to create underwater tinting, dark cave exposure, hit-damage vignettes, or cel-shading post-process materials.",
    "whenToUse": "Use APostProcessVolume for level-wide lighting/color grading (Unbound), zone transitions (interiors, underwater, toxic zones), and toggling full-screen post-process materials at runtime.",
    "properties": [
      {
        "name": "Settings",
        "type": "FPostProcessSettings",
        "desc": "Huge struct of exposure, bloom, color grading, Lumen, depth-of-field, and WeightedBlendables."
      },
      {
        "name": "bUnbound",
        "type": "bool",
        "desc": "When true, applies globally across the entire world regardless of volume bounds."
      },
      {
        "name": "Priority",
        "type": "float",
        "desc": "Higher-priority volumes override lower-priority ones when overlapping."
      },
      {
        "name": "BlendWeight",
        "type": "float",
        "desc": "0.0 (no effect) to 1.0 (full effect) — animate this in C++/Timeline for smooth screen effects."
      }
    ],
    "lifecycle": [
      {
        "name": "AddOrUpdateBlendable()",
        "desc": "Safely registers or updates a dynamic post-process material (UMaterialInstanceDynamic) at runtime."
      }
    ],
    "functions": [
      {
        "name": "AddOrUpdateBlendable",
        "signature": "void AddOrUpdateBlendable(TScriptInterface<IBlendableInterface> InBlendableObject, float InWeight = 1.0f)",
        "summary": "Adds a post-process Material (or UMaterialInstanceDynamic) to this volume, or updates its blend weight if already added.",
        "params": [
          [
            "InBlendableObject",
            "Material or UMaterialInstanceDynamic with Material Domain = Post Process."
          ],
          [
            "InWeight",
            "Blend weight from 0.0 (off) to 1.0 (full strength)."
          ]
        ],
        "blueprint": "Add or Update Blendable",
        "gotcha": "Passing InWeight = 0.0f disables the shader without reallocating the WeightedBlendables array — ideal for toggling night-vision or detective mode.",
        "snippetTitle": "Toggle a night-vision post-process material dynamically",
        "snippet": "if (GlobalPPV && NightVisionMID)\n{\n    GlobalPPV->AddOrUpdateBlendable(NightVisionMID, bNightVisionOn ? 1.0f : 0.0f);\n}"
      },
      {
        "name": "EncompassesPoint",
        "signature": "virtual bool EncompassesPoint(FVector Point, float SphereRadius = 0.f, float* OutDistanceToPoint = nullptr) override",
        "summary": "Tests whether a world coordinate lies inside this Post Process Volume's brush bounds.",
        "params": [
          [
            "Point",
            "World-space location (e.g., player camera location)."
          ],
          [
            "SphereRadius",
            "Optional sphere radius around Point."
          ],
          [
            "OutDistanceToPoint",
            "Optional distance to the nearest brush surface."
          ]
        ],
        "blueprint": "Encompasses Point",
        "gotcha": "For an unbound volume (bUnbound == true), remember that it applies everywhere even outside its box brush.",
        "snippetTitle": "Check if the camera is currently inside an underwater PostProcessVolume",
        "snippet": "const bool bCameraUnderwater = UnderwaterPPV->EncompassesPoint(CameraLocation);"
      },
      {
        "name": "GetProperties",
        "signature": "virtual FPostProcessVolumeProperties GetProperties() const override",
        "summary": "Returns the volume's active Settings pointer, Priority, BlendRadius, BlendWeight, and bIsEnabled state.",
        "params": [],
        "blueprint": "C++ Renderer Interface",
        "gotcha": "When changing any field on Settings in C++ (such as VignetteIntensity or Saturation), you MUST also set its matching bOverride_* flag to true!",
        "snippetTitle": "Pulse a red low-health vignette by setting the bOverride flag",
        "snippet": "GlobalPPV->Settings.bOverride_VignetteIntensity = true;\nGlobalPPV->Settings.VignetteIntensity = FMath::Lerp(0.4f, 1.2f, LowHealthAlpha);"
      },
      {
        "name": "SetActorHiddenInGame",
        "signature": "virtual void SetActorHiddenInGame(bool bNewHidden) override",
        "summary": "Note: hiding a volume does NOT disable post-processing — toggle bEnabled or BlendWeight instead.",
        "params": [
          [
            "bNewHidden",
            "Only affects editor/actor visibility, not post-process rendering."
          ]
        ],
        "blueprint": "Set Enabled (bEnabled)",
        "gotcha": "Always toggle GlobalPPV->bEnabled = false (or BlendWeight = 0.f) to turn off a PostProcessVolume at runtime.",
        "snippetTitle": "Enable or disable a toxic-zone PostProcessVolume cleanly",
        "snippet": "ToxicZonePPV->bEnabled = bToxicGasActive;\nToxicZonePPV->BlendWeight = bToxicGasActive ? 1.0f : 0.0f;"
      }
    ]
  }
];
