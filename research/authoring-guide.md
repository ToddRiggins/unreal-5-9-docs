# Authoring guide for Unreal 5.9 Docs

You are authoring final, publication-ready Markdown pages for the static site in this workspace. Only create/edit the Markdown files assigned to you under `content/docs/<section>/<slug>.md`. Do **not** edit `scripts/`, `src/`, `public/`, or other agents' files. Do not run the full site build (the parent agent builds once after all pages land). You may run read-only checks on your own files.

## The product
A clean, colorful, searchable field manual for **Unreal Engine 5.9.0** (released Dec 10, 2026; local build 5.9.0, CL 61469031). Audience: developers, designers, artists migrating from Godot/Unity or learning Unreal. Every technical page should serve both **Blueprint** and **C++** readers where relevant. Tone: precise, practical, confident, no filler, no marketing. Never say "as of my knowledge" or mention training data. Today is 2026-12-17.

## Accurate 5.9 context (from official release notes / local install)
- 5.9 headline features: Unreal Assistant (external agents: Claude Code, Codex, Cursor, OpenCode), Unreal MCP (auto-launch, persists sessions, expanded toolsets), expanded Python APIs (audio, MetaSounds, modeling, physics, Niagara, materials, PCG, networking, UI, Sequencer, animation), Unreal Canvas (experimental; image/concept/3D mesh generation in editor), Web export (experimental; WebAssembly + WebGPU; source build + C++ project; Chrome best), Gaussian Splats (experimental; PLY/SPZ import; cluster culling + dynamic LOD; Niagara integration), Lore version control plugin (experimental; local/self-hosted server), Unreal Animation Framework (experimental node-based runtime; rebuilt state trees/choosers/blend stacks/montages; RigLogic; new Animation Tree Editor; state tree graph view), GaiA plugin (experimental; AI animation in Sequencer with NVIDIA Kimodo from text/spline/target poses), Skeletal Mesh quads with Retain Polygons (select/paint quads, export FBX), Common UI + input routing beta (input modes follow activatable widgets, editor key passthrough, menu-mode input, input-type lock, focus diagnostics, optional gamepad input thread off by default), UMG ViewModel + in-world widgets (inherited viewmodels, shared contexts, BindWidget toggle, world-space widgets with depth/velocity and independent world/render/layout sizes), Mass Animation & Movement (layered animation on instanced skinned meshes, optional min speed limit), Mass Characters plugin (experimental; replicated crowd characters, importance-driven pawn vs lightweight Mass entity representation), DebugDraw plugin (experimental; lock-free post-tonemap debug shapes/text, used by Rewind Debugger visual recorder), StateTree completion/transition controls (runtime completion reporting, force transitions bypassing enter conditions, global evaluator/task data preserved across root switches), nDisplay beta, MRQ (Movie Render Graph), Composure beta, OpenXR extensions beta, Memory Snapshot actor attribution, Unreal Insights MCP, Fab Agent API/MCP, viewport Doodle annotations.
- Known issues at 5.9 launch (from Epic forum): web builds on iOS 26.0.1 render no UI (fix planned 5.9.1; set `ue-min-apple-version` meta to 26.3 or update iOS); older launcher (<0.132.0) 5.8/5.9 installs may include only Core Components — enable Engine Source and Templates & Feature Packs via Manage modules and plugins. Community-reported issues exist (Niagara FX System Toggle Track in Sequencer, foliage shadows, forward renderer flicker, etc.) — mention only as community reports, not Epic-confirmed.
- 5.9 EULA: updated EULA dated Dec 10, 2026; new GitHub repo `UnrealEngine/UnrealEngine` hosts 5.9+ under it and allows distribution of engine source including modified versions under Epic's EULA; old repo remains under prior terms. Do not give legal advice; link official terms.
- Epic has announced UE6 will not include Blueprints or the Actor Gameplay Framework (Verse + Scene Graph instead). 5.9 remains the current UE5 line; this manual does not cover Verse/UE6.
- Official docs base URL pattern: `https://dev.epicgames.com/documentation/en-us/unreal-engine/<slug>?application_version=5.9`. API root: `https://dev.epicgames.com/documentation/en-us/unreal-engine/API?application_version=5.9`.

## Research material in this repo
- `research/text/<slug>.txt` — clean extracted text of successfully retrieved official 5.9 docs pages. 61 pages are present; check `research/text/` for what exists.
- `research/release-clean.md` and `research/release-sections/` — structured English 5.9 release notes (features, categorized release notes, upgrade notes).
- `research/pages/<slug>.json` — headings, tables, code blocks, images, links for each retrieved page (raw HTML was used during research and removed afterward to keep the repository lean).
- `research/media-downloaded.json` and `public/media/` — selected official screenshots. Reference local images as `media/<name>` (for example `media/nanite-00.png` or `media/enhanced-input/07.png`). The build rewrites the path. Captions use Markdown title: `![Alt text](media/nanite-00.png "Caption shown under the figure")`.
- `research/api-index.json` — local UE 5.9 C++ symbol index (64,355 entries) parsed from local headers. Key local install root: `C:/Users/exode/Epic Games/UE_5.9/Engine` (headers under `Engine/Source/...` and `Engine/Plugins/...`). You can read headers to verify C++ signatures if needed.
- Use `web_search` when a page you need is missing or rate-limited. Prefer official Epic docs, release notes, and engine headers. If an important detail cannot be verified, include a callout `:::missing Can't find information` with a one-sentence specific statement.

## Markdown format
Frontmatter for every file:

```md
---
title: "Page Title"
description: "One-sentence summary used on cards, search results, and the page header (120–180 chars)."
section: <section-id>
order: <1-based number within the section>
level: Beginner | Intermediate | Advanced
tags: [tag-one, tag-two, tag-three]
updated: "2026-12-17"
badge: "Optional label"        # optional, e.g. "Experimental", "5.9", "Hands-on"
official:
  - title: "Exact official page title"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/<slug>?application_version=5.9"
---
```

- Use `##` for main sections and `###` for subsections. Do not include an H1 in the body (the title renders automatically). Start with an introduction (2–4 short paragraphs) before the first `##`.
- Internal links: `[Text](doc:section/slug)` — for example `[Enhanced Input](doc:gameplay/enhanced-input)`. Only link to pages in the site plan (`research/page-plan.md`). External links: normal Markdown URLs (build opens new tab).
- Callouts:
  ```
  :::tip Optional title
  Markdown content.
  :::
  ```
  Types: `note`, `tip`, `important`, `warning`, `danger`, `experimental`, `five-nine`, `missing`. If no title is given a sensible default is shown. Content inside supports Markdown.
- Tabs:
  ```
  :::tabs
  :::tab C++
  ...markdown...
  :::
  :::tab Blueprint
  ...markdown...
  :::
  :::
  ```
  No nested tabs. Close every `:::` correctly.
- Steps list: wrap an ordered list in `:::steps` … `:::` (first item line directly below the opener). Useful for hands-on tutorials.
- Code fences: `cpp`, `python`, `ini`, `json`, `bash`, `powershell`, `xml`, `yaml`, `text` (for Blueprint pseudo-steps use normal Markdown numbered lists, not code fences; if showing node syntax or console commands use `text`).
- Tables: normal GFM tables (the build wraps them in a scroll container).
- Images: `![Alt](media/name.png "Caption")` — use only files that exist in `public/media/`.
- Raw HTML: avoid except small inline `<kbd>` or `<div class="doc-cards">...</div>` grids. Prefer Markdown.

## Quality bar
- 900–1,600 words per major guide; hands-on pages 1,200–2,000. Every page must contain concrete, actionable detail: steps, APIs, settings paths, defaults, pitfalls, tables. No placeholders, no "TODO", no lorem ipsum, no stubs, no padding.
- Cover **both** Blueprint and C++ when the topic applies. Use tabs or parallel subsections. For C++: real UE 5.9 syntax, correct headers, `GENERATED_BODY()`, `.generated.h` last include, `UPROPERTY`/`UFUNCTION`, `TObjectPtr`, `FString`/`FName`/`FText`, `TArray`, `TMap`, `TSubclassOf`, `FMath`, etc. Include realistic Build.cs dependency notes when plugins (EnhancedInput, GameplayAbilities, Niagara, UMG, Slate, AIModule, NavigationSystem) are used.
- Do not invent exact 5.9 API signatures you have not seen. If unsure, describe the concept and point to the API Explorer / Epic reference instead of guessing. Mark unknown details with `:::missing Can't find information`.
- Do not copy long passages from Epic docs verbatim; synthesize in your own words. Short exact names/paths/commands are fine.
- Do not mention the authoring process, the prompt, or that you are an AI. Write as the final documentation.
- End with a useful closing section (pitfalls, checklist, where to go next) and link to 2–3 relevant site guides.
- Before finishing, re-read your files for broken fences, stray `:::` closers, and links to non-plan slugs. Report files written, word-count estimates, and any unverified items in your final message.
