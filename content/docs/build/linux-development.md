---
title: "Unreal Engine 5.9 on Linux"
navTitle: "Linux Development"
description: "Install UE 5.9 on Linux, use Epic's v26 clang 20.1.8 toolchain, set up Vulkan, VS Code/Rider, Build.sh, LLDB, Linux packaging, and Windows cross-compiling."
section: build
order: 11
level: Intermediate
tags: [linux, clang, toolchain, ubuntu, rocky-linux, vulkan, vscode, rider, cross-compile, build, packaging]
updated: "2026-12-30"
official:
  - title: "Linux Development Requirements for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/linux-development-requirements-for-unreal-engine?application_version=5.9"
  - title: "Linux Development Quickstart for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/linux-development-quickstart-for-unreal-engine?application_version=5.9"
  - title: "Setting Up VS Code for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-code-for-unreal-engine?application_version=5.9"
  - title: "Build Configuration for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/build-configuration-for-unreal-engine?application_version=5.9"
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
  - title: "Updating Unreal Engine on Linux to SDL3"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/updating-unreal-engine-on-linux-to-sdl3?application_version=5.9"
  - title: "Linux Settings in the Unreal Engine Project Settings"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/linux-settings-in-the-unreal-engine-project-settings?application_version=5.9"
  - title: "Packaging Your Project"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/packaging-your-project?application_version=5.9"
---

Unreal Engine 5.9 runs natively on Linux for both editor development and packaged games. Unlike Windows—where Unreal uses Microsoft Visual Studio (MSVC) and DirectX 12—Linux builds use **Epic's bundled v26 clang toolchain (`clang++ 20.1.8`)** and render through **Vulkan**.

This guide walks through Linux requirements, installation, the v26 clang toolchain, IDE setup, command-line builds, debugging, packaging, cross-compiling from Windows, and writing C++ that compiles cleanly on both Windows and Linux.

## 1. Hardware & Software Requirements

The Unreal Engine 5.9 release notes recommend **Ubuntu 22.04**, **Rocky Linux 9 or newer**, or **Red Hat Enterprise Linux 9 or newer** for native Linux development. Epic's Linux Development Requirements page lists Ubuntu 22.04 and Rocky Linux 8 in its development table. Rocky Linux 8 and Red Hat Enterprise Linux 8 still work with 5.9. Meeting the driver and `glibc` versions below prevents the most common startup and rendering problems.

### Recommended development hardware

| Component | Requirement |
|---|---|
| Recommended OS | Ubuntu 22.04 |
| Processor | Quad-core Intel or AMD, 2.5 GHz or faster |
| Memory | 32 GB RAM |
| Graphics Card | NVIDIA GeForce RTX 2080 class or newer |
| Graphics RAM | 8 GB VRAM or more |
| RHI / Drivers | Vulkan: NVIDIA driver **570+** or AMD RADV **24.2.8+** (**25.0.0+** recommended) |

### Minimum runtime & development software

| Category | Requirement |
|---|---|
| Minimum runtime OS | Rocky Linux 8 / Red Hat Enterprise Linux 8 or newer |
| Linux Kernel | 4.18 or newer |
| `glibc` | 2.28 or newer (**2.35+** recommended to avoid slow `dlopen` startup) |
| Development OS | Ubuntu 22.04, Rocky Linux 9+, or Red Hat Enterprise Linux 9+ recommended by the 5.9 release notes; Rocky Linux 8 still works |
| Compiler | Epic bundled **v26 toolchain** (`clang++ 20.1.8`, `x86_64-unknown-linux-gnu`, bundled `libc++`, Rocky Linux 8 sysroot) |
| Recommended IDE | Visual Studio Code or JetBrains Rider |

### UE 5.9 rendering feature requirements on Linux

| Feature | Linux requirement |
|---|---|
| **Lumen** (GI, Reflections, MegaLights) | SM6 enabled in Project Settings; NVIDIA RTX 2000+, AMD RX 6000+, or Intel Arc A-Series+ |
| **Nanite & Virtual Shadow Maps** | GPU and Vulkan driver supporting `VK_KHR_shader_atomic_int64`, SM6 enabled (default in new projects) |
| **Path Tracing** | SM6 enabled; NVIDIA RTX 2000+ or AMD RX 6000+ |

:::missing Can't find information
Epic's official 5.9 Linux Development Requirements table lists Ubuntu 22.04 and Rocky Linux 8. Newer Ubuntu LTS releases (such as 24.04+) are not formally listed in Epic's 5.9 support table; because Unreal compiles against its own bundled Rocky Linux 8 sysroot, builds generally work on newer distros, but distro-specific desktop or driver quirks on newer Ubuntu releases are outside Epic's tested matrix.
:::

## 2. Installing Unreal Engine 5.9 on Linux

There is no Epic Games Launcher for Linux. Instead, Epic provides two official ways to install Unreal Engine 5.9:

### Option A: Prebuilt Installed Build (fastest)

:::steps
1. Open [unrealengine.com/en-US/linux](https://www.unrealengine.com/en-US/linux) and sign in with your Epic Games account.
2. Download the Linux `.zip` archive for **Unreal Engine 5.9**.
3. Extract it to a clean path with no spaces, such as `~/UnrealEngine/UE_5.9/`.
4. Launch the editor from a terminal:
:::

```bash
~/UnrealEngine/UE_5.9/Engine/Binaries/Linux/UnrealEditor
```

### Option B: Build from GitHub source

Use a source build if you need to modify engine code or step into engine internals.

:::steps
1. Link your GitHub account to your Epic Games account and clone the `UnrealEngine/UnrealEngine` repository on the `5.9` branch.
2. Run `Setup.sh` to download binary dependencies and Epic's native v26 clang toolchain.
3. Generate engine project files and build with `make`.
:::

```bash
cd ~/src/UnrealEngine
./Setup.sh
./GenerateProjectFiles.sh
make
```

:::tip Set `UE_ROOT` in your shell profile
Adding `export UE_ROOT="$HOME/UnrealEngine/UE_5.9"` to `~/.bashrc` or `~/.zshrc` keeps every build, project-generation, and packaging command short and portable across machines.
:::

## 3. The v26 Clang Toolchain (Why System GCC Isn't Used)

Unreal Engine 5.9 on Linux **does not use your system GCC** (such as GCC 15) and **does not use your distro's system clang**. Even if you use GCC to compile other engines or C++ applications on the same machine, UnrealBuildTool (UBT) ignores it.

Instead, UE 5.9 builds with **Epic's bundled v26 native toolchain**:
- **Compiler:** `clang++ 20.1.8`
- **Target triple:** `x86_64-unknown-linux-gnu`
- **Standard library:** bundled `libc++`
- **Sysroot:** Rocky Linux 8 sysroot

Compiling against a fixed Rocky Linux 8 sysroot guarantees that a binary compiled on Ubuntu 22.04 (or a newer distro) links against compatible `glibc` symbols and runs on Rocky Linux 8 and other Linux distributions without missing-library errors.

:::note Note on Epic's Quickstart table
Epic's 5.9 Linux Development Requirements page specifies **v26 (`clang-20.1.8`)** for Unreal Engine 5.7–5.9. Epic's Linux Quickstart page still displays `clang 18.1.0` in one summary table—treat the Requirements page (**v26 / clang 20.1.8**) as the source of truth for 5.9.
:::

### Initialize and verify the toolchain

The prebuilt Linux install already includes the unpacked v26 toolchain, so there's nothing to set up. If you're using a source build, run `./Setup.sh` from the root of the engine directory to download and install the toolchain.

Confirm that the bundled compiler is ready by printing its version directly from `Engine/Extras/ThirdPartyNotUE/SDKs/HostLinux/Linux_x64/`:

```bash
"$UE_ROOT"/Engine/Extras/ThirdPartyNotUE/SDKs/HostLinux/Linux_x64/v26_clang-20.1.8-rockylinux8/x86_64-unknown-linux-gnu/bin/clang++ --version
```

## 4. GPU Drivers & Vulkan

On Linux, Unreal Engine renders through the **Vulkan** RHI rather than DirectX 12.

- **NVIDIA:** Install the proprietary NVIDIA Linux driver **570 or newer** (not the open-source Nouveau driver).
- **AMD:** Use Mesa RADV **24.2.8+** (**25.0.0+** recommended).
- **VRAM:** Epic notes that the Vulkan RHI is less forgiving of low VRAM than DirectX 12. Use a dedicated GPU with at least **8 GB VRAM**.

Before launching the editor for the first time, confirm Vulkan sees your discrete GPU:

```bash
vulkaninfo --summary
```

Look for your NVIDIA or AMD GPU listed as a `PHYSICAL_DEVICE_TYPE_DISCRETE_GPU` and confirm the driver version meets the minimums above.

## 5. Setting Up Your IDE (VS Code or Rider)

Linux file managers do **not** have Windows Explorer's right-click **Generate Visual Studio project files** context menu on `.uproject` files. Instead, you generate workspace files from the terminal (for VS Code) or open the `.uproject` directly (for Rider).

### Visual Studio Code

1. Install **Visual Studio Code**.
2. Install these extensions:
   - **C/C++ Extension Pack** (Microsoft)
   - **C#** (Microsoft — for reading `.Build.cs` and `.Target.cs` files)
   - **CodeLLDB** (or Microsoft's LLDB/GDB debugger extension) for native Linux debugging
3. Set VS Code as your preferred source code editor in Unreal Editor under **Edit → Editor Preferences → General → Source Code → Source Code Editor → Visual Studio Code** (or in `Config/DefaultEngine.ini` / `BaseEngine.ini`):

**`Config/DefaultEngine.ini`**

```ini
[/Script/SourceCodeAccess.SourceCodeAccessSettings]
PreferredAccessor=VisualStudioCode
```

4. Generate the VS Code workspace for your project from a terminal:

```bash
"$UE_ROOT/Engine/Build/BatchFiles/Linux/GenerateProjectFiles.sh" -vscode -project="$HOME/Projects/MyFirstGame/MyFirstGame.uproject"
```

Open the generated `MyFirstGame.code-workspace` file in VS Code.

### JetBrains Rider

JetBrains Rider supports Linux Unreal Engine projects natively. Open `MyFirstGame.uproject` directly in Rider—no `GenerateProjectFiles.sh` step is required, and Rider integrates with UBT, UnrealHeaderTool, and LLDB out of the box.

## 6. Building, Running & Live Coding on Linux

### Building from the command line

Use `Build.sh` to compile your editor target (or game target) directly with UBT and the v26 clang toolchain:

```bash
"$UE_ROOT/Engine/Build/BatchFiles/Linux/Build.sh" MyFirstGameEditor Linux Development -Project="$HOME/Projects/MyFirstGame/MyFirstGame.uproject" -WaitMutex
```

Replace `MyFirstGameEditor` with `MyFirstGame` for a standalone game target, and swap `Development` for `DebugGame` or `Shipping` as needed.

### Launching your project

```bash
"$UE_ROOT/Engine/Binaries/Linux/UnrealEditor" "$HOME/Projects/MyFirstGame/MyFirstGame.uproject"
```

For headless or automated runs (such as CI tests or offscreen screenshot capture without opening a window), use `UnrealEditor-Cmd` with `-RenderOffscreen -unattended -nosplash`.

### `BuildConfiguration.xml` paths on Linux

UBT reads global and project build settings from these paths on Linux (instead of Windows's `%APPDATA%`):

- `~/.config/Unreal Engine/UnrealBuildTool/BuildConfiguration.xml`
- `~/Documents/Unreal Engine/UnrealBuildTool/BuildConfiguration.xml`
- `<Project>/Saved/UnrealBuildTool/BuildConfiguration.xml`

### Live Coding on Linux

Unreal Engine's Live Coding feature is built on **Live++**, which is Windows-only. On Linux, **close Unreal Editor** before compiling C++ changes via your IDE or `Build.sh`, then relaunch the editor to pick up the rebuilt `.so` modules.

## 7. Debugging on Linux (LLDB & GDB)

Linux builds emit **DWARF** debug symbols rather than Windows `.pdb` files.

- **In VS Code:** Select the **MyFirstGameEditor (Development)** or **MyFirstGameEditor (DebugGame)** launch configuration in the Run and Debug panel and press **F5** to build and launch under LLDB. To attach to an already-running editor, attach LLDB to the `UnrealEditor` process.
- **In Rider:** Select **DebugGame Editor** or **Development Editor** in the toolbar and click **Debug** (or **Run → Attach to Process** and pick `UnrealEditor`).
- **Logs and crash reports:** Runtime logs are written to `<Project>/Saved/Logs/`, and crash artifacts to `<Project>/Saved/Crashes/`, just like on Windows.

See [Debugging & Troubleshooting](doc:build/debugging-troubleshooting) and [Build, UBT, Live Coding & Debugging](doc:cpp/build-debugging) for `UE_LOG`, `check()`, and `ensure()` workflows.

## 8. Packaging & Running a Linux Build

### From Unreal Editor

Open your project in Unreal Editor, click **Platforms** in the main toolbar, and choose **Linux → Package Project**. Pick an output directory; Unreal compiles the game target, cooks content, stages assets, and writes a standalone Linux build.

### From the command line (`RunUAT.sh`)

```bash
"$UE_ROOT/Engine/Build/BatchFiles/RunUAT.sh" BuildCookRun \
  -project="$HOME/Projects/MyFirstGame/MyFirstGame.uproject" \
  -noP4 -platform=Linux -clientconfig=Development \
  -cook -build -stage -pak -archive \
  -archivedirectory="$HOME/Builds/MyFirstGame-Linux"
```

For a release build, change `-clientconfig=Development` to `-clientconfig=Shipping`.

### Linux project settings

Before packaging, open **Edit → Project Settings** and review the **Linux** section:

- **Targeted RHIs:** The [Linux Project Settings reference](https://dev.epicgames.com/documentation/en-us/unreal-engine/linux-settings-in-the-unreal-engine-project-settings?application_version=5.9) lists **Vulkan Desktop (SM5)** and **Vulkan Mobile (ES3.1)**. Lumen, Nanite, and Path Tracing also require SM6, as described in the requirements section above.
- **Splash and Icon:** Set **Editor Splash**, **Game Splash**, and **Game Icon**.
- **Audio:** Choose spatialization, reverb, and occlusion plugins. Enable the corresponding plugin in **Edit → Plugins** if it is missing from the dropdown. Set **Sound Cue Cook Quality** only if you want to cook one quality level; other quality levels are then stripped.

### Running the packaged game

Inside your archive directory (`Linux/`), Unreal generates a shell launcher script (`MyFirstGame.sh`) that sets up the library paths and launches the binary in `MyFirstGame/Binaries/Linux/`:

```bash
cd "$HOME/Builds/MyFirstGame-Linux/Linux"
./MyFirstGame.sh
```

See [Packaging, Cooking & Shipping](doc:build/packaging) for full cooking, IoStore, and shipping details.

## 9. Cross-Compiling for Linux from Windows

If you develop primarily on Windows and want to ship Linux builds without maintaining a separate Linux build machine, Epic provides a Windows-to-Linux cross-compile toolchain.

:::steps
1. Open Epic's [Linux Development Requirements](https://dev.epicgames.com/documentation/en-us/unreal-engine/linux-development-requirements-for-unreal-engine?application_version=5.9) page and download the **v26 (`v26_clang-20.1.8-rockylinux8`)** cross-compile toolchain installer for Windows.
2. Run the installer. It unpacks the clang toolchain and sets the `LINUX_MULTIARCH_ROOT` environment variable.
3. Open a new Command Prompt and verify the environment variable is set:
:::

```bat
echo %LINUX_MULTIARCH_ROOT%
```

4. Restart Unreal Editor. **Platforms → Linux → Package Project** (and `RunUAT.bat BuildCookRun ... -platform=Linux`) now compiles and packages Linux binaries directly from Windows.

:::note macOS cannot cross-compile to Linux
Epic supports cross-compiling to `Linux-x86_64` from **Windows only**. On macOS, build Linux targets natively on a Linux machine or container.
:::

## 10. Writing Portable C++ for Windows (MSVC) & Linux (Clang)

If you test your game on both Windows and Linux, a few compiler and OS differences show up quickly:

| Area | Windows (MSVC) | Linux (Epic clang 20.1.8) | Portable practice |
|---|---|---|---|
| **`#include` casing** | Case-insensitive NTFS hides mismatches (`#include "myactor.h"` compiles) | Case-sensitive filesystem fails immediately with `file not found` | Match exact filename casing on every `#include` and asset path |
| **Path separators** | Accepts `\\` or `/` | Requires `/` | Use `/` or `FPaths::Combine(...)` everywhere |
| **Compiler strictness** | Accepts some shadowed locals, out-of-order member initializers, and implicit conversions | Treats `-Wreorder`, `-Wshadow`, missing `override`, and certain implicit conversions as warnings or errors | Initialize members in declaration order, avoid variable shadowing, mark overrides with `override` |
| **Shared libraries** | Editor modules are `.dll` + `.lib`, symbols in `.pdb` | Editor modules are `.so`, symbols in DWARF | Always export cross-module types with `MYMODULE_API` |
| **Warning pragmas** | `#pragma warning(disable: ...)` is MSVC-only | Ignored or warned under clang | Use Unreal's cross-platform macros (`PRAGMA_DISABLE_DEPRECATION_WARNINGS`, `THIRD_PARTY_INCLUDES_START`) |
| **Platform guards** | `#if PLATFORM_WINDOWS` / `UnrealTargetPlatform.Win64` | `#if PLATFORM_LINUX` / `UnrealTargetPlatform.Linux` | Keep OS-specific code behind Unreal's `PLATFORM_*` macros and `Build.cs` checks |

## 11. SDL3 Display, Scaling & Remote Desktops

Unreal Engine on Linux uses **SDL3** for windows and input, starting with Unreal Engine 5.7. If your C++ code or plugins use SDL directly, check that they use the SDL3 module and headers.

### Move custom SDL code to SDL3

Replace `SDL2` with `SDL3` in your module's `.Build.cs` dependencies. SDL headers are under the `SDL3` subdirectory; adding the SDL3 module supplies the include paths.

**`MySDLInclude.h` (include example)**

```cpp
#include "SDL3/SDL.h"
```

Review calls to SDL functions as well. Many SDL3 functions return a boolean indicating success or failure, whereas SDL2 functions returned negative error values. SDL log messages appear in Unreal's output under **LogSDL3**. For platform-specific engine queries that do not require SDL, see [FPlatformMisc](../../../api/classes/FPlatformMisc/index.html).

### Display scaling and windowing

SDL3 can initially display Unreal Editor and Slate applications at 100% scaling. Configure desktop scaling in Ubuntu's settings panel, or check the X11 sources SDL3 reads, in this order:

1. The SDL hint `SDL_HINT_VIDEO_X11_SCALING_FACTOR`
2. `Xft.dpi`
3. The XSETTINGS key `Gdk/WindowScalingFactor`
4. The `GDK_SCALE` environment variable

Use X11 or **XWayland** to run Unreal Editor. Native Wayland mode, forced with `SDL_VIDEODRIVER=wayland`, makes the editor unusable because it does not correctly receive mouse clicks. Epic also lists game targets in Wayland mode as untested.

For remote desktop sessions such as NiceDCV and Teradici, start Unreal with `-norelativemousemode`, or set the equivalent environment variable before launching it:

```bash
export UE_NORELATIVEMOUSEMODE=1
"$UE_ROOT/Engine/Binaries/Linux/UnrealEditor"
```

Local sessions do not normally need this setting. Read more in Epic's [Updating Unreal Engine on Linux to SDL3](https://dev.epicgames.com/documentation/en-us/unreal-engine/updating-unreal-engine-on-linux-to-sdl3?application_version=5.9).

## 12. Common Linux Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Editor or packaged game takes minutes to start | System `glibc` older than 2.35 has slow `dlopen` | Upgrade to a distro with `glibc 2.35+` (Ubuntu 22.04 ships glibc 2.35) |
| `fatal error: 'Foo.h' file not found` only on Linux | Filename casing mismatch in `#include` (worked on Windows NTFS) | Fix the `#include` string to match the exact capitalization on disk |
| `undefined reference to` / `undefined symbol` at link time | Missing module in `Build.cs`, missing `MYMODULE_API`, or unimplemented method (clang equivalent of MSVC `LNK2019`) | Add the module to `Build.cs`, export the class with `MYMODULE_API`, or implement the method |
| Editor does not respond to mouse clicks on Wayland | Native Wayland mode forced with `SDL_VIDEODRIVER=wayland` | Remove that variable and run through X11 or XWayland |
| Vulkan device creation fails or editor crashes at launch | Missing/outdated GPU driver, Nouveau active, or insufficient VRAM | Install NVIDIA driver 570+ or AMD RADV 24.2.8+ (25.0.0+ rec); verify with `vulkaninfo --summary` |
| `Permission denied` running `Build.sh` or `MyFirstGame.sh` | Execute bit stripped after copying or unzipping | Run `chmod +x <script>.sh` |
| UBT complains toolchain is missing | Bundled toolchain folder is missing or incomplete (for example, after a partial unzip) | Check that `Engine/Extras/ThirdPartyNotUE/SDKs/HostLinux/Linux_x64/v26_clang-20.1.8-rockylinux8/` exists under your engine directory; if it is missing or incomplete, re-extract the Linux zip. On a source build, run `./Setup.sh` from the engine's root directory |

## See Also

- [Install & Set Up Unreal Engine 5.9](doc:start/install-setup) — Windows and Linux installation side by side.
- [Create Your First 5.9 Project](doc:start/first-project) — building and running `MyFirstGame` on Windows and Linux.
- [How C++ & Blueprints Compile Into a Build](doc:build/how-cpp-and-blueprints-compile) — UHT, UBT, MSVC vs. clang, `.dll` vs. `.so`, and packaging.
- [Build, UBT, Live Coding & Debugging](doc:cpp/build-debugging) — `Build.bat`, `Build.sh`, and debugger setup.
- [Packaging, Cooking & Shipping](doc:build/packaging) — cooking, staging, and shipping on Windows and Linux.
- [C++ Error Decoder](doc:build/cpp-error-decoder) — interactive lookup for MSVC and clang/Linux compile and link errors.
