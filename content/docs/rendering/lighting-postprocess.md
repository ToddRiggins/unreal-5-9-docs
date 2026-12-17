---
title: "Lighting, Atmosphere & Post Process"
description: "Light types and mobility, physical units, lighting channels, IES profiles, Lumen and MegaLights, Virtual Shadow Maps, sky lighting and atmosphere, and Post Process Volume color grading in Unreal Engine 5.9."
section: rendering
order: 5
level: Intermediate
tags: [lighting, shadows, mega-lights, sky-light, atmosphere, post-process, color-grading, 5.9]
updated: "2026-12-17"
official:
  - title: "Direct Lighting in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/features-and-properties-of-lights-in-unreal-engine?application_version=5.9"
  - title: "Shadowing in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/shadowing-in-unreal-engine?application_version=5.9"
  - title: "Sky Lights in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/sky-lights-in-unreal-engine?application_version=5.9"
  - title: "Add Post Process Volumes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/add-post-process-volumes?application_version=5.9"
---

Lighting in Unreal Engine 5.9 combines direct lighting from placed lights with indirect lighting from Lumen or baked lightmaps. Post processing then changes the final image non-destructively, like a color gel in front of a lens.

## Light types

| Light | Typical use | Key properties |
| --- | --- | --- |
| **Directional Light** | Sun or moonlight; parallel rays | **Intensity in lux**; Source Angle (default 0.5357°, the sun's angle) for softer shadows; Forward Shading Priority; cascaded shadow maps, distance field shadows, atmosphere and cloud shadowing |
| **Sky Light** | Ambient sky lighting and reflections | Captures the distant scene or a specified cubemap; Real Time Capture for dynamic time of day; Cubemap Resolution; lower hemisphere settings |
| **Point Light** | Bulbs, explosions, local fill | Omnidirectional; Intensity Units; Attenuation Radius; Source Radius and Source Length for shaped sources and softer shadows |
| **Spot Light** | Flashlights, stage lights, lamps | Inner and Outer Cone Angle with a penumbra between them; Attenuation Radius; Source Radius; IES profiles |
| **Rect Light** | Area lights, softboxes, windows, neon panels | Width and Height define the source shape; gives area-shaped highlights and soft shadows |

### Physical units and temperature

Directional Light intensity is in **lux**. Point, Spot, and Rect Lights expose **Intensity Units**: Unitless, Candelas, Lumens, EV, or Nits; changing units converts the value so brightness stays constant. A Spot Light using Lumens spreads output across its cone, so a narrower cone is brighter. **Use Temperature** enables a blackbody color in Kelvin (white at 6500 K). Enable **Use Inverse Squared Falloff** on local lights for physical distance falloff where Attenuation Radius only clamps influence.

### Mobility: Static, Stationary, Movable

Every light has a Mobility setting, and mobility determines which lighting features apply:

| Mobility | Behavior | Trade-offs |
| --- | --- | --- |
| **Static** | Lighting cannot change at runtime; fully baked into lightmaps | Cheapest; needs a lighting build and lightmap UVs; **not supported by Lumen** because the contribution is baked |
| **Stationary** | Shadowing and indirect bounce baked for static geometry; direct lighting and shadows dynamic | Runtime color/intensity changes; cannot move; rebuild lighting after placement; stationary sky lights need **Support Stationary Skylight** (on by default) |
| **Movable** | Fully dynamic; no precomputation | Most flexible, slowest; supports movement, dynamic shadows, Lumen, and MegaLights |

With Virtual Shadow Maps enabled, Stationary lights evaluate direct lighting and shadows dynamically like Movable lights; their baked indirect contribution from Lightmass remains only when Lumen is not active.

### Lighting channels, IES, and light functions

- **Lighting Channels** let a light affect only surfaces with matching channels; they apply to opaque materials, direct lighting, and dynamic lighting and shadowing. **View Lighting Channels** controls which views a light affects.
- **IES Light Profiles** shape a local light's distribution with real-world photometric data. Set **IES Texture** (an `.ies` ASCII profile), **Use IES Intensity** to take brightness from the file, and **IES Intensity Scale** to tame it.
- **Light Functions** filter a light's intensity with a material, for example to project cloud or window patterns; Lumen supports them on all light types.
- **Max Draw Distance** and **Max Distance Fade Range** fade lights out at distance to save cost.

## Lumen and MegaLights

Lumen handles indirect lighting and reflections from all non-Static lights and supports Light Functions; emissive materials contribute through Final Gather. See [Lumen Global Illumination & Reflections](doc:rendering/lumen).

**MegaLights** is a direct lighting path for scenes with many dynamic, shadow-casting area lights, using stochastic sampling and a temporal denoiser for consistent cost.

- **Enable it** under **Project Settings > Engine > Rendering > Direct Lighting > MegaLights** (`r.MegaLights.EnableForProject`), override per Post Process Volume, and control per light with **Allow MegaLights**.
- **Shadowing** uses the light's **MegaLights Shadow Method**: **Ray Tracing** gives fixed cost and correct area shadows; **Virtual Shadow Map** costs more per light but shadows directly from Nanite geometry.
- **Directional lights** are excluded by default unless the project enables MegaLights support for them.
- **Translucency:** the project option **MegaLights - High Quality Translucency** enables high-quality direct lighting on the front layer of translucency.

5.9 changes: light culling moved into shared LightCulling; `r.MegaLights.MinSampleWeight` and `r.MegaLights.LightAttenuationFalloff` were renamed **`r.LightCulling.MinSampleWeight`** and **`r.LightCulling.LightAttenuationFalloff`**; Global SDF tracing was removed; sampling is ~10–15% faster by sorting lights by type; legacy ray-traced shadows are deprecated by MegaLights and gated behind `.Supported` CVars such as `r.RayTracing.Shadows.Supported`.

## Shadows and Virtual Shadow Maps

In **Project Settings > Engine > Rendering > Direct Lighting**, **Shadow Map Method** selects **Virtual Shadow Maps (VSM)** or conventional **Shadow Maps**. New projects use VSM; forward shading projects automatically use Shadow Maps because VSM is not supported with forward shading.

VSM stores all shadow data for all lights in a single page pool and is designed to pair with Nanite. Nanite geometry always renders into the VSM regardless of distance. VSM replaces stationary precomputed shadows, pre-shadows, per-object/inset shadows, cascaded shadow maps, and movable dynamic shadows for local lights. Static lights (when not using Lumen) still bake fully into lightmaps. Distance Field Shadows remain available alongside VSM for directional lights and are useful for distant non-Nanite foliage.

- **Soft shadows:** Shadow Map Ray Tracing (SMRT) produces contact-hardening soft shadows using Source Angle or Source Radius. 5.9 adds **Stochastic PCSS** for directional VSM projection: faster than SMRT but lower quality, and the default for directional lights at **Shadow Quality Low and Medium**.
- **VSM controls:** `r.Shadow.Virtual.ProjectionResolutionScale` (default 1.0, 0.1–1) projects at reduced resolution and upsamples depth-aware; `r.Shadow.Virtual.AsyncProjection` (default 0) uses async compute; `r.Shadow.Virtual.MaxPhysicalPages` sets the page pool; `r.Shadow.Virtual.Stats 1` shows statistics; `r.Shadow.Virtual.NormalBias` (default 0.5) trades detail for fewer artifacts on low-poly geometry.
- **Troubleshooting:** page-pool overflow shows as missing or noisy shadows; raise `r.Shadow.Virtual.MaxPhysicalPages` or reduce shadow-casting lights. Shallow light angles and huge local lights can exhaust virtual resolution and cause boxy shadows.
- **CSM extras:** `r.Shadow.CSMShadowDepthReuse`, `.Interval`, `.SeparateDynamic`, `.DynamicCascadeMask`, and `.DynamicInterval` tune shadow depth reuse for cascaded shadow maps; debug with `r.Shadow.VisualizeCSMOverlay 1` and `r.Shadow.VisualizeCSMDepthBuffers 1`.
- Per-light Shadow Bias, Slope Bias, Resolution Scale, and Filter Sharpen apply to conventional shadow maps only, not VSM.

## Sky, atmosphere, and fog

A sky-lit environment combines **Sky Atmosphere** (physically based sky and aerial perspective), **Directional Light** (sun), **Sky Light**, **Volumetric Cloud**, and **Exponential Height Fog**.

### Sky Light

A Sky Light captures the distant level (anything beyond **Sky Distance Threshold**) as ambient lighting and reflections; **Source Type: SLS Specified Cubemap** uses an assigned HDRI cubemap instead.

- **Capture timing:** Static sky lights update when lighting is built. Stationary or Movable sky lights update on load and then only on **Recapture** (or the Recapture Sky Blueprint node) unless **Real Time Capture** is enabled.
- **Real Time Capture:** Stationary and Movable only. It supports Sky Atmosphere, Volumetric Clouds, Exponential Height Fog, and Sky Dome meshes with an unlit material tagged `IsSky`; it does **not** support Volumetric Fog and needs at least one sky source or lighting is black. Capture cost is time-sliced across frames (`r.SkyLight.RealTimeReflectionCapture.TimeSlice`), and Volumetric Cloud ambient occlusion is available.
- **Quality:** **Cubemap Resolution** (power of two, default 128) sets reflection quality at higher GPU cost.
- **Mobility:** Static sky lights capture only Static/Stationary actors/lights and emissive material contribution. Stationary sky lights bake Lightmass shadowing into a **Bent Normal**. Movable sky lights use Distance Field Ambient Occlusion when Lumen GI is off; Lumen computes sky occlusion itself when enabled.
- **Limits:** soft shadowing from movable characters onto the environment is not integrated. Recapture Sky costs at least about 120 ms and can hitch.

![Real Time Capture enabled on a Sky Light](media/sky-12.png "Real Time Capture enabled on a Sky Light")

Stationary sky light previews in the documentation illustrate direct lighting compared with direct plus diffuse GI, and show how filtered cubemaps improve directionality over third-order spherical harmonics.

## Post Process Volumes

Post process effects apply through **Post Process Volumes** (Create > Visual Effects > Post Process Volume) or directly on a camera. Volumes are invisible at runtime and layer by priority.

- **Infinite Extent (Unbound):** applies globally; scale and location do not matter. Use one unbound volume as the base look.
- **Bound volume:** applies inside its perimeter; higher **Priority** wins. Space priorities widely (for example 0, 100, 200) so volumes can be inserted later.
- **Blend Radius:** smooths the transition as the camera approaches or enters. Blend Radius 0 is abrupt; 1500 gave a gradual exposure transition in the tutorial.

### Exposure

Exposure (Eye Adaptation) controls brightness limits. Set **Min EV100** and **Max EV100** (or a Manual metering mode) in the **Exposure** category. A global volume with Min EV100 −10 and Max EV100 20, plus a room volume with Min EV100 −1 and Blend Radius 1500, creates a gradual transition to nighttime.

### Bloom and lens flares

- **Bloom:** **Lens > Bloom > Threshold** sets where bloom starts (1 = only above-white; −1 = all colors bloom); **Intensity** sets strength. Emissive materials above 1.0 brightness are the usual trigger.
- **Lens Flares:** **Lens > Lens Flares** exposes **Intensity**, **BokehSize** (lower is sharper, higher more dispersed), and **BokehShape** (for example `DefaultBokeh`).

### Color grading

Color grading supports Global, Shadows, Midtones, and Highlights ranges. The 5.9 tutorial uses **Offset** to shift the darkest areas (casting a dark room blue) and **Highlights > Contrast** to tame a hotspot. Corrections expose R, G, B, and luminance/Y controls for Saturation, Contrast, Gamma, Gain, Tint, and more.

1. Start from a neutral unbound volume and fix lighting and exposure first; grading cannot recover clipped highlights.
2. Set exposure limits or manual exposure, then bloom and lens effects.
3. Correct the darkest tones with Global Offset/Gain, then contrast and saturation.
4. Use Shadows/Highlights ranges for secondary corrections rather than pushing global controls.
5. Check in PIE with the gameplay camera, then tune bound volumes with Blend Radius.

![A room lit with warm amber light before color grading](media/post-process-01.png "Room with amber light")

![The same room with cool color tones](media/post-process-02.png "Room with cool tones")

![Color grading disabled](media/post-process-23.png "Color grading disabled")

![Color grading enabled](media/post-process-24.png "Color grading enabled")

### Other post process categories

- **Depth of Field** and **Motion Blur** apply after Gaussian Splats are drawn, so splats are affected by both.
- **Post Process Materials** add custom effects at defined blendable locations (see [Materials & Substrate](doc:rendering/materials)).
- **Global Illumination** and **Reflections** override Lumen methods and quality inside the volume; spend quality near the player and cut it in unimportant areas.
- **5.9 tone curve:** **Project Settings > Engine > Rendering > Default Settings** now has a **Tone Curve** setting; Post Process Volumes and cameras default to **Project Default** and can select a specific curve; existing content keeps **Filmic**.

## Performance tips

- **Lights:** keep Attenuation Radius tight, disable Cast Shadows where unneeded, set Max Draw Distance and fade ranges, and disable **Affect Translucent Lighting** on small lights.
- **Shadowing:** VSM page-pool pressure is the usual culprit; reduce shadow-casting lights or raise `r.Shadow.Virtual.MaxPhysicalPages` and check `r.Shadow.Virtual.Stats 1`.
- **Many local lights:** evaluate MegaLights instead of dozens of individually shadowed spots.
- **Sky:** lower **Cubemap Resolution**; in Real Time Capture, tune the Volumetric Cloud component's **Reflection Sample Count Scale** and **Shadow Reflection Sample Count Scale**.
- **Post process:** the Post Process scalability group scales effect cost; disable unused effects per volume and profile with `stat gpu`.

## Pitfalls checklist

- Static lights doing nothing with Lumen? Switch them to Stationary or Movable.
- Missing shadows with VSM? Check Shadow Map Method, Cast Shadows, and whether Forward Shading is on.
- Sky Light black or stale in Real Time Capture? Add Sky Atmosphere, Volumetric Cloud, or an `IsSky` dome; enable Real Time Capture or call Recapture Sky.
- Volume not blending? Check Infinite Extent and Priority, add a Blend Radius, and test in PIE.
- Colors clipped or washed out? Fix exposure and lighting before grading; check the 5.9 Tone Curve setting.

## Where to go next

- [Lumen Global Illumination & Reflections](doc:rendering/lumen) — GI/reflection settings and the Lumen controls inside Post Process Volumes.
- [Materials & Substrate](doc:rendering/materials) — emissive materials, post-process materials, and decal materials.
- [How Unreal Engine 5.9 Renders a Frame](doc:rendering/overview) — how lighting, shadows, and post processing fit the full frame.
- [Instanced Static Mesh Component](doc:world/instancing-large-worlds) — scaling repeated props that cast shadows.
