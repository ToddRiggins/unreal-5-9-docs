---
title: "Keyboard Shortcuts for Unreal Engine 5.9"
description: "Verified Unreal Editor 5.9 shortcuts for viewport navigation, transforms, PIE, Blueprint graphs, node alignment, and view modes — plus how to remap and export them."
section: reference
order: 2
level: Beginner
tags: [shortcuts, hotkeys, viewport, blueprints, editor]
updated: "2026-12-17"
official:
  - title: "Viewport Controls"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/viewport-controls-in-unreal-engine?application_version=5.9"
  - title: "Blueprint Editor Cheat Sheet"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprint-editor-cheat-sheet-in-unreal-engine?application_version=5.9"
  - title: "Playing and Simulating in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/playing-and-simulating-in-unreal-engine?application_version=5.9"
  - title: "Customizing Keyboard Shortcuts"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/customizing-keyboard-shortcuts-in-unreal-engine?application_version=5.9"
---

The tables below collect the default shortcuts from Epic’s 5.9 **Viewport Controls**, **Blueprint Editor Cheat Sheet**, **Playing and Simulating**, and **Viewport Toolbar** pages. Shortcuts can be rebound per user, so if a key does nothing in your editor, check **Edit → Editor Preferences → General → Keyboard Shortcuts** or press **Ctrl+Alt+K**.

:::tip Ctrl+K on this site
In this documentation site, **Ctrl+K** opens the site search palette. Unreal Editor's own shortcuts are unchanged — use **Ctrl+K** only after returning focus to the editor window.
:::

## Viewport navigation (perspective)

| Control | Action |
| --- | --- |
| **Hold LMB + drag** | Move forward/back and rotate left/right (legacy/game-style navigation) |
| **Hold RMB + drag** | Rotate the camera to look around |
| **Hold LMB + hold RMB + drag** (or **MMB + drag**) | Move up, down, left, and right without rotating |
| **Hold RMB + W / A / S / D** | Move forward / left / backward / right |
| **Hold RMB + E / Q** | Move up / down in global space |
| **Hold RMB + R / F** | Move up / down in local space |
| **Hold RMB + scroll** | Increase / decrease camera speed |
| **Hold RMB + Z / C** | Raise / lower camera field of view |
| **Scroll MMB up/down** | Move the camera forward or backward in increments |
| **F** | Focus the camera on selected actor(s) |

In **orthographic** views: **RMB drag** pans, **LMB drag** creates a marquee selection, **LMB + RMB drag** moves forward/back, and **scroll** zooms in increments.

## Orbiting, selecting, and display

| Control | Action |
| --- | --- |
| **Alt + LMB + drag** | Orbit around the pivot / point of interest |
| **Alt + RMB + drag** | Dolly (zoom) toward and away from the pivot |
| **Alt + MMB + drag** | Track left, right, up, and down |
| **LMB click** | Select the actor under the cursor |
| **Ctrl or Shift + LMB click** | Add an actor to the current selection |
| **LMB drag (orthographic)** | Marquee select (replaces selection) |
| **G** | Toggle **Game View** (hide editor icons, gizmos, and volume outlines) |
| **Ctrl + R** | Toggle real-time rendering in the active viewport |
| **F11** | Toggle immersive mode (full-screen viewport) |
| **Ctrl + 0…9** | Save the current view as a camera bookmark |
| **0…9** | Jump to a saved camera bookmark |
| **P** | Show or hide the navigation mesh (NavMesh) |
| **T** | Toggle translucent selection |

## View modes and orthographic views

| Control | Action |
| --- | --- |
| **Alt + G** | Perspective view |
| **Alt + H / Alt + J / Alt + K** | Front / Top / Left orthographic view |
| **Alt + Shift + H / J / K** | Back / Bottom / Right orthographic view |
| **Alt + 2** | Wireframe |
| **Alt + 3** | Unlit |
| **Alt + 4** | Lit |
| **Alt + 5** | Detail Lighting |
| **Alt + 6** | Lighting Only |
| **Alt + 7** | Light Complexity |
| **Alt + 8** | Shader Complexity |
| **Alt + 0** | Lightmap Density |

## Transform tools and actor editing

| Control | Action |
| --- | --- |
| **Q** | Select tool (hide gizmo) |
| **W** | Translate / Move tool |
| **E** | Rotate tool |
| **R** | Scale tool |
| **Spacebar** | Cycle through Move, Rotate, and Scale tools |
| **LMB drag a gizmo handle** | Transform along the chosen axis or plane |
| **Alt + LMB + drag a gizmo** | Duplicate the selected actor while transforming |
| **Ctrl + W** | Duplicate the selected actor at the same coordinates |
| **Alt + MMB + drag on a translation handle** | Temporarily move the actor’s pivot |
| **Z** (tap or hold) | Toggle / hold surface snapping while translating |
| **X** (tap or hold) | Toggle / hold translation, rotation, or scale snapping |
| **V** (hold while translating) | Vertex snapping to geometry under the cursor |
| **End** | Drop the actor to the floor below |
| **Alt + End / Shift + End** | Drop pivot to floor / drop bounds to floor |
| **Ctrl + End** | Snap the selection origin to the nearest grid point |
| **H / Ctrl + H** | Hide selected actors / show all hidden actors |
| **Shift + E** | Select all actors sharing the same Static Mesh |
| **Ctrl + G / Shift + G** | Group selected actors / ungroup |
| **Ctrl + Shift + G** | Toggle Allow Group Selection |
| **Ctrl + C / Ctrl + X / Ctrl + V** | Copy / cut / paste actors |
| **Ctrl + D** | Duplicate selected actors |
| **Delete** | Delete selected actors |
| **F2** | Rename selected Outliner item |
| **Ctrl + A** | Select all actors in the level (hidden actors excluded) |
| **Esc** | Deselect actors — or stop a PIE/Simulate session |

## Level Editor, panels, and assets

| Control | Action |
| --- | --- |
| **Ctrl + N / Ctrl + O** | New level / open level |
| **Ctrl + S / Ctrl + Shift + S** | Save current asset or level / Save All |
| **Ctrl + Alt + S** | Save current level as a new file |
| **Ctrl + Z / Ctrl + Y** | Undo / redo (**Ctrl+Shift+Z** also redoes since 5.8) |
| **Ctrl + Space** | Open the **Content Drawer** |
| **Ctrl + P** | Open the **Global Asset Picker** |
| **Ctrl + B** | Find the selected actor’s asset in the Content Browser |
| **Alt + Shift + R** | Open the **Reference Viewer** for the selected asset |
| **Ctrl + Tab / Ctrl + Shift + Tab** | Next / previous editor tab |
| **Ctrl + Alt + K** | Open the **Keyboard Shortcuts** window (5.8+) |
| **F1** | Open documentation for the current tab |

## Play In Editor (PIE) and Simulate

| Control | Action |
| --- | --- |
| **Alt + P** | Play In Editor |
| **Alt + S** | Simulate In Editor |
| **Alt + Shift + P** | Play from the current camera position |
| **Shift + F1** | Release the mouse cursor to the editor during PIE |
| **F8** (local 5.9 source; some 5.9 docs list **F10**) | Eject from the Pawn; press again to re-possess. Verify in Editor Preferences → Keyboard Shortcuts if it differs |
| **Pause** (PIE toolbar) | Pause the session; Frame Skip advances one frame |
| **K** | **Keep Simulation Changes** on the selected actor |
| **Esc** | Stop the PIE or Simulate session |
| **~** (tilde) | Open/expand/close the PIE console |

## Blueprint Editor — navigation and editing

| Action | Shortcut |
| --- | --- |
| Compile Blueprint | **F7** |
| Save Blueprint | **Ctrl + S** |
| Undo / Redo | **Ctrl + Z / Ctrl + Y** |
| Find in this Blueprint | **Ctrl + F** |
| Find in any Blueprint | **Ctrl + Shift + F** |
| Find in Content Browser | **Ctrl + B** |
| Zoom to fit selection | **Home** |
| Zoom in / out | **Mouse wheel** |
| Zoom in beyond 1:1 | **Ctrl + mouse wheel** |
| Pan graph | **RMB drag** |
| Go to parent graph | **Page Up** |
| Enter child graph | **Page Down** |
| Cut / Copy / Paste nodes | **Ctrl + X / Ctrl + C / Ctrl + V** |
| Duplicate selection | **Ctrl + D** |
| Delete selected nodes | **Delete** |
| Rename node or edit comment | **F2** (or click the title) |
| Toggle breakpoint on node | **F9** |
| Clear all breakpoints | **Ctrl + Shift + F9** |
| Add comment around selection | **C** |
| Nudge selected nodes | **Arrow keys** |
| Straighten selected node connections | **Q** |
| Align Top / Bottom / Left / Right | **Shift + W / S / A / D** |
| Align Middle / Center | **Alt + Shift + W / S** |

## Blueprint Editor — selection, pins, and variables

| Action | Shortcut |
| --- | --- |
| Add to selection | **Shift + click** node |
| Toggle node in selection | **Ctrl + click** node |
| Marquee select (replace) | **LMB drag** |
| Marquee select (add) | **Shift + LMB drag** |
| Marquee select (remove) | **Ctrl + LMB drag** |
| Node-specific context menu | **Right-click** node |
| Open associated node/graph | **Double-click** node |
| Break all connections on a pin | **Alt + LMB click** pin |
| Move all connections from a pin | **Ctrl + LMB drag** pin |
| Connect pins | **LMB drag** from one pin to another |
| Create **Get** variable node | **Ctrl + LMB drag** variable into graph |
| Create **Set** variable node | **Alt + LMB drag** variable into graph |

## Blueprint creation shortcuts (press key + LMB)

| Action | Shortcut |
| --- | --- |
| Branch | **B + LMB** |
| Comment box | **C + LMB** |
| Delay | **D + LMB** |
| Sequence | **S + LMB** |
| Gate | **G + LMB** |
| For-Each Loop | **F + LMB** |
| MultiGate | **M + LMB** |
| Do N Times | **N + LMB** |
| Do Once | **O + LMB** |
| Event BeginPlay | **P + LMB** |

## Remapping and sharing shortcuts

1. Open **Edit → Editor Preferences → General → Keyboard Shortcuts** (or **Ctrl+Alt+K**).
2. Find a command by name or category. Each command accepts up to **two** bindings.
3. Click its binding field and press the new key combination. The change saves when you click outside the field.
4. If the combination is already bound, Unreal warns you. Click **Override** to steal the binding, or click elsewhere to cancel.
5. Remove a binding with the **Delete (X)** button.
6. Use **Export** / **Import** at the top of the Keyboard Shortcuts editor to move your keymap as an `.ini` file between machines.

:::note Editor Preferences vs Project Settings
Keyboard shortcuts are stored in editor preferences and apply to your user profile, not the project. For shared project behavior, document your bindings and export the keymap for teammates.
:::

## Next steps

- [How to read the C++ API](doc:reference/api-guide) and the [API Explorer](doc:reference/api-guide) for class references.
- [Console Commands & CVars](doc:reference/console-commands-cvars) for runtime debugging.
- [Play In Editor, Simulation & Debugging](doc:editor/play-in-editor) for the workflows behind the PIE shortcuts.
- [Blueprint Editor overview](doc:blueprints/overview) for graph concepts.
