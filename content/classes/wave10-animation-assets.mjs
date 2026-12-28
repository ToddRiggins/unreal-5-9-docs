// Wave 10 — Animation Assets, Blend Spaces & Anim Nodes (10 classes)
export const WAVE10_ANIMATION_ASSETS = [
  {
    "name": "UBlendSpace1D",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/BlendSpace1D.h",
    "kind": "UBlendSpace (one blend axis)",
    "inherits": [
      "UBlendSpace",
      "UAnimationAsset",
      "UObject"
    ],
    "children": [
      "UAimOffsetBlendSpace1D"
    ],
    "oneLiner": "A blend space with a single axis, used to blend animations such as idle, walk, and run from one input value.",
    "overview": "UBlendSpace1D is the one-axis version of UBlendSpace. Animation samples are placed along one input, such as movement speed, and playback blends the neighboring samples. It derives from UBlendSpace, so the same asset and Anim Graph player rules apply, but GetNumAxes returns 1. UBlendSpace already has a reference page; this page covers the one-dimensional asset.",
    "whenToUse": "Use UBlendSpace1D when one gameplay value, such as speed, should blend between clips. Use UBlendSpace when two values, such as speed and direction, both matter.",
    "properties": [
      {
        "name": "bScaleAnimation",
        "type": "bool",
        "desc": "Whether to scale animation playback speed along the axis to match the input value."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetNumAxes",
        "signature": "virtual int32 GetNumAxes()",
        "summary": "Returns the number of axes this blend space uses. UBlendSpace1D returns 1.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Do not assume a second axis exists when sampling the blend space.",
        "snippetTitle": "Check that a blend space is one-dimensional",
        "snippet": "#include \"Animation/BlendSpace1D.h\"\n\nif (BlendSpace1D && BlendSpace1D->GetNumAxes() == 1)\n{\n    // Drive the single axis from movement speed.\n}"
      },
      {
        "name": "GetAxisToScale",
        "signature": "virtual EBlendSpaceAxis GetAxisToScale()",
        "summary": "Returns the axis used to scale animation playback speed.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Scaling only applies when bScaleAnimation is enabled.",
        "snippetTitle": "Read the axis used for speed scaling",
        "snippet": "EBlendSpaceAxis Axis = BlendSpace1D->GetAxisToScale();"
      },
      {
        "name": "GetSnappedSampleValues",
        "signature": "virtual void GetSnappedSampleValues(TArray<FVector>& OutSampleValues) const",
        "summary": "Returns the snapped sample positions, one per sample, without moving the samples.",
        "params": [
          [
            "OutSampleValues (TArray<FVector>&)",
            "Receives one snapped position per sample."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Only the first axis is meaningful for a 1D blend space.",
        "snippetTitle": "Read snapped sample positions",
        "snippet": "TArray<FVector> Samples;\nBlendSpace1D->GetSnappedSampleValues(Samples);"
      }
    ],
    "related": [
      "UBlendSpace",
      "UAimOffsetBlendSpace",
      "UAnimSequence",
      "UAnimInstance"
    ]
  },
  {
    "name": "UAimOffsetBlendSpace",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/AimOffsetBlendSpace.h",
    "kind": "UBlendSpace for additive aim poses",
    "inherits": [
      "UBlendSpace",
      "UAnimationAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "A blend space that stores additive aim poses so a character can aim up, down, left, and right.",
    "overview": "UAimOffsetBlendSpace is a UBlendSpace whose samples are additive aim poses rather than full-body locomotion clips. The Anim Graph Aim Offset node blends those poses from yaw and pitch and adds the result on top of the base pose. It only accepts compatible additive animation types, which IsValidAdditiveType checks.",
    "whenToUse": "Use an Aim Offset asset when aiming should follow camera yaw and pitch without replacing the locomotion pose. Use a normal UBlendSpace for locomotion blending.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "IsValidAdditiveType",
        "signature": "virtual bool IsValidAdditiveType(EAdditiveAnimationType AdditiveType) const",
        "summary": "Returns whether an additive animation type can be used by this aim offset.",
        "params": [
          [
            "AdditiveType (EAdditiveAnimationType)",
            "The additive type of a candidate sample."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Aim offsets reject animation types they do not support.",
        "snippetTitle": "Reject a sample that is not a valid additive type",
        "snippet": "#include \"Animation/AimOffsetBlendSpace.h\"\n\nif (!AimOffset->IsValidAdditiveType(SampleAdditiveType))\n{\n    UE_LOG(LogAnimation, Warning, TEXT(\"Aim offset samples must use a supported additive type.\"));\n}"
      },
      {
        "name": "IsValidAdditive",
        "signature": "virtual bool IsValidAdditive()",
        "summary": "Returns true when this asset is a valid additive animation.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "A false result usually means the samples or base pose are not set up as additive.",
        "snippetTitle": "Confirm the aim offset is additive",
        "snippet": "if (!AimOffset->IsValidAdditive())\n{\n    return;\n}"
      }
    ],
    "related": [
      "UBlendSpace",
      "UBlendSpace1D",
      "UAnimSequence",
      "UAnimInstance"
    ]
  },
  {
    "name": "USkeleton",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/Skeleton.h",
    "kind": "UObject animation skeleton asset",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "The skeleton asset that stores the bone hierarchy, sockets, slots, and retargeting data shared by skeletal meshes and animations.",
    "overview": "USkeleton is the shared bone hierarchy used by skeletal meshes and animation assets. It is not the mesh itself: USkeletalMesh owns the rendered geometry, while USkeleton links bones to animation tracks and stores sockets, slot groups, blend profiles, and compatible-skeleton links. Animations authored for one skeleton play on another mesh only when the skeletons match or are marked compatible.",
    "whenToUse": "Use USkeleton when you need bone names, sockets, animation slots, or compatibility between meshes and animations. For bone transforms on a live character, use USkeletalMeshComponent.",
    "properties": [
      {
        "name": "Sockets",
        "type": "TArray<TObjectPtr<USkeletalMeshSocket>>",
        "desc": "Named sockets attached to bones, used as attachment points."
      },
      {
        "name": "AnimationNotifies",
        "type": "TArray<FName>",
        "desc": "Skeleton-level animation notify names."
      },
      {
        "name": "SlotGroups",
        "type": "TArray<FAnimSlotGroup>",
        "desc": "Serialized slot groups and slot names used by montages."
      },
      {
        "name": "BlendProfiles",
        "type": "TArray<TObjectPtr<UBlendProfile>>",
        "desc": "Blend profiles available on this skeleton."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FindSocket",
        "signature": "USkeletalMeshSocket* FindSocket(FName InSocketName) const",
        "summary": "Finds a skeleton socket by name.",
        "params": [
          [
            "InSocketName (FName)",
            "Socket name to look up."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Returns nullptr when the socket does not exist. Sockets can also live on the skeletal mesh.",
        "snippetTitle": "Find a weapon socket",
        "snippet": "#include \"Animation/Skeleton.h\"\n\nUSkeletalMeshSocket* Socket = Skeleton->FindSocket(TEXT(\"WeaponSocket\"));\nif (Socket)\n{\n    // Use Socket->BoneName and the socket transform.\n}"
      },
      {
        "name": "GetReferenceSkeleton",
        "signature": "const FReferenceSkeleton& GetReferenceSkeleton()",
        "summary": "Returns the reference skeleton with bone names, parents, and the reference pose.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Skeleton bone indices are not always the same as mesh bone indices.",
        "snippetTitle": "Read a bone index",
        "snippet": "const FReferenceSkeleton& RefSkeleton = Skeleton->GetReferenceSkeleton();\nconst int32 BoneIndex = RefSkeleton.FindBoneIndex(TEXT(\"hand_r\"));"
      },
      {
        "name": "AddCompatibleSkeleton",
        "signature": "void AddCompatibleSkeleton(const USkeleton* SourceSkeleton)",
        "summary": "Marks another skeleton as compatible so its animations can be used with this one.",
        "params": [
          [
            "SourceSkeleton (const USkeleton*)",
            "Skeleton to treat as compatible."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Compatibility does not retarget mismatched hierarchies by itself.",
        "snippetTitle": "Allow animations from another skeleton",
        "snippet": "Skeleton->AddCompatibleSkeleton(OtherSkeleton);"
      }
    ],
    "related": [
      "USkeletalMesh",
      "USkeletalMeshComponent",
      "UAnimSequence",
      "UPhysicsAsset"
    ]
  },
  {
    "name": "FAnimNode_Base",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/AnimNodeBase.h",
    "kind": "Plain C++ Anim Graph node base",
    "inherits": [],
    "children": [],
    "oneLiner": "Base struct for Anim Graph nodes. Custom animation nodes override its initialize, update, and evaluate functions.",
    "overview": "FAnimNode_Base is the base of Anim Blueprint nodes, including sequence players, blend spaces, and custom nodes. It is a plain struct, not a UObject. The animation system calls Initialize_AnyThread, Update_AnyThread, and Evaluate_AnyThread, and those calls can run on worker threads. Custom nodes usually also have an editor graph node wrapper.",
    "whenToUse": "Derive from FAnimNode_Base, or a more specific node base, when you write a custom Anim Graph node in C++. Gameplay code should talk to UAnimInstance instead of driving nodes directly.",
    "properties": [
      {
        "name": "InitialUpdateFunction",
        "type": "FAnimNodeFunctionRef",
        "desc": "Optional function called when the node is initialized."
      },
      {
        "name": "BecomeRelevantFunction",
        "type": "FAnimNodeFunctionRef",
        "desc": "Optional function called when the node becomes relevant."
      },
      {
        "name": "UpdateFunction",
        "type": "FAnimNodeFunctionRef",
        "desc": "Optional function called when the node is updated."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Initialize_AnyThread",
        "signature": "virtual void Initialize_AnyThread(const FAnimationInitializeContext& Context)",
        "summary": "Initializes the node. May run on a worker thread.",
        "params": [
          [
            "Context (const FAnimationInitializeContext&)",
            "Initialization context, including the anim instance proxy."
          ]
        ],
        "blueprint": "C++ only (can run off the game thread)",
        "gotcha": "Do not touch game-thread-only UObjects here unless they are safe to access.",
        "snippetTitle": "Initialize a custom node",
        "snippet": "#include \"Animation/AnimNodeBase.h\"\n\nvoid FAnimNode_MyCustom::Initialize_AnyThread(const FAnimationInitializeContext& Context)\n{\n    FAnimNode_Base::Initialize_AnyThread(Context);\n}"
      },
      {
        "name": "Update_AnyThread",
        "signature": "virtual void Update_AnyThread(const FAnimationUpdateContext& Context)",
        "summary": "Updates node weights and time. May run on a worker thread.",
        "params": [
          [
            "Context (const FAnimationUpdateContext&)",
            "Update context with delta time and blend weight."
          ]
        ],
        "blueprint": "C++ only (can run off the game thread)",
        "gotcha": "Keep this cheap; it runs for every relevant node.",
        "snippetTitle": "Update a custom node",
        "snippet": "void FAnimNode_MyCustom::Update_AnyThread(const FAnimationUpdateContext& Context)\n{\n    FAnimNode_Base::Update_AnyThread(Context);\n}"
      },
      {
        "name": "Evaluate_AnyThread",
        "signature": "virtual void Evaluate_AnyThread(FPoseContext& Output)",
        "summary": "Evaluates the node and writes the output pose.",
        "params": [
          [
            "Output (FPoseContext&)",
            "Pose to fill in."
          ]
        ],
        "blueprint": "C++ only (can run off the game thread)",
        "gotcha": "Component-space nodes override EvaluateComponentSpace_AnyThread instead.",
        "snippetTitle": "Write an output pose",
        "snippet": "void FAnimNode_MyCustom::Evaluate_AnyThread(FPoseContext& Output)\n{\n    Output.ResetToRefPose();\n}"
      }
    ],
    "related": [
      "UAnimInstance",
      "UAnimSequence",
      "UBlendSpace",
      "USkeleton"
    ]
  },
  {
    "name": "UAnimComposite",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/AnimComposite.h",
    "kind": "UAnimCompositeBase animation asset",
    "inherits": [
      "UAnimCompositeBase",
      "UAnimSequenceBase",
      "UAnimationAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "An animation asset that plays several animation segments back to back as one timeline.",
    "overview": "UAnimComposite stitches animation segments into a single asset. Unlike a montage, it has no sections or slots of its own; segments are laid out on AnimationTrack. It is useful for building a longer motion from shorter clips without creating a montage.",
    "whenToUse": "Use UAnimComposite to chain clips into one playable asset. Use UAnimMontage when you need sections, slots, or gameplay-driven montage playback.",
    "properties": [
      {
        "name": "AnimationTrack",
        "type": "FAnimTrack",
        "desc": "The track of animation segments that make up the composite."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetCompositeLength",
        "signature": "virtual void SetCompositeLength(float InLength)",
        "summary": "Sets the length of the composite timeline.",
        "params": [
          [
            "InLength (float)",
            "New length in seconds."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Changing the length changes how segments are timed on the composite.",
        "snippetTitle": "Set the composite length",
        "snippet": "#include \"Animation/AnimComposite.h\"\n\nComposite->SetCompositeLength(4.0f);"
      },
      {
        "name": "GetAnimationPose",
        "signature": "virtual void GetAnimationPose(FAnimationPoseData& OutPoseData, const FAnimExtractContext& ExtractionContext) const",
        "summary": "Extracts the pose at a time in the composite.",
        "params": [
          [
            "OutPoseData (FAnimationPoseData&)",
            "Pose and curves to fill."
          ],
          [
            "ExtractionContext (const FAnimExtractContext&)",
            "Time and extraction options."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The time is composite time, not the local time of one segment.",
        "snippetTitle": "Sample the composite pose",
        "snippet": "FAnimationPoseData PoseData;\nFAnimExtractContext Extract(1.25);\nComposite->GetAnimationPose(PoseData, Extract);"
      },
      {
        "name": "HasRootMotion",
        "signature": "virtual bool HasRootMotion()",
        "summary": "Returns whether the composite contributes root motion.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Root motion still depends on the anim instance and movement setup enabling it.",
        "snippetTitle": "Check for root motion",
        "snippet": "if (Composite->HasRootMotion())\n{\n    // Root motion is available on this composite.\n}"
      }
    ],
    "related": [
      "UAnimSequence",
      "UAnimMontage",
      "UAnimInstance",
      "USkeleton"
    ]
  },
  {
    "name": "UPoseAsset",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/PoseAsset.h",
    "kind": "UAnimationAsset pose library",
    "inherits": [
      "UAnimationAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "An animation asset that stores named poses, often used for facial poses and pose blending.",
    "overview": "UPoseAsset stores named poses extracted from an animation or a skeletal mesh. Poses can be full poses or additive poses relative to a base pose. The Anim Graph Pose Asset node blends these named poses by weight, which is common for faces and corrective poses.",
    "whenToUse": "Use UPoseAsset when you have a library of named poses to blend. Use UAnimSequence for motion over time, and UMorphTarget for vertex-level mesh deformation.",
    "properties": [
      {
        "name": "bAdditivePose",
        "type": "bool",
        "desc": "Whether the stored poses are additive."
      },
      {
        "name": "BasePoseIndex",
        "type": "int32",
        "desc": "Index of the base pose used when poses are additive."
      },
      {
        "name": "SourceAnimation",
        "type": "TObjectPtr<UAnimSequence>",
        "desc": "Animation the poses were created from, if any."
      },
      {
        "name": "PoseContainer",
        "type": "FPoseDataContainer",
        "desc": "Stored pose names, tracks, and curve data."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetNumPoses",
        "signature": "int32 GetNumPoses()",
        "summary": "Returns how many poses the asset contains.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Pose indices can change if poses are deleted.",
        "snippetTitle": "Count stored poses",
        "snippet": "#include \"Animation/PoseAsset.h\"\n\nconst int32 PoseCount = PoseAsset->GetNumPoses();"
      },
      {
        "name": "ContainsPose",
        "signature": "bool ContainsPose(const FName& InPoseName) const",
        "summary": "Returns true if a pose with this name exists.",
        "params": [
          [
            "InPoseName (const FName&)",
            "Pose name to find."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The name must match the authored pose name.",
        "snippetTitle": "Look up a facial pose",
        "snippet": "if (PoseAsset->ContainsPose(TEXT(\"Smile\")))\n{\n    const int32 Index = PoseAsset->GetPoseIndexByName(TEXT(\"Smile\"));\n}"
      },
      {
        "name": "GetPoseIndexByName",
        "signature": "const int32 GetPoseIndexByName(const FName& InBasePoseName) const",
        "summary": "Returns the index of a named pose, or INDEX_NONE if it is missing.",
        "params": [
          [
            "InBasePoseName (const FName&)",
            "Pose name."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Check for INDEX_NONE before using the index.",
        "snippetTitle": "Get a pose index",
        "snippet": "const int32 SmileIndex = PoseAsset->GetPoseIndexByName(TEXT(\"Smile\"));"
      }
    ],
    "related": [
      "UAnimSequence",
      "USkeleton",
      "UMorphTarget",
      "USkeletalMesh"
    ]
  },
  {
    "name": "UMorphTarget",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/MorphTarget.h",
    "kind": "UObject morph target",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Stores per-vertex deltas for one morph target, or blend shape, on a skeletal mesh, including LOD data.",
    "overview": "UMorphTarget holds vertex position and normal deltas for a blend shape such as a facial expression. Each morph target belongs to a skeletal mesh and can have data per LOD. At runtime, USkeletalMeshComponent drives morph weights. Morph targets deform vertices; pose assets move bones.",
    "whenToUse": "Use morph targets for blend-shape deformation, especially faces. Use pose assets or animation sequences when the change is skeletal.",
    "properties": [
      {
        "name": "BaseSkelMesh",
        "type": "TObjectPtr<USkeletalMesh>",
        "desc": "Skeletal mesh this morph target belongs to."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetMorphTargetDeltas",
        "signature": "virtual TConstArrayView<FMorphTargetDelta> GetMorphTargetDeltas(int32 LODIndex) const",
        "summary": "Returns the vertex deltas for one LOD.",
        "params": [
          [
            "LODIndex (int32)",
            "LOD to read."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Check HasDataForLOD first; some LODs have no morph data.",
        "snippetTitle": "Read morph deltas for LOD 0",
        "snippet": "#include \"Animation/MorphTarget.h\"\n\nif (MorphTarget->HasDataForLOD(0))\n{\n    TConstArrayView<FMorphTargetDelta> Deltas = MorphTarget->GetMorphTargetDeltas(0);\n}"
      },
      {
        "name": "HasDataForLOD",
        "signature": "virtual bool HasDataForLOD(int32 LODIndex) const",
        "summary": "Returns whether this morph target has deltas for a LOD.",
        "params": [
          [
            "LODIndex (int32)",
            "LOD to test."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "A morph can exist on LOD 0 and be missing on lower LODs.",
        "snippetTitle": "Skip LODs without morph data",
        "snippet": "if (!MorphTarget->HasDataForLOD(LODIndex))\n{\n    return;\n}"
      },
      {
        "name": "GetNumDeltasForLOD",
        "signature": "virtual int32 GetNumDeltasForLOD(int32 LODIndex) const",
        "summary": "Returns the number of vertex deltas stored for a LOD.",
        "params": [
          [
            "LODIndex (int32)",
            "LOD to query."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "This counts affected vertices, not every vertex in the mesh.",
        "snippetTitle": "Count affected vertices",
        "snippet": "const int32 DeltaCount = MorphTarget->GetNumDeltasForLOD(0);"
      }
    ],
    "related": [
      "USkeletalMesh",
      "USkeletalMeshComponent",
      "UPoseAsset",
      "USkeleton"
    ]
  },
  {
    "name": "UAnimBoneCompressionSettings",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/AnimBoneCompressionSettings.h",
    "kind": "UObject animation compression settings",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Asset that lists the bone compression codecs tried when compressing animation bone tracks.",
    "overview": "UAnimBoneCompressionSettings controls how bone tracks are compressed. It holds an ordered list of codecs and an error threshold. Animation sequences reference these settings. UBlendSpace, UAnimSequence, and UPhysicsAsset were already documented, so this settings asset is one of the verified replacements in this category.",
    "whenToUse": "Use these settings when you need to change animation memory size versus quality for bone tracks. Curve compression is handled by UAnimCurveCompressionSettings.",
    "properties": [
      {
        "name": "Codecs",
        "type": "TArray<TObjectPtr<UAnimBoneCompressionCodec>>",
        "desc": "Codecs to try, in order."
      },
      {
        "name": "ErrorThreshold",
        "type": "float",
        "desc": "Maximum allowed compression error."
      },
      {
        "name": "bForceBelowThreshold",
        "type": "bool",
        "desc": "Whether compression keeps trying until the error is below the threshold."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "AreSettingsValid",
        "signature": "bool AreSettingsValid()",
        "summary": "Returns whether the settings contain usable codecs.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Invalid settings cannot compress animation data correctly.",
        "snippetTitle": "Validate compression settings",
        "snippet": "#include \"Animation/AnimBoneCompressionSettings.h\"\n\nif (!BoneSettings->AreSettingsValid())\n{\n    UE_LOG(LogAnimation, Warning, TEXT(\"Bone compression settings are not valid.\"));\n}"
      },
      {
        "name": "Compress",
        "signature": "bool Compress(const FCompressibleAnimData& AnimSeq, FCompressibleAnimDataResult& OutCompressedData) const",
        "summary": "Compresses animation bone data with these settings.",
        "params": [
          [
            "AnimSeq (const FCompressibleAnimData&)",
            "Source animation data."
          ],
          [
            "OutCompressedData (FCompressibleAnimDataResult&)",
            "Compressed result."
          ]
        ],
        "blueprint": "C++ only (editor/cook)",
        "gotcha": "Compression is an editor and cook operation, not a runtime gameplay call.",
        "snippetTitle": "Compress bone tracks",
        "snippet": "FCompressibleAnimDataResult Result;\nconst bool bOk = BoneSettings->Compress(AnimData, Result);"
      },
      {
        "name": "GetCodec",
        "signature": "UAnimBoneCompressionCodec* GetCodec(const FString& DDCHandle)",
        "summary": "Finds the codec that matches a derived-data handle.",
        "params": [
          [
            "DDCHandle (const FString&)",
            "Codec handle stored in derived data."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Returns nullptr if no codec matches.",
        "snippetTitle": "Find a codec by handle",
        "snippet": "UAnimBoneCompressionCodec* Codec = BoneSettings->GetCodec(DDCHandle);"
      }
    ],
    "related": [
      "UAnimSequence",
      "UAnimCurveCompressionSettings",
      "UAnimStreamable",
      "USkeleton"
    ]
  },
  {
    "name": "UAnimCurveCompressionSettings",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/AnimCurveCompressionSettings.h",
    "kind": "UObject animation curve compression settings",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Asset that selects the codec used to compress animation curves, such as morph and material curves.",
    "overview": "UAnimCurveCompressionSettings controls compression of animation curves, separate from bone compression. It references one curve compression codec. Animation sequences point at these settings so curve data can be stored more compactly.",
    "whenToUse": "Use curve compression settings when animation curves take significant memory or when a project standardizes curve codecs. Use UAnimBoneCompressionSettings for bone tracks.",
    "properties": [
      {
        "name": "Codec",
        "type": "TObjectPtr<UAnimCurveCompressionCodec>",
        "desc": "Curve compression codec used by these settings."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "AreSettingsValid",
        "signature": "bool AreSettingsValid()",
        "summary": "Returns whether a usable curve codec is assigned.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "A missing codec makes the settings invalid.",
        "snippetTitle": "Check curve compression settings",
        "snippet": "#include \"Animation/AnimCurveCompressionSettings.h\"\n\nif (!CurveSettings->AreSettingsValid())\n{\n    return;\n}"
      },
      {
        "name": "Compress",
        "signature": "bool Compress(const FCompressibleAnimData& AnimSeq, FCompressedAnimSequence& OutCompressedData) const",
        "summary": "Compresses the curves of an animation into the compressed sequence.",
        "params": [
          [
            "AnimSeq (const FCompressibleAnimData&)",
            "Source animation data."
          ],
          [
            "OutCompressedData (FCompressedAnimSequence&)",
            "Destination compressed data."
          ]
        ],
        "blueprint": "C++ only (editor/cook)",
        "gotcha": "This is part of the compression pipeline, not a runtime playback API.",
        "snippetTitle": "Compress animation curves",
        "snippet": "FCompressedAnimSequence Compressed;\nCurveSettings->Compress(AnimData, Compressed);"
      }
    ],
    "related": [
      "UAnimBoneCompressionSettings",
      "UAnimSequence",
      "UAnimStreamable"
    ]
  },
  {
    "name": "UAnimStreamable",
    "category": "Animation Assets, Blend Spaces & Anim Nodes",
    "categoryId": "wave10-animation-assets",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Animation/AnimStreamable.h",
    "kind": "UAnimSequenceBase streaming animation",
    "inherits": [
      "UAnimSequenceBase",
      "UAnimationAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "An animation sequence that streams compressed chunks instead of keeping the whole animation resident.",
    "overview": "UAnimStreamable is a streamable form of an animation sequence. It can be initialized from a source UAnimSequence and stores chunked platform data so long animations do not have to stay fully loaded. It still behaves as an animation asset that anim nodes can play.",
    "whenToUse": "Use UAnimStreamable for long animations where memory matters and streaming is enabled. Short gameplay animations are usually normal UAnimSequence assets.",
    "properties": [
      {
        "name": "NumFrames",
        "type": "int32",
        "desc": "Number of frames in the streamable animation."
      },
      {
        "name": "SamplingFrameRate",
        "type": "FFrameRate",
        "desc": "Frame rate used to sample the animation."
      },
      {
        "name": "bEnableRootMotion",
        "type": "bool",
        "desc": "Whether root motion is enabled for this animation."
      },
      {
        "name": "Interpolation",
        "type": "EAnimInterpolationType",
        "desc": "Interpolation used between animation keys."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "InitFrom",
        "signature": "void InitFrom(const UAnimSequence* InSourceSequence)",
        "summary": "Builds the streamable animation from a source animation sequence.",
        "params": [
          [
            "InSourceSequence (const UAnimSequence*)",
            "Sequence to copy from."
          ]
        ],
        "blueprint": "C++ only (editor)",
        "gotcha": "Use this when creating the asset, not every frame during play.",
        "snippetTitle": "Create a streamable animation from a sequence",
        "snippet": "#include \"Animation/AnimStreamable.h\"\n\nStreamable->InitFrom(SourceSequence);"
      },
      {
        "name": "GetNumberOfSampledKeys",
        "signature": "virtual int32 GetNumberOfSampledKeys()",
        "summary": "Returns the number of sampled keys.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Key count depends on the sampling frame rate.",
        "snippetTitle": "Read sampled key count",
        "snippet": "const int32 Keys = Streamable->GetNumberOfSampledKeys();"
      },
      {
        "name": "GetAnimationPose",
        "signature": "virtual void GetAnimationPose(FAnimationPoseData& OutPoseData, const FAnimExtractContext& ExtractionContext) const",
        "summary": "Extracts a pose, using streamed chunks as needed.",
        "params": [
          [
            "OutPoseData (FAnimationPoseData&)",
            "Pose output."
          ],
          [
            "ExtractionContext (const FAnimExtractContext&)",
            "Time and extraction options."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "If the needed chunk is not loaded yet, playback can fall back until streaming catches up.",
        "snippetTitle": "Sample a streamed pose",
        "snippet": "FAnimationPoseData PoseData;\nFAnimExtractContext Extract(0.5);\nStreamable->GetAnimationPose(PoseData, Extract);"
      }
    ],
    "related": [
      "UAnimSequence",
      "UAnimComposite",
      "UAnimBoneCompressionSettings",
      "FStreamableManager"
    ]
  }
];
