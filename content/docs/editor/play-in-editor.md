---
title: "Play In Editor, Simulation & Debugging"
description: "Test gameplay in Unreal Editor: run PIE or Simulate, configure play modes, multiplayer and net modes, step and possess sessions, and debug with stats, logs, and breakpoints."
section: editor
order: 3
level: Intermediate
tags: [play-in-editor, simulation, debugging, testing, editor]
updated: "2026-12-17"
official:
  - title: "In-Editor Testing (Play & Simulate) in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/ineditor-testing-play-and-simulate-in-unreal-engine?application_version=5.9"
  - title: "Unreal Editor Interface"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-editor-interface?application_version=5.9"
---

Play In Editor (PIE) and Simulate In Editor (SIE) let you run gameplay without saving or leaving the editor. Unreal quickly duplicates the current level into a temporary play world, so the editor's copy stays intact while you test player controls, physics, Blueprints, and C++ — and when you stop, the temporary world is thrown away unless you explicitly keep changes.

PIE is the normal "press Play and control the character" mode. Simulate runs the same gameplay code without a PlayerController, giving you full editor tools to move around, inspect AI-controlled Pawns, and modify the scene while the simulation ticks. Knowing which mode you are in, how to regain the cursor, and how to inspect values while paused makes iteration fast.

## Starting a session

From the Level Editor or Blueprint Editor toolbar:

- **Play** (<kbd>Alt</kbd>+<kbd>P</kbd>) starts a Play In Editor session using the last-used mode and options.
- **Play dropdown** (<kbd>Alt</kbd>+<kbd>S</kbd> opens Simulate) lets you choose a mode, change basic networked options, or open the full **Play In Editor** settings.
- **Play From Here** in the viewport context menu starts PIE at the clicked location and behaves like the viewport display type.

Before starting:

- Entering PIE or SIE compiles all Blueprints without saving them. Blueprint graphs are **read-only** while playing, though changing Blueprint defaults updates every instance in the level.
- Actors selected before or during PIE/SIE stay selected after it ends — handy for watching one Actor's Details panel while playing.
- Level streaming works in PIE, and the Outliner updates as streamed levels come in.

## PIE display types and modes

| Toolbar mode | Behavior | Pause / Stop | Switch PIE ⇄ SIE |
| --- | --- | --- | --- |
| **Selected Viewport** | Gameplay renders in the active Level Editor viewport. | Yes | Yes, with **Eject** / **Possess** |
| **New Editor Window (PIE)** | Gameplay runs in a floating window. | Yes (toolbar buttons) | No |
| **Standalone Game** | Runs in a separate process and window. | No — toolbar does not change; close the game window to end it | No |
| **Standalone Game Mobile** (Mobile Preview) | Mobile-device preview that runs in its own process. | No | No |
| **VR Preview** | Runs in a connected VR headset. Requires an XR plugin and headset setup. | Via toolbar where available | No |
| **Simulate** | Runs gameplay in the active viewport with no PlayerController. | Yes | Yes, with **Possess** |

In **Selected Viewport**, the preview does not take the cursor automatically: click the viewport to give mouse control to the game, then press <kbd>Shift</kbd>+<kbd>F1</kbd> to get the cursor back. **New Editor Window** and **Standalone Game** capture the mouse automatically; <kbd>Shift</kbd>+<kbd>F1</kbd> still releases it.

### Start location

Choose **Camera Location** to spawn at the current viewport camera, or **Default Player Start** to spawn at the level's Player Start. If the game uses a NavMesh, Camera Location can place the pawn outside it or inside geometry and break pathing — prefer Default Player Start when testing AI or navigation.

## Play options, multiple players, and net modes

Open the full **Play In Editor** settings window from the Play dropdown (**Advanced Settings...**) or **Edit > Editor Preferences > Level Editor > Play**. Key options:

| Setting | Effect |
| --- | --- |
| **Number of Players** | Number of client windows to launch (clamped 1–10 in 5.9). The first window follows the chosen display mode. |
| **Net Mode** | **Play Standalone** (offline), **Play As Listen Server** (the editor hosts and plays), or **Play As Client** (the editor is a client; a server is launched behind the scenes). |
| **Run Under One Process** | Runs all clients and server inside one process, which is usually faster to launch and makes debugging simpler. |
| **Launch Separate Server** | Starts a dedicated server even in standalone mode, for testing offline-to-server connection flows. |
| **Primary PIE Client Index** | Selects which client window gets primary treatment (0 is the first client). |

Only the first client (the viewport instance) supports switching between PIE and Simulate. Even in single-player testing, New Editor Window and Standalone sessions never support the switch.

![Setting the number of players for a networked Play In Editor session.](media/multiplayer-08.png "Play In Editor network options let you launch multiple clients and pick the net mode before starting.")

## Pause, step, eject, possess, and keep changes

- **Pause** — click Pause or press the <kbd>Pause</kbd> key to toggle play/pause; the world stops while the editor remains interactive.
- **Skip** — advances a single frame; no default shortcut in 5.9.
- **Stop** — press <kbd>Esc</kbd> or click Stop. The temporary play world is discarded.
- **Eject / Possess** — in Selected Viewport, **Eject** detaches from the PlayerController and converts the session to Simulate; **Possess** reattaches. The 5.9 docs list <kbd>F10</kbd>; the 5.9 editor source binds Possess/Eject Player to <kbd>F8</kbd>, so check **Editor Preferences > Keyboard Shortcuts** if F10 does nothing.
- **Keep Simulation Changes** — in Simulate (or after ejecting), select the Actors to preserve and press <kbd>K</kbd> (or right-click and choose **Keep Simulation Changes**). Simulated values — such as a physics body's final position — are copied back to the editor level for those actors only.

:::warning
PIE is not "live editing" by default. Any state your game creates in the play world — moved physics objects, spawned actors, changed actor properties — is discarded on Stop unless you use Keep Simulation Changes. Assets and Blueprint defaults changed in the editor while PIE is running do persist, but actor instance state does not.
:::

## Debugging gameplay

### Blueprint breakpoints and logs

1. Open the Blueprint and enable **Debug** mode from the Blueprint Editor toolbar.
2. Right-click a node and choose **Add Breakpoint** (or press <kbd>F9</kbd>).
3. Start PIE/SIE. Execution pauses at the breakpoint, highlighting the node and showing pin values.
4. Step through execution: <kbd>F10</kbd> steps over, <kbd>F11</kbd> steps into, <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>F11</kbd> steps out, and <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>F10</kbd> continues.
5. Right-click a pin and choose **Watch this Value** to keep its value visible while execution continues.

For quick feedback, add **Print String** nodes (visible on screen and in the Output Log) or log from C++:

```cpp
UE_LOG(LogTemp, Warning, TEXT("Health is %f on %s"), Health, *GetName());
```

`LogTemp` is fine for scratch debugging; production code should declare a category with `DECLARE_LOG_CATEGORY_EXTERN` / `DEFINE_LOG_CATEGORY`. Open the **Output Log** from the bottom toolbar to filter by verbosity or search for your message.

```blueprint
{
  "id": "breakpoint",
  "graph": "Event Graph",
  "gapX": 44,
  "rowGap": 60,
  "title": "Blueprint debugging during PIE: Event AnyDamage subtracts Damage from Health; a breakpoint (red dot) on the SET Health node has paused execution there (yellow outline), and a Print String after it logs the new value",
  "caption": "Debugging in PIE: press F9 on a node to add a breakpoint (red dot). When execution reaches it, the editor pauses, outlines the active node, and lets you hover pins or Watch this Value. Step with F10 / F11. Print String writes the same value to the screen and the Output Log, so you can follow it without pausing.",
  "nodes": [
    {"id":"ev","type":"event","title":"Event AnyDamage","col":0,"row":0,"outputs":["exec","float:Damage","object:Damage Type","object:Instigated By","actor:Damage Causer"]},
    {"id":"h","type":"variable","title":"Health","col":1,"row":0,"dy":140,"outputs":["float"]},
    {"id":"sub","type":"math","title":"−","col":2,"row":0,"dy":64,"inputs":["float","float"],"outputs":["float"]},
    {"id":"set","type":"set","col":3,"row":0,"breakpoint":true,"active":true,"inputs":["exec","float:Health"],"outputs":["exec","float"]},
    {"id":"conv","type":"math","title":"To String","col":4,"row":0,"dy":90,"inputs":["float"],"outputs":["string"]},
    {"id":"ps","type":"function","title":"Print String","subtitle":"Target is Kismet System Library","col":5,"row":0,"inputs":["exec","string:In String","bool:Print to Screen=true","bool:Print to Log=true","float:Duration=2.0"],"outputs":["exec"]}
  ],
  "links": ["ev -> set","h.out -> sub.in","ev.damage -> sub.in2","sub.out -> set.health","set -> ps","set.out -> conv.in","conv.out -> ps.instring"],
  "comments": [
    {"title":"BP_Player · paused at a breakpoint during PIE","nodes":["ev","h","sub","set","conv","ps"],"color":"#d19a2a"}
  ]
}
```

### C++ debugging and Live Coding

For C++ projects, the Level Editor toolbar's **Compile** button recompiles and reloads the game module on the fly, often without stopping PIE or SIE — but structural changes (new `UCLASS`/`UPROPERTY` layouts, headers, or modules) usually require ending PIE and doing a full build. For source-level stepping, attach your IDE debugger to the editor process; see [Build Rules, Modules & Debugging](doc:cpp/build-debugging).

### The PIE console and stat commands

While playing, press <kbd>`</kbd> (the key above Tab, often labeled `~` or `^`) to open the console input bar, type a command, and press Enter. Useful commands during PIE:

| Command | What it shows |
| --- | --- |
| `stat fps` | Frame rate and frame time. |
| `stat unit` | Frame, game, draw, and GPU times per frame. |
| `stat unitgraph` | Rolling graph of the same timing breakdown. |
| `stat game` | Game-thread time breakdown. |
| `stat scenerendering` | Rendering pass costs in the scene. |
| `t.MaxFPS 30` | Caps frame rate for testing; `t.MaxFPS 0` removes the cap. |

Press <kbd>Esc</kbd> to close the console. For a full list, see [Console Commands & CVars](doc:reference/console-commands-cvars).

## Common gotchas

| Symptom | Likely cause and fix |
| --- | --- |
| `WASD` does nothing, or the cursor is stuck | The game does not have mouse control, or the editor is capturing keys. Click the viewport, then use <kbd>Shift</kbd>+<kbd>F1</kbd> to release the cursor. |
| Player spawns inside a wall or on the wrong GameMode | Check the level's **World Settings > Game Mode Override** and the **Default Player Start**; try Default Player Start instead of Camera Location. |
| Input ignored while Simulating | Simulate has no PlayerController. Use Possess (PIE) to send player input. |
| Changes disappear after stopping | Use Keep Simulation Changes (<kbd>K</kbd>) on selected actors, or change defaults/assets while PIE runs. |
| Physics/Blueprint logic runs during a render | Tools like Unreal Canvas's Viewport Render start PIE by default; use Editor World mode where available. |
| Standalone cannot pause or stop | Standalone runs in another process; close its window. Use Selected Viewport or New Editor Window for pausable iteration. |
| Blueprint nodes won't edit in PIE | Graphs are read-only during play. Stop the session, or use Blueprint defaults and Keep Simulation Changes. |
| Multiplayer client 2 never appears | Check **Number of Players** and **Run Under One Process** in the Play settings; ensure you are not in Standalone display mode. |

## Where to go next

- [Blueprint Overview & Editor](doc:blueprints/overview) — set breakpoints and inspect graphs in context.
- [C++ Build Rules, Modules & Debugging](doc:cpp/build-debugging) — debug the editor and packaged builds.
- [Keyboard Shortcuts](doc:reference/shortcuts) and [Console Commands & CVars](doc:reference/console-commands-cvars) — the full shortcut and command references.
- [Multiplayer & Networking](doc:gameplay/networking) — go deeper on Listen Server and Client testing.
