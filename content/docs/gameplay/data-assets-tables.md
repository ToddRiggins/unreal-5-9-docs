---
title: "Data Assets, Data Tables & Asset Manager"
description: "Build data-driven Unreal Engine 5.9 games with UDataAsset, UPrimaryDataAsset, UDataTable, soft references, Asset Bundles, and async loading via UAssetManager."
section: gameplay
order: 10
level: Intermediate
tags: [data-asset, data-table, asset-manager, soft-reference, async-loading, cpp, blueprint]
updated: "2027-01-02"
official:
  - title: "Asset Management in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/asset-management-in-unreal-engine?application_version=5.9"
  - title: "Data Assets in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine?application_version=5.9"
  - title: "Data-Driven Gameplay Elements in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/data-driven-gameplay-elements-in-unreal-engine?application_version=5.9"
---

Hard-coding item stats, enemy waves, or weapon definitions inside Blueprints or C++ works for a prototype, but quickly becomes painful to balance and expensive in memory. Unreal Engine 5.9 gives you three complementary tools for **data-driven design**: **Data Assets** for rich object-oriented definitions, **Data Tables** (and **Curve Tables**) for spreadsheet-style rows, and the **Asset Manager** for discovering and asynchronously streaming those assets without loading your whole game at startup.

## Data Assets vs. Data Tables vs. Curve Tables

Choosing the right container upfront prevents painful migrations later.

| Tool | Best for | Pros | Tradeoffs |
| --- | --- | --- | --- |
| **`UDataAsset`** | Simple standalone config objects (e.g., recoil profile, camera preset, loot rules) | Clean Details panel, supports inheritance and inline subobjects, no row-name lookups | Not tracked by Asset Manager as a Primary Asset unless you subclass `UPrimaryDataAsset` |
| **`UPrimaryDataAsset`** | First-class game entities: items, characters, abilities, quests, maps | Discovered automatically by `UAssetManager`, supports **Asset Bundles** and async chunked loading | Slightly more setup (registering Primary Asset Types in Project Settings) |
| **`UDataTable` (`FTableRowBase`)** | Flat, uniform rows you want to author or balance in Excel/Google Sheets (CSV/JSON) | Fast CSV/JSON import & reimport, easy bulk editing, works with [`FDataTableRowHandle`](../../../api/classes/FDataTableRowHandle/index.html) | All rows share one C++/Blueprint struct; loading a Data Table loads every **hard** reference inside every row |
| **`UCurveTable`** | Numeric scaling curves by level or difficulty (XP thresholds, damage falloff) | Supports linear, constant, and cubic interpolation directly from CSV/JSON | Numeric values only (no meshes, textures, or strings) |

:::warning Watch out for Data Table hard references
If a `UDataTable` row stores a hard `UStaticMesh*` or `UTexture2D*` pointer instead of a `TSoftObjectPtr`, referencing **one** row forces Unreal to load the meshes and textures for **every** row in the entire table. Always use soft references in Data Tables for heavy art and audio assets.
:::

## Creating a Data Asset (`UPrimaryDataAsset`)

Subclassing `UPrimaryDataAsset` lets both designers (in the Content Browser via **Miscellaneous → Data Asset**) and the **Asset Manager** treat each asset as a named, streamable record.

### Data Asset in C++

```cpp
// ItemDataAsset.h
#pragma once

#include "CoreMinimal.h"
#include "Engine/DataAsset.h"
#include "ItemDataAsset.generated.h"

class UStaticMesh;
class UTexture2D;

UCLASS(BlueprintType)
class MYGAME_API UItemDataAsset : public UPrimaryDataAsset
{
    GENERATED_BODY()

public:
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Item")
    FText DisplayName;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Item")
    int32 MaxStackSize = 1;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Item")
    float WeightKg = 0.5f;

    // Loaded only when the "UI" bundle is requested
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Visuals", meta = (AssetBundles = "UI"))
    TSoftObjectPtr<UTexture2D> Icon;

    // Loaded only when the "World" bundle is requested
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Visuals", meta = (AssetBundles = "World"))
    TSoftObjectPtr<UStaticMesh> PickupMesh;

    virtual FPrimaryAssetId GetPrimaryAssetId() const override
    {
        return FPrimaryAssetId(FPrimaryAssetType(TEXT("Item")), GetFName());
    }
};
```

### Data Asset in Blueprint

1. In the Content Browser, click **Add → Blueprint Class**, expand **All Classes**, and pick **PrimaryDataAsset**. Name it `PDA_ItemDefinition`.
2. Add variables such as `DisplayName` (**Text**), `MaxStackSize` (**Integer**), `Icon` (**Soft Object Reference → Texture2D**), and `PickupMesh` (**Soft Object Reference → StaticMesh**).
3. To create individual items, right-click in the Content Browser → **Miscellaneous → Data Asset**, choose `PDA_ItemDefinition`, and name it `DA_HealthPotion`.
4. Fill in the Details panel. Because `Icon` and `PickupMesh` are soft references, referencing `DA_HealthPotion` keeps memory tiny until you explicitly load them.

## Creating and Querying a Data Table

A `UDataTable` is backed by a struct deriving from [`FTableRowBase`](../../../api/classes/FTableRowBase/index.html) (in C++) or a Blueprint **Structure** asset. Use [`UDataTableFunctionLibrary`](../../../api/classes/UDataTableFunctionLibrary/index.html) to list rows or import and export table data in the editor, and [`UCompositeDataTable`](../../../api/classes/UCompositeDataTable/index.html) to combine several tables that share a row type. For project-wide configuration, see [`UDeveloperSettings`](../../../api/classes/UDeveloperSettings/index.html).

### Data Table in C++

```cpp
// WeaponRow.h
#pragma once

#include "CoreMinimal.h"
#include "Engine/DataTable.h"
#include "WeaponRow.generated.h"

class USkeletalMesh;

USTRUCT(BlueprintType)
struct FWeaponStatsRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadOnly)
    FText WeaponName;

    UPROPERTY(EditAnywhere, BlueprintReadOnly)
    float BaseDamage = 25.f;

    UPROPERTY(EditAnywhere, BlueprintReadOnly)
    float FireRateRPM = 600.f;

    UPROPERTY(EditAnywhere, BlueprintReadOnly)
    TSoftObjectPtr<USkeletalMesh> WeaponMesh;
};

// Looking up a row safely in C++:
void AMyWeapon::ApplyStats(const FDataTableRowHandle& RowHandle)
{
    static const FString Context(TEXT("AMyWeapon::ApplyStats"));
    if (const FWeaponStatsRow* Row = RowHandle.GetRow<FWeaponStatsRow>(Context))
    {
        Damage = Row->BaseDamage;
        FireInterval = 60.f / FMath::Max(1.f, Row->FireRateRPM);
    }
}
```

### Data Table in Blueprint

1. Create a **Structure** (`S_WeaponStats`) or use the C++ `FWeaponStatsRow`.
2. Right-click in the Content Browser → **Miscellaneous → Data Table**, pick your row struct, and name it `DT_Weapons`.
3. Add rows directly in the Data Table Editor, or export/import **CSV** and **JSON** files (with a leading `Name` column for row keys).
4. Expose an `FDataTableRowHandle` (**Data Table Row Handle**) variable on your Actor so designers get a safe dropdown of both the table and valid row names instead of error-prone raw `FName` strings.

```blueprint
{
  "id": "data-table-async-load",
  "graph": "Event Graph",
  "title": "Look up a Data Table row and async-load its soft mesh reference",
  "caption": "Safe Data Table lookup paired with Async Load Asset: the mesh streams in off the game thread before being assigned to the component.",
  "gapX": 62,
  "rowGap": 46,
  "nodes": [
    {"id":"ev","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"handle","type":"variable","title":"Weapon Row Handle","col":0,"row":1,"outputs":["struct"]},
    {"id":"getrow","type":"function","title":"Get Data Table Row","col":1,"row":0,"inputs":["exec","object:Data Table","name:Row Name"],"outputs":["exec:Row Found","exec:Row Not Found","struct:Out Row"]},
    {"id":"brk","type":"pure","title":"Break FWeaponStatsRow","col":2,"row":1,"inputs":["struct:In"],"outputs":["text:Weapon Name","float:Base Damage","softobject:Weapon Mesh"]},
    {"id":"load","type":"function","title":"Async Load Asset","latent":true,"col":3,"row":0,"inputs":["exec","softobject:Asset"],"outputs":["exec:Completed","object:Object"]},
    {"id":"cast","type":"cast","title":"Cast To SkeletalMesh","col":4,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As Skeletal Mesh"]},
    {"id":"setmesh","type":"function","title":"Set Skeletal Mesh Asset","col":5,"row":0,"inputs":["exec","component:Target","object:New Mesh"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> getrow",
    "getrow.rowfound -> load",
    "getrow.outrow -> brk.in",
    "brk.weaponmesh -> load.asset",
    "load.completed -> cast",
    "load.object -> cast.object",
    "cast -> setmesh",
    "cast.asskeletalmesh -> setmesh.newmesh"
  ],
  "comments": [
    {"title":"1. Read lightweight row data","nodes":["ev","handle","getrow","brk"],"color":"#2e7d32"},
    {"title":"2. Stream heavy mesh asynchronously","nodes":["load","cast","setmesh"],"color":"#1e5d8c"}
  ]
}
```

## Hard References vs. Soft References

Understanding references is the single biggest lever for keeping load times and RAM under control in Unreal Engine.

| Reference type | C++ type | Blueprint pin | Memory behavior |
| --- | --- | --- | --- |
| **Hard Object Reference** | `TObjectPtr<UStaticMesh>` | Blue Object Reference | Loaded immediately whenever the owning asset loads |
| **Hard Class Reference** | `TSubclassOf<AActor>` | Purple Class Reference | Loads the Blueprint class **and** every hard reference inside it on load |
| **Soft Object Reference** | `TSoftObjectPtr<UStaticMesh>` | Light-blue Soft Object Reference | Stores only the asset path (`FSoftObjectPath`); zero memory until loaded |
| **Soft Class Reference** | `TSoftClassPtr<AActor>` | Light-purple Soft Class Reference | Stores only the class path; ideal for enemy spawners, UI screens, and weapon classes |

:::tip Audit reference chains with the Reference Viewer & Size Map
Right-click any asset or Blueprint in the Content Browser and open **Reference Viewer** (`Alt + Shift + R`) to see everything it pulls into memory, or open **Size Map** to visualize the exact disk and memory footprint of a single asset's hard reference graph. See [Content Browser & Asset Management](doc:editor/content-browser-assets) for details.
:::

## Configuring and Using `UAssetManager`

`UAssetManager` is a singleton that scans directories you configure, builds a registry of **Primary Assets**, supports **Asset Bundles** (tagged subsets of soft references), and coordinates async streaming via `FStreamableManager`.

### 1. Register Primary Asset Types in Project Settings

:::steps
1. Open **Project Settings → Game → Asset Manager → Primary Asset Types to Scan**.
2. Click **+** to add an entry (for example, **Primary Asset Type**: `Item`).
3. Set **Asset Base Class** to `ItemDataAsset` (or your `PDA_ItemDefinition` Blueprint class; check **Has Blueprint Classes** if using Blueprint subclasses).
4. Add your content folder(s) under **Directories** (e.g., `/Game/Data/Items`).
5. Under **Rules**, set **Cook Rule** to **Always Cook** so packaged builds automatically include every item asset in that directory even if no level hard-references it.
:::

### 2. Async Loading with Asset Bundles

With `meta = (AssetBundles = "UI")` on your `TSoftObjectPtr` properties, an inventory screen can load *only* the lightweight 2D icons for 200 items without touching their 3D world meshes.

#### Async loading in C++

```cpp
#include "Engine/AssetManager.h"

void UInventorySubsystem::LoadItemForUI(const FPrimaryAssetId& ItemId)
{
    UAssetManager& Manager = UAssetManager::Get();
    const TArray<FName> Bundles = { FName(TEXT("UI")) };

    Manager.LoadPrimaryAsset(
        ItemId,
        Bundles,
        FStreamableDelegate::CreateUObject(this, &UInventorySubsystem::OnItemLoaded, ItemId)
    );
}

void UInventorySubsystem::OnItemLoaded(FPrimaryAssetId ItemId)
{
    UAssetManager& Manager = UAssetManager::Get();
    if (UItemDataAsset* Item = Cast<UItemDataAsset>(Manager.GetPrimaryAssetObject(ItemId)))
    {
        // Icon is guaranteed loaded here because we requested the "UI" bundle
        UTexture2D* Icon = Item->Icon.Get();
        OnItemIconReady.Broadcast(ItemId, Icon);
    }
}
```

#### Async loading in Blueprint

Use **Async Load Primary Asset** (passing the **Primary Asset Id** and **Load Bundles** array such as `["UI"]`). When **Completed** fires, cast the returned **Object** to your `PrimaryDataAsset` subclass and call **Resolve Soft Reference** on the bundled property. Call **Unload Primary Asset** when the menu closes to release the bundle's handle.

```blueprint
{
  "id": "async-load-primary-asset",
  "graph": "Event Graph",
  "title": "Async Load Primary Asset with UI bundle",
  "caption": "Load a Primary Data Asset and only its UI Asset Bundle before updating a widget icon.",
  "gapX": 66,
  "rowGap": 44,
  "nodes": [
    {"id":"ev","type":"event","title":"Event Open Inventory","col":0,"row":0,"outputs":["exec","struct:Item Asset Id"]},
    {"id":"bundles","type":"pure","title":"Make Array","col":0,"row":1,"inputs":["name:[0]=UI"],"outputs":["name[]:Array"]},
    {"id":"load","type":"function","title":"Async Load Primary Asset","latent":true,"col":1,"row":0,"inputs":["exec","struct:Primary Asset","name[]:Load Bundles"],"outputs":["exec:Completed","object:Object"]},
    {"id":"cast","type":"cast","title":"Cast To PDA_ItemDefinition","col":2,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As Item Def"]},
    {"id":"geticon","type":"pure","title":"Resolve Soft Reference","col":3,"row":1,"inputs":["softobject:Input"],"outputs":["object:Return Value"]},
    {"id":"setbrush","type":"function","title":"Set Brush from Texture","col":3,"row":0,"inputs":["exec","object:Target","object:Texture"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> load",
    "ev.itemassetid -> load.primaryasset",
    "bundles.array -> load.loadbundles",
    "load.completed -> cast",
    "load.object -> cast.object",
    "cast -> setbrush",
    "cast.asitemdef -> geticon.input",
    "geticon.returnvalue -> setbrush.texture"
  ]
}
```

### 3. Direct `FStreamableManager` for Arbitrary Soft Paths

When you don't need Primary Assets (for example, loading a single level-specific audio cue or cosmetic mesh from a `TSoftObjectPtr`), request it directly through `UAssetManager::GetStreamableManager()`:

```cpp
TSharedPtr<FStreamableHandle> Handle = UAssetManager::GetStreamableManager().RequestAsyncLoad(
    MeshSoftPtr.ToSoftObjectPath(),
    FStreamableDelegate::CreateWeakLambda(this, [this]()
    {
        if (UStaticMesh* LoadedMesh = MeshSoftPtr.Get())
        {
            MeshComp->SetStaticMesh(LoadedMesh);
        }
    })
);
```

:::note Keep the `FStreamableHandle` alive if you want the asset pinned
`RequestAsyncLoad` keeps the loaded assets referenced as long as the returned `TSharedPtr<FStreamableHandle>` is alive (or until you call `Handle->ReleaseHandle()`). If you discard the handle, the asset becomes eligible for garbage collection on the next GC pass unless something else holds a strong reference to it.
:::

## Related Guides

- [Content Browser & Asset Management](doc:editor/content-browser-assets) — Reference Viewer, Size Map, redirectors, and folder layout.
- [Saving & Loading](doc:gameplay/save-load) — Save Primary Asset IDs (`FPrimaryAssetId`) instead of object pointers inside `USaveGame`.
- [Strings, Containers & Memory](doc:cpp/strings-containers-memory) — `TObjectPtr`, `TWeakObjectPtr`, `TSoftObjectPtr`, and garbage collection.
