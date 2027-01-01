---
title: "Understanding Unreal's 64,000 Engine Symbols"
description: "What Unreal Engine 5.9's 64,355 indexed C++ symbols actually are, who uses them, how they break down by engine domain, and how to find the exact class you need."
section: reference
order: 2
badge: "New"
level: Beginner
tags: [api, c++, reference, architecture, symbols, modules]
updated: "2027-01-01"
official:
  - title: "Unreal Engine C++ API Reference"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/API?application_version=5.9"
  - title: "Unreal Engine Modules Overview"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-modules?application_version=5.9"
---

When you open the [C++ API Explorer](../../../api/) and see **64,355 indexed symbols**, it can feel intimidating—especially if you are coming from Unity or Godot where the everyday API fits in a few hundred classes.

The good news: **you never need to memorize 64,000 classes.** For day-to-day game development, most Unreal programmers spend 90% of their time in roughly **100 to 200 core gameplay classes**—which is why we built the [Friendly Class & Module Reference](../../../api/classes/) with Unity/Godot-style descriptions and game code snippets.

This guide explains what the other ~64,000 symbols actually are, who uses them, how Unreal's codebase is organized into domains, and how to search the full index effectively when you genuinely need a specialized engine feature.

## Where the 64,355 symbols come from

Our API index is parsed directly from Unreal Engine 5.9's installed C++ header files (`Engine/Source` and `Engine/Plugins`), capturing **64,355 public declarations** (**64,071 unique symbol names** across **1,272 modules**).

### Breakdown by Symbol Kind

| Symbol Kind | Count | Share | What it is in practice |
| --- | ---: | ---: | --- |
| **Structs (`F...`)** | **29,176** | 45.3% | Lightweight value types, settings blobs, math types, render-pass descriptors, and data packets. Almost half the entire engine! |
| **Plain C++ Classes** | **21,368** | 33.2% | Non-UObject engine classes: Slate widgets (`S...`), renderers, math/container helpers, RHI resources, and low-level utilities. |
| **UObject Classes (`U...`)** | **9,742** | 15.1% | Garbage-collected, reflected engine objects: Components, Assets, Subsystems, Widgets, AnimNodes, and Blueprint libraries. |
| **Enums (`E...`)** | **3,323** | 5.2% | Named option lists (movement modes, collision channels, blend modes, packaging targets, RHI formats). |
| **Actor Classes (`A...`)** | **389** | 0.6% | World-placeable Actors (`AActor`, `APawn`, `ACharacter`, `APlayerController`, lights, volumes, cameras). |
| **Interfaces (`I...`)** | **357** | 0.6% | Abstract contracts implemented across unrelated classes (e.g. `IBlendableInterface`, `INavAgentInterface`). |
| **Total** | **64,355** | **100%** | Every public class, struct, enum, and interface in UE 5.9.0 |

:::tip Why are there only 389 Actor classes out of 64,355 symbols?
Because Unreal favors **composition over inheritance**: instead of shipping 5,000 Actor subclasses, Unreal gives you a small set of core Actors (`AActor`, `APawn`, `ACharacter`) and lets you snap together Components, DataAssets, and Subsystems. Nearly half of the 64,355 symbols are configuration structs and internal plumbing!
:::

### Breakdown by Engine Area

| Area | Symbols | Share | Where it lives on disk |
| --- | ---: | ---: | --- |
| **Plugins** | **30,219** | 47.0% | `Engine/Plugins/` — Optional and bundled plugins (Enhanced Input, Niagara, PCG, Control Rig, GAS, Online/EOS, MetaHuman, Media, XR). |
| **Runtime** | **23,672** | 36.8% | `Engine/Source/Runtime/` — Code that ships inside your packaged game (`Engine`, `Core`, `CoreUObject`, `Renderer`, `UMG`, `AIModule`, `Slate`). |
| **Editor** | **7,127** | 11.1% | `Engine/Source/Editor/` — Unreal Editor-only tools, asset importers, Blueprint compiler, and viewport editors (`UnrealEd`, `Sequencer`, `PropertyEditor`). Never shipped in packaged games. |
| **Developer** | **3,337** | 5.2% | `Engine/Source/Developer/` — Profiling, shader compilation, cookers, and Unreal Insights (`TraceServices`, `TraceInsights`, `DerivedDataCache`). |

## Who actually uses the 64,000 symbols?

Different roles touch completely different slices of Unreal's API:

- **Gameplay Programmers (You, most of the time):** Live primarily in `Engine`, `Core`, `EnhancedInput`, `UMG`, `AIModule`, and `GameplayAbilities`—roughly 100–200 core classes covered in our [Class & Module Reference](../../../api/classes/).
- **Graphics & Rendering Programmers:** Dive into `Renderer` (1,146 symbols), `RenderCore` (568), and `RHI` (392) to write custom shader passes, RDG (Render Dependency Graph) nodes, or tune Lumen/Nanite GPU pipelines.
- **Editor & Tools Engineers:** Work in `UnrealEd` (1,667 symbols), `Slate` (460), `SlateCore` (508), and `Sequencer` (464) to build custom editor windows, Details Panel customizations, asset validators, and studio pipelines.
- **Animation, Technical Art & VFX Specialists:** Use `Niagara` (1,150), `NiagaraEditor` (979), `ControlRig` (1,119), `MovieScene` (730), `RigVM` (689), and `PCG` (1,395) to extend procedural worlds, rigging solvers, and GPU particle pipelines.
- **Systems, Networking & Platform Engineers:** Touch `Net` (645), `Online` (480), `TraceServices` (386), and platform-specific SDK plugins for replication tuning, EOS/console certification, and memory profiling.

## Mental map: Unreal's 10 major symbol domains

Grouped by real module counts from our UE 5.9 API index, here is how all **64,355 symbols** map across the engine—along with representative class groups so you know what lives where:

| Engine Domain | Indexed Symbols | Share | Representative Class Groups (What lives here) |
| --- | ---: | ---: | --- |
| **Bundled Plugins & Specialized Systems** | **20,184** | 31.4% | XR/OpenXR, Live Link, Virtual Production, USD/Datasmith importers, Motion Design, LoreCore, platform SDKs, and experimental feature plugins. |
| **Editor, Slate UI & Tools** | **13,283** | 20.6% | `UnrealEd`, `Slate`, `SlateCore`, `PropertyEditor`, `ToolMenus`, `AssetTools`, Blueprint graph nodes (`UK2Node_*`), Details customizations, and asset factories. |
| **Gameplay Framework & Engine Runtime** | **8,846** | 13.7% | `AActor`, `APawn`, `ACharacter`, `UActorComponent`, `UWorld`, `UGameplayStatics`, `UUserWidget` (UMG), `AAIController` (AIModule), Enhanced Input, GAS, StateTree, and Mass. |
| **Animation, Rigging & Sequencer** | **4,745** | 7.4% | `UAnimInstance`, `UAnimMontage`, `UControlRig`, `URigVM`, `UMovieScene`, `ULevelSequence`, IK Rig, Pose Search, and MetaHuman tooling. |
| **Core & Reflection** | **4,498** | 7.0% | `FVector`, `FRotator`, `FTransform`, `TArray`, `TMap`, `FString`, `FName`, `FText`, `UObject`, `UClass`, `FSoftObjectPath`, and Unreal Insights tracing. |
| **PCG, VFX (Niagara) & World Gen** | **3,467** | 5.4% | `UNiagaraComponent`, `UNiagaraSystem`, `UPCGComponent`, `UPCGSettings`, Landscape, Foliage, Procedural Vegetation, and Water systems. |
| **Rendering, Shaders & RHI** | **3,006** | 4.7% | `FSceneProxy`, `FRDGBuilder`, `FRHICommandList`, `FGlobalShader`, `FMaterialRenderProxy`, Lumen/Nanite render passes, and DirectX 12/Vulkan/Metal backends. |
| **Physics, Chaos & Geometry** | **2,414** | 3.8% | Chaos rigid-body solvers, `UPhysicalMaterial`, Geometry Collections (destruction), `GeometryCore` mesh processing, Chaos Cloth, and Hair/Groom. |
| **Networking, Replication & Online** | **2,061** | 3.2% | `UNetDriver`, `UNetConnection`, Iris replication, `OnlineSubsystem`, Online Services (EOS), HTTP/WebSockets, and session/lobby interfaces. |
| **Audio, MetaSounds & Media** | **1,851** | 2.9% | `UAudioComponent`, `USoundBase`, `UMetaSoundSource`, DSP submix effects, Voice chat, and Media Framework video playback. |

### Top 10 Largest Individual Modules in UE 5.9

| Rank | Module | Symbols | Purpose |
| ---: | --- | ---: | --- |
| 1 | `Engine` | **5,853** | Core runtime gameplay, actors, components, world, physics wrappers, Kismet libraries |
| 2 | `Core` | **2,232** | Math, containers, strings, threading, file I/O, logging |
| 3 | `Experimental` | **1,951** | Experimental plugin modules shipped with UE 5.9 |
| 4 | `UnrealEd` | **1,667** | Unreal Editor core, asset factories, viewports, cooking |
| 5 | `PCG` | **1,395** | Procedural Content Generation framework and graph nodes |
| 6 | `CoreUObject` | **1,239** | `UObject`, garbage collection, reflection, serialization |
| 7 | `Niagara` | **1,150** | GPU/CPU Niagara VFX runtime |
| 8 | `Renderer` | **1,146** | Deferred/Forward renderer, Lumen, Nanite, shadow maps |
| 9 | `ControlRig` | **1,119** | Procedural animation rigging and solver nodes |
| 10 | `NiagaraEditor` | **979** | Niagara Editor UI, compiler, and emitter graph tools |

## How to read Unreal naming prefixes

Every symbol in the 64k index follows a strict one-letter prefix convention that tells you what it is before you even click it:

| Prefix | Meaning | Memory / Lifetime | Examples |
| :---: | --- | --- | --- |
| **`A`** | **Actor** (inherits `AActor`) | Spawned into a `UWorld`; garbage-collected on `Destroy()` | `AActor`, `APawn`, `ACharacter`, `APlayerController` |
| **`U`** | **UObject** (inherits `UObject`, not `AActor`) | Reflected & garbage-collected; Components, Assets, Widgets, Subsystems | `UStaticMeshComponent`, `UDataAsset`, `UUserWidget` |
| **`F`** | **Struct / Plain C++ type** | Value type (stack or member); NOT garbage-collected | `FVector`, `FRotator`, `FHitResult`, `FTimerManager` |
| **`E`** | **Enum** | Integer-backed named options | `EMovementMode`, `ECollisionChannel`, `ETriggerEvent` |
| **`I`** | **Interface** | Abstract C++ interface paired with a `U...` reflection stub | `IGameplayTagAssetInterface`, `IOnlineSubsystem` |
| **`S`** | **Slate Widget** | Low-level editor/UI widget (managed via `TSharedPtr`) | `SWidget`, `SButton`, `SWindow` |
| **`T`** | **Template** | Generic container or smart pointer | `TArray<T>`, `TMap<K,V>`, `TObjectPtr<T>`, `TSubclassOf<T>` |

## How to search the 64k API Explorer effectively

1. **Start in the [Friendly Class & Module Reference](../../../api/classes/) first.** If you need an everyday gameplay class (`AActor`, `UWorld`, `UGameplayStatics`, `UEnhancedInputComponent`, `FHitResult`), you will get plain-English explanations and game-style C++ snippets immediately—no header-file guesswork.
2. **Filter by Area = `Runtime` (or `Plugins`) when writing game code.** Filtering out `Editor` and `Developer` hides over 10,400 symbols that cannot even ship in a packaged game.
3. **Filter by Module when exploring a subsystem.** Looking for AI classes? Select `AIModule`. Looking for UI widgets? Select `UMG`. Looking for VFX? Select `Niagara`.
4. **Filter by Kind = `AActor` or `UObject`** to cut past the 29,176 helper structs and jump straight to the main classes you instantiate or subclass.
5. **Copy the `#include` and check `Build.cs`.** Clicking any symbol in the [API Explorer](../../../api/) opens its drawer with the exact module name (which tells you what to add to `PublicDependencyModuleNames` in your `.Build.cs`), its header path, a one-click **Copy include path** button, and a direct link to Epic's official 5.9 API page.

## Next steps

- Browse the [Friendly Class & Module Reference](../../../api/classes/) (492 core classes across Gameplay, Modular Gameplay, Replays & Game Features, Match Flow & Volumes, Combat/Damage & GAS Execution, Player Settings/Input & Haptics, UI/UMG, Inventory & Interactive Widgets, CommonUI & Slate Core, AI Tasks/Senses/EQS/Smart Objects & Dynamic Navigation, Animation, Motion Matching & IK, Audio/Mixing/MetaSounds/Quartz/Media & VFX, Physics & Chaos, World Partition & PCG, Splines & Dynamic Meshes, Sequencer, Camera Rigs & Mover, Rendering, Materials, Capture, Clouds, Foliage & Lighting, Mass Entity, Core C++ Types, Localization & Math, HTTP/JSON/WebSockets & File I/O, Editor Subsystems, Asset Registry & Data Validation, and Networking & Online + 71 major modules)
- Search all 64,355 symbols in the [C++ API Explorer](../../../api/)
- Read the [C++ API Guide](../../../docs/reference/api-guide/) for tips on reading Unreal headers and `Build.cs` dependencies
