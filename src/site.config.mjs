export const SITE = {
  name: 'Unreal 5.9 Docs',
  shortName: 'Unreal 5.9',
  title: 'Unreal 5.9 Docs — The Community Field Manual',
  description: 'A clean, colorful, searchable field manual for Unreal Engine 5.9: the editor, Blueprints, C++, rendering, animation, audio, UI, world building, shipping, and the 5.9 release.',
  version: '5.9.0',
  releaseDate: '2026-12-10',
  updated: '2026-12-28',
  base: process.env.BASE_PATH || './',
  basePath: '/unreal-5-9-docs/',
  siteUrl: 'https://toddriggins.github.io/unreal-5-9-docs',
  repo: '',
  tagline: 'Editor · Blueprints · C++ · Rendering · Animation · Shipping',
};

export const SECTIONS = [
  {
    id: 'start', title: 'Getting Started', short: 'Start', icon: 'rocket', accent: 'cyan', order: 1,
    description: 'Install 5.9, learn the editor, build your first project, and pick a learning path.',
  },
  {
    id: 'tutorials', title: 'Build-a-Game Tutorials', short: 'Tutorials', icon: 'blocks', accent: 'emerald', order: 2,
    description: 'Complete hands-on Unreal Engine 5.9 mini-games built from scratch in C++ and Blueprints, with deep UMG GUI walkthroughs.',
  },
  {
    id: 'release', title: '5.9 Release', short: '5.9 Release', icon: 'sparkles', accent: 'fuchsia', order: 2,
    description: 'What is new in Unreal Engine 5.9, full release-note digests, migration, and known issues.',
  },
  {
    id: 'editor', title: 'Unreal Editor', short: 'Editor', icon: 'layout-dashboard', accent: 'violet', order: 3,
    description: 'Master the Content Browser, levels, Play In Editor, Python scripting, Unreal MCP, Canvas, and Lore.',
  },
  {
    id: 'blueprints', title: 'Blueprints', short: 'Blueprints', icon: 'workflow', accent: 'amber', order: 4,
    description: 'Visual scripting from first graph to interfaces, dispatchers, replication, and performance.',
  },
  {
    id: 'cpp', title: 'C++ Programming', short: 'C++', icon: 'braces', accent: 'blue', order: 5,
    description: 'Unreal C++: reflection macros, object model, lifecycle, containers, delegates, recipes, and build tooling.',
  },
  {
    id: 'gameplay', title: 'Gameplay Systems', short: 'Gameplay', icon: 'gamepad-2', accent: 'emerald', order: 6,
    description: 'Gameplay Framework, Enhanced Input, GAS, saving, networking, Epic Online Services (EOS), physics, AI, StateTree, and Mass.',
  },
  {
    id: 'rendering', title: 'Rendering & VFX', short: 'Rendering', icon: 'aperture', accent: 'pink', order: 7,
    description: 'Lumen, Nanite, Gaussian Splats, materials, lighting, post processing, Niagara, and WebGPU export.',
  },
  {
    id: 'animation', title: 'Animation & Film', short: 'Animation', icon: 'clapperboard', accent: 'orange', order: 8,
    description: 'Animation Blueprints, Sequencer, Control Rig, MetaHuman, skeletal meshes, and AI-assisted motion.',
  },
  {
    id: 'audio-ui', title: 'Audio & UI', short: 'Audio & UI', icon: 'audio-lines', accent: 'teal', order: 9,
    description: 'MetaSounds, Audio Mixer, UMG, Slate, Common UI, ViewModel, and 5.9 in-world widgets.',
  },
  {
    id: 'world', title: 'World Building', short: 'World', icon: 'mountain-snow', accent: 'lime', order: 10,
    description: 'World Partition, streaming, landscapes, foliage, PCG, instancing, and virtual production.',
  },
  {
    id: 'build', title: 'Build & Ship', short: 'Build & Ship', icon: 'package-check', accent: 'red', order: 11,
    description: 'Packaging, Web export, automation testing, Unreal Insights, profiling, and troubleshooting.',
  },
  {
    id: 'reference', title: 'Reference', short: 'Reference', icon: 'library-big', accent: 'indigo', order: 12,
    description: 'API guide, shortcuts, console variables, glossary, sources, and coverage gaps.',
  },
];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map(s => [s.id, s]));

export const LEARNING_PATHS = [
  {
    id: 'newcomer', title: 'Zero to First Game', icon: 'compass', accent: 'cyan', duration: '2–3 weeks',
    description: 'Go from installing 5.9 to a playable, packaged prototype. No prior Unreal experience assumed.',
    steps: [
      { label: 'Install UE 5.9 and set up your toolchain', href: 'docs/start/install-setup/' },
      { label: 'Create and tour your first project', href: 'docs/start/first-project/' },
      { label: 'Learn the editor panels and viewport', href: 'docs/start/editor-tour/' },
      { label: 'Understand actors, levels, and Play In Editor', href: 'docs/editor/actors-levels-outliner/' },
      { label: 'Build your first Blueprint graph', href: 'docs/blueprints/language-fundamentals/' },
      { label: 'Add input with Enhanced Input', href: 'docs/gameplay/enhanced-input/' },
      { label: 'Build an in-game HUD', href: 'docs/blueprints/hands-on-hud/' },
      { label: 'How C++ & Blueprints compile into a build', href: 'docs/build/how-cpp-and-blueprints-compile/' },
      { label: 'Package a Development build', href: 'docs/build/packaging/' },
      { label: 'When to Use What: UE 5.9 decision guide', href: 'docs/reference/when-to-use-what/' },
      { label: 'Play In Editor, simulation & debugging', href: 'docs/editor/play-in-editor/' },
      { label: 'Troubleshooting Matrix', href: 'docs/build/troubleshooting-matrix/' },
      { label: 'Class & Module Reference', href: 'api/classes/' },
    ],
  },
  {
    id: 'cpp', title: 'C++ Programmer', icon: 'braces', accent: 'blue', duration: '3–4 weeks',
    description: 'For developers who know C++ and want Unreal’s reflection system, object model, and gameplay architecture.',
    steps: [
      { label: 'Project setup, IDE, and first compile', href: 'docs/cpp/getting-started/' },
      { label: 'Reflection: UCLASS, UPROPERTY, UFUNCTION', href: 'docs/cpp/reflection-and-macros/' },
      { label: 'UObject, AActor, components, and lifecycle', href: 'docs/cpp/architecture-and-lifecycle/' },
      { label: 'Strings, containers, pointers, and GC', href: 'docs/cpp/strings-containers-memory/' },
      { label: 'Delegates, interfaces, and subsystems', href: 'docs/cpp/delegates-interfaces/' },
      { label: 'Using C++ and Blueprints together (hybrid workflow)', href: 'docs/cpp/cpp-and-blueprints-together/' },
      { label: 'How C++ & Blueprints compile into a build', href: 'docs/build/how-cpp-and-blueprints-compile/' },
      { label: 'Gameplay Framework in C++', href: 'docs/gameplay/framework/' },
      { label: 'Enhanced Input in C++', href: 'docs/gameplay/enhanced-input/' },
      { label: 'Cookbook: actors, traces, saves, timers', href: 'docs/cpp/cookbook/' },
      { label: 'C++ style & performance', href: 'docs/cpp/performance-style/' },
      { label: 'Epic Online Services & Online Services multiplayer', href: 'docs/gameplay/epic-online-services/' },
      { label: "Understanding Unreal's 64,000 engine symbols", href: 'docs/reference/understanding-engine-symbols/' },
      { label: 'C++ API Guide & API Explorer', href: 'docs/reference/api-guide/' },
      { label: 'Class & Module Reference', href: 'api/classes/' },
      { label: 'Troubleshooting Matrix', href: 'docs/build/troubleshooting-matrix/' },
    ],
  },
  {
    id: 'visual', title: 'Rendering & Environments', icon: 'aperture', accent: 'pink', duration: '2–3 weeks',
    description: 'Build a look: lighting, Lumen, Nanite, materials, Niagara, foliage, and post processing.',
    steps: [
      { label: 'How UE 5.9 renders a frame', href: 'docs/rendering/overview/' },
      { label: 'Lighting, sky, fog, and post process', href: 'docs/rendering/lighting-postprocess/' },
      { label: 'Lumen global illumination and reflections', href: 'docs/rendering/lumen/' },
      { label: 'Materials and Substrate', href: 'docs/rendering/materials/' },
      { label: 'Nanite virtualized geometry', href: 'docs/rendering/nanite/' },
      { label: 'Niagara visual effects', href: 'docs/rendering/niagara/' },
      { label: 'World Partition and landscape', href: 'docs/world/world-partition/' },
      { label: 'Profile and optimize frames', href: 'docs/build/profiling-insights/' },
      { label: 'Landscape and foliage', href: 'docs/world/landscape-foliage/' },
      { label: 'Instancing and large worlds', href: 'docs/world/instancing-large-worlds/' },
      { label: 'Troubleshooting Matrix', href: 'docs/build/troubleshooting-matrix/' },
      { label: 'Class & Module Reference', href: 'api/classes/' },
    ],
  },
  {
    id: 'techart', title: 'Animation, Audio & UI', icon: 'clapperboard', accent: 'orange', duration: '2–3 weeks',
    description: 'Bring characters to life, score the experience, and build interfaces with 5.9’s new UMG tooling.',
    steps: [
      { label: 'Animation pipeline overview', href: 'docs/animation/overview/' },
      { label: 'Animation Blueprints and state machines', href: 'docs/animation/animation-blueprints/' },
      { label: 'Sequencer and cinematic workflows', href: 'docs/animation/sequencer/' },
      { label: 'Control Rig, MetaHuman, and GaiA', href: 'docs/animation/control-rig-metahuman/' },
      { label: 'MetaSounds and the Audio Mixer', href: 'docs/audio-ui/metasounds/' },
      { label: 'UMG, Slate, and Common UI', href: 'docs/audio-ui/umg-slate/' },
      { label: 'UMG ViewModel and in-world widgets', href: 'docs/audio-ui/viewmodel-commonui/' },
      { label: 'Skeletal mesh pipeline', href: 'docs/animation/skeletal-mesh/' },
      { label: 'Audio Mixer, cues & modulation', href: 'docs/audio-ui/audio/' },
      { label: 'Class & Module Reference', href: 'api/classes/' },
    ],
  },
  {
    id: 'tetris-tutorial', title: 'Tetris Tutorial (C++ & UMG GUI)', icon: 'blocks', accent: 'emerald', duration: 'Project-based',
    description: 'Build a complete, playable Tetris game in UE 5.9 from a blank C++ project to a packaged build, with a deep UMG GUI walkthrough and Blueprint node graphs.',
    steps: [
      { label: 'Set up the Tetris C++ project', href: 'docs/tutorials/build-tetris-cpp-umg/#1-project-setup-and-build-cs' },
      { label: 'Plan the Tetris architecture', href: 'docs/tutorials/build-tetris-cpp-umg/#2-architecture-overview' },
      { label: 'Build the playfield & tetromino logic in C++', href: 'docs/tutorials/build-tetris-cpp-umg/#3-the-playfield-and-tetromino-logic-in-c-atetrisboard' },
      { label: 'Add Enhanced Input & Tetris game flow', href: 'docs/tutorials/build-tetris-cpp-umg/#4-enhanced-input-and-game-flow-atetrisplayercontroller-and-atetrisgame' },
      { label: 'Build the Tetris HUD & menus in UMG', href: 'docs/tutorials/build-tetris-cpp-umg/#5-mastering-unreal-s-umg-gui-deep-dive' },
      { label: 'Recreate Tetris input & HUD setup in Blueprints', href: 'docs/tutorials/build-tetris-cpp-umg/#6-blueprint-equivalents-and-visual-node-graphs' },
      { label: 'Play-test Tetris & fix common UMG pitfalls', href: 'docs/tutorials/build-tetris-cpp-umg/#7-pie-testing-common-umg-pitfalls-and-next-steps' },
      { label: 'Package & ship your Tetris build', href: 'docs/build/packaging/' },
    ],
  },
];

export const HOME_FEATURES_59 = [
  { title: 'Unreal Assistant + MCP', text: 'Bring Claude Code, Codex, Cursor, OpenCode, or Antigravity into the editor with MCP toolsets for building, profiling, rendering, and testing.', icon: 'bot', href: 'docs/editor/unreal-assistant-mcp/', accent: 'violet', tag: 'Experimental' },
  { title: 'Web export with WebGPU', text: 'Ship experiences to the browser via WebAssembly + WebGPU. Requires a source build and C++ project in 5.9.', icon: 'globe', href: 'docs/rendering/web-rendering/', accent: 'cyan', tag: 'Experimental' },
  { title: 'Gaussian Splats', text: 'Drag PLY or SPZ captures into the Content Browser, then place and light them beside meshes with dynamic LOD.', icon: 'blend', href: 'docs/rendering/gaussian-splats/', accent: 'pink', tag: 'Experimental' },
  { title: 'Unreal Canvas', text: 'Generate concept art, images, and 3D meshes in-editor from prompts, references, or your own scenes.', icon: 'brush', href: 'docs/editor/unreal-canvas/', accent: 'amber', tag: 'Experimental' },
  { title: 'Unreal Animation Framework', text: 'A new node-based animation runtime: rebuilt state trees, blend stacks, chooser, and a new Animation Tree Editor.', icon: 'person-standing', href: 'docs/animation/overview/', accent: 'orange', tag: 'Experimental' },
  { title: 'GaiA in Sequencer', text: 'Generate character motion from a prompt, spline, or key poses with NVIDIA Kimodo, then refine by hand.', icon: 'wand-sparkles', href: 'docs/animation/sequencer/', accent: 'emerald', tag: 'Experimental' },
];

export const SITE_STATS = [
  { value: '79', label: 'deep-dive guides', dynamicPageCount: true },
  { value: '12', label: 'sections, start to ship' },
  { value: '64k', label: 'indexed C++ API symbols' },
  { value: '5.9.0', label: 'release · Dec 10, 2026' },
];

export const HOME_QUICK_LINKS = [
  { title: 'Editor tour', text: 'Panels, viewport, menus, and layouts', href: 'docs/start/editor-tour/', icon: 'layout-dashboard', accent: 'violet' },
  { title: 'Blueprint language', text: 'Nodes, variables, functions, events, flow', href: 'docs/blueprints/language-fundamentals/', icon: 'workflow', accent: 'amber' },
  { title: 'C++ survival guide', text: 'Reflection macros, object model, build rules', href: 'docs/cpp/getting-started/', icon: 'braces', accent: 'blue' },
  { title: 'Enhanced Input', text: 'Mapping contexts, modifiers, triggers, recipes', href: 'docs/gameplay/enhanced-input/', icon: 'gamepad-2', accent: 'emerald' },
  { title: 'Lumen & Nanite', text: 'The UE5 rendering core, tuned for 5.9', href: 'docs/rendering/lumen/', icon: 'aperture', accent: 'pink' },
  { title: 'What’s new in 5.9', text: 'Every headline feature and upgrade note', href: 'docs/release/whats-new-5-9/', icon: 'sparkles', accent: 'fuchsia' },
  { title: 'CVar & Command Finder', text: 'Searchable Lumen, Nanite, PSO & stat commands', href: 'docs/reference/cvar-console-finder/', icon: 'terminal', accent: 'indigo' },
  { title: 'Blueprint ↔ C++ Cookbook', text: 'Side-by-side graphs and UE 5.9 C++ patterns', href: 'docs/gameplay/blueprint-cpp-cookbook/', icon: 'arrow-left-right', accent: 'cyan' },
  { title: '5.8 → 5.9 Checklist', text: 'Interactive upgrade & breaking changes tracker', href: 'docs/release/upgrade-5-8-to-5-9/', icon: 'list-checks', accent: 'orange' },
];

export const SOURCES = [
  { label: 'Unreal Engine 5.9 Release Notes (Epic)', url: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9' },
  { label: 'Unreal Engine 5.9 Documentation home (Epic)', url: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-documentation?application_version=5.9' },
  { label: 'Unreal Engine 5.9 Released — Epic Developer Community forum', url: 'https://forums.unrealengine.com/t/unreal-engine-5-9-released/2880274' },
  { label: 'UE 5.9 installation on this workstation (Engine/Build/Build.version, 5.9.0 CL 61469031)', url: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/install-unreal-engine?application_version=5.9' },
  { label: 'C++ API reference (Epic Developer Community)', url: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API?application_version=5.9' },
  { label: 'Unreal Engine 5.9 is available now (Epic)', url: 'https://ue-launcher-website-prod.ol.epicgames.com/ue/community' },
];

export const COVERAGE_GAPS = [
  {
    title: 'Official 5.9 docs pages not retrievable at research time',
    detail: 'Several Epic documentation URLs rate-limited automated requests (HTTP 429) during research. Pages such as the full MetaSounds reference, some Control Rig pages, and several rendering references were authored from the 5.9 release notes, related retrieved pages, and the locally installed 5.9 engine source. Where a detail could not be verified, it is marked "Can’t find information".',
  },
  {
    title: 'Unreal Engine 6 / Verse / Scene Graph',
    detail: 'Epic has announced that UE6 projects will not include Blueprints or the Actor Gameplay Framework and will use Verse and Scene Graph. The Verse language reference and UE6 migration specifics are outside this 5.9 documentation; can’t find authoritative 5.9-specific implementation details for UE6 workflows.',
  },
  {
    title: 'Full Blueprint node and Python API enumerations',
    detail: 'The API Explorer indexes 64,000+ C++ classes, structs, enums, and interfaces parsed from the local UE 5.9 headers. It does not enumerate every Blueprint node, Python method, or C++ member function. Epic’s official API pages remain the source of truth for per-member signatures.',
  },
  {
    title: 'Unreal Canvas model providers and legal terms',
    detail: 'Unreal Canvas connects to AI models with your own API keys. The set of supported providers, pricing, and copyright/indemnification terms varies by provider; can’t find complete information in the retrieved 5.9 docs. Check the provider’s terms before shipping generated content.',
  },
  {
    title: 'Some 5.9 experimental feature docs',
    detail: 'Modular Control Rig Physics, the production Unreal MCP toolsets, and parts of the Unreal Animation Framework had no dedicated guide pages in the retrieved docs at research time. Their summaries come from the official 5.9 release notes; details are marked “can’t find information” where the release notes are silent.',
  },
  {
    title: 'Licensing and legal advice',
    detail: 'The 5.9 EULA summary on this site is a plain-language orientation, not legal advice. Always read the official Unreal Engine EULA and seat terms for your organization.',
  },
];

export const SHORTCUTS = [
  { group: 'Viewport navigation', items: [
    ['Right Mouse + WASD', 'Fly through the viewport'], ['Right Mouse + Q / E', 'Move down / up'], ['Middle Mouse + drag', 'Pan the viewport'], ['Alt + Left Mouse + drag', 'Orbit around the selection / pivot'], ['Alt + Right Mouse + drag', 'Zoom'], ['F', 'Focus the selected actor(s)'], ['Shift + F', 'Focus on selected actor and stop'], ['G', 'Toggle Game View'], ['F11', 'Immersive viewport (maximize)'], ['Ctrl + Shift + P', 'Cycle viewport scalability / resolution? Use the Viewport menu in 5.9'] ],
  },
  { group: 'Editor essentials', items: [
    ['Ctrl + S', 'Save the current asset or level'], ['Ctrl + Shift + S', 'Save all dirty assets and levels'], ['Ctrl + Z / Ctrl + Y', 'Undo / Redo'], ['Ctrl + C / Ctrl + V', 'Copy / paste actors in the level'], ['Ctrl + D', 'Duplicate selection'], ['Delete', 'Delete selection'], ['Ctrl + Space', 'Open Content Drawer (Content Browser)'], ['Ctrl + B', 'Find / browse to the selected asset in the Content Browser'], ['Ctrl + E', 'Edit the selected asset'], ['Alt + P', 'Play In Editor'], ['Shift + F1', 'Eject from the player controller in PIE (then F8 to possess)'], ['F1', 'Toggle editor viewport / game view? Refer to Play menu'] ],
  },
  { group: 'Blueprint Editor', items: [
    ['Ctrl + K', 'Open Command Palette / search'], ['Ctrl + P', 'Find in Blueprints (global) / node search in graph'], ['Ctrl + F', 'Find references / search graph'], ['Ctrl + B', 'Browse to selected node or asset'], ['Ctrl + Home / End', 'Jump to graph start/end'], ['Home / End', 'Frame graph / zoom extents'], ['Alt + Drag', 'Move connection / reroute wires'], ['C', 'Add Comment around selection'], ['F7', 'Compile Blueprint'], ['Ctrl + G / Ctrl + Shift + G', 'Open parent / child Blueprint (graph shortcuts vary by editor version)'] ],
  },
  { group: 'C++ & IDE', items: [
    ['Ctrl + Alt + F11', 'Compile in Unreal Editor (Live Coding / Compile button)'], ['Ctrl + Shift + B', 'Build project in Visual Studio'], ['F5', 'Start debugging in Visual Studio'], ['Ctrl + K, Ctrl + O', 'Open folder in VS Code / navigate to file'], ['Ctrl + Shift + P', 'Command Palette in VS Code / Unreal Editor'], ['Tools > Refresh Visual Studio Project', 'Regenerate project files after adding classes/modules'] ],
  },
];

export const CONSOLE_COMMANDS = [
  { cmd: 'stat fps', text: 'Show frame rate and frame time.' },
  { cmd: 'stat unit', text: 'Show game, draw, GPU, and RHIT frame timings.' },
  { cmd: 'stat unitgraph', text: 'Graph frame-time budgets over time.' },
  { cmd: 'stat gpu', text: 'Per-pass GPU timing breakdown (with a GPU profiler trace).' },
  { cmd: 'stat scenerendering', text: 'Draw calls, primitives, and visibility stats.' },
  { cmd: 'stat memory', text: 'Process and allocator memory counters.' },
  { cmd: 'r.ScreenPercentage 100', text: 'Set render resolution percentage (with TSR, 100 = native).' },
  { cmd: 'r.Lumen.DiffuseIndirect.Allow 1', text: 'Enable/disable Lumen diffuse GI.' },
  { cmd: 'r.Lumen.Reflections.Allow 1', text: 'Enable/disable Lumen reflections.' },
  { cmd: 'r.Nanite 1', text: 'Toggle Nanite rendering.' },
  { cmd: 'r.DynamicGlobalIlluminationMethod 1', text: 'Select GI method: 0 None, 1 Lumen, 2 Screen Space, 3 Plugin.' },
  { cmd: 'r.ReflectionMethod 2', text: 'Select reflection method: 0 None, 1 Lumen, 2 SSR.' },
  { cmd: 'r.Shadow.Virtual.Enable 1', text: 'Toggle Virtual Shadow Maps.' },
  { cmd: 'r.AntiAliasingMethod 4', text: 'Set anti-aliasing: 0 None, 1 FXAA, 2 TAA, 3 MSAA, 4 TSR.' },
  { cmd: 'Slate.OpenWidgetReflector', text: 'Open Slate Widget Reflector to inspect UMG/Slate widgets.' },
  { cmd: 'WidgetFinder.Open', text: 'Open the experimental 5.9 WidgetFinder panel (run WidgetFinder.Start to enable).' },
  { cmd: 'trace.start default', text: 'Start a default Unreal Insights trace (or use -trace=default on the command line).' },
  { cmd: 'HighResShot 2', text: 'Capture a 2x screenshot to Saved/Screenshots.' },
  { cmd: 'RecompileShaders', text: 'Queue global shader recompilation (or use the editor menu).' },
];

export const GLOSSARY = [
  ['Actor', 'An object that can be placed or spawned in a level (AActor). Actors can contain components; they are not the same thing as assets.'],
  ['Actor Component', 'Reusable behavior attached to an Actor (UActorComponent). Scene Components (USceneComponent) add a transform.'],
  ['Asset', 'A persisted content file in the Content folder (uasset/umap), such as a Static Mesh, Material, Blueprint, or Texture.'],
  ['Blueprint Class', 'A Blueprint asset that defines a new class inheriting from a parent class, with components, variables, and graphs.'],
  ['Casting', 'Converting an object reference to a more specific type so you can access its members. A failed cast returns null / failed execution pin.'],
  ['CDO', 'Class Default Object: the archetype instance automatically created for every UObject class; stores class defaults.'],
  ['Component', 'See Actor Component. Components are created in C++ or added in a Blueprint’s Components panel.'],
  ['Content Browser / Content Drawer', 'Asset browsing, import, and organization tool. The Drawer is a quick overlay version opened with Ctrl+Space.'],
  ['Cooking', 'Converting editor assets into platform-optimized formats for a packaged build.'],
  ['Gameplay Framework', 'The core networking-ready classes: GameMode, GameState, PlayerController, Pawn, Character, HUD, PlayerState, GameInstance.'],
  ['Game Instance', 'Persists across level transitions for the lifetime of a game process. Good home for session data and subsystems.'],
  ['Garbage Collection', 'Unreal’s mark-and-sweep GC for UObjects. UPROPERTY references keep objects alive; raw pointers are not tracked unless guarded.'],
  ['GAS', 'Gameplay Ability System: abilities, attributes, gameplay effects, gameplay tags, and prediction built on the AbilitySystemComponent.'],
  ['Level (Map)', 'A world asset (.umap) containing actors and world settings.'],
  ['Lumen', 'UE5’s dynamic global illumination and reflections system.'],
  ['Nanite', 'Virtualized geometry system that clusters and streams dense meshes for efficient rendering.'],
  ['PIE', 'Play In Editor: runs the game inside the editor process with options for selected viewport, new window, simulate, or networked clients.'],
  ['Reflection System', 'Runtime metadata generated from UCLASS/UPROPERTY/UFUNCTION macros by Unreal Header Tool (UHT), powering GC, serialization, Blueprint exposure, and more.'],
  ['Subsystem', 'Automatically instanced singleton class tied to Engine, Editor, GameInstance, World, LocalPlayer, or other owners.'],
  ['UHT / UBT', 'Unreal Header Tool parses reflection macros and generates code; Unreal Build Tool orchestrates compilation, linking, and packaging.'],
  ['UPROPERTY / UFUNCTION', 'Macros that register properties and functions with the reflection system for GC, serialization, Blueprints, replication, and editor UI.'],
  ['World Partition', 'UE5’s large-world system that divides the world into streaming cells with data layers and hierarchical LOD.'],
];
