---
title: "Unreal Canvas"
description: "Unreal Canvas in UE 5.9: generate images, video, and 3D meshes from prompts, reference images, or your scene, refine them on a card canvas, and import results into your project."
section: editor
order: 6
level: Intermediate
tags: [ai, generative, canvas, assets, experimental]
updated: "2026-12-17"
badge: "Experimental · 5.9"
official:
  - title: "Unreal Canvas in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-canvas-in-unreal-engine?application_version=5.9"
  - title: "Unreal Canvas Overview"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-canvas-overview-in-unreal-engine?application_version=5.9"
  - title: "Getting Started with Unreal Canvas"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/getting-started-with-unreal-canvas-in-unreal-engine?application_version=5.9"
---

Unreal Canvas is a card-based generative workspace for exploring a project's look and producing content with AI agents. Experimental in Unreal Engine 5.9, it runs as an editor tab or standalone app. From text prompts, reference images, or renders of your own scene, it generates images, videos, 3D meshes, Gaussian splats, audio, and text, organizes results on a canvas, and imports supported results into your project. It uses your own provider keys and CLI agents; generation does not route through Epic services.

:::experimental
Unreal Canvas is experimental; requirements, provider catalog, and UI are still changing. Treat output as concept and draft content.
:::

## Requirements and setup

- **Hardware:** Unreal Engine 5.9, NVIDIA GPU, 8 GB+ VRAM; segmentation, depth, and edge steps run locally.
- **Plugins:** Enable **Unreal Canvas Bridge** (Edit > Plugins) and restart; it pulls in spatial annotations, canvas graph, Unreal MCP, rendering/media, and Python.
- **Providers:** At least one API key — pre-release 5.9 docs list fal.ai, Scenario (`id:secret`), Luma, World Labs, and local models.
- **Agent (optional):** Claude Code, Codex, or another connection using the agent's own account.

:::steps
1. Enable **Unreal Canvas Bridge**, restart, then open **Tools > Unreal Canvas**.
2. Click **Install Unreal Canvas**. The first open unpacks the local server and offers local models (~1.8 GB: SAM 2.1 segmentation; Depth Anything 3 Base depth, Windows x64; Apache-2.0).
3. In **Settings**, add keys under **Model Providers** until required rows no longer read **Missing**; in **Model Catalog** confirm an image model runs; in **Default Models** pick per-type defaults.
4. Optional: connect an agent in **Agents**, click **Check connection**, and send a test message.
5. Run free checks: **Help > About Unreal Canvas** shows versions; frame a shot and run **Viewport Render** from the Toolbox. A render card with Beauty, Depth, Normal, and Edges passes should appear.
:::

Keep the Canvas window owning active work open; closing it can interrupt tools and scripts. Clients can share one server, but a running script stays tied to its starting client.

## The workspace at a glance

| Area | What it holds |
| --- | --- |
| **Canvas** | **Cards** in **decks** (alternatives with a pinned face) or **Frames** (regions with review status), plus notes and drawings; a root canvas with nested **subcanvases**. |
| **Toolshelf** | Prompt, output type (Image, Video, Mesh, Splat, Audio, Text), model picker, generation settings, output options, and Generate (`Ctrl/Cmd+Enter`). |
| **Toolbox** | **Viewport Render** (Beauty, Depth, Normal, Edges), **Viewport Snapshot**, **Sequence Render**, **Modify Viewport (spatial)**, graphs, scripts, skills. |
| **Panel dock** | **Agents**, **Library** (all cards), **Toolbox**, **Inspector** (history, provenance), **Operations**. |

A **graph** is a reusable process of nodes with typed pins (image, video, mesh, text, number), nested graphs, and script nodes. Open a graph card with **Open Graph**, set inputs, then **Run** or **Re-run**. Cached results can be reused, but explicit runs can force regeneration and incur charges; **Batch mode** runs one setup across many inputs — check count and pricing first.

## Generating from your scene

:::steps
1. Frame the shot and run **Viewport Render** from the Toolbox on a new canvas. It starts Play In Editor by default, so physics and Blueprint logic may run; use Editor World mode where available.
2. Select the render card and add passes (Beauty, Depth, Normal, Edges, annotations) through **Inputs**.
3. Pick **Image** and a model accepting reference images. Prompt the change — lighting, materials, mood — and list what to preserve.
4. Pick size, output option, and count, then **Generate**.
5. Watch **Operations**, inspect in **Open Viewer**, compare cards, and iterate.
:::

Passes exist to preserve composition and camera perspective: Beauty carries lighting and color, Depth layout, Normal surface orientation, Edges silhouettes. They *guide* the model; they cannot guarantee that only the requested region changes or that geometry, camera motion, and identity stay exact. For spatial edits, the **3D Annotation panel** places colored prompts on regions and Actors for **Modify Viewport (spatial)**.

### Bringing results into the project

- **Images, meshes, splats:** open in the viewer, choose **Import to Content Browser**, pick a folder and name. Unskinned meshes usually become Static Meshes; supported skinned files become Skeletal Meshes. Placing in a level is separate unless a tool combines them.
- **Cutouts:** image cutout Actors face the viewport; they come from an editor-only module and save with the level — remove before cooking.
- **Paths:** import default is `/Game/Merlin` (for example `Cutouts/Generated`, `Splats/Generated`); sequence renders go to `Saved/UnrealCanvasSequenceRender`, scene state to `Saved/UnrealCanvasSceneState`.
- **Check before use:** replacing an asset can break references; inspect topology, scale, materials, textures, rig weights, and performance.

## Reviewing agent work

When an agent requests review, badges and colored outlines mark affected Actors and assets. On the feedback card choose **Approve**, **Request changes**, or **Reject**. Reviewing changes nothing in your level — and **Reject does not undo the agent's changes**; roll back separately. **Ask the agent on this card** passes a card as task context. If badges do not show, press <kbd>G</kbd> to leave game view.

## Costs, providers, and legal considerations

- Generations bill your provider; batches and re-runs multiply calls, and agent usage may cost extra. Local rendering and local models incur no cloud charges.
- API keys are passwords; never paste them into bug reports, chat, or screenshots.
- Canvases, results, and uploads live in your user folder (Windows: `%APPDATA%`, `%LOCALAPPDATA%`); back them up. After a crash, **Settings > Storage > Scan** then **Quarantine** moves damaged files aside.
- Catalog badges read **Approved**, **Limited Use**, or **Unreviewed**, and projects can restrict models. Confirm content rights, provenance, provider terms, and data processing with legal before shipping.

:::missing Can't find information
Epic's 5.9 documentation available at release does not state ownership or licensing terms for Unreal Canvas outputs, and its setup page still cites 5.9 Preview requirements and provider lists; confirm the current provider list, standalone app support, and output terms in the latest official docs and each provider's terms.
:::

## Canvas vs MCP, and limits

Canvas and Unreal MCP are complementary: **MCP** exposes editor toolsets to a client; **Canvas** is a workspace for creating and refining media with models and agents, managing its own generation services and agent connections.

- Results differ by model, input, and settings; identical settings do not guarantee identical output, and re-runs may produce another take.
- Keeping characters or environments consistent takes extra work; meshes and rigs often need cleanup. Model availability depends on providers, restrictions, and installed components.
- A blank tab or "can't connect" page often means the server build does not match the plugin: update to a matching 5.9 release, restart, or reinstall. Re-run install if segmentation, depth, or edge steps fail. A black render means the camera misses the scene or the viewport tab is not in front.

## Where to go next

- [Unreal Assistant & Unreal MCP](doc:editor/unreal-assistant-mcp) — how editor agents and toolsets work, and how to connect them safely.
- [Gaussian Splats in 5.9](doc:rendering/gaussian-splats) — importing and rendering splat captures that Canvas can also generate.
- [Content Browser & Asset Management](doc:editor/content-browser-assets) — organizing assets after import.
- [Sources, Methodology & Coverage Gaps](doc:reference/sources-and-gaps) — how experimental and unverified details are handled.
