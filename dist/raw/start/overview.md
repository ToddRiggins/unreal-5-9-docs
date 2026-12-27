# Start Here: Unreal Engine 5.9

> How this manual is organized, what is new in 5.9, and the fastest route from zero to a packaged Unreal project.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/overview/
Section: Getting Started
Updated: 2026-12-27

Unreal Engine 5.9 shipped on **December 10, 2026**. It continues the UE5 toolset rather than resetting it: existing 5.x knowledge still applies, while the release pushes more of the workflow into the editor with AI agents, wider Python automation, browser export, and new animation and rendering tools.

This manual is a working field guide to that release. It is organized the way you build: learn the editor, choose Blueprints or C++, then go deep on gameplay systems, rendering, animation, audio, UI, world building, and shipping.

:::tip Read this first
New to Unreal? Follow [Install & Set Up](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/install-setup/), [Editor Tour](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/editor-tour/), and [Your First Project](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/first-project/). Then open **Learning Paths** in the top bar and work through the *New to Unreal* route.
:::

## What version is this documentation for?

| Item | Value |
| --- | --- |
| Engine version | **Unreal Engine 5.9.0** (local build `++UE5+Release-5.9`, changelist `61469031`) |
| Release date | December 10, 2026 |
| Primary sources | Epic Developer Community 5.9 docs and release notes, Epic’s release announcement, and the locally installed UE 5.9 engine |
| API index | 64,355 classes, structs, enums, and interfaces parsed from the local 5.9 headers |
| Documentation updated | December 17, 2026 |

:::note Not affiliated with Epic Games
This is an unofficial community manual. Unreal Engine is a trademark of Epic Games, Inc. Official pages remain the source of truth; every guide links to the Epic documentation it was checked against.
:::

## How to use this manual

Every technical guide is written for both sides of Unreal development. Where a workflow exists in both scripting systems, you will see tabs like this:

:::tabs
:::tab C++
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
:::
:::tab Blueprint
1. Create a **Blueprint Class** with parent **Actor** and name it `BP_Interactable`.
2. In **My Blueprint**, add a **Function** named `Interact` with an input `By` of type **Pawn**.
3. Add the interaction logic to the function graph, then call it from any other Blueprint.
:::
:::

The same pattern repeats for Enhanced Input, save games, interfaces, replication, and UI. If you are a Blueprint designer, skim the C++ tab for naming and behavior; if you are a programmer, the Blueprint tab shows what your class looks like to designers.

## The map

<div class="doc-cards">
  <a class="doc-card accent-cyan" href="../../../docs/start/install-setup/"><span class="dc-icon">🚀</span><strong>Getting Started</strong><span>Install 5.9, set up your toolchain, learn the editor, ship a first project.</span></a>
  <a class="doc-card accent-violet" href="../../../docs/editor/unreal-assistant-mcp/"><span class="dc-icon">🤖</span><strong>Unreal Editor</strong><span>Content Browser, levels, PIE, Python automation, Assistant + MCP, Canvas, Lore.</span></a>
  <a class="doc-card accent-amber" href="../../../docs/blueprints/language-fundamentals/"><span class="dc-icon">🧩</span><strong>Blueprints</strong><span>Graphs, variables, functions, flow, casting, interfaces, dispatchers, optimization.</span></a>
  <a class="doc-card accent-blue" href="../../../docs/cpp/getting-started/"><span class="dc-icon">⚙️</span><strong>C++ Programming</strong><span>Reflection macros, UObject model, lifecycle, containers, delegates, recipes, build rules.</span></a>
  <a class="doc-card accent-emerald" href="../../../docs/gameplay/framework/"><span class="dc-icon">🎮</span><strong>Gameplay Systems</strong><span>Gameplay Framework, Enhanced Input, GAS, saves, networking, physics, AI, StateTree, Mass.</span></a>
  <a class="doc-card accent-pink" href="../../../docs/rendering/lumen/"><span class="dc-icon">✨</span><strong>Rendering &amp; VFX</strong><span>Lumen, Nanite, Gaussian Splats, materials, lighting, post process, Niagara, WebGPU.</span></a>
  <a class="doc-card accent-orange" href="../../../docs/animation/overview/"><span class="dc-icon">🎬</span><strong>Animation &amp; Film</strong><span>Animation Blueprints, Sequencer, Control Rig, MetaHuman, skeletal meshes, GaiA.</span></a>
  <a class="doc-card accent-teal" href="../../../docs/audio-ui/umg-slate/"><span class="dc-icon">🔊</span><strong>Audio &amp; UI</strong><span>MetaSounds, Audio Mixer, UMG, Slate, Common UI, ViewModel, in-world widgets.</span></a>
  <a class="doc-card accent-lime" href="../../../docs/world/world-partition/"><span class="dc-icon">🏔️</span><strong>World Building</strong><span>World Partition, streaming, landscapes, foliage, PCG, instancing, virtual production.</span></a>
  <a class="doc-card accent-red" href="../../../docs/build/packaging/"><span class="dc-icon">📦</span><strong>Build &amp; Ship</strong><span>Packaging, Web export, automation tests, Unreal Insights, profiling, troubleshooting.</span></a>
  <a class="doc-card accent-indigo" href="../../../docs/reference/shortcuts/"><span class="dc-icon">📚</span><strong>Reference</strong><span>API guide, keyboard shortcuts, console commands, glossary, sources and gaps.</span></a>
  <a class="doc-card accent-fuchsia" href="../../../docs/release/whats-new-5-9/"><span class="dc-icon">🆕</span><strong>5.9 Release</strong><span>Headline features, categorized release-note digest, upgrade checklist, known issues.</span></a>
</div>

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
| New to Unreal or coming from Unity/Godot | [Install & Set Up](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/install-setup/) | [Editor Tour](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/editor-tour/) → [First Project](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/first-project/) → [Blueprint Fundamentals](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/blueprints/language-fundamentals/) |
| A C++ programmer | [C++ Getting Started](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/getting-started/) | [Reflection & Macros](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/reflection-and-macros/) → [Architecture & Lifecycle](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/architecture-and-lifecycle/) → [Cookbook](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/cookbook/) |
| A gameplay designer | [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) | [Enhanced Input](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/) → [GAS](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/ability-system/) → [Saving & Loading](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/save-load/) |
| A technical artist or environment artist | [Rendering Overview](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/overview/) | [Lumen](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/lumen/) → [Nanite](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/nanite/) → [Materials](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/materials/) → [World Partition](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/world/world-partition/) |
| An animator or virtual production artist | [Animation Overview](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/overview/) | [Animation Blueprints](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/animation-blueprints/) → [Sequencer](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/sequencer/) → [Control Rig & MetaHuman](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/control-rig-metahuman/) |
| Ready to ship | [Packaging](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/) | [Automation & Testing](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/automation-testing/) → [Profiling](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/profiling-insights/) → [Troubleshooting](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/debugging-troubleshooting/) |

## The 5.9 upgrade warning

5.9 is a full engine release, so plugins, C++ modules, and Blueprint assets should be compiled and tested in a copy before you convert a production project. Epic’s forum reports and release notes list several known issues — including a planned 5.9.1 fix for web builds on iOS 26.0.1 and incomplete 5.8/5.9 installs made with older launcher versions. See [Migrating to 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/migration-5-8-to-5-9/) for the checklist.

## Honest about what is missing

No community manual can replace Epic’s complete API reference, and some 5.9 experimental features did not have dedicated documentation at research time. We mark those places explicitly — for example:

:::missing Can't find information
While the 5.9 `ControlRigPhysics` C++ API and the Python and PCG Unreal MCP workflows are now documented, a narrative Modular Control Rig Physics walkthrough and complete per-tool schemas for every remaining experimental production MCP toolset are still not published. Where official docs are silent, the guides say so instead of inventing details.
:::

The full list of gaps, plus the sources used and how the API index was built, lives in [Sources, Methodology & Coverage Gaps](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/sources-and-gaps/).
