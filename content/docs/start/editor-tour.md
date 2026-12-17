---
title: "Unreal Editor Tour & Viewport Controls"
description: "A guided tour of the Unreal Editor 5.9 interface — menus, toolbars, viewport, Content Drawer, Outliner, Details, modes — plus verified navigation and transform controls."
section: start
order: 3
level: Beginner
tags: [editor, interface, viewport, panels, navigation, shortcuts]
updated: "2026-12-17"
official:
  - title: "Unreal Editor Interface"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-editor-interface?application_version=5.9"
  - title: "Viewport Controls"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/viewport-controls-in-unreal-engine?application_version=5.9"
  - title: "Viewport Toolbar"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/viewport-toolbar?application_version=5.9"
  - title: "Customizing Keyboard Shortcuts"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/customizing-keyboard-shortcuts-in-unreal-engine?application_version=5.9"
---

The Unreal Editor is a dockable workspace built around the **Level Editor**: a 3D viewport surrounded by panels for actors, assets, properties, and tools. The same layout scales from a blank level to a full virtual production stage — panels appear or change depending on the asset you open.

This tour covers the default Level Editor layout and the controls you will use every day. You can remap nearly every shortcut from **Edit → Editor Preferences → General → Keyboard Shortcuts** (also opened with **Ctrl+Alt+K** in 5.8+).

![Unreal Editor interface overview](media/editor-00.png "The Unreal Editor 5.9 interface: main toolbar, viewport toolbar, Level Viewport, Outliner, Details panel, and docked panels. Official Epic documentation image.")

## The default layout

| Region | What it does | Typical actions |
| --- | --- | --- |
| **Menu Bar** | File, Edit, Window, Tools, Build, Select, Actor, Help | Save, open Project Settings/Editor Preferences, switch layouts, open tools |
| **Main Toolbar** | High-level project actions | Save, enter a Level Editor Mode, play/simulate, access platform/build tools |
| **Viewport Toolbar** | Actions for the active viewport | Select/move/rotate/scale, snapping, camera speed, view mode, Show flags, preview scene settings |
| **Level Viewport** | The 3D scene you are editing | Select and transform actors, navigate, run PIE |
| **Content Drawer / Content Browser** | Project assets and folders | Import, search, create assets, drag into the level |
| **Outliner** | Hierarchical list of actors in the current level | Select, search, fold into folders, toggle visibility |
| **Details** | Properties of the selected actor, component, or asset | Edit transforms, meshes, materials, physics, collision, and component settings |
| **Bottom Toolbar** | Status and utility tools | Content Drawer, Output Log and command prompt, Tracing, Stall Log, Derived Data, Live Coding Compiler |

### What Every Core Panel Means

If you are opening the editor for the first time, these are the panels you will touch every day, in plain English:

| Panel | In plain English | Where to find it |
| --- | --- | --- |
| **Level Viewport** | The 3D window into your level. You fly the camera around, click objects to select them, and move, rotate, or scale them here. | Center of the editor |
| **Content Drawer / Content Browser** | Your project's asset library: meshes, materials, textures, sounds, Blueprints, and levels, organized in folders like files on disk. The Content Drawer is the slide-up version; the Content Browser is the docked version. | **Content Drawer** on the Bottom Toolbar or **Ctrl+Space**; **Window → Content Browser** |
| **Outliner** | A list of every object (Actor) currently placed in the level, like a layer list. Select, rename, group into folders, hide, or attach objects here. | Upper right |
| **Details panel** | The settings of whatever is selected: position, mesh, material, collision, lights, and so on. Select something first, then edit it here. | Right side, below the Outliner |
| **World Settings** | Settings for the whole level rather than one object, such as the **Game Mode Override**, gravity, and **Kill Z** (the height below which falling objects are destroyed). | **Window → World Settings** |
| **Toolbar (Modes, Play, Platforms)** | The main toolbar along the top. The **Mode** dropdown switches between Select, Landscape, Foliage, and other tools; **Play** runs your game inside the editor (Play In Editor); platform and packaging tools build the game for a target platform. | Top of the editor |
| **Place Actors / Quick Add (+)** | Ways to add things to the level. The **Place Actors** panel lists common objects (lights, shapes, volumes) to drag in; the **+** (Quick Add) button on the Main Toolbar offers quick creation and placement commands. | **Window → Place Actors**; **+** on the Main Toolbar |
| **Output Log / Message Log** | The Output Log prints engine messages, warnings, and errors and accepts console commands. The Message Log collects results from operations such as map checks and Blueprint compiles. | **Window → Output Log**; **Window → Message Log** |

A simple way to remember the layout: the **Content Browser** holds what you *can* use, the **Viewport** and **Outliner** show what you *have placed*, and **Details** shows the settings of what you *selected*.

You can rearrange, close, or dock almost every panel by dragging its tab. The **Window** menu re-opens closed panels, and **Window → Load Layout / Save Layout** manages named layouts. If a panel disappears, re-open it from the Window menu instead of restarting the editor.

### Menu Bar

The **File** menu handles levels, projects, importing, packaging, and editor exit. **Edit** holds Undo/Redo, Editor Preferences, Project Settings, and search. **Window** controls panels and layouts. **Tools** opens specialized editors (Modeling, Fracture, Foliage, and so on). **Build** contains lighting/geometry build commands. **Select**, **Actor**, and **Help** round out the bar.

### Main Toolbar and Level Editor Modes

The Mode dropdown on the Main Toolbar changes the primary tool for the Level Viewport:

| Mode | Shortcut | Use it for |
| --- | --- | --- |
| **Select** | Shift+1 | Default actor selection and transforms |
| **Landscape** | Shift+2 | Sculpting and painting terrain |
| **Foliage** | Shift+3 | Painting instanced foliage |
| **Mesh Paint** | Shift+4 | Painting vertex colors and texture data on meshes |
| **Modeling** | Shift+5 | In-editor polygonal modeling |
| **Fracture** | Shift+6 | Destructible geometry and Chaos fracturing |
| **Brush Editing** | Shift+7 | Geometry brushes / volumes |
| **Animation** | Shift+8 | Placing and previewing animation in the level |

The Play controls sit beside the Modes: **Play** starts Play In Editor, while the dropdown exposes **Simulate**, **Mobile Preview**, **New Editor Window**, **Standalone Game**, and multiplayer options.

### Bottom Toolbar

The bottom bar is small but important:

- **Content Drawer** — a temporary Content Browser that slides up and hides when it loses focus (**Ctrl+Space**).
- **Output Log** — logs, warnings, Python interpreter, and console command entry.
- **Tracing** — start/stop Unreal Insights traces and snapshot the trace buffer without leaving the editor.
- **Stall Log** — inspect stalls recorded during the session.
- **Derived Data** — monitor and manage DDC activity.
- **Live Coding Compiler** — compile and patch C++ changes while the editor is open when the change is supported.

## The Level Viewport

The viewport is your window into the world. Click inside it and select actors with **LMB**; hold **Shift** or **Ctrl** while clicking to add to the selection. In orthographic views, **LMB drag** creates a marquee selection box.

### Looking around

These defaults come from Epic’s 5.9 **Viewport Controls** page for a regular mouse in perspective view:

| Input | Action |
| --- | --- |
| **Hold RMB + drag** | Rotate the camera to look around |
| **Hold RMB + W / A / S / D** | Move forward / left / backward / right |
| **Hold RMB + E / Q** | Move up / down in global space |
| **Hold RMB + scroll** | Increase / decrease camera movement speed |
| **Hold LMB + drag** | Move forward/back and rotate left/right |
| **Hold LMB + hold RMB + drag** (or **MMB + drag**) | Move up, down, left, and right without rotating |
| **Scroll MMB up/down** | Move the camera forward/back in increments |
| **F** | Focus the selected actor at the center of the view |
| **Alt + LMB + drag** | Orbit around the pivot or selected point of interest |
| **Alt + RMB + drag** | Dolly (zoom) toward and away from the pivot |
| **Alt + MMB + drag** | Track left, right, up, and down |
| **RMB + Z / C** | Raise / lower camera field of view |

In an **orthographic** view, **RMB drag** pans, **LMB drag** marquee-selects, and **scroll** zooms in steps. Switch views with **Alt+G** (Perspective), **Alt+H** (Front), **Alt+J** (Top), and **Alt+K** (Left).

### Transform tools and gizmos

Unreal uses a Z-up coordinate system: red is X, green is Y, and blue is Z. The active gizmo is selected with **Q** (Select), **W** (Translate), **E** (Rotate), **R** (Scale), or **Spacebar** to cycle through them.

- **Translate:** drag an arrow to move along one axis, a colored square to move in a plane, or the center handle to move freely. Hold **Alt** while dragging to duplicate the actor.
- **Rotate:** drag the colored arcs to rotate around an axis, the outer white arc to rotate around the camera axis, or drag between the arcs for free rotation (arc ball).
- **Scale:** drag the cube handles to scale per axis, the triangles between axes to scale on a plane, or the center cube to scale uniformly. **Scale always operates in local space.**
- **Pivot:** **Alt+MMB drag** on a translation handle temporarily moves the pivot; **Ctrl+W** duplicates the selected actor in place.

The coordinate-space button in the viewport toolbar switches translation and rotation between **World**, **Local**, **Parent**, and (when enabled in Gizmos preferences) **Explicit** space. A globe icon means world space; a cube-like icon means local.

### Snapping

Tap or hold **X** to toggle translation, rotation, or scale grid snapping for the active tool. Tap or hold **Z** to toggle surface snapping while moving an actor, and hold **V** while dragging with the Move tool to snap to vertices of other geometry. Snapping increments are configured in the viewport toolbar and **Editor Preferences → Level Editor → Viewports**.

### View modes, Show flags, and performance

The **Viewport Toolbar** above the viewport (redesigned in 5.6) groups transform/snapping controls, camera tools, view mode and Show flags, scalability, and layout options. Useful defaults:

| Shortcut | Mode |
| --- | --- |
| **G** | Toggle **Game View** — hide editor-only icons, gizmos, and volume outlines |
| **Ctrl+R** | Toggle real-time rendering in the active viewport |
| **F11** | Immersive mode (full-screen viewport) |
| **Alt+2** | Wireframe |
| **Alt+3** | Unlit |
| **Alt+4** | Lit |
| **Alt+5** | Detail Lighting |
| **Alt+6** | Lighting Only |
| **Alt+7** | Light Complexity |
| **Alt+8** | Shader Complexity |
| **Alt+0** | Lightmap Density |

When real-time rendering is disabled, the viewport stops updating dynamic effects such as volumetric clouds; the toolbar shows a warning indicator that resets the changed setting when clicked. **Scalability** controls under the viewport menu and **Settings → Engine Scalability Settings** change shadow, texture, effects, and anti-aliasing quality together.

### Camera bookmarks and viewport layouts

Press **Ctrl+0…9** to save the current camera position and **0…9** to return to it. Viewport layout buttons switch between single and multi-view layouts; the maximize toggle fills the viewport area with the active view. You can save window layouts from the Window menu.

## Content Drawer and Content Browser

The **Content Browser** is the permanent dockable asset browser; the **Content Drawer** is the temporary overlay (**Ctrl+Space**) that hides when you click away. Both mirror the project’s `Content/` folder:

- **Add/Import**: create Blueprint Classes, Levels, Materials, and other assets, or import FBX, textures, audio, and data files.
- **Search and Filters**: filter by asset type and search names; **Alt+Shift+R** opens the **Reference Viewer** for dependencies.
- **Collections**: group assets without moving files on disk.
- **Migrate**: copy selected assets and their dependencies to another project.
- **Save All**: **Ctrl+Shift+S**; individual assets save with **Ctrl+S**.

The drawer is ideal while blocking out a level, while the full Content Browser is better for organizing folders, tags, and bulk operations. The dedicated guide is [Content Browser & Asset Management](doc:editor/content-browser-assets).

## Outliner

The **Outliner** lists every actor in the current level in a tree. Use the search box and filter to find actors by name, type, or folder. Clicking selects the actor in the viewport; double-clicking focuses it (**F** also focuses). Right-click an actor for context actions such as **Edit**, **Rename (F2)**, **Duplicate**, **Delete**, **Attach To**, **Visibility**, and **Folder** management. Folders in the Outliner are organizational only — they are not separate levels and do not affect runtime behavior.

## Details panel

The **Details** panel is the property sheet for the current selection. It is searchable and grouped into collapsible categories:

- **Transform** for Location, Rotation, Scale, Mobility, and coordinate space.
- **Static Mesh / Skeletal Mesh** references and material slots.
- **Physics**, **Collision**, **Lighting**, **Rendering**, **Tags**, and component-specific settings.
- **All Class Defaults** when nothing is selected (for the current Blueprint/CDO context) and **Component** trees when editing Blueprints.

Edited fields show a reset arrow to return to the default. Multi-selection shows values that differ as **Multiple Values**; typing a value overwrites it for all selected actors.

## Preferences and layouts worth setting early

| Preference | Where | Why |
| --- | --- | --- |
| **Keyboard Shortcuts** | Edit → Editor Preferences → General → Keyboard Shortcuts | Export/import `.ini` keymaps between machines |
| **Viewport controls & look** | Editor Preferences → Level Editor → Viewports | Mouse sensitivity, camera speed, arcball rotation, gizmo size |
| **Gizmo presets** | Editor Preferences → Gizmos | UE Classic, Maya-style, or custom interaction and appearance |
| **Auto Save** | Editor Preferences → Loading & Saving | Set save interval and recovery behavior |
| **Source Code Editor** | Editor Preferences → Source Code | Pick Visual Studio, Rider, or VS Code for double-clicking C++ |
| **Live Coding** | Editor Preferences → Live Coding | Enable/disable patching and console/compile behavior |

## Practice: a five-minute orientation

:::steps
1. Open any template project and press **Ctrl+Space** to open the Content Drawer. Close it by clicking in the viewport.
2. Click an actor in the Outliner, press **F** to focus it, then press **W**, **E**, and **R** to inspect each gizmo.
3. Hold **Alt+LMB** and orbit around the actor; hold **Alt+RMB** and dolly closer.
4. Press **G** to see the scene as it looks in game, then press **G** again to bring back editor helpers.
5. Select the actor and edit its **Location** in the Details panel. Press **Ctrl+Z** to undo.
6. Press **Alt+P** to play, **Shift+F1** to free the cursor, then **Esc** to stop.
:::

## Next steps

Now create a project step by step in [Create Your First 5.9 Project](doc:start/first-project). For detailed workflows, continue with [Actors, Levels & the Outliner](doc:editor/actors-levels-outliner), [Play In Editor, Simulation & Debugging](doc:editor/play-in-editor), and the full [Keyboard Shortcuts](doc:reference/shortcuts) reference.

:::tip Source of truth
Viewport and Blueprint shortcut defaults are taken from Epic’s 5.9 **Viewport Controls**, **Viewport Toolbar**, and **Blueprint Editor Cheat Sheet** pages. If a shortcut does not match, check **Editor Preferences → Keyboard Shortcuts** — you may have a custom or template keymap.
:::
