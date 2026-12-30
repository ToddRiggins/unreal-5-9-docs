# Packaging, Cooking & Shipping

> Turn an Unreal Engine 5.9 project into a distributable build: cook content, choose a build configuration, package for Windows, Linux or mobile, and ship with confidence.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/
Section: Build & Ship
Updated: 2026-12-29

Packaging turns an Unreal Engine project into something a player can double-click: a standalone executable and its data files for a target platform such as Windows, Linux, Android, iOS, or a console. Only what the game needs at runtime is included, compiled and cooked for the platform that will run it.

The pipeline has four core stages—**build**, **cook**, **stage**, and **package**—with optional **deploy** and **run** steps for remote devices. Drive it from the Platforms menu, save profiles in the Project Launcher, or script it with the Unreal Automation Tool (UAT) for CI. For the browser target, see [Packaging for WebAssembly](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/web-export/).

## How packaging works

Each stage is also a standalone build operation, so you can run just the piece you need while iterating.

| Operation | What it does | Useful on its own for |
| --- | --- | --- |
| **Build** | Compiles project code, plugins, and binaries for the target platform. | Fast compile checks. |
| **Cook** | Converts assets to platform-specific runtime formats, optimizes and compresses them, strips unreferenced content. | DLC and patch preparation; catching cook errors early. |
| **Stage** | Copies binaries and cooked content into a clean staging directory outside your development directory. | Preparing a bundle for QA. |
| **Package** | Bundles staged files into distributable output—on Windows, an executable plus Pak/container files. | Producing a folder to archive or upload. |
| **Deploy** | Pushes the build to a target device or platform. | Testing on console, phone, or another PC. |
| **Run** | Launches the project on the target platform. | Quick iteration on a remote device. |

![Diagram of the build, cook, stage, and package operations that make up the packaging pipeline](media/packaging-01.png "The packaging pipeline: build, cook, stage, and package, with optional deploy and run steps.")

## Cooking content

Cooking prepares content to run outside the editor. It converts geometry, materials, textures, Blueprints, audio, and levels into runtime-ready, platform-specific formats; compresses and optimizes assets; compiles Blueprint logic; and optimizes maps. Anything not referenced by your levels or code is left out—an asset in the Content Browser but never referenced is not cooked, which keeps builds small but causes most "missing content" reports.

Cooked content is stored in **Pak** (`.pak`) files by default. With I/O Store enabled it goes into `.utoc` and `.ucas` containers, and archive file types are configurable in Packaging settings. Pak files can be split into **chunks** to separate DLC and patches from the base game or to prioritize content for streaming installs.

- **By the book (default)** — assets are cooked before packaging. Slower, and the right choice for QA and final builds.
- **On the fly** — assets are cooked at runtime when requested. Faster for iteration, but it hides missing references and is not suitable for distribution.

To cook without packaging, open the **Platforms** menu on the editor toolbar, pick a target platform, and under **Content Management** choose **Cook Content**. A progress popup appears in the bottom-right corner; click **Show Output Log** to follow progress and errors. Tick **Enable cooking on the fly** in the same menu to enable on-the-fly cooking.

![The Unreal Editor Platforms menu with a target platform selected and Cook Content and Package Project visible](media/packaging-02.png "The Platforms menu is the starting point for cooking and packaging.")

## Build configurations

A build configuration decides how code is compiled and which debugging features remain available. Set the project default in **Project Settings > Packaging**, or override it for one package in the Platforms menu.

| Configuration | Characteristics | Use it for |
| --- | --- | --- |
| **Debug** | Engine and project code, optimizations off, full debug info. Largest and slowest. | Deep engine and game debugging. |
| **DebugGame** | Project code only (engine stays optimized), optimizations off, some debug info. Not available to Blueprint-only projects. | Debugging game code faster than Debug. |
| **Development** (default) | All but the most time-consuming optimizations, minimal debug info, in-game console and developer tools. | Everyday testing. Not for distribution. |
| **Test** | Full optimizations while keeping console commands, stats, and profiling tools. | QA and performance testing close to Shipping speed. |
| **Shipping** | Full optimizations; console commands, stats, and profiling disabled. | Distribution: fastest, smallest, locked down. |

Because Shipping removes the in-game console, a Shipping game needs an in-game way to quit, such as a menu button; `quit` and `exit` only work where the console exists. If you need field diagnostics from Shipping, `bUseLoggingInShipping` on your target rules keeps logging compiled in, at some size and performance cost.

## Project settings that matter

Three settings cause most packaging surprises:

- **Maps & Modes > Default Maps > Game Default Map** — the map loaded at launch. Every project must set it; if it is empty, the packaged game starts to a black screen. Templates set it for you, stripped or empty projects may not.
- **Packaging > Project > Build Configuration** — the default configuration, alongside build targets, executable names, debug files, compression, archive file types (Pak, Chunk, Utoc, Ucas), Zen Storage Server, shaders, localization, configuration files, and startup movies.
- **Packaging > Advanced > Include Crash Reporter** — the crash reporter is not included in packaged games by default. Enable it in the UI or in `Config/DefaultGame.ini`:

```ini
[/Script/UnrealEd.ProjectPackagingSettings]
IncludeCrashReporter=True
```

## Package a project for Windows

Windows packaging needs no additional SDKs.

:::steps
1. Set **Game Default Map** in Project Settings > Maps & Modes and confirm **Build Configuration** in Project Settings > Packaging.
2. Open the **Platforms** menu on the main toolbar and select **Windows**.
3. Under **Binary Configuration**, confirm **Use Project Setting (Development)** or choose another configuration for this package.
4. Under **Content Management**, click **Package Project**.
5. Choose or create a staging folder and click **Select Folder**. A popup shows progress; click **Show Output Log** or open **Window > Message Log > Packaging Results** if it fails.
6. Open the staging folder when packaging finishes. The executable has the same name as the project, and Pak files are under `[ProjectName]\Content\Paks`.
:::

Double-click the executable to run it. In Development, press the backtick key for the in-game console and type `quit` or `exit`; in Shipping, use your in-game quit option.

![Packaging animation: the Platforms menu, cooking progress, and completion](media/packaging-19.gif "Packaging a project in Unreal Editor 5.9: choosing Package Project, cooking content, and confirming completion. Official Epic documentation animation.")

![The completed packaging popup confirming that packaging succeeded](media/packaging-21.png "The packaging popup reports completion or failure and links straight to the Output Log.")

## Packaging for Linux and mobile

Some targets need additional SDKs and engine components; consoles always require a source build of the engine, since the precompiled Launcher engine cannot package for them.

| Target | What to verify |
| --- | --- |
| **Windows** | Visual Studio with the C++ workload for code projects; no packaging SDK. |
| **Linux** | Ubuntu 22.04 / Rocky Linux 8 or newer with Epic’s bundled **v26 toolchain (`clang++ 20.1.8`, Rocky Linux 8 sysroot)** for native development; Windows cross-compiles with the `v26_clang-20.1.8-rockylinux8` installer (`LINUX_MULTIARCH_ROOT`). |
| **Android** | Android Studio, Android SDK 36 recommended (34 minimum for compiling, 34 shipping target), NDK r27c, OpenJDK 21. |
| **iOS / iPadOS** | A Mac with Xcode 26.1.1 recommended (minimum 26.0) and iOS SDK 17 or later. |
| **Consoles / XR** | Source build plus platform SDKs and platform holder documentation. |

### Package a project for Linux

- **Native on Linux:** Open **Platforms → Linux → Package Project** in Unreal Editor. Run the generated `<ProjectName>.sh` launcher inside the `Linux/` output folder to start the packaged build.
- **Cross-compiling from Windows:** Install Epic’s `v26_clang-20.1.8-rockylinux8` cross-compile toolchain (confirm `echo %LINUX_MULTIARCH_ROOT%` is set), restart the editor, and choose **Platforms → Linux → Package Project**. See [Unreal Engine 5.9 on Linux](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/linux-development/) for full setup.

Mobile targets add device management to the Platforms menu: cook, package, then **Deploy** and **Run** on a connected device. Always test a packaged mobile build on real hardware—in-editor mobile preview does not catch every texture-format or memory issue.

## Command-line packaging and CI

Editor packaging runs UAT's `BuildCookRun` command underneath. The **Project Launcher** (Platforms > Options and Settings > Project Launcher) saves custom launch profiles for build/cook/package/deploy combinations; for CI, script UAT directly:

**On Windows (`RunUAT.bat`):**

```bat
Engine\Build\BatchFiles\RunUAT.bat BuildCookRun ^
  -project="C:\Projects\MyGame\MyGame.uproject" ^
  -platform=Win64 -clientconfig=Shipping ^
  -build -cook -stage -pak -iostore ^
  -archive -archivedirectory="C:\Builds\MyGame" ^
  -nodebuginfo -unattended
```

**On Linux (`RunUAT.sh`):**

```bash
"$UE_ROOT/Engine/Build/BatchFiles/RunUAT.sh" BuildCookRun \
  -project="$HOME/Projects/MyGame/MyGame.uproject" \
  -platform=Linux -clientconfig=Shipping \
  -build -cook -stage -pak -iostore \
  -archive -archivedirectory="$HOME/Builds/MyGame-Linux" \
  -nodebuginfo -unattended
```

The switches select operations (`-build`, `-cook`, `-stage`, `-pak`, `-iostore`); `-archive` copies the staged result to `-archivedirectory`. Use `-nodebuginfo` to omit debug files from the archive, `-prereqs` to stage prerequisites, and `-unattended` so CI never waits on a dialog. Substitute `-platform=Linux` (or another platform) and its output folder for other targets.

For a reliable pipeline:

- **Pin the toolchain.** Install the exact Visual Studio/MSVC, Windows SDK, Android NDK, Xcode, or cross-compile toolchain versions the engine expects in your build images.
- **Build clean and archive everything**: packaged output, UAT log, and symbols for each build.
- **Cache the derived data cache** between runs to avoid recompiling shaders from scratch.
- **Smoke-test the artifact**: launch the packaged executable scripted or with `-unattended`, confirm the right map starts, and fail on a crash.

## Testing a packaged build

- Launch on a machine that has **never had Unreal Editor installed** (or a clean VM) to catch missing prerequisites and hard-coded paths.
- Confirm the **Game Default Map** loads and that menus, saves, and level travel work.
- Test **Development/Test** and **Shipping** separately; Shipping strips console and some development checks, so bugs can appear only there.
- Check `Saved/Logs` and, after a crash, `Saved/Crashes`. Enable the crash reporter for builds that leave your desk.
- Measure frame time and memory on target hardware with the methods in [Profiling with Unreal Insights](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/profiling-insights/).

## Shipping concerns

### Size

Cooked size is driven by referenced content and compression. Use the default unreferenced-asset stripping, compress Pak/IoStore files, and use chunks or cook flavors to keep optional content—languages, high-resolution textures, platform variants—out of the base download.

### Symbols and PDBs

Archive the debugging symbols (`.pdb` on Windows, `.dSYM` on macOS, DWARF debug symbols on Linux) from the exact binaries you ship. They are needed to resolve callstacks from packaged builds and for Unreal Insights memory callstacks. Do not ship them to players; `-nodebuginfo` keeps them out of the staged output, so collect them from the build directory or package internal QA builds without that flag. Install the **Editor symbols for debugging** component for engine-level debugging.

### Crash handling and logs

Enable **Include Crash Reporter** and configure it under `[CrashReportClient]` in `DefaultEngine.ini`:

```ini
[CrashReportClient]
CompanyName="Your Studio"
DataRouterUrl="https://crash.example.com/post"
bSendUnattendedBugReports=false
```

Packaged builds never send reports to Epic, so `DataRouterUrl` must point at your own endpoint or a crash service. See [Debugging & Common Errors](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/debugging-troubleshooting/) for crash folders, custom context, and symbol resolution.

### Versioning

Stamp every build with a version and changelist, and keep the build log, symbol archive, and source revision together. Naming the archive folder with that version makes it obvious which symbols match a crash report.

Unreal Engine 5.9 exposes three built-in places to record or control version metadata:

| Location | Setting / API | Purpose |
| --- | --- | --- |
| **Project Settings > Project > Description > About** | **Project Version** (`UGeneralProjectSettings::ProjectVersion`, `GeneralProjectSettings.h`, `Config=Game`) | Sets the project's version number alongside Description, Project ID, and Project Name (informational metadata stored in `DefaultGame.ini`). |
| **Project Settings > Project > Packaging > Packaging** | **HTTP Chunk Install Data Version** | Sets the version name for HTTP Chunk Install Data when shipping chunked installs. Pair with **Deterministic Shader Code Order** to sort shaders by hash and keep shader libraries more consistent between builds when patching (note: can adversely affect loading times). |
| **C++ Networking (`Misc/NetworkVersion.h`)** | `FNetworkVersion::SetProjectVersion(const TCHAR* InVersion)` | Sets the project version used for networking at runtime and invalidates cached network version values. |

Because **Project > Description** fields are informational and do not automatically tag build artifacts, continue stamping your version and changelist from CI into archive folder names, build logs, symbol archives, and crash context.

## Common packaging errors

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Black screen at launch | Game Default Map unset or uncooked | Set **Maps & Modes > Game Default Map**, re-cook. |
| Cook fails partway | Referenced asset fails to load/compile, or editor-only module used by runtime code | Fix the first `Error:` line in the Output Log; guard editor code with `#if WITH_EDITOR` and editor-only `Build.cs` dependencies. |
| SDK or toolchain errors | Wrong or missing platform SDK | Install the release's versions; verify in Platforms > SDK Management. |
| Packaged game exits immediately | Missing prerequisites or startup crash | Run a Development build with `-log`, read the log, stage prerequisites with `-prereqs`. |
| Output much larger than expected | Debug files shipped, non-Shipping config, excess content | Build Shipping, archive with `-nodebuginfo`, audit references and compression. |
| "Packaging Failed" popup | Real error is in the log | Open **Show Output Log** or **Message Log > Packaging Results** and read from the first error. |

A package is only the last step of verification—run your automated smoke tests against it. Continue with [How C++ & Blueprints Compile Into a Build](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/how-cpp-and-blueprints-compile/), [Automation & Testing](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/automation-testing/), [Packaging for WebAssembly](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/web-export/), and [Debugging & Common Errors](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/debugging-troubleshooting/).
