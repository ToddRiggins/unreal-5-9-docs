// Wave 13 — Data Tables, Project Settings & Asset Loading (10 classes)
export const WAVE13_DATA_ASSETS_SETTINGS = [
  {
    "name": "FTableRowBase",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/DataTable.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Base struct for defining the columns of a Data Table, such as the damage, price, and weight of each weapon.",
    "overview": "FTableRowBase is the parent of every custom C++ struct used as a Data Table row. Each UPROPERTY you add to the derived struct becomes a column, and each row stores one record under a unique name. The base struct provides callbacks that run when the table is imported or changed, plus an editor validation hook. The struct itself is marked BlueprintInternalUseOnly; declare your own derived row struct as USTRUCT(BlueprintType) so Blueprints can use it.",
    "whenToUse": "Use a Data Table row when many game records share the same fields and you want to edit or import them as a spreadsheet. Use UPrimaryDataAsset when each item should be a separate asset.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "OnPostDataImport",
        "signature": "virtual void OnPostDataImport(const UDataTable* InDataTable, const FName InRowName, TArray<FString>& OutCollectedImportProblems)",
        "summary": "Called whenever the owning Data Table is imported or re-imported. Override it to correct values or report problems with the imported data.",
        "params": [
          [
            "InDataTable",
            "Data Table that owns the row."
          ],
          [
            "InRowName",
            "Name of the imported row."
          ],
          [
            "OutCollectedImportProblems",
            "List to which the callback can add descriptions of data problems."
          ]
        ],
        "blueprint": "N/A (C++ override)",
        "snippetTitle": "Check weapon damage after importing",
        "snippet": "// WeaponRow.h\n#pragma once\n#include \"CoreMinimal.h\"\n#include \"Engine/DataTable.h\"\n#include \"WeaponRow.generated.h\"\n\nUSTRUCT(BlueprintType)\nstruct FWeaponRow : public FTableRowBase\n{\n    GENERATED_BODY()\n\n    UPROPERTY(EditAnywhere, BlueprintReadOnly)\n    float Damage = 10.f;\n\n    virtual void OnPostDataImport(const UDataTable* InDataTable, const FName InRowName,\n        TArray<FString>& OutCollectedImportProblems) override\n    {\n        if (Damage < 0.f)\n        {\n            OutCollectedImportProblems.Add(FString::Printf(TEXT(\"Weapon %s has negative damage\"), *InRowName.ToString()));\n            Damage = 0.f;\n        }\n    }\n};"
      },
      {
        "name": "OnDataTableChanged",
        "signature": "virtual void OnDataTableChanged(const UDataTable* InDataTable, const FName InRowName)",
        "summary": "Called on every row when the owning table is modified. It also runs in addition to OnPostDataImport during an import. The example assumes the row declares an int32 Price field.",
        "params": [],
        "blueprint": "N/A (C++ override)",
        "snippetTitle": "Clamp a weapon shop price when its table changes",
        "snippet": "// Fragment inside your FWeaponRow struct definition.\nvirtual void OnDataTableChanged(const UDataTable* InDataTable, const FName InRowName) override\n{\n    Price = FMath::Clamp(Price, 1, 10000);\n}"
      },
      {
        "name": "IsDataValid",
        "signature": "virtual EDataValidationResult IsDataValid(FDataValidationContext& Context) const",
        "summary": "Editor-only validation hook. Return Valid or Invalid if your row has validation rules; the default implementation returns NotValidated.",
        "params": [],
        "blueprint": "N/A (editor only)",
        "gotcha": "This function exists only when WITH_EDITOR is true. Keep the override inside the same preprocessor guard, and include Misc/DataValidation.h.",
        "snippetTitle": "Validate a weapon row in the editor",
        "snippet": "// Inside a struct derived from FTableRowBase, with a float Damage field:\n#if WITH_EDITOR\nvirtual EDataValidationResult IsDataValid(FDataValidationContext& Context) const override\n{\n    if (Damage <= 0.f)\n    {\n        Context.AddError(NSLOCTEXT(\"Weapons\", \"DamageTooLow\", \"Weapon damage must be greater than zero.\"));\n        return EDataValidationResult::Invalid;\n    }\n    return EDataValidationResult::Valid;\n}\n#endif"
      }
    ],
    "relatedGuides": [
      {
        "title": "Data Assets, Data Tables & Asset Manager",
        "slug": "gameplay/data-assets-tables"
      },
      {
        "title": "Advanced Blueprint Patterns",
        "slug": "blueprints/advanced-patterns"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/FTableRowBase?application_version=5.9",
    "related": [
      "UDataTable",
      "FDataTableRowHandle",
      "UCompositeDataTable",
      "UDataTableFunctionLibrary",
      "UPrimaryDataAsset"
    ]
  },
  {
    "name": "FDataTableRowHandle",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/DataTable.h",
    "kind": "Reflected struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Designer-editable reference to one named row in a specific Data Table.",
    "overview": "FDataTableRowHandle stores two things together: a Data Table and the name of a row inside it. Add one to a treasure chest actor and a designer can choose the loot entry in the Details panel without writing code. At runtime, GetRow retrieves the typed row. Because the handle holds a direct pointer to the Data Table, it is a hard reference to that asset.",
    "whenToUse": "Use this when an actor or asset needs to point to a particular row. If the actor already knows which table to use, a single FName row name is enough.",
    "properties": [
      {
        "name": "DataTable",
        "type": "TObjectPtr<const UDataTable>",
        "desc": "The Data Table containing the selected row. Editable in any context and readable and writable in Blueprints."
      },
      {
        "name": "RowName",
        "type": "FName",
        "desc": "Name of the row to retrieve. A default-constructed handle has no table and the row name NAME_None."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetRow",
        "signature": "template <class T> T* GetRow(const TCHAR* ContextString) const",
        "summary": "Returns the selected row as type T, or nullptr if no table is assigned or the lookup fails. An overload accepts an FString context.",
        "params": [
          [
            "ContextString",
            "Text identifying the caller in warning messages."
          ]
        ],
        "blueprint": "Get Data Table Row",
        "gotcha": "The returned pointer refers to storage owned by the Data Table. Copy the row if you need to keep it after the table may change.",
        "snippetTitle": "Read the loot selected for a treasure chest",
        "snippet": "#include \"Engine/DataTable.h\"\n\n// RowType is your FTableRowBase-derived struct.\ntemplate <typename RowType>\nbool CopyChestReward(const FDataTableRowHandle& Reward, RowType& OutReward)\n{\n    const RowType* Row = Reward.GetRow<RowType>(TEXT(\"Chest reward\"));\n    if (!Row)\n    {\n        return false;\n    }\n    OutReward = *Row;\n    return true;\n}"
      },
      {
        "name": "IsNull",
        "signature": "bool IsNull() const",
        "summary": "Returns true only when both the table is null and the row name is None. A partially filled handle is not considered null.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Use a default potion when a chest has no reward selected",
        "snippet": "#include \"Engine/DataTable.h\"\n\nFDataTableRowHandle ChooseChestReward(const FDataTableRowHandle& Configured, const UDataTable* Items)\n{\n    if (!Configured.IsNull())\n    {\n        return Configured;\n    }\n    FDataTableRowHandle DefaultReward;\n    DefaultReward.DataTable = Items;\n    DefaultReward.RowName = FName(TEXT(\"HealthPotion\"));\n    return DefaultReward;\n}"
      },
      {
        "name": "ToDebugString",
        "signature": "FString ToDebugString(bool bUseFullPath = false) const",
        "summary": "Builds a readable description containing the table and row names. Pass true to include the full path of the table.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Log which reward an enemy dropped",
        "snippet": "#include \"Engine/DataTable.h\"\n\nvoid LogDroppedReward(const FDataTableRowHandle& Reward)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Dropped reward: %s\"), *Reward.ToDebugString(true));\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Data Assets, Data Tables & Asset Manager",
        "slug": "gameplay/data-assets-tables"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/FDataTableRowHandle?application_version=5.9",
    "related": [
      "UDataTable",
      "FTableRowBase",
      "UCompositeDataTable",
      "UDataTableFunctionLibrary",
      "UPrimaryDataAsset"
    ]
  },
  {
    "name": "UCompositeDataTable",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/CompositeDataTable.h",
    "kind": "UDataTable subclass",
    "inherits": [
      "UDataTable",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Data Table that combines several other tables with the same row type, letting later tables override earlier rows.",
    "overview": "UCompositeDataTable presents a stack of parent tables as one table. A game can keep its base weapon list in one table and put expansion-pack weapons in another, then have gameplay code read the composite. If two parents contain the same row name, the parent with the higher index wins. Every parent must use exactly the same row struct as the composite.",
    "whenToUse": "Use a composite when content is split across several tables but consumers need one lookup table. Edit the parent tables rather than adding or removing individual rows in the composite.",
    "properties": [
      {
        "name": "ParentTables",
        "type": "TArray<TObjectPtr<UDataTable>>",
        "desc": "Protected list of tables to combine. Editable in the editor and read-only in Blueprints; higher indices override lower indices."
      },
      {
        "name": "RowStruct",
        "type": "TObjectPtr<UScriptStruct>",
        "desc": "Inherited from UDataTable. The row structure shared by the composite and all of its parent tables."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetParentTables",
        "signature": "const TArray<UDataTable*>& GetParentTables() const",
        "summary": "Returns the parent tables in their current order.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "List the tables that make up a weapon catalog",
        "snippet": "#include \"Engine/CompositeDataTable.h\"\n\nvoid LogWeaponCatalog(const UCompositeDataTable* Catalog)\n{\n    if (!Catalog) return;\n    const TArray<UDataTable*>& Parents = Catalog->GetParentTables();\n    for (int32 Index = 0; Index < Parents.Num(); ++Index)\n    {\n        if (Parents[Index])\n        {\n            UE_LOG(LogTemp, Log, TEXT(\"%d: %s\"), Index, *Parents[Index]->GetName());\n        }\n    }\n}"
      },
      {
        "name": "AppendParentTables",
        "signature": "void AppendParentTables(const TArray<UDataTable*>& NewTables)",
        "summary": "Adds several non-null parent tables to the end of the stack and refreshes the combined rows once. AddParentTable does the same for a single table.",
        "params": [
          [
            "NewTables",
            "Tables to append. Tables added later override rows with the same names in earlier tables."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Changing parent tables at runtime can be slow and cause hitches during gameplay. Do it while loading a match when possible. Cycles between composite tables prevent the combined rows from being built.",
        "snippetTitle": "Add expansion weapons before a match starts",
        "snippet": "#include \"Engine/CompositeDataTable.h\"\n\nvoid AddExpansionWeapons(UCompositeDataTable* Catalog, const TArray<UDataTable*>& ExpansionTables)\n{\n    if (!Catalog) return;\n    TArray<UDataTable*> Compatible;\n    for (UDataTable* Table : ExpansionTables)\n    {\n        if (Table && Table != Catalog && Table->GetRowStruct() == Catalog->GetRowStruct())\n        {\n            Compatible.Add(Table);\n        }\n    }\n    if (Compatible.Num() > 0)\n    {\n        Catalog->AppendParentTables(Compatible);\n    }\n}"
      },
      {
        "name": "RemoveParentTables",
        "signature": "void RemoveParentTables(const TArray<UDataTable*>& TablesToRemove)",
        "summary": "Removes the specified tables from the parent list and updates the composite. RemoveParentTable removes one table.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Copy any row data you need before changing the parent list, because rebuilding the composite replaces its stored rows.",
        "snippetTitle": "Remove a seasonal event table",
        "snippet": "#include \"Engine/CompositeDataTable.h\"\n\nvoid RemoveSeasonalItems(UCompositeDataTable* Catalog, UDataTable* SeasonalItems)\n{\n    if (Catalog && SeasonalItems)\n    {\n        Catalog->RemoveParentTables(TArray<UDataTable*>{ SeasonalItems });\n    }\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Data Assets, Data Tables & Asset Manager",
        "slug": "gameplay/data-assets-tables"
      },
      {
        "title": "3D Asset Import & In-Editor Modeling Tools",
        "slug": "editor/asset-import-modeling"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/UCompositeDataTable?application_version=5.9",
    "related": [
      "UDataTable",
      "FTableRowBase",
      "FDataTableRowHandle",
      "UDataTableFunctionLibrary"
    ]
  },
  {
    "name": "UDataTableFunctionLibrary",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Kismet/DataTableFunctionLibrary.h",
    "kind": "UBlueprintFunctionLibrary subclass",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Static helper functions for inspecting, checking, importing, and exporting Data Tables and Curve Tables.",
    "overview": "UDataTableFunctionLibrary collects utility functions that both C++ and Blueprints can call. Use it to list the rows in an item catalog, check whether a player-selected item exists, or export a balance table to CSV. Most listing and lookup helpers work at runtime. The CSV and JSON fill functions, export functions, and the library functions that add or remove Data Table rows are editor-only.",
    "whenToUse": "Use this library for generic table inspection and editor tools. In C++, use UDataTable::FindRow<T> or FDataTableRowHandle::GetRow<T> to read a strongly typed row.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "DoesDataTableRowExist",
        "signature": "static bool DoesDataTableRowExist(const UDataTable* Table, FName RowName)",
        "summary": "Returns whether the table contains a row with the given name.",
        "params": [
          [
            "Table",
            "Data Table to search."
          ],
          [
            "RowName",
            "Name of the requested row."
          ]
        ],
        "blueprint": "Does Data Table Row Exist",
        "snippetTitle": "Check that a shop sells the requested item",
        "snippet": "#include \"Engine/DataTable.h\"\n#include \"Kismet/DataTableFunctionLibrary.h\"\n\nbool ShopSellsItem(const UDataTable* ShopItems, FName ItemName)\n{\n    return ShopItems && UDataTableFunctionLibrary::DoesDataTableRowExist(ShopItems, ItemName);\n}"
      },
      {
        "name": "GetDataTableRowNames",
        "signature": "static void GetDataTableRowNames(const UDataTable* Table, TArray<FName>& OutRowNames)",
        "summary": "Fills an output array with the names of all rows in the table, for example to populate a character selection menu.",
        "params": [],
        "blueprint": "Get Data Table Row Names",
        "snippetTitle": "Choose a random enemy for a wave",
        "snippet": "#include \"Engine/DataTable.h\"\n#include \"Kismet/DataTableFunctionLibrary.h\"\n\nFName ChooseRandomEnemy(const UDataTable* Enemies)\n{\n    if (!Enemies) return NAME_None;\n    TArray<FName> Names;\n    UDataTableFunctionLibrary::GetDataTableRowNames(Enemies, Names);\n    return Names.Num() > 0 ? Names[FMath::RandRange(0, Names.Num() - 1)] : FName(NAME_None);\n}"
      },
      {
        "name": "GetDataTableRowStruct",
        "signature": "static const UScriptStruct* GetDataTableRowStruct(const UDataTable* Table)",
        "summary": "Returns the reflected structure used by the table rows, or null if there is none. GetDataTableColumnNames lists the underlying property names of its columns.",
        "params": [],
        "blueprint": "Get Data Table Row Struct (Blueprint Pure)",
        "snippetTitle": "Print the columns of an inventory table",
        "snippet": "#include \"Engine/DataTable.h\"\n#include \"Kismet/DataTableFunctionLibrary.h\"\n\nvoid LogInventoryColumns(const UDataTable* Inventory)\n{\n    if (!Inventory) return;\n    if (const UScriptStruct* RowType = UDataTableFunctionLibrary::GetDataTableRowStruct(Inventory))\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Row type: %s\"), *RowType->GetName());\n    }\n    TArray<FName> Columns;\n    UDataTableFunctionLibrary::GetDataTableColumnNames(Inventory, Columns);\n    for (const FName Column : Columns)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Column: %s\"), *Column.ToString());\n    }\n}"
      },
      {
        "name": "FillDataTableFromCSVFile",
        "signature": "static bool FillDataTableFromCSVFile(UDataTable* DataTable, const FString& CSVFilePath, UScriptStruct* ImportRowStruct = nullptr)",
        "summary": "Editor-only. Empties a Data Table and refills it from a CSV file. Returns true if the operation succeeds.",
        "params": [
          [
            "DataTable",
            "Table to replace."
          ],
          [
            "CSVFilePath",
            "Path to the CSV file on disk."
          ],
          [
            "ImportRowStruct",
            "Optional row structure to apply during import."
          ]
        ],
        "blueprint": "Fill Data Table from CSV File (editor only)",
        "gotcha": "The existing contents are emptied before the new data is imported. Export a copy first if you need to preserve manual edits.",
        "snippetTitle": "Import the latest weapon balance data",
        "snippet": "#if WITH_EDITOR\n#include \"Engine/DataTable.h\"\n#include \"Kismet/DataTableFunctionLibrary.h\"\n\nbool ImportWeaponBalance(UDataTable* Weapons, const FString& FilePath)\n{\n    if (!Weapons) return false;\n    if (!UDataTableFunctionLibrary::FillDataTableFromCSVFile(Weapons, FilePath))\n    {\n        UE_LOG(LogTemp, Error, TEXT(\"Could not import weapon data from %s\"), *FilePath);\n        return false;\n    }\n    Weapons->MarkPackageDirty();\n    return true;\n}\n#endif"
      },
      {
        "name": "ExportDataTableToJSONString",
        "signature": "static bool ExportDataTableToJSONString(const UDataTable* DataTable, FString& OutJSONString)",
        "summary": "Editor-only. Exports all rows as a JSON string. Equivalent CSV export functions and file-based exports are also available.",
        "params": [],
        "blueprint": "Export Data Table to JSON String (editor only)",
        "snippetTitle": "Export level rewards for review",
        "snippet": "#if WITH_EDITOR\n#include \"Engine/DataTable.h\"\n#include \"Kismet/DataTableFunctionLibrary.h\"\n\nbool GetLevelRewardsJson(const UDataTable* Rewards, FString& OutJson)\n{\n    return Rewards && UDataTableFunctionLibrary::ExportDataTableToJSONString(Rewards, OutJson);\n}\n#endif"
      }
    ],
    "relatedGuides": [
      {
        "title": "Data Assets, Data Tables & Asset Manager",
        "slug": "gameplay/data-assets-tables"
      },
      {
        "title": "Editor Automation with Python",
        "slug": "editor/python-scripting"
      },
      {
        "title": "3D Asset Import & In-Editor Modeling Tools",
        "slug": "editor/asset-import-modeling"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Kismet/UDataTableFunctionLibrary?application_version=5.9",
    "related": [
      "UDataTable",
      "FTableRowBase",
      "FDataTableRowHandle",
      "UCompositeDataTable",
      "UCurveTable",
      "UBlueprintFunctionLibrary"
    ]
  },
  {
    "name": "UDeveloperSettings",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "DeveloperSettings",
    "buildCs": "DeveloperSettings",
    "include": "Engine/DeveloperSettings.h",
    "kind": "UObject subclass",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Abstract base class for custom settings that automatically appear in Project Settings or Editor Preferences.",
    "overview": "Subclass UDeveloperSettings to give designers and programmers a single place for project-wide options, such as the default number of lives or the starting currency. The editor discovers settings classes automatically. The class Config specifier determines where the settings are saved and, by default, which category contains them: Config=Game places them under Game in Project Settings, while EditorSettings and EditorPerProjectUserSettings place them in the editor container. Read the class default object with GetDefault<T>().",
    "whenToUse": "Use developer settings for configuration shared by the whole project or for editor preferences. Use UGameUserSettings or a save game for choices an individual player makes while playing.",
    "properties": [
      {
        "name": "CategoryName",
        "type": "FName",
        "desc": "Protected override for the settings category. It must name an existing category supported by the settings viewer; NAME_None selects the category from the config name."
      },
      {
        "name": "SectionName",
        "type": "FName",
        "desc": "Protected short name of the settings section. If empty, the class FName is used."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetContainerName",
        "signature": "virtual FName GetContainerName() const",
        "summary": "Returns Project or Editor, depending on the class config. The example defines a complete project settings class in a header.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Mark both the class with Config and each saved property with UPROPERTY(Config). Replace MYGAME_API with your module export macro.",
        "snippetTitle": "Add a starting-lives setting to Project Settings",
        "snippet": "// ArenaSettings.h\n#pragma once\n#include \"CoreMinimal.h\"\n#include \"Engine/DeveloperSettings.h\"\n#include \"ArenaSettings.generated.h\"\n\nUCLASS(Config=Game, DefaultConfig, meta=(DisplayName=\"Arena Game\"))\nclass MYGAME_API UArenaSettings : public UDeveloperSettings\n{\n    GENERATED_BODY()\npublic:\n    UPROPERTY(Config, EditAnywhere, Category=\"Match\", meta=(ClampMin=\"1\"))\n    int32 StartingLives = 3;\n};"
      },
      {
        "name": "GetCategoryName",
        "signature": "virtual FName GetCategoryName() const",
        "summary": "Returns CategoryName if it is set; otherwise derives the category from the configuration file used by the class.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Read the configured starting lives",
        "snippet": "#include \"ArenaSettings.h\"\n#include \"UObject/UObjectGlobals.h\"\n\nint32 GetStartingLives()\n{\n    const UArenaSettings* Settings = GetDefault<UArenaSettings>();\n    return Settings->StartingLives;\n}"
      },
      {
        "name": "GetSectionName",
        "signature": "virtual FName GetSectionName() const",
        "summary": "Returns the unique section name. It falls back to the class FName when SectionName is empty. In the editor, GetSectionText and GetSectionDescription provide the displayed title and tooltip.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Log where arena settings appear",
        "snippet": "#include \"ArenaSettings.h\"\n\nvoid LogArenaSettingsLocation()\n{\n    const UArenaSettings* Settings = UArenaSettings::StaticClass()->GetDefaultObject<UArenaSettings>();\n    UE_LOG(LogTemp, Log, TEXT(\"%s / %s / %s\"),\n        *Settings->GetContainerName().ToString(),\n        *Settings->GetCategoryName().ToString(),\n        *Settings->GetSectionName().ToString());\n}"
      },
      {
        "name": "OnSettingChanged",
        "signature": "FOnSettingsChanged& OnSettingChanged()",
        "summary": "Editor-only. Returns a multicast delegate broadcast after an editor property change on this settings object.",
        "params": [],
        "blueprint": "N/A (editor only)",
        "gotcha": "Remove the delegate binding before the object that receives the notification is destroyed.",
        "snippetTitle": "React when a designer changes arena settings",
        "snippet": "#if WITH_EDITOR\n#include \"ArenaSettings.h\"\n#include \"UObject/UObjectGlobals.h\"\n\nFDelegateHandle WatchArenaSettings()\n{\n    UArenaSettings* Settings = GetMutableDefault<UArenaSettings>();\n    return Settings->OnSettingChanged().AddLambda([](UObject* Object, FPropertyChangedEvent& Event)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Arena settings changed\"));\n    });\n}\n#endif"
      }
    ],
    "relatedGuides": [
      {
        "title": "UE 5.9 UPROPERTY / UFUNCTION / UCLASS / USTRUCT Specifier Finder",
        "slug": "reference/specifier-finder"
      },
      {
        "title": "Data Assets, Data Tables & Asset Manager",
        "slug": "gameplay/data-assets-tables"
      },
      {
        "title": "Saving & Loading",
        "slug": "gameplay/save-load"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/DeveloperSettings/Engine/UDeveloperSettings?application_version=5.9",
    "related": [
      "UGameUserSettings",
      "UGameInstanceSubsystem",
      "UPrimaryDataAsset",
      "UDataTable"
    ]
  },
  {
    "name": "FSoftClassPath",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "CoreUObject",
    "buildCs": "CoreUObject",
    "include": "UObject/SoftObjectPath.h",
    "kind": "FSoftObjectPath subclass",
    "inherits": [
      "FSoftObjectPath"
    ],
    "children": [],
    "oneLiner": "String reference to a class that can be stored without loading the class.",
    "overview": "FSoftClassPath stores the path of a UClass, such as a Blueprint enemy class. Storing the path does not load the enemy. Call ResolveClass to see whether the class is already in memory, or TryLoadClass to load it synchronously. Blueprint classes use the generated class path, whose object name ends in _C, for example /Game/Enemies/BP_Goblin.BP_Goblin_C.",
    "whenToUse": "Use FSoftClassPath to save or configure a class reference as text. Use FSoftObjectPath for ordinary assets such as meshes and sounds, and FStreamableManager when you want to load assets asynchronously during play.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "FSoftClassPath",
        "signature": "FSoftClassPath(const FString& PathString)",
        "summary": "Creates a soft class path from a string. Another constructor creates the path from an existing UClass pointer.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Remember the class of a boss enemy",
        "snippet": "#include \"UObject/SoftObjectPath.h\"\n#include \"GameFramework/Actor.h\"\n\nFSoftClassPath RememberBossClass(const AActor* Boss)\n{\n    return Boss ? FSoftClassPath(Boss->GetClass()) : FSoftClassPath();\n}"
      },
      {
        "name": "ResolveClass",
        "signature": "UClass* ResolveClass() const",
        "summary": "Returns the referenced class if it is currently loaded; otherwise returns nullptr without loading it.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "A null result only means the class is not currently available in memory; it does not necessarily mean the path is wrong.",
        "snippetTitle": "Check whether a boss is ready to spawn",
        "snippet": "#include \"UObject/SoftObjectPath.h\"\n#include \"UObject/Class.h\"\n#include \"GameFramework/Actor.h\"\n\nbool IsBossClassLoaded()\n{\n    const FSoftClassPath Path(FString(TEXT(\"/Game/Enemies/BP_Goblin.BP_Goblin_C\")));\n    UClass* Loaded = Path.ResolveClass();\n    return Loaded && Loaded->IsChildOf(AActor::StaticClass());\n}"
      },
      {
        "name": "TryLoadClass",
        "signature": "template<typename T> UClass* TryLoadClass() const",
        "summary": "Loads the referenced class synchronously if the path is valid. T specifies the required base class. Returns nullptr if the class cannot be loaded or the reference is invalid.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Synchronous loading blocks until the class and its dependencies are loaded. Load during a loading screen, or use asynchronous streaming before the enemy is needed.",
        "snippetTitle": "Spawn an enemy from a saved class path",
        "snippet": "#include \"UObject/SoftObjectPath.h\"\n#include \"UObject/UObjectGlobals.h\"\n#include \"UObject/Class.h\"\n#include \"Engine/World.h\"\n#include \"GameFramework/Actor.h\"\n\nAActor* SpawnSavedEnemy(UWorld* World, const FSoftClassPath& EnemyPath, const FTransform& SpawnAt)\n{\n    if (!World || !EnemyPath.IsValid()) return nullptr;\n    UClass* EnemyClass = EnemyPath.TryLoadClass<AActor>();\n    if (!EnemyClass || !EnemyClass->IsChildOf(AActor::StaticClass())) return nullptr;\n    return World->SpawnActor<AActor>(EnemyClass, SpawnAt);\n}"
      },
      {
        "name": "Reset",
        "signature": "void Reset()",
        "summary": "Inherited from FSoftObjectPath. Clears the stored path. Inherited IsValid and IsNull distinguish a stored path from an empty one; neither function checks whether an asset exists.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Cancel a pending enemy selection",
        "snippet": "#include \"UObject/SoftObjectPath.h\"\n\nvoid ClearEnemySelection(FSoftClassPath& Selection)\n{\n    Selection.Reset();\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Async Loading, Asset Streaming & Multithreading in C++",
        "slug": "cpp/async-loading-multithreading"
      },
      {
        "title": "UE 5.9 UPROPERTY / UFUNCTION / UCLASS / USTRUCT Specifier Finder",
        "slug": "reference/specifier-finder"
      },
      {
        "title": "Content Browser & Asset Management",
        "slug": "editor/content-browser-assets"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/CoreUObject/UObject/FSoftClassPath?application_version=5.9",
    "related": [
      "FSoftObjectPath",
      "FStreamableManager",
      "UAssetManager",
      "FObjectFinder",
      "FActorSpawnParameters",
      "UWorld"
    ]
  },
  {
    "name": "FObjectFinder",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "CoreUObject",
    "buildCs": "CoreUObject",
    "include": "UObject/ConstructorHelpers.h",
    "kind": "ConstructorHelpers nested struct template",
    "inherits": [
      "FGCObject"
    ],
    "children": [],
    "oneLiner": "Constructor helper that loads a default asset, such as the mesh of a pickup, while an object is being constructed.",
    "overview": "ConstructorHelpers::FObjectFinder<T> finds or loads an asset by its path and stores the result in Object. It is intended for constructors, where it commonly gives a component a default mesh, material, or sound. If the path contains no dot, the helper appends the asset name to form a full object path. Always check Succeeded() before using the result.",
    "whenToUse": "Use this helper only inside a constructor to establish defaults. For loading during gameplay, use soft references and FStreamableManager. ConstructorHelpers::FClassFinder<T> performs the equivalent constructor lookup for classes.",
    "properties": [
      {
        "name": "Object",
        "type": "TObjectPtr<T>",
        "desc": "The loaded object of type T, or a null pointer if the lookup failed."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FObjectFinder",
        "signature": "FObjectFinder(const TCHAR* ObjectToFind, uint32 InLoadFlags = LOAD_None)",
        "summary": "Synchronously finds or loads the requested object and checks that the call occurs during construction. Use a static local finder in the constructor to reuse the lookup.",
        "params": [
          [
            "ObjectToFind",
            "Asset path, optionally including the object name after a dot."
          ],
          [
            "InLoadFlags",
            "Loading flags. The default is LOAD_None."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Do not call this from BeginPlay or Tick; it checks that construction is in progress.",
        "snippetTitle": "Give a coin pickup a default mesh",
        "snippet": "#include \"UObject/ConstructorHelpers.h\"\n#include \"Components/StaticMeshComponent.h\"\n#include \"Engine/StaticMesh.h\"\n\n// In the pickup actor constructor. Mesh is the UStaticMeshComponent created there.\nConstructorHelpers::FObjectFinder<UStaticMesh> CoinMesh(\n    TEXT(\"/Engine/BasicShapes/Cylinder.Cylinder\"));\nif (CoinMesh.Succeeded() && Mesh)\n{\n    Mesh->SetStaticMesh(CoinMesh.Object);\n}"
      },
      {
        "name": "Succeeded",
        "signature": "bool Succeeded() const",
        "summary": "Returns true when the requested object was found or loaded.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Treat a failed lookup as a missing default and allow the designer to assign an asset later.",
        "snippetTitle": "Assign a default material only if it loads",
        "snippet": "#include \"UObject/ConstructorHelpers.h\"\n#include \"Components/StaticMeshComponent.h\"\n#include \"Materials/MaterialInterface.h\"\n\n// Call only from an actor constructor.\nUMaterialInterface* FindPickupMaterial()\n{\n    ConstructorHelpers::FObjectFinder<UMaterialInterface> Material(\n        TEXT(\"/Game/Pickups/M_Pickup.M_Pickup\"));\n    return Material.Succeeded() ? Material.Object.Get() : nullptr;\n}"
      },
      {
        "name": "AddReferencedObjects",
        "signature": "virtual void AddReferencedObjects(FReferenceCollector& Collector) override",
        "summary": "Reports the loaded object to garbage collection through FGCObject. Store the result in a UPROPERTY or a component when your actor needs to retain it.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Assign a default enemy class with the companion class finder",
        "snippet": "// In an actor or game mode constructor.\n// Include \"UObject/ConstructorHelpers.h\" and \"GameFramework/Pawn.h\".\nConstructorHelpers::FClassFinder<APawn> PlayerClass(\n    TEXT(\"/Game/Player/BP_Player.BP_Player_C\"));\nif (PlayerClass.Succeeded())\n{\n    DefaultPawnClass = PlayerClass.Class;\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Content Browser & Asset Management",
        "slug": "editor/content-browser-assets"
      },
      {
        "title": "Create Your First 5.9 Project",
        "slug": "start/first-project"
      },
      {
        "title": "Async Loading, Asset Streaming & Multithreading in C++",
        "slug": "cpp/async-loading-multithreading"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/CoreUObject/UObject/FObjectFinder?application_version=5.9",
    "related": [
      "FClassFinder",
      "FGCObject",
      "FSoftClassPath",
      "FSoftObjectPath",
      "UStaticMesh",
      "UStaticMeshComponent"
    ]
  },
  {
    "name": "FClassFinder",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "CoreUObject",
    "buildCs": "CoreUObject",
    "include": "UObject/ConstructorHelpers.h",
    "kind": "ConstructorHelpers nested struct template",
    "inherits": [
      "FGCObject"
    ],
    "children": [],
    "oneLiner": "Constructor helper that loads a default class, such as the Blueprint used for a player character or projectile.",
    "overview": "ConstructorHelpers::FClassFinder<T> finds or loads a class during construction and stores it as a TSubclassOf<T>. A game mode written in C++ can use it to select a Blueprint pawn as its default player class. If you pass a path without a dot, the helper appends the object name followed by _C to identify the generated Blueprint class.",
    "whenToUse": "Use FClassFinder for a default class in a constructor. Use FObjectFinder for assets such as meshes, and FSoftClassPath for class references that gameplay loads later.",
    "properties": [
      {
        "name": "Class",
        "type": "TSubclassOf<T>",
        "desc": "The class that was found, or null if loading failed. TSubclassOf restricts the stored class to T and its subclasses."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "FClassFinder",
        "signature": "FClassFinder(const TCHAR* ClassToFind)",
        "summary": "Loads the specified class and requires it to derive from T. The helper checks that it is being called during construction.",
        "params": [
          [
            "ClassToFind",
            "Path to the class. For a Blueprint, the full path ends in _C."
          ]
        ],
        "blueprint": "Class Defaults (select the class in the editor)",
        "snippetTitle": "Set the default player Blueprint for a game mode",
        "snippet": "// Include \"UObject/ConstructorHelpers.h\" and \"GameFramework/Pawn.h\".\n// Inside the constructor of an AGameModeBase subclass:\nConstructorHelpers::FClassFinder<APawn> Player(\n    TEXT(\"/Game/Player/BP_Player.BP_Player_C\"));\nif (Player.Succeeded())\n{\n    DefaultPawnClass = Player.Class;\n}"
      },
      {
        "name": "Succeeded",
        "signature": "bool Succeeded()",
        "summary": "Returns true if a matching class was loaded. Keep the existing default when it returns false.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "The loader adds found classes to the root set, so constructor lookups keep those classes in memory. Use soft references for large sets of classes that are only occasionally needed.",
        "snippetTitle": "Choose a default projectile class for a turret",
        "snippet": "#include \"UObject/ConstructorHelpers.h\"\n#include \"Templates/SubclassOf.h\"\n#include \"GameFramework/Actor.h\"\n\n// Call only from a constructor.\nTSubclassOf<AActor> FindTurretProjectile(TSubclassOf<AActor> Fallback)\n{\n    ConstructorHelpers::FClassFinder<AActor> Projectile(\n        TEXT(\"/Game/Projectiles/BP_Bullet\"));\n    return Projectile.Succeeded() ? Projectile.Class : Fallback;\n}"
      },
      {
        "name": "AddReferencedObjects",
        "signature": "virtual void AddReferencedObjects(FReferenceCollector& Collector) override",
        "summary": "Reports the stored class to the garbage collector. GetReferencerName returns FClassFinder to identify this helper during debugging.",
        "params": [],
        "blueprint": "C++ only",
        "snippetTitle": "Check a configured enemy class in a constructor helper",
        "snippet": "#include \"UObject/ConstructorHelpers.h\"\n#include \"GameFramework/Character.h\"\n\n// Call only from a constructor.\nUClass* FindEnemyCharacterClass()\n{\n    ConstructorHelpers::FClassFinder<ACharacter> Enemy(\n        TEXT(\"/Game/Enemies/BP_Guard.BP_Guard_C\"));\n    return Enemy.Succeeded() ? Enemy.Class.Get() : nullptr;\n}"
      }
    ],
    "relatedGuides": [
      {
        "title": "Content Browser & Asset Management",
        "slug": "editor/content-browser-assets"
      },
      {
        "title": "Create Your First 5.9 Project",
        "slug": "start/first-project"
      },
      {
        "title": "Using C++ and Blueprints Together (Hybrid Workflow)",
        "slug": "cpp/cpp-and-blueprints-together"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/CoreUObject/UObject/FClassFinder?application_version=5.9",
    "related": [
      "FObjectFinder",
      "FSoftClassPath",
      "FGCObject",
      "AGameModeBase",
      "APawn"
    ]
  },
  {
    "name": "UAssetImportTask",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "UnrealEd",
    "buildCs": "UnrealEd",
    "include": "AssetImportTask.h",
    "kind": "UObject subclass",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Editor-only description of a file to import, including its destination, overwrite behavior, and resulting assets.",
    "overview": "UAssetImportTask packages everything an editor tool needs to import one external file. Set the source filename and destination folder, choose whether to replace existing assets and whether to save, then submit the task with IAssetTools::ImportAssetTasks. Afterward, GetObjects returns the imported assets. This is useful for a tool that imports every texture or mesh an artist exports into a shared folder.",
    "whenToUse": "Use UAssetImportTask when an automated editor tool needs per-file import settings. It belongs to UnrealEd, so use it only from an editor module.",
    "properties": [
      {
        "name": "Filename",
        "type": "FString",
        "desc": "Path of the source file on disk to import."
      },
      {
        "name": "DestinationPath",
        "type": "FString",
        "desc": "Content folder where the asset will be imported, such as /Game/Imported."
      },
      {
        "name": "DestinationName",
        "type": "FString",
        "desc": "Optional custom asset name. Interchange ignores this field; set the name in an Interchange pipeline instead."
      },
      {
        "name": "bReplaceExisting",
        "type": "bool",
        "desc": "Whether to overwrite existing assets."
      },
      {
        "name": "bReplaceExistingSettings",
        "type": "bool",
        "desc": "Whether to replace existing settings when overwriting an asset."
      },
      {
        "name": "bAutomated",
        "type": "bool",
        "desc": "Whether to avoid showing dialogs during import."
      },
      {
        "name": "bSave",
        "type": "bool",
        "desc": "Whether to save the assets after importing."
      },
      {
        "name": "bAsync",
        "type": "bool",
        "desc": "Whether to import asynchronously for file formats that support asynchronous import."
      },
      {
        "name": "Factory",
        "type": "TObjectPtr<UFactory>",
        "desc": "Optional factory to use for the import."
      },
      {
        "name": "Options",
        "type": "TObjectPtr<UObject>",
        "desc": "Optional import options specific to the asset type."
      },
      {
        "name": "ImportedObjectPaths",
        "type": "TArray<FString>",
        "desc": "Paths of objects created or updated by the import."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetObjects",
        "signature": "const TArray<UObject*>& GetObjects() const",
        "summary": "Returns the imported objects. If the import is asynchronous and still running, this call waits until the results are ready.",
        "params": [],
        "blueprint": "Get Objects",
        "gotcha": "UAssetImportTask is a transient object. Keep a reference that garbage collection can see if an asynchronous task must remain alive beyond the current call. Use GetObjects rather than the deprecated Result property.",
        "snippetTitle": "Import an artist texture from an editor tool",
        "snippet": "#if WITH_EDITOR\n#include \"AssetImportTask.h\"\n#include \"AssetToolsModule.h\"\n#include \"IAssetTools.h\"\n\nint32 ImportIconTexture(const FString& SourceFile)\n{\n    UAssetImportTask* Task = NewObject<UAssetImportTask>();\n    Task->Filename = SourceFile;\n    Task->DestinationPath = TEXT(\"/Game/UI/Icons\");\n    Task->bReplaceExisting = true;\n    Task->bAutomated = true;\n    Task->bSave = true;\n\n    FAssetToolsModule::GetModule().Get().ImportAssetTasks({ Task });\n\n    int32 Count = 0;\n    for (UObject* Asset : Task->GetObjects())\n    {\n        if (Asset)\n        {\n            ++Count;\n            UE_LOG(LogTemp, Log, TEXT(\"Imported %s\"), *Asset->GetPathName());\n        }\n    }\n    return Count;\n}\n#endif"
      },
      {
        "name": "IsAsyncImportComplete",
        "signature": "bool IsAsyncImportComplete() const",
        "summary": "Returns whether asynchronous results are ready without waiting. Always returns true for a blocking import.",
        "params": [],
        "blueprint": "Is Async Import Complete",
        "snippetTitle": "Check an import before reading its results",
        "snippet": "#if WITH_EDITOR\n#include \"AssetImportTask.h\"\n\nbool LogCompletedImport(const UAssetImportTask* Task)\n{\n    if (!Task || !Task->IsAsyncImportComplete())\n    {\n        return false;\n    }\n    for (const FString& Path : Task->ImportedObjectPaths)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Imported or updated: %s\"), *Path);\n    }\n    return true;\n}\n#endif"
      }
    ],
    "relatedGuides": [
      {
        "title": "3D Asset Import & In-Editor Modeling Tools",
        "slug": "editor/asset-import-modeling"
      },
      {
        "title": "Content Browser & Asset Management",
        "slug": "editor/content-browser-assets"
      },
      {
        "title": "Editor Automation with Python",
        "slug": "editor/python-scripting"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Editor/UnrealEd/UAssetImportTask?application_version=5.9",
    "related": [
      "IAssetTools",
      "UEditorAssetSubsystem",
      "UPackage",
      "UTexture2D",
      "UStaticMesh"
    ]
  },
  {
    "name": "IAssetTools",
    "category": "Data Tables, Project Settings & Asset Loading",
    "categoryId": "wave13-data-assets-settings",
    "accent": "teal",
    "module": "AssetTools",
    "buildCs": "AssetTools",
    "include": "IAssetTools.h",
    "kind": "Interface",
    "inherits": [],
    "children": [],
    "oneLiner": "Editor interface for creating, duplicating, renaming, and importing assets.",
    "overview": "IAssetTools is the central editor interface for managing asset creation and imports. Obtain it through FAssetToolsModule::GetModule().Get(). An editor tool can use it to create an inventory data asset, duplicate a weapon asset as the starting point for a variant, or import several source files in one batch.",
    "whenToUse": "Use IAssetTools in editor modules that create or modify assets. Use the Asset Registry to search for existing assets without necessarily loading them.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "ImportAssetTasks",
        "signature": "virtual void ImportAssetTasks(const TArray<UAssetImportTask*>& ImportTasks) = 0",
        "summary": "Runs a group of configured import tasks. Each task stores its own results.",
        "params": [
          [
            "ImportTasks",
            "Configured tasks describing the files and destinations."
          ]
        ],
        "blueprint": "Import Asset Tasks",
        "snippetTitle": "Import a batch of level art files",
        "snippet": "#if WITH_EDITOR\n#include \"AssetImportTask.h\"\n#include \"AssetToolsModule.h\"\n#include \"IAssetTools.h\"\n#include \"UObject/StrongObjectPtr.h\"\n\nvoid ImportLevelArt(const TArray<FString>& Files)\n{\n    TArray<TStrongObjectPtr<UAssetImportTask>> KeepAlive;\n    TArray<UAssetImportTask*> Tasks;\n    for (const FString& File : Files)\n    {\n        UAssetImportTask* Task = NewObject<UAssetImportTask>();\n        Task->Filename = File;\n        Task->DestinationPath = TEXT(\"/Game/LevelArt\");\n        Task->bAutomated = true;\n        KeepAlive.Emplace(Task);\n        Tasks.Add(Task);\n    }\n    if (Tasks.Num() > 0)\n    {\n        FAssetToolsModule::GetModule().Get().ImportAssetTasks(Tasks);\n    }\n}\n#endif"
      },
      {
        "name": "CreateAsset",
        "signature": "virtual UObject* CreateAsset(const FString& AssetName, const FString& PackagePath, UClass* AssetClass, UFactory* Factory, FName CallingContext = NAME_None, bool bOverwriteExisting = false) = 0",
        "summary": "Creates an asset of the specified class in a content folder and returns the new object.",
        "params": [
          [
            "AssetName",
            "Name of the new asset."
          ],
          [
            "PackagePath",
            "Destination content folder."
          ],
          [
            "AssetClass",
            "Class of the asset to create."
          ],
          [
            "Factory",
            "Factory used to create the asset, or nullptr when no factory is needed."
          ],
          [
            "CallingContext",
            "Optional name identifying the calling operation."
          ],
          [
            "bOverwriteExisting",
            "Whether an existing asset may be overwritten. Defaults to false."
          ]
        ],
        "blueprint": "Create Asset",
        "snippetTitle": "Create a weapon Data Table",
        "snippet": "#if WITH_EDITOR\n#include \"AssetToolsModule.h\"\n#include \"IAssetTools.h\"\n#include \"Engine/DataTable.h\"\n#include \"Factories/DataTableFactory.h\"\n\nUDataTable* CreateWeaponTable(UScriptStruct* RowType)\n{\n    if (!RowType) return nullptr;\n    UDataTableFactory* Factory = NewObject<UDataTableFactory>();\n    Factory->Struct = RowType;\n\n    IAssetTools& Tools = FAssetToolsModule::GetModule().Get();\n    return Cast<UDataTable>(Tools.CreateAsset(\n        TEXT(\"DT_Weapons\"), TEXT(\"/Game/Data\"), UDataTable::StaticClass(), Factory));\n}\n#endif"
      },
      {
        "name": "DuplicateAsset",
        "signature": "virtual UObject* DuplicateAsset(const FString& AssetName, const FString& PackagePath, UObject* OriginalObject) = 0",
        "summary": "Creates a copy of an existing asset under a new name and location.",
        "params": [],
        "blueprint": "Duplicate Asset",
        "snippetTitle": "Make a separate table for hard-difficulty weapons",
        "snippet": "#if WITH_EDITOR\n#include \"AssetToolsModule.h\"\n#include \"IAssetTools.h\"\n#include \"Engine/DataTable.h\"\n\nUDataTable* DuplicateWeaponTable(UDataTable* Original)\n{\n    if (!Original) return nullptr;\n    IAssetTools& Tools = FAssetToolsModule::GetModule().Get();\n    UObject* Copy = Tools.DuplicateAsset(TEXT(\"DT_Weapons_Hard\"), TEXT(\"/Game/Data\"), Original);\n    if (Copy)\n    {\n        Tools.SyncBrowserToAssets(TArray<UObject*>{ Copy });\n    }\n    return Cast<UDataTable>(Copy);\n}\n#endif"
      },
      {
        "name": "CreateUniqueAssetName",
        "signature": "virtual void CreateUniqueAssetName(const FString& InBasePackageName, const FString& InSuffix, FString& OutPackageName, FString& OutAssetName) = 0",
        "summary": "Generates an unused package name and asset name from a base package name and a suffix.",
        "params": [],
        "blueprint": "Create Unique Asset Name",
        "snippetTitle": "Choose an unused name for a loot table copy",
        "snippet": "#if WITH_EDITOR\n#include \"AssetToolsModule.h\"\n#include \"IAssetTools.h\"\n#include \"Misc/PackageName.h\"\n\nUObject* CopyLootTable(UObject* Original)\n{\n    if (!Original) return nullptr;\n    IAssetTools& Tools = FAssetToolsModule::GetModule().Get();\n    FString PackageName, AssetName;\n    Tools.CreateUniqueAssetName(TEXT(\"/Game/Data/DT_Loot\"), TEXT(\"_Copy\"), PackageName, AssetName);\n    return Tools.DuplicateAsset(AssetName, FPackageName::GetLongPackagePath(PackageName), Original);\n}\n#endif"
      }
    ],
    "relatedGuides": [
      {
        "title": "3D Asset Import & In-Editor Modeling Tools",
        "slug": "editor/asset-import-modeling"
      },
      {
        "title": "Content Browser & Asset Management",
        "slug": "editor/content-browser-assets"
      },
      {
        "title": "Editor Automation with Python",
        "slug": "editor/python-scripting"
      }
    ],
    "officialUrl": "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Developer/AssetTools/IAssetTools?application_version=5.9",
    "related": [
      "UAssetImportTask",
      "UEditorAssetSubsystem",
      "UPackage",
      "UDataTable"
    ]
  }
];
