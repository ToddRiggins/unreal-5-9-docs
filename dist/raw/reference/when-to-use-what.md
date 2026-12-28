# When to Use What: UE 5.9 Decision Guide

> Side-by-side comparison tables and choose-this-when guidance for 8 core Unreal Engine 5.9 architecture decisions, from Lumen vs baked lighting to Substrate vs legacy materials.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/when-to-use-what/
Section: Reference
Updated: 2026-12-28

Unreal Engine 5.9 often gives you two good ways to solve the same problem. This guide puts the eight most common architecture choices side by side, with a comparison table, **Choose X when / Choose Y when** guidance, and links to the guide that covers each option in depth. Every comparison is drawn from the verified guides in this manual.

| # | Decision | Jump to |
| --- | --- | --- |
| 1 | Dynamic global illumination or baked lighting | [Lumen vs. Baked / Static Lighting](#1-lumen-vs-baked-static-lighting) |
| 2 | Virtualized geometry or manual LOD chains | [Nanite vs. Traditional Static Mesh LODs](#2-nanite-vs-traditional-static-mesh-lods) |
| 3 | Visual scripting, native code, or both | [Blueprints vs. C++ vs. Hybrid Architecture](#3-blueprints-vs-c-vs-hybrid-architecture) |
| 4 | Hierarchical state machine or behavior tree | [StateTree vs. Behavior Trees](#4-statetree-vs-behavior-trees) |
| 5 | Full ability framework or lightweight components | [GAS vs. Custom Ability/Stats Components](#5-gameplay-ability-system-gas-vs-custom-ability-stats-components) |
| 6 | Automatic grid streaming or hand-authored sublevels | [World Partition vs. Traditional Sublevels](#6-world-partition-vs-traditional-sublevels) |
| 7 | DSP graph audio or legacy cue graphs | [MetaSounds vs. Sound Cues](#7-metasounds-vs-sound-cues) |
| 8 | Modular BSDF materials or fixed shading models | [Substrate Materials vs. Legacy Material Shading Models](#8-substrate-materials-vs-legacy-material-shading-models) |

## 1. Lumen vs. Baked / Static Lighting

Lumen is Unreal Engine's fully dynamic global illumination and reflections system and the default GI and reflection path for new UE 5.9 projects. It renders diffuse interreflection and indirect specular reflections without baking. When Lumen is enabled, precomputed static lighting contributions are disabled and lightmaps are hidden. Existing projects converted from UE 4 do not enable Lumen automatically.

| Concern | Lumen (dynamic) | Baked / static lighting (Lightmass lightmaps) |
| --- | --- | --- |
| Lighting changes | Move the sun, open a door, or change a light's color and the scene relights itself over the next frames | Static lighting cannot change at runtime; rebuild lighting after changes |
| Setup cost | No lighting build and no lightmap UVs required | Needs a lighting build and lightmap UVs |
| Runtime cost | Higher GPU cost; Epic's 5.9 Lumen Performance Guide targets 8 ms (30 fps, Epic) and 4 ms (60 fps, High) at 1080p upsampled with TSR | Cheapest option for static scenes |
| Latency | Temporal caches mean global lighting changes can take multiple seconds to settle | None at runtime; lighting is precomputed |
| Mobility | Works with Movable lights | Static lights are not supported by Lumen because their contribution is baked |
| Low-end fallback | Scalability Low disables Lumen and uses an unshadowed skylight | Suited to projects that cannot afford dynamic GI |

**Choose Lumen when:**
- Lighting changes during play (time of day, moving lights, destructible openings) or you want to iterate on lighting without rebuilds.
- You are starting a new UE 5.9 project, where Lumen is the default GI and reflection path.
- You want dynamic GI and reflections on current console and desktop hardware.

**Choose baked / static lighting when:**
- The lighting never changes and runtime cost matters most, for example on low-spec hardware where Lumen's scalability Low fallback already replaces it.
- You maintain a project converted from UE 4 whose lighting path stays intact until you opt in to Lumen.

:::note
The two can be mixed in one respect: Lumen Reflections can run without Lumen GI with baked static lighting, but standalone Lumen Reflections require Lumen hardware ray tracing mode. If you switch an existing level away from baked lighting, existing levels keep lightmaps until **Force No Precomputed Lighting** in World Settings is applied, lighting is rebuilt, and the level is saved.
:::

Related guides: [Lumen Global Illumination & Reflections](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/lumen/) · [Lighting, Atmosphere & Post Process](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/lighting-postprocess/)

## 2. Nanite vs. Traditional Static Mesh LODs

Nanite is Unreal Engine's virtualized geometry system. It stores meshes in a compressed internal format and renders pixel-scale detail and very high object counts while doing work only for visible detail. Clusters swap on the fly at different LODs based on camera view, and static Nanite meshes have no manual LOD chain.

| Concern | Nanite | Traditional static mesh LODs |
| --- | --- | --- |
| LOD management | Automatic cluster LODs that connect without cracks; no manual LOD chain | Authored or generated LOD chain with manual thresholds |
| Detail | Import film-quality source art such as ZBrush sculpts and photogrammetry scans instead of baking detail into normal maps | Triangle and draw-call budgets constrain detail |
| Materials | Opaque and Masked blend modes only; unsupported materials fall back to a default material with an Output Log warning | All blend modes, including Translucent |
| Renderer support | Not supported with Forward Rendering, stereo rendering for VR, MSAA, or Lighting Channels | Works with those rendering paths |
| Deformation | Rigid transforms and limited World Position Offset; morph targets are not supported | Standard vertex deformation support |
| Platforms | Current console and desktop platforms with DirectX 12 and Shader Model 6 | Broad platform support |
| Good fit | Meshes with many or tiny-on-screen triangles, many instances, major occluders, and shadow casters using VSM | Simple meshes, unsupported platforms or renderers, translucent surfaces |

**Choose Nanite when:**
- Meshes have very high triangle counts, many instances, or act as major occluders or VSM shadow casters.
- You target platforms and a renderer that Nanite supports, and your materials are Opaque or Masked.

**Choose traditional LODs when:**
- The project uses Forward Shading, VR stereo rendering, MSAA, or Lighting Channels.
- Meshes need Translucent materials, morph targets, or heavy World Position Offset.
- The mesh is simple, such as a sky sphere, where the Nanite penalty is usually small but there is little to gain.

Related guides: [Nanite Virtualized Geometry](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/nanite/) · [Skeletal Meshes](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/skeletal-mesh/)

## 3. Blueprints vs. C++ vs. Hybrid Architecture

Blueprints and C++ are not competing languages. They are two layers of the same object-oriented class hierarchy, connected by Unreal's reflection system: a Blueprint class can inherit from a C++ class, and C++ can call into Blueprint through exposed functions and events.

| Concern | Blueprints | C++ | Hybrid (C++ base, Blueprint child) |
| --- | --- | --- | --- |
| Execution | Bytecode run by the Blueprint Virtual Machine | Native CPU machine code | Native core logic with Blueprint presentation and tuning |
| Performance | Negligible overhead for event-driven gameplay; costly in large per-frame loops or on Tick | The choice for heavy math, large arrays and loops, and multi-threaded work | Heavy work stays native; events stay visual |
| Engine access | Classes, functions, and properties exposed through reflection | Full access to engine systems and third-party libraries | Full access where needed, exposed selectively |
| Iteration | Fast compiles; ideal for referencing assets and tuning values | Slower compiles and editor restarts | Designers iterate in the Blueprint child |
| Accessibility | Approachable for designers and artists | Requires code access and a compiler toolchain | Each discipline works in its preferred layer |
| Version control | Binary `.uasset` files that cannot be text-merged easily | Plain-text files with text diffs and merges | Core systems stay diffable |

**Choose Blueprints when:**
- Gameplay is event-driven, you are prototyping, or designers and artists need to own the logic.
- You are wiring meshes, sounds, VFX, timelines, and tuning values.

**Choose C++ when:**
- Logic runs heavy math, large loops, or per-frame work, or needs engine systems not exposed to Blueprints.
- You want text diffs, code review, and strong typing across large systems.

**Choose the hybrid architecture when:**
- A production project needs both performance and designer iteration. Build the base class in C++, expose hooks with `UPROPERTY(EditAnywhere, BlueprintReadWrite)`, `UFUNCTION(BlueprintCallable)`, and `UFUNCTION(BlueprintImplementableEvent)`, then extend it with a child Blueprint. Blueprints inherit from C++, not the other way around.

Related guides: [Blueprint Overview & Editor](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/blueprints/overview/) · [Blueprint ↔ C++ Pattern Cookbook](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/blueprint-cpp-cookbook/) · [C++ Getting Started](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/getting-started/)

## 4. StateTree vs. Behavior Trees

StateTree is a general-purpose hierarchical state machine: it combines the selectors of behavior trees with the states and transitions of state machines, with data binding between nodes. Behavior Trees pair a reactive decision tree with a Blackboard.

| Need | Best fit | Why |
| --- | --- | --- |
| Tactical AI, perception-driven behavior, patrol/chase/cover | **Behavior Tree + Blackboard** | Reactive decision tree, Blackboard, debugger, EQS integration |
| Gameplay state on characters or props with data binding, useful outside AI | **StateTree** | States + tasks + bound parameters; runs on any component, with Mass and UAF |
| Animation poses, blending, locomotion state machines | **Animation Blueprint** | Animates; should not own gameplay decisions |
| Thousands of lightweight agents | **Mass + StateTree** | Per-entity StateTree data configures which Mass processors run |

**Choose StateTree when:**
- You are modeling gameplay states on characters or props, not only AI decisions.
- You need data binding between nodes, or you are driving Mass entities.

**Choose Behavior Trees when:**
- You are building tactical AI driven by perception, such as patrol, chase, and cover behavior.
- You want the Blackboard, the Behavior Tree debugger, and EQS integration.

:::tip
These layer: a Behavior Tree picks *what* to do, StateTree or abilities run *how* a character or object behaves, and the Animation Blueprint plays poses from replicated velocity and state.
:::

Related guides: [StateTree, Mass & Mass Characters](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/state-tree-mass/) · [AI, Behavior Trees & Navigation](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/ai-navigation/)

## 5. Gameplay Ability System (GAS) vs. Custom Ability/Stats Components

The Gameplay Ability System (GAS) is a framework for building abilities, stats, status effects, and resource costs that works the same in single-player and in server-authoritative multiplayer. It centralizes them in data-driven assets: abilities describe what can happen, attributes describe numeric state, and Gameplay Effects describe how values change over time.

| Concern | Gameplay Ability System | Custom ability/stats components |
| --- | --- | --- |
| Scope | Abilities, attributes, effects over time, costs, cooldowns, tags, cues, and prediction | Whatever you implement, such as a single flag or a small stat block |
| Setup cost | Steep but front-loaded; once the ASC is initialized on server and client, new abilities are mostly asset work | Small for one-off state; grows as you add prediction, stacking, and replication yourself |
| Multiplayer | Server-authoritative with client prediction built in | You design authority and replication yourself |
| Data-driven | Gameplay Effects and abilities are data assets or Blueprint classes | Depends on your design |
| Best fit | Actors with real stats, abilities, and effects | Tiny one-off state, such as a single door flag |

**Choose GAS when:**
- Actors have real stats, multiple abilities, costs, cooldowns, buffs, or status effects.
- You need server-authoritative multiplayer with client prediction.

**Choose custom components when:**
- The state is tiny and one-off. A single door flag does not need an ASC.
- You want the simplest possible implementation and do not need GAS features.

Related guides: [Gameplay Ability System](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/ability-system/) · [Multiplayer & Networking](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/networking/)

## 6. World Partition vs. Traditional Sublevels

World Partition is Unreal Engine 5's automatic data-management and distance-based streaming system for large worlds. Instead of manually dividing a map into sublevels, it stores the world in a single persistent level and splits spatially loaded Actors into grid cells. Classic Level Streaming still loads and unloads map files via volumes or Blueprint/C++ calls, and Epic recommends World Partition for UE5 projects.

| Concern | World Partition | Level Streaming (sublevels) |
| --- | --- | --- |
| Structure | One persistent level; cells generated from a runtime grid | Persistent level plus hand-authored streaming levels |
| Trigger | Distance from streaming sources within the loading range | Volumes, Blueprint/C++ calls, or World Composition |
| Collaboration | One File Per Actor avoids level-file contention | Sublevel `.umap` files remain shared units |
| Runtime toggles | Data Layers, Data Layer tracks, streaming source components | Level visibility and streaming calls |
| Best fit | Large shared open worlds and live-service maps | Small/mid maps, linear chunks, hand-tuned transitions |

**Choose World Partition when:**
- You are building a large open world, especially one shared by several people (One File Per Actor avoids level-file contention).
- You want distance-based streaming without hand-authoring sublevel boundaries.

**Choose traditional sublevels when:**
- The map is small or mid-sized, or streaming is organized as linear chunks with hand-tuned transitions.
- Streaming is not needed at all. Adding World Partition to small levels where streaming is not needed can add cost.

Related guides: [World Partition](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/world/world-partition/) · [Instancing & Large Worlds](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/world/instancing-large-worlds/)

## 7. MetaSounds vs. Sound Cues

MetaSound is Unreal Engine's high-performance sound-source system and the intended replacement for Sound Cues. You author a DSP graph that generates and processes audio.

| Aspect | Sound Cue | MetaSound |
| --- | --- | --- |
| Graph | Parameter/action graph evaluated at runtime | DSP flow graph compiled to a static C++ operator graph |
| Timing | Buffer-bound, not sample-accurate | Sample-accurate triggers and Wave concatenation |
| DSP | Fixed nodes; no arbitrary DSP | Full DSP node library and custom C++ nodes |
| Procedural audio | Limited | Native strength: synthesis, filters, envelopes, modulation |
| Reuse | Copy graphs per variation | Patches, nested graphs, presets, interfaces, pages |
| Runtime cost | Cue topology evaluated per play | Optimized operators, async rendering, by-reference data |
| Gameplay control | Cue nodes and parameters | Graph Inputs via Audio Component parameter interface |
| Modulation | Limited legacy support | Reads Audio Modulation parameter buses |
| Status in 5.9 | Legacy, supported for migration | Replacement and recommended default |

**Choose MetaSounds when:**
- You are creating new audio: synthesis, layered or randomized impacts, gameplay-driven ambience, music, or sample-accurate source events.
- You want reusable patches, presets, and Audio Modulation support.

**Choose Sound Cues when:**
- You are maintaining existing Sound Cue content. They remain supported for migration in 5.9.
- MetaSounds cover common Sound Cue features (random Waves, volume/pitch variation, attenuation, delays, branching), so new work can usually move to MetaSounds.

Related guides: [MetaSounds](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/metasounds/) · [Audio](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/audio/)

## 8. Substrate Materials vs. Legacy Material Shading Models

Substrate (formerly Strata) replaces the fixed shading-model and blend-mode suite with a modular, principled BSDF framework: materials describe one or more surface closures (slabs) and combine them with layering and mixing operators. The 5.9 documentation marks Substrate as **Beta**.

| Concern | Substrate | Legacy shading models |
| --- | --- | --- |
| Model | Modular BSDF slabs layered and mixed with operators | Fixed set of shading models and blend modes |
| Status in 5.9 | Beta; platform testing is incomplete (DX11 and Mac may have issues), Path Tracer support is Beta | Established default workflow |
| Existing materials | Legacy materials opened in a Substrate project stay untouched and compile to Substrate automatically | Unchanged |
| Conversion | **Convert to Substrate** is permanent; converted materials render black if Substrate is later disabled | No conversion needed |
| Cost | Blendable GBuffer targets 60 Hz performance parity with non-Substrate materials; Adaptive GBuffer increases shader cook time and runtime cost due to multi-closure encoding/decoding | Baseline cost |
| Setup | Enable `r.Substrate` under Project Settings; requires an editor restart | None |

**Choose Substrate when:**
- You need layered or mixed surfaces, such as coatings over other materials, that fixed shading models cannot express.
- You accept Beta status and can test on your target platforms, and you can use Blendable GBuffer if you need performance parity.

**Choose legacy shading models when:**
- You want the established workflow, or you target platforms where Substrate testing is incomplete.
- Your materials already look right with the standard shading models, and you do not need layered closures.

Related guides: [Materials & Substrate](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/materials/) · [UE 5.8 to 5.9 Upgrade Checklist](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/release/upgrade-5-8-to-5-9/)

## Where to go next

- [UE 5.9 Troubleshooting Matrix](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/troubleshooting-matrix/) — symptom → cause → fix lookup for common problems.
- [Guided Learning Paths](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/learning-paths/) — curated tracks through these guides.
- [UE 5.9 CVar & Console Command Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/cvar-console-finder/) — verified console variables for tuning each option.

## More Decision Guides & Interactive Tools

- **Runtime mesh generation (`UProceduralMeshComponent` vs `UDynamicMesh` / Geometry Script vs `UInstancedStaticMeshComponent`):** see [Procedural Mesh & Geometry Script](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/procedural-mesh-geometry-script/).
- **UMG layout, `BindWidget`, and Input Modes:** see [UMG GUI Mastery](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-gui-mastery/).
- **Plugins vs C++ modules vs Game Features:** see [Plugins, Modules & Modular C++ Architecture](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/plugins-modules-architecture/).
- **Macro specifiers & compiler/linker errors:** use the interactive [UE 5.9 Specifier Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/specifier-finder/) and [C++ / UHT / Linker Error Decoder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/cpp-error-decoder/).
