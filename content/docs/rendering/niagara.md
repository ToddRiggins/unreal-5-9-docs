---
title: "Niagara Visual Effects"
description: "Unreal Engine 5.9 Niagara VFX: systems, emitters, modules, renderers, parameters, events and data channels, Scratch Pad HLSL, CPU vs GPU simulation, optimization, and Gaussian Splat integration."
section: rendering
order: 6
level: Intermediate
tags: [niagara, vfx, particles, gpu-simulation, hlsl, gaussian-splats, 5.9]
updated: "2026-12-21"
official:
  - title: "Overview of Niagara Effects for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-niagara-effects-for-unreal-engine?application_version=5.9"
  - title: "Scalability and Best Practices for Niagara"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/scalability-and-best-practices-for-niagara?application_version=5.9"
  - title: "System and Emitter Module Reference for Niagara Effects"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/system-and-emitter-module-reference-for-niagara-effects-in-unreal-engine?application_version=5.9"
  - title: "Niagara Data Channels Overview"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/niagara-data-channels-overview?application_version=5.9"
  - title: "Gaussian Splats and Niagara in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/gaussian-splats-and-niagara-in-unreal-engine?application_version=5.9"
---

Niagara is Unreal Engine's visual effects system. Effects are **systems** containing one or more **emitters**, and each emitter is a stack of **modules** that spawn, initialize, simulate, and render particles. Modules compile from HLSL or are authored visually, and the same scripts run on CPU or GPU. In 5.9, Niagara also gains Gaussian Splat rendering and data-interface support alongside sprites, meshes, ribbons, and lights.

## Core hierarchy

| Level | Asset / class | What it is |
| --- | --- | --- |
| **System** | `UNiagaraSystem` | Whole effect: emitters, system-level parameters, system spawn/update behavior |
| **Emitter** | `UNiagaraEmitter` | Spawns and simulates particles: stack groups, properties, simulation target, renderers |
| **Module** | Niagara script / Scratch Pad | Reusable math or behavior added to a stack group, processed top to bottom |
| **Renderer** | Renderer properties | Draws particle data: Sprite, Mesh, Ribbon, Light, Decal, Component, Volume, or Splat |
| **Parameter** | Primitive, Enum, Struct, Data Interface | Data shared across system, emitter, or particles, or exposed as user parameters |

**Stack groups** execute in order: **System Spawn**, **System Update**, **Emitter Spawn**, **Emitter Update**, **Particle Spawn**, **Particle Update**, **Event Handler**, and **Render**. Execution states are **Active** (simulates and spawns), **Inactive** (no spawning), **InactiveClear** (destroys particles then goes inactive), and **Complete** (no simulation or rendering).

## Templates and quick-start workflow

The **Niagara Asset Browser** shows project systems and emitters filterable by tags, with CPU/GPU info. The System Wizard creates systems from selected emitters, a template, an existing system copy, or empty.

:::steps
1. In the Content Browser, right-click **FX > Niagara System**, or use Create and pick **Niagara System**. Choose a template or **Create Empty Niagara System**.
2. Name it `NS_Explosion` and open it. In System Overview, right-click **Add minimal emitter**, or click **+** next to Emitters and choose a template or existing emitter.
3. Select the emitter and set **Emitter Properties**: **Sim Target** (`CPUSim` or `GPUCompute Sim`), Local or World space, bounds (GPU requires Fixed), spawn rate/bursts, and lifetime.
4. Add modules with **+** next to each stack group: for example **Spawn Burst Instantaneous** or **Spawn Rate** (Emitter Update), **Initialize Particle** (Particle Spawn), and **Gravity**, **Scale Color**, or **Scale Sprite Size** (Particle Update).
5. Under **Render**, add or keep a renderer, assign a material, and configure bindings. Delete the default Sprite Renderer if you use Mesh or Splat.
6. Expose controls in **User Parameters**, link module inputs, compile, and save.
7. Drag the system into the level and override user parameters on the placed Niagara actor.
:::

## Emitter properties and modules

Important emitter properties include **Sim Target** (`CPUSim` or `GPUCompute Sim`), local versus world space, **Calculate Bounds Mode** (Fixed vs Dynamic; GPU emitters cannot use dynamic bounds), spawn count, lifetime, looping, and scalability settings. Emitter-level inheritance lets a system override an emitter's modules while leaving the parent asset intact.

Common modules by purpose:

| Purpose | Common modules | Group |
| --- | --- | --- |
| **Spawning** | Spawn Rate, Spawn Burst Instantaneous (with Loop Count Limit), Spawn Per Unit | Emitter Update |
| **Initialization** | Initialize Particle, Initialize Particle Attributes, Set Parameter | Particle Spawn |
| **Forces and motion** | Gravity Force, Add Velocity, Curl Noise Force, Point Attraction, Drag | Particle Update |
| **Appearance over life** | Scale Color, Scale Sprite Size, Scale Mesh Size, Color | Particle Update |
| **Rendering** | Renderer items under Render (not modules) | Render |

Modules accumulate into a temporary namespace and stack in order; any module writing the same particle attribute affects modules below it. **Dynamic Inputs** drive one module input with a small graph without creating a module; **micro expressions** turn inline values into HLSL snippets. **Particle State** modules (such as lifetime) live in particle groups.

```blueprint
{
  "id": "stack",
  "graph": "Niagara Emitter",
  "gapX": 46,
  "title": "Niagara emitter stack in execution order: Emitter Update (Emitter State, Spawn Rate), Particle Spawn (Initialize Particle, Shape Location, Add Velocity), Particle Update (Particle State, Gravity Force, Drag, Scale Color, Solve Forces and Velocity), and Render (Sprite Renderer)",
  "caption": "Stack groups run left to right, and modules run top to bottom within each group. Emitter Update spawns particles. Particle Spawn runs once per new particle; Particle Update runs every frame for each living particle. Force modules such as Gravity Force and Drag only accumulate forces; Solve Forces and Velocity, kept below them, applies those forces to velocity and position. Renderers then draw the result.",
  "nodes": [
    {"id":"eu","type":"stack","color":["#b8452e","#7d2e1f"],"title":"Emitter Update","subtitle":"every frame, per emitter","col":0,"inputs":["label:Emitter State","label:Spawn Rate"],"outputs":["order:"]},
    {"id":"ps","type":"stack","color":["#2f8a4e","#1e5a33"],"title":"Particle Spawn","subtitle":"once, per new particle","col":1,"inputs":["order:","label:Initialize Particle","label:Shape Location","label:Add Velocity"],"outputs":["order:"]},
    {"id":"pu","type":"stack","color":["#2f8a4e","#1e5a33"],"title":"Particle Update","subtitle":"every frame, per particle","col":2,"inputs":["order:","label:Particle State","label:Gravity Force","label:Drag","label:Scale Color","label:Solve Forces and Velocity"],"outputs":["order:"]},
    {"id":"re","type":"stack","color":["#8c2f3d","#5c1f28"],"title":"Render","subtitle":"renderers, not modules","col":3,"inputs":["order:","label:Sprite Renderer"]}
  ],
  "links": [
    "eu.out -> ps.in",
    "ps.out -> pu.in",
    "pu.out -> re.in"
  ]
}
```

## Renderers

- **Sprite Renderer** — camera-facing sprites with a material; the default for smoke, fire, sparks, and glow.
- **Mesh Renderer** — particles as static meshes, with a mesh array and mesh index binding; useful for debris, leaves, and props.
- **Ribbon Renderer** — connects particles into trails and streaks (tracers, energy beams).
- **Light Renderer** — particles emit light; often paired with a Sprite or Mesh Renderer in the same emitter.
- **Other renderers** — Decal, Component, Volume, and the experimental **Splat Renderer** from the Gaussian Splat plugin.

A single emitter can carry multiple renderers; this is usually cheaper than adding another emitter.

## Parameters, Scratch Pad modules, and HLSL

Parameter types are **Primitive** (numbers, vectors, colors), **Enum**, **Struct**, and **Data Interface** (external data such as skeletal meshes, audio, collision, or splat assets). Parameters live in namespaces such as `System.*`, `Emitter.*`, `Particles.*`, and `User.*`.

- **User parameters** appear on placed actors and in Blueprint/C++, so one system can be reused with different colors, sizes, or assets.
- **Scratch Pad modules** are custom modules stored in a system or emitter. Create one with **Add (+) > New Scratch Pad Module**. It contains a **Map Get** node and a **Map Set** node: add module inputs and particle attributes on Map Get, build the math, and write attributes such as `Particles.Position`, `Particles.Scale`, `Particles.Color`, or `Particles.MeshOrientation` on Map Set.
- **HLSL** — module graphs compile to HLSL; **CustomHLSL** writes expressions inline, and modules can be opened to inspect their math. Reuse existing modules and Dynamic Inputs first.

## Events and data channels

**Events** communicate between particles, emitters, and systems. One emitter generates an event with a payload struct; another emitter's **Event Handler** listens and runs a separate execution stack. Events can target one particle by ID, every particle in a system, or spawn particles. Events add overhead; within one system, an attribute reader data interface is usually faster.

**Data channels** (`UNiagaraDataChannel`, `UNiagaraDataChannelAsset`, with Reader/Writer data interfaces) provide a shared data stream between game code and Niagara Systems — or between different Niagara Systems. A primary optimization pattern is replacing many individually spawned burst effects (such as rapid weapon impacts) with a single shared continuous simulation fed through a Data Channel.

Setting up a Niagara Data Channel involves three pieces:

- **Niagara Data Channel Asset** — defines the data channel type (for example **Islands**, where you configure **initial and max island extents** and **island pool size**), the payload **channel variables** (primitives like Float or Vector 4, enumerators such as collision channel, physical surface, or Niagara Execution State, plus Chaos destruction and Niagara collision event types), and the list of Niagara Systems spawned within island bounds when events arrive.
- **Niagara System (continuous listener)** — one listener system spawns per island. Configure it with **Infinite Loop Behavior** so it stays active while events are arriving, add a **Complete if Unused** module so it destroys itself after a period without events (allowing the data channel to clean up the island), and add two **Scratchpad** modules on the emitter: one to read payload data from the Data Channel and one to spawn particles from what was read.
- **Blueprint (or C++) writer** — writes directly into the Niagara Data Channel and populates the payload variables when gameplay events occur.

## Blueprint and C++

:::tabs
:::tab Blueprint
- **Spawn System at Location** or **Spawn System Attached** (Niagara Function Library) creates a `UNiagaraComponent` from a Niagara System asset; enable pooling for frequently spawned effects.
- **Set Niagara Variable (Float / Vector / Color / Object)** updates a named parameter on the component; user parameters use their full name such as `User.Intensity`.
- **Activate**, **Deactivate**, **SetPaused**, and **SetAsset** control an existing component.
:::
:::tab C++
```cpp
#include "NiagaraFunctionLibrary.h"
#include "NiagaraComponent.h"
#include "NiagaraSystem.h"

// ExplosionSystem is a UNiagaraSystem* UPROPERTY on the actor.
UNiagaraComponent* FX = UNiagaraFunctionLibrary::SpawnSystemAtLocation(
    GetWorld(), ExplosionSystem, GetActorLocation());

if (FX)
{
    FX->SetNiagaraVariableFloat(TEXT("User.Intensity"), 2.0f);
}
```
:::
:::

The C++ example uses `UNiagaraFunctionLibrary::SpawnSystemAtLocation(const UObject* WorldContextObject, UNiagaraSystem* SystemTemplate, FVector Location, ...)`. `UNiagaraComponent::SetNiagaraVariableFloat(const FString&, float)` and `SetVariableFloat(FName, float)` are both available in 5.9. Add `"Niagara"` to `PublicDependencyModuleNames` in your Build.cs, and include the Niagara plugin if your project has it disabled.

```blueprint
{
  "id": "spawn",
  "graph": "Event Graph",
  "gapX": 50,
  "rowGap": 60,
  "title": "Explode custom event calls Spawn System at Location with NS_Explosion at the actor's location, then Set Niagara Variable (Float) sets User.Intensity to 5.0 on the returned Niagara component",
  "caption": "Spawn System at Location returns the Niagara Component, so you can set user parameters on it right away. Use the full name, User.Intensity, and the parameter must exist under User Parameters in the system. For frequently spawned effects, set Pooling Method to Auto Release.",
  "nodes": [
    {"id":"ev","type":"event","title":"Explode","subtitle":"Custom Event","col":0,"row":0,"outputs":["exec"]},
    {"id":"loc","type":"pure","title":"Get Actor Location","subtitle":"Target is Actor","col":0,"row":0,"dy":30,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"sp","type":"function","title":"Spawn System at Location","subtitle":"Target is Niagara Function Library","col":1,"row":0,"inputs":["exec","object:System Template=NS_Explosion","vector:Location","rotator:Rotation","vector:Scale=X 1.0 Y 1.0 Z 1.0","bool:Auto Destroy=true","bool:Auto Activate=true","enum:Pooling Method=None"],"outputs":["exec","object:Return Value"]},
    {"id":"sv","type":"function","title":"Set Niagara Variable (Float)","subtitle":"Target is Niagara Component","col":2,"row":0,"inputs":["exec","object:Target","string:In Variable Name=User.Intensity","float:In Value=5.0"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> sp",
    "loc.returnvalue -> sp.location",
    "sp -> sv",
    "sp.returnvalue -> sv.target"
  ]
}
```

## CPU vs GPU simulation

**Sim Target** controls where Particle Spawn, Particle Update, and Simulation Stages execute. System and Emitter scripts always run on the CPU so they can interact with the game thread.

| | CPUSim | GPUCompute Sim |
| --- | --- | --- |
| Where particles run | CPU (Niagara VM, SIMD-friendly) | GPU compute shaders |
| Particle counts | Good for small counts; cost grows fast | Hundreds of thousands or more |
| Platform support | All platforms | Requires compute support; can be disabled per platform/device |
| Bounds | Fixed or Dynamic | Fixed only |
| Granularity | Fine per particle | Chunky; one particle can cost like a batch of ~64 |

A GPU-bound project or memory-limited mobile target may prefer CPU sims; a CPU-bound desktop may benefit from moving even small sims to the GPU. Validate on target hardware. Maxima: **1,000,000 particles per CPU emitter**, **2,000,000 spawned per frame by a GPU emitter**, and **4,194,304 splats per emitter** from the Splat Renderer.

## Performance and optimization

- **Scale with Effect Types.** Assign one to every system so scalability and per-platform overrides can cull effects, scale spawn counts, or disable emitters and costly renderers.
- **Reduce system instances.** Niagara batches ticks of the same system, but each instance adds game-thread work. Cull aggressively, pool spawns, or add particles to an existing system. Prime pools to avoid hitches.
- **Reduce emitter count.** Consolidate with Spawn Index, multiple renderers, and mesh arrays; every emitter has fixed VM overhead even with GPU particles.
- **Use fixed bounds.** Cheaper than dynamic bounds and required for GPU emitters. Dynamic bounds CVars: `fx.Niagara.EmitterBounds.DynamicSnapValue`, `DynamicExpandMultiplier`, `FixedExpandMultiplier`.
- **Avoid warmup** (causes hitches) and **spread large bursts** across frames.
- **Mesh hygiene.** Remove collisions, disable Cast Shadow if unneeded, zero distance field resolution, and strip unused UV channels.
- **Move work up the stack**, avoid duplicate Data Interfaces, and disable **Require Current Frame Data** when last frame's data is acceptable.
- **Avoid events when a reader works**, and avoid sorting unless needed; sorting adds GPU cost and memory. CVars: `Niagara.GPUSorting.CPUToGPUThreshold`, `Niagara.GPUCulling.CPUToGPUThreshold`.
- **Profile** with the Niagara Debugger, `stat gpu`, and Unreal Insights to separate simulation and render cost.

## Niagara and Gaussian Splats in 5.9

The experimental Gaussian Splat plugin adds three Niagara features:

- **Splat Renderer** — draws particles as soft 3D Gaussians with flat color; CPU and GPU sims; no materials; no view-dependent color; no LOD. Default bindings: `Particles.Position`, `Particles.Scale` (standard deviation, not radius), `Particles.MeshOrientation`, `Particles.Color`. Settings include Splat Scale, Opacity Scale, and tone-curve inversion.
- **Gaussian Splat Reader** — reads splat positions, rotations, scales, opacities, SH coefficients, bounds, and view-dependent colors from a splat asset on CPU or GPU; reads only the finest LOD the asset loads.
- **Gaussian Splat Writer** — holds and draws splats written by a GPU simulation without particles; Set functions are GPU-only, Clear is CPU-only; up to 4,194,304 splats, SH degree 0–3.

Typical effects render an emitter as splats, morph between two splat assets in a Scratch Pad module, or blow a splat into a vortex and reassemble it. Each splat is a particle, so spawn a subset for large assets and test at the lowest scalability level you target.

## Pitfalls checklist

- GPU particles disappearing? Set **Fixed Bounds** large enough; GPU emitters cannot compute bounds dynamically.
- Effect only works on your PC? GPU sims need compute support; ship a CPU variant or enable the GPU emitter per platform in scalability settings.
- Hitches when spawning? Pool the component, split bursts, and avoid warmup.
- Performance drops with many instances? Use an Effect Type, cull instances, and consolidate emitters.
- 5.9 community reports mention a Sequencer FX System Toggle Track issue; verify in your build.

## Where to go next

- [Gaussian Splats in 5.9](doc:rendering/gaussian-splats) — asset import, rendering behavior, and Niagara limits for splats.
- [Materials & Substrate](doc:rendering/materials) — sprite, mesh, and ribbon materials for Niagara renderers.
- [How Unreal Engine 5.9 Renders a Frame](doc:rendering/overview) — where particle simulation and rendering fit in the frame.
