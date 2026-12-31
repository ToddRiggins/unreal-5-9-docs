# Start Here: Unreal Engine 5.9

> How this manual is organized, what is new in 5.9, and the fastest route from zero to a packaged Unreal project.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/overview/
Section: Getting Started
Updated: 2026-12-31

Unreal Engine 5.9 shipped on **December 10, 2026**. It continues the UE5 toolset rather than resetting it: existing 5.x knowledge still applies, while the release pushes more of the workflow into the editor with AI agents, wider Python automation, browser export, and new animation and rendering tools.

This manual is a working field guide to that release. It is organized the way you build: learn the editor, choose Blueprints or C++, then go deep on gameplay systems, rendering, animation, audio, UI, world building, and shipping.

:::tip Read this first
New to Unreal? Follow [Install & Set Up](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/install-setup/), [Editor Tour](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/editor-tour/), and [Your First Project](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/first-project/). Then open [Learning Paths](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/learning-paths/) and pick the track that fits you: **Zero to First Game**, **Coming from Godot or Unity**, **Blueprint to C++**, **Graphics, Worlds & Performance**, or the hands-on **Tetris Tutorial (C++ & UMG GUI)**. Each track saves your progress in your browser.
:::

## What version is this documentation for?

| Item | Value |
| --- | --- |
| Engine version | **Unreal Engine 5.9.0** (local build `++UE5+Release-5.9`, changelist `61469031`) |
| Release date | December 10, 2026 |
| Primary sources | Epic Developer Community 5.9 docs and release notes, Epic’s release announcement, and the locally installed UE 5.9 engine |
| Guides & diagrams | **96 guides** across **13 sections**, illustrated with **96 Unreal-style Blueprint node-graph SVGs** |
| Class & Module Reference | [**476 dedicated C++ class pages**](../../../api/classes/) across **71 engine modules** |
| API Explorer | [**64,355 indexed classes, structs, enums, and interfaces**](../../../api/) parsed from the local UE 5.9 headers |
| AI & offline ready | Full [`llms.txt`](../../../llms.txt) / [`llms-full.txt`](../../../llms-full.txt), **Copy as Markdown** on every page, an [RSS feed](../../../feed.xml), and an installable offline PWA |
| Documentation updated | December 31, 2026 |

:::note Not affiliated with Epic Games
This is an unofficial community manual. Unreal Engine is a trademark of Epic Games, Inc. Official pages remain the source of truth; every guide links to the Epic documentation it was checked against.
:::

## How to use this manual

Every technical guide is written for both sides of Unreal development. Where a workflow exists in both scripting systems, the C++ way comes first under its own heading, followed by the Blueprint way:

### The C++ way

```cpp
// Interactable.h
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Interactable.generated.h"

UCLASS(Blueprintable)
class MYGAME_API AInteractable : public AActor
{
    GENERATED_BODY()
public:
    UFUNCTION(BlueprintCallable, Category = "Interaction")
    void Interact(APawn* By);
};
```

### The Blueprint way

1. Create a **Blueprint Class** with parent **Actor** and name it `BP_Interactable`.
2. In **My Blueprint**, add a **Function** named `Interact` with an input `By` of type **Pawn**.
3. Add the interaction logic to the function graph, then call it from any other Blueprint.

The same pattern repeats for Enhanced Input, save games, interfaces, replication, and UI. If you are a Blueprint designer, skim the C++ section for naming and behavior; if you are a programmer, the Blueprint section shows what your class looks like to designers.

## The map

<div class="doc-cards">
  <a class="doc-card accent-cyan" href="../../../docs/start/install-setup/"><span class="dc-icon">🚀</span><strong>Getting Started</strong><span>Install 5.9, set up your toolchain, learn the editor, build a first project, and follow the guided Learning Paths.</span></a>
  <a class="doc-card accent-violet" href="../../../docs/editor/unreal-assistant-mcp/"><span class="dc-icon">🤖</span><strong>Unreal Editor</strong><span>Content Browser, levels, PIE, Python automation, Assistant + MCP, Canvas, Lore.</span></a>
  <a class="doc-card accent-amber" href="../../../docs/blueprints/language-fundamentals/"><span class="dc-icon">🧩</span><strong>Blueprints</strong><span>Graphs, variables, functions, flow, casting, interfaces, dispatchers, hands-on HUD and interaction builds, advanced patterns.</span></a>
  <a class="doc-card accent-blue" href="../../../docs/cpp/getting-started/"><span class="dc-icon">⚙️</span><strong>C++ Programming</strong><span>Reflection macros, lifecycle, containers, delegates, Using C++ and Blueprints Together, Plugins &amp; Modules, Async Loading &amp; Multithreading, Garbage Collection &amp; Crash Prevention.</span></a>
  <a class="doc-card accent-emerald" href="../../../docs/gameplay/framework/"><span class="dc-icon">🎮</span><strong>Gameplay Systems</strong><span>Gameplay Framework, Enhanced Input, GAS, saves, networking, Epic Online Services multiplayer, physics, Mover, Chaos Vehicles &amp; Physics Destruction, AI, StateTree, Mass.</span></a>
  <a class="doc-card accent-pink" href="../../../docs/rendering/lumen/"><span class="dc-icon">✨</span><strong>Rendering &amp; VFX</strong><span>Lumen, Nanite, Gaussian Splats, materials, lighting, post process, Niagara, Procedural Mesh &amp; Geometry Script, Chaos cloth and groom, WebGPU.</span></a>
  <a class="doc-card accent-orange" href="../../../docs/animation/overview/"><span class="dc-icon">🎬</span><strong>Animation &amp; Film</strong><span>Animation Blueprints, Sequencer, Control Rig, MetaHuman, skeletal meshes, GaiA.</span></a>
  <a class="doc-card accent-teal" href="../../../docs/audio-ui/umg-slate/"><span class="dc-icon">🔊</span><strong>Audio &amp; UI</strong><span>MetaSounds, Audio Mixer, UMG, Slate, UMG GUI Mastery (slots, anchors, BindWidget, input modes), Common UI, ViewModel.</span></a>
  <a class="doc-card accent-lime" href="../../../docs/world/world-partition/"><span class="dc-icon">🏔️</span><strong>World Building</strong><span>World Partition, streaming, landscapes, foliage, PCG, instancing, virtual production.</span></a>
  <a class="doc-card accent-red" href="../../../docs/build/packaging/"><span class="dc-icon">📦</span><strong>Build &amp; Ship</strong><span>Packaging, Unreal 5.9 on Linux (clang v26), How C++ &amp; Blueprints Compile, Web export, automation tests, Unreal Insights, the C++ Error Decoder, and the Troubleshooting Matrix.</span></a>
  <a class="doc-card accent-indigo" href="../../../docs/reference/shortcuts/"><span class="dc-icon">📚</span><strong>Reference</strong><span>Specifier Finder, CVar &amp; Console Command Finder, When to Use What, API guide, 64k engine symbols, Blueprint nodes, shortcuts, glossary.</span></a>
  <a class="doc-card accent-fuchsia" href="../../../docs/release/whats-new-5-9/"><span class="dc-icon">🆕</span><strong>5.9 Release</strong><span>Headline features, categorized release-note digest, 5.8 → 5.9 upgrade checklist, migration guide, known issues.</span></a>
  <a class="doc-card accent-cyan" href="../../../docs/tutorials/build-tetris-cpp-umg/"><span class="dc-icon">🕹️</span><strong>Build-a-Game Tutorials</strong><span>Hands-on C++ &amp; UMG mini-game walkthroughs, starting with Build Tetris in UE 5.9.</span></a>
  <a class="doc-card accent-blue" href="../../../api/classes/"><span class="dc-icon">🧱</span><strong>Class &amp; Module Reference</strong><span>476 dedicated UE 5.9 C++ class pages across 71 modules, with plain-English explanations and Unity/Godot-style code examples.</span></a>
  <a class="doc-card accent-violet" href="../../../api/"><span class="dc-icon">🔎</span><strong>C++ API Explorer</strong><span>Fast searchable index of 64,355 UE 5.9 classes, structs, enums, and interfaces.</span></a>
  <a class="doc-card accent-amber" href="../../../history/"><span class="dc-icon">📰</span><strong>News &amp; Update Archive</strong><span>Monthly archive and RSS feed of every verified 5.9 docs update, with links to each new page.</span></a>
</div>

## Interactive Tools & AI Support

These tools are built for quick lookups while you work:

- [UE 5.9 Specifier Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/specifier-finder/) — 70 `UPROPERTY`, `UFUNCTION`, `UCLASS`, `USTRUCT` / `UENUM`, and `meta=(...)` specifiers, with gotchas and copyable C++ snippets.
- [C++, UHT & Linker Error Decoder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/cpp-error-decoder/) — 36 high-frequency compile, UHT, linker, and runtime crash errors, each with its root cause and a copyable fix.
- [CVar & Console Command Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/cvar-console-finder/) — search console variables and commands by name or topic.
- [5.8 → 5.9 Upgrade Checklist](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/upgrade-5-8-to-5-9/) — breaking changes and upgrade steps to check before converting a project.
- [Troubleshooting Matrix](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/troubleshooting-matrix/) — look up a symptom and jump to its cause and fix, plus [When to Use What](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/when-to-use-what/) for choosing between similar Unreal systems.
- [Guided Learning Paths](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/learning-paths/) — 5 tracks with progress tracking saved in your browser.

**Using these docs with AI coding assistants:** every page has a **Copy as Markdown** button, and the whole manual is available as plain text at [`llms.txt`](../../../llms.txt) (an index of every page) and [`llms-full.txt`](../../../llms-full.txt) (the full text), so you can paste or point an assistant at the 5.9 material directly.

## What is new in 5.9 at a glance

The 5.9 release notes lead with workflow features inside the editor:

- **Unreal Assistant** (formerly Epic Developer Assistant) connects Claude Code, Codex, Cursor, OpenCode, or Antigravity to the editor, with scene context and deep links to edited assets.
- **Unreal MCP** launches automatically with the editor, keeps sessions alive across restarts, and expands its toolsets for rendering, profiling, debugging, gameplay testing, UI, audio, and level construction.
- **Expanded Python APIs** cover audio, MetaSounds, modeling, physics, Niagara, materials, PCG, networking, UI, Sequencer, and animation.
- **Unreal Canvas** (Experimental) generates concept art, images, and 3D meshes in-editor from prompts, reference images, or your own scenes.
- **Web export** (Experimental) runs projects in browsers through WebAssembly and WebGPU. It currently requires a source build and a C++ project, with Chrome as the reference browser.
- **Gaussian Splats** (Experimental) import PLY or SPZ captures into levels with cluster culling and dynamic LOD.
- **Unreal Animation Framework** (Experimental) adds a new node-based animation runtime, rebuilt state trees and choosers, and a new Animation Tree Editor.
- **GaiA** (Experimental) generates animation in Sequencer with NVIDIA Kimodo from text prompts, splines, or target poses.
- **Skeletal mesh quads** survive import with *Retain Polygons*, can be selected and painted in the editor, and export back to FBX.
- **Lore** brings Epic’s open-source version control into the editor as an experimental plugin.
- **Common UI input routing**, **UMG ViewModel improvements**, **Mass Characters**, **DebugDraw**, and **StateTree completion controls** round out the framework work.

Read the full tour in [What’s New in 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/whats-new-5-9/) and the complete categorized digest in [Release Notes Digest](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/release-notes/).

## Pick your route

| If you are… | Start with | Then |
| --- | --- | --- |
| New to Unreal | [Learning Paths: Zero to First Game](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/learning-paths/) | [Install & Set Up](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/install-setup/) → [Editor Tour](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/editor-tour/) → [First Project](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/first-project/) → [Blueprint Fundamentals](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/blueprints/language-fundamentals/) |
| Coming from Godot or Unity | [Learning Paths: Coming from Godot or Unity](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/learning-paths/) | [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) → [When to Use What](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/when-to-use-what/) → [Class & Module Reference](../../../api/classes/) |
| A Blueprint designer moving into C++ | [Using C++ and Blueprints Together](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/cpp-and-blueprints-together/) | [C++ Getting Started](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/getting-started/) → [How C++ & Blueprints Compile](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/how-cpp-and-blueprints-compile/) → [Specifier Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/specifier-finder/) |
| A C++ programmer | [C++ Getting Started](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/getting-started/) | [Reflection & Macros](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/reflection-and-macros/) → [Plugins, Modules & Modular C++ Architecture](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/plugins-modules-architecture/) → [Async Loading & Multithreading](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/async-loading-multithreading/) → [Garbage Collection & Crash Prevention](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/garbage-collection-crash-prevention/) |
| Stuck on a build or crash | [C++, UHT & Linker Error Decoder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/cpp-error-decoder/) | [Troubleshooting Matrix](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/troubleshooting-matrix/) → [Debugging & Troubleshooting](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/debugging-troubleshooting/) |
| Looking for hands-on practice | [Build Tetris in UE 5.9 (C++ & UMG GUI)](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/tutorials/build-tetris-cpp-umg/) | [UMG GUI Mastery](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-gui-mastery/) → [Procedural Mesh & Geometry Script](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/procedural-mesh-geometry-script/) |
| A gameplay designer | [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) | [Enhanced Input](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/) → [Mover](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/mover/) → [GAS](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/ability-system/) → [Saving & Loading](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/save-load/) → [Epic Online Services](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/epic-online-services/) |
| A technical artist or environment artist | [Rendering Overview](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/overview/) | [Lumen](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/lumen/) → [Nanite](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/nanite/) → [Materials](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/materials/) → [Procedural Mesh & Geometry Script](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/procedural-mesh-geometry-script/) → [World Partition](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/world/world-partition/) |
| An animator or virtual production artist | [Animation Overview](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/overview/) | [Animation Blueprints](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/animation-blueprints/) → [Sequencer](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/sequencer/) → [Control Rig & MetaHuman](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/control-rig-metahuman/) |
| Upgrading a 5.8 project | [5.8 → 5.9 Upgrade Checklist](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/upgrade-5-8-to-5-9/) | [Migrating to 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/migration-5-8-to-5-9/) → [What’s New in 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/whats-new-5-9/) |
| Developing on Linux | [Unreal Engine 5.9 on Linux](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/linux-development/) | [Install & Set Up](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/install-setup/) → [First Project](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/first-project/) → [Packaging](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/) |
| Ready to ship | [Packaging](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/) | [Automation & Testing](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/automation-testing/) → [Profiling](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/profiling-insights/) → [Troubleshooting](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/debugging-troubleshooting/) |

## The 5.9 upgrade warning

5.9 is a full engine release, so plugins, C++ modules, and Blueprint assets should be compiled and tested in a copy before you convert a production project. Epic’s forum reports and release notes list several known issues — including a planned 5.9.1 fix for web builds on iOS 26.0.1 and incomplete 5.8/5.9 installs made with older launcher versions. See [Migrating to 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/migration-5-8-to-5-9/) for the checklist.

## Honest about what is missing

No community manual can replace Epic’s complete API reference, and some 5.9 experimental features did not have dedicated documentation at research time. We mark those places explicitly — for example:

:::missing Can't find information
While the 5.9 `ControlRigPhysics` C++ API and the Python and PCG Unreal MCP workflows are now documented, a narrative Modular Control Rig Physics walkthrough and complete per-tool schemas for every remaining experimental production MCP toolset are still not published. Where official docs are silent, the guides say so instead of inventing details.
:::

The full list of gaps, plus the sources used and how the API index was built, lives in [Sources, Methodology & Coverage Gaps](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/sources-and-gaps/).
