---
title: "Chaos Destruction, Cloth & Groom (Hair)"
description: "Simulate destructible Geometry Collections with Chaos Destruction, author garments with Chaos Cloth and Dataflow, and render strand-based hair and fur with Groom in Unreal Engine 5.9."
section: rendering
order: 9
level: Intermediate
tags: [chaos, destruction, geometry-collection, fracture, cloth, dataflow, groom, hair, alembic]
updated: "2026-12-26"
official:
  - title: "Chaos Destruction in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/chaos-destruction-in-unreal-engine?application_version=5.9"
  - title: "Cloth Simulation in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/cloth-simulation-in-unreal-engine?application_version=5.9"
  - title: "Hair Rendering and Simulation"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/hair-rendering-and-simulation-in-unreal-engine?application_version=5.9"
---

Unreal Engine 5.9's **Chaos** physics suite goes well beyond rigid-body boxes and ragdolls. It powers real-time **Destruction** (fracturing meshes into clustered Geometry Collections), **Chaos Cloth** (garments, capes, flags, and multi-layer outfits driven by Dataflow), and **Groom** (strand-based hair and fur with LOD fallbacks and physics simulation).

---

## 1. Chaos Destruction (Geometry Collections & Fracture Mode)

Chaos Destruction turns ordinary Static Meshes into **Geometry Collections** (`UGeometryCollection`) that crack, shatter, and collapse dynamically under force, strain, or impacts.

### Creating and Fracturing a Geometry Collection

:::steps
1. Select one or more Static Mesh Actors in your level.
2. Switch to **Fracture Mode** (**`Shift + 6`** or **Selection Mode → Fracture**).
3. In the **Generate** panel, click **New** to convert the mesh into a **Geometry Collection Asset** (`GC_Pillar`).
4. Under **Fracture**, pick a fracture pattern and click **Fracture**:
   - **Uniform Voronoi:** Evenly distributed chunks (great for concrete, stone, bricks).
   - **Clustered Voronoi:** Groups small pieces around impact centers for realistic debris variety.
   - **Planar / Slice / Brick / Radial:** Ideal for wood planks, masonry walls, and glass panes.
5. Repeat fracturing on selected pieces to create **multi-level hierarchies** (Level 0 = whole pillar, Level 1 = large chunks, Level 2 = small rubble).
6. Use the **Explode Amount** slider in Fracture Mode to inspect internal faces and verify that your **Internal Material** slot is assigned cleanly.
:::

### Controlling Breakage: Damage Thresholds & Fields

| Concept | Where to configure | How it works |
| --- | --- | --- |
| **Damage Thresholds** | Geometry Collection Details → **Clustering → Damage Threshold** | Array of force thresholds per hierarchy level (e.g., `[500000, 50000, 5000]`). Higher values require heavier impacts to break. |
| **Anchor Field** (`FS_AnchorField_Generic`) | Place in level, overlap the base of a wall/pillar, add to the Geometry Collection's **Initialization Fields** array | Pins overlapping pieces as **Static** so the bottom of a wall stays rooted to the floor while the top shatters. |
| **Master Field** (`FS_MasterField`) | Spawn at explosion/bullet impact or trigger via Blueprint | Applies **External Strain** (breaks clusters), **Linear/Radial Velocity** (blasts chunks outward), or **Sleep/Disable** fields. |
| **Niagara Debris & Dust** | Enable **Notify Breaks / Collisions** on the Geometry Collection or use the **Chaos Niagara Data Interface** | Spawns dust clouds, sparks, and small non-colliding GPU pebbles automatically whenever clusters break. |

:::tip Keep Destruction fast at runtime
- Enable **Removal on Sleep** (under **Geometry Collection → Removal**) so small settled debris shrinks and vanishes after a few seconds instead of piling up physics bodies.
- Raise **Sleep Threshold Multiplier** so jittering chunks go to sleep promptly.
- For scripted hero collapses (a bridge crumbling in a cutscene), bake the simulation to a **Chaos Cache** (`ChaosCacheManager`) and play it back deterministically at a fraction of the CPU cost.
:::

---

## 2. Chaos Cloth (Panel Cloth Editor & Dataflow)

Unreal Engine 5.9 offers two cloth workflows depending on complexity:

| Workflow | Best for | How it works |
| --- | --- | --- |
| **Chaos Cloth Asset + Panel Cloth Editor (Dataflow)** | Modern layered garments, capes, coats, skirts, and reusable cloth setups | Uses a procedural **Dataflow** node graph (`UChaosClothAsset`) to import 2D/3D garment panels (e.g., from Marvelous Designer/Clo3D or Static/Skeletal Meshes), transfer skin weights, paint simulation masks (Max Distance, Backstop, AnimDrive), configure Chaos solver constraints, and attach to a character via **`UChaosClothComponent`**. |
| **Legacy Skeletal Mesh Clothing Paint** | Simple single-mesh flags, banners, or quick capes | Inside the **Skeletal Mesh Editor**, right-click a mesh section → **Create Clothing Data from Section**, apply it, and paint **Max Distance** directly on vertices with the **Activate Cloth Paint** brush. |

### Key Cloth Stability & Performance Settings

- **Physics Asset Collisions:** Cloth collides against capsules and tapered capsules in your character's **Physics Asset** (keep the capsule count lean—typically 12–20 capsules covering torso, pelvis, thighs, upper arms).
- **Backstop Distance & Radius:** Prevents cloth vertices from penetrating inward through the character's skin during fast animations.
- **Teleport Distance / Rotation Threshold:** Automatically resets cloth velocity when a character teleports or cuts between camera angles so capes don't stretch across the map.
- **Distance Disable (`ClothMaxDistanceScale` / LODs):** Disable cloth simulation smoothly past a set camera distance or on lower LODs so background NPCs fall back to pure skeletal skinning.

---

## 3. Groom (Strand-Based Hair & Fur)

The **Groom** system renders and simulates individual hair strands exported from DCC tools (XGen, Ornatrix, Yeti, Blender Hair Curves, Houdini) as **Alembic (`.abc`)** files.

### Setup Workflow

:::steps
1. Enable the **Groom** and **Alembic Groom Importer** plugins in **Edit → Plugins** and restart the editor.
2. Enable **Support Compute Skin Cache** in **Project Settings → Engine → Rendering → Optimizations** (required for deformed strand-based hair on animated skeletal meshes).
3. Import your `.abc` groom file into the Content Browser to create a **`UGroomAsset`**.
4. Right-click the `UGroomAsset` → **Create Binding**, and pick the target **Skeletal Mesh** to generate a **`UGroomBindingAsset`** that locks hair roots to deforming skin triangles.
5. Add a **`UGroomComponent`** as a child of your character's **Skeletal Mesh Component**, and assign both the **Groom Asset** and **Binding Asset**.
:::

### Groom LODs: Strands → Cards → Meshes

Rendering tens of thousands of individual strands up close looks photorealistic, but is wasteful at 20 meters away. Inside the **Groom Asset Editor**, configure progressive LODs:
- **LOD 0 (Close-up):** **Strands** — Individual curves shaded with Unreal's Marschner-based **Hair** shading model (dual specular lobes, melanin/redness/roughness controls).
- **LOD 1–2 (Mid-range):** **Cards** — Low-poly ribbon strips baked or authored with alpha-masked hair textures (massive GPU savings).
- **LOD 3 (Far / Mobile):** **Meshes** — Solid helmet/shell proxy mesh for distant silhouettes.

### Groom Physics
Enable **Enable Simulation** per hair group in the Groom Asset Editor (under **Physics**). Keep simulation enabled only on hero characters or close-up LODs, and tune **Bend Stiffness**, **Stretch Stiffness**, and **Air Drag** to prevent jitter on rapid head turns.

## Related Guides

- [Physics & Collision](doc:gameplay/physics-collision) — Chaos rigid bodies, collision channels, and Physics Assets.
- [Skeletal Meshes & Physics Assets](doc:animation/skeletal-mesh) — Authoring clean collision capsules for cloth and hair.
- [Niagara Visual Effects](doc:rendering/niagara) — Driving dust and debris particles from Chaos Destruction break events.
- [Control Rig, Modular Rigs & MetaHuman](doc:animation/control-rig-metahuman) — MetaHuman grooms and character rigging in 5.9.
