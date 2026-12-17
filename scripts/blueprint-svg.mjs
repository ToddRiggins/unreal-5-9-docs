// Unreal Engine 5-style Blueprint graph renderer.
// Turns a JSON graph description (from a fenced ```blueprint block) into a standalone SVG
// that mimics the UE5 Blueprint Editor: dark grid canvas, gradient node headers, typed pins,
// default-value pills, comment boxes, Bezier wires, and AnimGraph / State Machine styles.
//
// Spec (all fields optional unless noted):
// {
//   "id": "jump-pad",                 // file name suffix
//   "graph": "Event Graph",           // badge text (Event Graph, AnimGraph, Construction Script, Function, Macro, State Machine…)
//   "title": "Alt text / accessible title", "caption": "Figure caption",
//   "gapX": 70, "gapY": 28, "rowGap": 44,
//   "nodes": [ { "id": "ev", "type": "event", "title": "Event BeginPlay", "subtitle": "…",
//                "col": 0, "row": 0, "dy": 0, "latent": false, "icon": "envelope",
//                "breakpoint": false, "active": false,   // red breakpoint dot / yellow paused-execution outline
//                "inputs": ["exec", "object:Target=self", "float:Amount=25.0"],
//                "outputs": ["exec", "float:Return Value"] } ],
//   "links": [ "ev -> call", "get.out -> call.amount", "idle => run : Speed > 10" ],
//   "comments": [ { "title": "…", "nodes": ["ev","call"], "color": "#4d8fd6" } ]
// }
// Pin shorthand: "type[]:Label=Default" (type[] = array container). Pin id = slugified label,
// or "exec"/"then" for unlabeled exec inputs/outputs, or "out" for an unlabeled data output.

const PIN_COLORS = {
  exec: '#ffffff', bool: '#d92626', boolean: '#d92626', int: '#1ee2af', integer: '#1ee2af', int64: '#1ee2af',
  float: '#9efb52', double: '#9efb52', real: '#9efb52', string: '#f700d0', name: '#c77dff', text: '#e67399',
  vector: '#f5c518', rotator: '#96a8ff', transform: '#f57c00', object: '#00a8f0', actor: '#00a8f0', class: '#00a8f0',
  component: '#00a8f0', interface: '#e6fca8', softobject: '#93f0ff', softclass: '#93f0ff', struct: '#1a73e8', color: '#1a73e8',
  enum: '#0d9488', byte: '#0d9488', delegate: '#ff3838', pose: '#e2e8f0', wildcard: '#9aa0a6',
  // other visual editors: MetaSounds, Material Editor, PCG, Niagara stack
  trigger: '#e9ecf1', audio: '#f06aa6', time: '#e6b450', mat: '#c8ccd4', red: '#ff5a5a', green: '#5adc6e', blue: '#5a9cff', alpha: '#c4c4c4',
  points: '#3fd0e6', surface: '#b48cff', spline: '#8fd14f', pcgdata: '#9aa0a6', label: '#8b93a0', order: '#d0d4da',
};
const HEADERS = {
  event: ['#9e2020', '#681313'], function: ['#1e5d8c', '#133d5e'], message: ['#1e5d8c', '#133d5e'],
  pure: ['#2b7a45', '#1b502c'], flow: ['#434954', '#292d35'], cast: ['#1d7874', '#124f4d'], macro: ['#1d7874', '#124f4d'],
  anim: ['#3a3d5c', '#24263b'], pose: ['#3a3d5c', '#24263b'], entry: ['#6b3b8f', '#45265c'], return: ['#6b3b8f', '#45265c'],
  collapsed: ['#4b4f57', '#30333a'], set: ['#3b3f47', '#2a2d33'], timeline: ['#434954', '#292d35'],
};
// Header styles for the non-Blueprint editors. Kept separate from HEADERS so existing Blueprint SVGs stay byte-identical:
// their gradients are only emitted when a graph uses them. A node may also set "color": ["#top", "#bottom"].
const EXTRA_HEADERS = {
  mat: ['#454a54', '#2b2e35'], mattex: ['#1e5d8c', '#133d5e'], matparam: ['#2b7a45', '#1b502c'], matresult: ['#7a5326', '#4a321a'],
  ms: ['#2c4a66', '#1c3043'], msio: ['#5a3a6e', '#3a2547'], pcg: ['#454a54', '#2b2e35'], stack: ['#454a54', '#2b2e35'],
};
const EXEC_LIKE = new Set(['exec', 'trigger', 'order']);
const DEFAULT_ICON = { event: 'event', function: 'f', message: 'envelope', pure: 'f', flow: 'flow', cast: 'cast', macro: 'macro', anim: 'pose', pose: 'pose', entry: 'f', return: 'f', collapsed: 'collapsed', timeline: 'timeline' };

const FONT = "'Segoe UI', Roboto, Inter, 'Helvetica Neue', Arial, sans-serif";
const MONO = "Consolas, 'JetBrains Mono', 'DejaVu Sans Mono', monospace";
const ROW = 24, HEADER = 30, SUB = 14, PAD = 32, TOP_PAD = 58;

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
const r1 = (n) => Math.round(n * 10) / 10;

// Generous text-width estimate (px) so labels never clip regardless of the viewer's fallback font.
export function textWidth(str, size = 12, bold = false, mono = false) {
  const s = String(str ?? '');
  if (mono) return s.length * size * 0.62;
  let w = 0;
  for (const ch of s) {
    if (' .,:;\'|!ilIjtf()[]'.includes(ch)) w += 0.33;
    else if ('mwMW@%'.includes(ch)) w += 0.88;
    else if (/[A-Z]/.test(ch)) w += 0.69;
    else if (/[0-9]/.test(ch)) w += 0.58;
    else if ('rs'.includes(ch)) w += 0.47;
    else w += 0.57;
  }
  return w * size * (bold ? 1.09 : 1) * 1.05;
}

function parsePin(p, dir, idx) {
  let pin = typeof p === 'string' ? null : { ...p };
  if (!pin) {
    const m = /^([a-z0-9]+)(\[\])?(?::([^=]*))?(?:=(.*))?$/i.exec(p.trim());
    if (!m) throw new Error('Bad pin shorthand: ' + p);
    pin = { type: m[1], array: !!m[2], label: (m[3] ?? '').trim(), default: m[4] !== undefined ? m[4].trim() : undefined };
  }
  pin.type = (pin.type || 'wildcard').toLowerCase();
  if (pin.type.endsWith('[]')) { pin.type = pin.type.slice(0, -2); pin.array = true; }
  if (!PIN_COLORS[pin.type]) throw new Error('Unknown pin type: ' + pin.type);
  pin.label = pin.label ?? '';
  pin.dir = dir; pin.index = idx;
  if (!pin.id) pin.id = pin.label ? slug(pin.label) : (pin.type === 'exec' ? (dir === 'in' ? 'exec' : 'then') : (dir === 'in' ? 'in' : 'out'));
  return pin;
}

function defaultWidth(pin) {
  if (pin.default === undefined || pin.default === '') return 0;
  const d = String(pin.default);
  if (pin.type === 'bool' || pin.type === 'boolean') return 15;
  if (d === 'self') return textWidth('self', 11.5) + 4;
  const dropdown = ['object', 'actor', 'class', 'enum', 'byte', 'name', 'component', 'softobject', 'softclass', 'interface'].includes(pin.type);
  return textWidth(d, 11, false, true) + 16 + (dropdown ? 14 : 0);
}

function measureNode(n) {
  const t = n.type;
  const titleW = textWidth(n.title, 13, true);
  const subW = n.subtitle ? textWidth(n.subtitle, 10.5) : 0;
  const pinInW = (p) => p ? 14 + 13 + 8 + (p.label ? textWidth(p.label, 12) : 0) + (defaultWidth(p) ? 8 + defaultWidth(p) : 0) + 6 : 0;
  const pinOutW = (p) => p ? 6 + (p.label ? textWidth(p.label, 12) : 0) + 8 + 13 + 14 : 0;
  const rows = Math.max(n.inputs.length, n.outputs.length);
  if (t === 'variable' || t === 'get') {
    n.compact = true;
    const inW = Math.max(0, ...n.inputs.map(pinInW));
    n.w = Math.ceil((Math.max(inW, 10) + titleW + 22 + 34) / 2) * 2;
    n.headerH = 0; n.rows = Math.max(1, n.inputs.length);
    n.h = Math.max(32, 8 + n.rows * ROW);
    return;
  }
  if (t === 'math') {
    n.compact = true; n.headerH = 0; n.rows = Math.max(1, rows);
    const inW = Math.max(0, ...n.inputs.map(pinInW)), outW = Math.max(0, ...n.outputs.map(pinOutW));
    n.w = Math.ceil((inW + outW + Math.max(34, titleW * 1.4)) / 2) * 2;
    n.h = 12 + n.rows * ROW;
    return;
  }
  if (t === 'state' || t === 'conduit' || t === 'sm-entry') {
    n.headerH = 0; n.rows = 0;
    n.w = Math.ceil(Math.max(t === 'sm-entry' ? 70 : 120, titleW + 46 + (n.subtitle ? 0 : 0), subW + 46) / 2) * 2;
    n.h = n.subtitle ? 58 : (t === 'sm-entry' ? 34 : 46);
    return;
  }
  if (t === 'reroute') { n.headerH = 0; n.rows = 1; n.w = 16; n.h = 16; return; }
  n.headerH = t === 'set' ? 24 : HEADER + (n.subtitle ? SUB : 0);
  n.rows = rows;
  let rowW = 0;
  for (let i = 0; i < rows; i++) rowW = Math.max(rowW, pinInW(n.inputs[i]) + pinOutW(n.outputs[i]) + 22);
  const iconW = t === 'set' ? 12 : 32;
  const headW = Math.max(titleW, subW) + iconW + 16 + (n.latent ? 20 : 0);
  n.w = Math.ceil(Math.max(n.minW || 0, t === 'set' ? 90 : 130, rowW, headW) / 2) * 2;
  n.h = n.headerH + 8 + rows * ROW + (rows ? 6 : 10);
}

function pinPos(n, pin) {
  const rowY = n.y + n.headerH + (n.compact ? (n.type === 'math' ? 6 : 4) : 8) + pin.index * ROW + ROW / 2;
  const y = (n.type === 'variable' || n.type === 'get') && pin.dir === 'out' ? n.y + n.h / 2 : rowY;
  if (n.type === 'reroute') return { x: n.x + 8, y: n.y + 8, cx: n.x + 8 };
  if (pin.dir === 'in') { const cx = n.x + 14; return { cx, x: cx - (EXEC_LIKE.has(pin.type) ? 6 : 5), y }; }
  const cx = n.x + n.w - 18;
  return { cx, x: EXEC_LIKE.has(pin.type) ? cx + 7 : cx + 11, y };
}

function pinGlyph(p, cx, y, connected) {
  const c = PIN_COLORS[p.type];
  if (p.type === 'label') return '<rect x="' + r1(cx - 3) + '" y="' + r1(y - 3) + '" width="6" height="6" rx="1.5" fill="' + c + '" opacity=".8"/>';
  if (EXEC_LIKE.has(p.type)) {
    const pts = [[cx - 6, y - 6.5], [cx + 1, y - 6.5], [cx + 7, y], [cx + 1, y + 6.5], [cx - 6, y + 6.5]].map(q => q.map(r1).join(',')).join(' ');
    return '<polygon points="' + pts + '" fill="' + (connected ? c : 'none') + '" stroke="' + c + '" stroke-width="1.6" stroke-linejoin="round"/>';
  }
  const tri = '<path d="M' + r1(cx + 8) + ' ' + r1(y - 3.2) + 'L' + r1(cx + 11.2) + ' ' + y + 'L' + r1(cx + 8) + ' ' + r1(y + 3.2) + 'Z" fill="' + c + '" opacity="' + (connected ? 1 : 0.75) + '"/>';
  if (p.type === 'delegate') return '<rect x="' + r1(cx - 4.5) + '" y="' + r1(y - 4.5) + '" width="9" height="9" rx="1.5" fill="' + (connected ? c : '#15161a') + '" stroke="' + c + '" stroke-width="1.6"/>';
  if (p.type === 'pose') {
    const s = '<g stroke="' + c + '" stroke-width="1.5" stroke-linecap="round" fill="none"><circle cx="' + cx + '" cy="' + r1(y - 5) + '" r="2.2" fill="' + (connected ? c : 'none') + '"/><path d="M' + cx + ' ' + r1(y - 2.6) + 'V' + r1(y + 2.6) + 'M' + r1(cx - 4) + ' ' + r1(y - 0.8) + 'H' + r1(cx + 4) + 'M' + cx + ' ' + r1(y + 2.6) + 'L' + r1(cx - 3) + ' ' + r1(y + 6.5) + 'M' + cx + ' ' + r1(y + 2.6) + 'L' + r1(cx + 3) + ' ' + r1(y + 6.5) + '"/></g>';
    return s;
  }
  if (p.array) {
    let g = '';
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) g += '<rect x="' + r1(cx + i * 3.6 - 1.4) + '" y="' + r1(y + j * 3.6 - 1.4) + '" width="2.8" height="2.8" fill="' + c + '" opacity="' + (connected || (i === 0 && j === 0) ? 1 : 0.8) + '"/>';
    return g + tri;
  }
  return '<circle cx="' + cx + '" cy="' + y + '" r="5" fill="' + (connected ? c : '#15161a') + '" stroke="' + c + '" stroke-width="1.7"/>' + tri;
}

function defaultPill(p, x, y) {
  const d = String(p.default);
  if (p.type === 'bool' || p.type === 'boolean') {
    const on = /^(true|1|yes|checked)$/i.test(d);
    return '<rect x="' + r1(x) + '" y="' + r1(y - 7) + '" width="14" height="14" rx="3" fill="#0f1013" stroke="#5b606b" stroke-width="1.2"/>' + (on ? '<path d="M' + r1(x + 3.2) + ' ' + r1(y + 0.2) + 'l2.8 2.9 5-5.6" fill="none" stroke="#f2f2f2" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' : '');
  }
  if (d === 'self') return '<text x="' + r1(x) + '" y="' + r1(y + 4) + '" font-family="' + FONT + '" font-size="11.5" font-style="italic" fill="#8d939e">self</text>';
  const dropdown = ['object', 'actor', 'class', 'enum', 'byte', 'name', 'component', 'softobject', 'softclass', 'interface'].includes(p.type);
  const w = defaultWidth(p);
  let s = '<rect x="' + r1(x) + '" y="' + r1(y - 9) + '" width="' + r1(w) + '" height="18" rx="4" fill="#0e0f12" stroke="#3d414a" stroke-width="1"/>';
  s += '<text x="' + r1(x + 8) + '" y="' + r1(y + 3.8) + '" font-family="' + MONO + '" font-size="11" fill="#d9dde3">' + esc(d) + '</text>';
  if (dropdown) s += '<path d="M' + r1(x + w - 13) + ' ' + r1(y - 2) + 'l3.5 4 3.5-4" fill="none" stroke="#9aa0a8" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>';
  return s;
}

function headerIcon(kind, x, y) {
  const w = '#ffffff';
  switch (kind) {
    case 'event': return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 -6.5 L6.5 0 L0 6.5 L-6.5 0 Z" fill="none" stroke="' + w + '" stroke-width="1.7"/><circle r="2" fill="' + w + '"/></g>';
    case 'f': return '<g transform="translate(' + x + ' ' + y + ')"><circle r="8" fill="rgba(255,255,255,.14)"/><text x="-0.5" y="4.6" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-style="italic" font-weight="700" font-size="13" fill="' + w + '">f</text></g>';
    case 'envelope': return '<g transform="translate(' + x + ' ' + y + ')" fill="none" stroke="' + w + '" stroke-width="1.5" stroke-linejoin="round"><rect x="-7" y="-5" width="14" height="10" rx="1.5"/><path d="M-7 -4 L0 1.5 L7 -4"/></g>';
    case 'flow': return '<g transform="translate(' + x + ' ' + y + ')" fill="none" stroke="' + w + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M-7 0 H-2 M-2 0 L3 -5 H7 M-2 0 L3 5 H7"/><path d="M5 -7 L7.5 -5 L5 -3 M5 3 L7.5 5 L5 7"/></g>';
    case 'cast': return '<g transform="translate(' + x + ' ' + y + ')" fill="none" stroke="' + w + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="-7" y="-6" width="8" height="12" rx="1.5"/><path d="M3 0 H8 M5.5 -2.5 L8 0 L5.5 2.5"/></g>';
    case 'macro': return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-7.5" y="-6.5" width="15" height="13" rx="2.5" fill="rgba(255,255,255,.16)"/><text y="4" text-anchor="middle" font-family="' + FONT + '" font-weight="800" font-size="9.5" fill="' + w + '">M</text></g>';
    case 'pose': return '<g transform="translate(' + x + ' ' + y + ')" stroke="' + w + '" stroke-width="1.6" stroke-linecap="round" fill="none"><circle cy="-5" r="2.3" fill="' + w + '"/><path d="M0 -2.4 V3 M-4.5 -0.5 H4.5 M0 3 L-3.4 7.2 M0 3 L3.4 7.2"/></g>';
    case 'collapsed': return '<g transform="translate(' + x + ' ' + y + ')" fill="none" stroke="' + w + '" stroke-width="1.5"><rect x="-7" y="-6" width="14" height="12" rx="2"/><path d="M-3.5 -1.5 H3.5 M-3.5 2 H3.5"/></g>';
    case 'timeline': return '<g transform="translate(' + x + ' ' + y + ')" fill="none" stroke="' + w + '" stroke-width="1.5" stroke-linecap="round"><path d="M-7 5 C-3 5 -2 -5 2 -5 S6 2 7 2"/><path d="M-7 7 H7" opacity=".6"/></g>';
    case 'key': return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-7.5" y="-6.5" width="15" height="13" rx="2.5" fill="none" stroke="' + w + '" stroke-width="1.5"/><path d="M-4 3 H4" stroke="' + w + '" stroke-width="1.5" stroke-linecap="round"/></g>';
    case 'input': return '<g transform="translate(' + x + ' ' + y + ')" fill="none" stroke="' + w + '" stroke-width="1.5" stroke-linecap="round"><rect x="-8" y="-5" width="16" height="10" rx="5"/><circle cx="-3.5" r="1.2" fill="' + w + '"/><path d="M2 -1.5 V1.5 M0.5 0 H3.5"/></g>';
    default: return '';
  }
}

function clockIcon(x, y) {
  return '<g transform="translate(' + x + ' ' + y + ')" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity=".9"><circle r="6.5"/><path d="M0 -3.5 V0 L2.5 1.8"/></g>';
}

function wirePath(a, b, kind) {
  const dx = b.x - a.x;
  const off = dx >= 40 ? Math.max(28, dx * 0.45) : Math.max(70, Math.abs(dx) * 0.6 + 50);
  return 'M' + r1(a.x) + ' ' + r1(a.y) + ' C' + r1(a.x + off) + ' ' + r1(a.y) + ' ' + r1(b.x - off) + ' ' + r1(b.y) + ' ' + r1(b.x) + ' ' + r1(b.y);
}

function rectEdgePoint(n, tx, ty) {
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  const dx = tx - cx, dy = ty - cy;
  if (!dx && !dy) return { x: cx, y: cy };
  const sx = (n.w / 2 + 3) / Math.abs(dx || 1e-9), sy = (n.h / 2 + 3) / Math.abs(dy || 1e-9);
  const s = Math.min(sx, sy);
  return { x: cx + dx * s, y: cy + dy * s };
}

function overlap(a, b, m = 0) { return a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m; }

export function renderBlueprintSvg(spec, { name = 'graph' } = {}) {
  if (!spec || !Array.isArray(spec.nodes) || !spec.nodes.length) throw new Error(name + ': blueprint spec needs a non-empty "nodes" array');
  const warnings = [];
  const gapX = spec.gapX ?? 64, gapY = spec.gapY ?? 26, rowGap = spec.rowGap ?? 40;
  const nodes = spec.nodes.map((raw, i) => {
    const n = { ...raw, type: (raw.type || 'function').toLowerCase(), title: raw.title ?? raw.id, col: raw.col ?? i, row: raw.row ?? 0 };
    if (!n.id) throw new Error(name + ': every node needs an id');
    const used = new Set();
    const mk = (arr, dir) => (arr || []).map((p, k) => { const pin = parsePin(p, dir, k); let id = pin.id, c = 2; while (used.has(dir + id)) id = pin.id + c++; pin.id = id; used.add(dir + id); return pin; });
    n.inputs = mk(raw.inputs, 'in'); n.outputs = mk(raw.outputs, 'out');
    measureNode(n);
    return n;
  });
  const byId = new Map(nodes.map(n => [n.id, n]));
  if (byId.size !== nodes.length) throw new Error(name + ': duplicate node id');

  // ---- grid layout: columns share widths, rows share heights; nodes in a cell stack vertically
  const cols = Math.max(...nodes.map(n => n.col)) + 1, rows = Math.max(...nodes.map(n => n.row)) + 1;
  const colW = Array(cols).fill(0), cellH = {};
  const cells = {};
  for (const n of nodes) { (cells[n.row + ':' + n.col] ||= []).push(n); }
  for (const n of nodes) colW[n.col] = Math.max(colW[n.col], n.w + Math.max(0, n.dx || 0));
  const colX = []; let cx = 0;
  for (let c = 0; c < cols; c++) { colX[c] = cx; cx += (colW[c] || 0) + (colW[c] ? (spec.colGaps?.[c] ?? gapX) : 0); }
  const rowH = Array(rows).fill(0);
  for (const [key, list] of Object.entries(cells)) {
    const [r] = key.split(':').map(Number);
    let y = 0;
    for (const n of list) { y += (n.dy || 0); n._ry = y; y += n.h + gapY; }
    rowH[r] = Math.max(rowH[r], y - gapY);
  }
  const rowY = []; let ry = 0;
  for (let r = 0; r < rows; r++) { rowY[r] = ry; ry += rowH[r] + (rowH[r] ? (spec.rowGaps?.[r] ?? rowGap) : 0); }
  for (const n of nodes) {
    const align = n.align || spec.align || 'left';
    const slack = colW[n.col] - n.w;
    n.x = colX[n.col] + (n.dx || 0) + (align === 'center' ? slack / 2 : align === 'right' ? slack : 0);
    n.y = rowY[n.row] + n._ry;
  }

  // ---- links
  const links = [], transitions = [];
  const connected = new Set();
  const findPin = (ref, dir) => {
    const [nid, pid] = ref.trim().split('.');
    const n = byId.get(nid);
    if (!n) throw new Error(name + ': link references unknown node "' + nid + '"');
    const list = dir === 'out' ? n.outputs : n.inputs;
    let pin = pid ? list.find(p => p.id === pid) : (list.find(p => p.type === 'exec') || list[0]);
    if (!pin && n.type === 'reroute') pin = { id: dir, type: 'wildcard', dir, index: 0 };
    if (!pin) throw new Error(name + ': node "' + nid + '" has no ' + dir + 'put pin "' + (pid || '(default)') + '" (has: ' + list.map(p => p.id).join(', ') + ')');
    return { n, pin };
  };
  for (const l of spec.links || []) {
    if (typeof l === 'string' && l.includes('=>')) {
      const [lhs, label] = l.split(/\s:\s/);
      const [a, b] = lhs.split('=>').map(s => s.trim());
      if (!byId.get(a) || !byId.get(b)) throw new Error(name + ': transition references unknown state in "' + l + '"');
      transitions.push({ a: byId.get(a), b: byId.get(b), label: label?.trim() });
      continue;
    }
    const [from, to] = Array.isArray(l) ? l : l.split('->');
    const s = findPin(from, 'out'), t = findPin(to, 'in');
    connected.add(s.n.id + '>' + s.pin.id); connected.add(t.n.id + '<' + t.pin.id);
    links.push({ s, t, type: s.pin.type === 'wildcard' ? t.pin.type : s.pin.type });
  }

  // ---- comments
  const comments = (spec.comments || []).map(c => {
    let box;
    if (c.nodes?.length) {
      const ns = c.nodes.map(id => { const n = byId.get(id); if (!n) throw new Error(name + ': comment references unknown node ' + id); return n; });
      const pad = c.pad ?? 18;
      const x0 = Math.min(...ns.map(n => n.x)) - pad, y0 = Math.min(...ns.map(n => n.y)) - pad - 30;
      const x1 = Math.max(...ns.map(n => n.x + n.w)) + pad, y1 = Math.max(...ns.map(n => n.y + n.h)) + pad;
      box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      const tw = textWidth(c.title || '', 13.5, true) + 28;
      if (tw > box.w) { box.x -= (tw - box.w) / 2; box.w = tw; }
      for (const n of nodes) if (!c.nodes.includes(n.id) && overlap(box, n, 2)) warnings.push(name + ': comment "' + c.title + '" overlaps non-member node ' + n.id);
    } else box = { x: c.x, y: c.y, w: c.w, h: c.h };
    return { ...c, ...box };
  });

  // ---- overlap QA (nodes, comment boxes, and wires passing behind unrelated nodes)
  for (let i = 0; i < comments.length; i++) for (let j = i + 1; j < comments.length; j++) {
    const a = comments[i], b = comments[j];
    const nested = (o, n) => o.x <= n.x && o.y <= n.y && o.x + o.w >= n.x + n.w && o.y + o.h >= n.y + n.h;
    if (overlap(a, b, 4) && !nested(a, b) && !nested(b, a)) warnings.push(name + ': comments "' + a.title + '" and "' + b.title + '" overlap');
  }
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) if (overlap(nodes[i], nodes[j], 6)) warnings.push(name + ': nodes ' + nodes[i].id + ' and ' + nodes[j].id + ' overlap');

  for (const l of links) {
    const a = pinPos(l.s.n, l.s.pin), b = pinPos(l.t.n, l.t.pin);
    const dx = b.x - a.x, off = dx >= 40 ? Math.max(28, dx * 0.45) : Math.max(70, Math.abs(dx) * 0.6 + 50);
    const P = [a, { x: a.x + off, y: a.y }, { x: b.x - off, y: b.y }, b];
    for (const n of nodes) {
      if (n === l.s.n || n === l.t.n) continue;
      for (let k = 1; k < 40; k++) {
        const t = k / 40, u = 1 - t;
        const x = u*u*u*P[0].x + 3*u*u*t*P[1].x + 3*u*t*t*P[2].x + t*t*t*P[3].x;
        const y = u*u*u*P[0].y + 3*u*u*t*P[1].y + 3*u*t*t*P[2].y + t*t*t*P[3].y;
        if (x > n.x + 2 && x < n.x + n.w - 2 && y > n.y + 2 && y < n.y + n.h - 2) { warnings.push(name + ': wire ' + l.s.n.id + '.' + l.s.pin.id + ' -> ' + l.t.n.id + '.' + l.t.pin.id + ' passes behind node ' + n.id); break; }
      }
    }
  }

  // ---- bounds
  const items = [...nodes, ...comments];
  let minX = Math.min(...items.map(b => b.x)), minY = Math.min(...items.map(b => b.y));
  let maxX = Math.max(...items.map(b => b.x + b.w)), maxY = Math.max(...items.map(b => b.y + b.h));
  for (const t of transitions) if (t.label) { /* labels stay within node gaps */ }
  const badge = (spec.graph || 'Blueprint Graph').toUpperCase();
  const badgeW = textWidth(badge, 10, true) * 1.18 + 34;
  const W = Math.ceil(Math.max(maxX - minX + PAD * 2, badgeW + 40));
  const H = Math.ceil(maxY - minY + TOP_PAD + PAD);
  const ox = PAD - minX + Math.max(0, (W - (maxX - minX + PAD * 2)) / 2), oy = TOP_PAD - minY;
  for (const b of items) { b.x += ox; b.y += oy; }

  const out = [];
  const title = spec.title || spec.caption || 'Unreal Engine Blueprint graph';
  out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-labelledby="t d">');
  out.push('<title id="t">' + esc(title) + '</title><desc id="d">' + esc(spec.caption || title) + '</desc>');
  out.push('<defs>' +
    '<pattern id="gmin" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#25272c" stroke-width="1"/></pattern>' +
    '<pattern id="gmaj" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="url(#gmin)"/><path d="M100 0H0V100" fill="none" stroke="#2f3238" stroke-width="1.2"/></pattern>' +
    '<radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".38"/></radialGradient>' +
    '<filter id="sh" x="-10%" y="-10%" width="125%" height="135%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000" flood-opacity=".55"/></filter>' +
    '<linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    Object.entries(HEADERS).map(([k, [a, b]]) => '<linearGradient id="h-' + k + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + a + '"/><stop offset=".62" stop-color="' + b + '"/><stop offset="1" stop-color="' + b + '" stop-opacity=".55"/></linearGradient>').join('') +
    nodes.filter(n => n.color || EXTRA_HEADERS[n.type]).map(n => n.color ? ['n-' + n.id.replace(/[^a-zA-Z0-9_-]/g, ''), n.color] : [n.type, EXTRA_HEADERS[n.type]]).filter((e, i, arr) => arr.findIndex(f => f[0] === e[0]) === i).map(([k, [a, b]]) => '<linearGradient id="h-' + k + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + a + '"/><stop offset=".62" stop-color="' + b + '"/><stop offset="1" stop-color="' + b + '" stop-opacity=".55"/></linearGradient>').join('') +
    '<marker id="arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#e8eaee"/></marker>' +
    '</defs>');
  out.push('<rect x="0.5" y="0.5" width="' + (W - 1) + '" height="' + (H - 1) + '" rx="12" fill="#18191c"/>');
  out.push('<rect x="0.5" y="0.5" width="' + (W - 1) + '" height="' + (H - 1) + '" rx="12" fill="url(#gmaj)"/>');
  out.push('<rect x="0.5" y="0.5" width="' + (W - 1) + '" height="' + (H - 1) + '" rx="12" fill="url(#vig)"/>');
  out.push('<rect x="0.5" y="0.5" width="' + (W - 1) + '" height="' + (H - 1) + '" rx="12" fill="none" stroke="#34373e" stroke-width="1"/>');
  // badge
  const bx = W - badgeW - 14, by = 14;
  out.push('<g><rect x="' + r1(bx) + '" y="' + by + '" width="' + r1(badgeW) + '" height="24" rx="12" fill="#0f1013" fill-opacity=".72" stroke="#3a3e46"/>' +
    '<g transform="translate(' + r1(bx + 15) + ' ' + (by + 12) + ')" fill="none" stroke="#4fa3ff" stroke-width="1.4"><rect x="-5" y="-4.5" width="4" height="4" rx="1"/><rect x="2" y="0.5" width="4" height="4" rx="1"/><path d="M-1 -2.5 C1 -2.5 0.5 2.5 2 2.5"/></g>' +
    '<text x="' + r1(bx + 26) + '" y="' + (by + 16) + '" font-family="' + FONT + '" font-size="10" font-weight="700" letter-spacing="1.4" fill="#9aa3b2">' + esc(badge) + '</text></g>');
  // comments
  for (const c of comments) {
    const col = c.color || '#8a8f98';
    out.push('<g><rect x="' + r1(c.x) + '" y="' + r1(c.y) + '" width="' + r1(c.w) + '" height="' + r1(c.h) + '" rx="6" fill="' + col + '" fill-opacity=".09" stroke="' + col + '" stroke-opacity=".55" stroke-width="1.2"/>' +
      '<path d="M' + r1(c.x + 6) + ' ' + r1(c.y) + 'H' + r1(c.x + c.w - 6) + 'Q' + r1(c.x + c.w) + ' ' + r1(c.y) + ' ' + r1(c.x + c.w) + ' ' + r1(c.y + 6) + 'V' + r1(c.y + 28) + 'H' + r1(c.x) + 'V' + r1(c.y + 6) + 'Q' + r1(c.x) + ' ' + r1(c.y) + ' ' + r1(c.x + 6) + ' ' + r1(c.y) + 'Z" fill="' + col + '" fill-opacity=".42"/>' +
      '<text x="' + r1(c.x + 12) + '" y="' + r1(c.y + 19) + '" font-family="' + FONT + '" font-size="13.5" font-weight="700" fill="#f4f6f8">' + esc(c.title || '') + '</text></g>');
  }
  // transitions (state machines)
  for (const t of transitions) {
    const both = transitions.some(o => o.a === t.b && o.b === t.a);
    const acx = t.a.x + t.a.w / 2, acy = t.a.y + t.a.h / 2, bcx = t.b.x + t.b.w / 2, bcy = t.b.y + t.b.h / 2;
    const len = Math.hypot(bcx - acx, bcy - acy) || 1;
    const nx = -(bcy - acy) / len * (both ? 7 : 0), ny = (bcx - acx) / len * (both ? 7 : 0);
    const p1 = rectEdgePoint(t.a, bcx + nx, bcy + ny), p2 = rectEdgePoint(t.b, acx + nx, acy + ny);
    const a = { x: p1.x + nx, y: p1.y + ny }, b = { x: p2.x + nx, y: p2.y + ny };
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    out.push('<path d="M' + r1(a.x) + ' ' + r1(a.y) + 'L' + r1(b.x) + ' ' + r1(b.y) + '" stroke="#e8eaee" stroke-width="2" fill="none" marker-end="url(#arr)"/>');
    if (t.a.type !== 'sm-entry') {
      out.push('<g transform="translate(' + r1(mx) + ' ' + r1(my) + ')"><circle r="9" fill="#2a2d34" stroke="#e8eaee" stroke-width="1.5"/><path d="M-4.5 -1.8 H3 M1 -4 L3.5 -1.8 L1 0.4 M4.5 1.8 H-3 M-1 -0.4 L-3.5 1.8 L-1 4" fill="none" stroke="#e8eaee" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>');
      if (t.label) {
        const lw = textWidth(t.label, 11, false, true) + 14;
        const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
        let px = -uy, py = ux; if (both) { px = nx / 7 || px; py = ny / 7 || py; }
        const hx = mx + px * (lw / 2 * Math.abs(uy) + 22 * Math.abs(ux) + 14), hy = my + py * (12 * Math.abs(uy) + 18 + 0);
        out.push('<g><rect x="' + r1(hx - lw / 2) + '" y="' + r1(hy - 9) + '" width="' + r1(lw) + '" height="18" rx="9" fill="#101114" stroke="#4a4f59"/><text x="' + r1(hx) + '" y="' + r1(hy + 3.8) + '" text-anchor="middle" font-family="' + MONO + '" font-size="11" fill="#e1e4ea">' + esc(t.label) + '</text></g>');
      }
    }
  }
  // wires
  for (const l of links) {
    const a = pinPos(l.s.n, l.s.pin), b = pinPos(l.t.n, l.t.pin);
    const c = PIN_COLORS[l.type] || '#cccccc';
    const thick = EXEC_LIKE.has(l.type) || l.type === 'pose' ? 2.6 : 2;
    out.push('<path d="' + wirePath(a, b) + '" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="' + (thick + 2.2) + '" stroke-linecap="round"/>');
    out.push('<path d="' + wirePath(a, b) + '" fill="none" stroke="' + c + '" stroke-width="' + thick + '" stroke-linecap="round"/>');
  }
  // nodes
  for (const n of nodes) out.push(renderNode(n, connected));
  out.push('</svg>');
  return { svg: out.join('\n'), width: W, height: H, warnings };
}

function renderNode(n, connected) {
  const { x, y, w, h } = n;
  const isConn = (p) => connected.has(n.id + (p.dir === 'in' ? '<' : '>') + p.id);
  const o = [];
  o.push('<g>');
  if (n.type === 'reroute') {
    o.push('<circle cx="' + (x + 8) + '" cy="' + (y + 8) + '" r="5.5" fill="#cfd3da" stroke="#0b0c0e"/>');
    o.push('</g>'); return o.join('');
  }
  if (n.type === 'state' || n.type === 'conduit' || n.type === 'sm-entry') {
    const entry = n.type === 'sm-entry';
    o.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (entry ? 17 : 10) + '" fill="' + (entry ? '#3a3d44' : '#24262c') + '" stroke="' + (n.active ? '#f5c518' : '#c9ced6') + '" stroke-opacity="' + (n.active ? 1 : 0.55) + '" stroke-width="' + (n.active ? 2.2 : 1.5) + '" filter="url(#sh)"/>');
    if (!entry) o.push('<rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="7" fill="url(#gloss)" opacity=".5"/>');
    const cy = y + (n.subtitle ? 24 : h / 2);
    if (!entry) o.push(headerIcon('pose', x + 20, cy));
    o.push('<text x="' + (entry ? x + w / 2 : x + 36) + '" y="' + r1(cy + 4.5) + '"' + (entry ? ' text-anchor="middle"' : '') + ' font-family="' + FONT + '" font-size="13" font-weight="700" fill="#f3f4f6">' + esc(n.title) + '</text>');
    if (n.subtitle) o.push('<text x="' + (x + 36) + '" y="' + r1(cy + 20) + '" font-family="' + FONT + '" font-size="10.5" font-style="italic" fill="#aab1bd">' + esc(n.subtitle) + '</text>');
    o.push('</g>'); return o.join('');
  }
  const clip = 'cl-' + n.id.replace(/[^a-zA-Z0-9_-]/g, '');
  o.push('<clipPath id="' + clip + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8"/></clipPath>');
  o.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="#1e2026" fill-opacity=".97" filter="url(#sh)"/>');
  if (n.type === 'variable' || n.type === 'get') {
    const t = n.outputs[0]?.type || 'object';
    const c = PIN_COLORS[t];
    o.push('<g clip-path="url(#' + clip + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '" fill-opacity=".10"/><rect x="' + x + '" y="' + y + '" width="4" height="' + h + '" fill="' + c + '"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="2" fill="' + c + '" fill-opacity=".85"/></g>');
    const inW = n.inputs.length ? Math.max(...n.inputs.map(p => 14 + 13 + 8 + (p.label ? textWidth(p.label, 12) : 0))) : 0;
    o.push('<text x="' + r1(x + Math.max(14, inW + 4)) + '" y="' + r1(y + h / 2 + 4.5) + '" font-family="' + FONT + '" font-size="12.5" font-weight="700" fill="#f1f2f4">' + esc(n.title) + '</text>');
  } else if (n.type === 'math') {
    o.push('<text x="' + r1(x + w / 2) + '" y="' + r1(y + h / 2 + 7) + '" text-anchor="middle" font-family="' + FONT + '" font-size="' + (n.title.length > 2 ? 13 : 21) + '" font-weight="700" fill="#d7dbe2">' + esc(n.title) + '</text>');
  } else {
    const hk = n.color ? 'n-' + n.id.replace(/[^a-zA-Z0-9_-]/g, '') : (HEADERS[n.type] || EXTRA_HEADERS[n.type]) ? n.type : 'function';
    o.push('<g clip-path="url(#' + clip + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + n.headerH + '" fill="url(#h-' + hk + ')"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + n.headerH + '" fill="url(#gloss)"/><rect x="' + x + '" y="' + (y + n.headerH - 1) + '" width="' + w + '" height="1" fill="#000" fill-opacity=".45"/></g>');
    if (n.type === 'set') {
      o.push('<text x="' + (x + 12) + '" y="' + (y + 16.5) + '" font-family="' + FONT + '" font-size="12" font-weight="800" letter-spacing=".8" fill="#ffffff">' + esc(n.title && n.title !== n.id ? n.title : 'SET') + '</text>');
    } else {
      const icon = n.icon || DEFAULT_ICON[n.type];
      if (icon) o.push(headerIcon(icon, x + 16, y + 15));
      o.push('<text x="' + (x + (icon ? 31 : 12)) + '" y="' + (y + 19.5) + '" font-family="' + FONT + '" font-size="13" font-weight="700" fill="#ffffff">' + esc(n.title) + '</text>');
      if (n.subtitle) o.push('<text x="' + (x + (icon ? 31 : 12)) + '" y="' + (y + 34) + '" font-family="' + FONT + '" font-size="10.5" font-style="italic" fill="#c9d2dc" fill-opacity=".85">' + esc(n.subtitle) + '</text>');
      if (n.latent) o.push(clockIcon(x + w - 15, y + 15));
    }
  }
  o.push('<rect x="' + (x + 0.5) + '" y="' + (y + 0.5) + '" width="' + (w - 1) + '" height="' + (h - 1) + '" rx="7.5" fill="none" stroke="#000" stroke-opacity=".85" stroke-width="1.2"/>');
  o.push('<rect x="' + (x + 1.5) + '" y="' + (y + 1.5) + '" width="' + (w - 3) + '" height="' + (h - 3) + '" rx="6.5" fill="none" stroke="#fff" stroke-opacity=".07"/>');
  if (n.active) o.push('<rect x="' + (x - 2.5) + '" y="' + (y - 2.5) + '" width="' + (w + 5) + '" height="' + (h + 5) + '" rx="10" fill="none" stroke="#f5c518" stroke-width="2.4"/>');
  if (n.breakpoint) o.push('<circle cx="' + (x + 3) + '" cy="' + (y + 3) + '" r="7.5" fill="#d61f1f" stroke="#ffffff" stroke-width="1.6"/>');
  for (const p of n.inputs) {
    const pos = pinPos(n, p); const con = isConn(p);
    o.push(pinGlyph(p, pos.cx, pos.y, con));
    let lx = pos.cx + (EXEC_LIKE.has(p.type) ? 12 : (p.type === 'label' ? 10 : 16));
    if (p.label) { o.push('<text x="' + r1(lx) + '" y="' + r1(pos.y + 4.2) + '" font-family="' + FONT + '" font-size="12" fill="#e4e6ea">' + esc(p.label) + '</text>'); lx += textWidth(p.label, 12) + 8; }
    if (!con && p.default !== undefined && p.default !== '') o.push(defaultPill(p, lx, pos.y));
  }
  for (const p of n.outputs) {
    const pos = pinPos(n, p); const con = isConn(p);
    o.push(pinGlyph(p, pos.cx, pos.y, con));
    if (p.label && !(n.type === 'variable' || n.type === 'get')) o.push('<text x="' + r1(pos.cx - (EXEC_LIKE.has(p.type) ? 12 : 10)) + '" y="' + r1(pos.y + 4.2) + '" text-anchor="end" font-family="' + FONT + '" font-size="12" fill="#e4e6ea">' + esc(p.label) + '</text>');
  }
  o.push('</g>');
  return o.join('');
}
