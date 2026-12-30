---
title: "Unreal Engine 5.9 Glossary"
description: "Plain-language definitions of the Unreal Engine terms you meet first: actors, components, assets, Blueprints, UObjects, reflection, Lumen, Nanite, World Partition, and more."
section: reference
order: 4
level: Beginner
tags: [glossary, terminology, reference, concepts]
updated: "2026-12-29"
official:
  - title: "Unreal Engine 5.9 Documentation"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-documentation?application_version=5.9"
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
---

Unreal uses precise names for objects that other engines call different things. This glossary defines the terms used throughout the manual. Where a term maps to a C++ class, the class name is shown in parentheses.

## Core object model

| Term | Definition |
| --- | --- |
| **UObject** (`UObject`) | Base class for everything managed by Unreal’s reflection, serialization, and garbage-collection systems. Assets, actors, components, widgets, and subsystems are all UObjects. |
| **Actor** (`AActor`) | An object that can be placed in or spawned into a level. Actors own components and participate in the BeginPlay/EndPlay lifecycle, ticking, replication, and world streaming. |
| **Component** (`UActorComponent`) | Reusable behavior attached to an actor. Components are created in C++ constructors or in a Blueprint’s Components panel. |
| **Scene Component** (`USceneComponent`) | A component with a transform (location, rotation, scale) and parent/child attachment hierarchy. Static meshes, lights, cameras, audio, and Niagara components are scene components. |
| **CDO (Class Default Object)** | The automatically created archetype instance for each UObject class. It stores class defaults; changing a default in the Details panel edits the CDO or a Blueprint’s defaults. |
| **Subsystem** (`UEngineSubsystem`, `UEditorSubsystem`, `UGameInstanceSubsystem`, `UWorldSubsystem`, `ULocalPlayerSubsystem`) | Automatically instanced singleton tied to a specific lifetime. Subsystems are the modern alternative to ad-hoc manager singletons. |
| **Reflection System** | Runtime metadata generated from Unreal Header Tool macros (`UCLASS`, `UPROPERTY`, `UFUNCTION`, `USTRUCT`, `UENUM`). It powers garbage collection, serialization, Blueprint exposure, networking, and the editor UI. |
| **UHT (Unreal Header Tool)** | Parses headers containing reflection macros and generates the `.generated.h` / `.gen.cpp` glue code compiled into your module. |
| **UBT (Unreal Build Tool)** | Unreal’s cross-platform build orchestrator. It reads `.Target.cs` and `.Build.cs` files and drives the compiler, linker, and packaging steps. |
| **GC (Garbage Collection)** | Unreal’s mark-and-sweep collector for UObjects. Objects reachable through `UPROPERTY` references (or GC-aware pointers) stay alive; unreferenced UObjects are collected. |
| **TObjectPtr** | Type-safe, GC-aware pointer wrapper for UObject properties in modern UE C++. Prefer it over raw pointers for `UPROPERTY` members. |
| **Outer** | The UObject that owns/contains another object in the object graph (for example, a component’s outer is its actor). Distinct from C++ ownership. |
| **Game Thread / Render Thread / RHI Thread** | Major execution threads. Gameplay, Blueprint, and most C++ run on the game thread; rendering commands are enqueued for the render thread and submitted through the RHI (Render Hardware Interface). |

## Assets, levels, and the editor

| Term | Definition |
| --- | --- |
| **Asset** | A persisted content file under `Content/` (`.uasset` or `.umap`): Static Mesh, Material, Texture, Sound, Blueprint, Data Asset, and so on. |
| **Level / Map** (`UWorld` asset) | A `.umap` file containing actors and world settings. At runtime it is loaded into a `UWorld`. |
| **Level Blueprint** | A Blueprint graph attached to a specific level for level-wide scripting. Prefer self-contained Blueprint classes for reusable behavior. |
| **Blueprint Class** | A Blueprint asset that defines a new class inheriting from a parent class (`AActor`, `APawn`, `ACharacter`, `UUserWidget`, etc.) with components, variables, and graphs. |
| **Widget Blueprint** | A UMG asset that defines a user interface layout and logic, usually deriving from `UUserWidget`. |
| **Animation Blueprint** | A specialized Blueprint whose AnimGraph evaluates poses each frame and whose Event Graph updates variables. |
| **Construction Script** | A Blueprint graph that runs when an instance is placed or modified in the editor (and on spawn for some paths). It is for visual construction, not gameplay logic. |
| **Content Browser / Content Drawer** | The asset browser and its temporary overlay (**Ctrl+Space**). |
| **Outliner** | The panel listing every actor in the current level. |
| **Details Panel** | The property editor for the selected actor, component, or asset. |
| **Viewport** | The 3D/2D editing view; the Level Viewport edits the world, while asset editors have their own preview viewports. |
| **PIE / SIE** | **Play In Editor** runs the game inside the editor with a spawned player; **Simulate In Editor** runs gameplay without spawning a player or moving the camera. |
| **Reference Viewer** | An asset graph showing what an asset depends on and what references it. |
| **World Partition** | UE5’s large-world system that divides the world into streaming cells with data layers and hierarchical LOD. |
| **Data Layer** | A named layer of World Partition actors that can be toggled or streamed independently (for example, gameplay state variants or editor organization). |
| **One File Per Actor (OFPA)** | World Partition stores each actor in its own file so multiple users can edit different actors in the same world without locking one large map file. |
| **Cooking** | Converting editor assets into platform-specific formats for a packaged build. |
| **Packaging** | Cooking, compiling, staging, and archiving a standalone build for a target platform. |
| **Derived Data Cache (DDC)** | Cache of derived asset data such as shaders and compressed textures. Sharing a DDC speeds up teams and CI. |

## Blueprints and gameplay

| Term | Definition |
| --- | --- |
| **Execution Wire / Data Wire** | White wires carry execution flow between impure nodes; colored wires carry typed data values. |
| **Pure Node** | A node without execution pins (green header accents), evaluated on demand; it should not have side effects. |
| **Cast / Cast Failed** | Converts an object reference to a more specific class. A failed cast returns null and fires the **Cast Failed** execution pin. |
| **Interface** | A contract of functions a class can implement without sharing a base class. Blueprint Interfaces use `UINTERFACE` in C++. |
| **Event Dispatcher** | Blueprint’s multicast delegate: other Blueprints can bind events to it and the owner broadcasts to notify them. |
| **Blueprint Native Event / Implementable Event** | C++ hooks callable from Blueprints: a native event has a C++ default that Blueprints can override; an implementable event is implemented only in Blueprint. |
| **Gameplay Framework** | The core networking-ready classes: `AGameModeBase`/`AGameMode`, `AGameStateBase`/`AGameState`, `APlayerController`, `APawn`, `ACharacter`, `AHUD`, `APlayerState`, and `UGameInstance`. |
| **Game Mode** | Server-only class defining the rules, default pawn/controller/HUD/GameState classes, and match flow. It does not exist on clients. |
| **Game State** | Replicated state for the current match/level, visible on server and clients. |
| **Pawn / Character** | A `APawn` is an actor that can be possessed by a controller; `ACharacter` is a Pawn with a capsule, a `UCharacterMovementComponent`, and a `USkeletalMeshComponent`. |
| **Player Controller** | The human player’s controller object; owns input, camera view target, HUD, and the connection to the server. |
| **Player State** | Per-player replicated data (name, score, team) that survives pawn respawns. |
| **Game Instance** | Process-lifetime singleton that survives level transitions. |
| **Enhanced Input** | UE5’s asset-based input system built from Input Actions, Input Mapping Contexts, Input Modifiers, and Input Triggers. |
| **GAS (Gameplay Ability System)** | A framework for abilities, attributes, gameplay effects, gameplay tags, and prediction built around `UAbilitySystemComponent`. |
| **Gameplay Tag** | Hierarchical `FGameplayTag` labels (for example `Ability.Dash`) used for state, filtering, and GAS conditions. |
| **Authority** | The server’s right to make gameplay decisions. Actors have authority on the server (and on a client only for client-owned actors in some cases); use `HasAuthority()`. |
| **Replication** | Server-to-client synchronization of actor state and events via properties and RPCs. |
| **RPC (Remote Procedure Call)** | A function marked `Server`, `Client`, or `NetMulticast` that is executed on the authority or relevant clients over the network. |
| **Collision Channel / Object Type** | Named collision categories; traces use trace channels, and objects use object types. Each object defines Block/Overlap/Ignore responses per channel. |
| **NavMesh** | Navigation mesh generated from the level geometry so AI agents can pathfind around obstacles. |

## Rendering, animation, audio, and UI

| Term | Definition |
| --- | --- |
| **Lumen** | UE5’s dynamic global illumination and reflection system, using distance fields and/or hardware ray tracing. |
| **Nanite** | UE5’s virtualized geometry system: clusters dense meshes into a hierarchy that streams and renders at the needed detail. |
| **Virtual Shadow Maps (VSM)** | High-resolution virtualized shadow map system that works with Nanite and Lumen. |
| **MegaLights** | UE5’s scalable many-light rendering feature, continuing to mature in 5.9; see the 5.9 release notes for current capabilities. |
| **TSR (Temporal Super Resolution)** | UE5’s temporal upscaler/reconstruction filter, enabled by default in many projects. |
| **Substrate** | UE5’s next-generation material authoring model built from slabs/layers; 5.9 continues its rollout and fixes. |
| **Post Process Volume** | A volume (or infinite unbound volume) that applies post-processing settings such as exposure, bloom, color grading, and depth of field. |
| **Gaussian Splat** | A scene representation made of many semi-transparent oriented blobs, typically captured or authored externally and imported as PLY/SPZ. Experimental support arrives in 5.9. |
| **Niagara** | UE5’s visual effects system built from Systems, Emitters, Modules, and Renderers. |
| **MetaSound** | A sample-accurate, graph-based DSP audio source introduced in UE5 as the successor to Sound Cues. |
| **Quartz** | Sample-accurate audio scheduling and timing system for music and rhythm gameplay. |
| **UMG (Unreal Motion Graphics)** | The retained-mode UI framework built on Slate; authored as Widget Blueprints or C++ `UUserWidget` classes. |
| **Slate** | Unreal’s lower-level C++ UI framework that draws the editor itself and underlies UMG. |
| **Common UI** | A plugin providing cross-platform, input-aware UI patterns and widgets; 5.9 beta improves input routing and focus diagnostics. |
| **UMG ViewModel** | MVVM-style binding layer that connects widget visuals to view-model data, improving testability and reducing Blueprint binding functions. |
| **Unreal Insights** | Unreal’s profiling and tracing suite: Trace capture, Session Browser, CPU/GPU/Frame/Memory/Asset/Networking tracks, and analysis tools. |
| **UAT / RunUAT** | Unreal Automation Tool, the command-line orchestrator for building, cooking, packaging, testing, and more. |
| **Unreal MCP** | The 5.9 Model Context Protocol server in the editor that exposes toolsets to external AI agents. |
| **Unreal Assistant** | The in-editor agent panel that connects supported external agents (Claude Code, Codex, Cursor, OpenCode, Antigravity) to Unreal MCP. |
| **Unreal Canvas** | Experimental 5.9 card-based workspace for generating images, video, and meshes with AI models using your own provider keys. |

## Compilers, toolchains, and platforms

**MSVC (Microsoft Visual C++).** The Windows C++ compiler (`cl.exe`) installed with Visual Studio 2022’s **Game development with C++** workload. Used by UnrealBuildTool for Win64 builds.

**v26 Clang Toolchain.** Epic’s bundled Linux compiler toolchain for Unreal Engine 5.9 (`clang++ 20.1.8`, target `x86_64-unknown-linux-gnu`, bundled `libc++`, and a Rocky Linux 8 sysroot). UnrealBuildTool uses this toolchain automatically on Linux and for Windows-to-Linux cross-compilation rather than your system GCC or distro clang.

**Sysroot.** A self-contained directory of headers and system libraries (such as Epic’s Rocky Linux 8 sysroot) that the compiler targets so binaries built on Ubuntu 22.04 or newer distros stay ABI-compatible with older Linux runtime environments.

**Vulkan RHI.** The cross-platform graphics Rendering Hardware Interface used by Unreal Engine 5.9 on Linux (and optionally on Windows/Android), replacing DirectX 12 on Linux systems.

## Next steps

- [C++ API Guide & API Explorer](doc:reference/api-guide)
- [Sources, Methodology & Coverage Gaps](doc:reference/sources-and-gaps)
- [Start Here](doc:start/overview)
