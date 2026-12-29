# Create Your First 5.9 Project

> Go from the Unreal Project Browser to a running, editable, and packageable game: choose a template, learn the project folders, place an actor, and hit Play.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/first-project/
Section: Getting Started
Updated: 2026-12-28

Launching Unreal Engine 5.9 opens the **Unreal Project Browser** if no project is loaded. It is the starting point for new projects, recent projects, and templates. In roughly thirty minutes you can create a project, walk around it, add an interactive actor, and make a first packaged build.

:::tip Read alongside
This page assumes you have completed [Install & Set Up](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/install-setup/) and at least skimmed the [Editor Tour](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/editor-tour/). If a panel name looks unfamiliar, the tour explains it.
:::

## 1. Choose a template

1. In the Project Browser, select the **Games** category (or **Film / Video & Live Events**, **Architecture**, **Automotive**, **Simulation**, or **Other** for non-game projects).
2. Pick **First Person** for a simple shooter/exploration starting point, or **Third Person** for a character with a follow camera. Both ship in Blueprint and C++ variants; 5.9 templates also include variant sub-modes such as Horror and Shooter for First Person.
3. Configure the project:

| Setting | What it controls | Suggested first choice |
| --- | --- | --- |
| **Language** | Blueprint-only or C++ project | **Blueprint** if you are new; **C++** if you have Visual Studio/Rider configured |
| **Target Platform** | Desktop or Mobile defaults and input/touch choices | **Desktop** |
| **Quality Preset** | Initial rendering/scalability defaults | **Maximum** if you have a discrete GPU; **Scalable** for integrated GPUs or laptops |
| **Starter Content** | Extra pack of props, materials, and textures | Enable — useful for learning and prototyping |
| **Project Location** | Folder where the project directory is created | A short path on a fast drive, no cloud-synced folders |
| **Project Name** | Directory name, module name, and default window title | `MyFirstGame` (letters, digits, underscores; no spaces) |

4. Click **Create**. The editor compiles initial shaders — the first load can take several minutes. Subsequent loads use the Derived Data Cache and start much faster.

:::note Templates are starting points, not requirements
Every template can be changed later. You can delete template content, replace the Pawn/GameMode/PlayerController classes, or start from **Blank**. Template assets live under `Content/` and template source under `Source/`.
:::

## 2. Know your project folder

A new C++ project has this structure on disk:

```text
MyFirstGame/
├─ MyFirstGame.uproject          # Project descriptor: engine association, modules, plugins
├─ Config/                       # DefaultEngine.ini, DefaultGame.ini, DefaultInput.ini, DefaultEditor.ini
├─ Content/                      # All assets (.uasset) and maps (.umap); mirrored by Content Browser
│  ├─ FirstPerson/               # Template content
│  └─ LevelPrototyping/          # Template blockout meshes
├─ Source/                       # Present for C++ projects
│  └─ MyFirstGame/
│     ├─ MyFirstGame.Build.cs    # Module dependencies
│     ├─ MyFirstGame.cpp/.h      # Module implementation
│     └─ ...                     # Game classes
├─ Plugins/                      # Optional project-specific plugins (create when needed)
├─ Saved/                        # Logs, config user settings, autosaves, profiling, screenshots
├─ Intermediate/                 # Build intermediates (safe to delete when the editor is closed)
├─ Binaries/                     # Compiled binaries
└─ DerivedDataCache/             # Locally generated shader/DDC data (if placed in-project)
```

| Folder | Put it in version control? | Notes |
| --- | --- | --- |
| `Content/`, `Config/`, `Source/`, `Plugins/`, `.uproject` | Yes | The project itself |
| `Saved/`, `Intermediate/`, `Binaries/`, `DerivedDataCache/` | No | Generated; ignore with `.gitignore` or Perforce/Lore rules |

## 3. Take a quick tour of what loaded

When the editor finishes opening:

- The **Level Viewport** shows the template map. Hold **RMB** and use **WASD**, **E**, and **Q** to fly around; press **F** to focus selected actors.
- The **Outliner** (top-right) lists every actor in the level. Click an entry to select it in the viewport.
- The **Details** panel (bottom-right) shows the selected actor’s properties: transform, mesh, collision, materials, and component settings.
- The **Content Drawer** (**Ctrl+Space**) or docked **Content Browser** shows project assets. Use **Ctrl+P** for the Global Asset Picker.
- The **Main Toolbar** has Save, Modes, Build, and the green **Play** button.
- The **Bottom Toolbar** opens the Output Log, starts tracing, and hosts the Live Coding compiler.

## 4. Place and move something

:::steps
1. **Open the Place Actors panel** from the Window menu (or use the quick-add (+) menu in the viewport toolbar). Search for **Cube** under Basic and drag it into the level.
2. Press **W** for the Move gizmo, **E** to Rotate, **R** to Scale. Pull the blue Z arrow to lift the cube, and use the center handles to move it on a plane.
3. In the **Details** panel, rename the actor to `BP_HeroCube_Instance` or keep the default. Set **Location** manually to e.g. `(0, 0, 150)` for precision.
4. With the cube selected, open the **Content Drawer** and confirm the template’s Static Mesh folder. Drag a material from Starter Content onto the cube to see it update live.
5. Press **Ctrl+S** to save the level, and **Ctrl+Shift+S** to save all modified assets.
:::

:::tip Snapping
Use **End** to drop the actor to the floor, **Z** toggles surface snapping, and **X** toggles grid snapping. Hold **V** while translating to snap to vertices. **Alt+LMB drag** duplicates while moving.
:::

## 5. Make it interactive

The fastest way to understand Unreal is to add a small behavior to the level. Choose one path.

:::tabs
:::tab Blueprint
1. In the Content Browser, right-click in the `Content/FirstPerson/Blueprints` folder (or create a `Content/MyGame` folder) and choose **Blueprint Class → Actor**. Name it `BP_Spinner`.
2. Open `BP_Spinner`. In the **Components** panel, click **Add → Cube** (or **Static Mesh**) and set its Static Mesh to the engine cube. Compile and save.
3. Switch to the **Event Graph**. Drag the **Cube** component from the Components panel into the graph, drag off it, and add **Add Local Rotation** (Target is Scene Component). Connect **Event Tick** to its execution pin.
4. In **My Blueprint → Variables**, create a **Float** named `SpinSpeed` with a default value of `60.0` (degrees per second). Multiply it by Event Tick's **Delta Seconds**, plug the result into the **Z (Yaw)** pin of a **Make Rotator** node (or right-click **Delta Rotation → Split Struct Pin**), and connect that to **Delta Rotation**. Multiplying by Delta Seconds keeps the spin at 60° per second at any frame rate; a fixed `(0, 0, 60)` would rotate 60° every frame.
5. Drag `BP_Spinner` from the Content Browser into the level and place it above the floor. Press **Alt+P** to Play In Editor; the actor rotates at runtime.
:::
:::tab C++
1. In the editor choose **Tools → New C++ Class → Actor**, name it `SpinnerActor`, and create it. The editor adds `SpinnerActor.h/.cpp` under `Source/MyFirstGame/` and compiles.
2. Add a `UStaticMeshComponent` in the constructor and make it the root. Set `PrimaryActorTick.bCanEverTick = true;`.
3. Override `Tick(float DeltaSeconds)` and add `AddActorLocalRotation(FRotator(0.f, SpinSpeed * DeltaSeconds, 0.f));`. The `FRotator` constructor order is `(Pitch, Yaw, Roll)` — the second argument is Yaw (Z / up axis), unlike Blueprint's Make Rotator pins (X=Roll, Y=Pitch, Z=Yaw).
4. Add `UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Spinner") float SpinSpeed = 60.f;`.
5. Compile (Live Coding or close the editor and build in Visual Studio/Rider), then drag `SpinnerActor` from the Content Drawer into the level and press **Alt+P**.
:::
:::

:::tabs
:::tab SpinnerActor.h
```cpp
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "SpinnerActor.generated.h"

class UStaticMeshComponent;

UCLASS()
class MYFIRSTGAME_API ASpinnerActor : public AActor
{
    GENERATED_BODY()

public:
    ASpinnerActor();

    virtual void Tick(float DeltaSeconds) override;

protected:
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Spinner")
    TObjectPtr<UStaticMeshComponent> Mesh;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Spinner")
    float SpinSpeed = 60.f;
};
```
:::
:::tab SpinnerActor.cpp
```cpp
#include "SpinnerActor.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "UObject/ConstructorHelpers.h"

ASpinnerActor::ASpinnerActor()
{
    PrimaryActorTick.bCanEverTick = true;

    Mesh = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Mesh"));
    SetRootComponent(Mesh);

    static ConstructorHelpers::FObjectFinder<UStaticMesh> CubeMesh(
        TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (CubeMesh.Succeeded())
    {
        Mesh->SetStaticMesh(CubeMesh.Object);
    }
}

void ASpinnerActor::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    // FRotator constructor order is (Pitch, Yaw, Roll): Yaw is Z / up-axis rotation.
    AddActorLocalRotation(FRotator(0.f, SpinSpeed * DeltaSeconds, 0.f));
}
```
:::
:::

### What's in this code?

The C++ version uses a few Unreal macros you will see in almost every gameplay class. Here is what each one does:

- **`#include "SpinnerActor.generated.h"`** pulls in code that Unreal writes for you. When you build, a tool called **Unreal Header Tool (UHT)** reads your header and generates this file. It is named after the header file and must always be the **last** `#include`.
- **`UCLASS()`** tells Unreal that `ASpinnerActor` is a reflected class. Reflection is what lets the editor list it in the Content Drawer, show its properties in the Details panel, and let Blueprints extend it.
- **`MYFIRSTGAME_API`** is your module's export macro (the module name in capitals plus `_API`). It lets other modules use the class.
- **`GENERATED_BODY()`** goes on the first line inside the class. When you build, it is replaced with the code UHT wrote in `SpinnerActor.generated.h`, such as the `StaticClass()` function and the type information Unreal needs to create, save, and garbage-collect the actor. It does not add `public:` for you, so you write the access labels yourself.
- **`UPROPERTY(...)`** exposes a variable to the engine. `EditAnywhere` makes `SpinSpeed` editable in the Details panel, `BlueprintReadWrite` lets Blueprints read and change it, and `Category` groups it under **Spinner**. A `UPROPERTY` on an object pointer like `Mesh` also lets the garbage collector track it.
- **`TObjectPtr<UStaticMeshComponent>`** is the 5.9 way to store a pointer to an Unreal object in a class member.
- **`CreateDefaultSubobject`** creates the component as part of the actor's default setup, which is why it only goes in the constructor.

To go deeper, read [Reflection, Macros & UHT](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/reflection-and-macros/) for every macro and specifier, [How C++ and Blueprints Compile](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/how-cpp-and-blueprints-compile/) for what UHT generates and where, and the class pages for [AActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AActor/), [UStaticMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStaticMeshComponent/), and [UClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UClass/). The [Specifier Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/specifier-finder/) lists every `UPROPERTY` and `UFUNCTION` option.

If the C++ version compiles but does not appear in the Content Drawer, click the **C++ Classes** category in the Content Browser or use **Add/Import → C++ Class**; compiled native classes show up under `C++ Classes/MyFirstGame`.

```blueprint
{
  "id": "spinner",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 60,
  "title": "BP_Spinner's Event Tick multiplies the Spin Speed variable by Delta Seconds, feeds it into the Z (Yaw) pin of Make Rotator, and calls Add Local Rotation on the Cube component",
  "caption": "Multiply Spin Speed (degrees per second) by Delta Seconds so the spin rate stays the same at any frame rate. Plugging 60 straight into Delta Rotation would turn 60° every frame. Z on the rotator is Yaw, the spin around the up axis. Drag the Cube in from the Components panel to get its Target reference.",
  "nodes": [
    {"id":"tick","type":"event","title":"Event Tick","col":0,"row":0,"outputs":["exec","float:Delta Seconds"]},
    {"id":"ss","type":"variable","title":"Spin Speed","col":0,"row":0,"dy":30,"outputs":["float"]},
    {"id":"mul","type":"math","title":"×","col":1,"row":0,"dy":100,"inputs":["float","float"],"outputs":["float"]},
    {"id":"cube","type":"variable","title":"Cube","col":2,"row":0,"dy":0,"outputs":["object"],"align":"right"},
    {"id":"mr","type":"pure","title":"Make Rotator","col":2,"row":0,"dy":50,"inputs":["float:X (Roll)=0.0","float:Y (Pitch)=0.0","float:Z (Yaw)"],"outputs":["rotator:Return Value"]},
    {"id":"alr","type":"function","title":"Add Local Rotation","subtitle":"Target is Scene Component","col":3,"row":0,"inputs":["exec","object:Target","rotator:Delta Rotation","bool:Sweep=false","bool:Teleport=false"],"outputs":["exec","struct:Sweep Hit Result"]}
  ],
  "links": ["tick -> alr","tick.deltaseconds -> mul.in","ss.out -> mul.in2","mul.out -> mr.zyaw","cube.out -> alr.target","mr.returnvalue -> alr.deltarotation"],
  "comments": [
    {"title":"BP_Spinner · frame-rate-independent spin","nodes":["tick","ss","mul","cube","mr","alr"],"color":"#3d86c6"}
  ]
}
```

## 6. Understand Play In Editor

Press **Alt+P** (or click the green Play button) to start a **Play In Editor (PIE)** session inside the selected viewport. The template player spawns at the nearest **Player Start** and possesses the Pawn.

- Click inside the viewport to capture mouse control.
- Press **Shift+F1** to release the cursor to the editor.
- Press **F8** to eject from the Pawn, inspect actors live, then press **F8** again to re-possess.
- Change a property on an actor while ejected, select the actor, and press **K** to **Keep Simulation Changes** before stopping with **Esc**.
- Press **~** to open the PIE console and try `stat fps` or `stat unit`.

If nothing happens when you press Play, make sure the viewport has focus and that a Player Start exists in the level. If the character falls through the floor, check that your floor mesh has collision enabled.

## 7. Package a Development build

Packaging turns editor assets into a standalone build. Before packaging:

1. Open **Edit → Project Settings → Maps & Modes** and set **Editor Startup Map** and **Game Default Map** to the map players should load.
2. Open **Window → Project Settings → Packaging** and confirm a **Build Configuration** (use **Development** first; switch to **Shipping** for release).
3. Choose **Platforms → Windows → Package Project** (or your target platform). Pick an output folder outside the project directory, or accept the default `Saved/StagedBuilds`.
4. Watch the **Output Log / Message Log** as the editor cooks content, stages files, and links. The **Packaging** animation in the editor shows the stage currently running.
5. When it completes, open the output folder and run the packaged executable. The first launch compiles shaders; expect a slower first start.

For every setting, build configuration, and troubleshooting step, see [Packaging, Cooking & Shipping](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/).

## 8. What to try next

You now have a project, an interactive actor, and a packaged executable. From here:

- **Add input and movement** — [Enhanced Input](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/).
- **Learn Blueprint properly** — [Blueprint Language Fundamentals](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/blueprints/language-fundamentals/).
- **Go deeper in C++** — [C++ Getting Started](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/getting-started/) and [Reflection & Macros](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/reflection-and-macros/).
- **Make it look good** — [Lighting, Atmosphere & Post Process](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/lighting-postprocess/) and [Lumen](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/lumen/).
- **Get content from Fab** — in the editor’s Fab panel, search for free assets and click **Add to Project**; Starter Content and Free assets from Epic are a fast way to test ideas.

:::warning Save early, save often
Unreal keeps autosaves in `Saved/Autosaves`, but they are recovery files, not a backup strategy. Put the project under version control before you make large changes — see [Lore Version Control](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/lore-version-control/) or your Git/Perforce setup.
:::
