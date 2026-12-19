---
title: "Materials & Substrate"
description: "Unreal Engine 5.9 materials: Material Editor, PBR inputs, blend modes and shading models, material types, instances, functions, Custom HLSL, post-process materials, and the Substrate framework."
section: rendering
order: 4
level: Beginner
tags: [materials, pbr, material-instances, substrate, hlsl, post-process, 5.9]
updated: "2026-12-18"
official:
  - title: "Unreal Engine Materials"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-materials?application_version=5.9"
  - title: "Overview of Substrate Materials in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-substrate-materials-in-unreal-engine?application_version=5.9"
  - title: "Substrate Materials in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/substrate-materials-in-unreal-engine?application_version=5.9"
  - title: "Decal Materials in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/decal-materials-in-unreal-engine?application_version=5.9"
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
---

A **Material** defines how a surface interacts with light: color, reflectivity, roughness, bumpiness, transparency, emission, and vertex effects. Materials are node graphs in the **Material Editor**, compiled into shaders per platform and feature combination. UE 5.9 keeps the classic PBR workflow and offers **Substrate**, a modular BSDF framework that replaces fixed shading models and blend modes with layered closures. Substrate is opt-in and marked Beta in the 5.9 docs.

## The Material Editor

Create a material from the Content Browser with **Add > Material** or right-click **Material**. Double-click it to open the Material Editor:

- **Palette / right-click search** — drag expressions (textures, parameters, math, functions) into the graph.
- **Graph** — connect expression outputs to inputs; outputs collect in the **Material Output** node.
- **Details panel** — Material Domain, Blend Mode, Shading Model, Two Sided, usage flags, tessellation, advanced settings.
- **Viewport and Stats** — live preview plus shader instruction counts, texture samples, and compiler messages. **Compile** and **Save** rebuild and save.
- **Search** — `Ctrl+F` finds expressions and comments in the current material; `Ctrl+Shift+F` searches all materials and functions.

**Node shortcuts** (hold the key and left-click in the graph; verified from the engine's default `MaterialEditorSpawnNodes` bindings): `A` Add, `B` BumpOffset, `D` Divide, `E` Power, `F` Material Function Call, `I` If, `L` LinearInterpolate (Lerp), `M` Multiply, `N` Normalize, `O` OneMinus, `P` Panner, `R` Reflection Vector WS, `S` Scalar Parameter, `T` Texture Sample, `U` Texture Coordinate, `V` Vector Parameter, `1`/`2`/`3`/`4` Constant, Constant2Vector, Constant3Vector, Constant4Vector, and `Shift+R` Reroute.

## Material types

| Asset / type | Underlying class | Purpose |
| --- | --- | --- |
| **Material** (Master Material) | `UMaterial` | Base graph with parameters; parent of instances |
| **Material Instance** | `UMaterialInstanceConstant` | Inherits a parent material and overrides parameters/textures |
| **Dynamic Material Instance** | `UMaterialInstanceDynamic` | Runtime instance created in Blueprint or C++ |
| **Material Function** | `UMaterialFunction` | Reusable subgraph called from materials and functions |
| **Material Parameter Collection** | `UMaterialParameterCollection` | Project-wide scalar/vector parameters shared across materials |
| **Decal Material** | **Deferred Decal** domain | Projects color, normal, roughness onto surfaces via Decal Actors or meshes |
| **Post Process Material** | **Post Process** domain | Screen-space effect blended into the post-process chain |
| **Landscape Material** | Surface-domain Material | Paints landscape layers with layer-blend nodes and landscape coordinates |
| **Light Function / Volume / UI** | Material domains | Light patterns, volumetric materials, UI materials |

### Decals

Decal materials use **Material Domain: Deferred Decal** and **Blend Mode: Translucent** or **Alpha Composite**. UE5 uses **DBuffer Decals** by default: decals accumulate into the DBuffer before the base pass and are sampled by receiving materials, whose **Decal Response** selects accepted channels (Color, Normal, Roughness). **Modulate** is not supported with DBuffer decals and silently falls back to Translucent. Emissive and Ambient Occlusion on decals use extra draws rather than the DBuffer.

### Post process materials

Set **Material Domain** to **Post Process**, connect your image logic to **Emissive Color** (reading the scene with `SceneTexture` nodes such as `PostProcessInput0`), and choose a **Blendable Location**: Scene Color Before DOF, Scene Color After DOF, Translucency After DOF, SSR Input, Scene Color Before Bloom, Replacing the Tonemapper, or Scene Color After Tonemapping. Add the material to a Post Process Volume's **Post Process Materials** array and set priority. Use After Tonemapping for overlays and damage vignettes that should not feed back into bloom or exposure.

## PBR material inputs

The Material Output node exposes these inputs (the exact set depends on blend mode and shading model):

| Input | What it controls | Practical guidance |
| --- | --- | --- |
| **Base Color** | Diffuse albedo (or specular color for metals), usually sRGB | Keep diffuse albedo within physical range (roughly 0.03–0.8); avoid pure black and pure white |
| **Metallic** | 0 = dielectric, 1 = metal | Keep near 0 or 1; intermediate values are for transitions or dirt layers |
| **Specular** | Dielectric specular reflectance, 0–1, default 0.5 | 0.5 is about 4% F0; leave at default for most dielectrics; no effect on fully metallic areas |
| **Roughness** | 0 = mirror smooth, 1 = fully rough | The main surface-readability control; add texture variation rather than one flat value |
| **Emissive Color** | Light emitted by the surface, HDR | Multiply a texture by intensity above 1 to drive bloom and Lumen emissive lighting |
| **Normal** | Tangent-space normal map | Use for small surface detail; do not bake silhouette-scale shape if Nanite geometry can carry it |
| **Opacity** | Alpha for Translucent, Additive, and Modulate blend modes | Blended translucency is sorted, does not write depth by default, and costs more than Opaque/Masked |
| **Opacity Mask** | Alpha clip for Masked blend mode | Binary cutout with a threshold; writes depth, lights correctly, and works on Nanite |
| **World Position Offset** | Per-vertex displacement in world space (wind, sway, bulge) | Clamp displacement on Nanite meshes with Max World Position Offset Displacement |
| **Ambient Occlusion** | Material-authored AO for self-occlusion | With Lumen, disable Allow Static Lighting to use Material AO |
| **Refraction / Pixel Depth Offset / Subsurface Color** | Extra model-specific controls | Pixel Depth Offset is expensive and excluded from some VRS paths; use only when needed |

## Blend modes and shading models

**Blend modes** (engine `EBlendMode`): **Opaque** (default, lit, depth-writing, fastest), **Masked** (alpha-clipped, lit, depth-writing, Nanite-compatible), **Translucent** (alpha-blended, lit, sorted, no depth write by default), **Additive** (adds color, ignores destination alpha; ideal for glow and fire), and **Modulate** (multiplies destination color; used for certain decals and effects). The engine also exposes **AlphaComposite** (premultiplied alpha), **AlphaHoldout**, and Substrate-only colored translucency modes.

**Shading models** (engine `EMaterialShadingModel`): Unlit, Default Lit, Subsurface, Preintegrated Skin, Clear Coat, Subsurface Profile, Two Sided Foliage, Hair, Cloth, Eye, SingleLayerWater, ThinTranslucent, and From Material Expression. Pick the simplest model that gives the look: Unlit for emissive signs and UI-like elements, Default Lit for most opaque surfaces, Two Sided Foliage for leaves, SingleLayerWater for water, Clear Coat for car paint. Specialized models cost more and interact differently with Lumen and Nanite.

## Parameters, instances, and the PBR workflow

The standard workflow is one master **Material** with parameters (Scalar Parameter, Vector Parameter, Texture Sample Parameter, Static Switch Parameter) exposed, then many **Material Instances** that override values. Instances share the parent's compiled shaders where the static configuration is identical; static switches create new shader permutations, so use them sparingly.

- **Scalar/Vector/Texture parameters** are the default choice for per-instance variation.
- **Static switches** compile both branches into separate shader permutations; useful for quality tiers or feature toggles, costly if overused.
- **Material Functions** keep graphs maintainable: select nodes, right-click **Create Material Function**, or call an existing function with the `F` shortcut or the **Material Function Call** node.
- **Material Parameter Collections** expose global scalar/vector parameters (for example wind strength or wetness) to any material and to Blueprint/Python through `UKismetMaterialLibrary`.

```blueprint
{
  "id": "pbr",
  "graph": "Material Graph",
  "gapX": 56,
  "rowGap": 26,
  "title": "Master material graph: TexCoord feeds three Texture Sample Parameters (BaseColorMap, ORMMap, NormalMap). BaseColorMap RGB times the Tint vector parameter drives Base Color; ORM channels drive Ambient Occlusion (R), Roughness (G) and Metallic (B); NormalMap drives Normal; BaseColorMap times EmissiveStrength drives Emissive Color",
  "caption": "A typical master material for the PBR workflow. Texture Sample Parameters (Param2D) and the Tint and EmissiveStrength parameters become the overrides every Material Instance can change without recompiling. The ORM texture packs Occlusion, Roughness, and Metallic into R, G, and B; set its sampler to Linear Color (sRGB off). The output node shows only some of its inputs here; the exact set depends on the blend mode and shading model.",
  "nodes": [
    {"id":"tc","type":"mat","title":"TexCoord[0]","col":0,"row":1,"outputs":["mat:"]},
    {"id":"bc","type":"mattex","title":"BaseColorMap","subtitle":"Param2D","col":1,"row":0,"inputs":["mat:UVs"],"outputs":["mat:RGB","red:R","green:G","blue:B","alpha:A"]},
    {"id":"tint","type":"matparam","title":"Tint","subtitle":"Param (1,1,1,1)","col":1,"row":0,"dy":10,"outputs":["mat:","red:R","green:G","blue:B","alpha:A"]},
    {"id":"orm","type":"mattex","title":"ORMMap","subtitle":"Param2D","col":1,"row":1,"inputs":["mat:UVs"],"outputs":["mat:RGB","red:R","green:G","blue:B","alpha:A"]},
    {"id":"nrm","type":"mattex","title":"NormalMap","subtitle":"Param2D","col":1,"row":2,"inputs":["mat:UVs"],"outputs":["mat:RGB","red:R","green:G","blue:B","alpha:A"]},
    {"id":"em","type":"matparam","title":"EmissiveStrength","subtitle":"Param (0)","col":1,"row":3,"outputs":["mat:"]},
    {"id":"mul","type":"mat","title":"Multiply","col":2,"row":0,"inputs":["mat:A","mat:B"],"outputs":["mat:"]},
    {"id":"mul2","type":"mat","title":"Multiply","col":2,"row":3,"inputs":["mat:A","mat:B"],"outputs":["mat:"]},
    {"id":"out","type":"matresult","title":"M_MasterPBR","col":3,"row":0,"inputs":["mat:Base Color","mat:Metallic","mat:Specular","mat:Roughness","mat:Emissive Color","mat:Normal","mat:World Position Offset","mat:Ambient Occlusion"]}
  ],
  "links": [
    "tc.out -> bc.uvs",
    "tc.out -> orm.uvs",
    "tc.out -> nrm.uvs",
    "bc.rgb -> mul.a",
    "tint.out -> mul.b",
    "mul.out -> out.basecolor",
    "orm.b -> out.metallic",
    "orm.g -> out.roughness",
    "orm.r -> out.ambientocclusion",
    "nrm.rgb -> out.normal",
    "bc.rgb -> mul2.a",
    "em.out -> mul2.b",
    "mul2.out -> out.emissivecolor"
  ]
}
```

### Blueprint: runtime material instance

:::tabs
:::tab Blueprint
1. On the mesh component, use **Create Dynamic Material Instance** (or `UKismetMaterialLibrary` -> **Create Dynamic Material Instance**) with the parent material and optional name.
2. Call **Set Scalar Parameter Value** and **Set Vector Parameter Value** on the returned dynamic instance, using the exact parameter names from the Material.
3. The mesh component version already applies the new instance to that material slot, so no extra step is needed. Only the `UKismetMaterialLibrary` version needs **Set Material** on the mesh component afterward.
:::
:::tab C++
```cpp
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/MaterialInterface.h"
#include "Components/StaticMeshComponent.h"

// BaseMaterial is a UMaterialInterface* (for example a UPROPERTY on this actor).
UMaterialInstanceDynamic* MID = UMaterialInstanceDynamic::Create(BaseMaterial, this);
if (MID)
{
    MID->SetScalarParameterValue(TEXT("Roughness"), 0.35f);
    MID->SetVectorParameterValue(TEXT("Tint"), FLinearColor(0.2f, 0.6f, 1.0f));
    MeshComponent->SetMaterial(0, MID);
}
```
:::
:::

```blueprint
{
  "id": "mid",
  "graph": "Event Graph",
  "gapX": 50,
  "rowGap": 60,
  "title": "Event BeginPlay calls Create Dynamic Material Instance on the Rock Mesh component with M_MasterPBR, then calls Set Scalar Parameter Value for EmissiveStrength and Set Vector Parameter Value for Tint on the returned instance",
  "caption": "Runtime overrides. Create Dynamic Material Instance on a mesh component makes the instance and applies it to that element in one step. Only the Kismet Material Library version needs a separate Set Material. The parameter names must match the master material's parameters exactly. A misspelled name is silently ignored. Promote the Return Value to a variable if you will change the parameters again later.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"mesh","type":"variable","title":"Rock Mesh","col":0,"row":0,"dy":30,"outputs":["object"]},
    {"id":"cdmi","type":"function","title":"Create Dynamic Material Instance","subtitle":"Target is Primitive Component","col":1,"row":0,"inputs":["exec","object:Target","int:Element Index=0","object:Source Material=M_MasterPBR","name:Optional Name=None"],"outputs":["exec","object:Return Value"]},
    {"id":"ssp","type":"function","title":"Set Scalar Parameter Value","subtitle":"Target is Material Instance Dynamic","col":2,"row":0,"inputs":["exec","object:Target","name:Parameter Name=EmissiveStrength","float:Value=5.0"],"outputs":["exec"]},
    {"id":"svp","type":"function","title":"Set Vector Parameter Value","subtitle":"Target is Material Instance Dynamic","col":3,"row":0,"inputs":["exec","object:Target","name:Parameter Name=Tint","color:Value=R 1.0 G 0.4 B 0.1"],"outputs":["exec"]},
    {"id":"rr","type":"reroute","col":2,"row":0,"dy":24},
    {"id":"rr2","type":"reroute","col":2,"row":0,"align":"right","dy":-40}
  ],
  "links": [
    "bp -> cdmi",
    "mesh.out -> cdmi.target",
    "cdmi -> ssp",
    "cdmi.returnvalue -> ssp.target",
    "ssp -> svp",
    "cdmi.returnvalue -> rr",
    "rr -> rr2",
    "rr2 -> svp.target"
  ]
}
```

`UMaterialInstanceDynamic::Create` is declared as `Create(UMaterialInterface* ParentMaterial, UObject* InOuter, FName Name = NAME_None)`. `SetScalarParameterValue` and `SetVectorParameterValue` are Blueprint-callable and take an `FName` matching the parameter's name. Keep a `UPROPERTY` reference to the MID (or assign it to the mesh) so garbage collection does not reclaim it. Build.cs only needs `Core`, `CoreUObject`, and `Engine`.

## Custom HLSL

The **Custom** expression lets you write HLSL inline. Add inputs and outputs in its Details panel; use `Return` for the main output and `AdditionalOutputs` for extra values. In 5.9, **Custom HLSL** has a **Preamble** property pasted after the include paths for helper functions, and the HLSL Code editor supports **Find** (`Ctrl+F`/`F3`).

```text
// Custom node with inputs float3 Normal, float3 ViewDir; Output Type: Float
return saturate(dot(normalize(Normal), normalize(ViewDir)));
```

Pitfalls: Custom nodes may produce artifacts on Nanite because Nanite does not yet have analytic derivative support; `ddx`/`ddy` and Parallax Occlusion Mapping-style logic are the usual culprits. Keep Custom nodes small, and prefer built-in nodes when a function already exists.

## Substrate materials in 5.9

Substrate (formerly Strata) replaces the fixed shading-model and blend-mode suite with a modular, principled BSDF framework: materials describe one or more surface closures (slabs) and combine them with layering and mixing operators. The 5.9 documentation marks Substrate as **Beta**.

Enable it under **Project Settings > Engine > Rendering > Substrate**:

- **Substrate materials** (`r.Substrate`) — turns Substrate on; **requires an editor restart**.
- **Substrate GBuffer Format (Project)** (`r.Substrate.ProjectGBufferFormat`) — **Blendable GBuffer** (all platforms, one closure, 20 bytes/pixel max) or **Adaptive GBuffer** (certain platforms, falls back to Blendable elsewhere).
- **Substrate Closure Per Pixel (Project)** (`r.Substrate.ProjectClosuresPerPixel`) — 1–8 closures per pixel with Adaptive GBuffer; materials needing more are simplified.
- **Substrate Bytes Per Pixel** (`r.Substrate.BytesPerPixel`) — 20–256 bytes per pixel for Adaptive GBuffer.
- **Closure-Per-Pixel Override** — platform closure count or forced project count. **Opaque material rough refraction (Experimental)** needs Adaptive GBuffer and at least two closures.

Substrate materials feed the **Front Material** input on the Material Output node with Substrate BSDF nodes such as **Substrate Slab BSDF** and layering operators. Materials using only legacy root-node inputs still work: `TEMPLATE_USES_SUBSTRATE` is 0 for legacy inputs and 1 when Front Material is connected. Adaptive GBuffer uses DBuffer Decals (Blendable GBuffer does not force DBuffer decals to be enabled); on mobile deferred the GBuffer is not used and only DBuffer decals are supported.

```blueprint
{
  "id": "substrate",
  "graph": "Material Graph",
  "gapX": 60,
  "rowGap": 26,
  "title": "Substrate material graph: texture and parameter nodes feed a Substrate Slab BSDF (Diffuse Albedo, Roughness, Normal), whose output connects to the Front Material input of the material output node",
  "caption": "With Substrate enabled (Beta in 5.9, requires an editor restart), surface inputs move onto BSDF nodes such as Substrate Slab BSDF. The slab connects to Front Material instead of Base Color, Roughness, and so on, and connecting it makes the material use Substrate. The slab shows only some of its inputs here; check Epic's Substrate Materials Overview for the full node catalog.",
  "nodes": [
    {"id":"bc","type":"mattex","title":"AlbedoMap","subtitle":"Param2D","col":0,"row":0,"inputs":["mat:UVs"],"outputs":["mat:RGB","red:R","green:G","blue:B","alpha:A"]},
    {"id":"r","type":"matparam","title":"Roughness","subtitle":"Param (0.6)","col":0,"row":1,"outputs":["mat:"]},
    {"id":"nrm","type":"mattex","title":"NormalMap","subtitle":"Param2D","col":0,"row":2,"inputs":["mat:UVs"],"outputs":["mat:RGB","red:R","green:G","blue:B","alpha:A"]},
    {"id":"slab","type":"mat","title":"Substrate Slab BSDF","col":1,"row":0,"dy":40,"inputs":["mat:Diffuse Albedo","mat:F0","mat:F90","mat:Roughness","mat:Anisotropy","mat:Normal","mat:Tangent","mat:Emissive Color"],"outputs":["mat:"]},
    {"id":"out","type":"matresult","title":"M_SubstrateRock","col":2,"row":0,"dy":60,"inputs":["mat:Front Material"]}
  ],
  "links": [
    "bc.rgb -> slab.diffusealbedo",
    "r.out -> slab.roughness",
    "nrm.rgb -> slab.normal",
    "slab.out -> out.frontmaterial"
  ]
}
```

### Substrate node catalog

| Category | Nodes in 5.9 | Notes |
| --- | --- | --- |
| **BSDFs** | **Substrate Slab BSDF** (primary, layerable), **Substrate Eye BSDF**, **Substrate Hair BSDF**, **Substrate Simple Clear Coat**, **Substrate SingleLayerWater BSDF**, **Substrate Unlit BSDF**, **Substrate Volumetric-Fog-Cloud BSDF** | Only **Slab BSDF** and **Simple Clear Coat** can be combined with Operators; specialized BSDFs are used standalone. |
| **Operators** | **Substrate Coverage Weight**, **Substrate Horizontal Blend**, **Substrate Vertical Layer**, **Substrate Select**, **Substrate Add** | Mix or layer slabs. Enable **Use Parameter Blending** on operators to collapse into one closure for performance; **Select** enforces a single closure per pixel; avoid **Add** when physical plausibility matters. |
| **Building Blocks** | **Substrate Coated Layer**, **Substrate Standard Surface Opaque**, **Substrate Standard Surface Translucent**, **Substrate UE4 Default Shading**, **Substrate UE5 Unlit Shading** | Inspectable Material Functions providing familiar or industry-standard parameterizations. |
| **Extras** | **Substrate Convert To Decal**, **Substrate Light Function**, **Substrate Post Process**, **Substrate UI** | Monolithic domain-setting nodes placed right before **Front Material** (incompatible with Operators). **Convert To Decal** requires a translucent or `AlphaComposite` blend mode. |
| **Helpers** | **Metalness-To-DiffuseColorF0**, **IOR-To-F0**, **Flip Flop**, **Haziness-To-Secondary-Roughness**, **Rotation-To-Tangent**, **Thin-Film**, **Transmittance-To-MeanFreePath**, **View-Dependent-Coverage** | Parameter conversion functions for bridging legacy workflows (such as Metallic/BaseColor) to Substrate inputs. |

### Substrate migration caveats and limitations (5.9 Beta)

- **Existing materials stay untouched:** Opening a legacy non-Substrate material in a Substrate-enabled project no longer alters it; it compiles to Substrate automatically at compile time and remains compatible with non-Substrate projects.
- **Explicit conversion is permanent:** Right-clicking the root node and choosing **Convert to Substrate** permanently replaces the graph with Substrate nodes. Converted materials cannot be reverted and **render black** if Substrate is later disabled for the project.
- **Blendable vs. Adaptive GBuffer:** **Blendable GBuffer** targets 60 Hz performance parity with non-Substrate materials, adds no cooking overhead, and does not force DBuffer decals. **Adaptive GBuffer** increases both shader cook time and runtime cost due to multi-closure encoding/decoding.
- **Beta status:** Platform testing is incomplete (DX11 and Mac may have issues), Path Tracer support is Beta, and features/UX remain subject to change.

## Performance guidelines

- **Opaque and Masked before Translucent.** Translucency costs overdraw, sorting, and separate lower-quality Lumen lighting.
- **Fewer texture samples and instructions.** Pack masks (roughness/metallic/AO) into one texture and share textures across materials.
- **Use instances, not duplicated materials.** Instances share compiled shaders; duplicated masters multiply compile time and PSO count.
- **Limit static switches.** Every static switch can double shader permutations; use runtime scalability where possible.
- **Use the right shading model.** Unlit is cheapest; Clear Coat, Hair, Eye, Cloth, and Subsurface cost more. Nanite accepts only Opaque and Masked.
- **Nanite specifics.** Avoid Pixel Depth Offset and heavy Custom nodes on Nanite; Vertex Interpolator and custom UVs evaluate three times per pixel; Custom UV0/UV1 are hardware-interpolated.
- **Material Parameter Collections** affect every material using them; use them deliberately.
- **Measure with `stat gpu`** and the Stats panel; screen coverage and overdraw often dominate.

## Pitfalls checklist

- Parameter cannot be changed in the Instance? Confirm it is a parameter node, not a constant, and that the instance parents the master material.
- Dynamic instance changes nothing? Check parameter spelling and that the MID is assigned and referenced.
- Nanite mesh default gray? Check the blend mode is Opaque or Masked and read the Output Log warning.
- Decal does nothing? Check the receiving material's Decal Response and Receives Decals.
- Substrate material fails to render? Enable DBuffer Decals, restart after enabling Substrate, and check the GBuffer format supports the closure count.

## Where to go next

- [Lumen Global Illumination & Reflections](doc:rendering/lumen) — how materials such as two-sided foliage, Single Layer Water, and Clear Coat interact with Lumen.
- [Nanite Virtualized Geometry](doc:rendering/nanite) — material restrictions and displacement on Nanite meshes.
- [Lighting, Atmosphere & Post Process](doc:rendering/lighting-postprocess) — post-process volumes and post-process materials in context.
- [Content Browser & Asset Management](doc:editor/content-browser-assets) — organizing master materials and instances.
