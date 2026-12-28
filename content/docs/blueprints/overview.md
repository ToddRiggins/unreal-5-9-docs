---
title: "Blueprints Overview & Editor"
description: "What Blueprints are, the Blueprint asset types, a tour of the Blueprint Editor, the build-compile-test workflow, and when to choose C++ instead."
section: blueprints
order: 1
level: Beginner
tags: [blueprints, visual-scripting, editor, workflow]
updated: "2026-12-17"
official:
  - title: "Overview of Blueprints Visual Scripting in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-blueprints-visual-scripting-in-unreal-engine?application_version=5.9"
  - title: "Types of Blueprints in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/types-of-blueprints-in-unreal-engine?application_version=5.9"
  - title: "Coding in Unreal Engine: Blueprint vs. C++"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/coding-in-unreal-engine-blueprint-vs-cplusplus?application_version=5.9"
  - title: "Blueprint Editor Cheat Sheet in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprint-editor-cheat-sheet-in-unreal-engine?application_version=5.9"
---

**Blueprints** are Unreal Engine's visual scripting language. You build gameplay by placing nodes in graphs and wiring them together: events, function calls, variables, math, and flow control. A Blueprint asset compiles into a real Unreal class (`UBlueprintGeneratedClass`), so a Blueprint actor behaves like any other actor in the engine: you can place instances in a level, spawn it at runtime, replicate it, or subclass it from C++.

Blueprints are not a toy layer. They use typed data (booleans, floats, strings, vectors, structs, enums, object references, arrays, sets, maps), support inheritance and interfaces, and can call any C++ function marked for Blueprint exposure — the fastest path from idea to playable behavior, and the usual choice for level logic, UI, prototyping, and designer-facing tuning.

The trade-off: Blueprints run through a virtual machine rather than native compiled code, and large graphs are harder to diff in source control than text files. Most projects mix them: C++ for core systems and performance-sensitive loops, Blueprints for composition, content glue, and iteration.

## Blueprint types at a glance

| Type | What it is | Typical use |
| --- | --- | --- |
| **Blueprint Class** | A reusable class asset: components + variables + graphs. The default "Blueprint" you create most often. | Enemies, pickups, doors, weapons, characters. |
| **Level Blueprint** | Per-level global event graph. Every level gets one automatically; you cannot create new ones from the editor. | Level-wide scripting, streaming control, Sequencer hooks. |
| **Widget Blueprint** | UMG user-interface asset with a Designer layout and a graph. | HUDs, menus, prompts, inventory screens. |
| **Animation Blueprint** | Animation graph with state machines and an Event Graph evaluated on the animation thread. | Character animation logic. |
| **Data-Only Blueprint** | A Blueprint Class with no new graphs or logic of its own: only inherited properties, components, and default values. Opens in a compact editor. | Variants of one parent class that differ only in settings, such as `BP_FastZombie` and `BP_TankZombie` from `BP_Zombie`; becomes a full Blueprint if you add logic. |
| **Blueprint Interface** | A contract of function signatures (names, inputs, and outputs) with no implementation, variables, or components. | Letting unrelated Blueprints call each other ("Interact", "Take Damage") without casting to a specific class. |
| **Blueprint Function Library** | A collection of static, stateless functions callable from any Blueprint without creating an object instance. | Reusable helpers such as custom math, string formatting, or save-game utilities. |
| **Blueprint Macro Library** | Reusable node graphs (macros) that are copied and expanded inline wherever they are called during compilation; supports latent nodes such as **Delay**, multiple execution inputs/outputs, and wildcard pins. | Small reusable flow-control blocks shared across Blueprints; changes apply when referencing Blueprints recompile. |
| **Editor Utility Blueprint (Blutility)** | An editor-only Blueprint that runs tools inside the Unreal Editor and is not included in a packaged game. | Automating level-design tasks, batch-renaming assets, custom editor buttons and windows. |
| **Specialized Domain Blueprints** | Subclasses of the Blueprint Class tailored to one engine system, each with its own editor and graph types: **Animation Blueprints** (state machines and pose blending), **Widget Blueprints** (UMG user interfaces), and **Control Rig Blueprints** (procedural character rigging and animation control). | Animation logic, HUDs and menus, rigs for characters and props. |

Animation, Widget, and Control Rig Blueprints are covered in [Animation Blueprints](doc:animation/animation-blueprints), [UMG & Slate](doc:audio-ui/umg-slate), and [Control Rig, MetaHuman & GaiA](doc:animation/control-rig-metahuman). If you are unsure between a **Blueprint Class** and a **Macro Library**, ask whether there will be multiple instances with their own state. If yes, make a Blueprint Class; stateless helpers belong in a library.

## Touring the Blueprint Editor

Double-click any Blueprint asset in the Content Browser to open the Blueprint Editor: graph and viewport in the middle, authoring panels on the left, properties and messages on the right.

![Blueprint Editor layout for BP_JumpPad showing the Components panel, My Blueprint panel, Construction Script graph, and the Compile toolbar](media/blueprint-02.png "Blueprint Editor: Components (top left), My Blueprint (bottom left), the graph tabs, and the toolbar with Compile and Class Defaults.")

### Components and Viewport

The **Components** panel lists what the Blueprint is made of: collision shapes, meshes, lights, particle systems, cameras, movement components, and audio. Select a component to edit its properties in **Details**, or select it in the Viewport and transform it with the standard tools. Components attached to the root move together.

![BP_JumpPad components and viewport: platform mesh, point light, and particle effect](media/blueprint-03.png "BP_JumpPad's Components panel and Viewport: a platform, a point light, and a Niagara particle system.")

A Blueprint containing only components and no script is still useful: it becomes a reusable level object you can edit or swap in one place.

### My Blueprint, Details, and Compiler Results

- **My Blueprint** organizes **Graphs**, **Functions**, **Macros**, **Variables**, **Components**, and **Event Dispatchers**. The **+ Add** button creates new variables, functions, dispatchers, and more. Variables with an open **eye** icon are public and editable per instance in the level.
- **Details** shows the properties of the selected component, or **Class Defaults** when you click the toolbar's Class Defaults button. Defaults apply to every instance unless overridden.
- **Compiler Results** lists compile errors and warnings after a compile. Unfixed errors block the Blueprint from running.

### Graphs: Event Graph and Construction Script

The tab row above the graph holds **Viewport**, **EventGraph**, **Construction Script**, and a tab for every function or macro you add.

- **Event Graph** reacts to gameplay events: `Event BeginPlay`, `Event Tick`, overlaps, input, custom events, and network RPCs. Each event node starts an execution chain that runs only when that event fires.
- **Construction Script** runs when an actor spawns (editor or runtime) and re-runs in the editor whenever you move the actor or change a property. It configures components per instance — sizing a fence to bridge a gap or coloring lights and particles.

```blueprint
{
  "id": "event-graph-anatomy",
  "graph": "Event Graph",
  "gapX": 70,
  "rowGap": 84,
  "title": "Event Graph anatomy: Event BeginPlay drives a Print String function call whose In String comes from the pure Get Display Name node reading Self",
  "caption": "Event Graph anatomy: the red event starts an execution chain (white wires), the blue function runs when its exec pin fires, and the green pure node has no exec pins — it computes Get Display Name on demand and feeds the string (magenta wire) into Print String.",
  "nodes": [
    {"id":"ev","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"self","type":"variable","title":"Self","col":0,"row":1,"outputs":["object"]},
    {"id":"name","type":"pure","title":"Get Display Name","subtitle":"Target is Kismet System Library","col":1,"row":1,"inputs":["object:Object"],"outputs":["string:Return Value"]},
    {"id":"print","type":"function","title":"Print String","subtitle":"Target is Kismet System Library","col":2,"row":0,"inputs":["exec","string:In String","bool:Print to Screen=true","bool:Print to Log=true","float:Duration=2.0"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> print",
    "self.out -> name.object",
    "name.returnvalue -> print.instring"
  ],
  "comments": [
    {"title":"1 · Event: starts the chain","nodes":["ev"],"color":"#d14b4b"},
    {"title":"2 · Pure node: no exec pins","nodes":["self","name"],"color":"#3fa35f"},
    {"title":"3 · Function call: runs when exec fires","nodes":["print"],"color":"#3d86c6"}
  ]
}
```

```blueprint
{
  "id": "construction-script",
  "graph": "Construction Script",
  "gapX": 70,
  "title": "Construction Script pushing the instance-editable Color Target variable into the PointLight component with Set Light Color",
  "caption": "A typical Construction Script: whenever a placed instance is spawned, moved, or edited, it pushes the Instance Editable Color Target (Linear Color struct, blue wire) into the PointLight component, so each placed actor previews its own color in the editor.",
  "nodes": [
    {"id":"cs","type":"entry","title":"Construction Script","col":0,"outputs":["exec"]},
    {"id":"pl","type":"variable","title":"PointLight","col":1,"dy":80,"outputs":["object"]},
    {"id":"ct","type":"variable","title":"Color Target","col":1,"outputs":["struct"]},
    {"id":"set","type":"function","title":"Set Light Color","subtitle":"Target is Light Component","col":2,"inputs":["exec","object:Target","struct:New Light Color","bool:b SRGB=true"],"outputs":["exec"]}
  ],
  "links": [
    "cs -> set",
    "pl.out -> set.target",
    "ct.out -> set.newlightcolor"
  ]
}
```

### Toolbar and shortcuts

The toolbar's **Compile** button validates the Blueprint and generates its class; **Save** writes the asset; **Class Defaults** opens class-level properties; **Browse** locates the asset. These shortcuts from the official Blueprint Editor Cheat Sheet are worth memorizing:

| Action | Shortcut |
| --- | --- |
| Compile Blueprint | <kbd>F7</kbd> |
| Save Blueprint / Find in Content Browser | <kbd>Ctrl</kbd>+<kbd>S</kbd> / <kbd>Ctrl</kbd>+<kbd>B</kbd> |
| Find in this Blueprint / in any Blueprint | <kbd>Ctrl</kbd>+<kbd>F</kbd> / <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> |
| Zoom to fit selection / go to parent graph / child graph | <kbd>Home</kbd> / <kbd>PageUp</kbd> / <kbd>PageDn</kbd> |
| Toggle breakpoint / clear all breakpoints | <kbd>F9</kbd> / <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F9</kbd> |
| Comment box around selection | <kbd>C</kbd> |
| Branch / Sequence / Delay / Gate | <kbd>B</kbd> / <kbd>S</kbd> / <kbd>D</kbd> / <kbd>G</kbd> + <kbd>LMB</kbd> |
| For-Each Loop / Do Once / Do N Times / MultiGate / BeginPlay | <kbd>F</kbd> / <kbd>O</kbd> / <kbd>N</kbd> / <kbd>M</kbd> / <kbd>P</kbd> + <kbd>LMB</kbd> |
| Break all connections on a pin | <kbd>Alt</kbd>+<kbd>LMB</kbd> on the pin |
| Get / Set a variable from My Blueprint | <kbd>Ctrl</kbd>+drag / <kbd>Alt</kbd>+drag into the graph |

Pan with right-click drag, zoom with the mouse wheel, and double-click a function or event node to jump to its graph.

## Workflow: from blank asset to working actor

:::steps
1. **Create the asset.** Content Browser **+ Add → Blueprint Class**, pick a parent (`Actor`, `Pawn`, `Character`, `ActorComponent`), and name it with a `BP_` prefix.
2. **Build the components.** In the Viewport tab use **Add** to attach meshes, collision, lights, and movement — `BP_JumpPad` has a platform, point light, Niagara system, and collision.
3. **Define variables.** **My Blueprint → + Add → Variable**; pick a type, set defaults, and use the **eye** for Instance Editable.
4. **Add behavior.** Event Graph for reactions (overlap, BeginPlay, input, timers); functions for reusable steps; Construction Script for per-instance setup.
5. **Compile, save, and place.** Press <kbd>F7</kbd>, fix Compiler Results, drag the asset into a level, and override editable variables per instance in Details.
6. **Test in PIE.** Press Play and verify both normal and failure paths.
:::

![BP_JumpPad blueprint asset in the Content Browser](media/blueprint-01.png "BP_JumpPad in the Content Browser: a Blueprint Class that can be dropped into any level.")

`BP_JumpPad` is a compact example of the whole workflow: an overlap event fires, the graph casts the other actor to a character, and it writes an upward velocity (0, 0, 800 cm/s) into the character's movement component.

![BP_JumpPad EventGraph: Event ActorBeginOverlap, Cast To Character, and Set Velocity Z=800](media/blueprint-07.png "BP_JumpPad's Event Graph: on overlap, cast to a character and apply an upward velocity of 800 cm/s.")

## Compile, save, and debug basics

**Compile** translates graphs into Blueprint bytecode and refreshes the class — a validation step, not packaging. Common failures: unconnected function returns, pin type mismatches, references to deleted components, and interfaces or variables other graphs depend on.

**Debugging** uses the same graph:

- Select a node and press <kbd>F9</kbd> to set a **breakpoint**; start PIE and execution pauses when the node runs.
- While paused, the debug toolbar offers **Continue**, **Step**, **Step Over**, and **Step Out**; values appear on the active node and in the **Blueprint Debugger** panel.
- Use **Watch** values and Print String while prototyping, then remove them or switch to logs.
- <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F9</kbd> clears all breakpoints.

## Blueprint or C++?

![BP_JumpPad editable variables visible in the My Blueprint panel](media/blueprint-13.png "Variables with open eye icons are editable and public; Velocity and Color Target can be tweaked per instance.")

Blueprints and C++ are not competing languages. They are two layers of the same object-oriented class hierarchy, connected by Unreal's reflection system: a Blueprint class can inherit from a C++ class, and C++ can call into Blueprint through exposed functions and events.

| Feature | C++ layer | Blueprint layer |
| --- | --- | --- |
| **Execution** | Compiles to native CPU machine code | Compiles to bytecode run by Unreal's Blueprint Virtual Machine |
| **Performance** | Native speed; the choice for heavy math, large arrays and loops, and multi-threaded work | Extra overhead per node and function call; negligible for event-driven gameplay, costly in large per-frame loops or on Tick |
| **Engine access** | Full access to engine systems, physics, rendering, networking, and third-party libraries | Limited to the classes, functions, and properties exposed through reflection |
| **Iteration & assets** | Slower compiles and editor restarts; avoid hard-coding asset paths | Fast compiles; ideal for referencing meshes, sounds, VFX, timelines, and tuning values |
| **Designer accessibility** | Lower; requires code access and a compiler toolchain | High; graphs and Class Defaults are approachable for designers and artists |
| **Large systems & refactoring** | Strong typing, IDE tooling, and code review | Harder to search and enforce patterns across many large graphs |
| **Version control** | Plain-text `.h` / `.cpp` files with text diffs and merges | Binary `.uasset` files that cannot be text-merged easily; use locking |

### The standard C++ / Blueprint hybrid architecture

Production projects usually combine the two in one direction: Blueprints inherit from C++, not the other way around.

:::steps
1. **Build the base class in C++.** Write core systems, data structures, heavy calculations, and multiplayer replication in C++, for example `AMyCharacter` or `UInventoryComponent`.
2. **Expose hooks through reflection macros.** Use `UPROPERTY(EditAnywhere, BlueprintReadWrite)` for tuning values, `UFUNCTION(BlueprintCallable)` for functions Blueprints can call, and `UFUNCTION(BlueprintImplementableEvent)` so C++ can trigger visual or audio reactions implemented in Blueprint.
3. **Extend it with a child Blueprint.** Create a Blueprint subclass such as `BP_MyCharacter` that inherits from your C++ class, then assign meshes and animations, hook up particles and sounds, and tune gameplay feel visually.
:::

The diagram below shows step 3 from inside the child Blueprint: it reacts to a `BlueprintImplementableEvent` hook, reads an exposed `UPROPERTY`, and calls a `BlueprintCallable` C++ function.

```blueprint
{
  "id": "child-of-cpp",
  "graph": "Event Graph",
  "gapX": 64,
  "rowGap": 70,
  "title": "BP_MyCharacter, a Blueprint child of the C++ class AMyCharacter: Event BeginPlay calls the BlueprintCallable C++ function Initialize Loadout, then sets the character movement's Max Walk Speed from the exposed Move Speed tuning value; the BlueprintImplementableEvent On Health Depleted fires from C++ and plays a death sound and spawns a death effect",
  "caption": "Inside a child Blueprint of a C++ base class. Event BeginPlay calls Initialize Loadout, a function the C++ parent marks UFUNCTION(BlueprintCallable), then applies Move Speed, a tuning value exposed with UPROPERTY(EditAnywhere, BlueprintReadWrite), to the character movement's Max Walk Speed. When the C++ parent calls the UFUNCTION(BlueprintImplementableEvent) On Health Depleted, the child Blueprint runs the visual and audio reaction. The names are illustrative.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"init","type":"function","title":"Initialize Loadout","subtitle":"Target is MyCharacter","col":1,"row":0,"inputs":["exec","object:Target=self"],"outputs":["exec"]},
    {"id":"ev","type":"event","title":"Event On Health Depleted","subtitle":"BlueprintImplementableEvent","col":0,"row":1,"outputs":["exec"]},
    {"id":"snd","type":"function","title":"Play Sound 2D","subtitle":"Target is Gameplay Statics","col":1,"row":1,"inputs":["exec","object:Sound=S_Death","float:Volume Multiplier=1.0"],"outputs":["exec"]},
    {"id":"fx","type":"function","title":"Spawn Emitter at Location","subtitle":"Target is Gameplay Statics","col":3,"row":1,"inputs":["exec","object:Emitter Template=P_Death","vector:Location","rotator:Rotation","vector:Scale=X 1.0 Y 1.0 Z 1.0","bool:Auto Destroy=true"],"outputs":["exec","object:Return Value"]},
    {"id":"cm","type":"variable","title":"Character Movement","col":1,"row":0,"dy":0,"outputs":["object"]},
    {"id":"spd","type":"variable","title":"Move Speed","col":1,"row":0,"dy":40,"outputs":["float"]},
    {"id":"smw","type":"set","col":2,"row":0,"inputs":["exec","object:Target","float:Max Walk Speed"],"outputs":["exec","float"]}
  ],
  "links": [
    "bp -> init",
    "init -> smw",
    "cm.out -> smw.target",
    "spd.out -> smw.maxwalkspeed",
    "ev -> snd",
    "snd -> fx"
  ]
}
```

To move logic the other way, from an existing Blueprint into C++, see [Migrating Logic from Blueprint to C++](doc:cpp/reflection-and-macros#migrating-logic-from-blueprint-to-c). Interfaces that keep C++ and Blueprint systems decoupled are covered in [Delegates, Interfaces & Subsystems](doc:cpp/delegates-interfaces) and [Hands-On: A Reusable Interaction System](doc:blueprints/hands-on-interaction).

```blueprint
{
  "id": "cpp-exposure",
  "graph": "Event Graph",
  "gapX": 76,
  "rowGap": 92,
  "title": "C++ functions surfaced in Blueprint: a BlueprintImplementableEvent event, a BlueprintCallable Apply Damage node, and a BlueprintPure Get Health Percent node feeding a Branch",
  "caption": "How C++ shows up in a graph: a UFUNCTION(BlueprintImplementableEvent) becomes a red event you implement, UFUNCTION(BlueprintCallable) becomes a blue node with exec pins, and UFUNCTION(BlueprintPure) becomes a green node with no exec pins. Here, a hypothetical C++ Health Component exposes Apply Damage and Get Health Percent.",
  "nodes": [
    {"id":"ev","type":"event","title":"Event On Hit By Projectile","col":0,"row":0,"outputs":["exec","float:Damage"],"minW":300},
    {"id":"hc","type":"variable","title":"Health Component","col":0,"row":1,"outputs":["object"]},
    {"id":"apply","type":"function","title":"Apply Damage","subtitle":"Target is Health Component","col":1,"row":0,"inputs":["exec","object:Target","float:Amount"],"outputs":["exec"]},
    {"id":"pct","type":"pure","title":"Get Health Percent","subtitle":"Target is Health Component","col":1,"row":1,"inputs":["object:Target"],"outputs":["float:Return Value"]},
    {"id":"lte","type":"math","title":"<=","col":2,"row":1,"inputs":["float","float=0.0"],"outputs":["bool"]},
    {"id":"br","type":"flow","title":"Branch","col":3,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]}
  ],
  "links": [
    "ev -> apply",
    "ev.damage -> apply.amount",
    "hc.out -> apply.target",
    "hc.out -> pct.target",
    "pct.returnvalue -> lte.in",
    "lte.out -> br.condition",
    "apply -> br"
  ],
  "comments": [
    {"title":"UFUNCTION(BlueprintImplementableEvent)","nodes":["ev"],"color":"#d14b4b"},
    {"title":"UFUNCTION(BlueprintCallable)","nodes":["apply"],"color":"#3d86c6"},
    {"title":"UFUNCTION(BlueprintPure)","nodes":["pct"],"color":"#3fa35f"}
  ]
}
```

![BP_JumpPad variables overridden on a placed instance in the level editor](media/blueprint-14.png "Per-instance overrides in the Level Editor: the placed Jump Pad's Velocity is changed to 0, 0, 800 without editing the Blueprint asset.")

The productive pattern is a **C++ base with Blueprint children**: programmers mark functions `UFUNCTION(BlueprintCallable)`, expose tuning values with `UPROPERTY(EditAnywhere, BlueprintReadWrite)`, and provide `BlueprintImplementableEvent` hooks; designers create Blueprint subclasses for concrete actors, effects, and UI. See [C++ Getting Started](doc:cpp/getting-started) and [Reflection: UCLASS, UPROPERTY, UFUNCTION & UHT](doc:cpp/reflection-and-macros).

## A note on Unreal Engine 6

Epic has announced that Unreal Engine 6 will not include Blueprints or the Actor-based Gameplay Framework; it moves to Verse and Scene Graph instead. Unreal Engine 5.9 is the current UE5 line and this manual targets 5.9. Keep gameplay logic in small Blueprints and components, avoid sprawling Level Blueprints, and keep core rules in portable, data-driven systems. This manual does not cover Verse or UE6.

## Next steps

- [Blueprint Language Fundamentals](doc:blueprints/language-fundamentals) — wires, variables, flow control, casting, interfaces, and dispatchers.
- [Hands-On: Build a HUD with UMG & Blueprints](doc:blueprints/hands-on-hud) — put Widget Blueprints to work.
- [Using C++ and Blueprints Together (Hybrid Workflow)](doc:cpp/cpp-and-blueprints-together) — practical C++ base → Blueprint child patterns, two-way calls, UMG `BindWidget`, and Core Redirects.
- [How C++ & Blueprints Compile Into a Build](doc:build/how-cpp-and-blueprints-compile) — how Blueprint graphs compile into VM bytecode, get stripped during cooking, and call into native C++.
- [Play In Editor, Simulation & Debugging](doc:editor/play-in-editor) — the testing workflow referenced above.
