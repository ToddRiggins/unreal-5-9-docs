# How C++ & Blueprints Compile Into a Build

> End-to-end UE 5.9 guide showing how C++ (UHT, UBT, DLLs vs monolithic exe) and Blueprints (Kismet compiler, UBlueprintGeneratedClass bytecode, cooking, IoStore) compile into a shipped game.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/how-cpp-and-blueprints-compile/
Section: Build & Ship
Updated: 2026-12-29

When you press **Compile** in Unreal Editor or **Package Project**, two very different compilation pipelines work together to produce your playable game: a **native C++ pipeline** (UHT + UBT + your platform C++ compiler) and a **Blueprint bytecode pipeline** (the Blueprint/Kismet compiler + Cooking + IoStore/Pak packaging). Understanding how both tracks work—and where they meet at runtime—makes build errors, Live Coding limits, and performance profiling immediately clear.

Every Unreal Engine reflection and runtime class mentioned below links straight to its [Class & Module Reference](../../../api/classes/index.html) page.

## Classes Used in This Guide

| Role | Unreal Engine Class | Module | Role in the Compilation Pipeline |
| --- | --- | --- | --- |
| **Root Object** | [UObject](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UObject/) | `CoreUObject` | Base class providing `ProcessEvent` and `ProcessInternal` for the Blueprint VM |
| **Runtime Class** | [UClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UClass/) | `CoreUObject` | Reflection metadata + Class Default Object (CDO) generated for every C++ `UCLASS` |
| **Compiled Blueprint** | [UBlueprintGeneratedClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintGeneratedClass/) | `Engine` | Runtime `UClass` emitted by the Blueprint compiler containing VM bytecode |
| **Callable Function** | [UFunction](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFunction/) | `CoreUObject` | Holds either a UHT-generated native C++ thunk or a Blueprint bytecode `Script` array |
| **Struct & Property Base** | [UStruct](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStruct/) | `CoreUObject` | Owns reflected `FProperty` layouts used for serialization and Blueprint pins |
| **Metadata Base** | [UField](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UField/) | `CoreUObject` | Stores UHT editor metadata (`DisplayName`, `ToolTip`) that is stripped during cooking |
| **Asset Container** | [UPackage](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPackage/) | `CoreUObject` | Represents a `.uasset`/`.umap` file on disk or a compiled `/Script/<Module>` C++ module |

---

## End-to-End Compilation Pipeline

Both tracks run in parallel during development and converge in your final packaged build folder—native machine code in your executable, and cooked Blueprint bytecode + assets in your `.pak` / IoStore (`.ucas` + `.utoc`) containers:

<figure class="diagram-card" style="margin:1.5rem 0;padding:1rem;border-radius:14px;background:var(--surface);border:1px solid var(--border-strong);overflow-x:auto;">
<svg viewBox="0 0 980 442" width="100%" role="img" aria-label="Unreal Engine 5.9 C++ and Blueprint end-to-end compilation pipeline diagram" style="display:block;min-width:720px;height:auto;font-family:var(--font-sans);">
  <defs>
    <marker id="pipe-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--blue)"/>
    </marker>
    <marker id="pipe-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--amber)"/>
    </marker>
    <marker id="pipe-arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--emerald)"/>
    </marker>
  </defs>

  <!-- Track A Header -->
  <rect x="14" y="14" width="952" height="148" rx="12" fill="var(--surface-2)" stroke="var(--blue)" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="30" y="38" fill="var(--blue)" font-size="13" font-weight="700" letter-spacing="0.04em">TRACK A — C++ NATIVE COMPILATION PIPELINE</text>

  <!-- A1: Source -->
  <rect x="30" y="52" width="150" height="92" rx="9" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="105" y="76" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">.h / .cpp Source</text>
  <text x="105" y="96" text-anchor="middle" fill="var(--muted)" font-size="11">UCLASS / UPROPERTY</text>
  <text x="105" y="112" text-anchor="middle" fill="var(--muted)" font-size="11">UFUNCTION macros</text>
  <text x="105" y="128" text-anchor="middle" fill="var(--muted)" font-size="11">.Build.cs / .Target.cs</text>

  <!-- A2: UHT -->
  <line x1="180" y1="98" x2="214" y2="98" stroke="var(--blue)" stroke-width="2" marker-end="url(#pipe-arrow-blue)"/>
  <rect x="218" y="52" width="170" height="92" rx="9" fill="var(--surface)" stroke="var(--blue)" stroke-width="1.4"/>
  <text x="303" y="76" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">UnrealHeaderTool</text>
  <text x="303" y="96" text-anchor="middle" fill="var(--muted)" font-size="11">Emits *.generated.h</text>
  <text x="303" y="112" text-anchor="middle" fill="var(--muted)" font-size="11">&amp; *.gen.cpp reflection</text>
  <text x="303" y="128" text-anchor="middle" fill="var(--muted)" font-size="11">+ BP VM thunks</text>

  <!-- A3: UBT + Compiler -->
  <line x1="388" y1="98" x2="422" y2="98" stroke="var(--blue)" stroke-width="2" marker-end="url(#pipe-arrow-blue)"/>
  <rect x="426" y="52" width="180" height="92" rx="9" fill="var(--surface)" stroke="var(--blue)" stroke-width="1.4"/>
  <text x="516" y="76" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">UBT + C++ Compiler</text>
  <text x="516" y="96" text-anchor="middle" fill="var(--muted)" font-size="11">MSVC / Clang / Xcode</text>
  <text x="516" y="112" text-anchor="middle" fill="var(--muted)" font-size="11">Resolves modules</text>
  <text x="516" y="128" text-anchor="middle" fill="var(--muted)" font-size="11">&amp; links native code</text>

  <!-- A4: Outputs -->
  <line x1="606" y1="98" x2="640" y2="98" stroke="var(--blue)" stroke-width="2" marker-end="url(#pipe-arrow-blue)"/>
  <rect x="644" y="52" width="284" height="92" rx="9" fill="var(--surface)" stroke="var(--blue)" stroke-width="1.6"/>
  <text x="786" y="76" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">Native Machine Code</text>
  <text x="786" y="97" text-anchor="middle" fill="var(--text-2)" font-size="11.5">Editor: Modular per-module DLLs / .so</text>
  <text x="786" y="114" text-anchor="middle" fill="var(--text-2)" font-size="11.5">Packaged: Monolithic MyGame.exe</text>
  <text x="786" y="131" text-anchor="middle" fill="var(--muted)" font-size="11">Registers /Script/MyGame UClass table</text>

  <!-- Track B Header -->
  <rect x="14" y="178" width="952" height="148" rx="12" fill="var(--surface-2)" stroke="var(--amber)" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="30" y="202" fill="var(--amber)" font-size="13" font-weight="700" letter-spacing="0.04em">TRACK B — BLUEPRINT BYTECODE &amp; COOKING PIPELINE</text>

  <!-- B1: uasset -->
  <rect x="30" y="216" width="150" height="92" rx="9" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="105" y="240" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">Blueprint .uasset</text>
  <text x="105" y="260" text-anchor="middle" fill="var(--muted)" font-size="11">Visual UEdGraph nodes</text>
  <text x="105" y="276" text-anchor="middle" fill="var(--muted)" font-size="11">Wires, pins, comments</text>
  <text x="105" y="292" text-anchor="middle" fill="var(--muted)" font-size="11">Component hierarchy</text>

  <!-- B2: Kismet Compiler -->
  <line x1="180" y1="262" x2="214" y2="262" stroke="var(--amber)" stroke-width="2" marker-end="url(#pipe-arrow-amber)"/>
  <rect x="218" y="216" width="170" height="92" rx="9" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.4"/>
  <text x="303" y="240" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">Blueprint Compiler</text>
  <text x="303" y="260" text-anchor="middle" fill="var(--muted)" font-size="11">Validates pins &amp; types</text>
  <text x="303" y="276" text-anchor="middle" fill="var(--muted)" font-size="11">Builds UBlueprint-</text>
  <text x="303" y="292" text-anchor="middle" fill="var(--muted)" font-size="11">GeneratedClass + VM ops</text>

  <!-- B3: Cooking -->
  <line x1="388" y1="262" x2="422" y2="262" stroke="var(--amber)" stroke-width="2" marker-end="url(#pipe-arrow-amber)"/>
  <rect x="426" y="216" width="180" height="92" rx="9" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.4"/>
  <text x="516" y="240" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">Cooking (-run=Cook)</text>
  <text x="516" y="260" text-anchor="middle" fill="var(--muted)" font-size="11">Strips UEdGraph nodes,</text>
  <text x="516" y="276" text-anchor="middle" fill="var(--muted)" font-size="11">comments &amp; editor data</text>
  <text x="516" y="292" text-anchor="middle" fill="var(--muted)" font-size="11">Keeps bytecode + CDO</text>

  <!-- B4: Pak / IoStore -->
  <line x1="606" y1="262" x2="640" y2="262" stroke="var(--amber)" stroke-width="2" marker-end="url(#pipe-arrow-amber)"/>
  <rect x="644" y="216" width="284" height="92" rx="9" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.6"/>
  <text x="786" y="240" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">Cooked Containers</text>
  <text x="786" y="261" text-anchor="middle" fill="var(--text-2)" font-size="11.5">IoStore (.ucas / .utoc) + .pak files</text>
  <text x="786" y="278" text-anchor="middle" fill="var(--text-2)" font-size="11.5">Platform-ready assets &amp; BP bytecode</text>
  <text x="786" y="295" text-anchor="middle" fill="var(--muted)" font-size="11">Loaded via Zen Storage / FPackageName</text>

  <!-- Runtime convergence -->
  <path d="M 928 98 L 948 98 L 948 342" fill="none" stroke="var(--emerald)" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#pipe-arrow-emerald)"/>
  <line x1="786" y1="308" x2="786" y2="342" stroke="var(--emerald)" stroke-width="2" marker-end="url(#pipe-arrow-emerald)"/>

  <rect x="14" y="346" width="952" height="82" rx="12" fill="var(--surface-2)" stroke="var(--emerald)" stroke-width="1.6"/>
  <text x="34" y="371" fill="var(--emerald)" font-size="13" font-weight="700" letter-spacing="0.04em">PACKAGED GAME RUNTIME</text>
  <text x="34" y="394" fill="var(--text)" font-size="12.5">Cooked <tspan font-weight="700">UBlueprintGeneratedClass</tspan> inherits directly from native C++ <tspan font-weight="700">UClass</tspan> in the unified reflection hierarchy.</text>
  <text x="34" y="414" fill="var(--text-2)" font-size="12">Blueprint VM (<tspan font-family="var(--font-mono)" font-size="11.5">UObject::ProcessInternal</tspan>) executes bytecode &amp; invokes native C++ <tspan font-weight="700">UFUNCTION</tspan>s via UHT thunks.</text>
</svg>
<figcaption style="margin-top:0.65rem;font-size:0.86rem;color:var(--muted);text-align:center;">Track A compiles C++ into native machine code; Track B compiles Blueprint graphs into stripped VM bytecode. Both converge inside the packaged runtime.</figcaption>
</figure>

---

## 1. Track A — How C++ Compiles

Standard C++ does not have built-in runtime reflection, garbage collection metadata, or Blueprint integration. Unreal Engine adds a two-stage frontend—**UnrealHeaderTool (UHT)** and **UnrealBuildTool (UBT)**—in front of your native compiler (MSVC on Windows, Clang on Linux/consoles, Xcode Clang on macOS).

### Step 1: UnrealHeaderTool (UHT) Generates Reflection Code

Before your C++ compiler touches a single `.cpp` file, UBT runs **UnrealHeaderTool** over every header containing `UCLASS()`, `USTRUCT()`, `UENUM()`, `UPROPERTY()`, `UFUNCTION()`, or `UINTERFACE()`. For each header (such as `HealthComponent.h`), UHT writes two generated files into `Intermediate/Build/.../Inc/<Module>/`:

1. **`HealthComponent.generated.h`** — Expands `GENERATED_BODY()` with constructors, `StaticClass()`, serialization helpers, and `DECLARE_FUNCTION(execMyFunc)` declarations. That is why `#include "HealthComponent.generated.h"` must always be the **last** `#include` in your header.
2. **`HealthComponent.gen.cpp`** — Registers your [UClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UClass/), [UFunction](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFunction/), and [UStruct](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStruct/) descriptors into the `/Script/<ModuleName>` [UPackage](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPackage/), and emits **Blueprint VM thunks** (`DEFINE_FUNCTION`) that unpack Blueprint parameters off the VM stack and invoke your native C++ function.

### Step 2: UnrealBuildTool (UBT) Orchestrates Modules & Native Compilation

Next, **UnrealBuildTool** reads three configuration layers:

- **`MyGame.uproject`** — Lists your project's game modules and enabled plugins.
- **`Source/MyGameEditor.Target.cs`** vs. **`Source/MyGame.Target.cs`** — Chooses whether to build an **Editor** target (modular, includes editor tools) or a **Game** target (standalone runtime, no editor code).
- **`Source/MyGame/MyGame.Build.cs`** — Declares `PublicDependencyModuleNames` and `PrivateDependencyModuleNames` (such as `Core`, `Engine`, `EnhancedInput`, `UMG`) so UBT wires up include paths and linker inputs automatically.

UBT then invokes your platform C++ compiler (using Unity/Adaptive Unity builds and Precompiled Headers for speed) to compile both your `.cpp` files and UHT's `*.gen.cpp` files into object files:

| Layer | Windows (MSVC) | Linux (Epic clang v26) |
| --- | --- | --- |
| **Compiler** | MSVC v143 (`cl.exe`, Visual Studio 2022) | Epic bundled **v26 toolchain** (`clang++ 20.1.8`, `x86_64-unknown-linux-gnu`, bundled `libc++`, Rocky Linux 8 sysroot — not system GCC) |
| **Object & Linker** | `.obj` → `link.exe` | `.o` → `lld` |
| **Editor Modules** | `UnrealEditor-<Module>.dll` | `libUnrealEditor-<Module>.so` |
| **Debug Symbols** | External `.pdb` files | DWARF debug info (`.debug` / embedded) |
| **Live Coding** | Supported (Live++, `Ctrl+Alt+F11`) | Not available (close editor and rebuild via `Build.sh` or IDE) |

### Step 3: Editor DLLs vs. Packaged Monolithic Executable

The exact same C++ code links differently depending on the target:

| Target | Build Type | Output Binaries | Why |
| --- | --- | --- | --- |
| **Development Editor** | Modular (`bUseMonolithic = false`) | Per-module DLLs / `.so` / `.dylib` (e.g., `UnrealEditor-MyGame.dll`) | Fast incremental relinking; **Live Coding** (`Ctrl+Alt+F11`) can hot-patch changed functions into a tiny patch DLL while the editor stays open |
| **Development / Shipping Game** | Monolithic (`bUseMonolithic = true`) | Single native executable (e.g., `MyGame.exe`) | Engine, plugins, and game C++ are statically linked into one binary for maximum inlining, faster startup, and smaller footprint (Shipping also strips debug logs, assertions, and console cheats) |

---

## 2. Track B — How Blueprints Compile Into a Build

Blueprints are **not** interpreted by walking visual boxes and wires at runtime, and they are **not** compiled to native CPU machine code. Instead, Blueprints compile into **compact virtual-machine bytecode** stored inside a [UBlueprintGeneratedClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintGeneratedClass/).

### Step 1: Visual Graph in the Editor (`.uasset`)

While you work in Unreal Editor, a Blueprint `.uasset` stores two layers:
- **Editor graph data (`UBlueprint` / `UEdGraph`)**: Every visual node, x/y coordinate, pin connection, comment box, reroute node, and breakpoint.
- **Compiled runtime class ([UBlueprintGeneratedClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintGeneratedClass/))**: Updated every time you click **Compile (`F7`)**.

### Step 2: The Blueprint (Kismet) Compiler Emits Bytecode

When you click **Compile** (or when the Cooker compiles a Blueprint automatically), Unreal's **Kismet Compiler** runs through a structured pipeline:

1. **Structural pass**: Merges variables, components (`SimpleConstructionScript`), and parent C++ inheritance into the [UBlueprintGeneratedClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintGeneratedClass/) layout.
2. **Validation & node expansion**: Verifies pin types, expands macros and collapsed graphs, and converts high-level nodes into linear intermediate statements.
3. **Bytecode emission**: Serializes each Event Graph and Blueprint Function into a `TArray<uint8> Script` bytecode buffer inside its [UFunction](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFunction/) (using opcodes like `EX_CallMath`, `EX_JumpIfNot`, `EX_LocalVariable`, and `EX_FinalFunction`).
4. **CDO rebuild**: Reconstructs the **Class Default Object (CDO)** with your designer-edited default property values.

### Step 3: Cooking Strips the Visual Editor Graph

During **Package Project**, Unreal Automation Tool (UAT) launches the cooker:

```bash
UnrealEditor-Cmd.exe MyGame.uproject -run=Cook -targetplatform=Windows
```

Cooking does three critical things to Blueprints:
- **Recompiles** any stale Blueprints so bytecode matches the latest C++ headers.
- **Strips all editor-only data** (`WITH_EDITORONLY_DATA`): the visual `UEdGraph` nodes, wire positions, comments, node tooltips on [UField](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UField/), and editor debug maps are **completely removed**.
- **Serializes runtime-only assets** into `Saved/Cooked/<Platform>/`, leaving only the compiled [UBlueprintGeneratedClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintGeneratedClass/), its [UFunction](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFunction/) bytecode arrays, component templates, and CDO defaults.

### Step 4: Packaging into `.pak` and IoStore (`.ucas` / `.utoc`)

Finally, UAT stages your monolithic game executable alongside your cooked content packed into **IoStore containers** (`.ucas` bulk data + `.utoc` table of contents, built via Unreal's Zen Storage pipeline) and legacy `.pak` files for non-asset files. IoStore eliminates per-file OS seeks and lets the engine stream cooked Blueprint classes directly into memory.

---

## 3. How C++ and Blueprints Meet at Runtime

At runtime inside your packaged game, there is no "wall" between C++ and Blueprints—they share the exact same [UObject](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UObject/) / [UClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UClass/) reflection hierarchy:

1. **Unified inheritance**: Your cooked `BP_HeroCharacter_C` ([UBlueprintGeneratedClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintGeneratedClass/)) has `GetSuperClass() == AHeroCharacter::StaticClass()`. When you call `GetWorld()->SpawnActor<AHeroCharacter>(BPClass)`, Unreal allocates one C++ object with extra room appended for Blueprint variables, constructs C++ `CreateDefaultSubobject` components first, then runs the Blueprint `SimpleConstructionScript` for Blueprint-added components.
2. **The Blueprint Virtual Machine**: When a Blueprint event or function runs, Unreal enters `UObject::ProcessInternal`, creates an `FFrame` instruction pointer over the [UFunction](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFunction/)'s `Script` byte array, and steps through opcodes.
3. **Crossing into C++**: Whenever Blueprint bytecode hits a C++ `UFUNCTION(BlueprintCallable)` node, the VM calls the UHT-generated native thunk (`DEFINE_FUNCTION`), which pops arguments off the `FFrame` and calls your compiled native C++ method directly at full CPU speed.
4. **Performance rule of thumb**: A single Blueprint → C++ call is cheap (typically tens to hundreds of nanoseconds), so event-driven Blueprints (input, UI, damage hooks, level triggers) are virtually free. Where Blueprint VM overhead shows up is **tight per-frame loops** (iterating thousands of grid cells, particles, or pathfinding nodes in Blueprint `ForEachLoop` every Tick). Move the loop itself into a single C++ `UFUNCTION` and call it once from Blueprint.

### Note on Blueprint Nativization

If you see older Unreal Engine 4 tutorials mentioning **Blueprint Nativization** (automatically transpiling Blueprints into C++ during packaging), note that **Blueprint Nativization was retired in Unreal Engine 5**. In UE 5.9, Blueprints always execute on the Blueprint VM, and the official, cleaner workflow is writing hot paths in native C++ and keeping Blueprints for high-level orchestration, assets, and iteration.

---

## 4. Quick Build Mental Model: What Runs When You Click…?

| Action | Shortcut / Menu | What Actually Runs | Outputs Updated |
| --- | --- | --- | --- |
| **Blueprint Compile** | `F7` in Blueprint Editor | Kismet / Blueprint Compiler | `UBlueprintGeneratedClass` bytecode & CDO in memory (saved into `.uasset` on Save) |
| **Live Coding** (Windows) | `Ctrl+Alt+F11` in Editor | UBT incremental compile + Live Coding patcher | Hot-patch DLL for changed `.cpp` bodies (Windows-only; does **not** safely apply UHT header changes) |
| **IDE Build (Editor)** | `Ctrl+Shift+B` (VS / Rider) | UHT (if headers changed) → UBT → MSVC/Clang | Modular `UnrealEditor-<Module>.dll` / `.so` binaries |
| **Package Project** | **Platforms → Package Project** | UHT → UBT (monolithic Game `.exe`) → Cooker (`-run=Cook`) → IoStore/Pak staging | Standalone distributable folder (`MyGame.exe` + `.ucas`/`.utoc`/`.pak`) |

---

## See Also

- [Using C++ and Blueprints Together (Hybrid Workflow)](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/cpp-and-blueprints-together/) — practical day-to-day patterns for inheritance, two-way calls, UMG `BindWidget`, and Core Redirects.
- [Build Rules, Modules & Debugging](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/build-debugging/) — configuring `.Target.cs`, `.Build.cs`, module dependencies, and native debuggers.
- [Reflection: UCLASS, UPROPERTY, UFUNCTION & UHT](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/reflection-and-macros/) — deep dive on UHT macros and generated reflection headers.
- [Unreal Engine 5.9 on Linux](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/linux-development/) — installing UE 5.9 on Linux, the v26 clang toolchain, Vulkan, VS Code/Rider, and cross-compiling from Windows.
- [Packaging, Cooking & Shipping](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/) — cooking flags, build configurations, platform targets, and shipping checklists.
- [UE 5.9 Specifier Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/specifier-finder/) — interactive search and copyable C++ snippets for 70 `UPROPERTY`, `UFUNCTION`, `UCLASS`, `USTRUCT`, and `meta=(...)` specifiers.
- [Unreal C++, UHT & Linker Error Decoder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/cpp-error-decoder/) — interactive lookup for 36 common UHT, `LNK2019`, C++ compile, runtime crash, and UMG errors with copyable fixes.
