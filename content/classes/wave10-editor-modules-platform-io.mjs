// Wave 10 — Editor Tooling, Modules & Platform I/O (10 classes)
export const WAVE10_EDITOR_MODULES_PLATFORM_IO = [
  {
    "name": "UEditorUtilityBlueprint",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "Blutility",
    "buildCs": "Blutility",
    "include": "EditorUtilityBlueprint.h",
    "kind": "UBlueprint editor utility asset",
    "inherits": [
      "UBlueprint",
      "UBlueprintCore",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Blueprint asset type for editor utility Blueprints that run tools inside the Unreal Editor.",
    "overview": "UEditorUtilityBlueprint is a Blueprint class used by editor utilities. It derives from UBlueprint and is editor-only. Editor Utility Widgets are the UMG-based editor tools; this asset is the editor utility Blueprint type. Do not reference Blutility assets from runtime game modules.",
    "whenToUse": "Use editor utility Blueprints for editor actions and tools. Use UEditorUtilityWidget when the tool is a UMG panel docked in the editor. UEditorUtilityWidget already has a reference page.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "AlwaysCompileOnLoad",
        "signature": "virtual bool AlwaysCompileOnLoad()",
        "summary": "Returns whether this Blueprint is compiled when it is loaded.",
        "params": [],
        "blueprint": "C++ only (editor)",
        "gotcha": "Editor utility Blueprints are editor assets and are not part of a packaged game.",
        "snippetTitle": "Check compile-on-load behavior",
        "snippet": "#include \"EditorUtilityBlueprint.h\"\n\nconst bool bCompileOnLoad = UtilityBlueprint->AlwaysCompileOnLoad();"
      },
      {
        "name": "SupportedByDefaultBlueprintFactory",
        "signature": "virtual bool SupportedByDefaultBlueprintFactory()",
        "summary": "Returns whether the default Blueprint factory supports this Blueprint type.",
        "params": [],
        "blueprint": "C++ only (editor)",
        "gotcha": "Editor utility assets are created through the editor utility workflow.",
        "snippetTitle": "Check factory support",
        "snippet": "if (!UtilityBlueprint->SupportedByDefaultBlueprintFactory())\n{\n    // Created through the editor utility workflow.\n}"
      }
    ],
    "related": [
      "UEditorUtilityWidget",
      "UEditorUtilitySubsystem",
      "AEditorUtilityActor",
      "UEditorAssetSubsystem"
    ]
  },
  {
    "name": "IDetailCustomization",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "PropertyEditor",
    "buildCs": "PropertyEditor",
    "include": "IDetailCustomization.h",
    "kind": "Editor details panel customization interface",
    "inherits": [
      "TSharedFromThis<IDetailCustomization>"
    ],
    "children": [],
    "oneLiner": "Interface for a class that customizes how an object or struct appears in the editor Details panel.",
    "overview": "IDetailCustomization lets an editor module change the Details panel layout for a class. Implement CustomizeDetails, then register the customization with the Property Editor module. The layout builder edits categories and adds rows. This is editor-only C++.",
    "whenToUse": "Use IDetailCustomization when the default Details panel for a class needs custom rows, buttons, or grouping. Runtime gameplay modules should not depend on PropertyEditor.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "CustomizeDetails",
        "signature": "virtual void CustomizeDetails(IDetailLayoutBuilder& DetailBuilder)",
        "summary": "Builds the custom Details panel layout.",
        "params": [
          [
            "DetailBuilder (IDetailLayoutBuilder&)",
            "Layout builder used to edit categories and add rows."
          ]
        ],
        "blueprint": "C++ only (editor)",
        "gotcha": "Do not keep the layout builder after CustomizeDetails returns.",
        "snippetTitle": "Add a custom category",
        "snippet": "#include \"IDetailCustomization.h\"\n#include \"DetailLayoutBuilder.h\"\n\nvoid FMyDetails::CustomizeDetails(IDetailLayoutBuilder& DetailBuilder)\n{\n    DetailBuilder.EditCategory(TEXT(\"My Settings\"));\n}"
      },
      {
        "name": "PendingDelete",
        "signature": "virtual void PendingDelete()",
        "summary": "Called before the customization is destroyed, so it can release resources.",
        "params": [],
        "blueprint": "C++ only (editor)",
        "gotcha": "Unregister delegates here if the customization subscribed to them.",
        "snippetTitle": "Clean up a customization",
        "snippet": "void FMyDetails::PendingDelete()\n{\n    // Release editor resources held by this customization.\n}"
      }
    ],
    "related": [
      "UEditorUtilityWidget",
      "UEditorUtilitySubsystem",
      "UEditorAssetSubsystem"
    ]
  },
  {
    "name": "FModuleManager",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "Core",
    "buildCs": "Core",
    "include": "Modules/ModuleManager.h",
    "kind": "Plain C++ module manager singleton",
    "inherits": [
      "FSelfRegisteringExec"
    ],
    "children": [],
    "oneLiner": "Singleton that loads, finds, and unloads Unreal modules.",
    "overview": "FModuleManager tracks modules. Code uses FModuleManager::Get() to load a module, check whether it is loaded, or get its IModuleInterface. IMPLEMENT_MODULE registers a module implementation with this manager. It is the C++ entry point for modular architecture.",
    "whenToUse": "Use FModuleManager to load a module dynamically, query module status, or access another module's interface. Static dependencies are usually declared in Build.cs instead.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "Get",
        "signature": "static FModuleManager& Get()",
        "summary": "Returns the module manager singleton.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "The manager exists for the lifetime of the process.",
        "snippetTitle": "Access the module manager",
        "snippet": "#include \"Modules/ModuleManager.h\"\n\nFModuleManager& Modules = FModuleManager::Get();"
      },
      {
        "name": "LoadModuleChecked",
        "signature": "IModuleInterface& LoadModuleChecked(const FName InModuleName)",
        "summary": "Loads a module and returns its interface. Asserts if loading fails.",
        "params": [
          [
            "InModuleName (const FName)",
            "Module name, such as AssetRegistry."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Use a non-checked load if failure should be handled instead of asserted.",
        "snippetTitle": "Load a module",
        "snippet": "IModuleInterface& Loaded = FModuleManager::LoadModuleChecked<IModuleInterface>(TEXT(\"AssetRegistry\"));"
      },
      {
        "name": "IsModuleLoaded",
        "signature": "bool IsModuleLoaded(const FName InModuleName) const",
        "summary": "Returns whether a module is currently loaded.",
        "params": [
          [
            "InModuleName (const FName)",
            "Module name."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "A module can exist on disk without being loaded.",
        "snippetTitle": "Check an optional module",
        "snippet": "if (FModuleManager::Get().IsModuleLoaded(TEXT(\"AssetRegistry\")))\n{\n    // The module is loaded.\n}"
      }
    ],
    "related": [
      "IModuleInterface",
      "FApp",
      "IPlatformFile"
    ]
  },
  {
    "name": "IModuleInterface",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "Core",
    "buildCs": "Core",
    "include": "Modules/ModuleInterface.h",
    "kind": "Plain C++ module interface",
    "inherits": [],
    "children": [],
    "oneLiner": "Interface every module implements. StartupModule and ShutdownModule run when the module loads and unloads.",
    "overview": "IModuleInterface is the base interface for module classes. A module implements StartupModule to register features and ShutdownModule to undo that work. IMPLEMENT_MODULE creates the module object. The interface has a virtual destructor because modules are deleted through this interface.",
    "whenToUse": "Implement IModuleInterface in each module's main class. Use FModuleManager to load modules and retrieve this interface.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "StartupModule",
        "signature": "virtual void StartupModule()",
        "summary": "Called when the module is loaded.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Do not assume optional modules are started unless you loaded them or declared a dependency.",
        "snippetTitle": "Register startup work",
        "snippet": "#include \"Modules/ModuleInterface.h\"\n\nclass FMyGameModule : public IModuleInterface\n{\npublic:\n    virtual void StartupModule() override\n    {\n        // Register module features here.\n    }\n\n    virtual void ShutdownModule() override\n    {\n        // Unregister them here.\n    }\n};"
      },
      {
        "name": "ShutdownModule",
        "signature": "virtual void ShutdownModule()",
        "summary": "Called before the module is unloaded.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Remove delegates and registrations, because the module code is about to unload.",
        "snippetTitle": "Unregister on shutdown",
        "snippet": "virtual void ShutdownModule() override\n{\n    // Remove delegates registered in StartupModule.\n}"
      },
      {
        "name": "SupportsDynamicReloading",
        "signature": "virtual bool SupportsDynamicReloading()",
        "summary": "Returns whether the module supports dynamic reloading.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Modules that register global state need careful cleanup if they can be reloaded.",
        "snippetTitle": "Report reload support",
        "snippet": "virtual bool SupportsDynamicReloading() override\n{\n    return true;\n}"
      }
    ],
    "related": [
      "FModuleManager",
      "FApp"
    ]
  },
  {
    "name": "FPlatformFileManager",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "Core",
    "buildCs": "Core",
    "include": "HAL/PlatformFileManager.h",
    "kind": "Plain C++ platform file manager",
    "inherits": [],
    "children": [],
    "oneLiner": "Singleton that owns the chain of IPlatformFile layers, including the physical file system and wrappers such as pak files.",
    "overview": "FPlatformFileManager provides the current topmost IPlatformFile and the physical platform file. File wrappers can be inserted so reads go through pak files or other layers before reaching disk. Simple file IO often uses FFileHelper, which goes through this stack.",
    "whenToUse": "Use FPlatformFileManager when you need the low-level file interface or want to insert a file wrapper. Use FFileHelper to load or save a whole file.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "Get",
        "signature": "static FPlatformFileManager& Get()",
        "summary": "Returns the platform file manager singleton.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Available after core initialization.",
        "snippetTitle": "Get the file manager",
        "snippet": "#include \"HAL/PlatformFileManager.h\"\n\nFPlatformFileManager& FileManager = FPlatformFileManager::Get();"
      },
      {
        "name": "GetPlatformFile",
        "signature": "IPlatformFile& GetPlatformFile()",
        "summary": "Returns the topmost platform file, which may wrap the physical file system.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Use GetPlatformPhysical to bypass wrappers and use the physical disk layer.",
        "snippetTitle": "Get the active file interface",
        "snippet": "IPlatformFile& PlatformFile = FPlatformFileManager::Get().GetPlatformFile();"
      },
      {
        "name": "GetPlatformPhysical",
        "signature": "IPlatformFile& GetPlatformPhysical()",
        "summary": "Returns the physical platform file underneath wrappers.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Physical paths can differ from paths served by pak files.",
        "snippetTitle": "Access the physical disk layer",
        "snippet": "IPlatformFile& Physical = FPlatformFileManager::Get().GetPlatformPhysical();"
      }
    ],
    "related": [
      "IPlatformFile",
      "FFileHelper",
      "FPaths"
    ]
  },
  {
    "name": "IPlatformFile",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "Core",
    "buildCs": "Core",
    "include": "GenericPlatform/GenericPlatformFile.h",
    "kind": "Plain C++ file system interface",
    "inherits": [],
    "children": [],
    "oneLiner": "Low-level file system interface for checking, deleting, and creating files and directories.",
    "overview": "IPlatformFile is the abstract file API used by the engine. It can test whether files exist, create directory trees, delete files, and open file handles. The instance from FPlatformFileManager may be a wrapper, so behavior can include pak files.",
    "whenToUse": "Use IPlatformFile for directory operations or file handles. Use FFileHelper when you just need to read or write a whole file.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "FileExists",
        "signature": "bool FileExists(const TCHAR* Filename)",
        "summary": "Returns whether a file exists.",
        "params": [
          [
            "Filename (const TCHAR*)",
            "File path to test."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Use DirectoryExists for directories.",
        "snippetTitle": "Check a save file",
        "snippet": "#include \"GenericPlatform/GenericPlatformFile.h\"\n#include \"HAL/PlatformFileManager.h\"\n\nIPlatformFile& Files = FPlatformFileManager::Get().GetPlatformFile();\nif (Files.FileExists(*SavePath))\n{\n    // The file exists.\n}"
      },
      {
        "name": "CreateDirectoryTree",
        "signature": "virtual bool CreateDirectoryTree(const TCHAR* Directory)",
        "summary": "Creates a directory and any missing parent directories.",
        "params": [
          [
            "Directory (const TCHAR*)",
            "Directory path to create."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Returns false if the directory could not be created.",
        "snippetTitle": "Create a folder tree",
        "snippet": "Files.CreateDirectoryTree(*DirectoryPath);"
      },
      {
        "name": "DeleteFile",
        "signature": "bool DeleteFile(const TCHAR* Filename)",
        "summary": "Deletes a file.",
        "params": [
          [
            "Filename (const TCHAR*)",
            "File to delete."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The file is deleted directly.",
        "snippetTitle": "Delete a temporary file",
        "snippet": "Files.DeleteFile(*TempPath);"
      }
    ],
    "related": [
      "FPlatformFileManager",
      "FFileHelper",
      "FPaths"
    ]
  },
  {
    "name": "FApp",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "Core",
    "buildCs": "Core",
    "include": "Misc/App.h",
    "kind": "Plain C++ application info class",
    "inherits": [],
    "children": [],
    "oneLiner": "Static helpers for application state: project name, rendering availability, and frame timing.",
    "overview": "FApp exposes process-wide application information. It reports the project name, build information, and frame timing, and it knows whether the application can render. It is useful for tools and runtime checks that should not depend on a UWorld.",
    "whenToUse": "Use FApp for application-level queries such as the project name or whether the process can render. Use gameplay libraries for world queries.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetProjectName",
        "signature": "static const TCHAR* GetProjectName()",
        "summary": "Returns the project name.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "This is the project name, not necessarily the executable file name.",
        "snippetTitle": "Read the project name",
        "snippet": "#include \"Misc/App.h\"\n\nconst TCHAR* ProjectName = FApp::GetProjectName();"
      },
      {
        "name": "CanEverRender",
        "signature": "static bool CanEverRender()",
        "summary": "Returns whether this application can render.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Dedicated servers and commandlets often cannot render.",
        "snippetTitle": "Skip rendering setup when rendering is unavailable",
        "snippet": "if (!FApp::CanEverRender())\n{\n    return;\n}"
      },
      {
        "name": "GetDeltaTime",
        "signature": "static double GetDeltaTime()",
        "summary": "Returns the delta time of the current frame.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "This is application frame time, not necessarily dilated gameplay time.",
        "snippetTitle": "Read frame delta",
        "snippet": "const double Delta = FApp::GetDeltaTime();"
      }
    ],
    "related": [
      "FModuleManager",
      "FPlatformMisc",
      "FPaths"
    ]
  },
  {
    "name": "FPlatformMisc",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "Core",
    "buildCs": "Core",
    "include": "HAL/PlatformMisc.h",
    "kind": "Platform typedef for miscellaneous OS functions",
    "inherits": [
      "FGenericPlatformMisc"
    ],
    "children": [],
    "oneLiner": "Platform alias for miscellaneous OS functions such as CPU info, core counts, and requesting application exit.",
    "overview": "FPlatformMisc is a typedef that resolves to the current platform implementation, such as FWindowsPlatformMisc, which derives from FGenericPlatformMisc. Code calls FPlatformMisc::RequestExit, FPlatformMisc::GetCPUBrand, and FPlatformMisc::NumberOfCores. Include HAL/PlatformMisc.h. Epic's UE 5.9 API documents the generic base as FGenericPlatformMisc.",
    "whenToUse": "Use FPlatformMisc for OS-level queries and process control. Use FPaths and IPlatformFile for paths and file IO.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "RequestExit",
        "signature": "static void RequestExit(bool Force, const TCHAR* CallSite)",
        "summary": "Requests that the application exit.",
        "params": [
          [
            "Force (bool)",
            "If true, forces exit."
          ],
          [
            "CallSite (const TCHAR*)",
            "Label recorded for the exit request."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "A non-forced request lets the engine shut down cleanly.",
        "snippetTitle": "Quit the application",
        "snippet": "#include \"HAL/PlatformMisc.h\"\n\nFPlatformMisc::RequestExit(false, TEXT(\"User requested exit\"));"
      },
      {
        "name": "GetCPUBrand",
        "signature": "static FString GetCPUBrand()",
        "summary": "Returns the CPU brand string.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "The string format depends on the platform.",
        "snippetTitle": "Log the CPU brand",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"CPU: %s\"), *FPlatformMisc::GetCPUBrand());"
      },
      {
        "name": "NumberOfCores",
        "signature": "static int32 NumberOfCores()",
        "summary": "Returns the number of hardware CPU cores.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "This is the hardware core count, not necessarily the worker thread count.",
        "snippetTitle": "Read core count",
        "snippet": "const int32 Cores = FPlatformMisc::NumberOfCores();"
      }
    ],
    "related": [
      "FApp",
      "FPlatformFileManager",
      "IPlatformFile"
    ]
  },
  {
    "name": "UEditorUtilitySubsystem",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "Blutility",
    "buildCs": "Blutility",
    "include": "EditorUtilitySubsystem.h",
    "kind": "UEditorSubsystem for editor utilities",
    "inherits": [
      "UEditorSubsystem",
      "UDynamicSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Editor subsystem that spawns editor utility widget tabs and runs editor utility assets.",
    "overview": "UEditorUtilitySubsystem manages Editor Utility Widgets and utility tasks. It can spawn dockable tabs from editor utility widget Blueprints and can try to run utility assets. Get it from the editor subsystem collection. It is editor-only. It replaces UEditorUtilityWidget in this wave because that widget already has a page.",
    "whenToUse": "Use this subsystem to open editor utility widget tabs from C++ or to run utility assets. UEditorUtilityWidget is the widget itself.",
    "properties": [
      {
        "name": "OnBeginPIE",
        "type": "FOnEditorUtilityPIEEvent",
        "desc": "Event broadcast when Play In Editor begins."
      },
      {
        "name": "OnEndPIE",
        "type": "FOnEditorUtilityPIEEvent",
        "desc": "Event broadcast when Play In Editor ends."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SpawnAndRegisterTab",
        "signature": "UEditorUtilityWidget* SpawnAndRegisterTab(UEditorUtilityWidgetBlueprint* InBlueprint)",
        "summary": "Spawns an editor utility widget and registers it as a tab.",
        "params": [
          [
            "InBlueprint (UEditorUtilityWidgetBlueprint*)",
            "Widget Blueprint to spawn."
          ]
        ],
        "blueprint": "BlueprintCallable (editor)",
        "gotcha": "Returns nullptr if the tab cannot be created.",
        "snippetTitle": "Open an editor utility tab",
        "snippet": "#include \"EditorUtilitySubsystem.h\"\n#include \"Editor.h\"\n\nUEditorUtilitySubsystem* Subsystem = GEditor->GetEditorSubsystem<UEditorUtilitySubsystem>();\nUEditorUtilityWidget* Widget = Subsystem->SpawnAndRegisterTab(UtilityWidgetBlueprint);"
      },
      {
        "name": "CloseTabByID",
        "signature": "bool CloseTabByID(FName NewTabID)",
        "summary": "Closes a registered editor utility tab.",
        "params": [
          [
            "NewTabID (FName)",
            "Tab id to close."
          ]
        ],
        "blueprint": "BlueprintCallable (editor)",
        "gotcha": "Returns false if no tab with that id is registered.",
        "snippetTitle": "Close a utility tab",
        "snippet": "Subsystem->CloseTabByID(TabID);"
      },
      {
        "name": "TryRun",
        "signature": "bool TryRun(UObject* Asset)",
        "summary": "Tries to run an editor utility asset.",
        "params": [
          [
            "Asset (UObject*)",
            "Utility asset to run."
          ]
        ],
        "blueprint": "BlueprintCallable (editor)",
        "gotcha": "Returns false if the asset is not a runnable editor utility.",
        "snippetTitle": "Run a utility asset",
        "snippet": "Subsystem->TryRun(UtilityAsset);"
      }
    ],
    "related": [
      "UEditorUtilityWidget",
      "UEditorUtilityBlueprint",
      "AEditorUtilityActor",
      "UEditorSubsystem"
    ]
  },
  {
    "name": "AEditorUtilityActor",
    "category": "Editor Tooling, Modules & Platform I/O",
    "categoryId": "wave10-editor-modules-platform-io",
    "accent": "pink",
    "module": "Blutility",
    "buildCs": "Blutility",
    "include": "EditorUtilityActor.h",
    "kind": "AActor editor utility",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Editor-only actor that can run editor utility logic and optionally receive editor input.",
    "overview": "AEditorUtilityActor is an actor for editor tools. It has a Run event and can receive editor input when bReceivesEditorInput is enabled. The fallback name UEditorUtilityActor is not the UE 5.9 class name; the verified class is AEditorUtilityActor. It replaces UAssetEditorSubsystem, which already has a page.",
    "whenToUse": "Use AEditorUtilityActor for editor tools that need an actor. Use UEditorUtilityWidget for dockable editor UI.",
    "properties": [
      {
        "name": "bReceivesEditorInput",
        "type": "bool",
        "desc": "Whether this actor receives input in the editor."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Run",
        "signature": "void Run()",
        "summary": "Runs the editor utility actor. This is exposed as an editor utility event.",
        "params": [],
        "blueprint": "Blueprint event (editor)",
        "gotcha": "This is editor tooling, not gameplay BeginPlay.",
        "snippetTitle": "Run an editor utility actor",
        "snippet": "#include \"EditorUtilityActor.h\"\n\nUtilityActor->Run();"
      },
      {
        "name": "SetReceivesEditorInput",
        "signature": "void SetReceivesEditorInput(bool bInValue)",
        "summary": "Sets whether the actor receives editor input.",
        "params": [
          [
            "bInValue (bool)",
            "True to receive editor input."
          ]
        ],
        "blueprint": "BlueprintCallable (editor)",
        "gotcha": "Editor input is separate from Play In Editor gameplay input.",
        "snippetTitle": "Enable editor input",
        "snippet": "UtilityActor->SetReceivesEditorInput(true);"
      },
      {
        "name": "GetReceivesEditorInput",
        "signature": "bool GetReceivesEditorInput()",
        "summary": "Returns whether the actor receives editor input.",
        "params": [],
        "blueprint": "BlueprintCallable (editor)",
        "gotcha": "Check this before relying on editor input callbacks.",
        "snippetTitle": "Check editor input",
        "snippet": "if (UtilityActor->GetReceivesEditorInput())\n{\n    // The actor is set to receive editor input.\n}"
      }
    ],
    "related": [
      "UEditorUtilityWidget",
      "UEditorUtilityBlueprint",
      "UEditorUtilitySubsystem"
    ]
  }
];
