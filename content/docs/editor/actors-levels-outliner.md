---
title: "Actors, Levels & the Outliner"
description: "Understand Actors, Assets, Components, and Levels; place and transform Actors with gizmos and snapping; organize scenes in the Outliner; and learn the Actor lifecycle."
section: editor
order: 2
level: Beginner
tags: [actors, levels, outliner, transform, editor]
updated: "2027-01-02"
official:
  - title: "Placing Actors in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/placing-actors-in-unreal-engine?application_version=5.9"
  - title: "Transforming Actors in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/transforming-actors-in-unreal-engine?application_version=5.9"
  - title: "Outliner in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/outliner-in-unreal-engine?application_version=5.9"
  - title: "Levels in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/levels-in-unreal-engine?application_version=5.9"
  - title: "Unreal Editor Interface"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-editor-interface?application_version=5.9"
---

A level is the world the player sees and touches; Actors are the individual things in it. Before building gameplay you need a clear mental model of how classes, assets, actors, and components relate, plus fluency with the Place Actors panel, the Level Viewport, and the Outliner.

![The default Unreal Editor layout: Level Viewport, Outliner, Details panel, Content Drawer, and bottom toolbar.](media/editor-00.png "The Level Editor layout in Unreal Engine 5.9: Level Viewport (4), Outliner (5), Details panel (6), Content Drawer (7), and bottom toolbar (8).")

## Actors, Assets, and Components

| Term | What it is | Where it lives | Example |
| --- | --- | --- | --- |
| Class | A C++ class or Blueprint defining behavior and properties. | Compiled code or a `.uasset` Blueprint. | `ACharacter`, `BP_Door` |
| Actor | An **instance** of an actor class placed in a level. | The level (`.umap`) and Outliner. | This `BP_Door` at the corridor's end |
| Asset | A piece of project content. | Content Browser (`/Game/...`). | Static Mesh, Material, Texture, Blueprint, Sound |
| Component | An object owned by an Actor adding capabilities, appearance, or a transform. | Inside the Actor; edited in Details. | `UStaticMeshComponent`, `UPointLightComponent` |

A `StaticMeshActor` in a level is an Actor; the Static Mesh it renders is the Asset. Actors own scene components (with transforms, nested under a parent) and non-scene actor components (logic only). In C++, Actors derive from `AActor`, components from `UActorComponent` or `USceneComponent`, and all trace back to `UObject`. See [UObject, AActor, Components & Lifecycle](doc:cpp/architecture-and-lifecycle).

### Asset vs. Actor vs. Component

Think of a board game: the pieces in the box are **assets**, a piece placed on the board is an **actor**, and the parts glued onto that piece are **components**.

| Concept | Plain meaning | Everyday game example |
| --- | --- | --- |
| **Asset** | A file of project content in the Content Browser. It is the "recipe" or raw material, not something in the world yet. | A crate's Static Mesh, a wood Material, a door-creak Sound Wave, the `BP_Door` Blueprint |
| **Actor** | An object placed (or spawned) in a level. Many Actors can share the same asset, and each one has its own position and settings. | The crate sitting in the warehouse, this particular door at the end of the corridor, a light, the player character |
| **Component** | A building block owned by an Actor. Components give the Actor its look, sound, collision, movement, or logic. | The crate Actor's Static Mesh Component, a torch's Point Light Component and fire particles, the character's camera |

Editing an asset changes every Actor that uses it; editing one placed Actor changes only that instance. Dragging `BP_Door` from the Content Browser into the level creates an Actor instance of that Blueprint class.

### The component hierarchy

Components build on each other. Each level of the hierarchy adds one capability:

| Class | What it adds | Has a transform? | Examples |
| --- | --- | --- | --- |
| **`UActorComponent`** | Logic or data attached to an Actor, with no position of its own. | No | A custom Health or Inventory component, movement components such as `UCharacterMovementComponent` or `UProjectileMovementComponent` |
| **`USceneComponent`** | A **transform** (Location, Rotation, Scale) and **parent-child attachment**, so it can sit somewhere relative to the Actor and follow its parent. | Yes | `USpringArmComponent`, `UCameraComponent`, `UAudioComponent`, light components |
| **`UPrimitiveComponent`** | Geometry that can be **rendered** and/or **collided with** (a subclass of `USceneComponent`). | Yes | `UStaticMeshComponent`, `USkeletalMeshComponent`, shape components such as `UBoxComponent`, `USphereComponent`, and `UCapsuleComponent` |

So every Primitive Component is a Scene Component, and every Scene Component is an Actor Component. A logic-only component such as Health never appears in the 3D view; a camera or light has a position but no visible shape of its own; a mesh or collision shape has both a position and geometry.

### Root Component

Every Actor that exists in space has one **Root Component**, a Scene Component at the top of its component tree. The root's transform *is* the Actor's transform: moving the Actor moves the root, and every attached child component moves with it. Actors with no Root Component have no position in the world.

In a typical character, the **Capsule** collision component is the root, with the Skeletal Mesh attached to it and a Spring Arm attached to it carrying the Camera. In a simple prop, the Static Mesh Component itself is usually the root. When you build a Blueprint, the **Components** panel shows this tree, and you can drag components onto each other to change parents.

## Placing Actors

1. **Place Actors panel** — **Window > Place Actors**, then drag from the panel into the viewport. It has a search bar, category tabs (**Recently Placed** keeps the last 20 types, project-specific; **Basic**, **Lights**, **Shapes**, **Cinematic**, **Visual Effects**, **Geometry**, **Volumes**, **All Classes**), and an asset view.
2. **Drag from the Content Browser** — Blueprints place an instance; Static Meshes place a `StaticMeshActor`; Skeletal Meshes place a `SkeletalMeshActor`; Sound Cues and Sound Waves place an `AmbientSound`.
3. **Viewport context menu** — with an asset selected, right-click the viewport and choose it under **Place Actor**. You can also right-click existing Actors and choose **Replace Selected Actors with** to swap them for the selected Content Browser asset.
4. **Class Viewer** — **Tools > Class Viewer** lists all classes; placeable Actors are tinted blue and can be dragged into the viewport.

## Transforming Actors

Transforms have **Location** (X, Y, Z in centimeters; Z is up), **Rotation**, and **Scale**. Edit them in the Details panel's **Transform** section (drag or type values). With multiple actors selected, differing fields read **Multiple Values**, and typing overwrites that axis for all selected actors. Rows have **Reset to Default** buttons, Scale can be locked for uniform scaling, and a dropdown beside each label toggles relative (parent-relative) versus world values.

Interactive editing uses color-coded gizmos: red is X, green is Y, blue is Z.

| Tool | Shortcut | How to use it |
| --- | --- | --- |
| Translation | <kbd>W</kbd> | Drag an arrow for one axis, a square for a plane (XY/XZ/YZ), or the center handle for all axes; the mouse wheel moves along the view direction. **Alt+drag** an arrow duplicates while moving; tapping **Alt** while dragging places copies at the current spot. |
| Rotation | <kbd>E</kbd> | Drag an arc to rotate around the perpendicular axis; the outer white arc rotates around the camera axis. Drag between arcs (arc ball) for free rotation. |
| Scale | <kbd>R</kbd> | Drag a cube handle for one axis, a triangle for two axes, or the center cube for proportional scaling. The Scale gizmo always uses local space. |

<kbd>Space</kbd> cycles gizmo types and <kbd>Q</kbd> hides the gizmo. Hold or tap <kbd>Z</kbd> for surface snapping, <kbd>X</kbd> for grid snapping in the current gizmo mode, and hold <kbd>V</kbd> for vertex snapping while translating. Snap values sit at the top-left of the viewport.

### Coordinate spaces

The transform-mode button in the viewport toolbar cycles the reference space for interactive translation and rotation:

- **World** — axes align with the world (the default).
- **Local** — axes follow the actor's orientation.
- **Parent** — axes follow the parent's orientation.
- **Explicit** — parent axes for translation, gimbal axes for rotation; enable under **Editor Preferences > Gizmos > Gizmo Interaction > Additional Coordinate Systems**.

Temporarily move an actor's pivot (the point it rotates and scales around) with **Alt+Middle-click** on a translation handle. Gizmo presets, appearance, interaction, and a legacy 5.7-style gizmo live in **Editor Preferences > Gizmos**.

## The Outliner

The Outliner, docked upper-right by default, lists every Actor in the level as a hierarchy. Up to four instances can be open, each with its own columns and filters (**Window > Outliner**).

- **Left-click** selects an Actor; **right-click** opens the viewport context menu.
- **Left-click and drag** one Actor onto another to attach it as a child.
- Press <kbd>F</kbd> to frame a selected Actor in the viewport, or scroll the Outliner to an Actor selected in the viewport.
- Click the **eye** button to hide or reveal an Actor.
- Create, move, and delete **content folders** to group Actors. These folders are organization only.
- Toggle **Always Frame Selection** in the Settings menu to stop the Outliner following viewport selections.

Searching filters live; multiple terms must all match, and the Content Browser's advanced operators work (`-Sky` excludes skylights, `+Sky` matches "Sky" exactly). Search covers all columns, even hidden ones. Save searches as custom filters under the Filter dropdown (stored per user across projects). Right-click column headers to show or hide columns.

## Levels

In C++, each loaded level is a [`ULevel`](../../../api/classes/ULevel/index.html), which contains the level's actors.

A Level is all or part of the game world, saved as a `.umap` file — hence Levels are often called Maps. A minimal level holds the `.umap`, environment Actors (Static Mesh Actors, Landscape, and so on), a player character (typically a Pawn with a Skeletal Mesh), lights, and sounds; complex levels add streaming, post-processing, and VFX.

Create levels from **File > New Level** (or the Content Browser), then **File > Save Current Level**. Each level has its own **World Settings** (**Window > World Settings**) for level-specific overrides: **Game Mode Override**, world gravity, **Kill Z**, lightmass, navigation, and **World Partition** setup.

Larger worlds split across multiple levels. The **Levels** window (**Window > Levels**) manages a persistent level plus sublevels, showing what is loaded or visible and letting you add existing levels. Streaming runs automatically by distance (World Partition cells or World Composition), through volumes, or from Blueprint/C++ calls; see [World Partition, Streaming & Data Layers](doc:world/world-partition).

## Actor lifecycle at a glance

| Stage | C++ | Blueprint | When it runs |
| --- | --- | --- | --- |
| Construction / defaults | Constructor | Class Defaults; Construction Script | Constructor runs for the Class Default Object and each instance. Construction Script runs when placed or when a property/transform changes. |
| Editor post-placement | `OnConstruction` | Construction Script | When built in the editor or spawned with construction. |
| Component init | `PostInitializeComponents` | — | After components are initialized, before gameplay. |
| Begin play | `BeginPlay` | Event BeginPlay | When gameplay starts (PIE, Standalone, packaged game), after all actors exist. |
| Per-frame | `Tick` | Event Tick | Each frame while ticking is enabled. |
| End play | `EndPlay` | Event End Play | When PIE stops, the level unloads, the actor is destroyed, or the game exits. |
| Destruction / GC | `BeginDestroy`, garbage collection | — | When no longer referenced and collected. `UPROPERTY` references keep objects alive. |

Keep constructors cheap; do gameplay setup in `BeginPlay`. `EndPlay` is where you unbind delegates, stop timers, and release handles. Full details: [UObject, AActor, Components & Lifecycle](doc:cpp/architecture-and-lifecycle).

## Pitfalls and next steps

- Dragging a Blueprint into the viewport places an **instance**; open the asset to edit the class.
- Scaling a parent scales attached children; move pivots deliberately when rotating groups.
- If an actor feels "stuck", check the grid snap icons at the viewport's top-left.
- Deleting a folder in the Outliner deletes or re-parents its Actors.
- Sublevels that are not loaded do not appear in the main Outliner; check the Levels window.

Continue with [Play In Editor, Simulation & Debugging](doc:editor/play-in-editor), [Blueprint Overview & Editor](doc:blueprints/overview), or [C++ Getting Started](doc:cpp/getting-started).
