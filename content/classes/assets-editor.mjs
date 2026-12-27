// Wave 3 — Assets, Curves & Editor Utilities (6 classes)
export const ASSETS_EDITOR = [
  {
    "name": "UPrimaryDataAsset",
    "category": "Assets, Curves & Editor Utilities",
    "categoryId": "assets-editor",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/DataAsset.h",
    "kind": "UDataAsset subclass",
    "inherits": [
      "UDataAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Data Asset with a built-in FPrimaryAssetId — integrates directly with UAssetManager for async streaming, chunked packaging, and bundle-based loading.",
    "overview": "UPrimaryDataAsset extends UDataAsset by implementing GetPrimaryAssetId() automatically (returning Type = ClassName, Name = AssetName). Register its folder in Project Settings -> Asset Manager and you can asynchronously discover, load, and unload all Weapons, Items, Heroes, or Quests by FPrimaryAssetId without hard-referencing them in memory.",
    "whenToUse": "Subclass UPrimaryDataAsset (instead of plain UDataAsset) for any top-level game definition (Weapons, Items, Characters, Biomes, Quests) that you want UAssetManager to scan and stream asynchronously.",
    "properties": [
      {
        "name": "AssetBundleData",
        "type": "FAssetBundleData",
        "desc": "Automatically tracks TSoftObjectPtr properties tagged with UPROPERTY(meta=(AssetBundles=\"UI\")) for selective bundle loading."
      }
    ],
    "lifecycle": [
      {
        "name": "GetPrimaryAssetId()",
        "desc": "Returns the unique FPrimaryAssetId used by UAssetManager to locate and stream this asset."
      }
    ],
    "functions": [
      {
        "name": "GetPrimaryAssetId",
        "signature": "virtual FPrimaryAssetId GetPrimaryAssetId() const override",
        "summary": "Returns the unique FPrimaryAssetId (PrimaryAssetType + PrimaryAssetName) identifying this asset to UAssetManager.",
        "params": [],
        "blueprint": "Get Primary Asset Id",
        "gotcha": "Override GetPrimaryAssetId() if you create Blueprint subclasses of a C++ UPrimaryDataAsset and want all of them grouped under one shared PrimaryAssetType (e.g. \"Weapon\").",
        "snippetTitle": "Group all Blueprint weapon subclasses under one PrimaryAssetType",
        "snippet": "FPrimaryAssetId UWeaponItemData::GetPrimaryAssetId() const\n{\n    return FPrimaryAssetId(TEXT(\"Weapon\"), GetFName());\n}"
      },
      {
        "name": "UpdateAssetBundleData",
        "signature": "virtual void UpdateAssetBundleData() override",
        "summary": "Scans UPROPERTY(meta=(AssetBundles=\"...\")) soft references on this asset so UAssetManager knows which textures/meshes belong to each bundle.",
        "params": [],
        "blueprint": "Editor / Cooker Lifecycle",
        "gotcha": "Tag icon soft pointers with meta=(AssetBundles=\"UI\") and 3D mesh soft pointers with meta=(AssetBundles=\"Equipped\") so your inventory screen only loads icons, not 3D weapon meshes!",
        "snippetTitle": "Tag soft references with AssetBundles on a UPrimaryDataAsset",
        "snippet": "UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, meta=(AssetBundles=\"UI\"))\nTSoftObjectPtr<UTexture2D> InventoryIcon;\n\nUPROPERTY(EditDefaultsOnly, BlueprintReadOnly, meta=(AssetBundles=\"Equipped\"))\nTSoftObjectPtr<USkeletalMesh> WeaponMesh;"
      },
      {
        "name": "PostLoad",
        "signature": "virtual void PostLoad() override",
        "summary": "Called after the Primary Data Asset finishes loading from disk, useful for building runtime lookup caches.",
        "params": [],
        "blueprint": "UObject Lifecycle",
        "gotcha": "Never trigger synchronous LoadSynchronous() calls inside PostLoad() — let UAssetManager bundles handle dependent loads asynchronously.",
        "snippetTitle": "Load a Primary Data Asset asynchronously with its UI bundle",
        "snippet": "UAssetManager::Get().LoadPrimaryAsset(\n    WeaponAssetId,\n    { FName(TEXT(\"UI\")) },\n    FStreamableDelegate::CreateUObject(this, &UInventoryUI::OnWeaponIconLoaded, WeaponAssetId)\n);"
      },
      {
        "name": "GetFName",
        "signature": "FName GetFName() const",
        "summary": "Returns the asset name used as the default PrimaryAssetName component of GetPrimaryAssetId().",
        "params": [],
        "blueprint": "Get Object Name",
        "gotcha": "Because FPrimaryAssetId uses the asset name, keep Primary Data Asset names unique within the same PrimaryAssetType.",
        "snippetTitle": "Save only the lightweight FPrimaryAssetId string in a SaveGame",
        "snippet": "SaveData.EquippedWeaponId = CurrentWeaponData->GetPrimaryAssetId();"
      }
    ]
  },
  {
    "name": "UCurveFloat",
    "category": "Assets, Curves & Editor Utilities",
    "categoryId": "assets-editor",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Curves/CurveFloat.h",
    "kind": "UObject asset class",
    "inherits": [
      "UCurveBase",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Designer-authored 1D float spline curve asset — drives weapon damage falloff, recoil, dash easing, XP scaling, and timeline animations.",
    "overview": "UCurveFloat stores a keyframed FRichCurve that designers can sculpt visually with cubic tangents in the Unreal Curve Editor. Instead of burying magic math formulas in C++, expose a UCurveFloat* UPROPERTY and sample GetFloatValue(Input) at runtime.",
    "whenToUse": "Use UCurveFloat for weapon damage falloff over distance, dash velocity easing, camera FOV transitions, AI detection speed, engine RPM torque, and level-up XP curves.",
    "properties": [
      {
        "name": "FloatCurve",
        "type": "FRichCurve",
        "desc": "Underlying keyframe curve supporting linear, constant, and cubic Bezier interpolation."
      }
    ],
    "lifecycle": [
      {
        "name": "GetFloatValue(float InTime)",
        "desc": "Evaluates the curve at InTime (e.g., distance, normalized alpha, or elapsed seconds)."
      }
    ],
    "functions": [
      {
        "name": "GetFloatValue",
        "signature": "float GetFloatValue(float InTime) const",
        "summary": "Evaluates the float curve at the given X coordinate (InTime) and returns the interpolated Y value.",
        "params": [
          [
            "InTime",
            "Input X value along the curve (time, distance, level, or 0..1 alpha)."
          ]
        ],
        "blueprint": "Get Float Value",
        "gotcha": "Always null-check your UCurveFloat* pointer before calling GetFloatValue() so a missing designer asset falls back cleanly instead of crashing.",
        "snippetTitle": "Calculate shotgun damage falloff over distance using a UCurveFloat",
        "snippet": "const float DistanceMeters = FVector::Dist(MuzzleLoc, Hit.ImpactPoint) / 100.f;\nconst float FalloffMult = DamageFalloffCurve ? DamageFalloffCurve->GetFloatValue(DistanceMeters) : 1.0f;\nconst float FinalDamage = BaseDamage * FalloffMult;"
      },
      {
        "name": "GetTimeRange",
        "signature": "void GetTimeRange(float& MinTime, float& MaxTime) const",
        "summary": "Returns the minimum and maximum X-axis keyframe bounds authored on this curve.",
        "params": [
          [
            "MinTime",
            "Out parameter receiving the first keyframe time."
          ],
          [
            "MaxTime",
            "Out parameter receiving the last keyframe time."
          ]
        ],
        "blueprint": "Get Time Range",
        "gotcha": "Sampling outside [MinTime, MaxTime] clamps to the first/last key value by default unless Pre/Post Infinity Extrapolation is changed.",
        "snippetTitle": "Clamp a dash timer to the authored duration of a UCurveFloat",
        "snippet": "float MinT = 0.f, MaxT = 0.5f;\nif (DashSpeedCurve) { DashSpeedCurve->GetTimeRange(MinT, MaxT); }\nconst float DashDuration = MaxT;"
      },
      {
        "name": "GetValueRange",
        "signature": "void GetValueRange(float& MinValue, float& MaxValue) const",
        "summary": "Returns the minimum and maximum Y-axis values reached by keyframes on the curve.",
        "params": [
          [
            "MinValue",
            "Out parameter receiving the minimum keyframe value."
          ],
          [
            "MaxValue",
            "Out parameter receiving the maximum keyframe value."
          ]
        ],
        "blueprint": "Get Value Range",
        "gotcha": "Great for normalizing UI progress bars or validating designer-authored curves.",
        "snippetTitle": "Read the peak value of an engine torque curve",
        "snippet": "float MinTorque = 0.f, MaxTorque = 0.f;\nTorqueCurve->GetValueRange(MinTorque, MaxTorque);"
      },
      {
        "name": "GetCurves",
        "signature": "virtual TArray<FRichCurveEditInfoConst> GetCurves() const override",
        "summary": "Returns read-only metadata handles to the internal FRichCurve(s) for editor tooling.",
        "params": [],
        "blueprint": "C++ Curve API",
        "gotcha": "For 3-channel XYZ curves use UCurveVector; for RGBA gradients use UCurveLinearColor.",
        "snippetTitle": "Sample a smooth 0..1 easing curve for a UI pop-in animation",
        "snippet": "const float Scale = PopCurve ? PopCurve->GetFloatValue(ElapsedAlpha) : ElapsedAlpha;"
      }
    ]
  },
  {
    "name": "UCurveTable",
    "category": "Assets, Curves & Editor Utilities",
    "categoryId": "assets-editor",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/CurveTable.h",
    "kind": "UObject asset class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Spreadsheet-importable table of named progression curves (CSV/JSON) — the standard way to drive RPG stat scaling, GAS ability levels, and weapon upgrades.",
    "overview": "UCurveTable packs dozens of named float curves (like \"Fireball.Damage\", \"Hero.MaxHealth\", \"Sword.StaminaCost\") into a single CSV/JSON-importable asset. GAS FScalableFloat integrates natively with UCurveTable so designers can tune entire level 1–50 balance tables in Excel/Sheets and reimport in one click.",
    "whenToUse": "Use UCurveTable for level-based RPG stats, GAS Gameplay Effect scaling, crafting tier multipliers, and wave-difficulty progression tables.",
    "properties": [
      {
        "name": "CurveTableMode",
        "type": "ECurveTableMode",
        "desc": "SimpleCurves (linear/constant) or RichCurves (full cubic tangents)."
      }
    ],
    "lifecycle": [
      {
        "name": "FindCurve(FName RowName, const FString& ContextString)",
        "desc": "Looks up a named FRealCurve row to evaluate at any level or X value."
      }
    ],
    "functions": [
      {
        "name": "FindCurve",
        "signature": "FRealCurve* FindCurve(FName RowName, const FString& ContextString, bool bWarnIfNotFound = true) const",
        "summary": "Finds a named curve row inside the CurveTable so you can evaluate it at a character or ability level.",
        "params": [
          [
            "RowName",
            "Row key name (e.g., TEXT(\"Hero.MaxHealth\"))."
          ],
          [
            "ContextString",
            "Debug label printed if the row is missing."
          ],
          [
            "bWarnIfNotFound",
            "Logs a warning when true and RowName does not exist."
          ]
        ],
        "blueprint": "Evaluate Curve Table Row",
        "gotcha": "Always check if the returned FRealCurve* is non-null before calling Eval(Level) — a typo in RowName returns nullptr.",
        "snippetTitle": "Look up a character MaxHealth stat for Level 12 from a UCurveTable",
        "snippet": "if (const FRealCurve* HealthCurve = StatCurveTable->FindCurve(TEXT(\"Hero.MaxHealth\"), TEXT(\"InitStats\")))\n{\n    const float MaxHP = HealthCurve->Eval(static_cast<float>(CharacterLevel));\n}"
      },
      {
        "name": "GetRowMap",
        "signature": "const TMap<FName, FRealCurve*>& GetRowMap() const",
        "summary": "Returns the full map of RowName -> FRealCurve* for iterating over all curves in the table.",
        "params": [],
        "blueprint": "C++ CurveTable Inspection",
        "gotcha": "Use FindCurve() for single lookups; use GetRowMap() when exporting or validating every row in an editor script.",
        "snippetTitle": "List all stat curve names in a balance CurveTable",
        "snippet": "for (const TPair<FName, FRealCurve*>& Pair : StatCurveTable->GetRowMap())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Stat Curve: %s\"), *Pair.Key.ToString());\n}"
      },
      {
        "name": "CreateTableFromCSVString",
        "signature": "TArray<FString> CreateTableFromCSVString(const FString& InString, ERichCurveInterpMode InterpMode = RCIM_Linear)",
        "summary": "Populates or updates the CurveTable from a CSV text string (returning any import error messages).",
        "params": [
          [
            "InString",
            "CSV string with row names in column 0 and X-axis values in the header row."
          ],
          [
            "InterpMode",
            "Linear, Constant, or Cubic interpolation between columns."
          ]
        ],
        "blueprint": "Editor / Live-Tuning Import",
        "gotcha": "Great for hot-reloading balance tables from a local CSV or remote tuning config during playtests.",
        "snippetTitle": "Check for errors when importing a CSV balance string into a CurveTable",
        "snippet": "TArray<FString> Errors = BalanceCurveTable->CreateTableFromCSVString(CsvPayload, RCIM_Linear);\nensureMsgf(Errors.IsEmpty(), TEXT(\"CurveTable import had %d errors\"), Errors.Num());"
      },
      {
        "name": "GetCurveTableMode",
        "signature": "ECurveTableMode GetCurveTableMode() const",
        "summary": "Returns whether this table stores SimpleCurves, RichCurves, or is Empty.",
        "params": [],
        "blueprint": "C++ Helper",
        "gotcha": "FRealCurve is the common base of both FSimpleCurve and FRichCurve, so FindCurve()->Eval() works seamlessly in either mode.",
        "snippetTitle": "Check whether a CurveTable has been populated",
        "snippet": "const bool bHasCurves = BalanceCurveTable->GetCurveTableMode() != ECurveTableMode::Empty;"
      }
    ]
  },
  {
    "name": "FStreamableManager",
    "category": "Assets, Curves & Editor Utilities",
    "categoryId": "assets-editor",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/StreamableManager.h",
    "kind": "C++ struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Low-level asynchronous asset streamer — loads TSoftObjectPtr / FSoftObjectPath assets on background threads without causing frame hitches.",
    "overview": "FStreamableManager powers Unreal's async asset loading (accessible globally via UAssetManager::GetStreamableManager()). Instead of calling LoadSynchronous() on the game thread and freezing the frame, pass one or more FSoftObjectPath entries to RequestAsyncLoad() with a callback delegate and hold the returned TSharedPtr<FStreamableHandle> while you need those assets pinned in memory.",
    "whenToUse": "Use FStreamableManager (via UAssetManager::GetStreamableManager()) whenever you stream soft-referenced meshes, textures, sounds, or Blueprint classes at runtime without hitching.",
    "properties": [
      {
        "name": "FStreamableHandle",
        "type": "TSharedPtr<FStreamableHandle>",
        "desc": "Handle returned by RequestAsyncLoad() that keeps loaded assets referenced until released or canceled."
      }
    ],
    "lifecycle": [
      {
        "name": "UAssetManager::GetStreamableManager()",
        "desc": "Returns the engine-wide singleton FStreamableManager — you rarely need to instantiate your own."
      }
    ],
    "functions": [
      {
        "name": "RequestAsyncLoad",
        "signature": "TSharedPtr<FStreamableHandle> RequestAsyncLoad(const FSoftObjectPath& TargetToStream, FStreamableDelegate DelegateToCall = FStreamableDelegate(), TAsyncLoadPriority Priority = DefaultAsyncLoadPriority, bool bManageActiveHandle = false)",
        "summary": "Streams one or more soft-referenced assets asynchronously and invokes your callback delegate once every asset is ready in memory.",
        "params": [
          [
            "TargetToStream",
            "FSoftObjectPath (or TArray<FSoftObjectPath>) from MySoftPtr.ToSoftObjectPath()."
          ],
          [
            "DelegateToCall",
            "Callback fired on the game thread once loading finishes."
          ],
          [
            "Priority",
            "Async load priority (higher values load sooner)."
          ],
          [
            "bManageActiveHandle",
            "If true, manager keeps handle alive until explicitly released; if false, store the returned TSharedPtr yourself."
          ]
        ],
        "blueprint": "Async Load Asset",
        "gotcha": "If you discard the returned TSharedPtr<FStreamableHandle> (and bManageActiveHandle is false), Unreal may immediately garbage-collect the loaded asset!",
        "snippetTitle": "Asynchronously stream a soft-referenced weapon mesh without hitching",
        "snippet": "FStreamableManager& Streamable = UAssetManager::GetStreamableManager();\nWeaponLoadHandle = Streamable.RequestAsyncLoad(\n    WeaponMeshSoftPtr.ToSoftObjectPath(),\n    FStreamableDelegate::CreateWeakLambda(this, [this]()\n    {\n        if (USkeletalMesh* LoadedMesh = WeaponMeshSoftPtr.Get())\n        {\n            WeaponMeshComp->SetSkeletalMesh(LoadedMesh);\n        }\n    })\n);"
      },
      {
        "name": "LoadSynchronous",
        "signature": "UObject* LoadSynchronous(const FSoftObjectPath& Target, bool bManageActiveHandle = false)",
        "summary": "Blocks the game thread until the target asset finishes loading and returns it immediately.",
        "params": [
          [
            "Target",
            "FSoftObjectPath of the asset to load."
          ],
          [
            "bManageActiveHandle",
            "Whether the manager should retain an internal handle."
          ]
        ],
        "blueprint": "Load Asset Blocking",
        "gotcha": "Only use LoadSynchronous() during loading screens, editor tools, or tiny fallbacks — calling it during active gameplay causes visible frame stutters.",
        "snippetTitle": "Synchronously load a fallback icon during a loading screen",
        "snippet": "UTexture2D* Icon = UAssetManager::GetStreamableManager().LoadSynchronous<UTexture2D>(FallbackIconSoftPtr);"
      },
      {
        "name": "IsAsyncLoadComplete",
        "signature": "bool IsAsyncLoadComplete(const FSoftObjectPath& Target) const",
        "summary": "Returns true if the specified soft object path is already loaded in memory.",
        "params": [
          [
            "Target",
            "FSoftObjectPath to check."
          ]
        ],
        "blueprint": "C++ Streaming Check",
        "gotcha": "For a single TSoftObjectPtr, calling MySoftPtr.IsValid() (which checks if already loaded) is even faster.",
        "snippetTitle": "Check if a cutscene asset is already resident before starting",
        "snippet": "const bool bLoaded = UAssetManager::GetStreamableManager().IsAsyncLoadComplete(CutsceneSoftPtr.ToSoftObjectPath());"
      },
      {
        "name": "Unload",
        "signature": "void Unload(const FSoftObjectPath& Target)",
        "summary": "Releases any internally managed handles for Target so garbage collection can reclaim its memory.",
        "params": [
          [
            "Target",
            "FSoftObjectPath to unload."
          ]
        ],
        "blueprint": "C++ Streaming Cleanup",
        "gotcha": "If you stored your own TSharedPtr<FStreamableHandle>, simply call Handle->ReleaseHandle() and Handle.Reset() when done.",
        "snippetTitle": "Release an async load handle when unequipping a heavy cosmetic",
        "snippet": "if (WeaponLoadHandle.IsValid())\n{\n    WeaponLoadHandle->ReleaseHandle();\n    WeaponLoadHandle.Reset();\n}"
      }
    ]
  },
  {
    "name": "UEditorUtilityWidget",
    "category": "Assets, Curves & Editor Utilities",
    "categoryId": "assets-editor",
    "accent": "pink",
    "module": "Blutility",
    "buildCs": "Blutility",
    "include": "EditorUtilityWidget.h",
    "kind": "UUserWidget subclass (Editor)",
    "inherits": [
      "UUserWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Lets you build dockable Unreal Editor tool panels using familiar UMG Designer widgets, Blueprints, or C++ — no hand-coded Slate boilerplate required.",
    "overview": "UEditorUtilityWidget brings UMG directly into the Unreal Editor UI. Build custom level-design palettes, batch asset renamers, PCG/Lighting validators, or screenshot capture panels by subclassing UEditorUtilityWidget in an Editor-only module (adding \"Blutility\" and \"UMG\" to your Editor module Build.cs).",
    "whenToUse": "Use UEditorUtilityWidget whenever your team needs an internal Unreal Editor tool panel with buttons, lists, and inputs that can be built in minutes instead of writing raw Slate.",
    "properties": [
      {
        "name": "bAlwaysReregisterWithWindowsMenu",
        "type": "bool",
        "desc": "Keeps the tool accessible from the Editor Window menu."
      },
      {
        "name": "bAutoRunDefaultAction",
        "type": "bool",
        "desc": "Automatically runs the widget's Run() event when opened."
      }
    ],
    "lifecycle": [
      {
        "name": "Run()",
        "desc": "BlueprintImplementableEvent invoked when the Editor Utility Widget is launched."
      }
    ],
    "functions": [
      {
        "name": "Run",
        "signature": "void Run()",
        "summary": "Entry-point event invoked when a user right-clicks the Editor Utility Widget asset and selects \"Run Editor Utility Widget\".",
        "params": [],
        "blueprint": "Event Run",
        "gotcha": "Keep UEditorUtilityWidget C++ subclasses inside an Editor-only module (Type: \"Editor\" in .uproject) so they never break packaged game builds!",
        "snippetTitle": "Create a C++ base class for an Editor Utility Widget tool panel",
        "snippet": "UCLASS()\nclass UMyLevelAuditWidget : public UEditorUtilityWidget\n{\n    GENERATED_BODY()\npublic:\n    UFUNCTION(BlueprintCallable, Category=\"Audit\")\n    int32 FixUnassignedMaterials();\n};"
      },
      {
        "name": "GetTabDisplayName",
        "signature": "FText GetTabDisplayName() const",
        "summary": "Returns the custom display title shown on the dockable Unreal Editor tab.",
        "params": [],
        "blueprint": "Get Tab Display Name",
        "gotcha": "Set TabDisplayName in Class Defaults so artists see a friendly title like \"Mesh LOD Auditor\" instead of \"EUW_MeshAudit_C\".",
        "snippetTitle": "Log the friendly tab name of an Editor Utility Widget",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Opened tool tab: %s\"), *GetTabDisplayName().ToString());"
      },
      {
        "name": "SetTabDisplayName",
        "signature": "void SetTabDisplayName(const FText& InTabDisplayName)",
        "summary": "Updates the Editor Utility Widget tab title dynamically.",
        "params": [
          [
            "InTabDisplayName",
            "Localized FText title for the editor tab."
          ]
        ],
        "blueprint": "Set Tab Display Name",
        "gotcha": "Changes apply cleanly when the tab is spawned or refreshed by UEditorUtilitySubsystem.",
        "snippetTitle": "Spawn an Editor Utility Widget tab from C++ via UEditorUtilitySubsystem",
        "snippet": "if (UEditorUtilitySubsystem* EUSub = GEditor->GetEditorSubsystem<UEditorUtilitySubsystem>())\n{\n    EUSub->SpawnAndRegisterTab(MyUtilityWidgetBlueprint);\n}"
      },
      {
        "name": "NativeConstruct",
        "signature": "virtual void NativeConstruct() override",
        "summary": "Standard UMG construct lifecycle hook where you bind editor buttons and populate tool lists.",
        "params": [],
        "blueprint": "Event Construct",
        "gotcha": "Because Editor Utility Widgets run inside the Editor (not PIE), use GEditor->GetEditorSubsystem<...>() instead of GetWorld()->GetSubsystem<...>() for asset/actor tools.",
        "snippetTitle": "Fetch UEditorAssetSubsystem inside an Editor Utility Widget",
        "snippet": "if (UEditorAssetSubsystem* AssetSub = GEditor->GetEditorSubsystem<UEditorAssetSubsystem>())\n{\n    TArray<FString> Assets = AssetSub->ListAssets(TEXT(\"/Game/Characters\"), /*bRecursive=*/true);\n}"
      }
    ]
  },
  {
    "name": "UEditorAssetSubsystem",
    "category": "Assets, Curves & Editor Utilities",
    "categoryId": "assets-editor",
    "accent": "pink",
    "module": "UnrealEd",
    "buildCs": "UnrealEd",
    "include": "Subsystems/EditorAssetSubsystem.h",
    "kind": "UEditorSubsystem class (Editor)",
    "inherits": [
      "UEditorSubsystem",
      "UDynamicSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Modern Editor subsystem for scripting Content Browser operations — listing, loading, duplicating, renaming, checking out, and saving assets in C++, Blueprint, or Python.",
    "overview": "UEditorAssetSubsystem replaces legacy UEditorAssetLibrary static calls with a clean Editor Subsystem API. Use it inside Editor Utility Widgets, Commandlets, or Python automation scripts to batch-process thousands of assets, enforce naming conventions, and save modified packages cleanly. Add \"UnrealEd\" to your Editor module Build.cs.",
    "whenToUse": "Use UEditorAssetSubsystem for automated asset pipelines, batch renaming/migrating, texture/mesh validation tools, and custom Editor Utility Widgets.",
    "properties": [
      {
        "name": "OnExtractAssetFromFile",
        "type": "FOnExtractAssetFromFile",
        "desc": "Allows custom editor tools to hook asset extraction workflows."
      }
    ],
    "lifecycle": [
      {
        "name": "GEditor->GetEditorSubsystem<UEditorAssetSubsystem>()",
        "desc": "Retrieves the singleton Editor Asset Subsystem in any Editor C++ module."
      }
    ],
    "functions": [
      {
        "name": "ListAssets",
        "signature": "TArray<FString> ListAssets(const FString& DirectoryPath, bool bRecursive = true, bool bIncludeFolder = false)",
        "summary": "Returns Content Browser asset paths under DirectoryPath (e.g. \"/Game/Props\") without loading them into memory.",
        "params": [
          [
            "DirectoryPath",
            "Virtual content path starting with /Game/ or /PluginName/."
          ],
          [
            "bRecursive",
            "If true, walks all nested subfolders."
          ],
          [
            "bIncludeFolder",
            "If true, also includes subfolder paths in the result."
          ]
        ],
        "blueprint": "List Assets",
        "gotcha": "ListAssets() queries the fast Asset Registry without loading assets — filter paths first before calling LoadAsset() so huge projects stay snappy.",
        "snippetTitle": "List all assets under /Game/Weapons in an Editor tool",
        "snippet": "UEditorAssetSubsystem* AssetSub = GEditor->GetEditorSubsystem<UEditorAssetSubsystem>();\nconst TArray<FString> WeaponPaths = AssetSub->ListAssets(TEXT(\"/Game/Weapons\"), /*bRecursive=*/true);"
      },
      {
        "name": "LoadAsset",
        "signature": "UObject* LoadAsset(const FString& AssetPath)",
        "summary": "Loads and returns the UObject asset at AssetPath so your tool can inspect or modify its properties.",
        "params": [
          [
            "AssetPath",
            "Full Content Browser asset path (e.g., TEXT(\"/Game/Weapons/DA_Rifle\"))."
          ]
        ],
        "blueprint": "Load Asset",
        "gotcha": "Call Asset->Modify() before editing properties and SaveLoadedAsset(Asset) afterward so changes persist to disk.",
        "snippetTitle": "Load a Static Mesh asset, tweak a property, and save it",
        "snippet": "if (UObject* Obj = AssetSub->LoadAsset(AssetPath))\n{\n    Obj->Modify();\n    // ... edit properties ...\n    AssetSub->SaveLoadedAsset(Obj, /*bOnlyIfIsDirty=*/true);\n}"
      },
      {
        "name": "RenameAsset",
        "signature": "bool RenameAsset(const FString& SourceAssetPath, const FString& DestinationAssetPath)",
        "summary": "Renames or moves an asset cleanly while automatically creating/fixing Unreal asset redirectors.",
        "params": [
          [
            "SourceAssetPath",
            "Current asset path."
          ],
          [
            "DestinationAssetPath",
            "Target path and new asset name."
          ]
        ],
        "blueprint": "Rename Asset",
        "gotcha": "Always use RenameAsset() instead of OS file renames so Blueprint and Level references never break.",
        "snippetTitle": "Batch-prefix a texture asset with T_ cleanly",
        "snippet": "AssetSub->RenameAsset(TEXT(\"/Game/Textures/BrickWall\"), TEXT(\"/Game/Textures/T_BrickWall\"));"
      },
      {
        "name": "SaveDirectory",
        "signature": "bool SaveDirectory(const FString& DirectoryPath, bool bOnlyIfIsDirty = true, bool bRecursive = true)",
        "summary": "Saves all modified (dirty) packages inside DirectoryPath in a single batch operation.",
        "params": [
          [
            "DirectoryPath",
            "Content Browser directory to save (e.g., TEXT(\"/Game/Weapons\"))."
          ],
          [
            "bOnlyIfIsDirty",
            "When true, skips unmodified assets for speed."
          ],
          [
            "bRecursive",
            "Whether to save subdirectories too."
          ]
        ],
        "blueprint": "Save Directory",
        "gotcha": "Wrap batch edits inside a FScopedSlowTask progress dialog when processing hundreds of assets so the editor gives clear feedback.",
        "snippetTitle": "Save all dirty assets under /Game/Weapons after a batch update",
        "snippet": "AssetSub->SaveDirectory(TEXT(\"/Game/Weapons\"), /*bOnlyIfIsDirty=*/true, /*bRecursive=*/true);"
      }
    ]
  }
];
