// Master Class & Module Reference Registry (Wave 1 — 35 Core UE 5.9 Classes)
// Adding Wave 2/3/4 is as simple as adding a new category file and spreading it into CLASSES.
import { MODULES } from './modules.mjs';
import { CORE_ACTORS } from './core-actors.mjs';
import { COMPONENTS_BASE } from './components-base.mjs';
import { COMPONENTS_EXTRA } from './components-extra.mjs';
import { FRAMEWORK } from './framework.mjs';
import { UTILITIES } from './utilities.mjs';
import { INPUT_DATA } from './input-data.mjs';
import { MATH_HITS } from './math-hits.mjs';

export { MODULES };

export const CLASS_CATEGORIES = [
  { id: 'all', label: 'All Classes', accent: 'cyan' },
  { id: 'actors-pawns', label: 'Actors & Pawns', accent: 'blue' },
  { id: 'components', label: 'Components', accent: 'emerald' },
  { id: 'framework-world', label: 'Framework & World', accent: 'violet' },
  { id: 'utility-libraries', label: 'Utility Libraries', accent: 'amber' },
  { id: 'input-data', label: 'Input & Data', accent: 'pink' },
  { id: 'math-spatial', label: 'Math & Spatial', accent: 'cyan' },
];

export const CLASSES = [
  ...CORE_ACTORS,
  ...COMPONENTS_BASE,
  ...COMPONENTS_EXTRA,
  ...FRAMEWORK,
  ...UTILITIES,
  ...INPUT_DATA,
  ...MATH_HITS,
];

export const CLASS_BY_NAME = new Map(CLASSES.map((c) => [c.name, c]));
