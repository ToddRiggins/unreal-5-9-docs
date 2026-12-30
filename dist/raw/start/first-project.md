# Create Your First 5.9 Project

> Go from the Unreal Project Browser to a running, editable, and packageable game: choose a template, learn the project folders, place an actor, and hit Play.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/first-project/
Section: Getting Started
Updated: 2026-12-30

Launching Unreal Engine 5.9 opens the **Unreal Project Browser** if no project is loaded. It is the starting point for new projects, recent projects, and templates. In roughly thirty minutes you can create a project, walk around it, add an interactive actor, and make a first packaged build.

![Default engine cube with a grey grid material hovering above the floor of the Basic level, showing three faces and casting a shadow](media/first-project-cube-preview.png "What you'll build: a spinning C++ cube in the Basic level")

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
│  ├─ MyFirstGame.Target.cs      # Game target rules
│  ├─ MyFirstGameEditor.Target.cs # Editor target rules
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

## 3. How a C++ project fits together

When you choose **C++** as the language in the Project Browser, the editor writes a small set of project files for you and compiles them before it opens. You normally never have to create these files yourself. This section shows each one in full and explains what it does, so you understand what the editor set up and could put a project together by hand if you ever needed to.

The files below are the ones a blank C++ project named `MyFirstGame` needs. They build and run in Unreal Engine 5.9 with Visual Studio 2022. Later, in [6. Make it interactive](#6-make-it-interactive), you add the `SpinnerActor` class on top of them.

:::note Blueprint projects skip this part
A Blueprint-only project has no `Source/` folder and no C++ files. It still has the `.uproject` file, `Config/`, and `Content/`. You can add C++ to a Blueprint project later with **Tools → New C++ Class**.
:::

### The project files, one by one

Here is the full layout, including the two target files that the folder tree above leaves out:

```text
MyFirstGame/
├─ MyFirstGame.uproject              # Names the engine version and the project's modules
├─ Config/
│  └─ DefaultEngine.ini              # Project settings (optional for a first build)
└─ Source/
   ├─ MyFirstGame.Target.cs          # Rules for building the standalone game
   ├─ MyFirstGameEditor.Target.cs    # Rules for building the editor version
   └─ MyFirstGame/
      ├─ MyFirstGame.Build.cs        # Which engine modules this module uses
      ├─ MyFirstGame.h               # Module header
      ├─ MyFirstGame.cpp             # Registers the module with the engine
      └─ SpinnerActor.h/.cpp         # Your game classes (added later)
```

The `.cs` files are written in C#, but you do not compile them yourself. **Unreal Build Tool (UBT)** reads them to learn how to build your project. To learn what UBT and Unreal Header Tool do during a build, see [How C++ and Blueprints Compile](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/how-cpp-and-blueprints-compile/).

#### `MyFirstGame.uproject`: the project descriptor

**`MyFirstGame.uproject`**

```json
{
	"FileVersion": 3,
	"EngineAssociation": "5.9",
	"Category": "",
	"Description": "",
	"Modules": [
		{
			"Name": "MyFirstGame",
			"Type": "Runtime",
			"LoadingPhase": "Default"
		}
	]
}
```

This is the file you double-click to open the project. It is a JSON file, so every name and value is in quotes and entries are separated by commas.

- **`FileVersion`** is the version of the `.uproject` file format. Leave it at `3`.
- **`EngineAssociation`** tells the launcher which engine version opens the project. `"5.9"` means Unreal Engine 5.9.
- **`Category`** and **`Description`** are optional text. They can stay empty.
- **`Modules`** lists the C++ modules that belong to the project. A **module** is a group of C++ code that is compiled together. A small game has one module, named after the project.
  - **`Name`** must match the module's folder under `Source/` and its `Build.cs` file name.
  - **`Type`** says where the module can be used. `Runtime` means it is part of the game and is included in packaged builds. Editor-only modules use `Editor` instead.
  - **`LoadingPhase`** says when the engine loads the module. `Default` loads it at the normal time for game code, which is right for almost every game module.

A project can also have a `Plugins` list that turns plugins on or off. You do not need one to start. For more on modules and plugins, see [Plugins, Modules & Build.cs](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/plugins-modules-architecture/).

#### The target files: game and editor

A **target** is one thing that gets built. A C++ project has two:

- The **game target** builds the standalone game, the `.exe` that players run. It does not include editor tools.
- The **editor target** builds the version of your code that the Unreal Editor loads. This is the one you build while you work.

**`Source/MyFirstGame.Target.cs`**

```csharp
using UnrealBuildTool;
using System.Collections.Generic;

public class MyFirstGameTarget : TargetRules
{
	public MyFirstGameTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Game;
		DefaultBuildSettings = BuildSettingsVersion.V8;
		IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
		ExtraModuleNames.Add("MyFirstGame");
	}
}
```

**`Source/MyFirstGameEditor.Target.cs`**

```csharp
using UnrealBuildTool;
using System.Collections.Generic;

public class MyFirstGameEditorTarget : TargetRules
{
	public MyFirstGameEditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.V8;
		IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
		ExtraModuleNames.Add("MyFirstGame");
	}
}
```

The two files are almost the same. Here is what each line does:

- **`using UnrealBuildTool;`** gives the file access to UBT's build rule classes, such as `TargetRules`.
- **`public class MyFirstGameTarget : TargetRules`** defines the target. The class name is the target name plus `Target`, so the editor target's class is `MyFirstGameEditorTarget`.
- **`Type = TargetType.Game;`** makes this the standalone game. In the editor file, **`Type = TargetType.Editor;`** makes it the editor version.
- **`DefaultBuildSettings = BuildSettingsVersion.V8;`** picks the set of compiler defaults for this target. 5.9 projects use `V8`.
- **`IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;`** picks the 5.9 rules for the order in which engine headers are included.
- **`ExtraModuleNames.Add("MyFirstGame");`** tells the target to build your `MyFirstGame` module into it.

#### `MyFirstGame.Build.cs`: module dependencies

**`Source/MyFirstGame/MyFirstGame.Build.cs`**

```csharp
using UnrealBuildTool;

public class MyFirstGame : ModuleRules
{
	public MyFirstGame(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

		PublicDependencyModuleNames.AddRange(new string[] { "Core", "CoreUObject", "Engine", "InputCore" });

		PrivateDependencyModuleNames.AddRange(new string[] {  });
	}
}
```

This file tells UBT which other modules your code uses, so it can find their headers and link against them.

- **`public class MyFirstGame : ModuleRules`** defines the module. The class name must match the module name.
- **`PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;`** lets UBT reuse **precompiled headers**, which are common engine headers compiled once and shared. This makes builds faster.
- **`PublicDependencyModuleNames`** lists the modules your code depends on:
  - `Core` has basic types, strings, containers, and logging.
  - `CoreUObject` has `UObject`, the base of Unreal's object system.
  - `Engine` has actors, components, worlds, and most gameplay classes, including [AActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AActor/) and [UStaticMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStaticMeshComponent/).
  - `InputCore` has key and input types.
- **`PrivateDependencyModuleNames`** is for modules that only your `.cpp` files use. It is empty here.

When you start using a feature from another module, add that module's name to one of these lists. For example, add `"EnhancedInput"` for [Enhanced Input](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/), or `"UMG"` for user interface widgets. If you forget, the code may compile but fail to link with `LNK2019: unresolved external symbol`. The [C++ Error Decoder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/cpp-error-decoder/) explains that error and its fix.

#### `MyFirstGame.h` and `MyFirstGame.cpp`: the module itself

**`Source/MyFirstGame/MyFirstGame.h`**

```cpp
#pragma once

#include "CoreMinimal.h"
```

**`Source/MyFirstGame/MyFirstGame.cpp`**

```cpp
#include "MyFirstGame.h"
#include "Modules/ModuleManager.h"

IMPLEMENT_PRIMARY_GAME_MODULE( FDefaultGameModuleImpl, MyFirstGame, "MyFirstGame" );
```

These two files make your folder a module that the engine can load.

- **`#pragma once`** makes sure the header is only included once in each file that uses it.
- **`#include "CoreMinimal.h"`** brings in the basic Unreal types.
- **`#include "Modules/ModuleManager.h"`** brings in the module system.
- **`IMPLEMENT_PRIMARY_GAME_MODULE( FDefaultGameModuleImpl, MyFirstGame, "MyFirstGame" );`** registers `MyFirstGame` as the project's main game module. `FDefaultGameModuleImpl` is the standard module behavior, which is enough unless you need to run your own code when the module starts or stops.

The module name also decides the **API export macro** that your classes use. It is the module name in capital letters plus `_API`, so classes in this module use `MYFIRSTGAME_API`, as `SpinnerActor` does later on this page. The macro lets other modules, and the editor, use your class.

#### `Config/DefaultEngine.ini`: project settings (optional)

The `Config/` folder holds the project's settings as plain text `.ini` files. When you change something in **Edit → Project Settings**, the editor saves it here. A project builds and opens without these files, because the engine uses its own defaults when a setting is missing.

A small `DefaultEngine.ini` can choose which map the game starts on:

**`Config/DefaultEngine.ini`**

```ini
[/Script/EngineSettings.GameMapsSettings]
GameDefaultMap=/Engine/Maps/Templates/OpenWorld
```

- **`[/Script/EngineSettings.GameMapsSettings]`** starts a section. Settings inside it belong to the GameMapsSettings group, which you see in Project Settings under **Maps & Modes**.
- **`GameDefaultMap`** is the map the packaged game loads first. Here it points to the engine's Open World template map. Once you save your own map, set this in **Project Settings → Maps & Modes** instead of typing the path.

### Build and run it yourself

#### On Windows (MSVC / Visual Studio 2022)

Make sure Visual Studio 2022 is installed with the **Game development with C++** workload, as described in [C++ Getting Started](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/getting-started/).

:::steps
1. **Generate the Visual Studio project files.** In File Explorer, right-click `MyFirstGame.uproject` and choose **Generate Visual Studio project files**. On Windows 11, the entry may be under **Show more options**. This creates `MyFirstGame.sln` next to the `.uproject`. If the entry is missing, you can also open the project in the editor and choose **Tools → Refresh Visual Studio Project**.
2. **Open the solution.** Double-click `MyFirstGame.sln` to open it in Visual Studio.
3. **Pick the build settings.** In the toolbar at the top, set the solution configuration to **Development Editor** and the platform to **Win64**.
4. **Build.** In **Solution Explorer**, right-click the **MyFirstGame** project and choose **Build** (or press **Ctrl+Shift+B**). The first build can take a few minutes. It succeeds when the **Output** window ends with a line like `========== Build: 1 succeeded, 0 failed`.
5. **Run.** Press **F5** in Visual Studio to start the editor with the debugger attached, or close Visual Studio and double-click `MyFirstGame.uproject`.
:::

If you open the `.uproject` before building and the editor says the module is missing or out of date, click **Yes** to let it build the module for you.

**Later edits with Live Coding.** While the editor is open on Windows, you can compile changes to `.cpp` files with **Ctrl+Alt+F11** (Live Coding) or the **Compile** button in the bottom toolbar. Live Coding cannot safely handle every change. After you add a new class, change a header, add or remove a `UPROPERTY` or `UFUNCTION`, or edit `Build.cs`, close the editor and build again in Visual Studio.

**Building from the command line (Windows).** You can build without opening Visual Studio. Run this from a terminal, using the path to your engine and project:

```bat
"C:\Users\<You>\Epic Games\UE_5.9\Engine\Build\BatchFiles\Build.bat" MyFirstGameEditor Win64 Development -Project="C:\Projects\MyFirstGame\MyFirstGame.uproject" -WaitMutex
```

`MyFirstGameEditor` is the editor target, `Win64` is the platform, and `Development` is the build configuration. `-WaitMutex` makes the build wait if another Unreal build is already running. The build succeeds when the output ends with `Result: Succeeded`.

#### On Linux (Epic clang v26 / VS Code or Rider)

On Linux, Unreal Engine 5.9 compiles with Epic’s bundled **v26 clang toolchain (`clang++ 20.1.8`)** rather than your system GCC. Linux file managers do not have Windows Explorer’s right-click `.uproject` menu, so generate project files and build from a terminal (or open `MyFirstGame.uproject` directly in JetBrains Rider).

:::steps
1. **Generate the VS Code workspace (if using VS Code).** Point `$UE_ROOT` at your Unreal 5.9 install folder and run:
   ```bash
   "$UE_ROOT/Engine/Build/BatchFiles/Linux/GenerateProjectFiles.sh" -vscode -project="$HOME/Projects/MyFirstGame/MyFirstGame.uproject"
   ```
   Open `MyFirstGame.code-workspace` in VS Code. (If you use **Rider**, skip this step and open `MyFirstGame.uproject` directly.)
2. **Build from the command line or IDE.** Build the `MyFirstGameEditor` target for `Linux` in `Development` configuration:
   ```bash
   "$UE_ROOT/Engine/Build/BatchFiles/Linux/Build.sh" MyFirstGameEditor Linux Development -Project="$HOME/Projects/MyFirstGame/MyFirstGame.uproject" -WaitMutex
   ```
   The build succeeds when the output ends with `Result: Succeeded`.
3. **Run the editor.** Launch Unreal Editor with your project path:
   ```bash
   "$UE_ROOT/Engine/Binaries/Linux/UnrealEditor" "$HOME/Projects/MyFirstGame/MyFirstGame.uproject"
   ```
:::

**Later edits on Linux.** Live Coding is built on Live++ and is Windows-only. On Linux, close Unreal Editor before rebuilding C++ changes with `Build.sh` or your IDE, then relaunch the editor. See [Unreal Engine 5.9 on Linux](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/linux-development/) for full toolchain, Vulkan, and debugging setup.

#### Which files to keep

Building creates extra folders and files. They are safe to delete while the editor and your IDE are closed, and they are rebuilt the next time you build or open the project.

| Keep in version control | Generated, safe to delete |
| --- | --- |
| `MyFirstGame.uproject` | `Binaries/` (compiled `.dll` / `.so` libraries and executables) |
| `Config/` | `Intermediate/` (build files and generated headers) |
| `Content/` | `Saved/` (logs, autosaves, screenshots) |
| `Source/` | `DerivedDataCache/` (cached shaders and asset data, if stored in the project) |
| `Plugins/` (if you have one) | `.vs/`, `MyFirstGame.sln`, `.vscode/`, and `*.code-workspace` (IDE files) |

### Create the project by hand (optional)

You do not need to do this, because the Project Browser creates these files for you. It is a good exercise if you want to see how the pieces fit together.

:::steps
1. Create a folder named `MyFirstGame`, and inside it create the folders `Config`, `Content`, `Source`, and `Source/MyFirstGame`.
2. Create `MyFirstGame.uproject` in the `MyFirstGame` folder and copy in the contents shown above.
3. Create `Source/MyFirstGame.Target.cs` and `Source/MyFirstGameEditor.Target.cs` with the contents shown above.
4. Create `Source/MyFirstGame/MyFirstGame.Build.cs`, `MyFirstGame.h`, and `MyFirstGame.cpp` with the contents shown above.
5. Optionally, create `Config/DefaultEngine.ini`.
6. **On Windows:** Generate the Visual Studio project files, then build **Development Editor** for **Win64**, as described in **Build and run it yourself**. **On Linux:** Run `Build.sh MyFirstGameEditor Linux Development -Project=...` (and optionally `GenerateProjectFiles.sh -vscode`).
7. **On Windows:** Double-click `MyFirstGame.uproject` to open the project. **On Linux:** Run `"$UE_ROOT/Engine/Binaries/Linux/UnrealEditor" "$HOME/Projects/MyFirstGame/MyFirstGame.uproject"`. The `Content` folder starts empty, so create and save a level with **File → New Level**.
:::

Save the files as plain text with the exact names and extensions shown. In Notepad, choose **All Files** in the Save dialog so it does not add `.txt` to the end.

## 4. Take a quick tour of what loaded

When the editor finishes opening:

- The **Level Viewport** shows the template map. Hold **RMB** and use **WASD**, **E**, and **Q** to fly around; press **F** to focus selected actors.
- The **Outliner** (top-right) lists every actor in the level. Click an entry to select it in the viewport.
- The **Details** panel (bottom-right) shows the selected actor’s properties: transform, mesh, collision, materials, and component settings.
- The **Content Drawer** (**Ctrl+Space**) or docked **Content Browser** shows project assets. Use **Ctrl+P** for the Global Asset Picker.
- The **Main Toolbar** has Save, Modes, Build, and the green **Play** button.
- The **Bottom Toolbar** opens the Output Log, starts tracing, and hosts the Live Coding compiler.

## 5. Place and move something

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

## 6. Make it interactive

The fastest way to understand Unreal is to add a small behavior to the level. Choose one path.

### The C++ way

1. In the editor choose **Tools → New C++ Class → Actor**, name it `SpinnerActor`, and create it. The editor adds `SpinnerActor.h/.cpp` under `Source/MyFirstGame/` and compiles.
2. Add a `UStaticMeshComponent` in the constructor and make it the root. Set `PrimaryActorTick.bCanEverTick = true;`.
3. Override `Tick(float DeltaSeconds)` and add `AddActorLocalRotation(FRotator(0.f, SpinSpeed * DeltaSeconds, 0.f));`. The `FRotator` constructor order is `(Pitch, Yaw, Roll)` — the second argument is Yaw (Z / up axis), unlike Blueprint's Make Rotator pins (X=Roll, Y=Pitch, Z=Yaw).
4. Add `UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Spinner") float SpinSpeed = 60.f;`.
5. Compile (Live Coding or close the editor and build in Visual Studio/Rider), then drag `SpinnerActor` from the Content Drawer into the level and press **Alt+P**.

**`SpinnerActor.h`**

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

**`SpinnerActor.cpp`**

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

#### What's in this code?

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

### The Blueprint way

1. In the Content Browser, right-click in the `Content/FirstPerson/Blueprints` folder (or create a `Content/MyGame` folder) and choose **Blueprint Class → Actor**. Name it `BP_Spinner`.
2. Open `BP_Spinner`. In the **Components** panel, click **Add → Cube** (or **Static Mesh**) and set its Static Mesh to the engine cube. Compile and save.
3. Switch to the **Event Graph**. Drag the **Cube** component from the Components panel into the graph, drag off it, and add **Add Local Rotation** (Target is Scene Component). Connect **Event Tick** to its execution pin.
4. In **My Blueprint → Variables**, create a **Float** named `SpinSpeed` with a default value of `60.0` (degrees per second). Multiply it by Event Tick's **Delta Seconds**, plug the result into the **Z (Yaw)** pin of a **Make Rotator** node (or right-click **Delta Rotation → Split Struct Pin**), and connect that to **Delta Rotation**. Multiplying by Delta Seconds keeps the spin at 60° per second at any frame rate; a fixed `(0, 0, 60)` would rotate 60° every frame.
5. Drag `BP_Spinner` from the Content Browser into the level and place it above the floor. Press **Alt+P** to Play In Editor; the actor rotates at runtime.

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

## 7. Understand Play In Editor

Press **Alt+P** (or click the green Play button) to start a **Play In Editor (PIE)** session inside the selected viewport. The template player spawns at the nearest **Player Start** and possesses the Pawn.

- Click inside the viewport to capture mouse control.
- Press **Shift+F1** to release the cursor to the editor.
- Press **F8** to eject from the Pawn, inspect actors live, then press **F8** again to re-possess.
- Change a property on an actor while ejected, select the actor, and press **K** to **Keep Simulation Changes** before stopping with **Esc**.
- Press **~** to open the PIE console and try `stat fps` or `stat unit`.

If nothing happens when you press Play, make sure the viewport has focus and that a Player Start exists in the level. If the character falls through the floor, check that your floor mesh has collision enabled.

## 8. Package a Development build

Packaging turns editor assets into a standalone build. Before packaging:

1. Open **Edit → Project Settings → Maps & Modes** and set **Editor Startup Map** and **Game Default Map** to the map players should load.
2. Open **Window → Project Settings → Packaging** and confirm a **Build Configuration** (use **Development** first; switch to **Shipping** for release).
3. Choose **Platforms → Windows → Package Project** (or your target platform). Pick an output folder outside the project directory, or accept the default `Saved/StagedBuilds`.
4. Watch the **Output Log / Message Log** as the editor cooks content, stages files, and links. The **Packaging** animation in the editor shows the stage currently running.
5. When it completes, open the output folder and run the packaged executable. The first launch compiles shaders; expect a slower first start.

For every setting, build configuration, and troubleshooting step, see [Packaging, Cooking & Shipping](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/).

## 9. What to try next

You now have a project, an interactive actor, and a packaged executable. From here:

- **Add input and movement** — [Enhanced Input](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/).
- **Learn Blueprint properly** — [Blueprint Language Fundamentals](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/blueprints/language-fundamentals/).
- **Go deeper in C++** — [C++ Getting Started](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/getting-started/) and [Reflection & Macros](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/reflection-and-macros/).
- **Make it look good** — [Lighting, Atmosphere & Post Process](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/lighting-postprocess/) and [Lumen](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/lumen/).
- **Get content from Fab** — in the editor’s Fab panel, search for free assets and click **Add to Project**; Starter Content and Free assets from Epic are a fast way to test ideas.

:::warning Save early, save often
Unreal keeps autosaves in `Saved/Autosaves`, but they are recovery files, not a backup strategy. Put the project under version control before you make large changes — see [Lore Version Control](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/lore-version-control/) or your Git/Perforce setup.
:::
