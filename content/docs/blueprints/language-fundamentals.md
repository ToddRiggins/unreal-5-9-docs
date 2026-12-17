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

### Timers and latent nodes

**Delay** resumes a chain later; **Timeline** evaluates curves with `Update` and `Finished`; **Set Timer by Event** and **Set Timer by Function Name** schedule callbacks and return a Timer Handle. Use timers instead of Tick, store the handle, and call **Clear and Invalidate Timer by Handle** to stop it or in `EndPlay`.

## Casting and the Cast Failed pitfall

**Cast To X** checks whether an object is an instance of class `X` (or a subclass). Success gives a typed reference through the `As X` pin; failure exits through **Cast Failed**.

![Cast To PlayerController with Cast Failed left unconnected](media/enhanced-input/07.png "A Cast To PlayerController node in a BeginPlay chain. If the object is not a Player Controller, execution exits through Cast Failed.")

The classic mistake is leaving `Cast Failed` unconnected: when an overlap or trace hits a wall or different pawn, the chain silently stops. Wire `Cast Failed` to a log or fallback, never assume a hit is the player, cast once and cache the result instead of casting on Tick, and prefer an **Interface** when unrelated classes share a call.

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
