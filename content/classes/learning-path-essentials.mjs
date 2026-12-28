// Learning Path Essentials — classes highlighted by the Learning Paths
export const LEARNING_PATH_ESSENTIALS = [
  {
    "name": "UStaticMesh",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/StaticMesh.h",
    "kind": "UObject asset class",
    "inherits": [
      "UStreamableRenderAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The static mesh asset: fixed geometry with LODs, material slots, collision, and Nanite settings that mesh components place in a level.",
    "overview": "UStaticMesh is the mesh asset you import and see in the Content Browser. It stores render geometry for each LOD, material slots, simple and complex collision, sockets, and Nanite settings. A UStaticMeshComponent, or an instanced mesh component, points at this asset and draws it. The asset itself is shared, so changing it affects every actor that uses it.",
    "whenToUse": "Use UStaticMesh when you need information about a mesh asset, such as its bounds, LOD count, or default materials, or when you assign a mesh to a component at runtime.",
    "properties": [
      {
        "name": "bAllowCPUAccess",
        "type": "bool",
        "desc": "Keeps mesh data available on the CPU, which some runtime reads and procedural workflows need."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetNumLODs",
        "signature": "int32 GetNumLODs() const",
        "summary": "Returns how many LOD levels the static mesh has.",
        "params": [],
        "blueprint": "Get Num LODs",
        "gotcha": "Nanite meshes still have fallback LOD data, so this count does not describe the Nanite cluster hierarchy.",
        "snippetTitle": "Log the LOD count of a pickup mesh",
        "snippet": "if (UStaticMesh* Mesh = PickupMesh->GetStaticMesh())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"%s has %d LODs\"), *Mesh->GetName(), Mesh->GetNumLODs());\n}"
      },
      {
        "name": "GetBoundingBox",
        "signature": "FBox GetBoundingBox() const",
        "summary": "Returns the axis-aligned bounding box of the mesh in local space.",
        "params": [],
        "blueprint": "Get Bounding Box",
        "gotcha": "The box is in mesh local space. Apply the component transform before comparing it with world positions.",
        "snippetTitle": "Measure a prop so copies can be spaced evenly",
        "snippet": "const FBox LocalBox = PropMesh->GetBoundingBox();\nconst float Spacing = LocalBox.GetSize().X + 10.f;"
      },
      {
        "name": "GetBounds",
        "signature": "FBoxSphereBounds GetBounds() const",
        "summary": "Returns the mesh bounds as a box plus a bounding sphere.",
        "params": [],
        "blueprint": "Get Bounds",
        "gotcha": "Scale the sphere radius by the actor scale when you use it for world-space distance checks.",
        "snippetTitle": "Estimate the radius of a large rock for spawn spacing",
        "snippet": "const float Radius = RockMesh->GetBounds().SphereRadius * RockActor->GetActorScale3D().GetMax();"
      },
      {
        "name": "GetMaterial",
        "signature": "UMaterialInterface* GetMaterial(int32 MaterialIndex) const",
        "summary": "Returns the default material assigned to a material slot on the mesh asset.",
        "params": [
          [
            "MaterialIndex",
            "Zero-based material slot index."
          ]
        ],
        "blueprint": "Get Material",
        "gotcha": "This reads the asset default. A component override made with SetMaterial() is stored on the component, not here.",
        "snippetTitle": "Check the default material before swapping a crate's look",
        "snippet": "UMaterialInterface* DefaultMat = CrateMesh->GetMaterial(0);\nif (DefaultMat && DefaultMat->GetName().Contains(TEXT(\"Wood\")))\n{\n    CrateComponent->SetMaterial(0, PaintedWoodMaterial);\n}"
      }
    ]
  },
  {
    "name": "USkeletalMesh",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/SkeletalMesh.h",
    "kind": "UObject asset class",
    "inherits": [
      "USkinnedAsset",
      "UStreamableRenderAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The skeletal mesh asset: skinned geometry bound to a skeleton, used by characters and anything that deforms with bones.",
    "overview": "USkeletalMesh stores vertices skinned to bones, a link to its skeleton, materials, LODs, and morph targets. A USkeletalMeshComponent renders the mesh and evaluates its animation. Animation assets are authored against a USkeleton, so meshes that share a skeleton can share animations.",
    "whenToUse": "Use USkeletalMesh when you need the character mesh asset itself: its skeleton, bounds, materials, or LOD count.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetSkeleton",
        "signature": "USkeleton* GetSkeleton() const",
        "summary": "Returns the skeleton asset this skeletal mesh is bound to.",
        "params": [],
        "blueprint": "Get Skeleton",
        "gotcha": "Animations play correctly only when they are compatible with this skeleton.",
        "snippetTitle": "Confirm a cosmetic mesh shares the hero skeleton",
        "snippet": "if (CosmeticMesh->GetSkeleton() == HeroMesh->GetSkeleton())\n{\n    HeroBody->SetSkeletalMeshAsset(CosmeticMesh);\n}"
      },
      {
        "name": "GetBounds",
        "signature": "FBoxSphereBounds GetBounds() const",
        "summary": "Returns the imported bounds of the skeletal mesh.",
        "params": [],
        "blueprint": "Get Bounds",
        "gotcha": "Animated poses can extend past the imported bounds. Use component bounds when the current pose matters.",
        "snippetTitle": "Place a nameplate above the character mesh",
        "snippet": "const float Height = CharacterMesh->GetBounds().BoxExtent.Z * 2.f;\nNameplate->SetRelativeLocation(FVector(0.f, 0.f, Height + 20.f));"
      },
      {
        "name": "GetMaterials",
        "signature": "TArray<FSkeletalMaterial>& GetMaterials()",
        "summary": "Returns the material slots defined on the skeletal mesh asset.",
        "params": [],
        "blueprint": "Get Materials",
        "gotcha": "Editing asset materials affects every component that uses the mesh. Override materials on the component for one character.",
        "snippetTitle": "Count material slots before creating dynamic materials",
        "snippet": "const int32 SlotCount = HeroMesh->GetMaterials().Num();"
      },
      {
        "name": "GetLODNum",
        "signature": "int32 GetLODNum() const",
        "summary": "Returns the number of LOD levels in the skeletal mesh.",
        "params": [],
        "blueprint": "Get LOD Num",
        "gotcha": "LOD indices are zero-based. USkeletalMeshComponent::SetForcedLOD() is 1-based, and 0 means automatic LOD selection.",
        "snippetTitle": "Force the lowest LOD on a distant crowd character",
        "snippet": "const int32 LODCount = CrowdMesh->GetLODNum();\nCrowdBody->SetForcedLOD(LODCount);"
      }
    ]
  },
  {
    "name": "UKismetMaterialLibrary",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Kismet/KismetMaterialLibrary.h",
    "kind": "UBlueprintFunctionLibrary class",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Blueprint and C++ helpers for creating dynamic material instances and reading or writing Material Parameter Collection values.",
    "overview": "UKismetMaterialLibrary is a static function library. Its best-known function creates a UMaterialInstanceDynamic from a parent material so gameplay code can change colors, scalars, and textures without editing the shared asset. It also gets and sets scalar and vector parameters on a Material Parameter Collection, which many materials can read at once.",
    "whenToUse": "Use it when gameplay needs to tint a mesh, drive a global material parameter such as wetness or team color, or create a dynamic material instance from C++ or Blueprints.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "CreateDynamicMaterialInstance",
        "signature": "static UMaterialInstanceDynamic* CreateDynamicMaterialInstance(UObject* WorldContextObject, UMaterialInterface* Parent, FName OptionalName = NAME_None, EMIDCreationFlags CreationFlags = EMIDCreationFlags::None)",
        "summary": "Creates a dynamic material instance from a parent material.",
        "params": [
          [
            "WorldContextObject",
            "World context used to create the instance."
          ],
          [
            "Parent",
            "Parent material or material instance."
          ],
          [
            "OptionalName",
            "Optional name for the new instance."
          ]
        ],
        "blueprint": "Create Dynamic Material Instance",
        "gotcha": "Store the returned pointer and reuse it. Creating a new dynamic instance every tick wastes memory.",
        "snippetTitle": "Create a hit-flash material for an enemy mesh",
        "snippet": "HitFlashMID = UKismetMaterialLibrary::CreateDynamicMaterialInstance(this, EnemyBaseMaterial);\nEnemyMesh->SetMaterial(0, HitFlashMID);\nHitFlashMID->SetScalarParameterValue(TEXT(\"Flash\"), 1.f);"
      },
      {
        "name": "SetScalarParameterValue",
        "signature": "static void SetScalarParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName, float ParameterValue)",
        "summary": "Sets a scalar parameter on a Material Parameter Collection.",
        "params": [
          [
            "Collection",
            "The material parameter collection asset."
          ],
          [
            "ParameterName",
            "Name of the scalar parameter."
          ],
          [
            "ParameterValue",
            "New scalar value."
          ]
        ],
        "blueprint": "Set Scalar Parameter Value",
        "gotcha": "The parameter name must match the collection exactly, including spelling.",
        "snippetTitle": "Drive global wetness for every material that reads the collection",
        "snippet": "UKismetMaterialLibrary::SetScalarParameterValue(this, WeatherCollection, TEXT(\"Wetness\"), 0.75f);"
      },
      {
        "name": "GetScalarParameterValue",
        "signature": "static float GetScalarParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName)",
        "summary": "Reads a scalar parameter from a Material Parameter Collection.",
        "params": [
          [
            "Collection",
            "The material parameter collection asset."
          ],
          [
            "ParameterName",
            "Name of the scalar parameter."
          ]
        ],
        "blueprint": "Get Scalar Parameter Value",
        "gotcha": "Returns 0 if the collection or parameter is missing, so verify the name when a value looks wrong.",
        "snippetTitle": "Read the current wetness before increasing it",
        "snippet": "const float Wetness = UKismetMaterialLibrary::GetScalarParameterValue(this, WeatherCollection, TEXT(\"Wetness\"));"
      },
      {
        "name": "SetVectorParameterValue",
        "signature": "static void SetVectorParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName, const FLinearColor& ParameterValue)",
        "summary": "Sets a vector parameter on a Material Parameter Collection.",
        "params": [
          [
            "Collection",
            "The material parameter collection asset."
          ],
          [
            "ParameterName",
            "Name of the vector parameter."
          ],
          [
            "ParameterValue",
            "New linear color value."
          ]
        ],
        "blueprint": "Set Vector Parameter Value",
        "gotcha": "Collection changes are global to the world. Use a dynamic material instance when only one object should change.",
        "snippetTitle": "Set the local player's team color for shaders that read the collection",
        "snippet": "UKismetMaterialLibrary::SetVectorParameterValue(this, TeamCollection, TEXT(\"TeamColor\"), FLinearColor::Blue);"
      }
    ]
  },
  {
    "name": "USubsystemBlueprintLibrary",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Subsystems/SubsystemBlueprintLibrary.h",
    "kind": "UBlueprintFunctionLibrary class",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Static helpers that fetch Engine, Editor, Game Instance, World, and Local Player subsystems from Blueprints or C++.",
    "overview": "Unreal creates subsystems automatically and ties each one to a lifetime: the engine, a game instance, a world, or a local player. USubsystemBlueprintLibrary exposes getters for those subsystems so Blueprint graphs, and C++ code that wants the same lookup, can retrieve them by class.",
    "whenToUse": "Use it when a Blueprint or gameplay class needs a subsystem, such as a Game Instance subsystem that stores session data, without manually walking outer objects.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetEngineSubsystem",
        "signature": "static UEngineSubsystem* GetEngineSubsystem(TSubclassOf<UEngineSubsystem> Class)",
        "summary": "Returns the engine subsystem of the requested class.",
        "params": [
          [
            "Class",
            "Engine subsystem class to retrieve."
          ]
        ],
        "blueprint": "Get Engine Subsystem",
        "gotcha": "Engine subsystems live for the whole process, including the editor. Do not store per-match gameplay state there.",
        "snippetTitle": "Fetch an engine-wide subsystem",
        "snippet": "UEngineSubsystem* Subsystem = USubsystemBlueprintLibrary::GetEngineSubsystem(UMyEngineSubsystem::StaticClass());"
      },
      {
        "name": "GetGameInstanceSubsystem",
        "signature": "static UGameInstanceSubsystem* GetGameInstanceSubsystem(UObject* ContextObject, TSubclassOf<UGameInstanceSubsystem> Class)",
        "summary": "Returns the game instance subsystem of the requested class.",
        "params": [
          [
            "ContextObject",
            "Object used to find the game instance."
          ],
          [
            "Class",
            "Game instance subsystem class to retrieve."
          ]
        ],
        "blueprint": "Get Game Instance Subsystem",
        "gotcha": "The subsystem exists only while its game instance exists. Check the returned pointer before use.",
        "snippetTitle": "Read session data from a save-service subsystem",
        "snippet": "if (USaveServiceSubsystem* Saves = Cast<USaveServiceSubsystem>(USubsystemBlueprintLibrary::GetGameInstanceSubsystem(this, USaveServiceSubsystem::StaticClass())))\n{\n    Saves->LoadLatestSlot();\n}"
      },
      {
        "name": "GetWorldSubsystem",
        "signature": "static UWorldSubsystem* GetWorldSubsystem(UObject* ContextObject, TSubclassOf<UWorldSubsystem> Class)",
        "summary": "Returns the world subsystem of the requested class.",
        "params": [
          [
            "ContextObject",
            "Object used to find the world."
          ],
          [
            "Class",
            "World subsystem class to retrieve."
          ]
        ],
        "blueprint": "Get World Subsystem",
        "gotcha": "World subsystems are recreated when the world changes, such as after traveling to another map.",
        "snippetTitle": "Get a world subsystem that tracks spawned pickups",
        "snippet": "UWorldSubsystem* Pickups = USubsystemBlueprintLibrary::GetWorldSubsystem(this, UPickupWorldSubsystem::StaticClass());"
      },
      {
        "name": "GetLocalPlayerSubsystem",
        "signature": "static ULocalPlayerSubsystem* GetLocalPlayerSubsystem(UObject* ContextObject, TSubclassOf<ULocalPlayerSubsystem> Class)",
        "summary": "Returns the local player subsystem of the requested class.",
        "params": [
          [
            "ContextObject",
            "Object used to find the local player."
          ],
          [
            "Class",
            "Local player subsystem class to retrieve."
          ]
        ],
        "blueprint": "Get Local Player Subsystem",
        "gotcha": "Local player subsystems are per local player, which matters for split-screen.",
        "snippetTitle": "Get the Enhanced Input local player subsystem",
        "snippet": "ULocalPlayerSubsystem* Input = USubsystemBlueprintLibrary::GetLocalPlayerSubsystem(this, UEnhancedInputLocalPlayerSubsystem::StaticClass());"
      }
    ]
  },
  {
    "name": "USafeZone",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/SafeZone.h",
    "kind": "UContentWidget class",
    "inherits": [
      "UContentWidget",
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "A UMG container that pads its content away from screen edges that are cut off by TV overscan, notches, or rounded corners.",
    "overview": "USafeZone wraps one child and insets it so important UI stays inside the platform safe area. It is especially useful for console and mobile HUDs, where the edges of the display may be hidden. You can choose which sides are padded.",
    "whenToUse": "Use USafeZone around HUD and menu roots when the game ships on TV, console, or mobile devices with unsafe screen edges.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetSidesToPad",
        "signature": "void SetSidesToPad(bool InPadLeft, bool InPadRight, bool InPadTop, bool InPadBottom)",
        "summary": "Chooses which sides of the safe zone apply padding.",
        "params": [
          [
            "InPadLeft",
            "Pad the left side."
          ],
          [
            "InPadRight",
            "Pad the right side."
          ],
          [
            "InPadTop",
            "Pad the top side."
          ],
          [
            "InPadBottom",
            "Pad the bottom side."
          ]
        ],
        "blueprint": "Set Sides to Pad",
        "gotcha": "Disabling a side lets decorative backgrounds bleed to the edge while text stays safe only if that content is inside the safe zone.",
        "snippetTitle": "Keep HUD text safe on every side",
        "snippet": "HUDSafeZone->SetSidesToPad(true, true, true, true);"
      },
      {
        "name": "SetPadLeft",
        "signature": "void SetPadLeft(bool InPadLeft)",
        "summary": "Enables or disables left-side safe-zone padding.",
        "params": [
          [
            "InPadLeft",
            "Whether to pad the left side."
          ]
        ],
        "blueprint": "Set Pad Left",
        "gotcha": "Changing one side does not change the others.",
        "snippetTitle": "Let a left-edge banner extend into the unsafe area",
        "snippet": "HUDSafeZone->SetPadLeft(false);"
      },
      {
        "name": "SetPadRight",
        "signature": "void SetPadRight(bool InPadRight)",
        "summary": "Enables or disables right-side safe-zone padding.",
        "params": [
          [
            "InPadRight",
            "Whether to pad the right side."
          ]
        ],
        "blueprint": "Set Pad Right",
        "gotcha": "Test on the target device; desktop windows often report no safe-zone inset.",
        "snippetTitle": "Pad the right side for a notch in landscape",
        "snippet": "HUDSafeZone->SetPadRight(true);"
      },
      {
        "name": "SetPadBottom",
        "signature": "void SetPadBottom(bool InPadBottom)",
        "summary": "Enables or disables bottom-side safe-zone padding.",
        "params": [
          [
            "InPadBottom",
            "Whether to pad the bottom side."
          ]
        ],
        "blueprint": "Set Pad Bottom",
        "gotcha": "Bottom padding matters on phones with a home indicator.",
        "snippetTitle": "Keep ability buttons above the bottom gesture area",
        "snippet": "HUDSafeZone->SetPadBottom(true);"
      }
    ]
  },
  {
    "name": "UScaleBox",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/ScaleBox.h",
    "kind": "UContentWidget class",
    "inherits": [
      "UContentWidget",
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "A UMG container that scales its single child to fit, fill, or match a user scale.",
    "overview": "UScaleBox scales one child widget according to a stretch rule, such as scaling to fit or scaling to fill. It is useful for icons, logos, and panels that must keep their proportions across resolutions.",
    "whenToUse": "Use UScaleBox when a widget should grow or shrink uniformly instead of being stretched by its parent slot.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetStretch",
        "signature": "void SetStretch(EStretch::Type InStretch)",
        "summary": "Sets how the child is scaled, for example to fit or to fill.",
        "params": [
          [
            "InStretch",
            "Stretch rule to apply."
          ]
        ],
        "blueprint": "Set Stretch",
        "gotcha": "Scale to fill can crop the child. Use scale to fit when the whole child must remain visible.",
        "snippetTitle": "Fit a logo inside its panel without cropping",
        "snippet": "LogoScaleBox->SetStretch(EStretch::ScaleToFit);"
      },
      {
        "name": "SetStretchDirection",
        "signature": "void SetStretchDirection(EStretchDirection::Type InStretchDirection)",
        "summary": "Limits scaling to both directions, only up, or only down.",
        "params": [
          [
            "InStretchDirection",
            "Allowed scaling direction."
          ]
        ],
        "blueprint": "Set Stretch Direction",
        "gotcha": "Down-only prevents a small icon from being enlarged and looking blurry.",
        "snippetTitle": "Allow a portrait to shrink but never upscale",
        "snippet": "PortraitScaleBox->SetStretchDirection(EStretchDirection::DownOnly);"
      },
      {
        "name": "SetUserSpecifiedScale",
        "signature": "void SetUserSpecifiedScale(float InUserSpecifiedScale)",
        "summary": "Sets the scale used when the stretch rule is user specified.",
        "params": [
          [
            "InUserSpecifiedScale",
            "Uniform scale factor."
          ]
        ],
        "blueprint": "Set User Specified Scale",
        "gotcha": "This value is ignored unless the stretch rule is User Specified.",
        "snippetTitle": "Scale a tutorial callout to 125 percent",
        "snippet": "CalloutScaleBox->SetStretch(EStretch::UserSpecified);\nCalloutScaleBox->SetUserSpecifiedScale(1.25f);"
      },
      {
        "name": "SetIgnoreInheritedScale",
        "signature": "void SetIgnoreInheritedScale(bool bInIgnoreInheritedScale)",
        "summary": "Controls whether the scale box ignores scale applied by parent widgets.",
        "params": [
          [
            "bInIgnoreInheritedScale",
            "True to ignore inherited scale."
          ]
        ],
        "blueprint": "Set Ignore Inherited Scale",
        "gotcha": "Ignoring inherited scale can make the child disagree with DPI scaling from parents.",
        "snippetTitle": "Keep a reticle at its own scale inside a scaled HUD",
        "snippet": "ReticleScaleBox->SetIgnoreInheritedScale(true);"
      }
    ]
  },
  {
    "name": "UVerticalBoxSlot",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/VerticalBoxSlot.h",
    "kind": "UPanelSlot class",
    "inherits": [
      "UPanelSlot",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The layout slot for a child inside a UVerticalBox, controlling padding, alignment, and Auto or Fill sizing.",
    "overview": "Each child of a UVerticalBox is wrapped in a UVerticalBoxSlot. The slot decides the padding around the child, whether the child uses its desired height or fills remaining vertical space, and how it aligns horizontally and vertically.",
    "whenToUse": "Use UVerticalBoxSlot when you add or rearrange menu rows, inventory lists, or stacked HUD panels in C++.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetPadding",
        "signature": "void SetPadding(FMargin InPadding)",
        "summary": "Sets the padding around the child widget.",
        "params": [
          [
            "InPadding",
            "Left, top, right, and bottom padding."
          ]
        ],
        "blueprint": "Set Padding",
        "gotcha": "Padding is outside the child, so large padding reduces the space left for Fill siblings.",
        "snippetTitle": "Add vertical spacing between menu buttons",
        "snippet": "if (UVerticalBoxSlot* RowSlot = Cast<UVerticalBoxSlot>(PlayButton->Slot))\n{\n    RowSlot->SetPadding(FMargin(0.f, 6.f));\n}"
      },
      {
        "name": "SetSize",
        "signature": "void SetSize(FSlateChildSize InSize)",
        "summary": "Sets whether the child uses automatic size or fills available space.",
        "params": [
          [
            "InSize",
            "Slate child size rule and fill value."
          ]
        ],
        "blueprint": "Set Size",
        "gotcha": "Fill only shares leftover space. A child with no desired size and Automatic can collapse.",
        "snippetTitle": "Let a quest list fill the remaining menu height",
        "snippet": "if (UVerticalBoxSlot* ListSlot = Cast<UVerticalBoxSlot>(QuestList->Slot))\n{\n    ListSlot->SetSize(FSlateChildSize(ESlateSizeRule::Fill));\n}"
      },
      {
        "name": "SetHorizontalAlignment",
        "signature": "void SetHorizontalAlignment(EHorizontalAlignment InHorizontalAlignment)",
        "summary": "Sets horizontal alignment of the child within the vertical box.",
        "params": [
          [
            "InHorizontalAlignment",
            "Left, center, right, or fill."
          ]
        ],
        "blueprint": "Set Horizontal Alignment",
        "gotcha": "Fill stretches the child across the width. Center keeps its desired width.",
        "snippetTitle": "Center a title label in a vertical menu",
        "snippet": "if (UVerticalBoxSlot* TitleSlot = Cast<UVerticalBoxSlot>(TitleText->Slot))\n{\n    TitleSlot->SetHorizontalAlignment(HAlign_Center);\n}"
      },
      {
        "name": "SetVerticalAlignment",
        "signature": "void SetVerticalAlignment(EVerticalAlignment InVerticalAlignment)",
        "summary": "Sets vertical alignment of the child within its slot.",
        "params": [
          [
            "InVerticalAlignment",
            "Top, center, bottom, or fill."
          ]
        ],
        "blueprint": "Set Vertical Alignment",
        "gotcha": "Vertical alignment matters most when the slot is taller than the child.",
        "snippetTitle": "Align a footer row to the bottom of its slot",
        "snippet": "if (UVerticalBoxSlot* FooterSlot = Cast<UVerticalBoxSlot>(FooterText->Slot))\n{\n    FooterSlot->SetVerticalAlignment(VAlign_Bottom);\n}"
      }
    ]
  },
  {
    "name": "UHorizontalBoxSlot",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/HorizontalBoxSlot.h",
    "kind": "UPanelSlot class",
    "inherits": [
      "UPanelSlot",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The layout slot for a child inside a UHorizontalBox, controlling padding, alignment, and Auto or Fill sizing.",
    "overview": "Each child of a UHorizontalBox is wrapped in a UHorizontalBoxSlot. The slot controls padding, whether the child keeps its desired width or fills remaining horizontal space, and its vertical alignment in the row.",
    "whenToUse": "Use UHorizontalBoxSlot when building HUD stat rows, button bars, or icon-and-label pairs from C++.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetPadding",
        "signature": "void SetPadding(FMargin InPadding)",
        "summary": "Sets the padding around the child widget.",
        "params": [
          [
            "InPadding",
            "Left, top, right, and bottom padding."
          ]
        ],
        "blueprint": "Set Padding",
        "gotcha": "Horizontal padding adds gaps between siblings in the row.",
        "snippetTitle": "Space hotbar icons evenly",
        "snippet": "if (UHorizontalBoxSlot* IconSlot = Cast<UHorizontalBoxSlot>(AbilityIcon->Slot))\n{\n    IconSlot->SetPadding(FMargin(4.f, 0.f));\n}"
      },
      {
        "name": "SetSize",
        "signature": "void SetSize(FSlateChildSize InSize)",
        "summary": "Sets whether the child uses automatic size or fills remaining horizontal space.",
        "params": [
          [
            "InSize",
            "Slate child size rule and fill value."
          ]
        ],
        "blueprint": "Set Size",
        "gotcha": "Give only the flexible child Fill, and leave labels on Automatic, so text does not get squeezed unexpectedly.",
        "snippetTitle": "Let a health bar fill the rest of a stat row",
        "snippet": "if (UHorizontalBoxSlot* BarSlot = Cast<UHorizontalBoxSlot>(HealthBar->Slot))\n{\n    BarSlot->SetSize(FSlateChildSize(ESlateSizeRule::Fill));\n}"
      },
      {
        "name": "SetHorizontalAlignment",
        "signature": "void SetHorizontalAlignment(EHorizontalAlignment InHorizontalAlignment)",
        "summary": "Sets horizontal alignment of the child within its slot.",
        "params": [
          [
            "InHorizontalAlignment",
            "Left, center, right, or fill."
          ]
        ],
        "blueprint": "Set Horizontal Alignment",
        "gotcha": "Alignment is visible when the slot is wider than the child.",
        "snippetTitle": "Push a currency label to the right of its slot",
        "snippet": "if (UHorizontalBoxSlot* CoinSlot = Cast<UHorizontalBoxSlot>(CoinText->Slot))\n{\n    CoinSlot->SetHorizontalAlignment(HAlign_Right);\n}"
      },
      {
        "name": "SetVerticalAlignment",
        "signature": "void SetVerticalAlignment(EVerticalAlignment InVerticalAlignment)",
        "summary": "Sets vertical alignment of the child in the horizontal row.",
        "params": [
          [
            "InVerticalAlignment",
            "Top, center, bottom, or fill."
          ]
        ],
        "blueprint": "Set Vertical Alignment",
        "gotcha": "Center is usually best for icon-plus-text rows of different heights.",
        "snippetTitle": "Vertically center an icon beside a label",
        "snippet": "if (UHorizontalBoxSlot* IconSlot = Cast<UHorizontalBoxSlot>(AbilityIcon->Slot))\n{\n    IconSlot->SetVerticalAlignment(VAlign_Center);\n}"
      }
    ]
  },
  {
    "name": "UUniformGridSlot",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/UniformGridSlot.h",
    "kind": "UPanelSlot class",
    "inherits": [
      "UPanelSlot",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The layout slot for a child inside a UUniformGridPanel, choosing its row, column, and alignment.",
    "overview": "UUniformGridPanel gives every cell the same size. Each child sits in a UUniformGridSlot that stores the row and column, plus horizontal and vertical alignment inside that cell. The Tetris tutorial uses a 4x4 uniform grid for the Next Piece preview.",
    "whenToUse": "Use UUniformGridSlot when placing inventory cells, Tetris preview blocks, or any evenly spaced grid item.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetRow",
        "signature": "void SetRow(int32 InRow)",
        "summary": "Sets the zero-based row of this child in the uniform grid.",
        "params": [
          [
            "InRow",
            "Zero-based row index."
          ]
        ],
        "blueprint": "Set Row",
        "gotcha": "Rows start at 0. A row beyond the current grid expands the grid.",
        "snippetTitle": "Move a preview block to row 2",
        "snippet": "if (UUniformGridSlot* Cell = Cast<UUniformGridSlot>(PreviewTile->Slot))\n{\n    Cell->SetRow(2);\n}"
      },
      {
        "name": "SetColumn",
        "signature": "void SetColumn(int32 InColumn)",
        "summary": "Sets the zero-based column of this child in the uniform grid.",
        "params": [
          [
            "InColumn",
            "Zero-based column index."
          ]
        ],
        "blueprint": "Set Column",
        "gotcha": "Columns start at 0. Two children in the same cell overlap.",
        "snippetTitle": "Place a preview block in column 1",
        "snippet": "if (UUniformGridSlot* Cell = Cast<UUniformGridSlot>(PreviewTile->Slot))\n{\n    Cell->SetColumn(1);\n}"
      },
      {
        "name": "SetHorizontalAlignment",
        "signature": "void SetHorizontalAlignment(EHorizontalAlignment InHorizontalAlignment)",
        "summary": "Sets horizontal alignment of the child inside its grid cell.",
        "params": [
          [
            "InHorizontalAlignment",
            "Left, center, right, or fill."
          ]
        ],
        "blueprint": "Set Horizontal Alignment",
        "gotcha": "Use Fill when tiles should occupy the whole cell, as in a block preview.",
        "snippetTitle": "Stretch a preview tile across its cell",
        "snippet": "if (UUniformGridSlot* Cell = Cast<UUniformGridSlot>(PreviewTile->Slot))\n{\n    Cell->SetHorizontalAlignment(HAlign_Fill);\n}"
      },
      {
        "name": "SetVerticalAlignment",
        "signature": "void SetVerticalAlignment(EVerticalAlignment InVerticalAlignment)",
        "summary": "Sets vertical alignment of the child inside its grid cell.",
        "params": [
          [
            "InVerticalAlignment",
            "Top, center, bottom, or fill."
          ]
        ],
        "blueprint": "Set Vertical Alignment",
        "gotcha": "Match horizontal and vertical alignment so square tiles do not look offset.",
        "snippetTitle": "Stretch a preview tile vertically in its cell",
        "snippet": "if (UUniformGridSlot* Cell = Cast<UUniformGridSlot>(PreviewTile->Slot))\n{\n    Cell->SetVerticalAlignment(VAlign_Fill);\n}"
      }
    ]
  },
  {
    "name": "ULevelStreaming",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "emerald",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/LevelStreaming.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "ULevelStreamingDynamic"
    ],
    "oneLiner": "Controls loading and visibility of a sublevel that can stream in and out while the game runs.",
    "overview": "ULevelStreaming represents one streaming sublevel. Gameplay can request that the sublevel be loaded and visible, then query whether it has finished loading. ULevelStreamingDynamic is the runtime subclass used when a level is added from code. World Partition uses a different cell-streaming system, but classic sublevels still use ULevelStreaming.",
    "whenToUse": "Use ULevelStreaming for classic streamed sublevels, interiors, or additive maps that load and unload during play.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetShouldBeLoaded",
        "signature": "void SetShouldBeLoaded(bool bInShouldBeLoaded)",
        "summary": "Requests that the streaming level be loaded or unloaded.",
        "params": [
          [
            "bInShouldBeLoaded",
            "True to load, false to unload."
          ]
        ],
        "blueprint": "Set Should Be Loaded",
        "gotcha": "Loading is asynchronous. Do not assume the level is ready on the next line.",
        "snippetTitle": "Start loading a dungeon sublevel",
        "snippet": "DungeonStreaming->SetShouldBeLoaded(true);"
      },
      {
        "name": "SetShouldBeVisible",
        "signature": "void SetShouldBeVisible(bool bInShouldBeVisible)",
        "summary": "Requests that the streaming level be shown or hidden.",
        "params": [
          [
            "bInShouldBeVisible",
            "True to make the level visible."
          ]
        ],
        "blueprint": "Set Should Be Visible",
        "gotcha": "A level must be loaded before it can become visible.",
        "snippetTitle": "Show the dungeon once the player enters the cave",
        "snippet": "DungeonStreaming->SetShouldBeLoaded(true);\nDungeonStreaming->SetShouldBeVisible(true);"
      },
      {
        "name": "GetLoadedLevel",
        "signature": "ULevel* GetLoadedLevel() const",
        "summary": "Returns the loaded ULevel, or null if it is not loaded.",
        "params": [],
        "blueprint": "Get Loaded Level",
        "gotcha": "Check for null before iterating actors in the streamed level.",
        "snippetTitle": "Count actors in a streamed sublevel after it loads",
        "snippet": "if (ULevel* Loaded = DungeonStreaming->GetLoadedLevel())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Dungeon actors: %d\"), Loaded->Actors.Num());\n}"
      },
      {
        "name": "IsLevelLoaded",
        "signature": "bool IsLevelLoaded() const",
        "summary": "Returns true if the streaming level is currently loaded.",
        "params": [],
        "blueprint": "Is Level Loaded",
        "gotcha": "Loaded does not always mean visible. Check visibility separately if the player must see it.",
        "snippetTitle": "Wait until a streamed arena is loaded before starting the match",
        "snippet": "if (ArenaStreaming->IsLevelLoaded())\n{\n    StartArenaMatch();\n}"
      }
    ]
  },
  {
    "name": "UEnhancedInputUserSettings",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "pink",
    "module": "EnhancedInput",
    "buildCs": "EnhancedInput",
    "include": "UserSettings/EnhancedInputUserSettings.h",
    "kind": "USaveGame class",
    "inherits": [
      "USaveGame",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Stores a player's remappable Enhanced Input key profiles and saves them between sessions.",
    "overview": "UEnhancedInputUserSettings holds player key profiles for mappings marked as player-mappable. Games register mapping contexts with it, let the player change keys, and save the result. It derives from USaveGame, so the remaps persist.",
    "whenToUse": "Use it for a controls menu that rebinds keys, switches key profiles, or restores default bindings.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "RegisterInputMappingContext",
        "signature": "bool RegisterInputMappingContext(const UInputMappingContext* IMC)",
        "summary": "Registers a mapping context so its player-mappable keys appear in user settings.",
        "params": [
          [
            "IMC",
            "Mapping context to register."
          ]
        ],
        "blueprint": "Register Input Mapping Context",
        "gotcha": "Only mappings configured as player-mappable can be rebound.",
        "snippetTitle": "Register the gameplay mapping context for rebinding",
        "snippet": "if (UEnhancedInputUserSettings* Settings = InputSubsystem->GetUserSettings())\n{\n    Settings->RegisterInputMappingContext(GameplayMappingContext);\n}"
      },
      {
        "name": "GetActiveKeyProfile",
        "signature": "UEnhancedPlayerMappableKeyProfile* GetActiveKeyProfile()",
        "summary": "Returns the key profile the player currently has active.",
        "params": [],
        "blueprint": "Get Active Key Profile",
        "gotcha": "Check for null before reading mappings from the profile.",
        "snippetTitle": "Show the active key profile in a controls menu",
        "snippet": "if (UEnhancedPlayerMappableKeyProfile* Profile = Settings->GetActiveKeyProfile())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Active key profile loaded\"));\n}"
      },
      {
        "name": "MapPlayerKey",
        "signature": "void MapPlayerKey(const FMapPlayerKeyArgs& InArgs, FGameplayTagContainer& FailureReason)",
        "summary": "Changes the key assigned to a player mapping in the current profile.",
        "params": [
          [
            "InArgs",
            "Mapping name, slot, and new key."
          ],
          [
            "FailureReason",
            "Receives failure tags if the remap is rejected."
          ]
        ],
        "blueprint": "Map Player Key",
        "gotcha": "Inspect FailureReason. A remap can fail because of a conflict or an invalid mapping name.",
        "snippetTitle": "Rebind the jump mapping to the space bar",
        "snippet": "FMapPlayerKeyArgs Args;\nArgs.MappingName = TEXT(\"Jump\");\nArgs.NewKey = EKeys::SpaceBar;\nFGameplayTagContainer Failure;\nSettings->MapPlayerKey(Args, Failure);"
      },
      {
        "name": "AsyncSaveSettings",
        "signature": "void AsyncSaveSettings()",
        "summary": "Saves the user input settings asynchronously.",
        "params": [],
        "blueprint": "Async Save Settings",
        "gotcha": "Call this after the player confirms changes, not on every key hover.",
        "snippetTitle": "Save remapped controls when the player closes the options menu",
        "snippet": "Settings->AsyncSaveSettings();"
      }
    ]
  },
  {
    "name": "UFoliageType",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "emerald",
    "module": "Foliage",
    "buildCs": "Foliage",
    "include": "FoliageType.h",
    "kind": "UObject asset class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "The foliage type asset that describes how one kind of foliage is scaled, spaced, and placed.",
    "overview": "UFoliageType stores placement rules for foliage: scale ranges, radius, density, and whether instances spawn in shade. Foliage painting and procedural placement use these settings when adding instances to the world.",
    "whenToUse": "Use UFoliageType when you need the placement settings of a foliage asset, such as its radius or random scale.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetRandomScale",
        "signature": "FVector3f GetRandomScale()",
        "summary": "Returns a random scale based on the foliage type's scale settings.",
        "params": [],
        "blueprint": "",
        "gotcha": "Use the returned scale when spawning matching instances yourself so they follow the asset's scale range.",
        "snippetTitle": "Pick a random scale for a spawned bush",
        "snippet": "const FVector3f Scale = BushFoliage->GetRandomScale();\nBushMesh->SetWorldScale3D(FVector(Scale));"
      },
      {
        "name": "GetRadius",
        "signature": "float GetRadius(bool bInSingleInstanceMode) const",
        "summary": "Returns the radius used to keep foliage instances apart.",
        "params": [
          [
            "bInSingleInstanceMode",
            "True when placing a single instance rather than a painted cluster."
          ]
        ],
        "blueprint": "",
        "gotcha": "A larger radius means fewer overlapping instances.",
        "snippetTitle": "Reject a foliage spawn that is too close to another instance",
        "snippet": "const float MinDistance = GrassFoliage->GetRadius(false);"
      },
      {
        "name": "GetMaxRadius",
        "signature": "float GetMaxRadius()",
        "summary": "Returns the maximum radius of this foliage type.",
        "params": [],
        "blueprint": "",
        "gotcha": "Use this for broad overlap checks before doing a precise placement test.",
        "snippetTitle": "Reserve space around a large tree foliage type",
        "snippet": "const float TreeRadius = TreeFoliage->GetMaxRadius();"
      },
      {
        "name": "GetSpawnsInShade",
        "signature": "bool GetSpawnsInShade()",
        "summary": "Returns whether this foliage type is allowed to spawn in shade.",
        "params": [],
        "blueprint": "",
        "gotcha": "This is a placement filter, not a lighting query you should run every frame.",
        "snippetTitle": "Skip shade-only placement when the foliage type does not allow shade",
        "snippet": "if (!MushroomFoliage->GetSpawnsInShade() && bPointIsShaded)\n{\n    return;\n}"
      }
    ]
  },
  {
    "name": "UNetDriverEOS",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "blue",
    "module": "SocketSubsystemEOS",
    "buildCs": "SocketSubsystemEOS",
    "include": "NetDriverEOS.h",
    "kind": "UNetDriver class",
    "inherits": [
      "UIpNetDriver",
      "UNetDriver",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The net driver that sends Unreal multiplayer traffic over Epic Online Services peer-to-peer connections.",
    "overview": "UNetDriverEOS replaces the default IP net driver when a project uses EOS peer-to-peer networking. It initializes listen and connect paths through the EOS socket subsystem so players can connect without exposing public IP addresses. Gameplay code rarely calls it directly, but it is the class behind EOS P2P sessions.",
    "whenToUse": "Know this class when configuring EOS peer-to-peer multiplayer, diagnosing EOS connection failures, or checking whether the EOS net driver is available.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "IsAvailable",
        "signature": "virtual bool IsAvailable() const",
        "summary": "Returns whether this net driver can be used.",
        "params": [],
        "blueprint": "",
        "gotcha": "If EOS is not configured, the driver may be unavailable and travel will fail.",
        "snippetTitle": "Check that the EOS net driver is available before hosting",
        "snippet": "if (UNetDriver* Driver = GetWorld()->GetNetDriver())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Net driver available: %s\"), Driver->IsAvailable() ? TEXT(\"yes\") : TEXT(\"no\"));\n}"
      },
      {
        "name": "InitListen",
        "signature": "virtual bool InitListen(FNetworkNotify* InNotify, FURL& LocalURL, bool bReuseAddressAndPort, FString& Error)",
        "summary": "Starts listening for incoming connections.",
        "params": [
          [
            "InNotify",
            "Network notify target."
          ],
          [
            "LocalURL",
            "Local listen URL."
          ],
          [
            "bReuseAddressAndPort",
            "Whether to reuse the address and port."
          ],
          [
            "Error",
            "Receives an error message on failure."
          ]
        ],
        "blueprint": "",
        "gotcha": "A false return means the listen failed. Log the Error string.",
        "snippetTitle": "Listen for EOS peers when hosting a lobby match",
        "snippet": "FString Error;\nif (!EOSDriver->InitListen(this, ListenURL, false, Error))\n{\n    UE_LOG(LogTemp, Error, TEXT(\"EOS listen failed: %s\"), *Error);\n}"
      },
      {
        "name": "InitConnect",
        "signature": "virtual bool InitConnect(FNetworkNotify* InNotify, const FURL& ConnectURL, FString& Error)",
        "summary": "Starts a client connection to a remote host.",
        "params": [
          [
            "InNotify",
            "Network notify target."
          ],
          [
            "ConnectURL",
            "Destination URL."
          ],
          [
            "Error",
            "Receives an error message on failure."
          ]
        ],
        "blueprint": "",
        "gotcha": "EOS URLs use the EOS connection format rather than a raw IP address.",
        "snippetTitle": "Connect a client through EOS",
        "snippet": "FString Error;\nif (!EOSDriver->InitConnect(this, ConnectURL, Error))\n{\n    UE_LOG(LogTemp, Error, TEXT(\"EOS connect failed: %s\"), *Error);\n}"
      },
      {
        "name": "FindWorld",
        "signature": "UWorld* FindWorld()",
        "summary": "Finds the world associated with this net driver.",
        "params": [],
        "blueprint": "",
        "gotcha": "The world can be null during shutdown. Check the result before using it.",
        "snippetTitle": "Log the map that owns the EOS net driver",
        "snippet": "if (UWorld* DriverWorld = EOSDriver->FindWorld())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"EOS driver world: %s\"), *DriverWorld->GetMapName());\n}"
      }
    ]
  },
  {
    "name": "UKismetRenderingLibrary",
    "category": "Learning Path Essentials",
    "categoryId": "learning-path-essentials",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Kismet/KismetRenderingLibrary.h",
    "kind": "UBlueprintFunctionLibrary class",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Blueprint and C++ helpers for creating, clearing, drawing to, and exporting render targets.",
    "overview": "UKismetRenderingLibrary provides static rendering utilities. Common uses are creating a UTextureRenderTarget2D, clearing it, drawing a material into it, and exporting it to an image file. These are useful for minimaps, paint-on-texture effects, and debug captures.",
    "whenToUse": "Use it when gameplay or tools need a render target created or updated at runtime.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "CreateRenderTarget2D",
        "signature": "static UTextureRenderTarget2D* CreateRenderTarget2D(UObject* WorldContextObject, int32 Width = 256, int32 Height = 256, ETextureRenderTargetFormat Format = RTF_RGBA16f, FLinearColor ClearColor = FLinearColor::Black, bool bAutoGenerateMipMaps = false)",
        "summary": "Creates a 2D render target.",
        "params": [
          [
            "Width",
            "Width in pixels."
          ],
          [
            "Height",
            "Height in pixels."
          ],
          [
            "Format",
            "Render target format."
          ]
        ],
        "blueprint": "Create Render Target 2D",
        "gotcha": "Large render targets cost GPU memory. Keep minimap targets modest.",
        "snippetTitle": "Create a 512x512 minimap render target",
        "snippet": "MinimapTarget = UKismetRenderingLibrary::CreateRenderTarget2D(this, 512, 512);"
      },
      {
        "name": "ClearRenderTarget2D",
        "signature": "static void ClearRenderTarget2D(UObject* WorldContextObject, UTextureRenderTarget2D* TextureRenderTarget, FLinearColor ClearColor = FLinearColor(0, 0, 0, 1))",
        "summary": "Clears a render target to a color.",
        "params": [
          [
            "TextureRenderTarget",
            "Render target to clear."
          ],
          [
            "ClearColor",
            "Color to clear to."
          ]
        ],
        "blueprint": "Clear Render Target 2D",
        "gotcha": "Clear before redrawing if previous contents should not remain.",
        "snippetTitle": "Clear a paint canvas before a new round",
        "snippet": "UKismetRenderingLibrary::ClearRenderTarget2D(this, PaintTarget, FLinearColor::White);"
      },
      {
        "name": "DrawMaterialToRenderTarget",
        "signature": "static void DrawMaterialToRenderTarget(UObject* WorldContextObject, UTextureRenderTarget2D* TextureRenderTarget, UMaterialInterface* Material)",
        "summary": "Draws a material into a render target.",
        "params": [
          [
            "TextureRenderTarget",
            "Destination render target."
          ],
          [
            "Material",
            "Material to draw."
          ]
        ],
        "blueprint": "Draw Material to Render Target",
        "gotcha": "The material should be set up to render in the style expected by this draw path.",
        "snippetTitle": "Stamp a brush material into a paint render target",
        "snippet": "UKismetRenderingLibrary::DrawMaterialToRenderTarget(this, PaintTarget, BrushMaterial);"
      },
      {
        "name": "ExportRenderTarget",
        "signature": "static void ExportRenderTarget(UObject* WorldContextObject, UTextureRenderTarget2D* TextureRenderTarget, const FString& FilePath, const FString& FileName)",
        "summary": "Exports a render target to an image file.",
        "params": [
          [
            "TextureRenderTarget",
            "Render target to export."
          ],
          [
            "FilePath",
            "Destination folder."
          ],
          [
            "FileName",
            "Destination file name."
          ]
        ],
        "blueprint": "Export Render Target",
        "gotcha": "Export is a development or photo-mode convenience, and file paths must be writable.",
        "snippetTitle": "Save a photo-mode capture to disk",
        "snippet": "UKismetRenderingLibrary::ExportRenderTarget(this, PhotoTarget, FPaths::ProjectSavedDir(), TEXT(\"Photo.png\"));"
      }
    ]
  }
];
