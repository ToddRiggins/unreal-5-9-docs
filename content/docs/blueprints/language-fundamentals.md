---
title: "Blueprint Language Fundamentals"
description: "Blueprint language reference: graph types, execution and data wires, variables, flow control, casting, interfaces, event dispatchers, and common compile errors."
section: blueprints
order: 2
level: Intermediate
tags: [blueprints, variables, casting, interfaces, event-dispatchers]
updated: "2026-12-17"
official:
  - title: "Basic Scripting with Blueprints in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/basic-scripting-with-blueprints-in-unreal-engine?application_version=5.9"
  - title: "Technical Guide for Blueprints Visual Scripting in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/technical-guide-for-blueprints-visual-scripting-in-unreal-engine?application_version=5.9"
  - title: "Interfaces in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/interfaces-in-unreal-engine?application_version=5.9"
  - title: "Event Dispatchers and Delegates Quick Start Guide in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/event-dispatchers-and-delegates-quick-start-guide-in-unreal-engine?application_version=5.9"
---

Blueprints are a typed, event-driven visual language: data lives in typed variables, behavior lives in graphs, and every node runs only when an execution wire tells it to. This reference covers graph types, wires and pin types, variables, flow control, timers, casting, interfaces, event dispatchers, C++ event hooks, and common compile errors.

## Graphs: where logic lives

| Graph | When it runs | Use it for |
| --- | --- | --- |
| **Event Graph** | In response to events during gameplay: BeginPlay, Tick, overlaps, input, custom events, RPCs. | Interactivity, reactions, timers, one-shot setup. |
| **Construction Script** | When an actor spawns, and in the editor whenever you move it or edit properties. | Configuring components per instance (colors, scale, visibility). Keep gameplay state out of it. |
| **Function graph** | When called from another graph, a timer, or C++. | Reusable steps with inputs, outputs, and local variables. |
| **Macro graph** | Expanded inline where the macro node is placed. | Reusable flow with multiple execution outputs; Blueprint-only, not callable from C++. |
| **Event Dispatcher** | When the owning Blueprint calls it; listeners run their bound event. | One-to-many notifications, especially UI and gameplay listeners. |

## Execution wires, data wires, and pin types

**Execution wires** (white) carry *when*, not data. A node runs only when the previous exec pin fires. Use **Sequence** when the order of several chains matters; a node with no incoming exec wire never runs unless triggered directly.

**Data wires** (colored) carry typed values read when the consuming node runs. Pins connect only to compatible types; add explicit **To Text** or **To String** nodes when formatting matters.

![Two connected nodes: Event ActorBeginOverlap wired into Cast To Character](media/blueprint-08.png "A connected execution chain and data wires: Event ActorBeginOverlap drives Cast To Character, feeding Other Actor into the cast.")

| Pin type | What it holds | Notes |
| --- | --- | --- |
| **Boolean / Integer / Float** | True or false; whole numbers; decimals | Integer division truncates; convert to Float for fractions. |
| **String / Name / Text** | Text data | `Text` is the UI/localization type; `Name` is a cheap identifier. |
| **Vector / Rotator / Transform** | Spatial values | Split or build with **Make** / **Break** nodes. |
| **Object reference** | A UObject or Actor pointer | Can be null; test with **Is Valid**. |
| **Class reference** | A UClass such as `BP_Door` | Used for spawning and class variables. |
| **Array / Set / Map** | Collections | Arrays keep order and duplicates; Sets are unique; Maps are key-value. |

## Variables

Add variables from **My Blueprint → + Add → Variable**, then set type and defaults in Details. Details also holds the flags that define how the variable behaves:

![My Blueprint panel listing Velocity and Color Target variables with eye icons](media/blueprint-13.png "My Blueprint: Velocity (Vector) and Color Target (Linear Color) have open eye icons, marking them editable and public.")

| Flag / setting | Effect |
| --- | --- |
| **Instance Editable** (eye icon) | Exposes the variable on placed actors so designers can override it per instance. |
| **Expose on Spawn** | Adds the variable as an input pin on Spawn Actor nodes. |
| **Private** | Hides the variable from other Blueprints' dropdowns and graphs. |
| **Category / Tooltip** | Groups and documents the variable in Details. |
| **Container Type** | Turns the variable into an Array, Set, or Map. |
| **Replication** | `None`, `Replicated`, or `RepNotify`. `RepNotify` generates an `OnRep_<VariableName>` event you implement. |
| **Replication Condition** | Restricts which clients receive the value, such as `Initial Only` or `Owner Only`. |

![Two editable Jump Pad variables appear in the Level Editor Details panel](media/blueprint-14.png "Instance Editable variables on placed actors in the level editor; each instance can override them.")

Drag variables from My Blueprint into a graph: <kbd>Ctrl</kbd> forces **Get**, <kbd>Alt</kbd> forces **Set**, and dropping on a compatible pin creates a connected node.

```blueprint
{
  "id": "get-set-branch",
  "graph": "Event Graph",
  "gapX": 56,
  "title": "Custom event Take Hit subtracts Damage from Health, sets Health, and branches to Destroy Actor when Health is at or below zero",
  "caption": "Variables and flow control together: Take Hit reads Health (Get), subtracts Damage, writes the result (SET), then a Branch tests Health <= 0 and only the True path runs Destroy Actor. Green wires carry floats, red wires carry booleans, white wires carry execution.",
  "nodes": [
    {"id":"ev","type":"event","title":"Take Hit","subtitle":"Custom Event","col":0,"outputs":["exec","float:Damage"]},
    {"id":"hget","type":"variable","title":"Health","col":0,"outputs":["float"],"dy":8},
    {"id":"sub","type":"math","title":"−","col":1,"dy":80,"inputs":["float","float"],"outputs":["float"]},
    {"id":"set","type":"set","col":2,"inputs":["exec","float:Health"],"outputs":["exec","float"]},
    {"id":"lte","type":"math","title":"<=","col":3,"dy":70,"inputs":["float","float=0.0"],"outputs":["bool"]},
    {"id":"br","type":"flow","title":"Branch","col":4,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"destroy","type":"function","title":"Destroy Actor","subtitle":"Target is Actor","col":5,"inputs":["exec","object:Target=self"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> set",
    "hget.out -> sub.in",
    "ev.damage -> sub.in2",
    "sub.out -> set.health",
    "set -> br",
    "set.out -> lte.in",
    "lte.out -> br.condition",
    "br.true -> destroy"
  ]
}
```

## Nodes: events, functions, pure and impure

Events, function calls, and flow control are **impure**: they have exec pins and run when those pins fire. Pure nodes (green, no exec pins) compute a value whenever an output is requested.

Pure nodes must be side-effect free. A pure function that rolls a random number or changes state may run more than once if its output feeds several places; when in doubt, make the function impure, call it once, and store the result.

For graph readability, press <kbd>C</kbd> with nodes selected to wrap them in a comment, and add **Reroute Nodes** from the graph context menu to route long data or exec wires cleanly.

### Flow control

| Node | Behavior | Tip |
| --- | --- | --- |
| **Branch** | Runs `True` or `False` from a Boolean. | The everyday `if`; drive it with `Is Valid` or a comparison. |
| **Sequence** | Fires exec outputs in order from one input. | Not a loop; guarantees order between chains. |
| **Do Once / Gate** | Passes once until reset / passes only while open (`Enter`, `Open`, `Close`, `Toggle`). | First-overlap reactions; pausing processing. |
| **FlipFlop** | Alternates `A` and `B` on each call. | Toggling doors and lights. |
| **For Each Loop** | Iterates an array, set, or map; `Loop Body` per element, then `Completed`. | **For Each Loop with Break** stops early. |
| **While Loop** | Repeats while a condition is true. | Ensure it can become false; a bad loop freezes the game thread. |
| **Switch on …** | Routes by Integer, String, Name, or Enum. | Cleaner than chained Branches. |

```blueprint
{
  "id": "for-each-loop",
  "graph": "Event Graph",
  "gapX": 60,
  "title": "Event BeginPlay gets all BP_Lamp actors, loops over the array with For Each Loop hiding each actor, then prints a message on Completed",
  "caption": "For Each Loop over an array: Get All Actors Of Class returns an Actor array (grid pin), Loop Body fires once per element with Array Element and Array Index, and Completed fires once after the last element.",
  "nodes": [
    {"id":"ev","type":"event","title":"Event BeginPlay","col":0,"outputs":["exec"]},
    {"id":"gaa","type":"function","title":"Get All Actors Of Class","subtitle":"Target is Kismet System Library","col":1,"inputs":["exec","class:Actor Class=BP_Lamp"],"outputs":["exec","actor[]:Out Actors"]},
    {"id":"loop","type":"flow","title":"For Each Loop","col":2,"inputs":["exec","actor[]:Array"],"outputs":["exec:Loop Body","actor:Array Element","int:Array Index","exec:Completed"]},
    {"id":"hide","type":"function","title":"Set Actor Hidden In Game","subtitle":"Target is Actor","col":3,"inputs":["exec","actor:Target","bool:New Hidden=true"],"outputs":["exec"]},
    {"id":"print","type":"function","title":"Print String","subtitle":"Target is Kismet System Library","col":3,"inputs":["exec","string:In String=All lamps hidden"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> gaa",
    "gaa -> loop",
    "gaa.outactors -> loop.array",
    "loop.loopbody -> hide",
    "loop.arrayelement -> hide.target",
    "loop.completed -> print"
  ]
}
```

### Timers and latent nodes

**Delay** resumes a chain later; **Timeline** evaluates curves with `Update` and `Finished`; **Set Timer by Event** and **Set Timer by Function Name** schedule callbacks and return a Timer Handle. Use timers instead of Tick, store the handle, and call **Clear and Invalidate Timer by Handle** to stop it or in `EndPlay`.

```blueprint
{
  "id": "timers",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 46,
  "title": "Set Timer by Event schedules a looping Regenerate custom event every 0.5 seconds, stores the Timer Handle, and End Play clears it",
  "caption": "Timers instead of Tick: BeginPlay schedules the Regenerate custom event every 0.5 s (its red delegate pin wires into Event), stores the returned Timer Handle in Regen Timer, and End Play calls Clear and Invalidate Timer by Handle so the callback never outlives the actor.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"regen","type":"event","title":"Regenerate","subtitle":"Custom Event","col":0,"row":1,"outputs":["delegate","exec"]},
    {"id":"timer","type":"function","title":"Set Timer by Event","subtitle":"Target is Kismet System Library","col":1,"row":0,"inputs":["exec","delegate:Event","float:Time=0.5","bool:Looping=true","float:Initial Start Delay=0.0","float:Initial Start Delay Variance=0.0"],"outputs":["exec","struct:Return Value"]},
    {"id":"seth","type":"set","col":2,"row":0,"inputs":["exec","struct:Regen Timer"],"outputs":["exec","struct"]},
    {"id":"hget","type":"variable","title":"Health","col":1,"row":1,"dy":104,"outputs":["float"]},
    {"id":"add","type":"math","title":"+","col":2,"row":1,"dy":96,"inputs":["float","float=5.0"],"outputs":["float"]},
    {"id":"sethealth","type":"set","col":3,"row":1,"inputs":["exec","float:Health"],"outputs":["exec","float"]},
    {"id":"endplay","type":"event","title":"Event End Play","col":0,"row":2,"outputs":["exec","enum:End Play Reason"]},
    {"id":"rt","type":"variable","title":"Regen Timer","col":0,"row":2,"dy":6,"outputs":["struct"]},
    {"id":"clear","type":"function","title":"Clear and Invalidate Timer by Handle","subtitle":"Target is Kismet System Library","col":1,"row":2,"inputs":["exec","struct:Handle"],"outputs":["exec"]}
  ],
  "links": [
    "bp -> timer",
    "regen.out -> timer.event",
    "timer -> seth",
    "timer.returnvalue -> seth.regentimer",
    "regen.then -> sethealth",
    "hget.out -> add.in",
    "add.out -> sethealth.health",
    "endplay -> clear",
    "rt.out -> clear.handle"
  ]
}
```

## Casting and the Cast Failed pitfall

**Cast To X** checks whether an object is an instance of class `X` (or a subclass). Success gives a typed reference through the `As X` pin; failure exits through **Cast Failed**.

![Cast To PlayerController with Cast Failed left unconnected](media/enhanced-input/07.png "A Cast To PlayerController node in a BeginPlay chain. If the object is not a Player Controller, execution exits through Cast Failed.")

The classic mistake is leaving `Cast Failed` unconnected: when an overlap or trace hits a wall or different pawn, the chain silently stops. Wire `Cast Failed` to a log or fallback, never assume a hit is the player, cast once and cache the result instead of casting on Tick, and prefer an **Interface** when unrelated classes share a call.

```blueprint
{
  "id": "cast-failed",
  "graph": "Event Graph",
  "gapX": 64,
  "title": "Event ActorBeginOverlap casts Other Actor to BP_FirstPersonCharacter; success caches Player Ref, Cast Failed logs a message instead of silently stopping",
  "caption": "Handling both cast outcomes: on success the typed As BP First Person Character reference is cached in Player Ref (cast once, reuse later); Cast Failed is wired to a log-only Print String so overlaps from other actors are visible instead of silently ending the chain.",
  "nodes": [
    {"id":"ev","type":"event","title":"Event ActorBeginOverlap","col":0,"outputs":["exec","actor:Other Actor"]},
    {"id":"cast","type":"cast","title":"Cast To BP_FirstPersonCharacter","col":1,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As BP First Person Character"]},
    {"id":"setref","type":"set","col":2,"inputs":["exec","object:Player Ref"],"outputs":["exec","object"]},
    {"id":"fail","type":"function","title":"Print String","subtitle":"Target is Kismet System Library","col":2,"dy":52,"inputs":["exec","string:In String=Overlap ignored: not the player","bool:Print to Screen=false","bool:Print to Log=true"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> cast",
    "ev.otheractor -> cast.object",
    "cast.then -> setref",
    "cast.asbpfirstpersoncharacter -> setref.playerref",
    "cast.castfailed -> fail"
  ],
  "comments": [
    {"title":"Success: cache the typed reference","nodes":["setref"],"color":"#3fa35f"},
    {"title":"Cast Failed: log it, never leave it empty","nodes":["fail"],"color":"#d19a2a"}
  ]
}
```

## Interfaces

A **Blueprint Interface** (`BPI_`) declares function names and parameters only — no variables, components, or graphs. Implementers provide the functions; callers invoke them on any object that implements the interface without casting.

1. Create `BPI_Interactable` and add a function such as `Interact(Instigator: Actor)`.
2. In the implementing Blueprint, open **Class Settings → Interfaces**, add `BPI_Interactable`, and implement the function under **My Blueprint → Interfaces**.
3. In the caller, use **Does Implement Interface** when the object might not implement it, then call the interface function.

[Hands-On: A Reusable Interaction System](doc:blueprints/hands-on-interaction) builds one end to end; [Advanced Blueprint Patterns](doc:blueprints/advanced-patterns) shows the C++ equivalent.

## Event Dispatchers

An **Event Dispatcher** is a Blueprint's own multicast event. Add one in My Blueprint, define inputs in Details (for example `NewHealth: Float`), then drag it into a graph to **Call**, **Bind Event**, **Unbind Event**, or **Unbind All Events**. Binding creates a handler event in the listener. Use dispatchers for one-to-many notifications (health changed, door interacted, boss died); the owner needs no references to listeners. Unbind when a listener is destroyed and check that the bound object is valid.

:::tabs
:::tab C++
```cpp
// HealthComponent.h
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnHealthChanged, float, NewHealth);

UCLASS(ClassGroup=(Gameplay), meta=(BlueprintSpawnableComponent))
class MYGAME_API UHealthComponent : public UActorComponent
{
    GENERATED_BODY()
public:
    UPROPERTY(BlueprintAssignable, Category = "Health")
    FOnHealthChanged OnHealthChanged;

    UFUNCTION(BlueprintCallable, Category = "Health")
    void ApplyDamage(float Amount);

private:
    float Health = 100.f;
};

// HealthComponent.cpp
void UHealthComponent::ApplyDamage(float Amount)
{
    Health = FMath::Max(0.f, Health - Amount);
    OnHealthChanged.Broadcast(Health);
}
```
:::
:::tab Blueprint
1. Choose **My Blueprint → + Add → Event Dispatcher**, name it `OnHealthChanged`, and add an input `NewHealth` (**Float**).
2. In the damage function, drag `OnHealthChanged` into the graph and choose **Call**, passing the new health.
3. In the listener (HUD), use **Bind Event to OnHealthChanged** and wire the red pin to a custom event `HandleHealthChanged(NewHealth)`.
4. Call **Unbind Event from OnHealthChanged** or **Unbind All Events** when the listener is removed.
:::
:::

```blueprint
{
  "id": "event-dispatcher",
  "graph": "Event Graph",
  "gapX": 60,
  "rowGap": 92,
  "rowGaps": [
    92,
    40
  ],
  "title": "Event Dispatcher: the character's Apply Damage function calls On Health Changed; the HUD binds HandleHealthChanged in Event Construct and updates its progress bar",
  "caption": "One dispatcher, two Blueprints: the owner only calls On Health Changed with the new value; the HUD binds its HandleHealthChanged custom event in Event Construct (red delegate wire) and converts the value to a 0–1 percent for the Health Bar. The owner never references the HUD.",
  "nodes": [
    {"id":"fn","type":"entry","title":"Apply Damage","col":0,"row":0,"outputs":["exec","float:Amount"]},
    {"id":"h","type":"variable","title":"Health","col":1,"row":0,"dy":64,"outputs":["float"]},
    {"id":"call","type":"function","title":"Call On Health Changed","icon":"envelope","col":2,"row":0,"inputs":["exec","object:Target=self","float:New Health"],"outputs":["exec"]},
    {"id":"con","type":"event","title":"Event Construct","col":0,"row":1,"outputs":["exec"]},
    {"id":"mc","type":"variable","title":"My Character","col":0,"row":1,"outputs":["object"]},
    {"id":"bind","type":"function","title":"Bind Event to On Health Changed","col":1,"row":1,"inputs":["exec","object:Target","delegate:Event"],"outputs":["exec"]},
    {"id":"handler","type":"event","title":"HandleHealthChanged","subtitle":"Custom Event","col":0,"row":2,"outputs":["delegate","exec","float:New Health"]},
    {"id":"bar","type":"variable","title":"Health Bar","col":1,"row":2,"outputs":["object"]},
    {"id":"div","type":"math","title":"/","col":1,"row":2,"dy":60,"inputs":["float","float=100.0"],"outputs":["float"]},
    {"id":"pct","type":"function","title":"Set Percent","subtitle":"Target is Progress Bar","col":2,"row":2,"inputs":["exec","object:Target","float:In Percent"],"outputs":["exec"]}
  ],
  "links": [
    "fn -> call",
    "h.out -> call.newhealth",
    "con -> bind",
    "mc.out -> bind.target",
    "handler.out -> bind.event",
    "handler.then -> pct",
    "handler.newhealth -> div.in",
    "div.out -> pct.inpercent",
    "bar.out -> pct.target"
  ],
  "comments": [
    {"title":"Owner · BP_FirstPersonCharacter › Apply Damage","nodes":["fn","h","call"],"color":"#3d86c6"},
    {"title":"Listener · HUD Widget Blueprint › Event Graph","nodes":["con","mc","bind","handler","div","bar","pct"],"color":"#8b5cf6"}
  ]
}
```

## Blueprint Native Events and Implementable Events

| Declaration | C++ side | Blueprint side |
| --- | --- | --- |
| `UFUNCTION(BlueprintCallable)` | Normal C++ function. | Callable node. |
| `UFUNCTION(BlueprintPure)` | No exec pins, returns a value. | Pure node. |
| `UFUNCTION(BlueprintImplementableEvent)` | Declaration only; no C++ body. | Implemented in the Event Graph. |
| `UFUNCTION(BlueprintNativeEvent)` | Requires `virtual void Name_Implementation(...)` as the default. | Can be overridden in a Blueprint subclass. |
| `UFUNCTION(BlueprintAssignable)` on a dynamic multicast delegate | Broadcast with `Broadcast(...)`. | Exposed as an Event Dispatcher. |

For interfaces, invoke a `UFUNCTION(BlueprintCallable, BlueprintNativeEvent)` from C++ through the generated wrapper, for example `IInteractable::Execute_Interact(Object, Instigator)`, which works for C++ and Blueprint implementations. In Blueprint, an interface function with no return value appears as an event.

## Common compile errors

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Function with outputs will not compile | No **Return Node**, or not every path reaches it. | Add a Return Node and connect all execution paths. |
| Pin refuses a connection or turns red | Incompatible types, or exec connected to data. | Insert a conversion node or correct the type. |
| "Not accessible" or missing variable elsewhere | Variable/function is **Private** or was renamed/deleted. | Make it public or update references. |
| Interface function has no implementation | Interface added in Class Settings, function never implemented. | Implement it under **My Blueprint → Interfaces**. |
| Compiles, but nothing happens at runtime | Disconnected exec chain, ignored `Cast Failed`, or the event never fires. | Set a breakpoint (<kbd>F9</kbd>), verify the event, check the cast. |
| Works in editor, not at runtime | Gameplay logic placed in Construction Script. | Move reactions to Event Graph events; use Construction Script only for component setup. |

## Next steps

- [Advanced Blueprint Patterns](doc:blueprints/advanced-patterns) — components, dispatchers, soft references, replication, optimization.
- [Delegates, Interfaces & Subsystems](doc:cpp/delegates-interfaces) — the C++ side of interfaces and delegates.
