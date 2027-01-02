---
title: "Content Browser & Asset Management"
description: "Master the Unreal Editor Content Browser: interface, search and filters, collections, importing, references, migration, naming conventions, and loading assets from C++."
section: editor
order: 1
level: Beginner
tags: [content-browser, assets, asset-management, editor]
updated: "2027-01-02"
official:
  - title: "Content Browser in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/content-browser-in-unreal-engine?application_version=5.9"
  - title: "Content Browser Interface"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/content-browser-interface-in-unreal-engine?application_version=5.9"
  - title: "Filters and Collections"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/filters-and-collections-in-unreal-engine?application_version=5.9"
  - title: "Advanced Search Syntax"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/advanced-search-syntax-in-unreal-engine?application_version=5.9"
  - title: "Content Browser Settings"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/content-browser-settings-in-unreal-engine?application_version=5.9"
---

The Content Browser is the Unreal Editor's project explorer and asset workshop. Every Blueprint, Static or Skeletal Mesh, Material, Texture, sound, animation, Sequence, input asset, and Data Asset is created, imported, organized, and managed here. Its search syntax, reference tools, and folder conventions quickly repay the time spent learning them.

The Content Browser is distinct from the Content Drawer, a temporary instance that hides when it loses focus. Up to four docked Content Browsers can be open at once, each with its own folder, filters, and search state. This page covers the interface, importing, search, collections, references, migration, source control, and loading assets from C++.

## Content Browser anatomy

| Region | Purpose |
| --- | --- |
| Navigation bar | **Add** (create or add existing assets), **Import**, **Save All**, history back/forward, and the breadcrumb path. |
| Sources panel | Folder tree for the project, plus Favorites, Engine Content, plugin content, C++ classes, and Developers folders when enabled. |
| Collections | User-defined groups of asset references (shared, private, or local). |
| Filters column | Built-in and custom filters that toggle visible asset types. |
| Search bar | Text search, Filters menu, **Save Search**, and previous searches. |
| Asset View | Tiles, list, or columns of the current folder or Collection; shows the asset count. |
| Settings | View type, visible content, search options, thumbnails, and **Export to CSV** (Columns view). |

Open it from **Window**, the Main Toolbar's **Create** menu, or the **Content Drawer** button on the bottom toolbar. Right-click its tab and choose **Move to Sidebar** to collapse it to a sidebar tab.

### Content Drawer

The **Content Drawer** is a special Content Browser that minimizes when it loses focus. Open it from the bottom-left toolbar button or with <kbd>Ctrl</kbd>+<kbd>Space</kbd> (Windows) / <kbd>Cmd</kbd>+<kbd>Space</kbd> (macOS). Click **Dock in Layout** to keep it open as a normal docked Content Browser; you can still open a new drawer afterward.

## Importing, creating, and saving assets

Use **Import** or drag files from the operating system into the Asset View. Unreal Engine 5.9 imports through the Interchange framework by default for common formats (FBX, OBJ, glTF, textures, audio, and more), showing import options before assets land. Create native assets with **Add**, by right-clicking the Asset View, or from the **Create** menu.

- Click **Save All** after imports or bulk edits; unsaved assets are dirty until saved.
- Never move, rename, or delete `.uasset` and `.umap` files in Explorer or Finder. They contain internal package paths and references; use the Content Browser or Python APIs instead.

## Search, filters, and collections

Typing in the Search bar filters by partial name. The Filters menu adds type or state filters; filters are additive (Static Mesh + Blueprint shows both), saved locally, and shared across projects. **Recently Opened** shows up to 20 recently opened assets in the selected folder, adjustable in **Edit > Editor Preferences > Content Browser**.

### Advanced search syntax

| Syntax | Meaning | Example |
| --- | --- | --- |
| `Name=`, `Path=`, `Type=` / `Class=` | Special keys; `Type` aliases `Class`. | `Type==Blueprint` |
| `ParentClass=`, `Collection=` / `Tag=` | Parent class or Collection membership. | `Collection=HeroProps` |
| Metadata key + comparison | Metadata such as triangle counts, UV channels, collision primitives. | `Triangles>1500`, `UVChannels>2` |
| `=`, `!=`, `<`, `<=`, `>`, `>=` | Equality and numeric comparisons. | `CollisionPrims!=0` |
| `AND`, `OR`, `NOT` (`&&`, `\|\|`, `!`) | Combine expressions; parentheses resolve precedence. | `(Type==Material AND BlendMode==Translucent) OR Type==Blueprint` |
| `-term`, `+term` | Exclude matches, or force exact text matching. | `-Sky`, `+Sky` |
| `...` | Prefix or suffix anchor. | `Bla...`, `...ast` |

Quoted strings can contain spaces (`Name="Blast"`). Search covers asset class names, paths, and Collection names depending on Search options. Save a search as a custom filter or Collection from the Save Search button.

### Collections

Collections are named sets of **references** to assets, not containers. An asset stays in its real folder and can belong to several Collections. Collections can be **Shared** (visible to other users), **Private** (invited users only), or **Local** (your machine only); the first two require a multi-user project.

Create one with **+** in the Collections panel, then drag assets onto it or use **Manage Collections** in an asset's context menu. Adding an asset to a child Collection also adds it to its parent. Pressing <kbd>Delete</kbd> while viewing a Collection can delete the asset itself after confirmation; to remove only the Collection entry, toggle its check mark or use **Manage Collections**. Deleting a Collection never deletes its assets.

## Folders, naming, and redirects

`Content` maps to the `/Game` mount point; engine and plugin content mount separately, so game asset paths begin with `/Game/`. Use a predictable layout and stick to it:

```text
Content/MyProject/
  Characters/  Blueprints/  Weapons/  Environment/
  Materials/   Meshes/      Textures/ Animations/
  UI/          Audio/       Input/    Data/  Maps/
```

Prefix asset names by type:

| Prefix | Asset type | Prefix | Asset type |
| --- | --- | --- | --- |
| `BP_` | Blueprint class | `WBP_` | Widget Blueprint |
| `ABP_` | Animation Blueprint | `M_` / `MI_` | Material / Material Instance |
| `T_` | Texture | `SM_` / `SK_` | Static / Skeletal Mesh |
| `NS_` | Niagara System | `DA_` | Data Asset |
| `L_` | Level (`.umap`) | `IA_` / `IMC_` | Input Action / Mapping Context |

Avoid spaces and special characters. Renaming or moving in the editor fixes known references and can leave a **redirector** at the old path so old references still resolve. Once everything points to the new location, right-click the folder and run **Fix Up Redirectors** before saving or submitting.

## References, migration, bulk actions, and source control

Before deleting or moving an asset, right-click it and open the **Reference Viewer**. It graphs the asset's references and dependencies, showing what would break and whether links are hard references (loaded with the referrer) or soft references (loaded on demand). **Size Map** visualizes the disk size of an asset and everything it pulls in.

- **Migrate** — **Asset Actions > Migrate** copies the selected assets and dependencies into another project's `Content` folder. Review the dependency list; one Material can drag in a large texture tree.
- **Property Matrix** — with multiple assets of one type selected, **Asset Actions > Bulk Edit via Property Matrix** (where available) edits shared properties in a spreadsheet.
- **Find in Content Browser** — jumps to an asset from a reference or the Main Toolbar's level button. Lock a Content Browser if it should not follow such requests.
- **Source control** — with a provider connected (**Revision Control** in the bottom toolbar), the Content Browser adds status overlays, a state filter, and a right-click **Source Control** menu for **Check Out**, **Mark for Add**, **Submit**, and **Revert**. Unreal Engine 5.9 also adds the experimental Lore plugin; see [Lore Version Control & Workflow](doc:editor/lore-version-control).

## Using assets from C++ and Blueprint

### The C++ way

For assets that must be ready when an actor is constructed, use [`ConstructorHelpers::FObjectFinder`](../../../api/classes/FObjectFinder/index.html) in the constructor. It is a hard reference: the asset loads with the class and is cooked with it. The path is `Package.AssetName`, so a mesh at `Content/Props/SM_Crate` is `/Game/Props/SM_Crate.SM_Crate`.

`FObjectFinder` runs only inside a constructor. Save the mesh in the Content Browser before that constructor runs. If the asset is missing, `Succeeded()` is false and the component stays empty until you compile again or restart the editor, which builds the class default object once more. The equivalent helper for loading a default class is [`ConstructorHelpers::FClassFinder`](../../../api/classes/FClassFinder/index.html).

`MYPROJECT_API` is the export macro for a module named `MyProject` (the module name in capitals, plus `_API`).

**`MyCrate.h`**

```cpp
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MyCrate.generated.h"

class UStaticMeshComponent;

UCLASS()
class MYPROJECT_API AMyCrate : public AActor
{
    GENERATED_BODY()

public:
    AMyCrate();

protected:
    UPROPERTY(VisibleAnywhere, Category = "Assets")
    TObjectPtr<UStaticMeshComponent> Mesh;
};
```

**`MyCrate.cpp`**

```cpp
#include "MyCrate.h"
#include "UObject/ConstructorHelpers.h"
#include "Engine/StaticMesh.h"
#include "Components/StaticMeshComponent.h"

AMyCrate::AMyCrate()
{
    Mesh = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Mesh"));
    RootComponent = Mesh;

    static ConstructorHelpers::FObjectFinder<UStaticMesh> MeshAsset(
        TEXT("/Game/Props/SM_Crate.SM_Crate"));
    if (MeshAsset.Succeeded())
    {
        Mesh->SetStaticMesh(MeshAsset.Object);
    }
}
```

For optional content, use a soft reference. `FSoftObjectPath` stores the path, and `TSoftObjectPtr<T>` adds type safety and a picker in the Details panel. `LoadSynchronous()` blocks the game thread until the asset is in memory. Call it for small assets. For anything large, use the async load below.

**`MyActor.h`**

```cpp
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MyActor.generated.h"

class UTexture2D;

UCLASS()
class MYPROJECT_API AMyActor : public AActor
{
    GENERATED_BODY()

public:
    AMyActor();

    UPROPERTY(EditAnywhere, Category = "Assets")
    TSoftObjectPtr<UTexture2D> Icon;

    UFUNCTION(BlueprintCallable, Category = "Assets")
    void LoadIconIfNeeded();

    UFUNCTION(BlueprintCallable, Category = "Assets")
    void LoadIconAsync();

    UPROPERTY(VisibleAnywhere, Category = "Assets")
    TObjectPtr<UTexture2D> LoadedIcon;

private:
    void OnIconLoaded();

    TSharedPtr<struct FStreamableHandle> IconHandle;
};
```

**`MyActor.cpp`**

```cpp
#include "MyActor.h"
#include "Engine/AssetManager.h"
#include "Engine/StreamableManager.h"
#include "Engine/Texture2D.h"

AMyActor::AMyActor()
{
}

void AMyActor::LoadIconIfNeeded()
{
    if (Icon.IsNull())
    {
        Icon = TSoftObjectPtr<UTexture2D>(
            FSoftObjectPath(TEXT("/Game/UI/T_MyIcon.T_MyIcon")));
    }
    if (UTexture2D* Texture = Icon.LoadSynchronous())
    {
        LoadedIcon = Texture;
    }
}

void AMyActor::LoadIconAsync()
{
    if (Icon.IsNull())
    {
        Icon = TSoftObjectPtr<UTexture2D>(
            FSoftObjectPath(TEXT("/Game/UI/T_MyIcon.T_MyIcon")));
    }

    IconHandle = UAssetManager::GetStreamableManager().RequestAsyncLoad(
        Icon.ToSoftObjectPath(),
        FStreamableDelegate::CreateUObject(this, &AMyActor::OnIconLoaded));
}

void AMyActor::OnIconLoaded()
{
    LoadedIcon = Icon.Get();
}
```

Keep `IconHandle` until `OnIconLoaded` runs. `RequestAsyncLoad` lives on `UAssetManager::GetStreamableManager()` (`Engine/AssetManager.h`, `Engine/StreamableManager.h`). When the load finishes, `Icon.Get()` returns the texture.

The same Asset Manager scans Primary Assets. Set the types in **Project Settings > Asset Manager** (`PrimaryAssetTypesToScan` in `DefaultGame.ini`). `UAssetManager::GetPrimaryAssetIdForObject` returns the id of an object that scan registered.

### The Blueprint way

Drag an asset from the Content Browser into a level, onto a component slot, or onto a **Set Static Mesh** / **Set Material** pin. A mesh dropped on a Static Mesh component is an **Object Reference**: a hard reference, loaded with the Blueprint.

A variable's type picker has four reference kinds:

- **Object Reference** — hard reference to an object. The asset loads with the Blueprint. In C++ this is `TObjectPtr<UStaticMesh>` or `UStaticMesh*`.
- **Class Reference** — hard reference to a class. In C++ this is `TSubclassOf<T>`.
- **Soft Object Reference** — a path. The asset does not load with the Blueprint. Load it with **Async Load Asset**, and use the **Completed** pin. The **Then** pin fires immediately, before the object exists. **Load Asset Blocking** loads on the same frame and stalls the game thread.
- **Soft Class Reference** — a path to a class. Load it with **Async Load Class Asset**.

Keep heavy textures and meshes as soft references so opening the Blueprint does not pull them into memory.

**Set Static Mesh** assigns a hard object reference. In a Construction Script, the **New Mesh** pin is that reference:

```blueprint
{
  "id": "set-static-mesh",
  "graph": "Construction Script",
  "gapX": 56,
  "title": "Construction Script calls Set Static Mesh on the Mesh component and passes SM_Crate to New Mesh",
  "caption": "Hard reference: Set Static Mesh on the Static Mesh component. New Mesh is an Object Reference, so SM_Crate loads with the Blueprint.",
  "nodes": [
    {"id":"cs","type":"event","title":"Construction Script","col":0,"row":0,"outputs":["exec"]},
    {"id":"mesh","type":"pure","title":"Get Mesh","subtitle":"Static Mesh Component","col":1,"row":1,"outputs":["object:Mesh"]},
    {"id":"set","type":"function","title":"Set Static Mesh","subtitle":"Target is Static Mesh Component","col":2,"row":0,"inputs":["exec","object:Target","object:New Mesh=SM_Crate"],"outputs":["exec","bool:Return Value"]}
  ],
  "links": ["cs -> set","mesh.mesh -> set.target"]
}
```

**Async Load Asset** is the soft-object load. Wire **Completed**, and read **Object** from that pin. Leave **Then** unconnected if you need the loaded asset.

```blueprint
{
  "id": "async-load-asset",
  "graph": "Event Graph",
  "gapX": 56,
  "title": "BeginPlay feeds a Soft Object Reference to Async Load Asset, and Completed writes the loaded object into Loaded Icon",
  "caption": "Soft Object Reference: Async Load Asset. Then continues at once. Completed fires when the load finishes, and Object is the texture. Load Asset Blocking is the synchronous node and stalls the frame.",
  "nodes": [
    {"id":"begin","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"icon","type":"pure","title":"Get Icon","subtitle":"Soft Object Reference","col":1,"row":1,"outputs":["softobject:Icon"]},
    {"id":"load","type":"function","title":"Async Load Asset","subtitle":"Latent","latent":true,"col":2,"row":0,"inputs":["exec","softobject:Asset"],"outputs":["exec","exec:Completed","object:Object"]},
    {"id":"use","type":"function","title":"Set Loaded Icon","col":3,"row":0,"inputs":["exec","object:Loaded Icon"],"outputs":["exec"]}
  ],
  "links": ["begin -> load","icon.icon -> load.asset","load.completed -> use","load.object -> use.loadedicon"]
}
```

## Pitfalls and next steps

- Deleting an asset from a Collection view can delete the asset, not just the Collection entry.
- Redirectors pile up after renames; fix them up and save before committing.
- Hard references in constructors keep an asset and its dependencies loaded; use soft references for optional content.
- `FObjectFinder` only searches from a constructor. If `SM_Crate` is not saved yet, the mesh component stays empty until the class is constructed again.
- If a Content Browser stops following selection, check **Lock Content Browser** in its Settings menu.

Next, see [Actors, Levels & the Outliner](doc:editor/actors-levels-outliner) for placing assets in a world, and [Editor Automation with Python](doc:editor/python-scripting) for batch asset operations. For the viewport and overall layout, read [Unreal Editor Tour & Viewport Controls](doc:start/editor-tour).
