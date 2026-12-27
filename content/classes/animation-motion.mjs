// Wave 5 — Motion Matching, IK & Animation Extras (8 classes)
export const ANIMATION_MOTION = [
  {
    "name": "UPoseSearchDatabase",
    "category": "Motion Matching, IK & Animation Extras",
    "categoryId": "animation-motion",
    "accent": "violet",
    "module": "PoseSearch",
    "buildCs": "PoseSearch",
    "include": "PoseSearch/PoseSearchDatabase.h",
    "kind": "UDataAsset class",
    "inherits": [
      "UDataAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Motion Matching animation library that indexes poses and motion trajectories across dozens of clips for responsive, blending-free locomotion.",
    "overview": "UPoseSearchDatabase stores references to AnimSequences, BlendSpaces, and AnimComposites alongside precomputed pose feature vectors defined by a UPoseSearchSchema. At runtime, the Motion Matching node searches the database every frame to pick the animation frame whose bone positions, velocities, and predicted trajectory best match the character.",
    "whenToUse": "Use UPoseSearchDatabase when building responsive AAA-style locomotion (jogging, starts, stops, pivots, strafing) with Motion Matching instead of complex hand-wired state machines.",
    "properties": [
      {
        "name": "Schema",
        "type": "TObjectPtr<const UPoseSearchSchema>",
        "desc": "Schema asset defining which bones, velocities, and trajectory samples are indexed."
      },
      {
        "name": "AnimationAssets",
        "type": "TArray<FInstancedStruct>",
        "desc": "List of animation clips, BlendSpaces, and composites indexed into this database."
      },
      {
        "name": "PoseSearchMode",
        "type": "EPoseSearchMode",
        "desc": "Search strategy (BruteForce or PCAKDTree) trading memory for runtime query speed."
      }
    ],
    "lifecycle": [
      {
        "name": "PostLoad()",
        "desc": "Ensures the derived pose search index is ready or queued for asynchronous building."
      }
    ],
    "functions": [
      {
        "name": "GetNumAnimationAssets",
        "signature": "int32 GetNumAnimationAssets() const",
        "summary": "Returns the total number of animation assets registered in this Motion Matching database.",
        "params": [],
        "blueprint": "N/A (C++ runtime inspection)",
        "gotcha": "Disabled animation entries still count in the array; check IsAnimationAssetEnabled() before assuming every slot is searchable.",
        "snippetTitle": "Log Motion Matching database coverage on startup",
        "snippet": "if (LocomotionDatabase)\n{\n    const int32 ClipCount = LocomotionDatabase->GetNumAnimationAssets();\n    UE_LOG(LogTemp, Log, TEXT(\"Motion Matching DB '%s' holds %d clips\"), *LocomotionDatabase->GetName(), ClipCount);\n}"
      },
      {
        "name": "GetSearchIndex",
        "signature": "const UE::PoseSearch::FSearchIndex& GetSearchIndex() const",
        "summary": "Returns the compiled pose feature index containing pose metadata, cost weights, and acceleration structures.",
        "params": [],
        "blueprint": "N/A (C++ only)",
        "gotcha": "In editor builds, the search index may still be compiling asynchronously; verify !GetSearchIndex().IsEmpty() before inspecting poses.",
        "snippetTitle": "Verify the Motion Matching index is compiled before querying",
        "snippet": "const UE::PoseSearch::FSearchIndex& Index = LocomotionDatabase->GetSearchIndex();\nif (!Index.IsEmpty())\n{\n    const int32 NumPoses = Index.GetNumPoses();\n    UE_LOG(LogTemp, Verbose, TEXT(\"Indexed %d searchable poses\"), NumPoses);\n}"
      },
      {
        "name": "GetAnimationAssetStruct",
        "signature": "const FInstancedStruct& GetAnimationAssetStruct(int32 Index) const",
        "summary": "Retrieves the wrapper struct (sequence, blendspace, or composite entry) at the given database index.",
        "params": [
          [
            "Index",
            "Zero-based index into AnimationAssets."
          ]
        ],
        "blueprint": "N/A (C++ only)",
        "gotcha": "Bounds-check Index against GetNumAnimationAssets() first; passing an out-of-range index triggers an assertion.",
        "snippetTitle": "Inspect animation assets inside a Pose Search Database",
        "snippet": "for (int32 i = 0; i < LocomotionDatabase->GetNumAnimationAssets(); ++i)\n{\n    const FInstancedStruct& Entry = LocomotionDatabase->GetAnimationAssetStruct(i);\n    if (const FPoseSearchDatabaseSequence* Seq = Entry.GetPtr<FPoseSearchDatabaseSequence>())\n    {\n        UE_LOG(LogTemp, Verbose, TEXT(\"Clip %d: %s\"), i, *GetNameSafe(Seq->Sequence));\n    }\n}"
      },
      {
        "name": "Contains",
        "signature": "bool Contains(const UObject* Object) const",
        "summary": "Checks whether a specific UAnimSequence, UBlendSpace, or UAnimComposite is already included in the database.",
        "params": [
          [
            "Object",
            "Animation asset pointer to search for."
          ]
        ],
        "blueprint": "N/A (C++ only)",
        "gotcha": "Performs a linear scan over AnimationAssets; call during editor tooling or initialization rather than every frame.",
        "snippetTitle": "Verify a sprint-pivot clip is present in the combat database",
        "snippet": "if (CombatDatabase && PivotClip && !CombatDatabase->Contains(PivotClip))\n{\n    UE_LOG(LogTemp, Warning, TEXT(\"Missing expected pivot clip %s in CombatDatabase\"), *PivotClip->GetName());\n}"
      }
    ]
  },
  {
    "name": "UPoseSearchSchema",
    "category": "Motion Matching, IK & Animation Extras",
    "categoryId": "animation-motion",
    "accent": "violet",
    "module": "PoseSearch",
    "buildCs": "PoseSearch",
    "include": "PoseSearch/PoseSearchSchema.h",
    "kind": "UDataAsset class",
    "inherits": [
      "UDataAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Feature blueprint for Motion Matching that defines which bones, velocities, and trajectory channels are compared during pose search.",
    "overview": "UPoseSearchSchema configures the exact feature vector built for every pose in a UPoseSearchDatabase—such as foot bone positions, pelvis velocity, and future/past trajectory samples—along with their relative cost weights. Multiple databases can share one schema so transitions between stances (unarmed, rifle, crouched) stay mathematically compatible.",
    "whenToUse": "Use UPoseSearchSchema to define the pose-matching channels and bone weights shared across your character's Motion Matching databases.",
    "properties": [
      {
        "name": "Skeleton",
        "type": "TObjectPtr<USkeleton>",
        "desc": "Target skeleton whose bone hierarchy the schema samples."
      },
      {
        "name": "SampleRate",
        "type": "int32",
        "desc": "Frequency in Hz at which animation clips are sampled into discrete poses (typically 30 Hz)."
      },
      {
        "name": "Channels",
        "type": "TArray<TObjectPtr<UPoseSearchFeatureChannel>>",
        "desc": "Ordered list of feature channels (Trajectory, Pose, Velocity, Heading, Phase)."
      }
    ],
    "lifecycle": [
      {
        "name": "PostLoad()",
        "desc": "Finalizes channel byte offsets and total feature vector dimensionality."
      }
    ],
    "functions": [
      {
        "name": "GetChannels",
        "signature": "TConstArrayView<TObjectPtr<UPoseSearchFeatureChannel>> GetChannels() const",
        "summary": "Returns a read-only view of all feature channels configured on this schema.",
        "params": [],
        "blueprint": "N/A (C++ only)",
        "gotcha": "Never mutate schema channels at runtime in packaged builds; databases precompute their feature layout from the schema during cook.",
        "snippetTitle": "Inspect feature channels defined in a Pose Search Schema",
        "snippet": "for (const UPoseSearchFeatureChannel* Channel : LocomotionSchema->GetChannels())\n{\n    if (Channel)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Channel: %s (cardinality %d)\"), *Channel->GetName(), Channel->GetChannelCardinality());\n    }\n}"
      },
      {
        "name": "GetRoledSkeleton",
        "signature": "const FPoseSearchRoledSkeleton* GetRoledSkeleton(const UE::PoseSearch::FRole& Role) const",
        "summary": "Looks up the skeleton entry assigned to a specific character role (single character or multi-character interaction).",
        "params": [
          [
            "Role",
            "Role identifier (defaults to DefaultRole for single-character locomotion)."
          ]
        ],
        "blueprint": "N/A (C++ only)",
        "gotcha": "Returns nullptr if the role is not configured in Skeletons; always null-check before dereferencing.",
        "snippetTitle": "Fetch the default skeleton assigned to a schema",
        "snippet": "if (const FPoseSearchRoledSkeleton* DefaultSkel = LocomotionSchema->GetRoledSkeleton(UE::PoseSearch::DefaultRole))\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Schema targets skeleton: %s\"), *GetNameSafe(DefaultSkel->Skeleton));\n}"
      },
      {
        "name": "SchemaCardinality",
        "signature": "int32 SchemaCardinality",
        "summary": "Stores the total number of floats per pose feature vector across all channels.",
        "params": [],
        "blueprint": "N/A (C++ property)",
        "gotcha": "Keep cardinality lean (typically 30–80 floats); excessive channels bloat memory and slow down pose search.",
        "snippetTitle": "Check the float dimension of a Motion Matching schema",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Schema '%s' feature vector size: %d floats\"),\n    *LocomotionSchema->GetName(), LocomotionSchema->SchemaCardinality);"
      },
      {
        "name": "AddChannel",
        "signature": "void AddChannel(UPoseSearchFeatureChannel* Channel)",
        "summary": "Appends a new feature channel (such as trajectory or bone pose) to the schema during editor setup.",
        "params": [
          [
            "Channel",
            "Newly created UPoseSearchFeatureChannel subobject owned by this schema."
          ]
        ],
        "blueprint": "N/A (Editor / C++ tooling)",
        "gotcha": "Call Finalize() or trigger Modify()/PostEditChange() in editor scripts after adding channels so dependent databases rebuild.",
        "snippetTitle": "Programmatically add a trajectory channel in an editor utility",
        "snippet": "UPoseSearchFeatureChannel_Trajectory* TrajChannel = NewObject<UPoseSearchFeatureChannel_Trajectory>(Schema);\nSchema->AddChannel(TrajChannel);"
      }
    ]
  },
  {
    "name": "UMotionWarpingComponent",
    "category": "Motion Matching, IK & Animation Extras",
    "categoryId": "animation-motion",
    "accent": "violet",
    "module": "MotionWarping",
    "buildCs": "MotionWarping",
    "include": "MotionWarpingComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Dynamically warps root-motion animations at runtime so vaults, climbs, finishers, and melee lunges land on exact world targets.",
    "overview": "UMotionWarpingComponent adjusts a character's root motion translation and rotation during marked AnimNotifyState_MotionWarping windows in an AnimMontage. Instead of authoring separate animations for every ledge height or enemy distance, you feed a named warp target (location + rotation or a moving scene component) and Motion Warping smoothly stretches the root motion to hit it.",
    "whenToUse": "Use UMotionWarpingComponent on characters that perform parkour vaults, ledge mantles, cover snaps, assassinations, or distance-adjusted melee attacks.",
    "properties": [
      {
        "name": "WarpTargets",
        "type": "TArray<FMotionWarpingTarget>",
        "desc": "Active named warp targets that root-motion modifiers consume during montage playback."
      },
      {
        "name": "bSearchForWindowsInAnimsWithinMontages",
        "type": "bool",
        "desc": "When true, also scans AnimSequences nested inside montages for Motion Warping notify windows."
      }
    ],
    "lifecycle": [
      {
        "name": "InitializeComponent()",
        "desc": "Hooks into the owning ACharacter's UCharacterMovementComponent root motion delegate."
      }
    ],
    "functions": [
      {
        "name": "AddOrUpdateWarpTargetFromLocationAndRotation",
        "signature": "void AddOrUpdateWarpTargetFromLocationAndRotation(FName WarpTargetName, FVector TargetLocation, FRotator TargetRotation)",
        "summary": "Sets or updates a named world-space location and rotation target for the next or active Motion Warping window.",
        "params": [
          [
            "WarpTargetName",
            "Name matching the Warp Target Name set on the montage's MotionWarping AnimNotifyState."
          ],
          [
            "TargetLocation",
            "World-space destination point for the character."
          ],
          [
            "TargetRotation",
            "Desired world-space facing rotation at the end of the warp window."
          ]
        ],
        "blueprint": "Add or Update Warp Target from Location and Rotation",
        "gotcha": "Set the warp target right BEFORE playing the montage; if the notify window starts on frame 0 and the target is missing, no warping occurs.",
        "snippetTitle": "Warp a parkour vault montage onto a detected ledge",
        "snippet": "MotionWarpingComp->AddOrUpdateWarpTargetFromLocationAndRotation(\n    FName(\"VaultLanding\"),\n    LedgeLandingPos,\n    LedgeFacingRot);\nPlayAnimMontage(VaultMontage);"
      },
      {
        "name": "AddOrUpdateWarpTargetFromComponent",
        "signature": "void AddOrUpdateWarpTargetFromComponent(FName WarpTargetName, const USceneComponent* Component, FName BoneName, bool bFollowComponent)",
        "summary": "Binds a warp target to a live SceneComponent or skeletal bone so the warp tracks a moving enemy or vehicle.",
        "params": [
          [
            "WarpTargetName",
            "Name matching the montage's MotionWarping notify state."
          ],
          [
            "Component",
            "Target scene or skeletal mesh component to warp toward."
          ],
          [
            "BoneName",
            "Optional socket or bone name on Component (NAME_None for component pivot)."
          ],
          [
            "bFollowComponent",
            "If true, re-samples the target transform every frame while warping."
          ]
        ],
        "blueprint": "Add or Update Warp Target from Component",
        "gotcha": "Enable bFollowComponent when warping melee finishers onto moving targets so the attacker does not swing at where the enemy was 0.3 seconds ago.",
        "snippetTitle": "Track a moving enemy during a melee lunge finisher",
        "snippet": "MotionWarpingComp->AddOrUpdateWarpTargetFromComponent(\n    FName(\"FinisherTarget\"),\n    EnemyCharacter->GetMesh(),\n    FName(\"FinisherAnchorSocket\"),\n    true);"
      },
      {
        "name": "RemoveWarpTarget",
        "signature": "int32 RemoveWarpTarget(FName WarpTargetName)",
        "summary": "Removes a previously registered warp target by name so future montages do not accidentally reuse stale coordinates.",
        "params": [
          [
            "WarpTargetName",
            "Name of the warp target to clear."
          ]
        ],
        "blueprint": "Remove Warp Target",
        "gotcha": "Always clean up one-shot warp targets when a montage finishes or is interrupted to avoid stray snaps on subsequent actions.",
        "snippetTitle": "Clear a warp target after a mantle completes",
        "snippet": "MotionWarpingComp->RemoveWarpTarget(FName(\"MantleTop\"));"
      },
      {
        "name": "RemoveAllWarpTargets",
        "signature": "int32 RemoveAllWarpTargets()",
        "summary": "Clears every active warp target on the component and returns how many were removed.",
        "params": [],
        "blueprint": "Remove All Warp Targets",
        "gotcha": "Call this on death, ragdoll, or stun states so interrupted montages leave a clean slate.",
        "snippetTitle": "Reset all motion warp targets when the character is stunned",
        "snippet": "MotionWarpingComp->RemoveAllWarpTargets();"
      }
    ]
  },
  {
    "name": "UIKRigDefinition",
    "category": "Motion Matching, IK & Animation Extras",
    "categoryId": "animation-motion",
    "accent": "violet",
    "module": "IKRig",
    "buildCs": "IKRig",
    "include": "Rig/IKRigDefinition.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Data asset defining skeletal IK solvers, goals, bone chains, and retarget roots for full-body IK and cross-skeleton animation retargeting.",
    "overview": "UIKRigDefinition describes how a skeleton's limbs, spine, and head are organized into named retarget chains (e.g., LeftLeg, RightArm, Spine) and solved via IK solvers like Full-Body IK (FBIK). It powers both runtime IK Rig AnimGraph nodes (foot placement, weapon aim, hand reaches) and UIKRetargeter cross-character animation transfer.",
    "whenToUse": "Use UIKRigDefinition whenever you need runtime Full-Body IK in an Animation Blueprint or need to map bone chains for IK Retargeting between different character proportions.",
    "properties": [
      {
        "name": "PreviewSkeletalMesh",
        "type": "TSoftObjectPtr<USkeletalMesh>",
        "desc": "Skeletal mesh used to preview and author goals and chains in the IK Rig Editor."
      },
      {
        "name": "Skeleton",
        "type": "FIKRigSkeleton",
        "desc": "Cached bone hierarchy and reference pose used by the IK solvers."
      }
    ],
    "lifecycle": [
      {
        "name": "PostLoad()",
        "desc": "Validates solver stacks and bone chain mappings after the asset loads."
      }
    ],
    "functions": [
      {
        "name": "GetGoalArray",
        "signature": "const TArray<UIKRigEffectorGoal*>& GetGoalArray() const",
        "summary": "Returns all IK effector goals (hand targets, foot targets, look-at goals) defined in this IK Rig.",
        "params": [],
        "blueprint": "N/A (C++ inspection)",
        "gotcha": "Goal names must match exactly when feeding transforms from an AnimInstance or IKRigComponent at runtime.",
        "snippetTitle": "List all IK goals defined on an IK Rig asset",
        "snippet": "for (const UIKRigEffectorGoal* Goal : CharacterIKRig->GetGoalArray())\n{\n    if (Goal)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"IK Goal: %s -> Bone: %s\"), *Goal->GoalName.ToString(), *Goal->BoneName.ToString());\n    }\n}"
      },
      {
        "name": "GetRetargetChains",
        "signature": "const TArray<FBoneChain>& GetRetargetChains() const",
        "summary": "Returns the list of named bone chains (start bone to end bone) used for animation retargeting.",
        "params": [],
        "blueprint": "N/A (C++ inspection)",
        "gotcha": "Chain names are case-insensitive FNames; matching names between source and target IK Rigs lets the retargeter auto-map limbs.",
        "snippetTitle": "Verify required limb chains exist on a character IK Rig",
        "snippet": "for (const FBoneChain& Chain : CharacterIKRig->GetRetargetChains())\n{\n    UE_LOG(LogTemp, Verbose, TEXT(\"Chain %s: %s -> %s\"),\n        *Chain.ChainName.ToString(), *Chain.StartBone.BoneName.ToString(), *Chain.EndBone.BoneName.ToString());\n}"
      },
      {
        "name": "GetRetargetRoot",
        "signature": "const FName& GetRetargetRoot() const",
        "summary": "Returns the name of the pelvis/root bone designated as the retargeting root.",
        "params": [],
        "blueprint": "N/A (C++ inspection)",
        "gotcha": "Without a valid retarget root (usually pelvis), vertical hip motion and stride scaling will not transfer cleanly between skeletons.",
        "snippetTitle": "Check the retarget root bone of an IK Rig",
        "snippet": "const FName RootBone = CharacterIKRig->GetRetargetRoot();\nUE_LOG(LogTemp, Log, TEXT(\"Retarget root bone: %s\"), *RootBone.ToString());"
      },
      {
        "name": "GetRetargetChainByName",
        "signature": "const FBoneChain* GetRetargetChainByName(FName ChainName) const",
        "summary": "Finds a specific bone chain definition by its FName, returning nullptr if not present.",
        "params": [
          [
            "ChainName",
            "Name of the retarget chain (e.g., 'RightArm', 'Spine')."
          ]
        ],
        "blueprint": "N/A (C++ inspection)",
        "gotcha": "Always check the returned pointer for nullptr before reading StartBone or EndBone.",
        "snippetTitle": "Look up the RightArm chain on an IK Rig",
        "snippet": "if (const FBoneChain* RightArm = CharacterIKRig->GetRetargetChainByName(FName(\"RightArm\")))\n{\n    UE_LOG(LogTemp, Log, TEXT(\"RightArm starts at %s and ends at %s\"),\n        *RightArm->StartBone.BoneName.ToString(), *RightArm->EndBone.BoneName.ToString());\n}"
      }
    ]
  },
  {
    "name": "UIKRetargeter",
    "category": "Motion Matching, IK & Animation Extras",
    "categoryId": "animation-motion",
    "accent": "violet",
    "module": "IKRig",
    "buildCs": "IKRig",
    "include": "Retargeter/IKRetargeter.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Runtime and offline animation retargeting asset that transfers poses between two skeletons with different proportions and bone hierarchies.",
    "overview": "UIKRetargeter pairs a source UIKRigDefinition and a target UIKRigDefinition with chain mappings, stride warping, root height scaling, and IK goal blending. You can use it offline to duplicate animation libraries onto new characters, or directly at runtime inside an Animation Blueprint via the Retarget Pose From Mesh node.",
    "whenToUse": "Use UIKRetargeter to share one locomotion or combat animation set across tall, short, stylized, or non-humanoid characters at runtime or in batch editor pipelines.",
    "properties": [
      {
        "name": "SourceIKRigAsset",
        "type": "TSoftObjectPtr<UIKRigDefinition>",
        "desc": "IK Rig describing the skeleton that owns the source animations."
      },
      {
        "name": "TargetIKRigAsset",
        "type": "TSoftObjectPtr<UIKRigDefinition>",
        "desc": "IK Rig describing the destination character skeleton."
      }
    ],
    "lifecycle": [
      {
        "name": "PostLoad()",
        "desc": "Synchronizes chain settings and default retarget pose references."
      }
    ],
    "functions": [
      {
        "name": "GetSourceIKRig",
        "signature": "const UIKRigDefinition* GetSourceIKRig() const",
        "summary": "Returns the loaded source UIKRigDefinition asset driving the retargeter.",
        "params": [],
        "blueprint": "N/A (C++ inspection)",
        "gotcha": "Returns nullptr if the soft asset reference has not been assigned or loaded yet.",
        "snippetTitle": "Validate source and target IK Rigs before runtime retargeting",
        "snippet": "if (RetargetAsset && RetargetAsset->GetSourceIKRig() && RetargetAsset->GetTargetIKRig())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Retargeter ready: %s -> %s\"),\n        *RetargetAsset->GetSourceIKRig()->GetName(),\n        *RetargetAsset->GetTargetIKRig()->GetName());\n}"
      },
      {
        "name": "GetTargetIKRig",
        "signature": "const UIKRigDefinition* GetTargetIKRig() const",
        "summary": "Returns the loaded target UIKRigDefinition asset receiving the retargeted pose.",
        "params": [],
        "blueprint": "N/A (C++ inspection)",
        "gotcha": "Ensure the target SkeletalMeshComponent uses a compatible skeleton with this target IK Rig.",
        "snippetTitle": "Inspect the target skeleton of a retargeter",
        "snippet": "if (const UIKRigDefinition* TargetRig = RetargetAsset->GetTargetIKRig())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Target Rig: %s\"), *TargetRig->GetName());\n}"
      },
      {
        "name": "GetGlobalSettingsFromRetargetAsset",
        "signature": "static FRetargetGlobalSettings GetGlobalSettingsFromRetargetAsset(const UIKRetargeter* RetargetAsset, const FName OptionalProfileName, FRetargetGlobalSettings& OutSettings)",
        "summary": "Reads global retargeting flags (enable root, FK, IK, and stride warping) from a retargeter asset or named profile.",
        "params": [
          [
            "RetargetAsset",
            "The UIKRetargeter asset to query."
          ],
          [
            "OptionalProfileName",
            "Named profile override, or NAME_None for default settings."
          ],
          [
            "OutSettings",
            "Populated global settings struct."
          ]
        ],
        "blueprint": "Get Global Settings from Retarget Asset",
        "gotcha": "Use profiles when switching between gameplay contexts (e.g., disabling stride warping during seated cinematics).",
        "snippetTitle": "Read global retargeting settings for runtime tuning",
        "snippet": "FRetargetGlobalSettings GlobalSettings;\nUIKRetargeter::GetGlobalSettingsFromRetargetAsset(RetargetAsset, NAME_None, GlobalSettings);\nGlobalSettings.bEnableIK = true;"
      },
      {
        "name": "SetGlobalSettingsInRetargetProfile",
        "signature": "static void SetGlobalSettingsInRetargetProfile(FRetargetProfile& RetargetProfile, const FRetargetGlobalSettings& GlobalSettings)",
        "summary": "Overrides global retargeting options inside a runtime FRetargetProfile passed to an AnimGraph Retarget node.",
        "params": [
          [
            "RetargetProfile",
            "Mutable runtime profile struct bound to the AnimGraph node."
          ],
          [
            "GlobalSettings",
            "Updated global flags to apply."
          ]
        ],
        "blueprint": "Set Global Settings in Retarget Profile",
        "gotcha": "Mutate a per-character FRetargetProfile rather than modifying the shared UIKRetargeter asset at runtime.",
        "snippetTitle": "Toggle IK phase dynamically on a character's retarget profile",
        "snippet": "FRetargetGlobalSettings Settings;\nSettings.bEnableRoot = true;\nSettings.bEnableFK = true;\nSettings.bEnableIK = !bIsRagdollBlending;\nUIKRetargeter::SetGlobalSettingsInRetargetProfile(RuntimeRetargetProfile, Settings);"
      }
    ]
  },
  {
    "name": "UAnimNotify",
    "category": "Motion Matching, IK & Animation Extras",
    "categoryId": "animation-motion",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/AnimNotifies/AnimNotify.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UAnimNotify_PlaySound",
      "UAnimNotify_PlayParticleEffect"
    ],
    "oneLiner": "Single-frame animation event marker that fires footstep audio, VFX bursts, weapon impacts, or gameplay events at exact clip frames.",
    "overview": "UAnimNotify is placed on a specific frame of an AnimSequence or AnimMontage timeline. When playback crosses that frame, Unreal calls Notify() with the owning USkeletalMeshComponent and animation asset—making it the cleanest way to sync footsteps, muzzle flashes, shell ejections, and Gameplay Events with animation timing.",
    "whenToUse": "Subclass UAnimNotify for instantaneous one-frame events tied to animation timing; use UAnimNotifyState instead for duration windows with Begin/Tick/End.",
    "properties": [
      {
        "name": "bShouldFireInEditor",
        "type": "bool",
        "desc": "When true, the notify also executes while scrubbing in Persona / Animation Editor."
      }
    ],
    "lifecycle": [
      {
        "name": "Notify()",
        "desc": "Called once on the exact frame the animation playback crosses this notify marker."
      }
    ],
    "functions": [
      {
        "name": "Notify",
        "signature": "virtual void Notify(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, const FAnimNotifyEventReference& EventReference)",
        "summary": "Executes the notify's gameplay, audio, or VFX logic when the animation reaches the marker frame.",
        "params": [
          [
            "MeshComp",
            "Skeletal mesh playing the animation (use GetOwner() to reach the ACharacter)."
          ],
          [
            "Animation",
            "The AnimSequence or AnimMontage that triggered this notify."
          ],
          [
            "EventReference",
            "Context struct containing notify metadata and triggering weight."
          ]
        ],
        "blueprint": "Received Notify (override in Blueprint subclass)",
        "gotcha": "MeshComp->GetOwner() can be a preview actor in the Animation Editor—guard gameplay code with World->IsGameWorld() or null-check your character cast.",
        "snippetTitle": "Trigger a surface-aware footstep sound in a custom UAnimNotify",
        "snippet": "void UAnimNotify_Footstep::Notify(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, const FAnimNotifyEventReference& EventReference)\n{\n    Super::Notify(MeshComp, Animation, EventReference);\n    if (!MeshComp) return;\n    if (AMyCharacter* Char = Cast<AMyCharacter>(MeshComp->GetOwner()))\n    {\n        Char->PlayFootstepForBone(FootBoneName);\n    }\n}"
      },
      {
        "name": "GetNotifyName",
        "signature": "virtual FString GetNotifyName_Implementation() const",
        "summary": "Returns the display label shown directly on the animation timeline track in the editor.",
        "params": [],
        "blueprint": "Get Notify Name",
        "gotcha": "Override GetNotifyName_Implementation() to show concise labels like 'Footstep (L)' instead of the raw C++ class name.",
        "snippetTitle": "Display a readable label on the montage timeline",
        "snippet": "FString UAnimNotify_Footstep::GetNotifyName_Implementation() const\n{\n    return FString::Printf(TEXT(\"Footstep: %s\"), *FootBoneName.ToString());\n}"
      },
      {
        "name": "GetDefaultTriggerWeightThreshold",
        "signature": "virtual float GetDefaultTriggerWeightThreshold() const",
        "summary": "Returns the minimum blend weight (0.0–1.0) the animation must have for this notify to fire.",
        "params": [],
        "blueprint": "Get Default Trigger Weight Threshold",
        "gotcha": "In BlendSpaces, two blended animations can both fire footsteps unless you raise the trigger weight threshold or switch the notify filter to Highest Weighted Branch.",
        "snippetTitle": "Require at least 50% blend weight before firing a heavy stomp notify",
        "snippet": "float UAnimNotify_HeavyStomp::GetDefaultTriggerWeightThreshold() const\n{\n    return 0.5f;\n}"
      },
      {
        "name": "BranchingPointNotify",
        "signature": "virtual void BranchingPointNotify(FBranchingPointNotifyPayload& BranchingPointPayload)",
        "summary": "Invoked synchronously at exact frame boundaries when the notify is configured as a Branching Point on a montage.",
        "params": [
          [
            "BranchingPointPayload",
            "Payload with SkeletalMeshComponent, SequenceAsset, and MontageInstanceID."
          ]
        ],
        "blueprint": "N/A (C++ synchronous montage hook)",
        "gotcha": "Use Branching Point tick type only for timing-critical montage jumps or combo windows; queued notifies are cheaper for ordinary SFX/VFX.",
        "snippetTitle": "Handle exact-frame branching point notification",
        "snippet": "void UAnimNotify_ComboReset::BranchingPointNotify(FBranchingPointNotifyPayload& Payload)\n{\n    Super::BranchingPointNotify(Payload);\n    if (Payload.SkelMeshComponent)\n    {\n        // Exact-frame combo state reset\n    }\n}"
      }
    ]
  },
  {
    "name": "UAnimNotifyState",
    "category": "Motion Matching, IK & Animation Extras",
    "categoryId": "animation-motion",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/AnimNotifies/AnimNotifyState.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UAnimNotifyState_Trail",
      "UAnimNotifyState_MotionWarping"
    ],
    "oneLiner": "Duration-based animation window with Begin, Tick, and End hooks for melee hitboxes, invulnerability frames, weapon trails, and combo windows.",
    "overview": "UAnimNotifyState spans a start-to-end range on an AnimSequence or AnimMontage timeline. Unreal guarantees NotifyBegin() on entry, NotifyTick() each frame inside the range, and NotifyEnd() when leaving—even if the montage is interrupted or blended out early—making it ideal for stateful combat windows.",
    "whenToUse": "Subclass UAnimNotifyState for any timed gameplay window tied to an animation: sword swing collision traces, i-frames, parry windows, weapon trails, or root-motion modifiers.",
    "properties": [
      {
        "name": "bShouldFireInEditor",
        "type": "bool",
        "desc": "Allows previewing trails or debug shapes while scrubbing inside the Animation Editor."
      }
    ],
    "lifecycle": [
      {
        "name": "NotifyBegin()",
        "desc": "Fires once when animation playback enters the notify state window."
      },
      {
        "name": "NotifyTick()",
        "desc": "Fires every frame while playback remains inside the window."
      },
      {
        "name": "NotifyEnd()",
        "desc": "Fires when playback exits the window or when the montage is interrupted."
      }
    ],
    "functions": [
      {
        "name": "NotifyBegin",
        "signature": "virtual void NotifyBegin(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, float TotalDuration, const FAnimNotifyEventReference& EventReference)",
        "summary": "Activates the state when playback enters the notify window (e.g., enables melee sweep tracing or grants an i-frame Gameplay Tag).",
        "params": [
          [
            "MeshComp",
            "Skeletal mesh executing the animation."
          ],
          [
            "Animation",
            "Source AnimSequence or AnimMontage."
          ],
          [
            "TotalDuration",
            "Total length of the notify window in seconds."
          ],
          [
            "EventReference",
            "Event context and blend weight metadata."
          ]
        ],
        "blueprint": "Received Notify Begin",
        "gotcha": "Do NOT store per-character mutable runtime state directly on the UAnimNotifyState UObject—the same notify instance is shared by every actor playing that animation!",
        "snippetTitle": "Enable melee hitbox sweeps when a sword swing enters its active frames",
        "snippet": "void UANS_MeleeHitbox::NotifyBegin(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, float TotalDuration, const FAnimNotifyEventReference& EventReference)\n{\n    Super::NotifyBegin(MeshComp, Animation, TotalDuration, EventReference);\n    if (AMyCharacter* Char = MeshComp ? Cast<AMyCharacter>(MeshComp->GetOwner()) : nullptr)\n    {\n        Char->StartWeaponTrace(WeaponSocketStart, WeaponSocketEnd);\n    }\n}"
      },
      {
        "name": "NotifyTick",
        "signature": "virtual void NotifyTick(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, float FrameDeltaTime, const FAnimNotifyEventReference& EventReference)",
        "summary": "Runs every frame while the animation is inside the notify window.",
        "params": [
          [
            "MeshComp",
            "Skeletal mesh executing the animation."
          ],
          [
            "Animation",
            "Source AnimSequence or AnimMontage."
          ],
          [
            "FrameDeltaTime",
            "Delta time in seconds since the last animation tick."
          ],
          [
            "EventReference",
            "Event context metadata."
          ]
        ],
        "blueprint": "Received Notify Tick",
        "gotcha": "Keep NotifyTick lightweight; for heavy traces, throttle or sweep between previous and current weapon socket positions stored on the character.",
        "snippetTitle": "Perform a weapon sweep each frame of the active swing window",
        "snippet": "void UANS_MeleeHitbox::NotifyTick(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, float FrameDeltaTime, const FAnimNotifyEventReference& EventReference)\n{\n    Super::NotifyTick(MeshComp, Animation, FrameDeltaTime, EventReference);\n    if (AMyCharacter* Char = MeshComp ? Cast<AMyCharacter>(MeshComp->GetOwner()) : nullptr)\n    {\n        Char->StepWeaponTrace();\n    }\n}"
      },
      {
        "name": "NotifyEnd",
        "signature": "virtual void NotifyEnd(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, const FAnimNotifyEventReference& EventReference)",
        "summary": "Cleans up the state when the window finishes or the montage is cancelled/blended out.",
        "params": [
          [
            "MeshComp",
            "Skeletal mesh executing the animation."
          ],
          [
            "Animation",
            "Source AnimSequence or AnimMontage."
          ],
          [
            "EventReference",
            "Event context metadata."
          ]
        ],
        "blueprint": "Received Notify End",
        "gotcha": "Always pair every resource or tag added in NotifyBegin with an unconditional cleanup in NotifyEnd so interrupted animations never leave stuck states.",
        "snippetTitle": "Disable melee weapon traces when the swing window ends",
        "snippet": "void UANS_MeleeHitbox::NotifyEnd(USkeletalMeshComponent* MeshComp, UAnimSequenceBase* Animation, const FAnimNotifyEventReference& EventReference)\n{\n    Super::NotifyEnd(MeshComp, Animation, EventReference);\n    if (AMyCharacter* Char = MeshComp ? Cast<AMyCharacter>(MeshComp->GetOwner()) : nullptr)\n    {\n        Char->StopWeaponTrace();\n    }\n}"
      },
      {
        "name": "GetNotifyName",
        "signature": "virtual FString GetNotifyName_Implementation() const",
        "summary": "Returns the label drawn across the duration bar in the animation editor timeline.",
        "params": [],
        "blueprint": "Get Notify Name",
        "gotcha": "Give descriptive names like 'Hitbox: Greatsword' so animators can distinguish overlapping combat windows at a glance.",
        "snippetTitle": "Format a clean timeline bar title",
        "snippet": "FString UANS_MeleeHitbox::GetNotifyName_Implementation() const\n{\n    return TEXT(\"Melee Hitbox Window\");\n}"
      }
    ]
  },
  {
    "name": "UControlRig",
    "category": "Motion Matching, IK & Animation Extras",
    "categoryId": "animation-motion",
    "accent": "violet",
    "module": "ControlRig",
    "buildCs": "ControlRig",
    "include": "ControlRig.h",
    "kind": "UObject class",
    "inherits": [
      "URigVMHost",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Procedural skeletal rigging and runtime IK graph executed by RigVM for foot locking, look-at aim, cloth-free secondary motion, and Sequencer animation.",
    "overview": "UControlRig evaluates a visual node graph over a skeletal hierarchy (bones, controls, nulls, and curves) inside Unreal's high-performance RigVM. In gameplay, it runs directly inside Animation Blueprints to adjust feet onto uneven slopes, aim weapons, or drive mechanical pistons—and in Sequencer, it lets animators keyframe characters directly in-engine.",
    "whenToUse": "Use UControlRig for procedural runtime bone manipulation (slope-aligned feet, aim offsets, vehicle suspension, facial rigs) or in-engine Sequencer keyframe rigging.",
    "properties": [
      {
        "name": "ExecutionType",
        "type": "ERigExecutionType",
        "desc": "Indicates whether this rig is running in Runtime gameplay mode or Editing mode."
      },
      {
        "name": "DynamicHierarchy",
        "type": "TObjectPtr<URigHierarchy>",
        "desc": "Live hierarchy of bones, controls, and curves evaluated by the RigVM graph."
      }
    ],
    "lifecycle": [
      {
        "name": "Initialize()",
        "desc": "Initializes the RigVM memory, hierarchy, and initial bone transforms."
      },
      {
        "name": "Execute()",
        "desc": "Runs the Forward Solve or Backward Solve graph for the current frame."
      }
    ],
    "functions": [
      {
        "name": "GetHierarchy",
        "signature": "URigHierarchy* GetHierarchy()",
        "summary": "Returns the rig's live URigHierarchy containing all bones, controls, and curves.",
        "params": [],
        "blueprint": "Get Hierarchy",
        "gotcha": "Check that GetHierarchy() is non-null and initialized before querying control transforms.",
        "snippetTitle": "Read a control's current world transform from a Control Rig",
        "snippet": "if (URigHierarchy* Hierarchy = ControlRig->GetHierarchy())\n{\n    const FRigElementKey HandCtrl(FName(\"hand_r_ctrl\"), ERigElementType::Control);\n    if (Hierarchy->Contains(HandCtrl))\n    {\n        const FTransform HandXf = Hierarchy->GetGlobalTransform(HandCtrl);\n    }\n}"
      },
      {
        "name": "SetControlValue",
        "signature": "template<typename T> void SetControlValue(const FName& InName, T InValue, bool bNotify = true, const FRigControlModifiedContext& Context = FRigControlModifiedContext(), bool bSetupUndo = false)",
        "summary": "Sets a Control Rig control's value (float, FVector, FRotator, FTransform, or bool) from C++.",
        "params": [
          [
            "InName",
            "Name of the control in the Control Rig hierarchy."
          ],
          [
            "InValue",
            "New typed value matching the control's type."
          ],
          [
            "bNotify",
            "Whether to broadcast control-modified notifications."
          ]
        ],
        "blueprint": "Set Control Transform / Float / Vector",
        "gotcha": "The template type T must match the control's declared RigControlType (e.g., FTransform for Transform controls), otherwise the write is ignored.",
        "snippetTitle": "Drive a turret look-at target control on a Control Rig",
        "snippet": "ControlRig->SetControlValue<FVector>(FName(\"LookAtTarget_Ctrl\"), TargetWorldPos);"
      },
      {
        "name": "FindControl",
        "signature": "FRigControlElement* FindControl(const FName& InName)",
        "summary": "Looks up a named control element inside the Control Rig hierarchy.",
        "params": [
          [
            "InName",
            "Name of the control to locate."
          ]
        ],
        "blueprint": "N/A (C++ lookup)",
        "gotcha": "Cache the FRigElementKey or check for nullptr; hierarchy edits invalidate raw element pointers.",
        "snippetTitle": "Verify a facial blend control exists before driving it",
        "snippet": "if (FRigControlElement* BrowCtrl = ControlRig->FindControl(FName(\"CTRL_BrowRaise\")))\n{\n    ControlRig->SetControlValue<float>(BrowCtrl->GetFName(), 0.75f);\n}"
      },
      {
        "name": "Execute",
        "signature": "virtual bool Execute(const FName& InEventName = NAME_None)",
        "summary": "Evaluates a specific RigVM event (typically ForwardsSolve) on the Control Rig.",
        "params": [
          [
            "InEventName",
            "Event name to run (defaults to Forward Solve when NAME_None)."
          ]
        ],
        "blueprint": "Execute",
        "gotcha": "When used inside an Animation Blueprint Control Rig node, the AnimGraph calls Execute automatically—only call Execute manually for standalone UControlRig instances.",
        "snippetTitle": "Evaluate a standalone Control Rig instance for procedural pose generation",
        "snippet": "ControlRig->SetDeltaTime(DeltaTime);\nControlRig->Execute(FRigUnit_BeginExecution::EventName);"
      }
    ]
  }
];
