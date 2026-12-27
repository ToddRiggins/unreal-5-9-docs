---
title: "Blueprint Node Quick Reference"
description: "A scannable Unreal Engine 5.9 cheat sheet of everyday Blueprint nodes: Flow Control, Timers & Latent nodes, Actor/Component lifecycle, Casting vs. Interfaces, Traces, Math, Arrays/Maps, and Debugging."
section: reference
order: 6
level: Beginner
tags: [blueprints, reference, cheat-sheet, flow-control, timers, traces, arrays, math, debugging]
updated: "2026-12-26"
official:
  - title: "Flow Control in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/flow-control-in-unreal-engine?application_version=5.9"
  - title: "Gameplay Timers in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-timers-in-unreal-engine?application_version=5.9"
  - title: "Traces with Raycasts in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/traces-with-raycasts-in-unreal-engine?application_version=5.9"
---

This cheat sheet collects the everyday Blueprint nodes you reach for constantly in Unreal Engine 5.9—what each node does, its shortcut key (where one exists), and common pitfalls to avoid. For deeper architectural patterns, see [Blueprint Language Fundamentals](doc:blueprints/language-fundamentals) and [Advanced Blueprint Patterns](doc:blueprints/advanced-patterns).

## Flow Control

| Node | Shortcut | What it does | When to use it |
| --- | --- | --- | --- |
| **Branch** | Hold `B` + Click | Runs **True** or **False** based on a Boolean condition | Every `if / else` decision |
| **Sequence** | Hold `S` + Click | Fires `Then 0`, `Then 1`, `Then 2`… strictly in order on the same frame | Keeping long Event Graphs tidy instead of one mile-wide chain |
| **Flip Flop** | — | Alternates between **A** and **B** each time it is triggered (also outputs `Is A`) | Quick toggles (flashlight on/off, door open/close) |
| **Do Once** | Hold `O` + Click | Fires once and ignores subsequent calls until its **Reset** pin is triggered | One-shot triggers, boss intros, cooldown gates |
| **Do N** | Hold `N` + Click | Fires up to `N` times, outputting the current `Counter`, until **Reset** | Limited-use traps or burst counters |
| **Gate** | Hold `G` + Click | Blocks or passes execution depending on whether **Open** / **Close** / **Toggle** was last pulsed | Holding a button to fire while an enemy is in range |
| **MultiGate** | Hold `M` + Click | Routes each execution pulse to the next output pin (sequential, looping, or random) | Cycling patrol points or randomized combo steps |
| **For Loop** | Hold `F` + Click | Loops an integer index from `First Index` to `Last Index` (inclusive) | Spawning `N` items or iterating fixed counts |
| **For Each Loop** | — | Iterates every element of an Array, outputting `Array Element` and `Array Index` | Processing overlapping actors, inventory slots, or wave lists |
| **For Each Loop with Break** | — | Same as For Each, plus a **Break** input pin to stop early | Finding the first matching item without scanning the rest of the array |
| **Switch on Enum / Int / Name / String** | — | Branches to one of many named execution pins based on a value | State machines, weapon modes, UI tab routing |
| **Select** | — | Pure node that picks a **value** (not execution) based on a Bool, Enum, or Int | Cleaner than a Branch when only choosing between two numbers, colors, or strings |

## Timing & Latent Nodes

| Node | Shortcut | What it does | Gotcha to remember |
| --- | --- | --- | --- |
| **Delay** | Hold `D` + Click | Pauses execution for `Duration` seconds (Event Graph only—not allowed inside Functions) | Calling it again while active is **ignored**; use Retriggerable Delay to reset the countdown |
| **Retriggerable Delay** | — | Resets its countdown back to `Duration` every time it is called | Ideal for "hide HUD 3 seconds after last hit" or idle timers |
| **Set Timer by Event** | — | Schedules a Custom Event to fire once or repeatedly (**Looping**) and returns a **Timer Handle** | Prefer Timers over `Event Tick` for periodic work (e.g., 0.25s AI checks, regen ticks) |
| **Set Timer by Function Name** | — | Same as above, targeting a Function by name (string) | Safer to use **Set Timer by Event** so renaming doesn't silently break the string |
| **Clear and Invalidate Timer by Handle** | — | Stops a looping/pending timer and clears the handle | Always clear handles when the effect ends or the target becomes invalid |
| **Timeline** | — | Plays float/vector/color curves over time with `Play`, `Reverse`, `Play from Start`, and `Update` | Best way to animate doors, elevators, FOV blends, and material parameters smoothly |

```blueprint
{
  "id": "ref-timer-isvalid",
  "graph": "Event Graph",
  "title": "Looping timer with Is Valid guard and clean handle shutdown",
  "caption": "Start a 0.5-second looping timer instead of using Event Tick, guard the target with Is Valid (macro), and clear the timer handle when the target is gone.",
  "gapX": 60,
  "rowGap": 96,
  "nodes": [
    {"id":"ev","type":"event","title":"Event Start Regen","col":0,"row":0,"outputs":["exec"]},
    {"id":"settimer","type":"function","title":"Set Timer by Event","col":1,"row":0,"inputs":["exec","delegate:Event","float:Time=0.5","bool:Looping=true"],"outputs":["exec","struct:Return Value"]},
    {"id":"saveh","type":"set","title":"SET Regen Timer Handle","col":2,"row":0,"inputs":["exec","struct:Handle"],"outputs":["exec"]},
    {"id":"tick","type":"event","title":"Custom Event: OnRegenTick","col":0,"row":1,"outputs":["exec"]},
    {"id":"target","type":"variable","title":"Target Actor","col":0,"row":2,"outputs":["actor"]},
    {"id":"valid","type":"macro","title":"Is Valid","col":1,"row":1,"inputs":["exec","object:Input Object"],"outputs":["exec:Is Valid","exec:Is Not Valid"]},
    {"id":"rrt","type":"reroute","col":1,"row":2,"align":"center"},
    {"id":"heal","type":"function","title":"Add Health","col":2,"row":1,"inputs":["exec","actor:Target","float:Amount=5.0"],"outputs":["exec"]},
    {"id":"clear","type":"function","title":"Clear and Invalidate Timer","col":2,"row":2,"inputs":["exec","struct:Handle"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> settimer",
    "settimer -> saveh",
    "settimer.returnvalue -> saveh.handle",
    "tick -> valid",
    "target.out -> valid.inputobject",
    "target.out -> rrt",
    "rrt -> heal.target",
    "valid.isvalid -> heal",
    "valid.isnotvalid -> clear"
  ],
  "comments": [
    {"title":"1. Start looping timer & store handle","nodes":["ev","settimer","saveh"],"color":"#1e5d8c"},
    {"title":"2. Guard against destroyed targets","nodes":["tick","target","valid","rrt","heal","clear"],"color":"#2e7d32"}
  ]
}
```

## Actor & Component Lifecycle / Spawning

| Node | Type | What it does |
| --- | --- | --- |
| **Spawn Actor from Class** | Function | Instantiates an Actor at a `Spawn Transform` with collision handling and optional `Expose on Spawn` pins |
| **Destroy Actor** | Function | Removes an Actor from the world and fires `Event EndPlay` |
| **Is Valid** (Macro `?`) | Macro | Checks that an Object/Actor reference is non-null and not pending kill before you dereference it |
| **Get / Set Actor Location & Rotation** | Pure / Function | Reads or moves an Actor in world space (enable **Sweep** to stop on blocking collision) |
| **Add Actor Local / World Offset** | Function | Nudges an Actor incrementally along its own axes or world axes |
| **Attach Actor to Component** | Function | Parents an Actor to a socket (e.g., attaching a sword to `hand_r`) using `Snap to Target` rules |
| **Get Component by Class** | Pure | Finds the first component of a given class on an Actor without casting the whole Actor |

## Communication, Framework Access & Casting

| Node | What it does | Best practice |
| --- | --- | --- |
| **Cast To `<Class>`** | Verifies an Object is a specific class and exposes its variables/functions | Avoid casting to heavy Blueprint classes from everywhere (creates hard memory references); prefer **Interfaces** or C++ base classes |
| **Does Implement Interface** | Pure check returning `bool` if an Object implements a Blueprint Interface | Fast check before prompting UI ("Press E to Interact") |
| **Interface Message Call** (envelope icon) | Calls an Interface function safely on any `UObject` (no-op if unimplemented) | Best decoupled way for Player → Interactable, Projectile → Damageable |
| **Bind Event to `<Dispatcher>` / Call `<Dispatcher>`** | Publishes a one-to-many notification (e.g., `OnHealthChanged`) | Best way for Gameplay Actors to notify UMG HUDs without knowing about UI |
| **Get Player Controller / Get Player Character / Get Player Pawn** | Returns local player's controller or possessed pawn (index `0` in single-player) | In multiplayer, prefer the instigator/controller passed into the event over index `0` |
| **Get Game Mode** | Returns the active `AGameModeBase` (**Server only** in multiplayer—returns `None` on clients) | Use `Get Game State` for data clients need to read |
| **Get Game Instance** | Returns the persistent `UGameInstance` that survives level transitions | Store cross-level settings, audio prefs, or session info here |

## Traces & Overlap Queries

| Node | What it does | Typical use |
| --- | --- | --- |
| **Line Trace by Channel** | Casts a thin ray from `Start` to `End` against a Trace Channel (`Visibility`, `Camera`, or custom) | Hitscan weapons, crosshair interaction checks, ground height checks |
| **Line Trace for Objects** | Same raycast, filtered by an array of Object Types (`WorldStatic`, `Pawn`, `PhysicsBody`) | Finding specific physics or pawn targets regardless of visibility channel |
| **Sphere / Box / Capsule Trace by Channel** | Sweeps a 3D volume instead of a thin ray | Forgiving melee hit detection, ledge detection, camera collision |
| **Break Hit Result** | Unpacks `Blocking Hit`, `Location`, `Impact Normal`, `Distance`, `Hit Actor`, `Hit Component`, `Bone Name` | Almost always paired with any Trace node |
| **Get Overlapping Actors / Components** | Returns an array of everything currently inside a trigger volume (with optional Class Filter) | Area-of-effect damage, checking who is standing on a pressure plate |

```blueprint
{
  "id": "ref-trace-interface",
  "graph": "Event Graph",
  "title": "Line Trace + Break Hit Result + Interface Message Call",
  "caption": "The standard decoupled interaction trace: fire a ray from the camera, branch on hit, unpack the Hit Actor, and send a Blueprint Interface message without casting.",
  "gapX": 58,
  "rowGap": 46,
  "nodes": [
    {"id":"ev","type":"event","title":"IA_Interact (Started)","col":0,"row":0,"outputs":["exec"]},
    {"id":"trace","type":"function","title":"Line Trace by Channel","col":1,"row":0,"inputs":["exec","vector:Start","vector:End","enum:Channel=Visibility"],"outputs":["exec","struct:Out Hit","bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":2,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"brk","type":"pure","title":"Break Hit Result","col":2,"row":1,"inputs":["struct:Hit"],"outputs":["actor:Hit Actor","vector:Impact Point"]},
    {"id":"msg","type":"message","title":"Interact (Message)","subtitle":"BPI_Interactable","col":3,"row":0,"inputs":["exec","actor:Target","actor:Instigator=self"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> trace",
    "trace -> br",
    "trace.returnvalue -> br.condition",
    "trace.outhit -> brk.hit",
    "br.true -> msg",
    "brk.hitactor -> msg.target"
  ]
}
```

## Math, Vectors & Interpolation

| Node | What it does | Common formula / tip |
| --- | --- | --- |
| **Vector Length / Vector Length Squared** | Distance of a vector from origin | Use **Length Squared** when only comparing distances (avoids `sqrt`) |
| **Normalize** | Scales a vector to length `1.0` (unit direction) | Required before multiplying by speed or taking a Dot Product |
| **Dot Product** | Returns `-1.0` (opposite) to `+1.0` (same direction) for two unit vectors | Check if an enemy is in front of the player (`Dot > 0.5`) |
| **Cross Product** | Returns a vector perpendicular to two input vectors | Determine left vs. right side or surface tangents |
| **Find Look at Rotation** | Computes the Rotator from `Start` location facing `Target` location | Aiming turrets, turning NPCs toward the player |
| **Clamp (Float / Int)** | Constrains a value between `Min` and `Max` | Keep Health inside `[0, MaxHealth]` |
| **Map Range Clamped** | Remaps a number from `[InA, InB]` to `[OutA, OutB]` and clamps the result | Converting speed `0..600` to engine pitch `0.8..1.6` |
| **Lerp (Float / Vector / Rotator)** | Linearly blends from `A` to `B` by `Alpha` (`0.0` to `1.0`) | Paired with Timelines (for Rotators, enable **Shortest Path**) |
| **FInterp To / VInterp To / RInterp To** | Frame-rate-independent smooth damping toward a target using `Delta Time` and `Interp Speed` | Smooth health bars, camera zoom, and character turn-in-place |
| **Random Float / Integer in Range** | Generates a random value between `Min` and `Max` (inclusive) | Loot rolls, footstep pitch variation, spawn jitter |

## Arrays, Maps & Sets

| Node | Container | What it does | Important note |
| --- | --- | --- | --- |
| **Add / Add Unique** | Array | Appends an element (`Add Unique` skips if already present) | Use `Add Unique` for overlap tracking lists |
| **Remove Index / Remove Item** | Array | Deletes an element by index or value | **Never** remove items from an array while iterating it forward with `For Each`—use **Reverse For Each** instead |
| **Get (a copy) vs. Get (a ref)** | Array | Returns element at `Index` | Editing a struct field requires **Get (a ref)** or **Set Array Elem**—editing a copy discards your change! |
| **Length / Last Index** | Array | Total element count / `Length - 1` (returns `-1` if empty) | Check `Is Valid Index` before indexing |
| **Contains / Find** | Array / Set / Map | Checks membership or returns the matching index/value | Use **Set** or **Map** for fast `O(1)` lookups on large collections |
| **Add / Remove / Find (Map)** | Map | Key-value dictionary lookup (`FName → int32`, `ItemId → Count`) | `Find` returns both the value and a `Found` boolean |
| **Shuffle** | Array | Randomizes element order in place | Great for card decks or non-repeating music playlists |

```blueprint
{
  "id": "ref-foreach-break",
  "graph": "Function",
  "title": "For Each Loop with Break to find the first matching item",
  "caption": "Scan an array for an item matching a tag, store the result, and trigger Break immediately so the loop stops scanning once found.",
  "gapX": 62,
  "rowGap": 48,
  "nodes": [
    {"id":"entry","type":"entry","title":"Find First Keycard","col":0,"row":0,"outputs":["exec","actor[]:Items"]},
    {"id":"tagv","type":"variable","title":"Required Tag","col":0,"row":1,"outputs":["name"]},
    {"id":"loop","type":"macro","title":"For Each Loop with Break","col":1,"row":0,"inputs":["exec","actor[]:Array","exec:Break"],"outputs":["exec:Loop Body","actor:Array Element","int:Array Index","exec:Completed"]},
    {"id":"hastag","type":"pure","title":"Actor Has Tag","col":1,"row":1,"inputs":["actor:Target","name:Tag"],"outputs":["bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":2,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"rrel","type":"reroute","col":2,"row":1,"align":"center"},
    {"id":"setfound","type":"set","title":"SET Found Item","col":3,"row":0,"inputs":["exec","actor:Found Item"],"outputs":["exec"]},
    {"id":"ret","type":"return","title":"Return Node","col":2,"row":2,"inputs":["exec","actor:Found Item"]}
  ],
  "links": [
    "entry -> loop",
    "entry.items -> loop.array",
    "loop.loopbody -> br",
    "loop.arrayelement -> hastag.target",
    "tagv.out -> hastag.tag",
    "hastag.returnvalue -> br.condition",
    "loop.arrayelement -> rrel",
    "rrel -> setfound.founditem",
    "br.true -> setfound",
    "loop.completed -> ret"
  ]
}
```

## Debugging Nodes & Tools

| Tool / Node | Shortcut | What it does |
| --- | --- | --- |
| **Print String** | — | Prints text to the viewport and Output Log (development builds only—stripped in Shipping) |
| **Draw Debug Line / Sphere / Box / String** | — | Draws 3D visual guides in the level for `Duration` seconds (essential for verifying traces and AI ranges) |
| **Toggle Breakpoint** | `F9` on any node | Pauses Play In Editor right before the node executes so you can inspect live pin values and step through with `F10` / `F11` |
| **Watch this value** | Right-click a pin → **Watch** | Displays a live floating bubble with the pin's current value while PIE is running |
| **Debug Filter** | Toolbar dropdown in Blueprint Editor | Picks *which* spawned instance of a Blueprint you are watching live wires for |

## Related Guides

- [Blueprints Overview & Editor](doc:blueprints/overview) — All Blueprint types, C++ vs. Blueprints, and the hybrid workflow.
- [Blueprint Language Fundamentals](doc:blueprints/language-fundamentals) — Variables, functions, macros, structs, enums, and events.
- [Keyboard Shortcuts for Unreal Engine 5.9](doc:reference/shortcuts) — Full editor and graph hotkey reference.
