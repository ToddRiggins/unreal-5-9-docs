---
title: "Skeletal Mesh Pipeline & 5.9 Updates"
description: "Import skinned FBX meshes in UE 5.9, edit them in the Skeletal Mesh Editor, manage LODs, skin weights, Physics Assets, sockets and morph targets, and use Retain Polygons."
section: animation
order: 5
level: Beginner
tags: [skeletal-mesh, fbx, import, lods, skin-weights, physics-asset, sockets, morph-targets, quads]
updated: "2026-12-17"
official:
  - title: "Skeletal Mesh Editor"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletal-mesh-editor-in-unreal-engine?application_version=5.9"
  - title: "Importing Skeletal Meshes Using FBX"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/importing-skeletal-meshes-using-fbx-in-unreal-engine?application_version=5.9"
  - title: "FBX Skeletal Mesh Pipeline"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/fbx-skeletal-mesh-pipeline-in-unreal-engine?application_version=5.9"
  - title: "Skeletal Mesh Animation System"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletal-mesh-animation-system-in-unreal-engine?application_version=5.9"
---

A **Skeletal Mesh** is the skinned geometry of a character or animated object. It references a **Skeleton** asset for its bone hierarchy and, usually, a **Physics Asset** for collision and ragdolls. In Unreal Engine 5.9, the new **Retain Polygons** option preserves quad topology on import so you can select and paint quads in the Skeletal Mesh Editor and export them back to FBX.

![Skeletal Mesh Editor overview](media/skeletal-00.png "Skeletal Mesh Editor overview: Toolbar, Skeleton Tree and Asset Details, Viewport, and Preview Scene Settings / Morph Target Previewer. Official Epic documentation image.")

## Skeletal Mesh Editor layout

| Panel | What it does |
| --- | --- |
| **Toolbar** | Reimport base mesh and LODs, Cloth Paint, and Make Static Mesh |
| **Asset Details** | Materials, LOD Info, Reduction Tool, LOD Settings, Clothing, Mesh, Animation Rig, Physics, Lighting, Skeletal Mesh settings, Import Settings, File Path, Skin Weights, Ray Tracing, Sampling |
| **Skeleton Tree** | Skeleton hierarchy; create and edit **Sockets** and configure **Animation Retargeting** settings |
| **Viewport** | Previews mesh, skeleton, animation, and editing tools |
| **Preview Scene Settings / Morph Target Previewer** | Preview mesh, animation, lighting, post process, and morph target edits |

### Toolbar and reimporting

![Skeletal Mesh Editor toolbar](media/skeletal-01.png "The Skeletal Mesh Editor toolbar provides reimport, Cloth Paint, and Make Static Mesh actions. Official Epic documentation image.")

| Option | What it does |
| --- | --- |
| **Reimport Base Mesh** | Opens the original source FBX with a new import options window |
| **Reimport Base Mesh With New File** | Imports a new FBX and tries to reassign existing Materials, Bones, and assets, asking permission when no exact match exists |
| **Reimport Base Mesh + LODs** | Reimports the source file including the base LOD and custom LODs |
| **Reimport Base Mesh + LODs With New File** | Imports base mesh, base LOD, and custom LODs from new files |
| **Reimport Content** | Reimports only Geometry or only Skinning and Weights for the base LOD |

![Reimport Base Mesh button](media/skeletal-02.png "Reimport Base Mesh can reopen the source FBX, swap in a new file, or reimport LODs and content selectively. Official Epic documentation image.")

**Cloth Paint** opens the Clothing panel for cloth materials and behavior. **Make Static Mesh** creates a Static Mesh asset from the Skeletal Mesh's current pose.

### Asset Details highlights

- **Mesh:** **Skeleton (Mesh)**, **Default Animation Rig** (associated Control Rig), **Physics Asset**, **Shadow Physics Asset**, **Enable Per Poly Collision**, and **Post Process Anim Blueprint** (runs after the main Anim Instance's Animation Blueprint for shared AnimDynamics or Skeletal Controls).
- **LOD Info:** **LOD Hysteresis** (reduces threshold flicker), **Bones to Prioritize** / **Sections to Prioritize** with **Weight of Prioritization**, **Bake Pose** / **Bake Pose Override**, **Bones to Remove**, and **Source Import Filename**. **Sections** includes **Generate Up To** to limit which LODs use a material.
- **LOD Settings:** a data asset plus streaming options including **Stream LODs**, **Max Num Streamed LODs**, and **Max Num Optional LODs**.
- **Ray Tracing:** **Ray Tracing Min LOD** and **Cloth LOD Bias Mode** (*Mapping to Same LOD*, *Mapping to a Min LOD*, *Mappings to Any LOD*).

## Importing a skinned FBX

The FBX pipeline uses **FBX 2020.2**; other versions can be incompatible. In your DCC, select mesh and joints, align the skeleton root to the world origin, and export. The Skeletal Mesh pivot is always the root bone, so its scene position does not matter after import.

1. In the Content Browser, click **Import** and choose the FBX.
2. In **FBX Import Options**, click **Import** or **Import All**.
3. Select an existing **Skeleton** if the mesh shares one; otherwise the importer creates a new Skeleton and Skeletal Mesh.
4. Check **Import Content Type**: *Geometry and Skinning Weights*, *Geometry Only*, or *Skinning and Weights Only*.
5. Set **Normal Input Method** (*Compute Normals in Unreal Engine*, *Import Normals*, or *Import Normals and Tangents*) and enable **Preserve Smoothing Groups** to split mismatched groups.
6. Enable **Import Morph Targets**; adjust **Threshold Position**, **Threshold Tangent Normal**, **Threshold UV**, and **Morph Threshold Position** if vertices fail to match.
7. Choose LOD and Physics Asset options, then import.

Other settings include **Update Skeleton Reference Pose**, **Use T0 As Ref Pose**, **Import Meshes In Bone Hierarchy**, and **Source File (Geometry and Skinning Weights)**. The pipeline supports materials and textures, one animation per Skeletal Mesh per file, morph targets, multiple UV sets, smoothing groups, vertex colors, and LODs. Multi-part meshes skinned to one skeleton are combined.

## 5.9: Retain Polygons and quad workflow

Unreal's renderer consumes triangles, so quads were previously triangulated on import. In 5.9 the modeling tools add quad mesh support:

- Enable **Retain Polygons** during skeletal mesh import to keep the source mesh's quad topology.
- Select and paint quads directly in the **Skeletal Mesh Editor** — useful when adjusting skin weights along clean edge loops.
- Export quads back to **FBX** so other tools receive the original topology.
- Most tools with mesh element selection now use a **GPU-based selection backend** with edge-loop selection, live marquee selection preview, and crisp vertex and edge rendering.

:::note Quads are topology, not a render primitive
The mesh still renders as triangles at runtime. Retain Polygons preserves polygon information for selection, painting, and FBX export.
:::

## LODs, reduction, and skin weights

- **Import LODs** grouped in the FBX (base LOD down to lowest), or through **LOD Settings → LOD Import**. **Screen Size** controls when each LOD switches; smaller values apply farther away.
- The **Reduction Tool** generates LODs. Pick a **Termination Criterion** — *Triangles*, *Vertices*, *First Percent Simplified*, *Max Triangles*, *Max Vertices*, or *First Max Satisfied* — then tune the matching percentage or maximum count.
- **Max Bone Influence** caps bones per vertex. **Enforce Bone Boundaries** penalizes collapses across major bones; **Merge Coincident Vertices Bones** keeps weights consistent; **Volumetric Correction** preserves volume; **Lock Mesh Edges** and **Lock Vertex Color Boundaries** protect seams at the cost of more triangles.
- **Remap Morph Targets** remaps morphs to the reduced LOD. **Bake Pose** stores a pose for LODs that drop bones. **Regenerate** rebuilds the current LOD.
- **Skin Cache Usage** is *Auto* (project default), *Disabled*, or *Enabled*; **Support Ray Tracing** implies Enabled by default.

## Physics Assets, sockets, and retargeting

- **Physics Asset:** assigned under **Physics** in Asset Details. Enable **Per Poly Collision** if individual polygons should collide; open the asset to edit bodies, shapes, and constraints.
- **Sockets:** created in the **Skeleton Tree** tab to attach weapons, particle systems, and sound notifies to bones.
- **Retargeting:** the Skeleton Tree also holds retargeting settings. Meshes sharing a compatible Skeleton retarget directly; for different hierarchies and proportions use IK Rig and IK Retargeter — see [Control Rig, MetaHuman & GaiA](doc:animation/control-rig-metahuman).

## Morph Targets

Morph Targets (blend shapes) deform the mesh with precomputed deltas. Enable **Import Morph Targets**, then inspect them in the **Morph Target Previewer**. **Morph Target Position Error Tolerance** (microns) trades compression and memory against fidelity; larger values compress more but lose quality. **Use T0 As Ref Pose** and the morph thresholds resolve vertex mismatches.

## Performance tips

- Generate LODs and tune **LOD Hysteresis** to stop popping before profiling.
- Keep **Max Bone Influence** as low as quality allows, with **Enforce Bone Boundaries** and **Merge Coincident Vertices Bones** to avoid artifacts.
- Limit ray tracing and cloth features on low LODs via **Ray Tracing Min LOD** and **Cloth LOD Bias Mode**.
- Keep material slot counts modest; **Generate Up To** lets lower LODs use simpler materials.

## Common import issues

| Problem | Likely cause and fix |
| --- | --- |
| Mesh is tiny or huge | DCC unit/scale mismatch; fix export settings or adjust import scale |
| Character offset from capsule | Skeleton root bone not at the world origin; the pivot is always the root bone |
| Mesh does not deform | **Import Content Type** set to *Geometry Only*, missing weights, or wrong Skeleton |
| Faceted shading | Triangulation/smoothing mismatch; triangulate in the DCC, set **Normal Input Method**, or enable **Preserve Smoothing Groups** |
| Quads are gone | **Retain Polygons** was off or the FBX exporter triangulated the mesh |
| Morph targets missing | **Import Morph Targets** disabled, vertex counts or topology differ, or thresholds too tight |
| LODs switch in the wrong order | Export LODs grouped from base to lowest complexity, then reimport with **Reimport Base Mesh + LODs** |
| No Physics Asset | Create one during import or assign/create one under the Physics section |
| Can't export back to FBX | Cooked packages have had source data cooked out; export from the uncooked project asset |

## Where to go next

- [Animation Pipeline Overview](doc:animation/overview) — how imported assets feed Animation Blueprints and Sequencer.
- [Animation Blueprints & State Machines](doc:animation/animation-blueprints) — animating the mesh at runtime.
- [Control Rig, MetaHuman & GaiA](doc:animation/control-rig-metahuman) — rigging, retargeting, and MetaHuman 5.9.
- [Physics & Collision](doc:gameplay/physics-collision) — Physics Assets, collision, and ragdolls in gameplay.
