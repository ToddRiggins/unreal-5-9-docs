---
title: "Debugging & Common Errors"
description: "Diagnose Unreal Engine 5.9 failures fast: read logs and crash reports, resolve symbols, attach a debugger, debug Blueprints and Live Coding, and fix common errors."
section: build
order: 5
level: Intermediate
tags: [debugging, troubleshooting, logs, crash-reporter, live-coding, blueprints, gpu-crash, cpp]
updated: "2026-12-29"
official:
  - title: "PSO Precaching for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/pso-precaching-for-unreal-engine?application_version=5.9"
  - title: "Crash Reporting in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/crash-reporting-in-unreal-engine?application_version=5.9"
  - title: "Dealing with a GPU Crash When Using Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/dealing-with-a-gpu-crash-when-using-unreal-engine?application_version=5.9"
  - title: "Using Live Coding to recompile Unreal Engine Applications at Runtime"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-live-coding-to-recompile-unreal-engine-applications-at-runtime?application_version=5.9"
  - title: "Unreal Header Tool for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-header-tool-for-unreal-engine?application_version=5.9"
---

Most Unreal Engine failures are diagnosable quickly if you know where to look. Every failure leaves a trail: an Output Log line, a `Saved/Logs` file, a crash report with a callstack, a packaging log, or a Blueprint compiler message. Read the *first* error rather than the cascade after it, then use the right tool—breakpoint, console command, symbol file, or GPU capture—to confirm the cause.

## Logs and the Output Log

The **Output Log** (Window > Output Log) streams engine messages in real time: warnings, errors, compiler output, asset-loading details. For packaging it pairs with the **Message Log** (Window > Message Log), whose **Packaging Results** section collects errors and warnings from a failed package.

Logs are written under `Saved/Logs/`: the current session is `Saved/Logs/<ProjectName>.log`, and the last ten sessions are kept with timestamps—the newest file after a crash is usually the one you want. A packaged game writes logs into its output `Saved/Logs` folder (or local app data for installed builds). Pass `-log` to open a console/log window, or `UnrealEditor.exe -silent LOG=MyLog.txt` to capture a log file.

In C++, log with `UE_LOG` and a named category:

```cpp
DEFINE_LOG_CATEGORY_STATIC(LogMyGame, Log, All);

void AMyDoorActor::Open()
{
    UE_LOG(LogMyGame, Log, TEXT("Door %s opening"), *GetName());
}
```

Use `*` before an `FString` argument for `%s`. Use `Error` and `Warning` sparingly—automation tests can treat unexpected warnings and errors as failures, and Shipping strips most logging (`bUseLoggingInShipping` keeps it, at a cost). In tests, register expected warnings with `AddExpectedMessage` instead of silencing a category.

## Console, PIE, and CVars

In PIE or a Development/Test build, press the backtick key for the in-game console. The same commands work from the editor's console field and `-ExecCmds`:

| Command | Purpose |
| --- | --- |
| `stat unit`, `stat fps`, `stat gpu`, `stat memory` | Frame-time breakdown, FPS, GPU passes, memory by subsystem. |
| `show` | List show flags and their state. |
| `ShowFlag.<Name> 1` | Force a show flag on (for example `ShowFlag.DynamicShadows 0` to remove shadows). |
| `ShowFlag.<Name> 2` | Return a show flag to its default. |
| `r.<CVar>` | Query a console variable; append a value to change it (`r.ScreenPercentage 70`). |
| `viewmode <Mode>` | Switch view modes (`Lit`, `Unlit`, `LightingOnly`, etc.). |
| `open <Map>`, `quit`, `exit` | Travel to a map; close the game. |
| `Trace.Status`, `Trace.Bookmark <Name>` | Check trace channels; bookmark the Insights timeline. |

Show flags and `r.` CVars are ideal for isolating rendering bugs: toggle a feature and see whether the artifact disappears. They need a build with debug view modes and console commands (Testing or above) and are unavailable in Shipping.

## Crash Reporter and callstacks

A crash report contains a crash GUID, error type, callstacks for all threads, machine and build details, log output at the crash, optional game data, and user comments. The **Crash Report Client** displays it and lets the user send or dismiss it.

| Source | Meaning |
| --- | --- |
| **Crash** | Unhandled fault: null access, writing to a dead object, corrupted data, stack overflow, out of memory. |
| **Assert** | A developer `check(...)` failure that intentionally stops the program. |
| **Ensure** | An `ensure(...)` logs the condition and reports in unattended mode without crashing. |

Editor crash reports are in your project's `Saved/Crashes`; packaged-game reports on Windows are under `C:\Users\<User>\AppData\Local\<ProjectName>\Saved\Crashes`.

The reporter ships with editor builds but is **not included in packaged games by default**. Enable **Include Crash Reporter** under **Project Settings > Packaging > Advanced**, or add `IncludeCrashReporter=True` under `[/Script/UnrealEd.ProjectPackagingSettings]` in `Config/DefaultGame.ini`.

Configure it in `Config/DefaultEngine.ini` under `[CrashReportClient]`: `DataRouterUrl` is the receiving server; `CompanyName`, `UserCommentSizeLimit`, `bSendLogFile`, and `bSendUnattendedBugReports` control behavior. Since 5.4 Epic does not receive reports from packaged builds, so point `DataRouterUrl` at your server or a service such as Backtrace, BugSplat, or Sentry.

Add game context before failure so reports are actionable:

```cpp
#include "GenericPlatform/GenericPlatformCrashContext.h"

FPlatformCrashContext::SetGameData(TEXT("GameMode"), TEXT("Combat"));
// Pass an empty string to remove the key when leaving the mode.
```

The pairs land in the crash's runtime XML. `UE_ADD_CRASH_CONTEXT_SCOPE` adds files to a crash directory.

### Symbols, PDBs, and DWARF

A callstack without symbols is just addresses. On Windows, install the **Editor symbols for debugging** component for UE 5.9 in the Epic Games Launcher to resolve engine frames, and archive the `.pdb` files generated beside your binaries per build version (never ship PDBs to players). On Linux, Unreal emits **DWARF** debug info rather than `.pdb` files. Unreal Insights uses `.pdb`/`.elf` files for memory callstacks (see `UE_INSIGHTS_SYMBOLPATH` in [Profiling with Unreal Insights](doc:build/profiling-insights)).

### GPU crashes, device-lost errors, and TDR

If the log or dialog mentions `DXGI_ERROR_DEVICE_REMOVED`, the CPU callstack usually only shows what the CPU was doing asynchronously when the GPU reset. Two cases dominate:

- **GPU timeout (TDR).** Windows' Timeout Detection and Recovery resets the GPU when a draw or dispatch exceeds the allowed time—about 2 seconds by default—giving every graphics context a "device removed" error. The log shows `DXGI_ERROR_DEVICE_REMOVED with Reason: DXGI_ERROR_DEVICE_HUNG`.
- **GPU page fault.** A draw or dispatch reads GPU memory that is not resident, analogous to a CPU access violation.

Causes include content too heavy for a non-Nanite path (extremely dense meshes), an infinite loop in a custom HLSL material node, an overlong Niagara GPU system or RDG pass, engine or driver bugs, overheating, VRAM exhaustion, and *other applications* whose GPU timeout takes the engine down. Errors like `E_INVALIDARG` or `E_OUTOFMEMORY` are not TDRs.

To investigate: update the GPU driver from the manufacturer's site and note its version in the log; confirm `DXGI_ERROR_DEVICE_REMOVED` in the latest `Saved/Logs` file; reproduce with `-gpucrashdebugging` (on NVIDIA, check for `Writing Aftermath dump to:` and keep the dump); isolate the triggering content and reduce its cost, using PIX (`-AttachPIX`) or RenderDoc (`-AttachRenderDoc -dx11`) when needed; then report with logs, driver version, repro steps, and a minimal project if possible.

## Attaching a debugger

- **Visual Studio (Windows).** Generate project files from the `.uproject`, open the solution, and launch the `UnrealEditor` target or use **Debug > Attach to Process** on `UnrealEditor.exe` or the standalone game. Watch globals with `ModuleName!VariableName`, such as `UnrealEditor-Core!GConfig` or `UnrealEditor-Engine!GPlayInEditorContextString` (the PIE instance context). In the Immediate Window, `UnrealEditor-Core!PrintScriptCallstack()` prints the Blueprint callstack while stopped.
- **VS Code + LLDB (Linux & Windows).** Generate the workspace with `GenerateProjectFiles.sh -vscode -project="/path/to/MyGame.uproject"`, install the C/C++ and CodeLLDB/LLDB extensions, and press **F5** or attach LLDB to `UnrealEditor`.
- **Rider (Windows & Linux).** JetBrains Rider supports breakpoints, watchpoints, Natvis/LLDB views of engine containers and strings, native Blueprint callstacks, and direct `.uproject` loading without generating project files.

Attach to a Development or Debug build with matching symbols; a Shipping binary gives you almost nothing.

## Live Coding failures

Live Coding (built on Live++) rebuilds and patches binaries while the editor runs—during editor work, PIE, or an attached desktop build. It is enabled by default on Windows, triggered with **Ctrl+Alt+F11**, and its console is separate from the Output Log. Settings live in **Editor Preferences > General > Live Coding**.

- **Function-body changes** patch immediately.
- **Constructor defaults in a `.cpp`** do not update existing instances; change the default in the `.h` so instances are reinstanced.
- **Structural changes**—new or removed `UPROPERTY`/`UFUNCTION`/`UCLASS` members, changed base classes or layouts—rely on **Object Reinstancing** (on by default). Without it they usually crash. With it, code holding pointers to reinstanced objects must refresh them via `ReloadReinstancingCompleteDelegate` and `ReloadCompleteDelegate`; stale pointers commonly crash on editor shutdown.
- If Live Coding owns the binaries, an IDE build fails while Live Coding is active. Press **Ctrl+Alt+F11** to compile through Live Coding, or save, close the editor, rebuild, and reopen.
- Live Coding is built on Live++ and is **Windows-only** (unavailable on Linux, console, and mobile). On Linux, close the editor before rebuilding with `Build.sh` or your IDE. Even on Windows, Live Coding is no substitute for restarting after large header refactors.

## Debugging Blueprints

- **Breakpoints:** right-click a node and choose **Add Breakpoint** (or press `F9`). During PIE or a debugging session, execution pauses on the node and highlights it.
- **Watch values:** right-click a pin or wire and choose **Watch this value** to pin it in the Blueprint Debugger panel; hover pins to inspect values while stepping.
- **Stepping:** use **Step Into** and **Step Over** in the Blueprint Debugger toolbar; the Debug tab shows the Blueprint callstack.
- **Compile errors:** errors appear in the compiler results and Message Log; click one to jump to the node. Usual causes: missing parent class or module, broken asset reference after moving/renaming, a C++ signature change, or an unconnected execution pin.
- **Game state:** print intermediate values, break on branches, and validate objects before access; watch for infinite `While` loops or recursive events.

```blueprint
{
  "id": "guards",
  "graph": "Event Graph",
  "gapX": 44,
  "rowGap": 70,
  "title": "Top: Use Door checks Target Door with Is Valid; the valid path calls Toggle Door, and the invalid path prints a red on-screen warning. Bottom: Debug Aim draws a 500-unit red debug line forward from the actor for five seconds",
  "caption": "Two diagnostic habits. Top: guard every object reference with the Is Valid macro, and print a loud message on Is Not Valid instead of failing silently with an Accessed None error. Bottom: Draw Debug Line shows exactly where a trace or aim vector points (Start = Actor Location, End = Start + Forward × 500). Debug draws are stripped from Shipping builds.",
  "nodes": [
    {"id":"ev","type":"event","title":"Use Door","subtitle":"Custom Event","col":0,"row":0,"outputs":["exec"]},
    {"id":"td","type":"variable","title":"Target Door","col":0,"row":0,"dy":30,"outputs":["object"]},
    {"id":"iv","type":"macro","title":"Is Valid","col":1,"row":0,"inputs":["exec","object:Input Object"],"outputs":["exec:Is Valid","exec:Is Not Valid"]},
    {"id":"td2","type":"variable","title":"Target Door","col":1,"row":0,"dy":20,"outputs":["object"]},
    {"id":"tog","type":"function","title":"Toggle Door","subtitle":"Target is BP Door","col":2,"row":0,"inputs":["exec","object:Target"],"outputs":["exec"]},
    {"id":"ps","type":"function","title":"Print String","subtitle":"Target is Kismet System Library","col":2,"row":0,"dy":20,"inputs":["exec","string:In String=Target Door is None","color:Text Color=R 1.0 G 0.0 B 0.0","float:Duration=5.0"],"outputs":["exec"]},
    {"id":"ev2","type":"event","title":"Debug Aim","subtitle":"Custom Event","col":0,"row":1,"outputs":["exec"]},
    {"id":"loc","type":"pure","title":"Get Actor Location","subtitle":"Target is Actor","col":0,"row":1,"dy":30,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"fwd","type":"pure","title":"Get Actor Forward Vector","subtitle":"Target is Actor","col":0,"row":1,"dy":16,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"mul","type":"math","title":"×","col":1,"row":1,"dy":250,"inputs":["vector","float=500.0"],"outputs":["vector"]},
    {"id":"add","type":"math","title":"+","col":2,"row":1,"dy":230,"inputs":["vector","vector"],"outputs":["vector"]},
    {"id":"ddl","type":"function","title":"Draw Debug Line","subtitle":"Target is Kismet System Library","col":3,"row":1,"inputs":["exec","vector:Line Start","vector:Line End","color:Line Color=Red","float:Duration=5.0","float:Thickness=2.0"],"outputs":["exec"]}
  ],
  "links": ["ev -> iv","td.out -> iv.inputobject","iv.isvalid -> tog","td2.out -> tog.target","iv.isnotvalid -> ps","ev2 -> ddl","loc.returnvalue -> ddl.linestart","fwd.returnvalue -> mul.in","mul.out -> add.in2","loc.returnvalue -> add.in","add.out -> ddl.lineend"],
  "comments": [
    {"title":"Guard references with Is Valid","nodes":["ev","td","iv","tog","ps","td2"],"color":"#3d86c6"},
    {"title":"Visualize vectors with Draw Debug Line","nodes":["ev2","loc","fwd","mul","add","ddl"],"color":"#d19a2a"}
  ]
}
```

In PIE, **Play** runs the game, **Simulate** runs the world without the default pawn, and **Eject** detaches the camera while the world keeps running. The PIE console offers the same `stat`, `showflag`, and `r.` commands as standalone play.

## Common errors and fixes

| Error or symptom | Likely cause | Fix |
| --- | --- | --- |
| Missing modules on startup; plugins fail to load | Binaries from another engine version, uncompiled plugin, incomplete Launcher install | Rebuild the Editor target; recompile plugins for 5.9. **Known 5.9 launch issue:** with a Launcher older than 0.132.0, 5.8/5.9 installs may include only Core Components—open the Launcher's **Manage modules and plugins** for 5.9 and enable **Engine Source** and **Templates & Feature Packs**. |
| `LNK2019` / `LNK2001` (MSVC) or `undefined reference to` / `undefined symbol` (Linux clang) | Missing module in `Build.cs`, missing `MYGAME_API`, or wrong `BlueprintNativeEvent` body name | Add the dependency to `PublicDependencyModuleNames`/`PrivateDependencyModuleNames`; export the class/function with your `_API` macro; implement `Foo_Implementation` for `BlueprintNativeEvent` and RPCs. |
| UHT errors around `.generated.h` | `.generated.h` not last include, missing/misplaced `GENERATED_BODY()`, or no `#pragma once` | Put `#include "MyClass.generated.h"` last, `GENERATED_BODY()` first, and `#pragma once` at the top. A header with only `DECLARE_DYNAMIC_` delegates needs a `UDELEGATE` for UHT to parse it. UHT runs with warnings-as-errors. |
| Blueprint won't compile after a C++ change | Renamed/removed reflected member, stripped module, missing parent class | Fix or reparent the Blueprint; add Core Redirects for renamed symbols; ensure the module exists in the cooked target. |
| Project asks to convert or rebuild after an engine update | `EngineAssociation` points elsewhere; plugin binaries target an older engine | Convert a copy with the new engine, recompile plugins, and follow [Migrating to 5.9](doc:release/migration-5-8-to-5-9). |
| Crash with `DXGI_ERROR_DEVICE_REMOVED` | GPU timeout (TDR) or page fault | Update driver, reproduce with `-gpucrashdebugging`, isolate heavy content/shaders, check VRAM. |
| Packaging fails or packaged build won't launch | Missing SDK, unset Game Default Map, editor-only code at cook, missing prerequisites | Fix the first error in the Output Log / **Message Log > Packaging Results**; test on a clean machine; stage prerequisites with `-prereqs`. |
| Missing content in the packaged build | Asset only referenced dynamically and never cooked; on-the-fly cooking hid it | Reference it from a cooked map or add its folder to the directories to always cook; test with the default cook. |
| Shader compilation stutter in game | Materials or pipeline states compiling at runtime; first-use effects not warmed up | Cook for the shipping platform, enable shader pipeline caching/precaching, warm up effects during loading. |
| Shaders recompile every launch or material errors after an update | Corrupted derived data cache (DDC) | Run the DDC commandlet (`-run=DerivedDataCache`, optionally `-fill`) or clear the local DDC; `-ddc=noshared` bypasses shared DDC. FileSystem DDC is deprecated in 5.9 in favor of Zen/Cloud DDC—check your DDC config. |
| Wall of compiler errors after one header edit | Cascading UHT or include errors | Fix only the first error and rebuild. |

### PSO precaching for packaged builds

Unreal Engine 5.9 uses **PSO Precaching** (enabled by default where `GRHISupportsPSOPrecaching` is true) to automatically collect and asynchronously compile Pipeline State Objects during `PostLoad` for `UPrimitiveComponent`s and at startup for global shaders (Slate, Deferred Lights, Cascade Particle Simulation, Volumetric Fog), avoiding first-use shader hitches without manual playthrough capture.

| Console Variable | Default | Purpose |
| --- | --- | --- |
| `r.PSOPrecaching` | Enabled | Global toggle for automatic PSO precaching. |
| `r.PSOPrecache.Components` | Enabled | Precache PSOs needed by primitive components across all mesh passes. |
| `r.PSOPrecache.Resources` | Disabled | Also precache from raw assets (`UStaticMesh`, `USkinnedMesh`) when component state is not yet loaded. |
| `r.PSOPrecache.GlobalShaders` | Enabled | Precache global compute and supported graphics shaders at startup. |
| `r.PSOPrecache.ProxyCreationWhenPSOReady` | Enabled | Wait to create a component's render proxy until its PSOs finish compiling (marks pending PSOs high-priority). |
| `r.PSOPrecache.ProxyCreationDelayStrategy` | `0` | When `ProxyCreationWhenPSOReady=1`: `0` skips drawing the component until ready; `1` temporarily renders with the engine's default material. |
| `r.PSOPrecaching.WaitForHighPriorityRequestsOnly` | Disabled | Wait only on high-priority PSOs during loading while non-essential PSOs continue compiling in the background. |

- **Loading screens:** Poll `FShaderPipelineCache::NumPrecompilesRemaining()` and keep your initial loading screen up until it reaches `0`. This prevents pop-in and hitches on components such as Landscape that cannot safely skip or swap to a default material.
- **Memory & driver cache:** Compiled precache PSOs are deleted from RAM after compilation and relied on from the GPU driver's compressed cache. On D3D12 you can keep low-level PSOs with `D3D12.PSOPrecache.KeepLowLevel`, and on NVIDIA hardware you can retain recently precached PSOs in memory with `r.PSOPrecache.KeepInMemoryUntilUsed` (bounded by `r.PSOPrecache.KeepInMemoryGraphicsMaxNum` and `r.PSOPrecache.KeepInMemoryComputeMaxNum`).
- **Thread pool:** Set `r.pso.PrecompileThreadPoolSize` or `r.pso.PrecompileThreadPoolPercentOfHardwareThreads` to dedicate a thread pool to async PSO compilation instead of sharing regular background tasks.

## Diagnostic checklist

1. **Find the first error** in the Output Log or `Saved/Logs/<Project>.log`; ignore the cascade.
2. **Reproduce reliably** and record steps, map, configuration, and platform. Test the packaged build if it only happens there.
3. **Classify it:** build/UHT, link, Blueprint compile, runtime crash, GPU device-lost, packaging failure, or missing content.
4. **Collect artifacts:** log, crash report from `Saved/Crashes`, matching PDBs, and for GPU crashes the driver version and `-gpucrashdebugging` log.
5. **Check state:** Live Coding after structural edits, stale binaries, stale DDC or cooked content, missing Launcher components.
6. **Isolate:** disable plugins, reproduce in a blank project, bisect recent commits or assets; toggle show flags and CVars for rendering issues.
7. **Fix the root cause and verify in the build that failed**—not only in the editor.

## Where to go next

- [Packaging, Cooking & Shipping](doc:build/packaging) — build configurations, packaging logs, shipping with symbols and crash reporting.
- [Profiling with Unreal Insights](doc:build/profiling-insights) — diagnose slow frames and memory growth instead of crashes.
- [C++ Build Rules, Modules & Debugging](doc:cpp/build-debugging) — module dependencies, compile errors, and IDE setup in depth.
- [UE 5.9 Specifier Finder](doc:reference/specifier-finder) — interactive search and copyable C++ snippets for 70 `UPROPERTY`, `UFUNCTION`, `UCLASS`, `USTRUCT`, and `meta=(...)` specifiers.
- [Unreal C++, UHT & Linker Error Decoder](doc:build/cpp-error-decoder) — interactive lookup for 36 common UHT, `LNK2019`, C++ compile, runtime crash, and UMG errors with copyable fixes.
