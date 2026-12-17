# Page plan (slugs are final; do not rename)

Internal links use `doc:<section>/<slug>`. All pages also have `section` + `order`.

## start — Getting Started (parent authors)
1. start/overview — Start Here: Unreal Engine 5.9
2. start/install-setup — Install & Set Up Unreal Engine 5.9
3. start/editor-tour — Unreal Editor Tour & Viewport Controls
4. start/first-project — Create Your First 5.9 Project

## release — 5.9 Release (order 1 is parent-authored)
1. release/whats-new-5-9 — What's New in Unreal Engine 5.9 (parent)
2. release/release-notes — Unreal Engine 5.9 Release Notes Digest
3. release/migration-5-8-to-5-9 — Migrating to 5.9: Upgrade Checklist & Breaking Changes

## editor — Unreal Editor (orders 1–7)
1. editor/content-browser-assets — Content Browser & Asset Management
2. editor/actors-levels-outliner — Actors, Levels & the Outliner
3. editor/play-in-editor — Play In Editor, Simulation & Debugging
4. editor/python-scripting — Editor Automation with Python
5. editor/unreal-assistant-mcp — Unreal Assistant & Unreal MCP
6. editor/unreal-canvas — Unreal Canvas
7. editor/lore-version-control — Lore Version Control & Workflow

## blueprints — Blueprints (orders 1–5)
1. blueprints/overview — Blueprints Overview & Editor
2. blueprints/language-fundamentals — Blueprint Language Fundamentals
3. blueprints/advanced-patterns — Advanced Blueprint Patterns
4. blueprints/hands-on-hud — Hands-On: Build a HUD with UMG & Blueprints
5. blueprints/hands-on-interaction — Hands-On: A Reusable Interaction System

## cpp — C++ Programming (orders 1–8)
1. cpp/getting-started — C++ Getting Started in UE 5.9
2. cpp/reflection-and-macros — Reflection: UCLASS, UPROPERTY, UFUNCTION & UHT
3. cpp/architecture-and-lifecycle — UObject, AActor, Components & Lifecycle
4. cpp/strings-containers-memory — Strings, Containers & Memory
5. cpp/delegates-interfaces — Delegates, Interfaces & Subsystems
6. cpp/cookbook — C++ Cookbook: Recipes for Gameplay
7. cpp/build-debugging — Build Rules, Modules & Debugging
8. cpp/performance-style — C++ Style & Performance

## gameplay — Gameplay Systems (orders 1–8)
1. gameplay/framework — Gameplay Framework
2. gameplay/enhanced-input — Enhanced Input in 5.9
3. gameplay/ability-system — Gameplay Ability System (GAS)
4. gameplay/save-load — Saving & Loading
5. gameplay/networking — Multiplayer & Networking
6. gameplay/physics-collision — Physics & Collision
7. gameplay/ai-navigation — AI, Behavior Trees & Navigation
8. gameplay/state-tree-mass — StateTree, Mass & Mass Characters

## rendering — Rendering & VFX (orders 1–8)
1. rendering/overview — How Unreal Engine 5.9 Renders a Frame
2. rendering/lumen — Lumen Global Illumination & Reflections
3. rendering/nanite — Nanite Virtualized Geometry
4. rendering/materials — Materials & Substrate
5. rendering/lighting-postprocess — Lighting, Atmosphere & Post Process
6. rendering/niagara — Niagara Visual Effects
7. rendering/gaussian-splats — Gaussian Splats in 5.9
8. rendering/web-rendering — Web Export & the WebGPU Renderer

## animation — Animation & Film (orders 1–5)
1. animation/overview — Animation Pipeline Overview
2. animation/animation-blueprints — Animation Blueprints & State Machines
3. animation/sequencer — Sequencer & Cinematics
4. animation/control-rig-metahuman — Control Rig, MetaHuman & GaiA
5. animation/skeletal-mesh — Skeletal Mesh Pipeline & 5.9 Updates

## audio-ui — Audio & UI (orders 1–4)
1. audio-ui/audio — Audio Mixer, Cues & Modulation
2. audio-ui/metasounds — MetaSounds
3. audio-ui/umg-slate — UMG, Slate & Common UI
4. audio-ui/viewmodel-commonui — UMG ViewModel & In-World Widgets in 5.9

## world — World Building (orders 1–5)
1. world/world-partition — World Partition, Streaming & Data Layers
2. world/landscape-foliage — Landscape & Foliage
3. world/pcg — Procedural Content Generation (PCG)
4. world/instancing-large-worlds — Instancing & Large Worlds
5. world/virtual-production — Virtual Production & Movie Render Graph

## build — Build & Ship (orders 1–5)
1. build/packaging — Packaging, Cooking & Shipping
2. build/web-export — Packaging for WebAssembly
3. build/automation-testing — Automation & Testing
4. build/profiling-insights — Profiling with Unreal Insights
5. build/debugging-troubleshooting — Debugging & Common Errors

## reference — Reference (parent authors)
1. reference/api-guide — C++ API Guide & API Explorer
2. reference/shortcuts — Keyboard Shortcuts
3. reference/console-commands-cvars — Console Commands & CVars
4. reference/glossary — Glossary
5. reference/sources-and-gaps — Sources, Methodology & Coverage Gaps

## Available local media (public/media)
Top-level: blueprint-01,02,03,05,06,07,08,09,11,13,14 (.png); editor-00..13 (.png); foliage-00.jpg, foliage-01.png, foliage-05.png; lumen-00..04,10..13 (.png); multiplayer-00,08,09 (.png); nanite-00,01,02,03,10,11,12 (.png); packaging-01,02,19.gif,21,28 (.png); post-process-00,01,02,17,18,23,24,25 (.png); release-00..06 (.png); sky-02,03,05,06,08,12,13 (check actual files); skeletal-*; umg-00,03,08,33,34,35,36,39,42 (.png); world-partition-00..05 (05 is a 14MB gif; avoid using world-partition-05.gif); enhanced-input/00..19 (.png/.jpg) and enhanced-input/07,08,17 are useful Blueprint screenshots.
Check `ls public/media` before referencing a file.
