// Master Class & Module Reference Registry (Waves 1–6 — 250 Core UE 5.9 Classes)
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
];

export const CLASS_BY_NAME = new Map(CLASSES.map((c) => [c.name, c]));
