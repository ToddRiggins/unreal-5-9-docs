---
title: "Build Rules, Modules & Debugging"
description: "Learn how .uproject, Target.cs, and Build.cs files define modules, how to build with Live Coding or UBT, and how to debug UE 5.9 C++ with logs and breakpoints."
section: cpp
order: 7
level: Intermediate
tags: [cpp, build, modules, debugging, logs, ubt]
updated: "2026-12-29"
official:
  - title: "Programming with C++ in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-with-cplusplus-in-unreal-engine?application_version=5.9"
  - title: "Programming in the Unreal Engine Architecture"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-in-the-unreal-engine-architecture?application_version=5.9"
---

Unreal builds are driven by three configuration layers: the `.uproject` lists modules and plugins, `*.Target.cs` files define build targets, and `*.Build.cs` files declare each module's dependencies and compile settings. Unreal Build Tool (UBT) reads them, runs Unreal Header Tool (UHT) over reflected headers, compiles the C++ files, and links per-module binaries.

When a build fails, the message usually points at one of those layers or at a missing include. This page explains the layers, which build workflow to use for a given change, and how to debug with logs, asserts, debugger attachment, and the common error messages.

## Project, target, and module files

### The .uproject descriptor

```json
{
  "FileVersion": 3,
  "Modules": [
    { "Name": "MyGame", "Type": "Runtime", "LoadingPhase": "Default" }
  ],
  "Plugins": [
    { "Name": "EnhancedInput", "Enabled": true }
  ]
}
```

Each `Modules` entry must match a folder under `Source/` with a same-named `Build.cs`. `Type` is usually `Runtime` for gameplay and `Editor` for editor-only code; `LoadingPhase` controls when the module loads. Plugins are enabled here or in the Plugins browser, and a code plugin still requires its module names in `Build.cs`.

### Target rules

5.9 templates create `MyGame.Target.cs` and `MyGameEditor.Target.cs`:

```csharp
// Source/MyGame.Target.cs
using UnrealBuildTool;

public class MyGameTarget : TargetRules
{
    public MyGameTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.V8;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
        ExtraModuleNames.Add("MyGame");
    }
}
```

The editor target is identical with `Type = TargetType.Editor`. `DefaultBuildSettings = BuildSettingsVersion.V8` selects 5.9's UBT defaults, and `IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9` locks header compatibility rules. Leave both at the wizard-generated values unless you are deliberately migrating.

### Module rules

```csharp
using UnrealBuildTool;

public class MyGame : ModuleRules
{
    public MyGame(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

        PublicDependencyModuleNames.AddRange(new string[]
        {
            "Core", "CoreUObject", "Engine", "InputCore", "EnhancedInput"
        });

        PrivateDependencyModuleNames.AddRange(new string[]
        {
            "Json", "JsonUtilities"
        });
    }
}
```

- **Public dependencies** are modules whose types appear in your public headers or API; they propagate to modules that depend on you.
- **Private dependencies** are used only in your `.cpp` files. Keeping them private reduces rebuild cascades.
- Common additions: `UMG`, `Slate`, `SlateCore` (UI); `AIModule`, `NavigationSystem` (AI/navigation); `GameplayAbilities`, `GameplayTags` (GAS/tags); `Niagara` (VFX); `Json`, `JsonUtilities` (JSON).

The primary module implementation is:

```cpp
// MyGame.cpp
#include "MyGame.h"
#include "Modules/ModuleManager.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, MyGame, "MyGame");
```

A secondary module uses `IMPLEMENT_MODULE(FDefaultModuleImpl, MyModule);`, or a custom `IModuleInterface` subclass overriding `StartupModule()` and `ShutdownModule()`.

### Public, Private, and API macros

Conventionally, `Public/` headers are visible to dependent modules and `Private/` headers are internal. UBT generates an export macro named `<MODULENAME>_API` (uppercase), such as `MYGAME_API`. Put it on classes and free functions called from other modules:

```cpp
UCLASS()
class MYGAME_API AMyGameMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    void StartMatch();
};
```

Inline functions and templates in headers are instantiated by the caller and do not need the macro. Calling an unexported symbol from another module compiles and then fails at link time with `LNK2019`, which is why a missing `MYGAME_API` is a common unresolved-external cause.

## Includes and IWYU

5.9 follows **Include What You Use**: include the headers you actually use instead of relying on `CoreMinimal.h` or the precompiled header to supply types transitively.

- **Headers:** include the base class header and types needed by value; forward-declare pointer types (`class UStaticMeshComponent;`).
- **`.cpp` files:** include your own header first, then engine headers whose APIs you call.
- **Reflected headers:** always put `MyClass.generated.h` last.
- **Unity builds:** UBT may combine `.cpp` files into one translation unit, which can hide a missing include locally and fail in a non-unity or partial build.

`PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs` keeps shared precompiled headers for engine code while requiring your module to include what it uses.

## Build workflows

| Change | Workflow | Notes |
|---|---|---|
| Function body edit in a `.cpp` | **Live Coding** (editor toolbar **Compile**) | Patches loaded code in-process; fastest iteration |
| New or changed `UCLASS`, `UPROPERTY`, `UFUNCTION`, `USTRUCT`, `UENUM` | Full rebuild with editor closed | Reflected layouts and generated headers must be regenerated |
| New `.h`/`.cpp` class | New C++ Class wizard, then full rebuild | Wizard creates files and updates the project |
| `Build.cs`, `.Target.cs`, `.uproject`, module/plugin change | Close editor, regenerate project files, rebuild | Not hot-reloadable |
| Stale errors after moves or renames | Clean and rebuild editor target | Removes stale intermediate and binary output |

Live Coding is enabled by default on **Windows** in 5.9 and is right for tweaking logic while PIE testing. It is built on Live++ (Windows-only) and cannot safely patch new reflected properties, changed class sizes, deleted classes, or module boundaries. On **Linux** (and after structural changes on Windows), close the editor and run a full rebuild.

#### On Windows (MSVC / Visual Studio 2022)

```bat
"C:\Program Files\Epic Games\UE_5.9\Engine\Build\BatchFiles\Build.bat" MyGameEditor Win64 Development -Project="D:\Projects\MyGame\MyGame.uproject" -WaitMutex
```

`Rebuild.bat` in the same folder cleans and compiles in one step. In Visual Studio or Rider, build the `MyGameEditor` target in **Development Editor** for iteration with symbols or **DebugGame Editor** for unoptimized stepping. To regenerate IDE projects, right-click `MyGame.uproject` and choose **Generate Visual Studio project files**; if that entry is missing, run UnrealBuildTool with `-projectfiles -project="D:\Projects\MyGame\MyGame.uproject" -game -rocket -progress`.

#### On Linux (Epic clang v26 / VS Code or Rider)

```bash
"$UE_ROOT/Engine/Build/BatchFiles/Linux/Build.sh" MyGameEditor Linux Development -Project="$HOME/Projects/MyGame/MyGame.uproject" -WaitMutex
```

To rebuild from scratch, clean the target first, then build again with the same `Build.sh` command. UBT compiles with Epic’s bundled **v26 toolchain (`clang++ 20.1.8`, `x86_64-unknown-linux-gnu`, bundled `libc++`, Rocky Linux 8 sysroot)**—not system GCC. To regenerate a VS Code workspace, run `"$UE_ROOT/Engine/Build/BatchFiles/Linux/GenerateProjectFiles.sh" -vscode -project="$HOME/Projects/MyGame/MyGame.uproject"`. Rider opens `.uproject` files directly. See [Unreal Engine 5.9 on Linux](doc:build/linux-development) for full setup and `BuildConfiguration.xml` paths.

:::warning Close the editor for structural builds
While the editor runs it holds module DLLs open. A full build with the editor open fails to overwrite binaries or leaves the editor running old code. Save, close, build, and reopen for any header, module, plugin, or `Build.cs` change.
:::

## Debugging C++

### Configurations and attaching the debugger

**Development Editor** is the default working configuration: symbols are generated, optimizations are mostly off for your module, and logging is enabled. **DebugGame Editor** disables optimizations further for stepping and inspecting variables. **Shipping** is optimized and strips debug symbols.

Build, open the project, and start PIE:

- **On Windows:** In Visual Studio use **Debug → Attach to Process**, select `UnrealEditor.exe`, and set **Attach to: Native**; in Rider use the Unreal Editor attach/run configuration.
- **On Linux:** In VS Code (with CodeLLDB / LLDB), launch the **MyFirstGameEditor / MyGameEditor** configuration with **F5** or attach LLDB to the `UnrealEditor` process; in Rider use **Run → Attach to Process** and pick `UnrealEditor`. Linux targets use DWARF debug info rather than Windows `.pdb` files.

Set breakpoints in your `.cpp` files. If a breakpoint stays hollow, the module may not be loaded yet — start PIE so it loads, then enable the breakpoint. For a packaged game, attach to the game executable.

The `-debug` command-line switch asks supported subsystems for extra diagnostics; it does not create symbols. If you cannot hit breakpoints, confirm you built a Development or DebugGame Editor target and attached to the right process and configuration.

### Logs and UE_LOG

The Output Log shows live messages; the session log is written to `Saved/Logs/MyGame.log` under the project directory.

```cpp
// MyGame.h
DECLARE_LOG_CATEGORY_EXTERN(LogMyGame, Log, All);

// MyGame.cpp
#include "MyGame.h"
DEFINE_LOG_CATEGORY(LogMyGame);

UE_LOG(LogMyGame, Warning, TEXT("Failed to spawn %s at %s"), *GetNameSafe(ActorClass), *Location.ToString());
```

| Verbosity | Use |
|---|---|
| `Fatal` | Logs and terminates the process |
| `Error` | Serious failure, surfaced in the Output Log |
| `Warning` | Unexpected but recoverable condition |
| `Display` / `Log` | User-facing status and normal development logging |
| `Verbose` / `VeryVerbose` | Detailed diagnostics, compiled in only up to the category's compile-time verbosity |

`DECLARE_LOG_CATEGORY_EXTERN(LogMyGame, Log, All)` sets default verbosity to `Log` and compile-time maximum to `All`. Use `*MyFString` for `%s` arguments; `LogTemp` is fine for quick tests, but define a category for permanent code.

### check and ensure

```cpp
check(HealthComponent != nullptr);                              // fatal if false
checkf(Index >= 0 && Index < Items.Num(), TEXT("Bad index %d"), Index);

if (!ensureMsgf(TargetActor, TEXT("Missing target actor")))     // logs call stack, continues
{
    return;
}
```

`check` / `checkf` are programmer assertions: failure stops execution and signals a bug. `ensure` / `ensureMsgf` report the first failure at a call site and let execution continue for inspection. Both are development diagnostics, not shipping error handling or input validation.

## Common compile and link errors

| Error | Cause | Fix |
|---|---|---|
| `Cannot open include file: 'X.generated.h'` | Header not UHT-processed, wrong filename, or stale build | Match file/include names; keep the header in the module; rebuild with editor closed |
| `'X.generated.h' must be the last include` | An include follows the generated header | Move it to the end of the include list |
| `Unrecognized type 'UMyType'` (UHT) | Reflected member uses a type UHT cannot resolve | Include or forward-declare it before `.generated.h` |
| `Cannot open include file: 'EnhancedInputComponent.h'` | Missing module dependency | Add `"EnhancedInput"` (or the owning module) to `Build.cs` |
| `LNK2019: unresolved external symbol` (MSVC) / `undefined reference to` (Linux clang) | Missing definition, missing module, or missing `MYGAME_API` | Add the definition/module dependency or export the symbol |
| `LNK2005: already defined` (MSVC) / `multiple definition of` (Linux clang) | Non-inline function defined in a header | Mark it `inline` or move it to a `.cpp` |
| UHT `Specifier ... not allowed` | Wrong specifier for the macro | Correct the declaration; see [Reflection](doc/cpp/reflection-and-macros) |
| Live Coding failed or edits ignored | Structural change while editor open | Close the editor and do a full rebuild |
| Editor reports module missing or out of date | Build failed or old binaries are loaded | Build `MyGameEditor`, fix the first error, reopen |
| `IMPLEMENT_MODULE` mismatch | Module name differs from `Build.cs`/descriptor | Use the exact module name |

Fix the **first** error in the build output: UHT errors cascade, and one missing header or specifier often explains the whole log. If an error seems impossible, clean and rebuild the editor target to rule out stale generated files and binaries.

## Build and debug checklist

- `.uproject` modules match `Source/<Module>/<Module>.Build.cs`.
- Every included header's module is in `Build.cs`; cross-module symbols carry `_API`.
- Headers include what they use, and `.generated.h` is last.
- Close the editor for reflected, module, plugin, and `Build.cs` changes.
- Use a named `LogMyGame` category and `Saved/Logs/MyGame.log`; attach the native debugger to `UnrealEditor.exe`.

Continue with [How C++ & Blueprints Compile Into a Build](doc:build/how-cpp-and-blueprints-compile), [Using C++ and Blueprints Together](doc:cpp/cpp-and-blueprints-together), [C++ Cookbook: Recipes for Gameplay](doc/cpp/cookbook), [C++ Style & Performance](doc/cpp/performance-style), and [Debugging & Common Errors](doc/build/debugging-troubleshooting).
