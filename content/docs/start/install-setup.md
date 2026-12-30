---
title: "Install & Set Up Unreal Engine 5.9"
description: "Install UE 5.9 through the Epic Games Launcher, choose the right components, set up your C++ toolchain, and avoid the known 5.9 launcher pitfalls."
section: start
order: 2
level: Beginner
tags: [install, setup, launcher, visual-studio, source-build, prerequisites]
updated: "2026-12-30"
official:
  - title: "Install Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/install-unreal-engine?application_version=5.9"
  - title: "Offline Installer of Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/offline-installer-of-unreal-engine?application_version=5.9"
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
---

Unreal Engine 5.9.0 was released on **December 10, 2026**. The normal way to install it is through the **Epic Games Launcher**, which manages engine versions, optional components, plugins, and hotfixes. You only need the launcher to run the editor and Blueprints; C++ development adds a compiler toolchain, and certain 5.9 targets — including consoles and the experimental web platform — require a source build.

:::warning Check your launcher version first
Epic lists a known issue for 5.9: on the new Epic Games Launcher, installs of **5.8 or 5.9** made with a launcher version **prior to 0.132.0** included only **Core Components**. New 5.9.0 installs get the normal defaults. If your install is missing templates or engine source, use the three-dot menu next to **Launch → Manage modules and plugins** and enable **Engine Source** and **Templates & Feature Packs**.
:::

## What you need

| Need | For | Notes |
| --- | --- | --- |
| Epic Games account + Launcher | Installing, updating, and launching engine versions | Required to download the engine |
| 64-bit Windows, macOS, or Linux | Running the editor | Check Epic’s Hardware and Software Specifications for current CPU, RAM, GPU, and OS baselines |
| DirectX 12 (Windows) or Vulkan (Linux) GPU with Shader Model 6 | Lumen, Nanite, Virtual Shadow Maps, and other UE5 rendering features | On Linux, use NVIDIA driver 570+ or AMD RADV 24.2.8+ (25.0.0+ recommended) with 8 GB+ VRAM |
| Plenty of disk space | Engine + derived data + projects | The launcher installer shows exact requirements for the components you choose before download |
| Visual Studio 2022 or Rider (Windows) | C++ projects and plugins | Install the **Game development with C++** workload, MSVC compiler, Windows SDK, and C++ profiling/CMake tools as prompted |
| Visual Studio Code or Rider + Epic v26 clang toolchain (Linux) | C++ projects and packaging on Linux | Unreal uses Epic’s bundled `clang++ 20.1.8` (v26 toolchain, Rocky Linux 8 sysroot), not system GCC |
| Xcode (macOS) | C++ projects and packaging on Mac | Install the Xcode version recommended by Epic’s 5.9 platform notes |

:::tip Blueprint-only first, C++ later
You can install only Core Components, learn the editor and Blueprints, and add the C++ toolchain and templates later through **Manage modules and plugins**. Adding components does not require redownloading the whole engine.
:::

## Install through the Epic Games Launcher

1. Download and install the **Epic Games Launcher** from Epic’s Unreal Engine page, then sign in with your Epic Games account.
2. Open **Unreal Engine → Library** in the left sidebar.
3. Click the **+** button next to **Engine Versions** and choose **5.9** from the version dropdown.
4. Click **Install**. Accept the Unreal Engine pricing terms and EULA if prompted.
5. In **Choose install location**, pick a drive with room for the engine and your projects. Keeping the default path is fine on a single-drive machine; on multi-drive setups, put the engine and your project caches on fast SSDs.
6. Click **Options** to select components. The table below explains what each one adds.
7. Click **Install** and wait. You can pause, resume, or cancel from the engine tile.

### Component picker

| Component | What it adds | Recommended for |
| --- | --- | --- |
| **Core Components** (required) | Editor, runtime binaries, engine content | Everyone |
| **Starter Content** | Sample meshes, materials, textures, and a small level | Beginners and prototyping |
| **Templates & Feature Packs** | Project templates (Blank, First Person, Third Person, Top Down, Vehicle, VR, and more) and feature packs | Anyone creating projects from templates |
| **Engine Source** | Read-only C++ source for the installed engine | C++ developers reading engine code and debugging |
| **Editor Symbols for Debugging** | Debug symbols for stepping into engine code and reading crash callstacks | C++ developers; strongly recommended |
| **Target Platform** | Platform support files (Android, iOS, Linux, TVOS, and others) | Only the platforms you actually plan to build for |

:::note Web export uses a source build
The experimental 5.9 web platform builds WebAssembly + WebGPU through the `Wasm` target. At release, Epic states it **currently requires a source build and a C++ project**, with Chrome as the best-tested browser. A launcher install is not enough for web export.
:::

## Set up C++ tooling

### Windows

1. Run the **Visual Studio Installer** and install **Visual Studio 2022** (Community is free) or **JetBrains Rider**.
2. In Visual Studio, select the **Game development with C++** workload. Confirm that **MSVC v143**, the **Windows 10/11 SDK**, and **C++ profiling tools** are included.
3. Install **.NET** SDK/runtime versions required by Unreal Build Tool if the installer flags them; the engine’s bundled `Setup.bat`/`GenerateProjectFiles.bat` scripts check prerequisites on source builds.
4. Install **Git** if you plan to clone source or use source control locally.
5. After installing a C++ project or creating a new one, right-click the `.uproject` file and choose **Generate Visual Studio project files** if the solution is missing, or use **Tools → Refresh Visual Studio Project** from the editor.

### Linux

For native Linux development, the Unreal Engine 5.9 release notes recommend Ubuntu 22.04, Rocky Linux 9 or newer, or Red Hat Enterprise Linux 9 or newer. Rocky Linux 8 and Red Hat Enterprise Linux 8 still work with 5.9. There is no Epic Games Launcher on Linux. Download the prebuilt Linux `.zip` from [unrealengine.com/en-US/linux](https://www.unrealengine.com/en-US/linux) (Epic account required) and unzip it, or build from source (`./Setup.sh && ./GenerateProjectFiles.sh && make`).

1. **Compiler toolchain:** Unreal Engine 5.9 compiles Linux C++ with **Epic’s bundled v26 toolchain** (`clang++ 20.1.8`, target `x86_64-unknown-linux-gnu`, bundled `libc++`, Rocky Linux 8 sysroot). It does **not** use your system GCC or distro clang. The prebuilt Linux install already includes the unpacked v26 toolchain; source builds download it with `./Setup.sh`.
2. **Graphics drivers:** Install NVIDIA proprietary driver **570+** or AMD Mesa RADV **24.2.8+** (**25.0.0+** recommended) for Vulkan rendering.
3. **IDE:** Install **Visual Studio Code** (with the Microsoft C/C++ pack, C# extension, and an LLDB extension) or **JetBrains Rider**. For VS Code, generate workspace files with `Engine/Build/BatchFiles/Linux/GenerateProjectFiles.sh -vscode -project="/path/to/MyGame.uproject"`. Rider opens `.uproject` files directly.
4. **Launch:** Run `Engine/Binaries/Linux/UnrealEditor` from a terminal.

See the full [Unreal Engine 5.9 on Linux](doc:build/linux-development) guide for requirements, `Build.sh`, debugging, packaging, and Windows-to-Linux cross-compilation.

### macOS

Install Xcode from the App Store or Apple Developer downloads, launch it once to accept the license agreement and install command-line tools, and install the Xcode version Epic lists in the 5.9 Platform SDK Upgrades notes for your macOS target. On Apple silicon, use native arm64 Xcode builds.

## Launcher vs source build

| | Launcher build | Source build |
| --- | --- | --- |
| Installed from | Epic Games Launcher | `UnrealEngine/UnrealEngine` GitHub repo (new repo for 5.9+) |
| Engine C++ | Source available if **Engine Source** is checked; not rebuildable | Full source; you compile the editor yourself |
| Consoles | Not supported | Required |
| Web export (`Wasm`) | Not available for shipping web builds in 5.9 | Required in 5.9 |
| Startup time / disk | Faster to install, less disk | Long initial compile and more disk; gives full control and debugging |
| Best for | Most projects, Blueprint and C++ | Platform development, custom engine changes, console and web targets |

Epic’s updated EULA (December 10, 2026) accompanies 5.9 on the new GitHub repository and addresses distribution of Unreal Engine source, including modified versions. Read the official EULA linked from the [release announcement](https://forums.unrealengine.com/t/unreal-engine-5-9-released/2880274) for the exact terms; nothing on this page is legal advice.

:::five-nine 5.9 source repository change
Starting with 5.9, Epic directs users to the new **`UnrealEngine/UnrealEngine`** GitHub repository under the updated EULA. The older `EpicGames/UnrealEngine` repository remains available under previous EULA terms. Community forum posts noted intermittent access issues to the new repository shortly after launch.
:::

## Install, verify, and manage plugins

- **Installed plugins:** On the engine tile, click **Installed Plugins** to inspect which plugins ship with 5.9 and enable or disable them. Many 5.9 technologies are experimental and off by default — search for them in **Edit → Plugins** inside the editor.
- **Fab plugins:** Open **Unreal Engine → Library → Fab Library**, choose **Install to Engine**, and pick 5.9. The dropdown only lists installed engine versions that the plugin supports.
- **Verify:** Use the three-dot menu on the engine tile → **Verify** to find and replace missing or corrupted files. Verification is unavailable while an uninstalled HotFix is pending.
- **HotFixes:** A third number such as `5.9.1` denotes a bug-fix update rather than a feature release. Install HotFixes when offered; they ship no new features, per Epic’s documentation.

## Recommended plugins to enable in 5.9

Open **Edit → Plugins** and search for these names. Most are already enabled in C++ or Blueprint templates when needed.

| Plugin | Why enable it |
| --- | --- |
| **Enhanced Input** | Default input system; keep enabled for new projects |
| **Editor Scripting Utilities** + **Python Editor Script Plugin** | Automate asset and level work with Python; 5.9 expands the Python API surface |
| **Gameplay Abilities** (and **Gameplay Tags**) | GAS: abilities, attributes, gameplay effects |
| **Niagara** | VFX systems and emitters |
| **Modeling Tools Editor Mode** | In-editor modeling and skeletal mesh tools |
| **Unreal Insights / Trace** | Profiling and tracing |
| **MCP / Unreal Assistant-related plugins** (Experimental) | 5.9 AI agent workflow; see [Unreal Assistant & Unreal MCP](doc:editor/unreal-assistant-mcp) |
| **Unreal Canvas** (Experimental) | In-editor AI image and mesh generation; see [Unreal Canvas](doc:editor/unreal-canvas) |
| **Lore Source Control** (Experimental) | Epic’s version control integration; see [Lore Version Control](doc:editor/lore-version-control) |
| **Doodle** (Experimental) | Viewport sketching saved as world bookmarks |

## First-launch checklist

- [ ] Launch 5.9 from the engine tile. The **Unreal Project Browser** opens.
- [ ] Create or open a simple project and confirm the editor loads without missing-module warnings.
- [ ] Open **Edit → Plugins** and confirm the plugins you need are enabled, then restart if prompted.
- [ ] Open **Edit → Editor Preferences → Keyboard Shortcuts** (or press **Ctrl+Alt+K**) and confirm shortcuts are editable.
- [ ] If you installed Engine Source, open one engine header in your IDE to confirm source navigation works.
- [ ] For C++, compile a template project once before adding custom code.
- [ ] Check **Help → About Unreal Editor** to confirm the version string is 5.9.0 (or your installed HotFix).

## Troubleshooting installation problems

| Symptom | Cause | Fix |
| --- | --- | --- |
| New install has no templates or Engine Source | Launcher older than 0.132.0 installed only Core Components (known 5.9 issue) | Update the launcher, then **Manage modules and plugins** and enable **Engine Source** and **Templates & Feature Packs** |
| C++ project fails to compile immediately | Missing VS workload, Windows SDK, or wrong toolchain | Install **Game development with C++** in Visual Studio Installer; regenerate project files |
| `UnrealEditor` will not start or crashes at startup | Corrupted install or incompatible GPU driver | Update GPU drivers, then Verify the engine install in the launcher |
| Plugin missing from the Fab version dropdown | Plugin does not list 5.9 as supported yet | Check the publisher’s release notes, or install the source version and rebuild |
| Engine disk filling up | Derived Data Cache, intermediates, and symbols | Move or clean DDC and `Intermediate` folders; uninstall unused Target Platforms |
| Build/package for console unavailable | Launcher builds cannot target consoles | Use a source build plus the platform SDK |

## Next steps

With 5.9 installed, take the [Unreal Editor Tour](doc:start/editor-tour), create your [first 5.9 project](doc:start/first-project), and skim [What’s New in 5.9](doc:release/whats-new-5-9). If you plan to upgrade existing projects, read [Migrating to 5.9](doc:release/migration-5-8-to-5-9) before converting anything.
