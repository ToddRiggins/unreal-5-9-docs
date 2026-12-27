// Wave 7 — Editor Subsystems, Asset Registry & Validation (8 classes)
export const EDITOR_ASSETS_VALIDATION = [
  {
    "name": "UEditorActorSubsystem",
    "category": "Editor Subsystems, Asset Registry & Validation",
    "categoryId": "editor-assets-validation",
    "accent": "pink",
    "module": "UnrealEd",
    "buildCs": "UnrealEd",
    "include": "Subsystems/EditorActorSubsystem.h",
    "kind": "UEditorSubsystem class",
    "inherits": [
      "UEditorSubsystem",
      "UDynamicSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Official UE 5 Editor subsystem for querying, selecting, spawning, duplicating, and deleting actors in the Level Editor.",
    "overview": "UEditorActorSubsystem replaces the older deprecated UEditorLevelLibrary actor functions. Accessed via GEditor->GetEditorSubsystem<UEditorActorSubsystem>(), it gives editor C++ tools, Editor Utility Widgets, and Python scripts clean, undo-aware control over every actor in the currently open level.",
    "whenToUse": "Use UEditorActorSubsystem in Editor plugins, Editor Utility Widgets, and level-auditing tools that inspect, select, spawn, or batch-fix actors in the Level Editor.",
    "properties": [],
    "lifecycle": [
      {
        "name": "GEditor->GetEditorSubsystem<UEditorActorSubsystem>()",
        "desc": "Retrieves the active subsystem instance inside editor-only code."
      }
    ],
    "functions": [
      {
        "name": "GetAllLevelActors",
        "signature": "TArray<AActor*> GetAllLevelActors()",
        "summary": "Returns an array of all actors currently loaded in the Level Editor world.",
        "params": [],
        "blueprint": "Get All Level Actors",
        "gotcha": "Wrap editor subsystem code in #if WITH_EDITOR or place it in an Editor-type module so packaged game builds never depend on UnrealEd.",
        "snippetTitle": "Audit all actors in the open level for missing tags",
        "snippet": "#if WITH_EDITOR\nif (UEditorActorSubsystem* ActorSub = GEditor->GetEditorSubsystem<UEditorActorSubsystem>())\n{\n    for (AActor* Actor : ActorSub->GetAllLevelActors())\n    {\n        if (Actor && Actor->Tags.IsEmpty())\n        {\n            UE_LOG(LogTemp, Warning, TEXT(\"Untagged actor: %s\"), *Actor->GetActorLabel());\n        }\n    }\n}\n#endif"
      },
      {
        "name": "GetSelectedLevelActors",
        "signature": "TArray<AActor*> GetSelectedLevelActors()",
        "summary": "Returns every actor currently selected by the user in the Level Editor viewport or Outliner.",
        "params": [],
        "blueprint": "Get Selected Level Actors",
        "gotcha": "Wrap batch edits on selected actors inside an FScopedTransaction so the level designer can press Ctrl+Z to undo your tool's changes cleanly.",
        "snippetTitle": "Snap all selected level actors to a 50 cm grid with Undo support",
        "snippet": "if (UEditorActorSubsystem* ActorSub = GEditor->GetEditorSubsystem<UEditorActorSubsystem>())\n{\n    const FScopedTransaction Tx(LOCTEXT(\"SnapGrid\", \"Snap Selected Actors to Grid\"));\n    for (AActor* Actor : ActorSub->GetSelectedLevelActors())\n    {\n        Actor->Modify();\n        Actor->SetActorLocation(Actor->GetActorLocation().GridSnap(50.f));\n    }\n}"
      },
      {
        "name": "SpawnActorFromClass",
        "signature": "AActor* SpawnActorFromClass(TSubclassOf<AActor> ActorClass, FVector Location, FRotator Rotation = FRotator::ZeroRotator, bool bTransient = false)",
        "summary": "Spawns a new actor into the active Level Editor world at the given location and rotation.",
        "params": [
          [
            "ActorClass",
            "AActor subclass to spawn."
          ],
          [
            "Location",
            "World position for the spawned actor."
          ],
          [
            "Rotation",
            "World rotation for the spawned actor."
          ],
          [
            "bTransient",
            "When true, marks the actor transient so it is not saved with the map."
          ]
        ],
        "blueprint": "Spawn Actor from Class (Editor)",
        "gotcha": "Pass bTransient = false for actors you want saved into the level map.",
        "snippetTitle": "Spawn a waypoint actor at the origin from an editor tool",
        "snippet": "if (UEditorActorSubsystem* ActorSub = GEditor->GetEditorSubsystem<UEditorActorSubsystem>())\n{\n    ActorSub->SpawnActorFromClass(AMyWaypoint::StaticClass(), FVector::ZeroVector);\n}"
      },
      {
        "name": "SetSelectedLevelActors",
        "signature": "void SetSelectedLevelActors(const TArray<AActor*>& ActorsToSelect)",
        "summary": "Replaces the current Level Editor viewport selection with the provided list of actors.",
        "params": [
          [
            "ActorsToSelect",
            "Actors to select in the Level Editor."
          ]
        ],
        "blueprint": "Set Selected Level Actors",
        "gotcha": "Great for QA validation tools—select all offending actors automatically so the designer can press F to focus them.",
        "snippetTitle": "Select all broken actors found by a level audit tool",
        "snippet": "if (UEditorActorSubsystem* ActorSub = GEditor->GetEditorSubsystem<UEditorActorSubsystem>())\n{\n    ActorSub->SetSelectedLevelActors(BrokenActors);\n}"
      }
    ]
  },
  {
    "name": "UEditorSubsystem",
    "category": "Editor Subsystems, Asset Registry & Validation",
    "categoryId": "editor-assets-validation",
    "accent": "pink",
    "module": "EditorSubsystem",
    "buildCs": "EditorSubsystem",
    "include": "EditorSubsystem.h",
    "kind": "UDynamicSubsystem class",
    "inherits": [
      "UDynamicSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [
      "UEditorActorSubsystem",
      "UEditorAssetSubsystem",
      "UAssetEditorSubsystem",
      "UEditorValidatorSubsystem"
    ],
    "oneLiner": "Base class for custom editor-lifetime singletons that initialize automatically when the Unreal Editor boots and are Blueprint/Python accessible.",
    "overview": "UEditorSubsystem gives tool programmers a clean, managed singleton that lives for the entire Unreal Editor session. Any C++ subclass is automatically instantiated on editor startup, exposed to Editor Utility Widgets and Python, and torn down cleanly on shutdown—no manual module globals required.",
    "whenToUse": "Subclass UEditorSubsystem whenever you build project-specific editor tools, level-design helpers, asset pipelines, or custom validation dashboards.",
    "properties": [],
    "lifecycle": [
      {
        "name": "Initialize(FSubsystemCollectionBase&)",
        "desc": "Runs once when the Unreal Editor starts; register delegates or initialize tool state here."
      },
      {
        "name": "Deinitialize()",
        "desc": "Runs when the Unreal Editor closes; unbind editor delegates cleanly here."
      }
    ],
    "functions": [
      {
        "name": "Initialize",
        "signature": "virtual void Initialize(FSubsystemCollectionBase& Collection) override",
        "summary": "Called automatically when the Editor boots so your subsystem can bind delegates and declare subsystem dependencies.",
        "params": [
          [
            "Collection",
            "Subsystem collection used to call InitializeDependency<OtherSub>() if needed."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Call Collection.InitializeDependency<UEditorAssetSubsystem>() if your Initialize() relies on another editor subsystem already being ready.",
        "snippetTitle": "Bind an asset-saved hook inside a custom UEditorSubsystem",
        "snippet": "void UMyPipelineSubsystem::Initialize(FSubsystemCollectionBase& Collection)\n{\n    Super::Initialize(Collection);\n    PostSaveHandle = UPackage::PackageSavedWithContextEvent.AddUObject(this, &UMyPipelineSubsystem::OnPackageSaved);\n}"
      },
      {
        "name": "Deinitialize",
        "signature": "virtual void Deinitialize() override",
        "summary": "Called automatically before the Editor shuts down so you can unbind delegates and release handles.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Always remove every delegate handle added in Initialize() to avoid crashes during editor exit or hot reload.",
        "snippetTitle": "Unbind editor delegates cleanly on shutdown",
        "snippet": "void UMyPipelineSubsystem::Deinitialize()\n{\n    UPackage::PackageSavedWithContextEvent.Remove(PostSaveHandle);\n    Super::Deinitialize();\n}"
      },
      {
        "name": "ShouldCreateSubsystem",
        "signature": "virtual bool ShouldCreateSubsystem(UObject* Outer) const override",
        "summary": "Controls whether this editor subsystem should be instantiated (for example, skipping commandlets).",
        "params": [
          [
            "Outer",
            "Owning UEditorEngine instance."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Return !IsRunningCommandlet() if your subsystem registers interactive Slate UI that should not run during headless cooker builds.",
        "snippetTitle": "Skip creating an interactive UI subsystem during headless commandlets",
        "snippet": "bool UMyToolbarSubsystem::ShouldCreateSubsystem(UObject* Outer) const\n{\n    return !IsRunningCommandlet() && Super::ShouldCreateSubsystem(Outer);\n}"
      },
      {
        "name": "GEditor->GetEditorSubsystem<T>() (usage)",
        "signature": "template <typename TSubsystemClass> TSubsystemClass* UEditorEngine::GetEditorSubsystem()",
        "summary": "Retrieves the live singleton instance of your custom UEditorSubsystem from anywhere in editor code.",
        "params": [],
        "blueprint": "Get Editor Subsystem",
        "gotcha": "Always verify GEditor != nullptr before calling GetEditorSubsystem() in code that might run during early engine startup.",
        "snippetTitle": "Access a custom project UEditorSubsystem from a Slate button",
        "snippet": "if (GEditor)\n{\n    if (UMyPipelineSubsystem* Pipe = GEditor->GetEditorSubsystem<UMyPipelineSubsystem>())\n    {\n        Pipe->RunAssetAudit();\n    }\n}"
      }
    ]
  },
  {
    "name": "UAssetEditorSubsystem",
    "category": "Editor Subsystems, Asset Registry & Validation",
    "categoryId": "editor-assets-validation",
    "accent": "pink",
    "module": "UnrealEd",
    "buildCs": "UnrealEd",
    "include": "Subsystems/AssetEditorSubsystem.h",
    "kind": "UEditorSubsystem class",
    "inherits": [
      "UEditorSubsystem",
      "UDynamicSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Editor subsystem for programmatically opening, focusing, inspecting, and closing Asset Editor windows (Blueprints, Materials, DataTables, Meshes).",
    "overview": "UAssetEditorSubsystem lets editor tools open any UObject asset directly in its dedicated Asset Editor tab, query which assets are currently open, or close open editors before running batch asset migrations.",
    "whenToUse": "Use UAssetEditorSubsystem in custom validation dashboards, search tools, and automation scripts that jump designers straight to an asset's editor window.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OpenEditorForAsset(UObject*)",
        "desc": "Opens or focuses the dedicated editor tab for the given asset."
      },
      {
        "name": "CloseAllEditorsForAsset(UObject*)",
        "desc": "Closes all open editor tabs referencing an asset."
      }
    ],
    "functions": [
      {
        "name": "OpenEditorForAsset",
        "signature": "bool OpenEditorForAsset(UObject* Asset, EAssetTypeActivationOpenedMethod OpenedMethod = EAssetTypeActivationOpenedMethod::Edit)",
        "summary": "Opens (or brings to front) the Asset Editor window for the specified asset.",
        "params": [
          [
            "Asset",
            "Loaded UObject asset to open."
          ],
          [
            "OpenedMethod",
            "Edit or View activation mode."
          ]
        ],
        "blueprint": "Open Editor for Assets",
        "gotcha": "Check the return value—assets without a registered editor toolkit return false.",
        "snippetTitle": "Jump a designer straight to an asset flagged by a QA tool",
        "snippet": "if (UAssetEditorSubsystem* AssetEd = GEditor->GetEditorSubsystem<UAssetEditorSubsystem>())\n{\n    AssetEd->OpenEditorForAsset(FlaggedDataAsset);\n}"
      },
      {
        "name": "GetAllEditedAssets",
        "signature": "TArray<UObject*> GetAllEditedAssets()",
        "summary": "Returns every asset currently open in an Asset Editor tab.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Useful for checking whether a designer currently has a DataTable or Material open before modifying it programmatically.",
        "snippetTitle": "List all assets currently open in Asset Editor tabs",
        "snippet": "if (UAssetEditorSubsystem* AssetEd = GEditor->GetEditorSubsystem<UAssetEditorSubsystem>())\n{\n    for (UObject* OpenAsset : AssetEd->GetAllEditedAssets())\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Open asset: %s\"), *OpenAsset->GetPathName());\n    }\n}"
      },
      {
        "name": "CloseAllEditorsForAsset",
        "signature": "int32 CloseAllEditorsForAsset(UObject* Asset)",
        "summary": "Closes every open editor window for the given asset and returns how many editors were closed.",
        "params": [
          [
            "Asset",
            "Asset whose open editor tabs should close."
          ]
        ],
        "blueprint": "Close All Editors for Asset",
        "gotcha": "Call CloseAllEditorsForAsset before deleting or force-reimporting an asset in an automation script to prevent stale tab crashes.",
        "snippetTitle": "Close open editors before deleting a deprecated asset",
        "snippet": "if (UAssetEditorSubsystem* AssetEd = GEditor->GetEditorSubsystem<UAssetEditorSubsystem>())\n{\n    AssetEd->CloseAllEditorsForAsset(OldAsset);\n}"
      },
      {
        "name": "OnAssetEditorOpened",
        "signature": "FAssetEditorOpenEvent& OnAssetEditorOpened()",
        "summary": "Delegate broadcast whenever any Asset Editor opens, passing the edited UObject.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Bind in your UEditorSubsystem::Initialize() and unbind in Deinitialize() to inject custom project checks when designers open specific assets.",
        "snippetTitle": "React whenever a designer opens a weapon DataAsset",
        "snippet": "AssetEd->OnAssetEditorOpened().AddLambda([](UObject* Asset)\n{\n    if (Asset && Asset->IsA<UWeaponDataAsset>())\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Opened weapon asset: %s\"), *Asset->GetName());\n    }\n});"
      }
    ]
  },
  {
    "name": "UAssetRegistryHelpers",
    "category": "Editor Subsystems, Asset Registry & Validation",
    "categoryId": "editor-assets-validation",
    "accent": "pink",
    "module": "AssetRegistry",
    "buildCs": "AssetRegistry",
    "include": "AssetRegistry/AssetRegistryHelpers.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Blueprint-friendly static helper library for querying the Asset Registry, resolving FAssetData entries, and reading asset metadata tags without loading assets.",
    "overview": "UAssetRegistryHelpers provides clean static functions for working with FAssetData structs—letting both C++ and Blueprints inspect asset paths, check if an asset is already loaded, read indexed metadata tags, or load an asset on demand.",
    "whenToUse": "Use UAssetRegistryHelpers alongside IAssetRegistry when inspecting FAssetData results cleanly without forcing full asset loads.",
    "properties": [],
    "lifecycle": [
      {
        "name": "GetAssetRegistry()",
        "desc": "Returns a Blueprint-compatible TScriptInterface<IAssetRegistry>."
      }
    ],
    "functions": [
      {
        "name": "GetAssetRegistry",
        "signature": "static TScriptInterface<IAssetRegistry> GetAssetRegistry()",
        "summary": "Returns the engine's global Asset Registry interface.",
        "params": [],
        "blueprint": "Get Asset Registry",
        "gotcha": "In pure C++, IAssetRegistry::Get() or FAssetRegistryModule::Get() is even shorter and avoids TScriptInterface overhead.",
        "snippetTitle": "Access the Asset Registry via UAssetRegistryHelpers",
        "snippet": "TScriptInterface<IAssetRegistry> Registry = UAssetRegistryHelpers::GetAssetRegistry();"
      },
      {
        "name": "GetAsset",
        "signature": "static UObject* GetAsset(const FAssetData& InAssetData)",
        "summary": "Synchronously loads (if needed) and returns the UObject represented by an FAssetData entry.",
        "params": [
          [
            "InAssetData",
            "Asset Registry descriptor to resolve."
          ]
        ],
        "blueprint": "Get Asset",
        "gotcha": "GetAsset() performs a synchronous load if the asset is not in memory—avoid calling it in a loop over hundreds of assets during gameplay; use UAssetManager or FStreamableManager instead.",
        "snippetTitle": "Load a single selected FAssetData entry in an editor tool",
        "snippet": "if (UObject* LoadedObj = UAssetRegistryHelpers::GetAsset(FoundAssetData))\n{\n    ProcessLoadedAsset(LoadedObj);\n}"
      },
      {
        "name": "GetTagValue",
        "signature": "static bool GetTagValue(const FAssetData& InAssetData, const FName& InTagName, FString& OutTagValue)",
        "summary": "Reads an indexed AssetRegistrySearchable UPROPERTY metadata tag directly from FAssetData without loading the asset from disk.",
        "params": [
          [
            "InAssetData",
            "Asset Registry entry to query."
          ],
          [
            "InTagName",
            "Property FName marked with UPROPERTY(AssetRegistrySearchable)."
          ],
          [
            "OutTagValue",
            "Receives the stringified tag value if present."
          ]
        ],
        "blueprint": "Get Tag Value",
        "gotcha": "Mark key metadata fields (like Rarity, LevelName, or ItemCategory) with UPROPERTY(AssetRegistrySearchable) so menus can filter thousands of items with zero asset loads.",
        "snippetTitle": "Read an item's Rarity tag without loading the DataAsset",
        "snippet": "FString RarityStr;\nif (UAssetRegistryHelpers::GetTagValue(ItemAssetData, FName(TEXT(\"Rarity\")), RarityStr))\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Item %s rarity: %s\"), *ItemAssetData.AssetName.ToString(), *RarityStr);\n}"
      },
      {
        "name": "IsAssetLoaded",
        "signature": "static bool IsAssetLoaded(const FAssetData& InAssetData)",
        "summary": "Returns true if the asset referenced by InAssetData is already resident in memory.",
        "params": [
          [
            "InAssetData",
            "Asset Registry entry to check."
          ]
        ],
        "blueprint": "Is Asset Loaded",
        "gotcha": "Check IsAssetLoaded() in memory-profiling tools to audit which assets are unintentionally held in RAM.",
        "snippetTitle": "Skip unloaded assets during a quick in-memory audit",
        "snippet": "if (UAssetRegistryHelpers::IsAssetLoaded(AssetData))\n{\n    AuditLoadedObject(AssetData.GetAsset());\n}"
      }
    ]
  },
  {
    "name": "IAssetRegistry",
    "category": "Editor Subsystems, Asset Registry & Validation",
    "categoryId": "editor-assets-validation",
    "accent": "pink",
    "module": "AssetRegistry",
    "buildCs": "AssetRegistry",
    "include": "AssetRegistry/IAssetRegistry.h",
    "kind": "Interface",
    "inherits": [],
    "children": [],
    "oneLiner": "High-speed C++ query interface over every asset in the project (and cooked pak files) without loading assets into memory.",
    "overview": "IAssetRegistry maintains an indexed database of every asset's path, class, dependencies, and AssetRegistrySearchable tags. Both runtime games (for discovering maps, mods, or character skins) and editor tools rely on IAssetRegistry::GetAssets(FARFilter) to search thousands of assets in under a millisecond.",
    "whenToUse": "Use IAssetRegistry whenever you need to discover assets by folder, class, or tag without paying the memory cost of loading them.",
    "properties": [],
    "lifecycle": [
      {
        "name": "IAssetRegistry::Get()",
        "desc": "Returns a pointer to the singleton Asset Registry (available in both Editor and Runtime)."
      }
    ],
    "functions": [
      {
        "name": "GetAssets",
        "signature": "virtual bool GetAssets(const FARFilter& Filter, TArray<FAssetData>& OutAssetData, bool bSkipARFilteredAssets = true) const",
        "summary": "Queries all assets matching an FARFilter (class paths, folder paths, tags, recursive flags) without loading them.",
        "params": [
          [
            "Filter",
            "FARFilter specifying PackagePaths, ClassPaths, and bRecursivePaths."
          ],
          [
            "OutAssetData",
            "Output array populated with matching FAssetData descriptors."
          ],
          [
            "bSkipARFilteredAssets",
            "When true, respects project Asset Registry exclusion rules."
          ]
        ],
        "blueprint": "Get Assets",
        "gotcha": "Use ClassPaths.Add(UMyClass::StaticClass()->GetClassPathName()) in UE 5.9 (replaces deprecated FName ClassNames).",
        "snippetTitle": "Find every UWeaponDataAsset under /Game/Items without loading them",
        "snippet": "IAssetRegistry& AR = IAssetRegistry::GetChecked();\nFARFilter Filter;\nFilter.PackagePaths.Add(FName(TEXT(\"/Game/Items\")));\nFilter.bRecursivePaths = true;\nFilter.ClassPaths.Add(UWeaponDataAsset::StaticClass()->GetClassPathName());\nFilter.bRecursiveClasses = true;\n\nTArray<FAssetData> FoundWeapons;\nAR.GetAssets(Filter, FoundWeapons);"
      },
      {
        "name": "GetAssetsByPath",
        "signature": "virtual bool GetAssetsByPath(FName PackagePath, TArray<FAssetData>& OutAssetData, bool bRecursive = false, bool bIncludeOnlyOnDiskAssets = false) const",
        "summary": "Lists all assets located inside a specific Content folder path.",
        "params": [
          [
            "PackagePath",
            "Long package folder path such as /Game/Maps."
          ],
          [
            "OutAssetData",
            "Output array of FAssetData entries."
          ],
          [
            "bRecursive",
            "When true, searches subfolders recursively."
          ]
        ],
        "blueprint": "Get Assets by Path",
        "gotcha": "Always pass clean package paths without a trailing slash (e.g., /Game/Maps, not /Game/Maps/).",
        "snippetTitle": "Discover all playable maps inside /Game/Maps",
        "snippet": "TArray<FAssetData> MapAssets;\nIAssetRegistry::GetChecked().GetAssetsByPath(FName(TEXT(\"/Game/Maps\")), MapAssets, true);"
      },
      {
        "name": "GetDependencies",
        "signature": "virtual bool GetDependencies(FName PackageName, TArray<FName>& OutDependencies, UE::AssetRegistry::EDependencyCategory Category = UE::AssetRegistry::EDependencyCategory::Package) const",
        "summary": "Returns every package that a given asset directly references—essential for auditing memory bloat and hard-reference chains.",
        "params": [
          [
            "PackageName",
            "Package FName such as /Game/Characters/BP_Hero."
          ],
          [
            "OutDependencies",
            "Output array of referenced package names."
          ]
        ],
        "blueprint": "Get Dependencies",
        "gotcha": "Use GetDependencies() in automated CI validators to catch accidental hard references from UI widgets to huge level assets.",
        "snippetTitle": "Audit direct package dependencies of a player Blueprint",
        "snippet": "TArray<FName> Deps;\nIAssetRegistry::GetChecked().GetDependencies(FName(TEXT(\"/Game/Characters/BP_Hero\")), Deps);"
      },
      {
        "name": "IsLoadingAssets",
        "signature": "virtual bool IsLoadingAssets() const",
        "summary": "Returns true while the Asset Registry is still performing its initial background disk scan in the Editor.",
        "params": [],
        "blueprint": "Is Loading Assets",
        "gotcha": "In early editor startup hooks, bind OnFilesLoaded() if IsLoadingAssets() is true so your query does not return partial results.",
        "snippetTitle": "Wait for Asset Registry discovery before running an editor scan",
        "snippet": "IAssetRegistry& AR = IAssetRegistry::GetChecked();\nif (AR.IsLoadingAssets())\n{\n    AR.OnFilesLoaded().AddUObject(this, &UMyTool::RunScan);\n}\nelse\n{\n    RunScan();\n}"
      }
    ]
  },
  {
    "name": "UObjectLibrary",
    "category": "Editor Subsystems, Asset Registry & Validation",
    "categoryId": "editor-assets-validation",
    "accent": "pink",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/ObjectLibrary.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Lightweight batch discovery and loading container that scans Content folders for all assets or Blueprint classes of a specific base UClass.",
    "overview": "UObjectLibrary wraps Asset Registry scanning and optional batch loading into a single object. It is used internally by UAssetManager and is handy when you want to scan a folder for all DataAssets or Blueprint subclasses of a base class (such as all Enemy Blueprints or Ability Blueprints) cleanly.",
    "whenToUse": "Use UObjectLibrary when you need a simple folder-based registry of assets or Blueprint classes, or when building custom scanning on top of UAssetManager.",
    "properties": [],
    "lifecycle": [
      {
        "name": "CreateLibrary(UClass*, bool bHasBlueprintClasses, ...)",
        "desc": "Creates a library configured for either data assets or Blueprint-generated classes."
      },
      {
        "name": "LoadAssetDataFromPath(const FString&)",
        "desc": "Scans a folder via the Asset Registry without loading the assets into memory."
      }
    ],
    "functions": [
      {
        "name": "CreateLibrary",
        "signature": "static UObjectLibrary* CreateLibrary(UClass* InBaseClass, bool bInHasBlueprintClasses, bool bInUseWeak)",
        "summary": "Creates a new UObjectLibrary targeting a specific base class.",
        "params": [
          [
            "InBaseClass",
            "Base UClass to filter discovered assets by."
          ],
          [
            "bInHasBlueprintClasses",
            "Set true when scanning for Blueprint subclasses (like AActor or UGameplayAbility BPs)."
          ],
          [
            "bInUseWeak",
            "When true, stores weak references so assets can still be garbage collected."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Keep the returned UObjectLibrary* in a UPROPERTY() or call AddToRoot() temporarily if it persists across frames, or Garbage Collection will collect it.",
        "snippetTitle": "Create an ObjectLibrary to discover all custom GameplayAbility Blueprints",
        "snippet": "AbilityLibrary = UObjectLibrary::CreateLibrary(UGameplayAbility::StaticClass(), true, GIsEditor);\nAbilityLibrary->LoadBlueprintAssetDataFromPath(TEXT(\"/Game/Abilities\"));"
      },
      {
        "name": "LoadAssetDataFromPath",
        "signature": "virtual int32 LoadAssetDataFromPath(const FString& Path)",
        "summary": "Populates the library's FAssetData list from the Asset Registry for a folder without loading assets into memory.",
        "params": [
          [
            "Path",
            "Content folder path such as /Game/Data/Weapons."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Use LoadAssetDataFromPath() instead of LoadAssetsFromPath() whenever you want lazy or async loading via FStreamableManager.",
        "snippetTitle": "Scan weapon DataAssets without immediately loading them",
        "snippet": "UObjectLibrary* Lib = UObjectLibrary::CreateLibrary(UWeaponDataAsset::StaticClass(), false, false);\nconst int32 FoundCount = Lib->LoadAssetDataFromPath(TEXT(\"/Game/Data/Weapons\"));"
      },
      {
        "name": "GetAssetDataList",
        "signature": "void GetAssetDataList(TArray<FAssetData>& OutAssetData) const",
        "summary": "Copies all discovered FAssetData records out of the library for inspection or async loading.",
        "params": [
          [
            "OutAssetData",
            "Output array receiving discovered FAssetData items."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Call LoadAssetDataFromPath() or LoadBlueprintAssetDataFromPath() first, otherwise GetAssetDataList() will be empty.",
        "snippetTitle": "Iterate discovered weapon FAssetData entries from an ObjectLibrary",
        "snippet": "TArray<FAssetData> WeaponData;\nLib->GetAssetDataList(WeaponData);\nfor (const FAssetData& Data : WeaponData)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Discovered weapon: %s\"), *Data.AssetName.ToString());\n}"
      },
      {
        "name": "LoadAssetsFromAssetData",
        "signature": "virtual int32 LoadAssetsFromAssetData()",
        "summary": "Synchronously loads all assets currently listed in the library's FAssetData array.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Only call LoadAssetsFromAssetData() during loading screens or editor tools—never during live gameplay frames.",
        "snippetTitle": "Load all discovered small config DataAssets during startup",
        "snippet": "Lib->LoadAssetsFromAssetData();\nTArray<UWeaponDataAsset*> LoadedWeapons;\nLib->GetObjects<UWeaponDataAsset>(LoadedWeapons);"
      }
    ]
  },
  {
    "name": "UEditorValidatorBase",
    "category": "Editor Subsystems, Asset Registry & Validation",
    "categoryId": "editor-assets-validation",
    "accent": "pink",
    "module": "DataValidation",
    "buildCs": "DataValidation",
    "include": "EditorValidatorBase.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base class for custom automated asset-validation rules that run on asset save, right-click Validate Assets, and CI commandlets.",
    "overview": "UEditorValidatorBase (from the DataValidation plugin) lets studios enforce project quality rules automatically—such as verifying naming conventions, blocking unlit or oversized textures, checking that every Weapon DataAsset has an icon and valid GameplayTag, and catching broken references before artists commit assets.",
    "whenToUse": "Subclass UEditorValidatorBase (in C++ or Blueprint) whenever you want automated sanity checks on asset save or in nightly CI validation builds.",
    "properties": [],
    "lifecycle": [
      {
        "name": "CanValidateAsset_Implementation(const FAssetData&, UObject*, FDataValidationContext&)",
        "desc": "Returns true if this validator should inspect the given asset."
      },
      {
        "name": "ValidateLoadedAsset_Implementation(const FAssetData&, UObject*, FDataValidationContext&)",
        "desc": "Runs checks and calls AssetPasses / AssetFails / AssetWarning."
      }
    ],
    "functions": [
      {
        "name": "CanValidateAsset_Implementation",
        "signature": "virtual bool CanValidateAsset_Implementation(const FAssetData& InAssetData, UObject* InObject, FDataValidationContext& InContext) const",
        "summary": "Filters which assets this validator inspects—return true only for the asset classes or folders you care about.",
        "params": [
          [
            "InAssetData",
            "Asset Registry metadata for the candidate asset."
          ],
          [
            "InObject",
            "Loaded UObject being validated."
          ],
          [
            "InContext",
            "Validation context collecting errors and warnings."
          ]
        ],
        "blueprint": "Can Validate Asset",
        "gotcha": "Keep CanValidateAsset fast and narrow (e.g., InObject && InObject->IsA<UWeaponDataAsset>()) so saving unrelated assets stays instant.",
        "snippetTitle": "Target only UWeaponDataAsset assets in a custom validator",
        "snippet": "bool UWeaponDataValidator::CanValidateAsset_Implementation(const FAssetData& InAssetData, UObject* InObject, FDataValidationContext& InContext) const\n{\n    return InObject && InObject->IsA<UWeaponDataAsset>();\n}"
      },
      {
        "name": "ValidateLoadedAsset_Implementation",
        "signature": "virtual EDataValidationResult ValidateLoadedAsset_Implementation(const FAssetData& InAssetData, UObject* InObject, FDataValidationContext& InContext)",
        "summary": "Runs your project's validation checks on the asset and returns Valid, Invalid, or NotValidated.",
        "params": [
          [
            "InAssetData",
            "Asset metadata."
          ],
          [
            "InObject",
            "Loaded asset to inspect."
          ],
          [
            "InContext",
            "Context receiving error/warning messages."
          ]
        ],
        "blueprint": "Validate Loaded Asset",
        "gotcha": "Always return EDataValidationResult::Invalid when calling AssetFails(), and EDataValidationResult::Valid when calling AssetPasses().",
        "snippetTitle": "Validate that every Weapon DataAsset has a valid tag and icon",
        "snippet": "EDataValidationResult UWeaponDataValidator::ValidateLoadedAsset_Implementation(const FAssetData& InAssetData, UObject* InObject, FDataValidationContext& InContext)\n{\n    const UWeaponDataAsset* Weapon = CastChecked<UWeaponDataAsset>(InObject);\n    if (!Weapon->WeaponTag.IsValid())\n    {\n        AssetFails(InObject, LOCTEXT(\"MissingTag\", \"WeaponDataAsset is missing a valid WeaponTag.\"));\n        return EDataValidationResult::Invalid;\n    }\n    AssetPasses(InObject);\n    return EDataValidationResult::Valid;\n}"
      },
      {
        "name": "AssetFails",
        "signature": "void AssetFails(const UObject* InAsset, const FText& InMessage)",
        "summary": "Logs an actionable validation error for the asset into the Message Log and marks validation as failed.",
        "params": [
          [
            "InAsset",
            "Failing asset."
          ],
          [
            "InMessage",
            "Clear human-readable message telling the artist how to fix the issue."
          ]
        ],
        "blueprint": "Asset Fails",
        "gotcha": "Write specific fix instructions in InMessage (what field is wrong and what value is expected) so artists can fix issues in seconds.",
        "snippetTitle": "Report a clear texture size validation failure",
        "snippet": "AssetFails(InObject, LOCTEXT(\"TexTooLarge\", \"UI icon texture exceeds 512x512 max budget.\"));"
      },
      {
        "name": "AssetWarning",
        "signature": "void AssetWarning(const UObject* InAsset, const FText& InMessage)",
        "summary": "Logs a non-blocking warning in the Message Log without failing validation.",
        "params": [
          [
            "InAsset",
            "Asset emitting the warning."
          ],
          [
            "InMessage",
            "Advisory warning message."
          ]
        ],
        "blueprint": "Asset Warning",
        "gotcha": "Use AssetWarning for performance advisories (like high LOD triangle counts) and AssetFails for true shipping blockers.",
        "snippetTitle": "Emit a non-blocking warning for missing LODs",
        "snippet": "AssetWarning(InObject, LOCTEXT(\"NoLODs\", \"StaticMesh has only 1 LOD; consider generating LODs for distance culling.\"));"
      }
    ]
  },
  {
    "name": "UEditorValidatorSubsystem",
    "category": "Editor Subsystems, Asset Registry & Validation",
    "categoryId": "editor-assets-validation",
    "accent": "pink",
    "module": "DataValidation",
    "buildCs": "DataValidation",
    "include": "EditorValidatorSubsystem.h",
    "kind": "UEditorSubsystem class",
    "inherits": [
      "UEditorSubsystem",
      "UDynamicSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Editor subsystem that registers all UEditorValidatorBase rules and runs batch asset validation across assets, changelists, or folders.",
    "overview": "UEditorValidatorSubsystem orchestrates Unreal's Data Validation pipeline. It automatically discovers all enabled UEditorValidatorBase subclasses (both C++ and Blueprint), hooks into asset save events, and lets custom editor tools or CI scripts validate arbitrary lists of FAssetData programmatically.",
    "whenToUse": "Use UEditorValidatorSubsystem to trigger automated validation from custom editor toolbars, pre-submit hooks, or batch validation scripts.",
    "properties": [],
    "lifecycle": [
      {
        "name": "ValidateAssetsWithSettings(const TArray<FAssetData>&, ...)",
        "desc": "Runs all registered validators across a batch of assets and reports counts."
      }
    ],
    "functions": [
      {
        "name": "ValidateAssetsWithSettings",
        "signature": "int32 ValidateAssetsWithSettings(const TArray<FAssetData>& AssetDataList, const FValidateAssetsSettings& InSettings, FValidateAssetsResults& OutResults) const",
        "summary": "Runs every registered validator over a list of assets and populates pass, fail, and warning totals.",
        "params": [
          [
            "AssetDataList",
            "Assets to validate."
          ],
          [
            "InSettings",
            "Settings controlling message-log display and validation use case."
          ],
          [
            "OutResults",
            "Receives NumChecked, NumValid, NumInvalid, and NumWarnings."
          ]
        ],
        "blueprint": "Validate Assets with Settings",
        "gotcha": "Set InSettings.bShowIfNoFailures = false in automated tools so designers only see the Message Log pop up when something actually fails.",
        "snippetTitle": "Run batch validation on all assets in /Game/Weapons from an editor tool",
        "snippet": "if (UEditorValidatorSubsystem* ValSub = GEditor->GetEditorSubsystem<UEditorValidatorSubsystem>())\n{\n    FValidateAssetsSettings Settings;\n    Settings.bShowIfNoFailures = false;\n    FValidateAssetsResults Results;\n    ValSub->ValidateAssetsWithSettings(WeaponAssetList, Settings, Results);\n    UE_LOG(LogTemp, Log, TEXT(\"Validated %d assets (%d failed)\"), Results.NumChecked, Results.NumInvalid);\n}"
      },
      {
        "name": "IsObjectValidWithContext",
        "signature": "virtual EDataValidationResult IsObjectValidWithContext(UObject* InObject, FDataValidationContext& InContext) const",
        "summary": "Validates a single already-loaded UObject against all applicable validators and collects messages in InContext.",
        "params": [
          [
            "InObject",
            "Loaded UObject to validate."
          ],
          [
            "InContext",
            "Context object collecting issues."
          ]
        ],
        "blueprint": "Is Object Valid",
        "gotcha": "Check InContext.GetNumErrors() after calling IsObjectValidWithContext to inspect detailed error messages in custom UI.",
        "snippetTitle": "Validate a single DataAsset immediately after editing it",
        "snippet": "FDataValidationContext Context;\nconst EDataValidationResult Res = ValSub->IsObjectValidWithContext(MyAsset, Context);\nif (Res == EDataValidationResult::Invalid)\n{\n    UE_LOG(LogTemp, Error, TEXT(\"Asset failed with %d errors\"), Context.GetNumErrors());\n}"
      },
      {
        "name": "AddValidator",
        "signature": "void AddValidator(UEditorValidatorBase* InValidator)",
        "summary": "Programmatically registers a runtime-created validator instance with the subsystem.",
        "params": [
          [
            "InValidator",
            "Validator instance to register."
          ]
        ],
        "blueprint": "Add Validator",
        "gotcha": "Standard C++ and Blueprint subclasses of UEditorValidatorBase are discovered automatically—use AddValidator only for dynamically configured validators.",
        "snippetTitle": "Register a dynamically configured validator instance",
        "snippet": "if (UEditorValidatorSubsystem* ValSub = GEditor->GetEditorSubsystem<UEditorValidatorSubsystem>())\n{\n    ValSub->AddValidator(NewObject<UMyCustomValidator>(ValSub));\n}"
      },
      {
        "name": "ValidateChangelist",
        "signature": "virtual EDataValidationResult ValidateChangelist(UDataValidationChangelist* InChangelist, const FValidateAssetsSettings& InSettings, FValidateAssetsResults& OutResults) const",
        "summary": "Validates all modified and added assets inside a source-control changelist before submission.",
        "params": [
          [
            "InChangelist",
            "Source-control changelist wrapper."
          ],
          [
            "InSettings",
            "Validation settings."
          ],
          [
            "OutResults",
            "Summary counts of checked and failing assets."
          ]
        ],
        "blueprint": "Validate Changelist",
        "gotcha": "Ideal for pre-submit Perforce or Git validation gates so broken assets never reach main.",
        "snippetTitle": "Run changelist validation before submitting",
        "snippet": "FValidateAssetsSettings Settings;\nFValidateAssetsResults Results;\nValSub->ValidateChangelist(PendingChangelist, Settings, Results);"
      }
    ]
  }
];
