---
title: "3D Asset Import & In-Editor Modeling Tools"
description: "Import FBX, glTF/GLB, and USD assets with Unreal Engine 5.9's Interchange Framework, configure Static Mesh LODs and collision, and sculpt or edit UVs in Modeling Mode."
section: editor
order: 8
level: Beginner
tags: [interchange, import, fbx, gltf, glb, usd, static-mesh, lod, collision, modeling-mode, uv]
updated: "2027-01-02"
official:
  - title: "Interchange Framework in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/interchange-framework-in-unreal-engine?application_version=5.9"
  - title: "Modeling Mode in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/modeling-mode-in-unreal-engine?application_version=5.9"
---

Getting 3D models cleanly into Unreal Engine—and fixing pivots, UVs, collision, or proportions without round-tripping back to an external DCC tool—saves hours every week. In Unreal Engine 5.9, asset importing is powered by the **Interchange Framework**, and in-editor geometry work lives in **Modeling Mode**.

## Coordinate System, Scale & Units

Before exporting from Blender, Maya, 3ds Max, or a custom exporter, match Unreal Engine's coordinate conventions so meshes import upright and at real-world scale:

| Convention | Unreal Engine 5.9 | Common gotcha |
| --- | --- | --- |
| **Linear unit** | **1 Unreal Unit (UU) = 1 cm** | A 1-meter cube in Blender (1.0 m) should import as **100 UU**. |
| **Up axis** | **+Z Up** | glTF/GLB uses **+Y Up** (Interchange converts this automatically on import). |
| **Forward axis** | **+X Forward** | Characters facing -Y in Blender should rotate to face **+X** so movement and `GetActorForwardVector()` line up. |
| **Handedness** | **Left-handed** | Interchange handles right-to-left conversion automatically for FBX, glTF/GLB, and USD. |
| **Pivot / Origin** | World origin `(0, 0, 0)` of the source file | Place props with their base sitting on `Z = 0` so snapping to floors works immediately. |

## The Interchange Framework (FBX, glTF/GLB, USD, OBJ & Textures)

In UE 5.9, **Interchange** is the unified, extensible import framework replacing the legacy format-specific importers. It imports **FBX**, **glTF / GLB**, **USD**, **OBJ**, **MaterialX**, and textures asynchronously through configurable **Pipelines**.

### How an Interchange Import Works

1. **Translator** reads the source file (`.fbx`, `.glb`, `.usd`, etc.) into a neutral intermediate node graph.
2. **Pipelines** (stackable assets configured in **Project Settings → Engine → Interchange**) filter, rename, bake transforms, generate LODs, or remap materials automatically.
3. **Factory** creates the final Unreal assets (`UStaticMesh`, `USkeletalMesh`, `UMaterialInstanceConstant`, `UTexture2D`, `UAnimSequence`).

### Importing & Reimporting Cleanly

:::steps
1. Drag a `.fbx`, `.glb`, `.gltf`, or `.obj` file into the **Content Browser** (or click **Import**).
2. In the **Interchange Import Dialog**, pick the pipeline preset (e.g., **Default Assets Pipeline**) and expand the **Meshes** section:
   - Enable **Build Nanite** for high-poly static environment meshes (see [Nanite Virtualized Geometry](doc:rendering/nanite)).
   - Enable **Combine Static Meshes** if you want a multi-part prop merged into one asset, or leave it **off** to import each mesh node separately.
   - Check **Generate Missing Collision** if your source file does not include custom `UCX_` / `UBX_` / `USP_` collision hulls.
3. For **Materials**, choose whether to import embedded materials/textures or map incoming material slots to an existing project Master Material via a custom Interchange Pipeline.
4. Click **Import**. To update the asset later after editing the source file, right-click the asset in the Content Browser and choose **Reimport** (or **Reimport With New File**)—Interchange preserves your pipeline settings and existing material slot overrides.
:::

:::tip Tips for Blender and custom glTF / GLB pipelines
- **glTF / GLB** is the cleanest modern interchange format for PBR metallic-roughness assets: base color, roughness, metallic, normal, emissive, vertex colors, skeletal rigs, and animations all map cleanly through Interchange without FBX smoothing-group quirks.
- In **Blender**, apply transforms (`Ctrl + A → All Transforms`) before exporting, keep unit scale at `1.0` meters, and name custom collision meshes `UCX_<MeshName>_01` (convex), `UBX_<MeshName>_01` (box), or `USP_<MeshName>_01` (sphere) if exporting FBX.
- If a custom tool exports **vertex-colored** meshes (such as voxel models), make sure **Vertex Color Import Option** is set to **Replace** in the Interchange mesh pipeline, and multiply a **Vertex Color** node into **Base Color** in your Material (see [Materials & Substrate](doc:rendering/materials)).
:::

For an editor tool that imports files automatically, configure a [`UAssetImportTask`](../../../api/classes/UAssetImportTask/index.html) for each file and submit the tasks through [`IAssetTools`](../../../api/classes/IAssetTools/index.html). Both require an editor-only module.

## Static Mesh Editor Essentials

Double-click any imported `UStaticMesh` to open the **Static Mesh Editor**. Four areas matter for almost every mesh you ship:

### 1. Nanite & LODs
- **Nanite Settings:** Check **Enable Nanite Support** and click **Apply Changes** for dense static geometry. Nanite handles continuous triangle streaming automatically so you do not need manual LOD chains.
- **LOD Settings (for non-Nanite meshes, transparent meshes, or mobile targets):** Under **LOD Settings → Number of LODs**, increase the count (e.g., `3` or `4`) and click **Apply Changes**. Unreal's built-in **Quadric Mesh Reduction** generates lower-poly LODs and screen-size thresholds automatically. Use **LOD Picker** at the top of the Details panel to inspect each LOD's triangle percentage and screen size.

### 2. Collision Setup
Use the **Collision** menu in the toolbar to balance accuracy and physics cost:
- **Add Box / Capsule / Sphere Simplified Collision:** Fastest for runtime physics and traces.
- **Auto Convex Collision:** Adjust **Hull Count** and **Max Hull Verts** to wrap irregular shapes tightly.
- **Complex Collision as Simple** (under **Collision → Collision Complexity**): Uses the actual render triangles for collision. Good for static architectural shells that never simulate physics; **never** use it on physics-simulating rigid bodies (which require simple convex hulls).

### 3. Lightmap UVs & Sockets
- **Lightmap UVs:** If you use baked lighting (instead of dynamic Lumen), ensure **Generate Lightmap UVs** is enabled under **Build Settings** and **Light Map Coordinate Index** points to the non-overlapping UV channel (usually `1`).
- **Sockets:** Open **Window → Socket Manager** to attach named attachment points (weapon grips, VFX emitters, chair seat locations) directly to the mesh so Blueprints and C++ can query `GetSocketTransform()`.

## In-Editor Modeling Mode

Unreal Engine 5.9 includes a full suite of polygon modeling, sculpting, remeshing, and UV tools directly inside the Level Viewport—ideal for greyboxing levels, fixing pivots, slicing meshes, or editing UVs without leaving the editor.

Enable the **Modeling Tools Editor Mode** plugin if it isn't already active, then press **`Shift + 5`** (or open the **Selection Mode** dropdown at top-left → **Modeling**).

| Tool Category | Key Tools | Everyday Uses |
| --- | --- | --- |
| **Shapes** | `Box`, `Cylinder`, `Sphere`, `Stairs`, `Rectangle`, `Polygon` | Fast level greyboxing that outputs real Static Meshes |
| **PolyModel** | `PolyEdit`, `PolyDef`, `CubeGrid`, `Extrude`, `Inset`, `Bevel` | Blockout and architectural detailing (`CubeGrid` is especially fast for modular rooms and stairs) |
| **MeshOps** | `Boolean`, `Plane Cut`, `Mirror`, `Merge`, `Split`, `Simplify`, `Remesh` | Cut doorways with Booleans, slice props in half, decimate high-poly scans |
| **Deform** | `Lattice`, `Bend`, `Twist`, `Sculpt` | Organic tweaks, curving trims, or bending modular pieces to fit terrain |
| **Transform / XForm** | `Pivot`, `Bake Transform`, `Align`, `Transfer` | **Fix off-center pivots** directly in Unreal and bake non-uniform scale into the mesh asset |
| **UVs** | `AutoUV`, `Project`, `UV Editor`, `SeamEd` | Generate clean non-overlapping UVs, fix stretched texel density, or unwrap greybox geometry |
| **Attribs** | `Normals`, `PolyGroups`, `Paint Vertex Colors`, `Edit Materials` | Assign material slots per face, recompute hard/soft normals, or paint vertex-blend masks |

:::tip Fixing a bad pivot in 10 seconds
Enter **Modeling Mode (`Shift + 5`) → XForm → Pivot**, click **Bottom** (or drag the gizmo to the exact hinge/base point), and click **Accept**. Unreal updates the underlying Static Mesh asset's vertex positions immediately—no re-export required.
:::

### Non-Destructive vs. Asset Output
By default, Modeling Mode saves newly created meshes to **`/Game/_GENERATED/<User>/`** (configurable in **Project Settings → Plugins → Modeling Mode → New Asset Location**). Move finalized meshes into your project's normal asset folders and delete temporary generated assets to keep your Content Browser tidy.

## Related Guides

- [Content Browser & Asset Management](doc:editor/content-browser-assets) — Organizing imported assets, collections, and redirectors.
- [Skeletal Meshes & Physics Assets](doc:animation/skeletal-mesh) — Importing rigged characters, skeletons, and Physics Assets.
- [Nanite Virtualized Geometry](doc:rendering/nanite) — When to enable Nanite vs. traditional LODs.
- [Physics & Collision](doc:gameplay/physics-collision) — Collision channels, presets, and trace responses.
