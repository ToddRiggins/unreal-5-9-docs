---
title: "Plugins, Modules & Modular C++ Architecture in UE 5.9"
navTitle: "Plugins & Modular C++"
description: "How to structure UE 5.9 C++ projects into Runtime/Editor modules, reusable Plugins, Build.cs dependencies, DLL exports, and GameFeatures without circular dependencies."
section: cpp
order: 10
level: Intermediate
tags: [plugins, modules, build-cs, architecture, game-features, subsystems, cpp, dll-export]
updated: "2026-12-29"
official:
  - title: "Unreal Engine Modules"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-modules?application_version=5.9"
  - title: "Plugins in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/plugins-in-unreal-engine?application_version=5.9"
  - title: "Game Features and Modular Gameplay"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/game-features-and-modular-gameplay-in-unreal-engine?application_version=5.9"
---

Small Unreal Engine projects start with a single C++ module (`Source/MyGame`). As your game grows—or when you want to share a voxel library, inventory system, or custom editor tool across projects—splitting your code into **Modules**, **Plugins**, and **Game Features** keeps compile times fast, enforces clean boundaries, and prevents editor-only code from breaking packaged builds.

## 1. Modules vs Plugins vs Game Features

| Layer | Where It Lives | What It Contains | When to Use It |
| --- | --- | --- | --- |
| **C++ Module** | `Source/<ModuleName>/` | One `<ModuleName>.Build.cs`, `Public/` & `Private/` C++ code | Separating Runtime vs Editor code, isolating subsystems (e.g., `MyGameCore`, `MyGameUI`, `MyGameEditor`) |
| **Plugin** | `Plugins/<PluginName>/` | One `.uplugin` descriptor, 0+ C++ modules, optional `Content/` folder | Reusable code/assets shared across projects or cleanly toggled on/off |
| **Game Feature Plugin** | `Plugins/GameFeatures/<Feature>/` | A plugin loaded/activated dynamically at runtime via [UGameFeatureAction](../../../api/classes/UGameFeatureAction/index.html) | DLC, seasonal modes, or modular gameplay packs that inject components/UI without editing base classes |

---

## 2. Anatomy of a C++ Module

Every C++ module has three required pieces:

1. **`Source/MyModule/MyModule.Build.cs`** — tells Unreal Build Tool (UBT) which dependencies to compile and link against.
2. **`Source/MyModule/Public/MyModule.h` & `Private/MyModule.cpp`** — registers the module with `IMPLEMENT_MODULE` (or `IMPLEMENT_PRIMARY_GAME_MODULE` for your main game module).
3. **Registration in `.uproject` (or `.uplugin`) and `*.Target.cs`** — tells the engine when to load the module.

### `Build.cs`: Public vs Private Dependencies

```csharp
// Source/MyInventory/MyInventory.Build.cs
using UnrealBuildTool;

public class MyInventory : ModuleRules
{
    public MyInventory(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

        // Types referenced in your Public/ headers go here
        PublicDependencyModuleNames.AddRange(new string[] {
            "Core",
            "CoreUObject",
            "Engine"
        });

        // Types used ONLY inside Private/ .cpp files go here
        PrivateDependencyModuleNames.AddRange(new string[] {
            "GameplayTags",
            "UMG",
            "Slate",
            "SlateCore"
        });
    }
}
```

:::tip Keep `PublicDependencyModuleNames` lean
Anything you put in `PublicDependencyModuleNames` leaks its include paths to every downstream module that depends on yours, slowing down builds and encouraging tight coupling. Use forward declarations (`class UDataAsset;`) in `Public/` headers and keep implementation dependencies in `PrivateDependencyModuleNames`.
:::

### Module Entry Point (`IModuleInterface`)

```cpp
// Source/MyInventory/Private/MyInventoryModule.cpp
#include "Modules/ModuleManager.h"

class FMyInventoryModule : public IModuleInterface
{
public:
    virtual void StartupModule() override
    {
        // Register custom delegates, console commands, or editor extensions here
    }

    virtual void ShutdownModule() override
    {
        // Clean up anything registered in StartupModule
    }
};

IMPLEMENT_MODULE(FMyInventoryModule, MyInventory)
```

### DLL Exports: The `MYMODULE_API` Macro

In Editor builds, every module compiles to its own DLL (`.dll` / `.so` / `.dylib`). If another module calls a function or subclasses a class from `MyInventory`, that class or function **must** be exported with `MYINVENTORY_API`:

```cpp
UCLASS()
class MYINVENTORY_API UInventoryComponent : public UActorComponent
{
    GENERATED_BODY()
public:
    void AddItem(FName ItemId, int32 Count);
};
```

Forgetting `MYINVENTORY_API` is the #1 cause of `LNK2019: unresolved external symbol` on Windows (and `undefined reference to` / `undefined symbol` under clang on Linux) when splitting code into a second module.

---

## 3. Runtime vs Editor Modules (Stopping Packaged Build Crashes)

Never depend on `UnrealEd`, `AssetTools`, or `Blutility` inside a **Runtime** module—packaged games do not ship the Editor, so packaging will fail. Instead, put editor tooling (custom Details panels, Asset Actions, thumbnail renderers) into a dedicated **Editor** module in your `.uproject`:

```json
{
  "FileVersion": 3,
  "EngineAssociation": "5.9",
  "Modules": [
    {
      "Name": "MyGame",
      "Type": "Runtime",
      "LoadingPhase": "Default"
    },
    {
      "Name": "MyGameEditor",
      "Type": "Editor",
      "LoadingPhase": "PostEngineInit"
    }
  ]
}
```

Then add `"MyGameEditor"` only to `MyGameEditor.Target.cs` (not `MyGame.Target.cs`):

```csharp
// Source/MyGameEditor.Target.cs
ExtraModuleNames.AddRange(new string[] { "MyGame", "MyGameEditor" });
```

---

## 4. Breaking Circular Dependencies

UBT forbids module A depending on module B while B depends on A. Use these three Unreal patterns to keep your dependency graph a clean DAG (directed acyclic graph):

1. **Shared Core / Types Module:** Put shared structs, enums, Gameplay Tags, and `UInterface` contracts in a leaf module (`MyGameCore`) that both `MyInventory` and `MyUI` depend on.
2. **Subsystems instead of `GameMode` / `GameInstance` casts:** Put cross-system services in a [UWorldSubsystem](../../../api/classes/UWorldSubsystem/index.html), [UGameInstanceSubsystem](../../../api/classes/UGameInstanceSubsystem/index.html), [ULocalPlayerSubsystem](../../../api/classes/ULocalPlayerSubsystem/index.html), or [UEngineSubsystem](../../../api/classes/UEngineSubsystem/index.html) so modules never need to include your project's `AMyGameMode` header.
3. **Delegates & Interfaces:** Fire multicast delegates on [UActorComponent](../../../api/classes/UActorComponent/index.html) or subsystem classes so UI modules listen without gameplay modules knowing UI exists.

---

## 5. Creating a Reusable Game Plugin (`.uplugin`)

Use **Edit → Plugins → + Add** (choose **Blank** or **Blueprint Library**) to scaffold a plugin under `Plugins/MyVoxelKit/`. Its `.uplugin` descriptor looks like this:

```json
{
  "FileVersion": 3,
  "Version": 1,
  "VersionName": "1.0",
  "FriendlyName": "My Voxel Kit",
  "Description": "Reusable runtime voxel chunk meshing and serialization.",
  "Category": "Gameplay",
  "CanContainContent": true,
  "Modules": [
    {
      "Name": "MyVoxelKit",
      "Type": "Runtime",
      "LoadingPhase": "Default"
    },
    {
      "Name": "MyVoxelKitEditor",
      "Type": "Editor",
      "LoadingPhase": "PostEngineInit"
    }
  ],
  "Plugins": [
    {
      "Name": "GeometryScripting",
      "Enabled": true
    }
  ]
}
```

- Set `"CanContainContent": true` if the plugin ships materials, meshes, or Widget Blueprints under `Plugins/MyVoxelKit/Content/`.
- List any plugins your plugin depends on in the `"Plugins"` array so Unreal enables them automatically when you drop the plugin into a new project.
- To restrict a module to specific desktop targets (for example Windows and Linux), add `"PlatformAllowList": ["Win64", "Linux"]` on the module entry in `.uplugin`, and guard OS-specific libraries in `Build.cs` with `if (Target.Platform == UnrealTargetPlatform.Win64)` and `else if (Target.Platform == UnrealTargetPlatform.Linux)`.

---

## 6. Modular Gameplay & `GameFeatures`

When you want features to **inject** components, input mappings, or abilities into existing characters without editing the base character class, use the **ModularGameplay** and **GameFeatures** plugins:

1. Call `UGameFrameworkComponentManager::AddGameFrameworkComponentReceiver(this)` in your base Pawn or PlayerController (in `PreInitializeComponents`, and `RemoveGameFrameworkComponentReceiver` in `EndPlay`).
2. Author modular components inheriting from [UPawnComponent](../../../api/classes/UPawnComponent/index.html) or [UControllerComponent](../../../api/classes/UControllerComponent/index.html).
3. Register a [UGameFrameworkComponentManager](../../../api/classes/UGameFrameworkComponentManager/index.html) component request—or add a `UGameFeatureAction_AddComponents` ([UGameFeatureAction](../../../api/classes/UGameFeatureAction/index.html)) inside a Game Feature Data asset—to attach those components automatically whenever matching actors spawn.

```cpp
#include "Components/GameFrameworkComponentManager.h"

void AMyBaseCharacter::PreInitializeComponents()
{
    Super::PreInitializeComponents();
    UGameFrameworkComponentManager::AddGameFrameworkComponentReceiver(this);
}

void AMyBaseCharacter::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
    UGameFrameworkComponentManager::RemoveGameFrameworkComponentReceiver(this);
    Super::EndPlay(EndPlayReason);
}
```

## Where to go next

- [Build, UBT, Live Coding & Debugging](doc:cpp/build-debugging) — fixing linker errors, UHT issues, and Live Coding limits.
- [Delegates, Interfaces & Subsystems](doc:cpp/delegates-interfaces) — decoupled communication across modules.
- [UObject, AActor, Components & Lifecycle](doc:cpp/architecture-and-lifecycle) — initialization order for [UGameInstance](../../../api/classes/UGameInstance/index.html) and components.
