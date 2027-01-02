// Master Class & Module Reference Registry (Waves 1–13 plus Learning Path & Reflection Essentials — 509 Core UE 5.9 Classes)
import { MODULES } from './modules.mjs';
import { CORE_ACTORS } from './core-actors.mjs';
import { COMPONENTS_BASE } from './components-base.mjs';
import { COMPONENTS_EXTRA } from './components-extra.mjs';
import { FRAMEWORK } from './framework.mjs';
import { UTILITIES } from './utilities.mjs';
import { INPUT_DATA } from './input-data.mjs';
import { MATH_HITS } from './math-hits.mjs';
import { UI_HUD } from './ui-hud.mjs';
import { AI_NAVIGATION } from './ai-navigation.mjs';
import { ANIMATION } from './animation.mjs';
import { AUDIO_VFX } from './audio-vfx.mjs';
import { GAS_TAGS } from './gas-tags.mjs';
import { SYSTEMS_RENDERING_NET } from './systems-rendering-net.mjs';
import { PHYSICS_CHAOS } from './physics-chaos.mjs';
import { WORLD_PCG } from './world-pcg.mjs';
import { CINEMATICS_CAMERA } from './cinematics-camera.mjs';
import { MASS_ECS } from './mass-ecs.mjs';
import { COMMONUI_SLATE } from './commonui-slate.mjs';
import { ASSETS_EDITOR } from './assets-editor.mjs';
import { NETWORKING_ONLINE } from './networking-online.mjs';
import { GEOMETRY_SPLINES } from './geometry-splines.mjs';
import { AI_EQS_SMARTOBJECTS } from './ai-eqs-smartobjects.mjs';
import { AUDIO_MEDIA } from './audio-media.mjs';
import { CORE_CPP_TYPES } from './core-cpp-types.mjs';
import { WORLD_LIGHTING_SUBSYSTEMS } from './world-lighting-subsystems.mjs';
import { ANIMATION_MOTION } from './animation-motion.mjs';
import { HTTP_JSON_IO } from './http-json-io.mjs';
import { CORE_CPP_EXTRA } from './core-cpp-extra.mjs';
import { RENDERING_ENVIRONMENT } from './rendering-environment.mjs';
import { UMG_WIDGETS_EXTRA } from './umg-widgets-extra.mjs';
import { GAMEPLAY_FRAMEWORK_EXTRA } from './gameplay-framework-extra.mjs';
import { COMBAT_GAS_TASKS } from './combat-gas-tasks.mjs';
import { PLAYER_SETTINGS_INPUT } from './player-settings-input.mjs';
import { AI_TASKS_SENSES } from './ai-tasks-senses.mjs';
import { UI_INVENTORY_WIDGETS } from './ui-inventory-widgets.mjs';
import { MODULAR_GAMEPLAY } from './modular-gameplay.mjs';
import { WORLD_VOLUMES_MATCH } from './world-volumes-match.mjs';
import { REPLAYS_GAMEFEATURES } from './replays-gamefeatures.mjs';
import { CAMERAS_MOVEMENT_EXTRA } from './cameras-movement-extra.mjs';
import { SLATE_CORE_WIDGETS } from './slate-core-widgets.mjs';
import { RENDERING_MATERIALS_EXTRA } from './rendering-materials-extra.mjs';
import { AUDIO_INPUT_LOCALIZATION } from './audio-input-localization.mjs';
import { EDITOR_ASSETS_VALIDATION } from './editor-assets-validation.mjs';
import { LEARNING_PATH_ESSENTIALS } from './learning-path-essentials.mjs';
import { REFLECTION_COMPILATION } from './reflection-compilation.mjs';
import { WAVE8_PROCEDURAL_MESH } from './wave8-procedural-mesh.mjs';
import { WAVE8_UMG_SLATE_POLISH } from './wave8-umg-slate-polish.mjs';
import { WAVE8_ASYNC_THREADING_STREAMING } from './wave8-async-threading-streaming.mjs';
import { WAVE8_MULTIPLAYER_IRIS } from './wave8-multiplayer-iris.mjs';
import { WAVE8_STATETREE_PCG } from './wave8-statetree-pcg.mjs';
import { WAVE9_CHAOS_VEHICLES_PHYSICS } from './wave9-chaos-vehicles-physics.mjs';
import { WAVE9_SEQUENCER_MOVIE_RENDER_GRAPH } from './wave9-sequencer-movie-render-graph.mjs';
import { WAVE9_RENDERING_RDG_SHADERS } from './wave9-rendering-rdg-shaders.mjs';
import { WAVE9_LANDSCAPE_VOXEL_XR } from './wave9-landscape-voxel-xr.mjs';
import { WAVE10_ANIMATION_ASSETS } from './wave10-animation-assets.mjs';
import { WAVE10_AUDIO_SUBMIXES_METASOUNDS } from './wave10-audio-submixes-metasounds.mjs';
import { WAVE10_EDITOR_MODULES_PLATFORM_IO } from './wave10-editor-modules-platform-io.mjs';
import { WAVE10_ONLINE_SERVICES_V2 } from './wave10-online-services-v2.mjs';
import { WAVE11_ENHANCED_INPUT } from './wave11-enhanced-input.mjs';
import { WAVE11_GAMEPLAY_ABILITIES } from './wave11-gameplay-abilities.mjs';
import { WAVE12_AI_PERCEPTION_BEHAVIOR } from './wave12-ai-perception-behavior.mjs';
import { WAVE12_AI_NAVIGATION } from './wave12-ai-navigation.mjs';
import { WAVE13_DATA_ASSETS_SETTINGS } from './wave13-data-assets-settings.mjs';
import { WAVE13_SPAWNING_TIMERS_LEVELS } from './wave13-spawning-timers-levels.mjs';

export { MODULES };

export const CLASS_CATEGORIES = [
  { id: 'all', label: 'All Classes', accent: 'cyan' },
  { id: 'actors-pawns', label: 'Actors & Pawns', accent: 'blue' },
  { id: 'components', label: 'Components', accent: 'emerald' },
  { id: 'framework-world', label: 'Framework & World', accent: 'violet' },
  { id: 'utility-libraries', label: 'Utility Libraries', accent: 'amber' },
  { id: 'input-data', label: 'Input & Data', accent: 'pink' },
  { id: 'math-spatial', label: 'Math & Spatial', accent: 'cyan' },
  { id: 'ui-hud', label: 'UI & HUD', accent: 'teal' },
  { id: 'ai-navigation', label: 'AI & Navigation', accent: 'orange' },
  { id: 'animation', label: 'Animation', accent: 'violet' },
  { id: 'audio-vfx', label: 'Audio & VFX', accent: 'indigo' },
  { id: 'gas-tags', label: 'GAS & Gameplay Tags', accent: 'fuchsia' },
  { id: 'systems-rendering-net', label: 'Systems, Rendering & Net', accent: 'blue' },
  { id: 'physics-chaos', label: 'Physics & Chaos', accent: 'red' },
  { id: 'world-pcg', label: 'World Partition & PCG', accent: 'emerald' },
  { id: 'cinematics-camera', label: 'Sequencer, Camera & Post-Process', accent: 'amber' },
  { id: 'mass-ecs', label: 'Mass Entity & Large-Scale Systems', accent: 'indigo' },
  { id: 'commonui-slate', label: 'CommonUI, Slate & Widgets', accent: 'teal' },
  { id: 'assets-editor', label: 'Assets, Curves & Editor Utilities', accent: 'pink' },
  { id: 'networking-online', label: 'Networking & Online', accent: 'blue' },
  { id: 'geometry-splines', label: 'Splines, Decals & Dynamic Meshes', accent: 'emerald' },
  { id: 'ai-eqs-smartobjects', label: 'AI EQS, Smart Objects & Nav Extras', accent: 'orange' },
  { id: 'audio-media', label: 'MetaSounds, Quartz & Media', accent: 'indigo' },
  { id: 'core-cpp-types', label: 'Core C++ Types & Smart Pointers', accent: 'cyan' },
  { id: 'world-lighting-subsystems', label: 'Lighting, Sky & Subsystems', accent: 'amber' },
  { id: 'animation-motion', label: 'Motion Matching, IK & Animation Extras', accent: 'violet' },
  { id: 'http-json-io', label: 'HTTP, JSON, WebSockets & File I/O', accent: 'cyan' },
  { id: 'core-cpp-extra', label: 'Core C++ Objects, Math & Utility Structs', accent: 'cyan' },
  { id: 'rendering-environment', label: 'Rendering, Materials, Capture & Foliage', accent: 'amber' },
  { id: 'umg-widgets-extra', label: 'UMG Layout, Lists & Input Widgets', accent: 'teal' },
  { id: 'gameplay-framework-extra', label: 'Gameplay, Movement, Subsystems & World Actors', accent: 'violet' },
  { id: 'combat-gas-tasks', label: 'Combat, Damage & GAS Execution', accent: 'fuchsia' },
  { id: 'player-settings-input', label: 'Player Settings, Input & Haptics', accent: 'pink' },
  { id: 'ai-tasks-senses', label: 'Custom AI Tasks, Senses & Dynamic Nav', accent: 'orange' },
  { id: 'ui-inventory-widgets', label: 'Inventory, Drag-and-Drop & Interactive UI', accent: 'teal' },
  { id: 'modular-gameplay', label: 'Modular Gameplay & Movement Bases', accent: 'emerald' },
  { id: 'world-volumes-match', label: 'Match Flow, Volumes, Cameras & Platforms', accent: 'violet' },
  { id: 'replays-gamefeatures', label: 'Replays, Game Features & Streaming', accent: 'cyan' },
  { id: 'cameras-movement-extra', label: 'Cameras, Mover & Movement Extras', accent: 'blue' },
  { id: 'slate-core-widgets', label: 'Slate Core & UMG Layout Polish', accent: 'teal' },
  { id: 'rendering-materials-extra', label: 'Materials, Mesh Bases & Post-Process', accent: 'violet' },
  { id: 'audio-input-localization', label: 'Audio Mixing, Localization & Core Utilities', accent: 'indigo' },
  { id: 'editor-assets-validation', label: 'Editor Subsystems, Asset Registry & Validation', accent: 'pink' },
  { id: 'learning-path-essentials', label: 'Learning Path Essentials', accent: 'emerald' },
  { id: 'reflection-compilation', label: 'Reflection, Compilation & Blueprint Interop', accent: 'indigo' },
  { id: 'wave8-procedural-mesh', label: 'Procedural Mesh & Geometry Scripting', accent: 'emerald' },
  { id: 'wave8-umg-slate-polish', label: 'UMG Polish & Custom Slate Widgets', accent: 'teal' },
  { id: 'wave8-async-threading-streaming', label: 'C++ Async, Threading & Asset Streaming', accent: 'cyan' },
  { id: 'wave8-multiplayer-iris', label: 'Multiplayer Deep-Dive & Iris Replication', accent: 'blue' },
  { id: 'wave8-statetree-pcg', label: 'StateTree & PCG Deep-Dive', accent: 'indigo' },
  { id: 'wave9-chaos-vehicles-physics', label: 'Chaos Vehicles, Cloth & Physics Control', accent: 'red' },
  { id: 'wave9-sequencer-movie-render-graph', label: 'Sequencer & Movie Render Graph', accent: 'amber' },
  { id: 'wave9-rendering-rdg-shaders', label: 'Rendering, RDG & Custom Shaders', accent: 'violet' },
  { id: 'wave9-landscape-voxel-xr', label: 'Landscape, Voxel Geometry Script & XR', accent: 'emerald' },
  { id: 'wave10-animation-assets', label: 'Animation Assets, Blend Spaces & Anim Nodes', accent: 'amber' },
  { id: 'wave10-audio-submixes-metasounds', label: 'Audio Assets, Submixes & MetaSounds', accent: 'indigo' },
  { id: 'wave10-editor-modules-platform-io', label: 'Editor Tooling, Modules & Platform I/O', accent: 'pink' },
  { id: 'wave10-online-services-v2', label: 'Online Services v2, Matchmaking & Platform Subsystems', accent: 'blue' },
  { id: 'wave11-enhanced-input', label: 'Enhanced Input Values, Components & Remapping', accent: 'pink' },
  { id: 'wave11-gameplay-abilities', label: 'Gameplay Abilities Attributes, Events & Effect Queries', accent: 'fuchsia' },
  { id: 'wave12-ai-perception-behavior', label: 'AI Controllers, Perception Setup & Behavior Tree Assets', accent: 'orange' },
  { id: 'wave12-ai-navigation', label: 'AI Movement Requests, Paths & Navigation Areas', accent: 'lime' },
  { id: 'wave13-data-assets-settings', label: 'Data Tables, Project Settings & Asset Loading', accent: 'teal' },
  { id: 'wave13-spawning-timers-levels', label: 'Actor Spawning, Attachment, Timers & Levels', accent: 'indigo' },
];

export const CLASSES = [
  ...CORE_ACTORS,
  ...COMPONENTS_BASE,
  ...COMPONENTS_EXTRA,
  ...FRAMEWORK,
  ...UTILITIES,
  ...INPUT_DATA,
  ...MATH_HITS,
  ...UI_HUD,
  ...AI_NAVIGATION,
  ...ANIMATION,
  ...AUDIO_VFX,
  ...GAS_TAGS,
  ...SYSTEMS_RENDERING_NET,
  ...PHYSICS_CHAOS,
  ...WORLD_PCG,
  ...CINEMATICS_CAMERA,
  ...MASS_ECS,
  ...COMMONUI_SLATE,
  ...ASSETS_EDITOR,
  ...NETWORKING_ONLINE,
  ...GEOMETRY_SPLINES,
  ...AI_EQS_SMARTOBJECTS,
  ...AUDIO_MEDIA,
  ...CORE_CPP_TYPES,
  ...WORLD_LIGHTING_SUBSYSTEMS,
  ...ANIMATION_MOTION,
  ...HTTP_JSON_IO,
  ...CORE_CPP_EXTRA,
  ...RENDERING_ENVIRONMENT,
  ...UMG_WIDGETS_EXTRA,
  ...GAMEPLAY_FRAMEWORK_EXTRA,
  ...COMBAT_GAS_TASKS,
  ...PLAYER_SETTINGS_INPUT,
  ...AI_TASKS_SENSES,
  ...UI_INVENTORY_WIDGETS,
  ...MODULAR_GAMEPLAY,
  ...WORLD_VOLUMES_MATCH,
  ...REPLAYS_GAMEFEATURES,
  ...CAMERAS_MOVEMENT_EXTRA,
  ...SLATE_CORE_WIDGETS,
  ...RENDERING_MATERIALS_EXTRA,
  ...AUDIO_INPUT_LOCALIZATION,
  ...EDITOR_ASSETS_VALIDATION,
  ...LEARNING_PATH_ESSENTIALS,
  ...REFLECTION_COMPILATION,
  ...WAVE8_PROCEDURAL_MESH,
  ...WAVE8_UMG_SLATE_POLISH,
  ...WAVE8_ASYNC_THREADING_STREAMING,
  ...WAVE8_MULTIPLAYER_IRIS,
  ...WAVE8_STATETREE_PCG,
  ...WAVE9_CHAOS_VEHICLES_PHYSICS,
  ...WAVE9_SEQUENCER_MOVIE_RENDER_GRAPH,
  ...WAVE9_RENDERING_RDG_SHADERS,
  ...WAVE9_LANDSCAPE_VOXEL_XR,
  ...WAVE10_ANIMATION_ASSETS,
  ...WAVE10_AUDIO_SUBMIXES_METASOUNDS,
  ...WAVE10_EDITOR_MODULES_PLATFORM_IO,
  ...WAVE10_ONLINE_SERVICES_V2,
  ...WAVE11_ENHANCED_INPUT,
  ...WAVE11_GAMEPLAY_ABILITIES,
  ...WAVE12_AI_PERCEPTION_BEHAVIOR,
  ...WAVE12_AI_NAVIGATION,
  ...WAVE13_DATA_ASSETS_SETTINGS,
  ...WAVE13_SPAWNING_TIMERS_LEVELS,
];

export const CLASS_BY_NAME = new Map(CLASSES.map((c) => [c.name, c]));

// Reverse links from existing class pages to Wave 13.
const WAVE13_REVERSE_LINKS = {
  "UDataTable": [
    "FTableRowBase",
    "FDataTableRowHandle",
    "UCompositeDataTable",
    "UDataTableFunctionLibrary"
  ],
  "FSoftObjectPath": [
    "FSoftClassPath"
  ],
  "FTimerManager": [
    "FTimerHandle"
  ],
  "UWorld": [
    "FActorSpawnParameters",
    "ULevel",
    "FWorldContext"
  ],
  "USceneComponent": [
    "FAttachmentTransformRules",
    "FDetachmentTransformRules"
  ],
  "UGameInstanceSubsystem": [
    "FSubsystemCollectionBase"
  ],
  "UEditorAssetSubsystem": [
    "IAssetTools",
    "UAssetImportTask"
  ],
  "UStaticMeshComponent": [
    "FObjectFinder",
    "FClassFinder"
  ],
  "UGameUserSettings": [
    "UDeveloperSettings"
  ]
};
for (const [name, links] of Object.entries(WAVE13_REVERSE_LINKS)) {
  const c = CLASS_BY_NAME.get(name);
  c.related = [...new Set([...(c.related || []), ...links])];
}
