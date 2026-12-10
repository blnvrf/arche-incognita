"use strict";

const $ = (selector) => document.querySelector(selector);
const viewport = $("#viewport");
const scene = $("#map-scene");
const zoomLevel = $("#zoom-level");
const mobileZoom = $("#mobile-zoom");
const mobileMenu = $("#mobile-menu");
const mobileLayout = matchMedia("(max-width: 650px)");
const currentEventLabel = $("#current-event-label");
const currentEventName = $("#current-event-name");
let currentEventId = null;
const completedToggle = $("#toggle-completed");
const mapMenu = $("#map-menu");
const mapTrigger = $("#map-trigger");
const mapList = $("#map-list");
const mapName = $("#map-name");
const collection = $("#collection");
const newButton = $("#new-button");
const newButtonLabel = $("#new-button-label");
const gainsTotal = $("#gains-total");
const dateMenu = $("#date-menu");
const dateFilter = $("#date-filter");
const datePanel = $("#date-panel");
const DATE_PRESETS = [
  ["all", "All time"],
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["last-week", "Last week"],
  ["this-month", "This month"],
  ["this-year", "This year"]
];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const connectionPreview = $("#connection-preview");
const linearToggle = $("#toggle-linear");
const LINEAR_KEY = "orbit.linear-view";
const COLUMN_GAP = 250;
const ROW_GAP = 84;
const layer = $("#nodes");
const lines = $("#graph-lines");
const artwork = $("#map-artwork");
const mapOval = $("#map-oval-shape");
const glow = $("#glow-ellipse");
const compass = $("#radial-guides");
const compassGradient = $("#compass-gradient");
const drawer = $("#drawer");
const dialog = $("#dialog");
const form = $("#form");
const fields = form.elements;
const MONEY_FIELDS = { hourlyRate: "hourlyRateCents", cost: "costCents", gain: "gainCents" };
const editDialog = $("#edit-dialog");
const editForm = $("#edit-form");
const KEY = "orbit.task-map.v1";
const ROOT = "anchor";
const CARD_WIDTH = 125;
const CARD_HEIGHT = 48;
const EVENT_WIDTH = 185;
const EVENT_HEIGHT = 63;
const FIRST_RING_RADIUS = 205;
const RING_GAP = 360;
const FOG_GAP = RING_GAP * .75;
const EMPTY_RING_OPACITY = [.6, .4, .2];
const MAX_ZOOM = 4;
const ZOOM_UNIT = 0.9;
const TILT = Math.cos(Math.PI / 3);
const BACKUP_FORMAT = "orbit-task-map";
const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const ICONS = {
  edit: "M4 15.5 14.5 5a2 2 0 0 1 2.8 0l1.7 1.7a2 2 0 0 1 0 2.8L8.5 20H4z M13.5 6l4.5 4.5",
  delete: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7",
  complete: "m4 12 5 5L20 6",
  restore: "M8 5 3 10l5 5m-5-5h11a6 6 0 0 1 0 12h-4",
  eye: "M2 12s3.7-6 10-6 10 6 10 6-3.7 6-10 6-10-6-10-6Z M14.7 12a2.7 2.7 0 1 0-5.4 0 2.7 2.7 0 0 0 5.4 0Z",
  eyeOff: "M4 4l16 16M2 12s2.1-3.4 5.6-5.1M10.3 6.1C17.6 5 22 12 22 12s-1.1 1.7-3 3.3M15.4 17.4c-7.6 2.9-13.4-5.4-13.4-5.4",
  plus: "M12 5v14M5 12h14",
  play: "M8 5.5v13l11-6.5z",
  pause: "M7 5h3.2v14H7zM13.8 5H17v14h-3.2z",
  connect: "M5 12h14M13 6l6 6-6 6",
  tree: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3 6.3-2.1z"
};
const TAU = Math.PI * 2;
const defaultAnchor = { id: ROOT, title: "arche", createdAt: Date.UTC(1980, 0, 1), description: "Every orbit starts here. Connect an event to arche to place it on the first ring." };

const EVENT_START_DATE = "2026-11-01";
const MAP_ACTIONS = ["__rename__", "__blank__", "__duplicate__", "__delete__"];
const initialMonth = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "Europe/Tirane" }).format();

const VIEWS = {
  tree: { name: "Tree view", add: "New event" },
  minor: { name: "Minor tasks", add: "Add task", key: "minorTasks" },
  tap: { name: "TAP", add: "Add TAP", key: "tapEntries" }
};

const SAMPLE_NAME = "Your path to something";

function sampleTree(now = Date.now()) {
  const event = (id, title, description, extra = {}) => ({ id: `sample-${id}`, title, description, createdAt: now, ...extra });
  const nodes = [
    event("spending", "Track your spending", "Write down everything you spend for 30 days. No judgment, just notice where the money goes."),
    event("walk", "Walk 20 minutes a day", "Any pace counts. Complete it after each walk and restore it for the next one to build a streak.", { recurring: true }),
    event("sell", "Sell things you no longer use", "Clear one closet or shelf and list what you don’t need.",
      { complete: true, completions: [{ at: now, complete: true }], gainCents: 12000 }),
    event("skill", "Pick one skill to learn", "Something useful at work or fun for you: cooking, spreadsheets, a language, an instrument."),
    event("budget", "Make a simple monthly budget", "Use your 30 days of spending to set limits for the big categories."),
    event("class", "Join a weekly class or group", "Yoga, a running club, a dance class. Other people make it easier to keep going.", { costCents: 4000 }),
    event("course", "Finish an online course", "Set aside two evenings a week until it’s done.", { costCents: 3000 }),
    event("fund", "Save one month of expenses", "Automate a small transfer into a separate account every payday."),
    event("5k", "Run your first 5K", "Sign up for a local race so there’s a date to train for."),
    event("raise", "Ask for a raise or a new role", "Bring what you learned and a list of your wins.", { gainCents: 300000 }),
    event("trip", "Take a weekend trip you’ve earned", "Plan it once your safety net is in place.", { costCents: 40000 })
  ];
  const angles = {
    spending: 3.55, sell: 2.75, budget: 3.65, fund: 3.3, trip: 4.6,
    walk: 1.3, class: 1.2, "5k": 1.1, skill: 5.75, course: 5.6, raise: 5.45
  };
  for (const node of nodes) node.angle = angles[node.id.slice(7)];
  const id = (name) => `sample-${name}`;
  const edges = [
    [ROOT, id("spending")], [ROOT, id("walk")], [ROOT, id("sell")], [ROOT, id("skill")],
    [id("spending"), id("budget")], [id("walk"), id("class")], [id("skill"), id("course")],
    [id("budget"), id("fund")], [id("sell"), id("fund"), { label: "kick-start" }],
    [id("class"), id("5k")], [id("course"), id("raise")],
    [id("fund"), id("trip")], [id("raise"), id("trip")]
  ];
  return { nodes, edges, current: id("spending") };
}

function defaultWorkspace(tree = { nodes: [], edges: [] }, name = initialMonth) {
  return {
    graphs: [{ id: "first", name, tree }], activeGraphId: "first",
    minorTasks: [], tapEntries: [], view: "tree", eventDatesInitialized: true
  };
}

function migrateTree(state) {
  const { tagNames, theme, sample, ...tree } = state;
  const alias = typeof tagNames?.million === "string" ? tagNames.million.trim().toLowerCase() : "";
  const canonicalTags = new Set(["million", "house", "health", "other"]);
  const nodes = state.nodes.filter((node) => {
    const tag = typeof node.tag === "string" ? node.tag.trim().toLowerCase() : "";
    if (canonicalTags.has(tag)) return tag === "million";
    return tag === "$1m" || tag === "1$m" || (tag && tag === alias);
  }).map(({ tag, hidden, ...node }) => node);
  const kept = new Set([ROOT, ...nodes.map((node) => node.id)]);
  tree.nodes = nodes;
  tree.edges = retainedConnections(state.edges, kept).edges;
  if (!nodes.some((node) => node.id === tree.current)) delete tree.current;
  if (tree.anchor) {
    const { tag, ...savedAnchor } = tree.anchor;
    if (savedAnchor.title === "Anchor") savedAnchor.title = defaultAnchor.title;
    tree.anchor = savedAnchor;
  }
  return tree;
}

function migrateWorkspace(state, parseGraph = (graph) => graph) {
  const current = state.maps.find((map) => map?.id === state.activeMapId) ?? state.maps[0];
  const graph = parseGraph(current?.graph);
  if (!Array.isArray(graph?.nodes) || !Array.isArray(graph?.edges)) {
    throw new Error("This backup contains invalid map data.");
  }
  return {
    ...defaultWorkspace(initializeEventDates(migrateTree(graph))),
    // Keep the original maps available in backups for recovery.
    previousMaps: { activeMapId: state.activeMapId, maps: state.maps }
  };
}

function readCollection(entries, minor) {
  if (!Array.isArray(entries)) throw new Error("This backup contains invalid card data.");
  const ids = new Set();
  return entries.map((entry) => {
    if (typeof entry?.id !== "string" || !entry.id || ids.has(entry.id) ||
        typeof entry.title !== "string" || !entry.title.trim() || entry.title.length > 80 ||
        typeof entry.description !== "string" ||
        (minor ? typeof entry.complete !== "boolean" : !entry.description.trim())) {
      throw new Error("This backup contains invalid card data.");
    }
    ids.add(entry.id);
    const { id, title, description, placement } = entry;
    if (placement !== undefined && (!placement || !Number.isFinite(placement.x) ||
        placement.x < 0 || placement.x > 1 || !Number.isFinite(placement.y) ||
        placement.y < 0 || placement.y > 1_000_000)) {
      throw new Error("This backup contains an invalid card position.");
    }
    const card = { id, title, description, placement };
    return minor ? { ...card, complete: entry.complete } : card;
  });
}

function initializeEventDates(tree) {
  const createdAt = localDate(EVENT_START_DATE);
  return { ...tree, nodes: tree.nodes.map((node) => ({ ...node, createdAt })) };
}

function validDateSpec(spec) {
  if (!spec || typeof spec !== "object") return false;
  if (typeof spec.preset === "string") return DATE_PRESETS.some(([id]) => id === spec.preset && id !== "all");
  if (spec.open === true) return typeof spec.from === "string" && Number.isFinite(localDate(spec.from));
  if (typeof spec.from !== "string" || typeof spec.to !== "string") return false;
  const start = localDate(spec.from);
  const end = localDate(spec.to);
  return Number.isFinite(start) && Number.isFinite(end) && end >= start;
}

function readDateRanges(value, graphIds) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const ranges = {};
  for (const [id, spec] of Object.entries(value)) {
    if (!graphIds.has(id) || !validDateSpec(spec)) continue;
    ranges[id] = spec.preset ? { preset: spec.preset } : spec.open ? { open: true, from: spec.from } : { from: spec.from, to: spec.to };
  }
  return Object.keys(ranges).length ? ranges : undefined;
}

function normalizeWorkspace(state, parseGraph) {
  const source = state?.graphs ?? defaultWorkspace(state?.tree).graphs;
  if (!Array.isArray(source) || !source.length || (!state?.graphs && !state?.tree)) {
    throw new Error("This backup contains no graphs.");
  }
  const ids = new Set(MAP_ACTIONS);
  const names = new Set();
  const graphs = source.map((item) => {
    const name = typeof item?.name === "string" ? item.name.trim() : "";
    if (typeof item?.id !== "string" || !item.id || ids.has(item.id) ||
        !name || name.length > 60 || names.has(name.toLowerCase()) ||
        !Array.isArray(item.tree?.nodes) || !Array.isArray(item.tree?.edges)) {
      throw new Error("This backup contains invalid graph data.");
    }
    ids.add(item.id);
    names.add(name.toLowerCase());
    const tree = parseGraph(item.tree);
    return { id: item.id, name, tree: state.eventDatesInitialized === true ? tree : initializeEventDates(tree) };
  });
  return {
    graphs,
    eventDatesInitialized: true,
    activeGraphId: graphs.some(({ id }) => id === state.activeGraphId)
      ? state.activeGraphId : graphs[0].id,
    minorTasks: readCollection(state?.minorTasks, true),
    tapEntries: readCollection(state?.tapEntries, false),
    hideCompletedTasks: state?.hideCompletedTasks === true || undefined,
    view: Object.hasOwn(VIEWS, state.view) ? state.view : "tree",
    dateRanges: readDateRanges(state?.dateRanges, new Set(graphs.map(({ id }) => id))),
    previousMaps: Array.isArray(state.previousMaps?.maps) ? state.previousMaps : undefined
  };
}

function loadWorkspace() {
  try {
    const raw = window.archeNativeState ?? localStorage.getItem(KEY);
    const saved = JSON.parse(raw);
    if (saved?.graphs || saved?.tree) {
      const state = normalizeWorkspace(saved, (tree) => tree);
      migrated = !saved.graphs || saved.eventDatesInitialized !== true || saved.activeGraphId !== state.activeGraphId;
      return state;
    }
    const legacy = Array.isArray(saved?.maps) ? saved
      : Array.isArray(saved?.nodes) && Array.isArray(saved?.edges)
        ? { maps: [{ id: "high-level", name: "High-level view", graph: saved }] }
        : null;
    if (legacy) {
      const state = migrateWorkspace(legacy);
      migrated = true;
      return state;
    }
  } catch {
    // The map can still run when storage is unavailable.
  }
  return defaultWorkspace(sampleTree(), SAMPLE_NAME);
}

let migrated = false;
let workspace = loadWorkspace();
const activeMonth = () => workspace.graphs.find(({ id }) => id === workspace.activeGraphId);
const graphRanges = new Map(Object.entries(workspace.dateRanges ?? {}));
let dateRange = null;
let graph = displayedGraph();
let treePath = [];
let diveLock = false;
let anchor = mapAnchor();
let selectedEdge = null;
let depth = 0;
let linearView = localStorage.getItem(LINEAR_KEY) === "1";
let ringGeometry = new Map();
let selected = null;
let drawerMode = null;
let editing = null;
let connectionSource = null;
let gesture = null;
let pinch = null;
let suppressClick = false;
let toastTimeout;
let cameraDrawFrame;
let motionTimeout;
let moving = false;
let timerTicker;
let lastCameraTransform;
let decorationsZoom;
let gestureFrame;
let drawnZoom;
let zoomEditStart;
let pendingPointer;
const edgeViews = new Map();
const incidentViews = new Map();
let geometry = new Map();
let ringRadii = [];
let visible = [];
let visibleEdges = [];
let mapTopology;
let highlighted = new Set();
let cards = new Map();
let center = { x: 0, y: 0 };
let fitted = false;
let home = false;
let following = ROOT;
let camera = { x: 0, y: 0, zoom: ZOOM_UNIT };

function insideTree() {
  return treePath.length > 0;
}

function parentOfView() {
  let tree = displayedGraph();
  let parent = null;
  for (const id of treePath) {
    parent = tree.nodes.find((node) => node.id === id) ?? null;
    if (!parent?.inner) return parent;
    tree = parent.inner;
  }
  return parent;
}

function mapAnchor() {
  const parent = parentOfView();
  if (parent) return { id: ROOT, title: parent.title, description: parent.description || "", createdAt: parent.createdAt };
  return { ...defaultAnchor, ...graph.anchor, createdAt: defaultAnchor.createdAt };
}

function innerNodes(node) {
  return Array.isArray(node?.inner?.nodes) ? node.inner.nodes : [];
}

function innerProgress(node) {
  const children = innerNodes(node);
  if (!children.length) return null;
  let done = 0;
  let total = 0;
  for (const child of children) {
    const nested = innerProgress(child);
    if (nested) {
      done += nested.done;
      total += nested.total;
    } else {
      total += 1;
      if (child.complete) done += 1;
    }
  }
  return { done, total };
}

function foldInner(node, valueOf, seen = new Set()) {
  if (!node || seen.has(node)) return 0;
  seen.add(node);
  let total = valueOf(node) || 0;
  for (const child of innerNodes(node)) total += foldInner(child, valueOf, seen);
  return total;
}

function walkTrees(tree, visit) {
  if (!tree) return;
  visit(tree);
  for (const node of tree.nodes ?? []) if (node.inner) walkTrees(node.inner, visit);
}

function eachNode(visit) {
  for (const { tree } of workspace.graphs) {
    walkTrees(tree, (host) => {
      for (const node of host.nodes) visit(node, host);
    });
  }
}

function nodeBlocker(tree, node) {
  if (!node || node.complete) return null;
  const incoming = adjacency((tree.edges ?? []).map(([from, to]) => [to, from]), true);
  const byId = new Map(tree.nodes.map((item) => [item.id, item]));
  const visited = new Set([ROOT, node.id]);
  const queue = [node.id];
  for (const id of queue) {
    for (const { to } of incoming.get(id) ?? []) {
      if (visited.has(to)) continue;
      visited.add(to);
      const prior = byId.get(to);
      if (!prior) continue;
      const fulfilled = prior.recurring ? (prior.completionCount ?? 0) > 0 : prior.complete;
      if (!fulfilled) return prior;
      queue.push(to);
    }
  }
  return null;
}

let audioCtx = null;
let audioMaster = null;
function ensureAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
    audioMaster = audioCtx.createGain();
    audioMaster.gain.value = 0.8;
    audioMaster.connect(audioCtx.destination);
  }
  return audioCtx;
}

function playSound(build) {
  const ctx = ensureAudio();
  if (!ctx || document.hidden) return;
  if (ctx.state === "running") {
    build(ctx);
    return;
  }
  if (!navigator.userActivation?.isActive) return;
  ctx.resume().then(() => {
    if (ctx.state === "running" && !document.hidden) build(ctx);
  });
}

document.addEventListener("pointerdown", () => ensureAudio()?.resume(), { capture: true });
document.addEventListener("keydown", () => ensureAudio()?.resume(), { capture: true });

function shaped(ctx, { peak, attack, release, delay = 0 }) {
  const gain = ctx.createGain();
  const start = ctx.currentTime + delay;
  const end = start + attack + release;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + Math.max(attack, 0.004));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  gain.connect(audioMaster);
  return { gain, start, end };
}

function tone(ctx, { type = "sine", freq, to, peak, attack, release, delay = 0 }) {
  const osc = ctx.createOscillator();
  const { gain, start, end } = shaped(ctx, { peak, attack, release, delay });
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, end);
  osc.connect(gain);
  osc.start(start);
  osc.stop(end + 0.02);
}

function glass(ctx, { freq, peak = 0.05, release = 0.18, delay = 0 }) {
  const f = freq * (0.994 + Math.random() * 0.012);
  tone(ctx, { freq: f, to: f * 0.986, peak, attack: 0.002, release, delay });
  tone(ctx, { freq: f * 2.71, peak: peak * 0.26, attack: 0.001, release: release * 0.36, delay });
  tone(ctx, { freq: f * 0.5, peak: peak * 0.22, attack: 0.008, release: release * 0.9, delay });
}

function glassPair(first, second) {
  playSound((ctx) => {
    glass(ctx, { freq: first, peak: 0.055, release: 0.16 });
    glass(ctx, { freq: second, peak: 0.046, release: 0.3, delay: 0.07 });
  });
}

function soundDive(direction) {
  glassPair(direction === "in" ? 311 : 466, direction === "in" ? 466 : 311);
}

function soundCurrent() {
  glassPair(392, 587);
}

function soundClear() {
  glassPair(587, 392);
}

function soundComplete() {
  glassPair(440, 330);
}

function dive(direction, swap) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    swap();
    return;
  }
  diveLock = true;
  const page = document.body;
  page.classList.remove("dive-in", "dive-out", "dive-settle", "from-out");
  page.classList.add(direction === "in" ? "dive-in" : "dive-out");
  window.setTimeout(() => {
    page.classList.remove("dive-in", "dive-out");
    swap();
    if (direction === "out") page.classList.add("from-out");
    page.classList.add("dive-settle");
    window.setTimeout(() => {
      page.classList.remove("dive-settle", "from-out");
      diveLock = false;
    }, 180);
  }, 150);
}

function displayedGraph() {
  return activeMonth().tree;
}

function eventDate(at) {
  const date = new Date(at);
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function localDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const date = new Date(`${value}T00:00`);
  return !Number.isNaN(+date) && eventDate(date) === value ? +date : NaN;
}

function dateTimeValue(at) {
  const date = new Date(at);
  return `${eventDate(date)}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function validTimestamp(at) {
  return Number.isSafeInteger(at) && Math.abs(at) <= 8.64e15;
}

const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const originDateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" });
const logDateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function save() {
  const state = JSON.stringify(workspace);
  const native = window.webkit?.messageHandlers?.archeAutosave;
  if (native) {
    native.postMessage(state).catch(() => toast("Could not autosave. Use Save to make a backup."));
    return;
  }
  try {
    localStorage.setItem(KEY, state);
  } catch {
    toast("Browser storage is unavailable. Use Save to make a backup.");
  }
}

function changed() {
  enforceTaskLocks();
  save();
}

function toast(message) {
  const box = $("#toast");
  box.textContent = message;
  box.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { box.hidden = true; }, 3000);
}

function element(type, className, content) {
  const item = document.createElement(type);
  if (className) item.className = className;
  if (content !== undefined) item.textContent = content;
  return item;
}

function button(text, className, action) {
  const item = element("button", className, text);
  item.type = "button";
  if (action) item.addEventListener("click", action);
  return item;
}

function gleamButton(label, action, className) {
  const control = button("", `button ${className}`, action);
  const plus = element("span", "new-plus");
  plus.setAttribute("aria-hidden", "true");
  control.append(plus, element("span", "", label));
  return control;
}

function parseDuration(value) {
  const text = value.trim().replace(/\s+/g, "");
  if (!text) return 0;
  let seconds = 0;
  const clock = text.match(/^(\d{1,6}):([0-5]?\d):([0-5]?\d)$/);
  if (clock) seconds = +clock[1] * 3600 + +clock[2] * 60 + +clock[3];
  else {
    const compact = text.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
    if (!compact || compact[0].toLowerCase() !== text.toLowerCase() || !(compact[1] || compact[2] || compact[3])) return 0;
    seconds = +(compact[1] ?? 0) * 3600 + +(compact[2] ?? 0) * 60 + +(compact[3] ?? 0);
  }
  const ms = seconds * 1000;
  return Number.isSafeInteger(ms) && ms > 0 ? ms : 0;
}

function svg(type, properties) {
  const item = document.createElementNS("http://www.w3.org/2000/svg", type);
  for (const [key, value] of Object.entries(properties)) item.setAttribute(key, value);
  return item;
}

function iconButton(icon, label, action, style = "quiet") {
  const control = button("", `button icon-button ${style}`, action);
  const glyph = svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
  glyph.append(svg("path", {
    d: ICONS[icon], fill: "none", stroke: "currentColor", "stroke-width": 1.25,
    "stroke-linecap": "round", "stroke-linejoin": "round"
  }));
  control.setAttribute("aria-label", label);
  control.title = label;
  control.append(glyph);
  return control;
}

function getNode(id) {
  return id === ROOT ? anchor : graph.nodes.find((node) => node.id === id);
}

function adjacency(edges, directed = false) {
  const result = new Map();
  function add(from, to, edge) {
    if (!result.has(from)) result.set(from, []);
    result.get(from).push({ to, edge });
  }
  edges.forEach((edge) => {
    const [from, to] = edge;
    add(from, to, edge);
    if (!directed) add(to, from, edge);
  });
  return result;
}

function walk(edges, directed) {
  const neighbors = adjacency(edges, directed);
  const distances = new Map([[ROOT, 0]]);
  const previous = new Map();
  const queue = [ROOT];
  for (const id of queue) {
    for (const { to, edge } of neighbors.get(id) ?? []) {
      if (distances.has(to)) continue;
      distances.set(to, distances.get(id) + 1);
      previous.set(to, { id, edge });
      queue.push(to);
    }
  }
  return { distances, previous };
}

function nearestOpenAngle(preferred, occupied, radius) {
  if (!occupied.length) return preferred ?? -Math.PI / 2;
  const angles = occupied.map((angle) => (angle % TAU + TAU) % TAU).sort((a, b) => a - b);
  const spacing = Math.min(Math.PI, (EVENT_WIDTH + 18) / radius);
  let widest = { size: 0, midpoint: angles[0] };
  let closest;
  let bestDistance = Infinity;
  for (const [index, left] of angles.entries()) {
    const right = angles[index + 1] ?? angles[0] + TAU;
    const gap = right - left;
    const midpoint = (left + right) / 2;
    if (gap > widest.size) widest = { size: gap, midpoint };
    if (preferred === undefined || gap < 2 * spacing) continue;
    const target = preferred + TAU * Math.round((midpoint - preferred) / TAU);
    const candidate = Math.max(left + spacing, Math.min(right - spacing, target));
    const distance = Math.abs(candidate - target);
    if (distance < bestDistance) {
      closest = candidate;
      bestDistance = distance;
    }
  }
  return closest ?? widest.midpoint;
}

function placeOnRing(id, radius, angle) {
  geometry.set(id, {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    radius,
    angle
  });
}

function isHiddenFromMap(node) {
  return node && node.id !== ROOT && (
    node.mapVisibility === "hidden" ||
    (node.mapVisibility !== "visible" && graph.hideCompleted && node.complete)
  );
}

function buildMapTopology() {
  const nodes = graph.nodes.filter((node) => !isHiddenFromMap(node));
  if (nodes.length === graph.nodes.length) return { nodes, edges: graph.edges, shortcuts: new Set() };
  const visibleIds = new Set([ROOT, ...nodes.map((node) => node.id)]);
  return { nodes, ...retainedConnections(graph.edges, visibleIds) };
}

function retainedConnections(allEdges, visibleIds) {
  const shortcuts = new Set();
  const edges = allEdges.filter(([from, to]) => visibleIds.has(from) && visibleIds.has(to));
  const outgoing = adjacency(allEdges, true);

  for (const from of visibleIds) {
    const direct = (outgoing.get(from) ?? []).map(({ to }) => to);
    const visited = new Set([from, ...direct]);
    const queue = direct.filter((to) => !visibleIds.has(to));
    // Visit hidden intermediates until a visible successor is reached.
    for (const id of queue) {
      for (const { to } of outgoing.get(id) ?? []) {
        if (visited.has(to)) continue;
        visited.add(to);
        if (visibleIds.has(to)) {
          const shortcut = [from, to];
          edges.push(shortcut);
          shortcuts.add(shortcut);
        } else {
          queue.push(to);
        }
      }
    }
  }
  return { edges, shortcuts };
}

function layout() {
  mapTopology = buildMapTopology();
  const { nodes: mapNodes, edges: mapEdges } = mapTopology;
  const { distances } = walk(mapEdges);
  const outerDepth = Math.max(...distances.values());
  const linked = new Set(mapEdges.flatMap(([from, to]) => [from, to]));
  const groups = new Map();
  const unconnected = [];
  for (const node of mapNodes) {
    if (!linked.has(node.id)) {
      unconnected.push(node);
      continue;
    }
    const depth = distances.get(node.id) ?? outerDepth + 1;
    if (!groups.has(depth)) groups.set(depth, []);
    groups.get(depth).push(node);
  }
  const unconnectedDepth = Math.max(1, ...groups.keys()) + 1;
  groups.set(unconnectedDepth, unconnected);
  ringRadii = [];
  geometry = new Map([[ROOT, { x: 0, y: 0, radius: 0 }]]);
  const records = new Map(graph.nodes.map((node) => [node.id, node]));
  const origins = adjacency(graph.edges.map(([from, to]) => [to, from]), true);
  const shortcuts = adjacency([...mapTopology.shortcuts].map(([from, to]) => [to, from]), true);
  let radius = 0;
  for (let depth = 1; depth <= unconnectedDepth; depth++) {
    const nodes = groups.get(depth) ?? [];
    const spacedRadius = depth === 1 ? FIRST_RING_RADIUS : radius + RING_GAP;
    radius = Math.max(spacedRadius, nodes.length * 166 / TAU);
    ringRadii.push(radius);
    const occupied = nodes.filter((node) => Number.isFinite(node.angle)).map((node) => node.angle);
    for (const node of nodes) {
      if (!Number.isFinite(node.angle)) {
        const sources = [...(origins.get(node.id) ?? []), ...(shortcuts.get(node.id) ?? [])];
        const preferred = sources.map(({ to }) => geometry.get(to)?.angle ?? records.get(to)?.angle)
          .find(Number.isFinite);
        node.angle = nearestOpenAngle(preferred, occupied, radius);
        occupied.push(node.angle);
      }
      placeOnRing(node.id, radius, node.angle);
    }
  }
  depth = .39 / (radius + CARD_WIDTH / 2);
  ringGeometry = geometry;
  if (linearView) geometry = linearLayout(mapNodes, mapEdges, linked);
}

// Left-to-right layout: each event sits one column after its furthest prerequisite.
function linearLayout(nodes, edges, linked) {
  const ids = new Set([ROOT, ...nodes.map((node) => node.id)]);
  const forward = [];
  const outgoing = adjacency(edges, true);
  const state = new Map();
  const visit = (id) => {
    state.set(id, 1);
    for (const { to } of outgoing.get(id) ?? []) {
      if (!ids.has(to)) continue;
      if (state.get(to) === 1) continue; // back edge: ignore so cycles can't push columns forever
      forward.push([id, to]);
      if (!state.has(to)) visit(to);
    }
    state.set(id, 2);
  };
  visit(ROOT);
  for (const node of nodes) if (linked.has(node.id) && !state.has(node.id)) visit(node.id);
  const incoming = new Map();
  for (const [from, to] of forward) {
    if (!incoming.has(to)) incoming.set(to, []);
    incoming.get(to).push(from);
  }
  const column = new Map([[ROOT, 0]]);
  const columnOf = (id) => {
    if (column.has(id)) return column.get(id);
    column.set(id, 0);
    const parents = incoming.get(id) ?? [];
    const value = parents.length ? Math.max(...parents.map(columnOf)) + 1 : 1;
    column.set(id, value);
    return value;
  };
  const columns = [[anchor]];
  let last = 0;
  for (const node of nodes) {
    if (!linked.has(node.id)) continue;
    const index = columnOf(node.id);
    last = Math.max(last, index);
    (columns[index] ??= []).push(node);
  }
  const loose = nodes.filter((node) => !linked.has(node.id));
  if (loose.length) columns[last + 1] = loose;
  const rows = new Map([[ROOT, 0]]);
  const placed = new Map();
  columns.forEach((group = [], index) => {
    const score = (node) => {
      const parents = (incoming.get(node.id) ?? []).filter((id) => rows.has(id));
      return parents.length ? parents.reduce((sum, id) => sum + rows.get(id), 0) / parents.length : Infinity;
    };
    const ordered = group.map((node, order) => ({ node, order, score: score(node) }))
      .sort((a, b) => a.score - b.score || a.order - b.order);
    ordered.forEach(({ node }, row) => {
      const y = (row - (ordered.length - 1) / 2) * ROW_GAP;
      rows.set(node.id, y);
      placed.set(node.id, { x: index * COLUMN_GAP, y, radius: index, column: index });
    });
  });
  return placed;
}

function collapsedDescendants(outgoing, nodes) {
  const hidden = new Set();
  for (const node of nodes) {
    if (!node.collapsed || hidden.has(node.id)) continue;
    const seen = new Set([ROOT, node.id]);
    const queue = [node.id];
    for (const id of queue) {
      for (const { to } of outgoing.get(id) ?? []) {
        if (seen.has(to)) continue;
        seen.add(to);
        hidden.add(to);
        queue.push(to);
      }
    }
  }
  return hidden;
}

function revealBranch(id) {
  if (!graph.nodes.some((node) => node.collapsed)) return;
  const { nodes, edges } = buildMapTopology();
  if (!collapsedDescendants(adjacency(edges, true), nodes).has(id)) return;
  const incoming = adjacency(edges.map(([from, to]) => [to, from]), true);
  const seen = new Set([ROOT, id]);
  const queue = [id];
  for (const child of queue) {
    for (const { to } of incoming.get(child) ?? []) {
      if (seen.has(to)) continue;
      seen.add(to);
      delete getNode(to).collapsed;
      queue.push(to);
    }
  }
  save();
}

function refreshGraph() {
  syncTimerTicker();
  updateMapSummary();
  const { nodes, edges } = mapTopology;
  const outgoing = adjacency(edges, true);
  const hidden = collapsedDescendants(outgoing, nodes);
  visible = [anchor, ...nodes.filter((node) => !hidden.has(node.id))];
  const ids = new Set(visible.map((node) => node.id));
  const collapsed = new Set(nodes.filter((node) => node.collapsed).map((node) => node.id));
  visibleEdges = edges.filter(([from, to]) => ids.has(from) && ids.has(to) && !collapsed.has(from));
  if (drawerMode === "node" && !ids.has(selected) && !isHiddenFromMap(getNode(selected))) {
    selected = null;
    drawerMode = null;
  }
  syncCompletedToggle();
  if (drawerMode === "edge" && !visibleEdges.includes(selectedEdge)) {
    drawerMode = null;
    selectedEdge = null;
  }
  if (!ids.has(connectionSource)) connectionSource = null;
  if (following && !ids.has(following)) {
    following = null;
    fitted = false;
    home = true;
  }

  const hint = $("#hint");
  hint.hidden = !connectionSource;
  hint.textContent = connectionSource ? `Choose a target for ${getNode(connectionSource).title} · Esc to cancel` : "";
  const active = document.activeElement;
  const focusId = active?.closest(".node")?.dataset.id;
  const focusControl = active?.classList.contains("port") ? ".port"
    : active?.classList.contains("branch-toggle") ? ".branch-toggle" : ".node-body";
  const incoming = adjacency(graph.edges.map(([from, to]) => [to, from]), true);
  cards = new Map(visible.map((node) => [node.id, makeCard(node, taskBlocker(node, incoming), node.id !== ROOT && outgoing.has(node.id))]));
  layer.replaceChildren(...cards.values());
  if (focusId) cards.get(focusId)?.querySelector(focusControl)?.focus({ preventScroll: true });
  updatePath();
  buildScene(outgoing);
}

function updatePath() {
  highlighted = new Set();
  if (!selected) return;
  for (const edge of visibleEdges) {
    if (edge[0] === selected) highlighted.add(edge);
  }
  if (selected === ROOT) return;
  let { previous } = walk(visibleEdges, true);
  if (!previous.has(selected)) ({ previous } = walk(visibleEdges));
  let step = previous.get(selected);
  if (!step) {
    for (const edge of visibleEdges) {
      if (edge[1] === selected) highlighted.add(edge);
    }
  }
  while (step) {
    highlighted.add(step.edge);
    step = previous.get(step.id);
  }
}

function cardBox(id) {
  return id === ROOT
    ? { width: CARD_WIDTH, height: CARD_HEIGHT }
    : { width: EVENT_WIDTH, height: EVENT_HEIGHT };
}

function edgesFromArche(id) {
  if (!id || id === ROOT) return new Map();
  const { previous } = walk(visibleEdges);
  const chosen = new Map();
  let step = previous.get(id);
  while (step) {
    chosen.set(step.edge, step.id);
    if (step.id === ROOT) break;
    step = previous.get(step.id);
  }
  return chosen;
}

function makeCard(node, blocker, hasBranch) {
  const card = element("div", `node${node.id === ROOT ? " anchor" : ""}`);
  card.dataset.id = node.id;
  const progress = node.id === ROOT ? null : innerProgress(node);
  card.classList.toggle("current", graph.current === node.id);
  card.classList.toggle("completed", !!node.complete);
  card.classList.toggle("inner-done", !node.complete && graph.current !== node.id && !!progress?.total && progress.done === progress.total);
  card.classList.toggle("locked", !!blocker);
  card.classList.toggle("has-branch", hasBranch);
  if (node.id === ROOT && insideTree()) card.classList.add("inner-root");
  const body = button("", "node-body", () => {
    if (suppressClick) return;
    if (connectionSource) {
      if (connectionSource === node.id) cancelConnection();
      else addEdge(connectionSource, node.id);
    } else choose(node.id);
  });
  const caption = element("span", "node-caption");
  const title = element("strong", "", node.title);
  if (node.id === ROOT) caption.append(title);
  else {
    const heading = element("span", "node-heading");
    heading.append(title);
    if (progress?.total) {
      const mark = element("span", "node-inner", `${progress.done}/${progress.total}`);
      mark.title = `${progress.done} of ${progress.total} inside complete`;
      heading.append(mark);
    }
    caption.append(heading);
  }
  if (node.id !== ROOT) {
    const meta = element("span", "node-meta");
    if (node.recurring) {
      const count = node.completionCount ?? 0;
      const counter = element("span", "node-recurring", `×${count}`);
      counter.title = `Completed ${count} ${count === 1 ? "time" : "times"}`;
      meta.append(counter);
    } else meta.append(element("span", "node-recurring"));
    const money = element("span", "node-money");
    const income = cardIncomeCents(node);
    if (income > 0) {
      const earnings = element("span", "node-earnings");
      writeEarnings(node, earnings);
      money.append(earnings);
    }
    const costCents = foldInner(node, (item) => completionValue(item, "costCents"));
    if (costCents > 0) {
      const cost = element("span", "node-cost", USD.format(costCents / 100));
      cost.title = `Cost ${cost.textContent}`;
      money.append(cost);
    }
    meta.append(money.childElementCount ? money : element("span", "node-earnings"));
    caption.append(meta);
  }
  body.append(caption);
  body.title = node.complete ? `${node.title} (completed)` : blocker ? `${node.title} · Locked by ${blocker.title}` : node.title;
  card.append(body);
  if (node.id !== ROOT && !linearView) body.addEventListener("pointerdown", (event) => startGesture(event, "move", node.id));
  const port = button("+", "port", () => {
    if (suppressClick) return;
    connectionSource = connectionSource === node.id ? null : node.id;
    refreshGraph();
    draw();
  });
  port.title = "Drag to connect, or select a target";
  port.setAttribute("aria-label", `Connect from ${node.title}`);
  port.setAttribute("aria-pressed", connectionSource === node.id);
  port.addEventListener("pointerdown", (event) => startGesture(event, "connect", node.id));
  card.append(port);
  if (node.id !== ROOT) {
    const openTree = button("", "inner-toggle", () => enterInner(node));
    const treeLabel = `Open the tree inside ${node.title}`;
    openTree.title = treeLabel;
    openTree.setAttribute("aria-label", treeLabel);
    const glyph = svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
    glyph.append(svg("path", {
      d: ICONS.tree, fill: "none", stroke: "currentColor", "stroke-width": "1.7",
      "stroke-linecap": "round", "stroke-linejoin": "round"
    }));
    openTree.append(glyph);
    card.append(openTree);
  }
  if (hasBranch) {
    const toggle = button(node.collapsed ? "+" : "−", "branch-toggle", () => {
      if (node.collapsed) delete node.collapsed;
      else node.collapsed = true;
      save();
      refresh();
    });
    const label = `${node.collapsed ? "Expand" : "Collapse"} events after ${node.title}`;
    toggle.title = label;
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("aria-expanded", !node.collapsed);
    card.append(toggle);
  }
  return card;
}

function project(point) {
  return linearView ? { x: point.x, y: point.y, w: 1 } : projectRing(point);
}

function projectRing({ x, y }) {
  const w = 1 - y * depth;
  return { x: x / w, y: y * TILT / w, w };
}

function unproject(x, y) {
  if (linearView) return { x, y };
  const worldY = y / Math.max(.05, TILT + y * depth);
  return { x: x * (1 - worldY * depth), y: worldY };
}

// Straight sides of #node-outline, in fractions of the card around its center.
const NODE_OUTLINE = [
  [-0.41, -0.5], [0.41, -0.5], [0.472, -0.32], [0.49, 0.32],
  [0.41, 0.5], [-0.41, 0.5], [-0.49, 0.32], [-0.472, -0.32]
];

function rayHit(dx, dy, polygon) {
  let best = Infinity;
  let hit = null;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const denom = dx * ey - dy * ex;
    if (Math.abs(denom) < 1e-8) continue;
    const t = (a[0] * ey - a[1] * ex) / denom;
    const u = (a[0] * dy - a[1] * dx) / denom;
    if (t > 0 && u >= 0 && u <= 1 && t < best) {
      best = t;
      hit = { x: dx * t, y: dy * t };
    }
  }
  return hit;
}

function capsuleHit(dx, dy, box) {
  const radius = box.height / 2;
  const cap = box.width / 2 - radius;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  if (Math.abs(uy) > 1e-6) {
    const t = Math.sign(uy) * radius / uy;
    const x = t * ux;
    if (t > 0 && Math.abs(x) <= cap) return { x, y: t * uy };
  }
  const cx = (Math.sign(ux) || 1) * cap;
  const b = -2 * cx * ux;
  const c = cx * cx - radius * radius;
  const disc = Math.max(0, b * b - 4 * c);
  const root = Math.sqrt(disc);
  const t = Math.max(...[(-b - root) / 2, (-b + root) / 2].filter((value) => value > 0));
  return { x: ux * t, y: uy * t };
}

function shapePoint(center, toward, box, pill) {
  const dx = toward.x - center.x;
  const dy = toward.y - center.y;
  const hit = pill
    ? capsuleHit(dx, dy, box)
    : rayHit(dx, dy, NODE_OUTLINE.map(([x, y]) => [x * box.width, y * box.height]));
  return hit ? { x: center.x + hit.x, y: center.y + hit.y } : center;
}

function edgeCurve(fromId, toId) {
  const pa = project(geometry.get(fromId));
  const pb = project(geometry.get(toId));
  const fromBox = cardBox(fromId);
  const toBox = cardBox(toId);
  if (Math.hypot(pb.x - pa.x, pb.y - pa.y) < 1) return { path: "", midpoint: pa };
  if (linearView && pb.x - pa.x >= COLUMN_GAP / 2) {
    // Elbow: out of the source's right side, turn in the gap before the target column.
    const startX = pa.x + (fromId === ROOT ? fromBox.width / 2 : fromBox.width * 0.49);
    const endX = pb.x - (toId === ROOT ? toBox.width / 2 : toBox.width * 0.49);
    const turn = endX - (COLUMN_GAP - toBox.width) / 2;
    const rise = pb.y - pa.y;
    const r = Math.min(12, Math.abs(rise) / 2, turn - startX, endX - turn);
    const dir = Math.sign(rise);
    const path = r < 1
      ? `M ${startX} ${pa.y} H ${turn} V ${pb.y} H ${endX}`
      : `M ${startX} ${pa.y} H ${turn - r} Q ${turn} ${pa.y} ${turn} ${pa.y + dir * r}` +
        ` V ${pb.y - dir * r} Q ${turn} ${pb.y} ${turn + r} ${pb.y} H ${endX}`;
    return {
      path,
      start: { x: startX, y: pa.y },
      end: { x: endX, y: pb.y },
      midpoint: { x: (turn + endX) / 2, y: pb.y }
    };
  }
  const start = shapePoint(pa, pb, fromBox, fromId === ROOT);
  const end = shapePoint(pb, pa, toBox, toId === ROOT);
  const span = (end.x - start.x) * (pb.x - pa.x) + (end.y - start.y) * (pb.y - pa.y);
  if (span <= 1) return { path: "", midpoint: { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 } };
  return {
    path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
    start, end,
    midpoint: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }
  };
}

let shineAnims = [];
let shineFrame;

function paintShine(grad, a, b, t) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const x1 = a.x - dx + t * 2 * dx;
  const y1 = a.y - dy + t * 2 * dy;
  grad.setAttribute("x1", x1);
  grad.setAttribute("y1", y1);
  grad.setAttribute("x2", x1 + 2 * dx);
  grad.setAttribute("y2", y1 + 2 * dy);
}

function ensureShineLoop() {
  if (shineFrame !== undefined || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const step = (now) => {
    const t = (now / 2800) % 1;
    for (const item of shineAnims) {
      if (item.a && item.b) paintShine(item.grad, item.a, item.b, t);
    }
    shineFrame = requestAnimationFrame(step);
  };
  shineFrame = requestAnimationFrame(step);
}

function makeShineGradient() {
  const grad = svg("linearGradient", {
    class: "edge-gleam-gradient",
    gradientUnits: "userSpaceOnUse",
    spreadMethod: "repeat"
  });
  for (const [offset, color] of [
    ["0", "#3a2c12"], [".24", "#e0bd73"], [".5", "#fff6dc"], [".76", "#e0bd73"], ["1", "#3a2c12"]
  ]) grad.append(svg("stop", { offset, "stop-color": color }));
  return grad;
}

function ringPoints(radius) {
  return Array.from({ length: 80 }, (_, index) => {
    const angle = index * TAU / 80;
    return projectRing({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
  });
}

function drawRing(radius, className, opacity = 1) {
  const points = ringPoints(radius).map((point) => `${point.x},${point.y}`).join(" ");
  return svg("polygon", { class: className, points, opacity });
}

function placeArtwork(cx, cy, rx, ry) {
  mapOval.setAttribute("cx", cx);
  mapOval.setAttribute("cy", cy);
  mapOval.setAttribute("rx", rx);
  mapOval.setAttribute("ry", ry);
  artwork.setAttribute("x", cx - rx);
  artwork.setAttribute("y", cy - ry);
  artwork.setAttribute("width", rx * 2);
  artwork.setAttribute("height", ry * 2);
}

function drawBackground() {
  const origin = projectRing(ringGeometry.get(ROOT));
  const lastOccupied = Math.max(...visible.map((node) => ringGeometry.get(node.id).radius));
  const radius = ringRadii.find((ring) => ring > lastOccupied) ?? ringRadii.at(-1) + FOG_GAP;
  // Perspective shifts the ellipse's center toward the foreground. Keep its light source on the Anchor.
  const perspective = radius * depth;
  const rx = radius / Math.sqrt(1 - perspective ** 2);
  const ry = radius * TILT / (1 - perspective ** 2);
  const cy = origin.y + perspective * ry;
  $("#map-glow").setAttribute("fy", (1 - perspective) / 2);
  glow.setAttribute("cx", origin.x);
  glow.setAttribute("cy", cy);
  glow.setAttribute("rx", rx);
  glow.setAttribute("ry", ry);
  compassGradient.setAttribute("gradientTransform", `translate(${origin.x} ${cy}) scale(${rx} ${ry})`);
  placeArtwork(origin.x, cy, rx, ry);
}

function radialGuides(radius) {
  return [180, 90, 135, 45].map((degrees) => {
    const angle = degrees * Math.PI / 180;
    const point = { x: radius * Math.cos(angle), y: -radius * Math.sin(angle) };
    const start = projectRing(point);
    const end = projectRing({ x: -point.x, y: -point.y });
      return svg("line", {
      class: "radial-guide", opacity: .16,
      x1: start.x, y1: start.y, x2: end.x, y2: end.y
    });
  });
}

function updateEdge(edge) {
  const entry = edgeViews.get(edge);
  if (!entry) return;
  const [from, to] = edge;
  const curve = edgeCurve(from, to);
  entry.path.setAttribute("d", curve.path);
  if (entry.shine) {
    const parent = entry.shine.dataset.from;
    const child = parent === from ? to : from;
    const gleam = edgeCurve(parent, child);
    entry.shine.setAttribute("d", gleam.path);
    if (entry.gleam && gleam.start && gleam.end) {
      entry.gleam.a = gleam.start;
      entry.gleam.b = gleam.end;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) paintShine(entry.gleam.grad, gleam.start, gleam.end, .2);
    }
  }
  if (entry.label) {
    entry.label.setAttribute("x", curve.midpoint.x);
    entry.label.setAttribute("y", curve.midpoint.y);
  }
}

function positionCard(id) {
  const card = cards.get(id);
  if (!card) return;
  const point = project(geometry.get(id));
  card.style.transform = `translate(${point.x}px, ${point.y}px) translate(-50%, -50%)`;
  card.style.zIndex = selected === id ? 2147483647 : gesture?.id === id ? 2147483646 : Math.round(point.y);
}

function buildScene(outgoing) {
  const outer = ringRadii.at(-1);
  const occupied = new Set(visible.map((node) => ringGeometry.get(node.id).radius));
  const fogRadii = EMPTY_RING_OPACITY.map((_, index) => outer + (index + 1) * FOG_GAP);
  drawBackground();
  const strokes = [];
  let lastDrawnRadius = 0;
  let emptyRun = 0;
  for (const radius of linearView ? [] : [...ringRadii, ...fogRadii]) {
    const hasNodes = occupied.has(radius);
    const unconnected = radius === outer;
    if (hasNodes) emptyRun = 0;
    const opacity = hasNodes && !unconnected ? 1 : EMPTY_RING_OPACITY[emptyRun++];
    if (opacity === undefined) continue;
    const className = unconnected ? "ring unconnected-ring" : radius > outer ? "ring fog-ring" : "ring";
    strokes.push(drawRing(radius, className, opacity));
    lastDrawnRadius = radius;
  }
  compass.replaceChildren(...(linearView ? [] : radialGuides(lastDrawnRadius)));

  edgeViews.clear();
  incidentViews.clear();
  shineAnims = [];
  $("#lines defs").querySelectorAll(".edge-gleam-gradient").forEach((node) => node.remove());
  const currentEdges = edgesFromArche(graph.current);
  const completed = new Set(visible.filter((node) => node.complete).map((node) => node.id));
  const locked = new Set(visible.filter((node) => taskBlocker(node)).map((node) => node.id));
  for (const edge of visibleEdges) {
    const [from, to, options] = edge;
    const shortcut = mapTopology.shortcuts.has(edge);
    const bothDone = completed.has(from) && completed.has(to);
    const intoLocked = locked.has(to) && !bothDone;
    const tone = bothDone || (locked.has(from) && completed.has(to)) ? " gray" : intoLocked ? " to-locked" : "";
    const path = svg("path", {
      class: `edge${shortcut ? " shortcut" : ""}${tone}`
    });
    strokes.push(path);
    let shine;
    let gleam;
    if (currentEdges.has(edge)) {
      const grad = makeShineGradient();
      grad.id = `edge-gleam-${shineAnims.length}`;
      $("#lines defs").append(grad);
      shine = svg("path", { class: "edge-shine", stroke: `url(#${grad.id})` });
      shine.dataset.from = currentEdges.get(edge);
      gleam = { grad };
      shineAnims.push(gleam);
      strokes.push(shine);
    }
    let label;
    if (options?.label) {
      label = svg("text", { class: "edge-label" });
      label.textContent = options.label;
      strokes.push(label);
    }
    edgeViews.set(edge, { path, label, shine, gleam });
    for (const id of [from, to]) {
      if (!incidentViews.has(id)) incidentViews.set(id, []);
      incidentViews.get(id).push(edge);
    }
    updateEdge(edge);
  }
  ensureShineLoop();
  lines.replaceChildren(...strokes);
  for (const [id, card] of cards) {
    positionCard(id);
    card.classList.toggle("selected", selected === id);
    card.classList.toggle("target", gesture?.target === id);
    card.querySelector(".node-body").setAttribute("aria-pressed", selected === id);
  }
}

function draw() {
  if (cameraDrawFrame !== undefined) {
    cancelAnimationFrame(cameraDrawFrame);
    cameraDrawFrame = undefined;
  }
  center = { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 };
  const tree = workspace.view === "tree";
  const zoom = tree ? camera.zoom : Math.min(
    viewport.clientWidth * .62 / Number(glow.getAttribute("rx")),
    viewport.clientHeight * .65 / Number(glow.getAttribute("ry"))
  );
  const x = center.x + (tree ? camera.x * zoom : 0);
  const y = center.y + (tree ? camera.y : -Number(glow.getAttribute("cy"))) * zoom;
  const transform = `translate3d(${x}px, ${y}px, 0) scale(${zoom})`;
  if (lastCameraTransform !== transform) {
    lastCameraTransform = transform;
    scene.style.transform = transform;
  }
  if (!tree) return;
  if (drawnZoom !== camera.zoom) {
    drawnZoom = camera.zoom;
    const percentage = String(Math.round(camera.zoom / ZOOM_UNIT * 1000) / 10);
    if (zoomEditStart === undefined) zoomLevel.value = percentage;
    mobileZoom.textContent = `${Math.round(camera.zoom / ZOOM_UNIT * 100)}%`;
    mobileZoom.title = `${percentage}% · center on arche at 100%`;
  }
  if (moving || decorationsZoom === camera.zoom) return;
  decorationsZoom = camera.zoom;
  scene.style.setProperty("--edge-label-size", `${10 / camera.zoom}px`);
  scene.style.setProperty("--edge-label-offset", `${-7 / camera.zoom}px`);
  scene.style.setProperty("--edge-label-outline", `${4 / camera.zoom}px`);
}

function scheduleCameraDraw() {
  if (cameraDrawFrame !== undefined) return;
  cameraDrawFrame = requestAnimationFrame(() => {
    cameraDrawFrame = undefined;
    draw();
  });
}

function beginMotion() {
  clearTimeout(motionTimeout);
  if (moving) return;
  moving = true;
  viewport.classList.add("moving");
}

function endMotion() {
  clearTimeout(motionTimeout);
  moving = false;
  viewport.classList.remove("moving");
  draw();
}

function updateConnectionPreview() {
  if (!gesture || gesture.mode !== "connect" || !gesture.moved || !cards.has(gesture.id)) {
    connectionPreview.setAttribute("d", "");
    return;
  }
  const point = project(geometry.get(gesture.id));
  const x = (gesture.x - center.x) / camera.zoom - camera.x;
  const y = (gesture.y - center.y) / camera.zoom - camera.y;
  connectionPreview.setAttribute("d", `M ${point.x + cardBox(gesture.id).width / 2} ${point.y} L ${x} ${y}`);
}

function fitCamera() {
  if (linearView) {
    const points = visible.map((node) => geometry.get(node.id));
    const minX = Math.min(...points.map((p) => p.x)) - EVENT_WIDTH / 2 - 24;
    const maxX = Math.max(...points.map((p) => p.x)) + EVENT_WIDTH / 2 + 24;
    const minY = Math.min(...points.map((p) => p.y)) - EVENT_HEIGHT / 2 - 24;
    const maxY = Math.max(...points.map((p) => p.y)) + EVENT_HEIGHT / 2 + 24;
    const zoom = Math.min(1.2, viewport.clientWidth / (maxX - minX), viewport.clientHeight / (maxY - minY));
    return { x: -(minX + maxX) / 2, y: -(minY + maxY) / 2, zoom: Math.max(.04, zoom) };
  }
  const radius = ringRadii.at(-1);
  const minY = project({ x: 0, y: -radius }).y - EVENT_HEIGHT / 2;
  const maxY = project({ x: 0, y: radius }).y + EVENT_HEIGHT / 2;
  const maxX = radius / Math.sqrt(1 - (radius * depth) ** 2) + EVENT_WIDTH / 2 + 9;
  const zoom = Math.min(1.2, (viewport.clientWidth - 20) / (maxX * 2), (viewport.clientHeight - 18) / (maxY - minY));
  return { x: 0, y: -(minY + maxY) / 2, zoom: Math.max(.04, zoom) };
}

function focusCamera(id) {
  const point = project(geometry.get(id));
  return { x: -point.x, y: -point.y, zoom: ZOOM_UNIT };
}

function syncCamera() {
  if (fitted) camera = fitCamera();
  else if (following) camera = focusCamera(following);
  else if (home) camera = focusCamera(ROOT);
  home = false;
  draw();
}

function refresh() {
  anchor = mapAnchor();
  layout();
  refreshGraph();
  renderDrawer();
  syncCamera();
}

function enterInner(node) {
  if (!node || node.id === ROOT || diveLock) return;
  soundDive("in");
  dive("in", () => {
    const created = !node.inner;
    node.inner ??= { nodes: [], edges: [] };
    treePath.push(node.id);
    selected = null;
    selectedEdge = null;
    drawerMode = null;
    connectionSource = null;
    following = null;
    fitted = false;
    home = true;
    closeMapMenu();
    graph = node.inner;
    anchor = mapAnchor();
    if (created) changed();
    updateView();
    refresh();
  });
}

function leaveView() {
  if (!insideTree() || diveLock) return;
  soundDive("out");
  dive("out", () => {
    const id = treePath.pop() ?? null;
    graph = insideTree() ? parentOfView().inner : displayedGraph();
    selected = id;
    selectedEdge = null;
    drawerMode = id ? "node" : null;
    connectionSource = null;
    following = id;
    fitted = false;
    home = !id;
    anchor = mapAnchor();
    updateView();
    refresh();
  });
}

function choose(id) {
  const node = getNode(id);
  if (!node) return;
  const hiddenEvent = isHiddenFromMap(node);
  if (!hiddenEvent) revealBranch(id);
  selected = id;
  selectedEdge = null;
  drawerMode = "node";
  following = hiddenEvent ? null : id;
  if (!hiddenEvent) fitted = false;
  refresh();
}

function closeDrawer() {
  const wasSelected = selected;
  const returnToOverview = drawerMode === "node";
  selectedEdge = null;
  selected = null;
  drawerMode = null;
  if (returnToOverview) {
    following = null;
    fitted = false;
    home = true;
  }
  refresh();
  (cards.get(wasSelected)?.querySelector(".node-body") ?? $("#details-button")).focus({ preventScroll: true });
}

function addEdge(from, to) {
  if (from === to || !getNode(from) || !getNode(to)) return;
  connectionSource = null;
  if (graph.edges.some(([a, b]) => a === from && b === to)) {
    refresh();
    toast("That connection already exists.");
    return;
  }
  graph.edges.push([from, to]);
  changed();
  refresh();
  toast(`Connected ${getNode(from).title} → ${getNode(to).title}`);
}

function removeEdge(edge) {
  graph.edges = graph.edges.filter((other) => other !== edge);
  changed();
  refresh();
  toast("Connection removed.");
}

function cancelConnection() {
  connectionSource = null;
  refreshGraph();
  draw();
}

function setComplete(node, complete) {
  if (node.id === ROOT || !!node.complete === complete || (complete && taskBlocker(node))) return;
  if (complete && node.recurring) {
    node.completionCount = Math.min(Number.MAX_SAFE_INTEGER, (node.completionCount ?? 0) + 1);
  }
  const at = Date.now();
  (node.completions ??= []).push({ at: Math.max(at, node.completions?.at(-1)?.at ?? at), complete });
  node.complete = complete;
  if (complete) {
    soundComplete();
    stopTimer(node, at);
    if (graph.current === node.id) graph.current = null;
  }
  changed();
  refresh();
  toast(complete ? "Event completed." : "Event restored.");
}

function drawerHeading(_label, title) {
  const heading = element("div", "drawer-heading");
  const close = button("×", "close", closeDrawer);
  close.setAttribute("aria-label", "Close details");
  heading.append(element("h2", "", title), close);
  return heading;
}

function toggleEventVisibility(node) {
  if (isHiddenFromMap(node)) {
    if (graph.hideCompleted && node.complete) node.mapVisibility = "visible";
    else delete node.mapVisibility;
  } else {
    node.mapVisibility = "hidden";
  }
  save();
  choose(node.id);
  drawer.querySelector(".event-visibility")?.focus({ preventScroll: true });
}

function renderHiddenEvents() {
  const hidden = graph.nodes.filter(isHiddenFromMap);
  if (!hidden.length) return;
  const section = element("section", "drawer-section hidden-events");
  for (const node of hidden) {
    const row = element("div", "connection-row");
    row.append(button(node.title, "text-button", () => choose(node.id)));
    section.append(row);
  }
  drawer.append(section);
}

const drawerFolds = { time: true, connections: true };
function drawerFold(title, key) {
  const section = element("section", "drawer-section");
  const open = drawerFolds[key] !== false;
  const heading = button("", "drawer-subhead");
  heading.setAttribute("aria-expanded", String(open));
  const mark = element("span", "drawer-subhead-mark");
  mark.setAttribute("aria-hidden", "true");
  heading.append(element("span", "", title), mark);
  const body = element("div", "drawer-fold");
  body.hidden = !open;
  heading.addEventListener("click", () => {
    drawerFolds[key] = drawerFolds[key] === false;
    const expanded = drawerFolds[key];
    heading.setAttribute("aria-expanded", String(expanded));
    body.hidden = !expanded;
  });
  section.append(heading, body);
  return { section, body };
}

let drawerGeneration = 0;
function settleDrawer(open) {
  if (open) {
    const generation = ++drawerGeneration;
    drawer.hidden = false;
    if (drawer.classList.contains("open")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawer.classList.add("open");
      return;
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (generation === drawerGeneration && drawerMode) drawer.classList.add("open");
    }));
    return;
  }
  const generation = ++drawerGeneration;
  if (drawer.hidden) return;
  drawer.classList.remove("open");
  const hide = () => {
    if (generation !== drawerGeneration) return;
    drawer.hidden = true;
    drawer.replaceChildren();
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    hide();
    return;
  }
  drawer.addEventListener("transitionend", (event) => {
    if (event.target !== drawer || event.propertyName !== "transform") return;
    hide();
  }, { once: true });
}

function renderDrawer() {
  if (!drawerMode) {
    settleDrawer(false);
    return;
  }
  drawer.replaceChildren();
  try {
  if (drawerMode === "edge") {
    renderEdgeDrawer(selectedEdge);
    return;
  }
  if (drawerMode === "details") {
    const finance = element("section", "finance-details");
    drawer.append(drawerHeading("", "Details"), finance);
    renderFinancialDetails(finance);
    renderHiddenEvents();
    return;
  }

  const node = getNode(selected);
  const blocker = taskBlocker(node);
  drawer.append(drawerHeading(node.id === ROOT ? "MAP CENTER" : node.complete ? "COMPLETED" : blocker ? "LOCKED EVENT" : "", node.title));
  if (node.createdAt !== undefined) {
    drawer.append(element("p", "event-date", (node.id === ROOT ? originDateLabel : dateLabel).format(node.createdAt)));
  }
  const outline = outlineItems(node);
  if (outline?.length) drawer.append(outlineList(outline, node));
  else if (node.description && !parseList(node.description)) drawer.append(element("p", "", node.description));
  const progress = node.id === ROOT ? null : innerProgress(node);
  if (progress?.total) drawer.append(element("p", "inner-summary", `${progress.done} of ${progress.total} inside complete`));
  if (node.recurring) {
    const count = node.completionCount ?? 0;
    drawer.append(element("p", "recurring-summary", `Recurring · ${count} ${count === 1 ? "completion" : "completions"}`));
  }
  if (blocker) {
    const requirement = blocker.recurring ? " at least once" : "";
    drawer.append(element("p", "locked-message", `Complete “${blocker.title}”${requirement} before starting this event.`));
  }
  const actions = element("div", "drawer-actions");
  actions.append(
    iconButton("edit", "Edit event", () => openForm(node)),
    iconButton("plus", "Add connected event", () => openForm(null, node.id))
  );
  if (node.id !== ROOT) {
    if (node.complete) actions.append(iconButton("restore", "Restore event", () => setComplete(node, false)));
    const hidden = isHiddenFromMap(node);
    const visibility = iconButton(hidden ? "eyeOff" : "eye", hidden ? "Show event on map" : "Hide event from map",
      () => toggleEventVisibility(node), "quiet event-visibility");
    visibility.setAttribute("aria-pressed", !!hidden);
    actions.append(visibility, iconButton("delete", "Delete event", () => requestDelete(node), "quiet danger"));
  }
  drawer.append(actions);
  if (node.id !== ROOT) {
    const treeButton = iconButton("tree", "Open inner tree", () => enterInner(node), "tree-circle");
    if (!node.complete) {
      const current = graph.current === node.id;
      const running = activeTimer();
      const row = element("div", "current-row");
      const complete = iconButton("complete", "Complete event", () => setComplete(node, true), "complete-circle");
      complete.disabled = !!blocker;
      const currentButton = button(node.startedAt ? "Current · timer running" : current ? "Clear current" : "Set as current", "button primary current-control", () => setCurrent(node));
      currentButton.setAttribute("aria-pressed", current);
      currentButton.disabled = !!running || !!blocker;
      if (running && !node.startedAt) currentButton.title = `Pause the timer on ${running.title} to change the current event.`;
      row.append(complete, currentButton, treeButton);
      drawer.append(row);
    } else {
      const row = element("div", "current-row");
      row.append(treeButton);
      drawer.append(row);
    }
  }
  if (node.id !== ROOT) {
    const time = drawerFold("Time", "time");
    renderTime(node, blocker, time.body);
    drawer.append(time.section);
    renderCompletionHistory(node);
  }

  const connections = drawerFold("Connections", "connections");
  const section = connections.body;
  const incident = graph.edges.filter(([from, to]) => from === node.id || to === node.id);
  for (const edge of incident) {
    const [from, to] = edge;
    const other = getNode(from === node.id ? to : from);
    const row = element("div", "connection-row");
    const label = `${from === node.id ? "→" : "←"} ${other.title}${other.complete ? " (completed)" : ""}`;
    const details = element("div");
    details.append(button(label, "text-button", () => choose(other.id)));
    if (edge[2]?.label) details.append(element("small", "connection-label", edge[2].label));
    const remove = button("×", "close", () => removeEdge(edge));
    const removeLabel = `Remove connection with ${other.title}`;
    remove.title = removeLabel;
    remove.setAttribute("aria-label", removeLabel);
    row.append(details, remove);
    section.append(row);
  }
  if (!incident.length) section.append(element("p", "", "No connections yet."));
  const targets = [anchor, ...graph.nodes].filter((target) => target.id !== node.id && !incident.some(([from, to]) => from === node.id && to === target.id));
  if (targets.length) {
    const controls = element("div", "connection-form");
    const select = element("select");
    select.setAttribute("aria-label", "Outgoing connection target");
    select.append(...targets.map((target) => new Option(target.title, target.id)));
    const field = element("div", "line-field");
    field.append(select);
    controls.append(field, iconButton("connect", "Connect", () => addEdge(node.id, select.value)));
    section.append(controls);
  }
  drawer.append(connections.section);
  } finally {
    settleDrawer(true);
  }
}

function openEditor({ title, content, submit = "Save changes", action, variant = "" }) {
  editDialog.dataset.variant = variant;
  $("#edit-title").textContent = title;
  $("#edit-fields").replaceChildren(...content);
  $("#edit-submit").textContent = submit;
  editForm.onsubmit = (event) => {
    event.preventDefault();
    if (action() !== false) editDialog.close();
  };
  const titleEl = $("#edit-title");
  titleEl.tabIndex = -1;
  editDialog.showModal();
  titleEl.focus({ preventScroll: true });
}

for (const id of ["#edit-cancel", "#edit-close"]) {
  $(id).addEventListener("click", () => editDialog.close());
}

const lineWatched = new WeakSet();
function lineFilled(control) {
  control.toggleAttribute("data-filled", control.value !== "");
}
function watchLineField(control) {
  if (!control || control.type === "checkbox" || control.classList.contains("tap-probe")) return;
  if (!lineWatched.has(control)) {
    lineWatched.add(control);
    control.addEventListener("input", () => lineFilled(control));
    control.addEventListener("change", () => lineFilled(control));
  }
  lineFilled(control);
}
function syncLineFields(root) {
  for (const control of root.querySelectorAll("input, textarea, select")) lineFilled(control);
}
function labelField(title, control) {
  const label = element("label", "line-field");
  if (!control.getAttribute("aria-label")) control.setAttribute("aria-label", title);
  const dated = control.type === "date" || control.type === "datetime-local";
  if (!dated && control.tagName !== "SELECT" && "placeholder" in control && !control.placeholder) control.placeholder = title;
  watchLineField(control);
  label.append(element("span", "line-caption", title), control);
  return label;
}

function chooseEdge(edge) {
  if (!graph.edges.includes(edge)) return;
  selected = null;
  selectedEdge = edge;
  drawerMode = "edge";
  following = null;
  refresh();
  drawer.querySelector("select")?.focus({ preventScroll: true });
}

function renderEdgeDrawer(edge) {
  const [from, to, options] = edge;
  drawer.append(drawerHeading("", "Edit dependencies"));
  const source = element("select");
  const target = element("select");
  for (const node of [anchor, ...graph.nodes]) {
    const title = node.title + (node.complete ? " (completed)" : "");
    source.append(new Option(title, node.id));
    target.append(new Option(title, node.id));
  }
  source.value = from;
  target.value = to;
  const label = element("input");
  label.value = options?.label ?? "";
  label.maxLength = 48;
  label.placeholder = "Optional";
  const reverse = button("Reverse direction", "button quiet", () => {
    [source.value, target.value] = [target.value, source.value];
  });
  const apply = button("Save dependency", "button primary", () => {
    if (source.value === target.value) {
      toast("Choose two different events.");
      return;
    }
    if (graph.edges.some((other) => other !== edge && other[0] === source.value && other[1] === target.value)) {
      toast("That connection already exists.");
      return;
    }
    const metadata = { label: label.value.trim() };
    edge.splice(0, edge.length, source.value, target.value, metadata);
    changed();
    refresh();
    toast("Connection saved.");
  });
  const remove = button("Delete dependency", "button quiet danger", () => removeEdge(edge));
  const actions = element("div", "drawer-actions");
  actions.append(apply, reverse, remove);
  drawer.append(
    labelField("From", source), labelField("To", target),
    labelField("Label", label), actions
  );
}

function bypassTask(id) {
  const incoming = [];
  const outgoing = [];
  const kept = [];
  for (const edge of graph.edges) {
    const [from, to] = edge;
    if (to === id) incoming.push(from);
    else if (from === id) outgoing.push(to);
    else kept.push(edge);
  }
  const existing = new Set(kept.map(([from, to]) => JSON.stringify([from, to])));
  for (const from of incoming) {
    for (const to of outgoing) {
      if (from === to) continue;
      const key = JSON.stringify([from, to]);
      if (existing.has(key)) continue;
      kept.push([from, to]);
      existing.add(key);
    }
  }
  graph.edges = kept;
}

function requestDelete(node) {
  openEditor({
    heading: "EVENT MAP",
    title: "Delete event?",
    content: [element("p", "", `“${node.title}” and its time log will be removed.${innerNodes(node).length ? " Its inner tree is removed with it." : ""} Any events feeding into it will connect directly to its next events.`)],
    submit: "Delete event",
    action: () => {
      graph.nodes = graph.nodes.filter((item) => item !== node);
      bypassTask(node.id);
      if (graph.current === node.id) graph.current = null;
      selected = null;
      following = null;
      drawerMode = null;
      fitted = false;
      home = true;
      changed();
      refresh();
      toast("Event deleted.");
    }
  });
}

function taskBlocker(node, incoming = adjacency(graph.edges.map(([from, to]) => [to, from]), true)) {
  if (!node || node.id === ROOT || node.complete) return null;
  const visited = new Set([ROOT, node.id]);
  const queue = [node.id];
  for (const id of queue) {
    for (const { to } of incoming.get(id) ?? []) {
      if (visited.has(to)) continue;
      visited.add(to);
      const prior = getNode(to);
      if (!prior) continue;
      const fulfilled = prior.recurring ? (prior.completionCount ?? 0) > 0 : prior.complete;
      if (!fulfilled) return prior;
      queue.push(to);
    }
  }
  return null;
}

function enforceTaskLocks() {
  let adjusted = false;
  const now = Date.now();
  for (const { tree } of workspace.graphs) {
    walkTrees(tree, (host) => {
      for (const node of host.nodes) {
        if (!node.startedAt && host.current !== node.id) continue;
        if (!nodeBlocker(host, node)) continue;
        stopTimer(node, now);
        if (host.current === node.id) host.current = null;
        adjusted = true;
      }
    });
  }
  return adjusted;
}

function activeTimer() {
  return graph.nodes.find((node) => node.startedAt && !node.complete);
}

function setCurrent(node) {
  if (activeTimer() || node.complete || taskBlocker(node)) return;
  const on = graph.current !== node.id;
  graph.current = on ? node.id : null;
  if (on) soundCurrent();
  else soundClear();
  changed();
  refresh();
}

function timeOverlap(from, to) {
  return Math.max(0, Math.min(to, dateRange?.end ?? Infinity) - Math.max(from, dateRange?.start ?? -Infinity));
}

function timeEntryDuration(entry) {
  if (!dateRange) return entry.ms;
  if (entry.timed) return timeOverlap(entry.at, entry.at + entry.ms);
  return entry.at >= dateRange.start && entry.at < dateRange.end ? entry.ms : 0;
}

function timeTotal(node, now = Date.now()) {
  const logged = (node.logs ?? []).reduce((total, entry) => total + timeEntryDuration(entry), 0);
  return logged + (node.startedAt ? timeOverlap(node.startedAt, now) : 0);
}

function rolledTime(node, now = Date.now(), seen = new Set()) {
  if (!node || seen.has(node)) return 0;
  seen.add(node);
  return timeTotal(node, now) + innerNodes(node).reduce((sum, child) => sum + rolledTime(child, now, seen), 0);
}

function runningNode() {
  let found = null;
  eachNode((node) => {
    if (node.startedAt && !node.complete) found = node;
  });
  return found;
}

function ownBilledTime(node, now = Date.now()) {
  const at = node.startedAt
    ? node.startedAt + Math.floor(Math.max(0, now - node.startedAt) / 60000) * 60000
    : now;
  return timeTotal(node, at);
}

function billedTime(node, now = Date.now(), seen = new Set()) {
  if (!node || seen.has(node)) return 0;
  seen.add(node);
  return ownBilledTime(node, now) + innerNodes(node).reduce((sum, child) => sum + billedTime(child, now, seen), 0);
}

function subtreeGainCents(node, seen = new Set()) {
  if (!node || seen.has(node)) return 0;
  seen.add(node);
  return completionValue(node, "gainCents") + innerNodes(node).reduce((sum, child) => sum + subtreeGainCents(child, seen), 0);
}

function subtreeIncomeCents(node, now = Date.now(), seen = new Set()) {
  if (!node || seen.has(node)) return 0;
  seen.add(node);
  if (node.hourlyRateCents > 0) {
    const gains = completionValue(node, "gainCents") + innerNodes(node).reduce((sum, child) => sum + subtreeGainCents(child), 0);
    return gains + Math.round(node.hourlyRateCents * billedTime(node, now) / 3600000);
  }
  return completionValue(node, "gainCents") + innerNodes(node).reduce((sum, child) => sum + subtreeIncomeCents(child, now, seen), 0);
}

function subtreeNetCents(node, now = Date.now()) {
  return subtreeIncomeCents(node, now) - foldInner(node, (item) => completionValue(item, "costCents"));
}

function withoutDateRange(compute) {
  const saved = dateRange;
  dateRange = null;
  try { return compute(); }
  finally { dateRange = saved; }
}

function viewPayRateCents() {
  if (!insideTree()) return 0;
  let tree = displayedGraph();
  for (const id of treePath) {
    const parent = tree.nodes.find((node) => node.id === id);
    if (!parent) return 0;
    if (parent.hourlyRateCents > 0) return parent.hourlyRateCents;
    if (!parent.inner) return 0;
    tree = parent.inner;
  }
  return 0;
}

function cardIncomeCents(node, now = Date.now()) {
  if (!(insideTree() && node?.id !== ROOT)) return subtreeIncomeCents(node, now);
  const rate = viewPayRateCents();
  return withoutDateRange(() => {
    if (!(rate > 0)) return subtreeIncomeCents(node, now);
    return Math.round(rate * billedTime(node, now) / 3600000);
  });
}

function earnedCents(node, now = Date.now()) {
  if (!(node.hourlyRateCents > 0)) return 0;
  return Math.round(node.hourlyRateCents * ownBilledTime(node, now) / 3600000);
}

function signedMoney(cents) {
  return `${cents > 0 ? "+" : ""}${USD.format(cents / 100)}`;
}

function eventIncomeCents(node, now) {
  return earnedCents(node, now) + completionValue(node, "gainCents");
}

function completionValue(node, key) {
  if (!node[key]) return 0;
  const completed = (node.completions ?? []).filter((entry) => entry.complete);
  if (!completed.length) return !dateRange && node.complete ? node[key] : 0;
  const awards = node.recurring ? completed : completed.slice(0, 1);
  const count = dateRange ? awards.filter(({ at }) => at >= dateRange.start && at < dateRange.end).length : awards.length;
  return node[key] * count;
}

function eventNetCents(node, now) {
  return eventIncomeCents(node, now) - completionValue(node, "costCents");
}

function updateMapSummary(now = Date.now()) {
  const scope = insideTree() ? graph.nodes : displayedGraph().nodes;
  const net = scope.reduce((sum, node) => sum + (insideTree() ? cardIncomeCents(node, now) : subtreeNetCents(node, now)), 0);
  const display = net ? signedMoney(net) : "$0";
  if (gainsTotal.textContent !== display) {
    gainsTotal.textContent = display;
    gainsTotal.classList.toggle("money-positive", net > 0);
    gainsTotal.classList.toggle("money-negative", net < 0);
  }
  const running = graph.nodes.find((node) => node.startedAt && !node.complete);
  const current = workspace.view !== "tree" ? null : running ?? graph.nodes.find((node) => node.id === graph.current && !node.complete);
  const label = current?.title ?? "";
  currentEventId = current?.id ?? null;
  if (currentEventName.textContent !== label) {
    currentEventName.textContent = label;
    currentEventLabel.title = label ? `Current event: ${label}` : "";
  }
  currentEventLabel.hidden = !current;
  fitCurrentPill();
}

function fitCurrentPill() {
  const width = $("#header-actions").getBoundingClientRect().width;
  currentEventLabel.style.minWidth = width > 0 ? `${Math.ceil(width)}px` : "";
}
currentEventLabel.addEventListener("click", () => {
  if (currentEventId != null) choose(currentEventId);
});

function writeEarnings(node, amount, now) {
  const cents = cardIncomeCents(node, now);
  const display = signedMoney(cents);
  if (amount.textContent === display) return;
  amount.textContent = display;
  amount.classList.toggle("money-positive", cents > 0);
  amount.title = `Earned ${display}`;
}

function netAmount(cents) {
  const amount = element("strong", "money-amount", signedMoney(cents));
  amount.classList.toggle("money-positive", cents > 0);
  amount.classList.toggle("money-negative", cents < 0);
  return amount;
}

function renderFinancialDetails(section, now = Date.now()) {
  const entries = displayedGraph().nodes.map((node) => ({
    node,
    net: subtreeNetCents(node, now)
  })).filter(({ net }) => net !== 0);
  const total = entries.reduce((sum, { net }) => sum + net, 0);
  const summary = element("div", "finance-total");
  summary.append(element("span", "", "Net total"), netAmount(total));
  const list = element("div", "finance-list");
  for (const { node, net } of entries) {
    const row = element("div", "finance-row");
    row.append(button(node.title, "text-button", () => {
      if (insideTree()) {
        treePath = [];
        graph = displayedGraph();
      }
      choose(node.id);
    }), netAmount(net));
    list.append(row);
  }
  if (!entries.length) list.append(element("p", "", "No events with a net gain or loss yet."));
  section.dataset.liveEarnings = liveEarningsKey(now);
  section.replaceChildren(summary, list);
}

function updateCardEarnings(node, now) {
  const amount = cards.get(node.id)?.querySelector(".node-earnings");
  if (amount) writeEarnings(node, amount, now);
}

function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((unit) => String(unit).padStart(2, "0")).join(":");
}

function stopTimer(node, now = Date.now()) {
  if (!node.startedAt) return;
  const ms = Math.max(0, now - node.startedAt);
  if (ms) (node.logs ??= []).push({ at: node.startedAt, ms, note: "", timed: true });
  delete node.startedAt;
}

function restoreRunningTimer() {
  const running = [];
  eachNode((node, host) => { if (node.startedAt) running.push({ node, host }); });
  if (!running.length) return;
  const newest = running.reduce((latest, item) => {
    if (item.node.complete) return latest;
    return !latest || item.node.startedAt > latest.node.startedAt ? item : latest;
  }, null);
  if (running.length === 1 && newest && newest.host.current === newest.node.id) return;
  const now = Date.now();
  for (const item of running) {
    if (item !== newest) stopTimer(item.node, now);
  }
  if (newest) newest.host.current = newest.node.id;
  save();
}

function toggleTimer(node) {
  if (node.complete || (!node.startedAt && taskBlocker(node))) return;
  const now = Date.now();
  if (node.startedAt) stopTimer(node, now);
  else {
    eachNode((running) => stopTimer(running, now));
    node.startedAt = now;
    graph.current = node.id;
  }
  changed();
  refreshGraph();
  renderDrawer();
  draw();
  drawer.querySelector(".timer-toggle")?.focus({ preventScroll: true });
}

function syncTimerTicker() {
  if (runningNode()) {
    if (timerTicker === undefined) timerTicker = setInterval(updateTimerDisplay, 250);
  } else if (timerTicker !== undefined) {
    clearInterval(timerTicker);
    timerTicker = undefined;
  }
}

function liveEarningsKey(now) {
  return displayedGraph().nodes.map((node) => subtreeIncomeCents(node, now)).join(",");
}

function paintTrackedTime(now = Date.now()) {
  const clock = drawer.querySelector(".timer-clock");
  const selectedNode = selected && selected !== ROOT ? getNode(selected) : null;
  if (clock && selectedNode) {
    const text = formatTime(rolledTime(selectedNode, now));
    if (clock.textContent !== text) clock.textContent = text;
  }
}

function updateTimerDisplay() {
  const node = runningNode();
  if (!node) return;
  const now = Date.now();
  updateMapSummary(now);
  for (const id of cards.keys()) {
    const host = getNode(id);
    if (host) updateCardEarnings(host, now);
  }
  paintTrackedTime(now);
  const finance = drawerMode === "details" ? drawer.querySelector(".finance-details") : null;
  if (finance && finance.dataset.liveEarnings !== liveEarningsKey(now)) renderFinancialDetails(finance, now);
}

function editLog(node, entry) {
  const duration = element("input");
  duration.placeholder = "2h4m12s";
  duration.inputMode = "text";
  duration.value = entry ? formatTime(entry.ms) : "";
  duration.required = true;
  duration.addEventListener("input", () => duration.setCustomValidity(""));
  const note = element("input");
  note.maxLength = 160;
  note.value = entry?.note ?? "";
  const date = datedInput(entry?.at ?? Date.now());
  openEditor({
    heading: "TIME LOG", variant: "time-log",
    title: entry ? "Edit entry" : "Log time",
    content: [labelField("Date and time", date), labelField("Duration", duration), labelField("Note", note)],
    action: () => {
      const ms = entry && duration.value === formatTime(entry.ms) ? entry.ms : parseDuration(duration.value);
      if (!ms) {
        duration.setCustomValidity("Enter a duration like 2h4m12s or 00:25:00.");
        duration.reportValidity();
        return false;
      }
      const at = editedTimestamp(date, entry?.at);
      if (at === null) return false;
      if (entry) Object.assign(entry, { at, ms, note: note.value.trim() });
      else (node.logs ??= []).push({ at, ms, note: note.value.trim() });
      changed();
      updateCardEarnings(node);
      updateMapSummary();
      renderDrawer();
    }
  });
}

function renderTime(node, blocker, section) {
  const controls = element("div", "timer-controls");
  const clock = element("output", "timer-clock", formatTime(rolledTime(node)));
  clock.setAttribute("aria-live", "off");
  controls.append(clock);
  if (!node.complete) {
    const timer = iconButton(node.startedAt ? "pause" : "play", node.startedAt ? "Pause timer" : "Play timer", () => toggleTimer(node), "timer-toggle");
    timer.disabled = !!blocker;
    controls.append(timer);
  }
  controls.append(gleamButton("Log time", () => editLog(node), "log-time"));
  section.append(controls);
  const ancestorRate = insideTree() && node.id !== ROOT ? viewPayRateCents() : 0;
  const payRate = ancestorRate > 0 ? ancestorRate : (node.hourlyRateCents || 0);
  if (payRate > 0) section.append(element("p", "money-detail", `Hourly rate ${USD.format(payRate / 100)}`));
  if (node.costCents > 0) section.append(element("p", "money-detail", `Cost ${USD.format(node.costCents / 100)}`));
  if (node.gainCents > 0) section.append(element("p", "money-detail", `Gain on completion ${USD.format(node.gainCents / 100)}`));
  if (node.startedAt) section.append(element("div", "timer-running", "Timer running"));
  const inside = rolledTime(node) - timeTotal(node);
  if (inside > 0) {
    const insideMs = insideTree() && node.id !== ROOT
      ? withoutDateRange(() => billedTime(node) - ownBilledTime(node))
      : billedTime(node) - ownBilledTime(node);
    const paid = payRate > 0 ? ` · ${signedMoney(Math.round(payRate * insideMs / 3600000))}` : "";
    section.append(element("p", "money-detail", `${formatTime(inside)} from inside${paid}`));
  }
  const logs = node.logs ?? [];
  for (const entry of [...logs].sort((a, b) => b.at - a.at)) {
    const row = element("div", "log-row");
    const details = element("div");
    details.append(element("strong", "", formatTime(entry.ms)));
    const date = logDateLabel.format(entry.at);
    details.append(element("small", "", date));
    if (entry.note) details.append(element("small", "", entry.note));
    const edit = iconButton("edit", `Edit time entry for ${date}`, () => editLog(node, entry));
    const remove = button("×", "close", () => {
      node.logs = logs.filter((item) => item !== entry);
      changed();
      updateCardEarnings(node);
      updateMapSummary();
      renderDrawer();
    });
    remove.setAttribute("aria-label", `Remove time entry for ${date}`);
    row.append(details, edit, remove);
    section.append(row);
  }
}

function datedInput(at) {
  const field = element("input");
  field.type = "datetime-local";
  field.required = true;
  field.value = dateTimeValue(at);
  field.addEventListener("input", () => field.setCustomValidity(""));
  return field;
}

function editedTimestamp(field, previous) {
  if (previous !== undefined && field.value === dateTimeValue(previous)) return previous;
  const at = +new Date(field.value);
  if (validTimestamp(at) && field.value && dateTimeValue(at) === field.value) return at;
  field.setCustomValidity("Enter a valid date and time.");
  field.reportValidity();
  return null;
}

function editCompletionDate(node, entry) {
  const date = datedInput(entry?.at ?? Date.now());
  openEditor({
    heading: "COMPLETION HISTORY",
    title: entry ? "Edit status date" : "Set completion date",
    content: [labelField("Date and time", date)],
    action: () => {
      const at = editedTimestamp(date, entry?.at);
      if (at === null) return false;
      const history = node.completions ?? [];
      if (at > Date.now() || (node.createdAt !== undefined && eventDate(at) < eventDate(node.createdAt))) {
        date.setCustomValidity("Choose a date from the event date through today.");
      } else if (entry) {
        const index = history.indexOf(entry);
        if ((index > 0 && at < history[index - 1].at) ||
            (index + 1 < history.length && at > history[index + 1].at)) {
          date.setCustomValidity("Keep this change between the previous and next status changes.");
        }
      }
      if (!date.reportValidity()) return false;
      if (entry) entry.at = at;
      else (node.completions ??= []).push({ at, complete: true });
      save();
      refresh();
    }
  });
}

function renderCompletionHistory(node) {
  const section = element("section", "drawer-section completion-history");
  const entries = node.completions ?? [];
  if (!entries.length) {
    const unknown = node.undatedCompletion || (node.complete && !node.completions?.length);
    section.append(element("p", "money-detail", unknown ? "Completion date unknown" : "No status changes recorded."));
    if (unknown) section.append(button("Set completion date", "text-button", () => editCompletionDate(node)));
  }
  for (const entry of [...entries].reverse()) {
    const row = element("div", "log-row");
    const details = element("div");
    details.append(element("strong", "", entry.complete ? "Completed" : "Reopened"),
      element("small", "", logDateLabel.format(entry.at)));
    row.append(details);
    row.append(button("Edit date", "text-button", () => editCompletionDate(node, entry)));
    section.append(row);
  }
  drawer.append(section);
}

function listLine(line) {
  const match = line.match(/^(\s*)(?:[-*•]|\d+[.)])\s*(.*)$/);
  if (!match) return null;
  return { indent: match[1].replace(/\t/g, "  "), rest: match[2] };
}

function parseList(text) {
  const items = [];
  const stack = [{ depth: -1, children: items }];
  for (const raw of String(text ?? "").split("\n")) {
    if (!raw.trim()) continue;
    const parts = listLine(raw);
    if (!parts) return null;
    const title = parts.rest.trim();
    if (!title) continue;
    if (title.length > 80) return null;
    const depth = parts.indent.length;
    while (stack.length > 1 && stack.at(-1).depth >= depth) stack.pop();
    const item = { title, depth, children: [] };
    stack.at(-1).children.push(item);
    stack.push(item);
  }
  return items;
}

function formatList(items, depth = 0) {
  return items.map((item) => {
    const line = `${"  ".repeat(depth)}- ${item.title}`;
    return item.children.length ? `${line}\n${formatList(item.children, depth + 1)}` : line;
  }).join("\n");
}

function normalizeList(value, caret) {
  const lines = String(value ?? "").split("\n");
  const active = String(value ?? "").slice(0, caret).split("\n").length - 1;
  return lines.map((line, index) => {
    if (!line.trim()) return "";
    const parts = listLine(line);
    if (parts) {
      if (!parts.rest.trim()) return index === active ? `${parts.indent}- ` : "";
      return `${parts.indent}- ${parts.rest}`;
    }
    const indent = (line.match(/^\s*/) ?? [""])[0].replace(/\t/g, "  ");
    return `${indent}- ${line.trim()}`;
  }).join("\n");
}

function mapListCaret(before, after, index) {
  const oldLines = before.split("\n");
  const newLines = after.split("\n");
  let line = 0;
  let seen = 0;
  while (line < oldLines.length - 1 && seen + oldLines[line].length < index) {
    seen += oldLines[line].length + 1;
    line += 1;
  }
  const col = index - seen;
  const nextLength = newLines[line]?.length ?? 0;
  const nextCol = Math.max(0, Math.min(nextLength, col + nextLength - oldLines[line].length));
  let pos = 0;
  for (let i = 0; i < line; i += 1) pos += (newLines[i]?.length ?? 0) + 1;
  return pos + nextCol;
}

function listFromGraph(inner) {
  if (!inner?.nodes?.length) return "";
  const children = new Map();
  const nodes = new Map(inner.nodes.map((node) => [node.id, node]));
  for (const [from, to] of inner.edges ?? []) {
    if (!nodes.has(to)) continue;
    if (!children.has(from)) children.set(from, []);
    children.get(from).push(to);
  }
  const seen = new Set();
  const lines = [];
  const walk = (id, depth) => {
    for (const childId of children.get(id) ?? []) {
      if (seen.has(childId)) continue;
      seen.add(childId);
      lines.push(`${"  ".repeat(depth)}- ${nodes.get(childId).title}`);
      walk(childId, depth + 1);
    }
  };
  walk(ROOT, 0);
  for (const node of inner.nodes) {
    if (seen.has(node.id)) continue;
    seen.add(node.id);
    lines.push(`- ${node.title}`);
    walk(node.id, 1);
  }
  return lines.join("\n");
}

function applyList(node, items) {
  const inner = node.inner ?? { nodes: [], edges: [] };
  const byId = new Map((inner.nodes ?? []).map((item) => [item.id, item]));
  const childIds = new Map();
  const previousEdge = new Map();
  for (const edge of inner.edges ?? []) {
    const [from, to] = edge;
    if (!byId.has(to)) continue;
    if (!childIds.has(from)) childIds.set(from, []);
    childIds.get(from).push(to);
    previousEdge.set(`${from}\0${to}`, edge);
  }
  const used = new Set();
  const nodes = [];
  const edges = [];
  const claim = (parentId, list) => {
    for (const item of list) {
      const direct = (childIds.get(parentId) ?? []).find((id) => !used.has(id) && byId.get(id)?.title === item.title);
      const id = direct ?? [...byId.keys()].find((candidate) => !used.has(candidate) && byId.get(candidate)?.title === item.title);
      const child = id ? byId.get(id) : {
        id: crypto.randomUUID?.() ?? `node-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        title: item.title, description: "", createdAt: Date.now()
      };
      used.add(child.id);
      nodes.push(child);
      edges.push(previousEdge.get(`${parentId}\0${child.id}`) ?? [parentId, child.id]);
      claim(child.id, item.children);
    }
  };
  const stopTree = (item) => {
    stopTimer(item);
    for (const child of item.inner?.nodes ?? []) stopTree(child);
  };
  claim(ROOT, items);
  for (const old of inner.nodes ?? []) if (!used.has(old.id)) stopTree(old);
  inner.nodes = nodes;
  inner.edges = edges;
  if (inner.current && !used.has(inner.current)) inner.current = null;
  if (nodes.length || node.inner) node.inner = inner;
}

function outlineItems(node) {
  if (node.id === ROOT) return insideTree() ? parseList(listFromGraph(graph)) : null;
  if (node.inner?.nodes?.length) return parseList(listFromGraph(node.inner));
  return parseList(node.description);
}

function outlineList(items, owner, path = []) {
  const list = element("ul", path.length ? "" : "outline");
  items.forEach((item, index) => {
    const row = element("li");
    const line = element("span", "outline-line");
    line.append(element("span", "outline-title", item.title));
    const remove = button("", "close outline-remove", () => removeOutlineItem(owner, [...path, index]));
    const label = `Remove ${item.title}`;
    remove.title = label;
    remove.setAttribute("aria-label", label);
    line.append(remove);
    row.append(line);
    if (item.children.length) row.append(outlineList(item.children, owner, [...path, index]));
    list.append(row);
  });
  return list;
}

function removeOutlineItem(owner, path) {
  const items = outlineItems(owner);
  if (!items) return;
  let list = items;
  for (const index of path.slice(0, -1)) list = list[index]?.children;
  const item = list?.[path.at(-1)];
  if (!item) return;
  list.splice(path.at(-1), 1);
  const target = owner.id === ROOT ? parentOfView() : owner;
  if (!target) return;
  target.description = formatList(items);
  applyList(target, items);
  changed();
  refresh();
  toast(`Removed “${item.title}”.`);
}

function descriptionIsList(node) {
  return !node || node.id !== ROOT || insideTree();
}

function descriptionDraft(node) {
  if (!node) return "";
  if (node.id === ROOT) return insideTree() ? listFromGraph(graph) : (node.description ?? "");
  if (node.inner?.nodes?.length) return listFromGraph(node.inner);
  return parseList(node.description) ? node.description : "";
}

function openForm(node, from = selected ?? ROOT) {
  editing = node;
  form.reset();
  fields.title.setCustomValidity("");
  fields.title.value = node?.title ?? "";
  const listMode = descriptionIsList(node);
  fields.description.dataset.list = listMode ? "true" : "false";
  fields.description.placeholder = listMode ? "- Step\n  - A step inside it" : "What needs to happen?";
  fields.description.setCustomValidity("");
  fields.description.value = descriptionDraft(node);
  fields.eventDate.setCustomValidity("");
  fields.eventDate.required = node?.id !== ROOT;
  fields.eventDate.value = node?.createdAt !== undefined ? eventDate(node.createdAt) : node ? "" : eventDate(Date.now());
  $("#event-date-field").hidden = node?.id === ROOT;
  fields.recurring.checked = !!node?.recurring;
  $("#recurring-field").hidden = node?.id === ROOT;
  $("#task-money-fields").hidden = node?.id === ROOT;
  for (const [name, key] of Object.entries(MONEY_FIELDS)) {
    const field = fields[name];
    const cents = node?.[key];
    field.setCustomValidity("");
    field.value = cents === undefined ? "" : (cents / 100).toFixed(2);
  }
  const sources = [anchor, ...graph.nodes];
  fields.source.replaceChildren(new Option("No connection · outer ring", ""), ...sources.map((item) =>
    new Option(item.complete ? `${item.title} (completed)` : item.title, item.id)
  ));
  fields.source.value = sources.some((item) => item.id === from) ? from : ROOT;
  $("#connection-fields").hidden = !!node;
  $("#dialog-title").textContent = node ? "Edit event" : "New event";
  $("#submit-label").textContent = node ? "Save changes" : "Create Event";
  syncLineFields(form);
  dialog.showModal();
  fields.title.focus();
}

for (const field of [fields.title, fields.eventDate, fields.description, ...Object.keys(MONEY_FIELDS).map((name) => fields[name])]) {
  field.addEventListener("input", () => field.setCustomValidity(""));
}
for (const control of form.elements) watchLineField(control);

function replaceDescription(text, caret) {
  const field = fields.description;
  const before = field.value;
  if (text === before) return;
  field.value = text;
  const pos = mapListCaret(before, text, caret);
  field.setSelectionRange(pos, pos);
}

function descriptionLineRange() {
  const field = fields.description;
  const start = field.selectionStart;
  const lineStart = field.value.lastIndexOf("\n", start - 1) + 1;
  const breakAt = field.value.indexOf("\n", start);
  return { start, lineStart, lineEnd: breakAt === -1 ? field.value.length : breakAt };
}

fields.description.addEventListener("focus", () => {
  if (fields.description.dataset.list !== "true" || fields.description.value) return;
  fields.description.value = "- ";
  fields.description.setSelectionRange(2, 2);
  lineFilled(fields.description);
});
fields.description.addEventListener("blur", () => {
  if (fields.description.dataset.list !== "true") return;
  const items = parseList(fields.description.value);
  if (items && !items.length) {
    fields.description.value = "";
    lineFilled(fields.description);
  }
});
function removeListLine(field, lineStart) {
  const lines = field.value.split("\n");
  const index = field.value.slice(0, lineStart).split("\n").length - 1;
  const depth = listLine(lines[index] ?? "")?.indent.length ?? 0;
  let end = index + 1;
  while (end < lines.length) {
    if (!lines[end].trim()) break;
    const next = listLine(lines[end]);
    if (!next || next.indent.length <= depth) break;
    end += 1;
  }
  lines.splice(index, end - index);
  field.value = lines.join("\n");
  const caret = index === 0 ? 0 : lines.slice(0, index).join("\n").length;
  field.setSelectionRange(caret, caret);
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

fields.description.addEventListener("keydown", (event) => {
  if (fields.description.dataset.list !== "true") return;
  if (event.key === "Backspace" && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    const field = fields.description;
    if (field.selectionStart !== field.selectionEnd) return;
    const { start, lineStart } = descriptionLineRange();
    const line = field.value.slice(lineStart, field.value.indexOf("\n", start) === -1 ? field.value.length : field.value.indexOf("\n", start));
    const parts = listLine(line);
    if (!parts || parts.rest.trim() || start - lineStart > parts.indent.length + 2) return;
    event.preventDefault();
    removeListLine(field, lineStart);
    return;
  }
  if (event.key !== "Enter" && event.key !== "Tab") return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const current = descriptionLineRange();
  const currentLine = fields.description.value.slice(current.lineStart, current.lineEnd);
  if (event.key === "Tab" && event.shiftKey && !listLine(currentLine)?.indent) return;
  event.preventDefault();
  const field = fields.description;
  const { start, lineStart, lineEnd } = descriptionLineRange();
  const line = field.value.slice(lineStart, lineEnd);
  const parts = listLine(line) ?? { indent: (line.match(/^\s*/) ?? [""])[0], rest: line.trim() };
  if (event.key === "Enter") {
    const insert = `\n${parts.indent}- `;
    field.value = field.value.slice(0, start) + insert + field.value.slice(field.selectionEnd);
    const pos = start + insert.length;
    field.setSelectionRange(pos, pos);
  } else {
    const indent = event.shiftKey ? parts.indent.replace(/^ {1,2}/, "") : `  ${parts.indent}`;
    const rest = parts.rest.trim() ? parts.rest : "";
    const next = `${indent}- ${rest}`;
    field.value = field.value.slice(0, lineStart) + next + field.value.slice(lineEnd);
    const pos = Math.min(lineStart + next.length, lineStart + Math.max(indent.length + 2, start - lineStart + (next.length - line.length)));
    field.setSelectionRange(pos, pos);
  }
  field.dispatchEvent(new Event("input", { bubbles: true }));
});
fields.description.addEventListener("input", () => {
  if (fields.description.dataset.list !== "true" || fields.description.dataset.composing === "true") return;
  const before = fields.description.value;
  const caret = fields.description.selectionStart;
  const next = normalizeList(before, caret);
  replaceDescription(next, caret);
});
fields.description.addEventListener("compositionstart", () => { fields.description.dataset.composing = "true"; });
fields.description.addEventListener("compositionend", () => {
  delete fields.description.dataset.composing;
  fields.description.dispatchEvent(new Event("input", { bubbles: true }));
});

function parseCents(field) {
  const value = field.value.trim();
  if (!value) return undefined;
  const parts = value.match(/^(\d*)(?:\.(\d{1,2}))?$/);
  if (!parts) return NaN;
  const cents = Number(parts[1]) * 100 + Number((parts[2] ?? "").padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : NaN;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!fields.title.value.trim()) {
    fields.title.setCustomValidity("Enter a title.");
    fields.title.reportValidity();
    return;
  }
  const listMode = descriptionIsList(editing);
  const items = listMode ? parseList(fields.description.value) : null;
  if (listMode && !items) {
    fields.description.setCustomValidity("Use a list. Start each step with - and indent anything inside it.");
    fields.description.reportValidity();
    return;
  }
  const listTarget = editing?.id === ROOT ? parentOfView() : editing;
  const hadList = !!(listTarget && (parseList(listTarget.description) || listTarget.inner?.nodes?.length));
  const description = !listMode
    ? fields.description.value.trim()
    : items.length || hadList || !listTarget ? formatList(items) : (listTarget.description ?? "");
  const values = { title: fields.title.value.trim(), description };
  if (editing?.id !== ROOT) {
    const date = fields.eventDate.value;
    const at = localDate(date);
    if (!Number.isFinite(at) || date < EVENT_START_DATE ||
        (editing?.completions ?? []).some((entry) => eventDate(entry.at) < date)) {
      fields.eventDate.setCustomValidity("Choose a date from November 1, 2026 through the first recorded status change.");
      fields.eventDate.reportValidity();
      return;
    }
    values.createdAt = editing?.createdAt !== undefined && date === eventDate(editing.createdAt) ? editing.createdAt : at;
    values.recurring = fields.recurring.checked || undefined;
    for (const [name, key] of Object.entries(MONEY_FIELDS)) {
      const field = fields[name];
      const cents = parseCents(field);
      if (Number.isNaN(cents)) {
        field.setCustomValidity("Enter a dollar amount with up to two decimal places.");
        field.reportValidity();
        return;
      }
      values[key] = cents;
    }
  }
  let node = editing;
  if (node) Object.assign(node, values);
  else {
    node = { id: crypto.randomUUID?.() ?? `node-${Date.now()}-${Math.random().toString(36).slice(2)}`, ...values };
    graph.nodes.push(node);
    if (fields.source.value) graph.edges.push([fields.source.value, node.id]);
    layout();
  }
  if (node.id === ROOT) {
    const parent = parentOfView();
    if (parent) Object.assign(parent, { title: values.title, description: values.description });
    else graph.anchor = { ...values };
  }
  if (listMode && items && (items.length || description === "")) {
    const target = node.id === ROOT ? parentOfView() : node;
    if (target) applyList(target, items);
  }
  changed();
  dialog.close();
  if (node.complete) refresh();
  else choose(node.id);
});

function snapshotGraph(map, now) {
  const state = JSON.parse(JSON.stringify(map));
  const pause = (nodes) => {
    for (const node of nodes ?? []) {
      stopTimer(node, now);
      pause(node.inner?.nodes);
    }
  };
  pause(state.nodes);
  return state;
}

function backup(now = Date.now()) {
  return {
    format: BACKUP_FORMAT, version: 7, savedAt: new Date(now).toISOString(),
    workspace: { ...workspace, graphs: workspace.graphs.map((item) => ({ ...item, tree: snapshotGraph(item.tree, now) })) }
  };
}

function readGraphBackup(state, legacy = false, depth = 0) {
  if (!Array.isArray(state?.nodes) || !Array.isArray(state?.edges) || depth > 8) {
    throw new Error("This backup contains invalid map data.");
  }
  function invalid() { throw new Error("This backup contains invalid map data."); }
  const ids = new Set([ROOT]);
  const taskText = (node) => {
    if (typeof node?.title !== "string" || !node.title.trim() || node.title.length > 80 ||
        typeof node.description !== "string") invalid();
    if (legacy && node.tag !== undefined && (typeof node.tag !== "string" || node.tag.length > 28)) invalid();
    const { title, description } = node;
    return legacy ? { title, description, tag: node.tag } : { title, description };
  };
  const nodes = state.nodes.map((node) => {
    const values = taskText(node);
    if (typeof node.id !== "string" || !node.id || ids.has(node.id)) invalid();
    ids.add(node.id);
    if (node.angle !== undefined && !Number.isFinite(node.angle)) invalid();
    if (node.complete !== undefined && typeof node.complete !== "boolean") invalid();
    if (node.collapsed !== undefined && typeof node.collapsed !== "boolean") invalid();
    if (node.recurring !== undefined && typeof node.recurring !== "boolean") invalid();
    if (node.completionCount !== undefined && (!Number.isSafeInteger(node.completionCount) || node.completionCount < 0)) invalid();
    if (node.mapVisibility !== undefined && !["hidden", "visible"].includes(node.mapVisibility)) invalid();
    const money = {};
    for (const key of Object.values(MONEY_FIELDS)) {
      const cents = node[key];
      if (cents !== undefined && (!Number.isSafeInteger(cents) || cents < 0)) invalid();
      money[key] = cents;
    }
    if (node.createdAt !== undefined && !validTimestamp(node.createdAt)) invalid();
    if (node.completions !== undefined && !Array.isArray(node.completions)) invalid();
    let previous = -Infinity;
    const completions = node.completions?.map((entry) => {
      if (!validTimestamp(entry?.at) || entry.at < previous || typeof entry.complete !== "boolean") invalid();
      previous = entry.at;
      return { at: entry.at, complete: entry.complete };
    });
    if (node.logs !== undefined && !Array.isArray(node.logs)) invalid();
    const logs = (node.logs ?? []).map((entry) => {
      if (!validTimestamp(entry?.at) || (entry.timed !== undefined && typeof entry.timed !== "boolean") ||
        !Number.isSafeInteger(entry.ms) || entry.ms <= 0 || typeof entry.note !== "string" || entry.note.length > 160) invalid();
      return { at: entry.at, ms: entry.ms, note: entry.note, timed: entry.timed || undefined };
    });
    const parsed = {
      id: node.id, ...values, angle: node.angle === undefined ? undefined : node.angle % TAU,
      complete: !!node.complete, collapsed: node.collapsed || undefined, mapVisibility: node.mapVisibility,
      recurring: node.recurring || undefined, completionCount: node.completionCount, ...money, logs,
      createdAt: node.createdAt, completions
    };
    if (node.inner !== undefined) parsed.inner = readGraphBackup(node.inner, legacy, depth + 1);
    return parsed;
  });
  const links = new Set();
  const edges = state.edges.map((edge) => {
    if (!Array.isArray(edge)) invalid();
    const [from, to, options] = edge;
    const key = JSON.stringify([from, to]);
    if (!ids.has(from) || !ids.has(to) || from === to || links.has(key)) invalid();
    links.add(key);
    if (options === undefined) return [from, to];
    if (!options || typeof options !== "object" ||
      (options.label !== undefined && (typeof options.label !== "string" || options.label.length > 48)) ||
      (options.bend !== undefined && (!Number.isFinite(options.bend) || Math.abs(options.bend) > .85))) invalid();
    return [from, to, { label: options.label, bend: options.bend }];
  });
  if (state.hideCompleted !== undefined && typeof state.hideCompleted !== "boolean") invalid();
  const current = nodes.some((node) => node.id === state.current && !node.complete) ? state.current : null;
  const savedAnchor = state.anchor === undefined ? undefined : taskText(state.anchor);
  const tree = { nodes, edges, current, anchor: savedAnchor, hideCompleted: state.hideCompleted || undefined };
  return legacy ? { ...tree, tagNames: state.tagNames } : tree;
}

function readBackup(text) {
  const { format, version, graph: savedGraph, workspace: savedWorkspace } = JSON.parse(text) ?? {};
  if (format === BACKUP_FORMAT && version === 1) return initializeEventDates(migrateTree(readGraphBackup(savedGraph, true)));
  if (format === BACKUP_FORMAT && version === 2 && Array.isArray(savedWorkspace?.maps)) {
    return migrateWorkspace(savedWorkspace, (tree) => readGraphBackup(tree, true));
  }
  if (format === BACKUP_FORMAT && [3, 4, 5, 6, 7].includes(version)) return normalizeWorkspace(savedWorkspace, readGraphBackup);
  throw new Error("Choose an ArcheIncognita JSON backup.");
}

let saveHandle = null;

async function exportMap({ quick = false } = {}) {
  const snapshot = backup();
  const name = `archeincognita-${snapshot.savedAt.slice(0, 10)}.json`;
  const contents = JSON.stringify(snapshot, null, 2) + "\n";
  const native = window.webkit?.messageHandlers?.archeBackup;
  if (native) {
    try {
      const saved = await native.postMessage({ action: quick ? "quicksave" : "save", name, contents });
      if (saved) toast(typeof saved === "string" ? `Saved to ${saved}.` : "Backup saved.");
    } catch {
      toast("Could not save the backup.");
    }
    return;
  }
  if (window.showSaveFilePicker) {
    try {
      if (!quick || !saveHandle) {
        saveHandle = await window.showSaveFilePicker({
          suggestedName: saveHandle?.name ?? name,
          types: [{ description: "ArcheIncognita backup", accept: { "application/json": [".json"] } }]
        });
      }
      const writable = await saveHandle.createWritable();
      await writable.write(contents);
      await writable.close();
      toast(`Saved to ${saveHandle.name}.`);
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
      saveHandle = null;
    }
  }
  if (quick) toast("This browser can’t overwrite files, so a new copy was downloaded.");
  const file = new Blob([contents], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const download = element("a");
  download.href = url;
  download.download = name;
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function resetMapView() {
  treePath = [];
  syncDateRange();
  graph = displayedGraph();
  anchor = mapAnchor();
  selected = null;
  selectedEdge = null;
  drawerMode = null;
  connectionSource = null;
  gesture = null;
  pinch = null;
  viewport.classList.remove("grabbing");
  updateConnectionPreview();
  following = null;
  fitted = false;
  home = true;
  updateView();
  refresh();
}

function applyBackup(state) {
  if (state.graphs) workspace = state;
  else {
    const month = activeMonth() ?? workspace.graphs[0];
    month.tree = state;
    workspace.activeGraphId = month.id;
  }
  graphRanges.clear();
  for (const [id, spec] of Object.entries(workspace.dateRanges ?? {})) graphRanges.set(id, spec);
  resetMapView();
  save();
}

function graphNameEditor(action) {
  const current = activeMonth();
  const rename = action === "__rename__";
  const duplicate = action === "__duplicate__";
  if ((rename || duplicate) && !current) return;
  const input = element("input");
  input.required = true;
  input.maxLength = 60;
  input.placeholder = initialMonth;
  input.value = rename ? current.name : duplicate ? `${current.name.slice(0, 53)} copy` : "";
  input.addEventListener("input", () => input.setCustomValidity(""));
  const title = rename ? "Rename graph" : duplicate ? "Duplicate current graph" : "New graph from scratch";
  openEditor({
    heading: "Actions", title,
    content: [labelField("Graph name", input), ...(duplicate ? [
      element("p", "", "Copies events, connections, dates, and values into an independent graph.")
    ] : [])],
    submit: rename ? "Rename" : duplicate ? "Duplicate" : "Create graph",
    action: () => {
      const name = input.value.trim();
      const taken = workspace.graphs.some((month) =>
        (!rename || month !== current) && month.name.toLowerCase() === name.toLowerCase());
      if (!name || taken) {
        input.setCustomValidity(taken ? "That name is already in use." : "Enter a graph name.");
        input.reportValidity();
        return false;
      }
      if (rename) {
        current.name = name;
        updateGraphPicker();
      } else {
        const id = crypto.randomUUID?.() ?? `graph-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const tree = duplicate ? snapshotGraph(current.tree, Date.now()) : { nodes: [], edges: [] };
        workspace.graphs.push({ id, name, tree });
        workspace.activeGraphId = id;
        workspace.view = "tree";
        resetMapView();
      }
      save();
    }
  });
  input.focus();
  input.select();
}

function requestGraphDelete() {
  const current = activeMonth();
  if (!current || workspace.graphs.length < 2) return;
  const count = current.tree.nodes?.length ?? 0;
  openEditor({
    heading: "Actions",
    title: "Delete current graph?",
    content: [element("p", "", `“${current.name}” will be removed with everything in it: ${count === 1 ? "1 event" : `${count} events`}, their connections, and time logs. Minor tasks, TAP cards, and your other graphs stay. Use Save first if you want a backup.`)],
    submit: "Delete graph",
    action: () => {
      const index = workspace.graphs.indexOf(current);
      workspace.graphs.splice(index, 1);
      graphRanges.delete(current.id);
      rememberDateRange();
      workspace.activeGraphId = workspace.graphs[Math.max(0, index - 1)].id;
      workspace.view = "tree";
      resetMapView();
      save();
      toast(`Deleted “${current.name}”.`);
    }
  });
}

function tapStepEditor(description) {
  const editor = element("div", "tap-editor line-field");
  const field = element("div", "tap-rich");
  field.contentEditable = "true";
  field.spellcheck = true;
  field.setAttribute("role", "textbox");
  field.setAttribute("aria-multiline", "true");
  field.setAttribute("aria-label", "Steps");
  const probe = element("input", "tap-probe");
  probe.tabIndex = -1;
  probe.setAttribute("aria-hidden", "true");
  const write = (lines) => {
    const rows = lines.length ? lines : [""];
    field.replaceChildren(...rows.map((line) => {
      const row = element("div");
      if (line) row.textContent = line;
      else row.append(document.createElement("br"));
      return row;
    }));
  };
  const read = () => field.innerText.split("\n").map((line) => line.replace(/\u00a0/g, " ").trim()).filter(Boolean);
  write(String(description ?? "").split("\n").map((line) => line.trim()).filter(Boolean));
  const markEmpty = () => field.toggleAttribute("data-empty", !read().length);
  field.addEventListener("input", () => {
    markEmpty();
    probe.setCustomValidity("");
  });
  field.addEventListener("paste", (event) => {
    event.preventDefault();
    const text = event.clipboardData?.getData("text/plain") ?? "";
    const selection = getSelection();
    if (selection?.rangeCount) {
      selection.deleteFromDocument();
      selection.getRangeAt(0).insertNode(document.createTextNode(text));
    }
    write(read());
    markEmpty();
    const last = field.lastElementChild;
    if (!last || !selection) return;
    const end = document.createRange();
    end.selectNodeContents(last);
    end.collapse(false);
    selection.removeAllRanges();
    selection.addRange(end);
  });
  field.addEventListener("keydown", (event) => {
    if (event.key === "Enter") event.stopPropagation();
    if (event.key !== "Tab" || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const selection = getSelection();
    const anchor = selection?.anchorNode;
    const from = anchor?.nodeType === 1 ? anchor : anchor?.parentElement;
    let row = from?.closest("div");
    if (!row || row === field || !field.contains(row)) row = field.lastElementChild;
    if (!row) {
      row = element("div");
      row.append(document.createElement("br"));
      field.append(row);
    }
    const next = element("div");
    next.append(document.createElement("br"));
    row.after(next);
    const range = document.createRange();
    range.setStart(next, 0);
    range.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(range);
    markEmpty();
  });
  markEmpty();
  editor.append(field, probe);
  editor.steps = read;
  editor.fail = () => {
    probe.setCustomValidity("Add a step.");
    probe.reportValidity();
    field.focus();
  };
  return editor;
}

function openCollectionEditor(view, entry) {
  const { key, name, add } = VIEWS[view];
  const minor = view === "minor";
  const title = element("input");
  title.required = true;
  title.maxLength = 80;
  title.value = entry?.title ?? "";
  title.addEventListener("input", () => title.setCustomValidity(""));
  const description = element("textarea");
  description.rows = 2;
  description.value = entry?.description ?? "";
  const steps = minor ? null : tapStepEditor(entry?.description);
  openEditor({
    heading: name, title: entry ? (minor ? "Edit task" : "Edit TAP") : add,
    content: minor
      ? [labelField("Task", title), labelField("Notes (optional)", description)]
      : [labelField("Trigger or goal", title), steps],
    submit: entry ? "Save changes" : add,
    action: () => {
      const values = { title: title.value.trim() };
      if (minor) values.description = description.value.trim();
      else values.description = steps.steps().join("\n");
      const empty = !values.title ? title : !minor && !values.description ? steps : null;
      if (empty) {
        if (empty === title) {
          empty.setCustomValidity("Enter a title.");
          empty.reportValidity();
        } else steps.fail();
        return false;
      }
      if (entry) {
        Object.assign(entry, values);
        delete entry.tag;
      } else {
        const id = crypto.randomUUID?.() ?? `card-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        workspace[key].push({ id, ...values, ...(minor ? { complete: false } : {}) });
      }
      save();
      renderCollection();
    }
  });
  title.focus();
}

function deleteCollectionEntry(view, entry) {
  const { key, name } = VIEWS[view];
  openEditor({
    heading: name, title: view === "minor" ? "Delete task?" : "Delete TAP?",
    content: [element("p", "", `Delete “${entry.title}”?`)], submit: "Delete",
    action: () => {
      workspace[key] = workspace[key].filter((item) => item !== entry);
      save();
      renderCollection();
    }
  });
}

function positionCollectionCard(card, placement) {
  card.classList.toggle("positioned", !!placement);
  if (!placement) return;
  card.style.setProperty("--card-x", `${placement.x * 100}%`);
  card.style.setProperty("--card-y", `${placement.y}px`);
}

function collectionDragHandle(card, grid, entry) {
  const handle = button("⠿", "collection-drag");
  handle.title = "Drag to move, or use the arrow keys";
  handle.setAttribute("aria-label", `Move ${entry.title}`);
  let drag;
  const positionAt = (left, top) => {
    const bounds = grid.getBoundingClientRect();
    const travel = Math.max(1, bounds.width - card.offsetWidth);
    return {
      x: Math.max(0, Math.min(1, (left - bounds.left) / travel)),
      y: Math.max(0, Math.min(1_000_000, top - bounds.top))
    };
  };
  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || drag) return;
    const bounds = card.getBoundingClientRect();
    drag = { pointer: event.pointerId, startX: event.clientX, startY: event.clientY,
      grabX: event.clientX - bounds.left, grabY: event.clientY - bounds.top };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener("pointermove", (event) => {
    if (event.pointerId !== drag?.pointer) return;
    if (!drag.placement && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4) return;
    drag.placement = positionAt(event.clientX - drag.grabX, event.clientY - drag.grabY);
    card.classList.add("dragging");
    positionCollectionCard(card, drag.placement);
  });
  const finish = (event) => {
    if (event.pointerId !== drag?.pointer) return;
    if (event.type === "pointerup" && drag.placement) {
      entry.placement = positionAt(event.clientX - drag.grabX, event.clientY - drag.grabY);
      save();
    }
    positionCollectionCard(card, entry.placement);
    card.classList.remove("dragging");
    drag = null;
  };
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) handle.addEventListener(type, finish);
  const directions = new Map([["ArrowLeft", [-1, 0]], ["ArrowRight", [1, 0]], ["ArrowUp", [0, -1]], ["ArrowDown", [0, 1]]]);
  handle.addEventListener("keydown", (event) => {
    if (drag) return;
    const shift = directions.get(event.key);
    if (!shift) return;
    event.preventDefault();
    const bounds = card.getBoundingClientRect();
    const step = event.shiftKey ? 40 : 10;
    entry.placement = positionAt(bounds.left + shift[0] * step, bounds.top + shift[1] * step);
    positionCollectionCard(card, entry.placement);
    save();
  });
  return handle;
}

function visibleMinorTasks() {
  const entries = workspace.minorTasks;
  return workspace.hideCompletedTasks ? entries.filter((entry) => !entry.complete) : entries;
}

function swapBoardCards(entry, other) {
  const entries = workspace[VIEWS[workspace.view].key];
  const from = entries.indexOf(entry);
  const to = entries.indexOf(other);
  if (from < 0 || to < 0 || from === to) return;
  [entries[from], entries[to]] = [entries[to], entries[from]];
  save();
  renderCollection();
  collection.querySelector(`[data-id="${CSS.escape(entry.id)}"] .collection-drag`)?.focus();
}

function minorSwapHandle(card, entry) {
  const handle = button("⠿", "collection-drag");
  handle.title = "Drag to swap with another task, or use the arrow keys";
  handle.setAttribute("aria-label", `Move ${entry.title}`);
  let drag;
  const markTarget = (event) => {
    const hit = document.elementsFromPoint(event.clientX, event.clientY)
      .map((node) => node.closest?.(".collection-card"))
      .find((item) => item && item !== card);
    for (const item of collection.querySelectorAll(".collection-card")) {
      item.classList.toggle("swap-target", item === hit);
    }
    return hit;
  };
  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || drag) return;
    drag = { pointer: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener("pointermove", (event) => {
    if (event.pointerId !== drag?.pointer) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4) return;
    drag.moved = true;
    card.classList.add("dragging");
    markTarget(event);
  });
  const finish = (event) => {
    if (event.pointerId !== drag?.pointer) return;
    const hit = drag.moved ? markTarget(event) : null;
    card.classList.remove("dragging");
    for (const item of collection.querySelectorAll(".collection-card")) item.classList.remove("swap-target");
    drag = null;
    if (event.type === "pointerup" && hit) swapBoardCards(entry, workspace[VIEWS[workspace.view].key].find((item) => item.id === hit.dataset.id));
  };
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) handle.addEventListener(type, finish);
  const step = new Map([["ArrowLeft", -1], ["ArrowUp", -1], ["ArrowRight", 1], ["ArrowDown", 1]]);
  handle.addEventListener("keydown", (event) => {
    const toward = step.get(event.key);
    if (!toward) return;
    event.preventDefault();
    const shown = workspace.view === "minor" ? visibleMinorTasks() : workspace.tapEntries;
    const other = shown[shown.indexOf(entry) + toward];
    if (other) swapBoardCards(entry, other);
  });
  return handle;
}

function renderCollection() {
  const view = workspace.view;
  const { name, key } = VIEWS[view];
  collection.replaceChildren();
  if (!key) return;
  collection.setAttribute("aria-label", name);
  const entries = workspace[key];
  const shown = view === "minor" ? visibleMinorTasks() : entries;
  if (!shown.length) {
    collection.append(element("p", "collection-empty", !entries.length
      ? (view === "minor" ? "Add a task you want to remember." : "Add a trigger or goal and what to do when it comes up.")
      : "Completed tasks are hidden."));
    placeBoardScroll();
    return;
  }
  const grid = element("div", "collection-grid");
  for (const entry of shown) {
    const card = element("article", "collection-card");
    card.dataset.id = entry.id;
    const edit = iconButton("edit", `Edit ${entry.title}`, () => openCollectionEditor(view, entry));
    const remove = iconButton("delete", `Delete ${entry.title}`, () => deleteCollectionEntry(view, entry), "quiet danger");
    if (view === "minor") {
      const check = iconButton("complete", "", () => {
        entry.complete = !entry.complete;
        if (entry.complete) soundComplete();
        save();
        renderCollection();
      }, "quiet task-check");
      const label = `${entry.complete ? "Reopen" : "Clear"} ${entry.title}`;
      check.setAttribute("aria-label", label);
      check.setAttribute("aria-pressed", entry.complete);
      check.title = label;
      card.classList.toggle("completed", entry.complete);
      card.append(element("h2", "", entry.title));
      if (entry.description) card.append(element("p", "", entry.description));
      const actions = element("div", "task-actions");
      const end = element("div", "task-actions-end");
      end.append(edit, remove);
      actions.append(check, end);
      card.append(actions, minorSwapHandle(card, entry));
    } else {
      const list = element("ol", "tap-steps");
      for (const step of entry.description.split("\n").map((line) => line.trim()).filter(Boolean)) {
        list.append(element("li", "", step));
      }
      const actions = element("div", "task-actions");
      const end = element("div", "task-actions-end");
      end.append(edit, remove);
      actions.append(end);
      card.append(element("h2", "", entry.title), list, actions, minorSwapHandle(card, entry));
    }
    grid.append(card);
  }
  grid.addEventListener("scroll", placeBoardScroll, { passive: true });
  collection.append(grid);
  placeBoardScroll();
}

function placeBoardScroll() {
  const bar = $("#board-scroll");
  const board = workspace.view === "minor" || workspace.view === "tap";
  const grid = board ? collection.querySelector(".collection-grid") : null;
  const max = grid && !mobileLayout.matches ? grid.scrollWidth - grid.clientWidth : 0;
  const show = board && max > 1;
  bar.hidden = !show;
  if (!show) return;
  const map = $("#map").getBoundingClientRect();
  const tap = $("#tap-view").getBoundingClientRect();
  const eye = completedToggle.getBoundingClientRect();
  if (!tap.width) {
    bar.hidden = true;
    return;
  }
  bar.style.left = `${tap.right - map.left + 14}px`;
  bar.style.right = `${eye.width ? map.right - eye.left + 14 : 68}px`;
  bar.style.setProperty("--scroll", String(grid.scrollLeft / max));
}

function syncCompletedToggle() {
  const minor = workspace.view === "minor";
  const hide = minor ? !!workspace.hideCompletedTasks : !!graph.hideCompleted;
  const toggleLabel = hide
    ? (minor ? "Show completed tasks" : "Show completed events")
    : (minor ? "Hide completed tasks" : "Hide completed events");
  completedToggle.setAttribute("aria-label", toggleLabel);
  completedToggle.setAttribute("aria-pressed", hide);
  completedToggle.title = toggleLabel;
}

function closeMapMenu() {
  mapList.hidden = true;
  mapTrigger.setAttribute("aria-expanded", "false");
  mapMenu.classList.remove("open");
}

function openMapMenu() {
  mapList.hidden = false;
  mapTrigger.setAttribute("aria-expanded", "true");
  mapMenu.classList.add("open");
}

function chooseGraph(id) {
  closeMapMenu();
  if (MAP_ACTIONS.includes(id)) {
    if (id === "__delete__") requestGraphDelete();
    else graphNameEditor(id);
    return;
  }
  if (!workspace.graphs.some((month) => month.id === id) || id === workspace.activeGraphId) return;
  workspace.activeGraphId = id;
  workspace.view = "tree";
  resetMapView();
  save();
}

function updateGraphPicker() {
  const current = workspace.graphs.find((graph) => graph.id === workspace.activeGraphId);
  mapName.textContent = current?.name ?? "";
  mapTrigger.title = current?.name ?? "Choose a graph";
  const graphs = workspace.graphs.map(({ id, name }) => {
    const item = button(name, "map-option", () => chooseGraph(id));
    item.setAttribute("role", "menuitemradio");
    item.setAttribute("aria-checked", String(id === workspace.activeGraphId));
    return item;
  });
  const actions = element("div", "map-actions");
  const actionList = element("div", "map-actions-list");
  actions.append(element("span", "map-divider"), actionList);
  const actionIcons = {
    __rename__: ["M2.4 11.2 10 3.6a1.2 1.2 0 0 1 1.7 0l.5.5a1.2 1.2 0 0 1 0 1.7L4.6 13.4H2.4z", "M9.2 4.4l2.4 2.4"],
    __blank__: ["M2.6 4.2 6.4 8 2.6 11.8", "M8.2 4.2 12 8 8.2 11.8"],
    __duplicate__: ["M6.2 2.6h7.2v7.2H6.2z", "M2.6 6.2h7.2v7.2H2.6z"],
    __delete__: ["M3 4.4h10", "M6.2 4.4V3h3.6v1.4", "M4.2 4.4l.5 8.6h6.6l.5-8.6", "M6.8 6.6v4.4", "M9.2 6.6v4.4"]
  };
  for (const [label, id] of [
    ["Rename current", MAP_ACTIONS[0]],
    ["New from scratch", MAP_ACTIONS[1]],
    ["Duplicate current", MAP_ACTIONS[2]],
    ["Delete current", MAP_ACTIONS[3]]
  ]) {
    const item = button("", "map-option map-action", () => chooseGraph(id));
    const glyph = svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" });
    glyph.classList.add("map-action-icon");
    for (const d of actionIcons[id]) {
      glyph.append(svg("path", {
        d, fill: "none", stroke: "currentColor", "stroke-width": "1.15",
        "stroke-linecap": "round", "stroke-linejoin": "round"
      }));
    }
    item.append(glyph, element("span", "map-action-label", label));
    item.setAttribute("role", "menuitem");
    if (id === "__delete__" && workspace.graphs.length < 2) {
      item.disabled = true;
      item.title = "The last graph can’t be deleted.";
    }
    actionList.append(item);
  }
  mapList.replaceChildren(...graphs, actions);
}

function addDays(date, days) {
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() + days);
  return shifted;
}

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function closedRange(startDate, endDate, preset = null) {
  const start = startOfDay(startDate);
  const last = startOfDay(endDate);
  return { preset, open: false, from: eventDate(start), to: eventDate(last), start: +start, end: +addDays(last, 1) };
}

function presetRange(id, today = startOfDay(new Date())) {
  if (id === "today") return closedRange(today, today, id);
  if (id === "yesterday") return closedRange(addDays(today, -1), addDays(today, -1), id);
  if (id === "last-week") {
    const monday = addDays(today, -((today.getDay() + 6) % 7) - 7);
    return closedRange(monday, addDays(monday, 6), id);
  }
  if (id === "this-month") {
    return closedRange(new Date(today.getFullYear(), today.getMonth(), 1), new Date(today.getFullYear(), today.getMonth() + 1, 0), id);
  }
  if (id === "this-year") return closedRange(new Date(today.getFullYear(), 0, 1), new Date(today.getFullYear(), 11, 31), id);
  return null;
}

function materializeRange(spec) {
  if (!spec) return null;
  if (spec.preset) return presetRange(spec.preset);
  if (spec.open) {
    const start = localDate(spec.from);
    if (!Number.isFinite(start)) return null;
    return { preset: null, open: true, from: spec.from, to: null, start, end: +addDays(startOfDay(new Date()), 1) };
  }
  const start = localDate(spec.from);
  const last = localDate(spec.to);
  if (!Number.isFinite(start) || !Number.isFinite(last) || last < start) return null;
  return closedRange(new Date(start), new Date(last));
}

function syncDateRange() {
  dateRange = materializeRange(graphRanges.get(workspace.activeGraphId) ?? null);
}

function dayParts(value) {
  const date = new Date(localDate(value));
  return { day: date.getDate(), month: SHORT_MONTHS[date.getMonth()], year: date.getFullYear() };
}

function formatDay(value, withYear) {
  const part = dayParts(value);
  return withYear ? `${part.day} ${part.month} ${part.year}` : `${part.day} ${part.month}`;
}

function renderDateLabel() {
  const label = $("#date-filter-label");
  const spec = graphRanges.get(workspace.activeGraphId) ?? null;
  label.replaceChildren();
  if (!spec || spec.preset === "all") {
    label.textContent = "All time";
    return;
  }
  const named = spec.preset
    ? DATE_PRESETS.find(([id]) => id === spec.preset)
    : !spec.open && DATE_PRESETS.find(([id]) => id !== "all" && presetRange(id)?.from === spec.from && presetRange(id)?.to === spec.to);
  if (named) {
    label.textContent = named[1];
    return;
  }
  const yearNow = new Date().getFullYear();
  if (spec.open) {
    label.append("from ", formatDay(spec.from, dayParts(spec.from).year !== yearNow));
    return;
  }
  if (spec.from === spec.to) {
    label.textContent = formatDay(spec.from, dayParts(spec.from).year !== yearNow);
    return;
  }
  const start = dayParts(spec.from);
  const end = dayParts(spec.to);
  const sameYear = start.year === end.year;
  label.append(
    formatDay(spec.from, !sameYear || start.year !== yearNow),
    element("em", "date-to", "to"),
    formatDay(spec.to, !sameYear || end.year !== yearNow)
  );
}

let datePanelMonth = startOfDay(new Date());
datePanelMonth.setDate(1);
let datePickingEnd = false;

function rememberDateRange() {
  const ranges = {};
  for (const [id, spec] of graphRanges) {
    if (workspace.graphs.some((month) => month.id === id)) ranges[id] = spec;
  }
  if (Object.keys(ranges).length) workspace.dateRanges = ranges;
  else delete workspace.dateRanges;
}

function commitRange(spec) {
  if (!spec) graphRanges.delete(workspace.activeGraphId);
  else graphRanges.set(workspace.activeGraphId, spec);
  rememberDateRange();
  save();
  resetMapView();
}

function closeDatePanel() {
  datePanel.hidden = true;
  dateFilter.setAttribute("aria-expanded", "false");
  dateMenu.classList.remove("open");
  datePickingEnd = false;
}

function drawDatePanel() {
  const spec = graphRanges.get(workspace.activeGraphId) ?? null;
  const concrete = materializeRange(spec);
  const today = eventDate(new Date());
  const presets = element("div", "date-presets");
  for (const [id, name] of DATE_PRESETS) {
    const item = button(name, "map-option", () => {
      commitRange(id === "all" ? null : { preset: id });
      closeDatePanel();
    });
    presets.append(item);
  }
  const monthTitle = element("span", "date-month");
  const grid = element("div", "date-grid");
  const calendar = element("div", "date-calendar");
  const navigation = element("div", "date-navigation");
  const shiftMonth = (amount) => {
    datePanelMonth.setMonth(datePanelMonth.getMonth() + amount);
    drawDatePanel();
  };
  const prev = button("‹", "", () => shiftMonth(-1));
  const next = button("›", "", () => shiftMonth(1));
  prev.setAttribute("aria-label", "Previous month");
  next.setAttribute("aria-label", "Next month");
  monthTitle.textContent = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(datePanelMonth);
  navigation.append(prev, monthTitle, next);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => element("span", "weekday", name));
  const leading = (datePanelMonth.getDay() + 6) % 7;
  const first = addDays(datePanelMonth, -leading);
  for (let index = 0; index < 42; index++) {
    const date = addDays(first, index);
    const value = eventDate(date);
    const chosen = !!concrete && (value === concrete.from || value === concrete.to);
    const day = button(String(date.getDate()), "date-day", () => chooseDate(value, date));
    day.dataset.date = value;
    day.setAttribute("aria-label", dateLabel.format(date));
    day.setAttribute("aria-pressed", String(chosen));
    const inside = !!concrete && value > concrete.from && (concrete.to ? value < concrete.to : value <= today);
    day.classList.toggle("inside-range", inside);
    day.classList.toggle("outside-month", date.getMonth() !== datePanelMonth.getMonth());
    day.addEventListener("pointerenter", () => previewSpan(value));
    days.push(day);
  }
  grid.replaceChildren(...days);
  grid.addEventListener("pointerleave", () => {
    const open = graphRanges.get(workspace.activeGraphId);
    if (!datePickingEnd || !open?.open || !open.from) return;
    for (const day of grid.querySelectorAll(".date-day")) {
      day.classList.toggle("inside-range", day.dataset.date > open.from && day.dataset.date <= today);
    }
  });
  calendar.append(navigation, grid);
  datePanel.replaceChildren(presets, element("span", "map-divider"), calendar);
}

function previewSpan(value) {
  if (!datePickingEnd) return;
  const spec = graphRanges.get(workspace.activeGraphId);
  if (!spec?.open || !spec.from) return;
  const [from, to] = spec.from < value ? [spec.from, value] : [value, spec.from];
  for (const day of datePanel.querySelectorAll(".date-day")) {
    const at = day.dataset.date;
    day.classList.toggle("inside-range", at > from && at < to);
  }
}

function chooseDate(value, date) {
  const spec = graphRanges.get(workspace.activeGraphId) ?? null;
  if (date.getMonth() !== datePanelMonth.getMonth()) {
    datePanelMonth = startOfDay(date);
    datePanelMonth.setDate(1);
  }
  if (!datePickingEnd || !spec?.from || spec.preset) {
    datePickingEnd = true;
    commitRange({ open: true, from: value });
    drawDatePanel();
    return;
  }
  let from = spec.from;
  let to = value;
  if (to < from) [from, to] = [to, from];
  datePickingEnd = false;
  commitRange({ from, to });
  closeDatePanel();
}

function openDatePanel() {
  closeMapMenu();
  const spec = graphRanges.get(workspace.activeGraphId) ?? null;
  const focus = spec?.to || spec?.from || eventDate(new Date());
  datePanelMonth = new Date(localDate(focus));
  if (Number.isNaN(+datePanelMonth)) datePanelMonth = new Date();
  datePanelMonth = startOfDay(datePanelMonth);
  datePanelMonth.setDate(1);
  datePickingEnd = false;
  datePanel.hidden = false;
  dateFilter.setAttribute("aria-expanded", "true");
  dateMenu.classList.add("open");
  drawDatePanel();
}

dateFilter.addEventListener("click", () => {
  if (datePanel.hidden) openDatePanel();
  else closeDatePanel();
});

function updateView() {
  const view = workspace.view;
  const tree = view === "tree";
  const nested = tree && insideTree();
  syncDateRange();
  if (!tree) closeDatePanel();
  $("#map").toggleAttribute("data-nested", nested);
  const leave = $("#leave-view");
  if (nested) {
    const name = parentOfView()?.title?.trim() || "task";
    leave.querySelector(".leave-label").textContent = `Leave “${name}” view`;
    leave.setAttribute("aria-label", `Leave ${name} view`);
  }
  updateGraphPicker();
  $("#map").dataset.view = view;
  newButtonLabel.textContent = VIEWS[view].add;
  newButton.hidden = false;
  $("#details-button").hidden = !tree && !mobileLayout.matches;
  mobileZoom.hidden = !tree;
  const minor = view === "minor";
  if (minor || view === "tap") closeMapMenu();
  $("#zoom-out").hidden = $("#zoom-in").hidden = $("#zoom-reset").hidden = !tree;
  $("#zoom-level").closest("label").hidden = !tree;
  $("#fit").hidden = linearToggle.hidden = !tree;
  completedToggle.hidden = !(tree || minor);
  $("#map-controls").hidden = !(tree || minor);
  syncCompletedToggle();
  $("#gains-summary").hidden = !tree;
  $("#date-menu").hidden = !tree || nested;
  if (nested) closeDatePanel();
  renderDateLabel();
  $("#tree-view").setAttribute("aria-pressed", tree);
  $("#minor-view").setAttribute("aria-pressed", view === "minor");
  $("#tap-view").setAttribute("aria-pressed", view === "tap");
  collection.hidden = tree;
  renderCollection();
  updateMapSummary();
  placeBoardScroll();
}

mapTrigger.addEventListener("click", () => {
  if (mapList.hidden) openMapMenu();
  else closeMapMenu();
});
$("#leave-view").addEventListener("click", leaveView);
document.addEventListener("pointerdown", (event) => {
  if (!mapList.hidden && !mapMenu.contains(event.target)) closeMapMenu();
  if (!datePanel.hidden && !dateMenu.contains(event.target)) closeDatePanel();
});
for (const view of ["tree", "minor", "tap"]) {
  $(`#${view}-view`).addEventListener("click", () => {
    if (workspace.view === view) return;
    workspace.view = view;
    resetMapView();
    save();
  });
}

$("#export-map").addEventListener("click", () => exportMap());
window.archeSave = (quick) => exportMap({ quick });
document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() !== "s" || !(event.metaKey || event.ctrlKey) || event.altKey) return;
  // The Mac app handles ⌘S through its File menu.
  if (window.webkit?.messageHandlers?.archeBackup) return;
  event.preventDefault();
  exportMap({ quick: !event.shiftKey });
}, { capture: true });
$("#import-map").addEventListener("click", async () => {
  const native = window.webkit?.messageHandlers?.archeBackup;
  if (!native) {
    $("#import-file").click();
    return;
  }
  try {
    const contents = await native.postMessage({ action: "load" });
    if (typeof contents === "string") openBackup(contents);
  } catch {
    toast("Could not open the backup.");
  }
});
$("#import-file").addEventListener("change", async (event) => {
  const [file] = event.target.files;
  event.target.value = "";
  if (!file) return;
  try {
    openBackup(await file.text());
  } catch {
    toast("Could not open the backup.");
  }
});

function openBackup(contents) {
  let state;
  try {
    state = readBackup(contents);
  } catch (error) {
    toast(error instanceof SyntaxError ? "This file is not a valid ArcheIncognita JSON backup." : error.message);
    return;
  }
  const isWorkspace = !!state.graphs;
  const summary = isWorkspace
    ? "Loading this backup replaces your graphs, minor tasks, and TAP entries."
    : "Loading this backup replaces your selected graph.";
  openEditor({
    heading: "MAP FILES",
    title: "Import this backup?",
    content: [element("p", "", summary), button("Back up my workspace first", "button quiet", exportMap)],
    submit: isWorkspace ? "Replace workspace" : "Replace tree",
    action: () => { applyBackup(state); toast("Backup imported."); }
  });
}

function startGesture(event, mode, id) {
  if (event.button !== 0 || !event.isPrimary || gesture || pinch) return;
  if (mode === "move" && (connectionSource || linearView)) return;
  gesture = { mode, id, pointer: event.pointerId, startX: event.clientX, startY: event.clientY };
}

function queueGesture(event) {
  if (!gesture || event.pointerId !== gesture.pointer) return;
  pendingPointer = event;
  if (gestureFrame !== undefined) return;
  gestureFrame = requestAnimationFrame(() => {
    gestureFrame = undefined;
    const pointer = pendingPointer;
    pendingPointer = undefined;
    if (pointer) moveGesture(pointer);
  });
}

function moveGesture(event) {
  if (!gesture || event.pointerId !== gesture.pointer) return;
  const dx = event.clientX - gesture.startX;
  const dy = event.clientY - gesture.startY;
  if (!gesture.moved) {
    if (Math.hypot(dx, dy) < 5) return;
    beginMotion();
    gesture.moved = true;
    gesture.camera = { ...camera };
    gesture.bounds = viewport.getBoundingClientRect();
    if (event.type !== "pointerup") viewport.setPointerCapture(event.pointerId);
    viewport.classList.toggle("grabbing", gesture.mode !== "connect");
    if (gesture.mode !== "connect") {
      following = null;
      fitted = false;
      home = false;
    }
  }
  const bounds = gesture.bounds;
  gesture.x = event.clientX - bounds.left;
  gesture.y = event.clientY - bounds.top;
  if (gesture.mode === "pan") {
    camera.x = gesture.camera.x + dx / camera.zoom;
    camera.y = gesture.camera.y + dy / camera.zoom;
    draw();
  } else if (gesture.mode === "move") {
    const point = geometry.get(gesture.id);
    const mouse = unproject((gesture.x - center.x) / camera.zoom - camera.x, (gesture.y - center.y) / camera.zoom - camera.y);
    const angle = Math.atan2(mouse.y, mouse.x);
    gesture.angle = angle;
    point.x = Math.cos(angle) * point.radius;
    point.y = Math.sin(angle) * point.radius;
    positionCard(gesture.id);
    for (const edge of incidentViews.get(gesture.id) ?? []) updateEdge(edge);
  } else {
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".node")?.dataset.id;
    const nextTarget = target !== gesture.id ? target : null;
    if (nextTarget !== gesture.target) {
      cards.get(gesture.target)?.classList.remove("target");
      gesture.target = nextTarget;
      cards.get(nextTarget)?.classList.add("target");
    }
    updateConnectionPreview();
  }
}

function settleEventPosition(id) {
  const { radius } = geometry.get(id);
  placeOnRing(id, radius, getNode(id).angle);
  positionCard(id);
  for (const edge of incidentViews.get(id) ?? []) updateEdge(edge);
}

function finishGesture(event) {
  if (!gesture || event.pointerId !== gesture.pointer) return;
  cancelAnimationFrame(gestureFrame);
  gestureFrame = undefined;
  if (event.type === "pointerup" && (gesture.moved || pendingPointer)) moveGesture(event);
  pendingPointer = undefined;
  const finished = gesture;
  gesture = null;
  cards.get(finished.target)?.classList.remove("target");
  if (finished.mode === "connect") updateConnectionPreview();
  if (!finished.moved) return;
  viewport.classList.remove("grabbing");
  endMotion();
  suppressClick = true;
  setTimeout(() => { suppressClick = false; }, 0);
  if (finished.mode === "move") {
    if (event.type === "pointerup") {
      getNode(finished.id).angle = finished.angle;
      save();
    }
    settleEventPosition(finished.id);
    return;
  }
  if (event.type === "pointerup" && finished.mode === "connect" && finished.target) {
    addEdge(finished.id, finished.target);
    return;
  }
  if (finished.mode === "connect") syncCamera();
}

function setZoom(value, x = center.x, y = center.y, defer = false) {
  const zoom = Math.min(MAX_ZOOM, Math.max(.04, value));
  camera.x += (x - center.x) * (1 / zoom - 1 / camera.zoom);
  camera.y += (y - center.y) * (1 / zoom - 1 / camera.zoom);
  camera.zoom = zoom;
  following = null;
  fitted = false;
  home = false;
  if (defer) scheduleCameraDraw();
  else endMotion();
}

function zoomBy(factor, x, y) {
  setZoom(camera.zoom * factor, x, y);
}

function pinchPoints(touches, bounds) {
  const first = touches[0];
  const second = touches[1];
  return {
    x: (first.clientX + second.clientX) / 2 - bounds.left,
    y: (first.clientY + second.clientY) / 2 - bounds.top,
    distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY)
  };
}

viewport.addEventListener("touchstart", (event) => {
  if (workspace.view !== "tree" || event.touches.length !== 2 || pinch) return;
  const bounds = viewport.getBoundingClientRect();
  const points = pinchPoints(event.touches, bounds);
  if (!points.distance) return;
  event.preventDefault();
  if (gesture) finishGesture({ pointerId: gesture.pointer, type: "pointercancel" });
  beginMotion();
  following = null;
  fitted = false;
  home = false;
  pinch = { bounds, points, camera: { ...camera } };
}, { passive: false });

viewport.addEventListener("touchmove", (event) => {
  if (!pinch || event.touches.length !== 2) return;
  event.preventDefault();
  const next = pinchPoints(event.touches, pinch.bounds);
  const origin = pinch.points;
  const start = pinch.camera;
  const zoom = Math.min(MAX_ZOOM, Math.max(.04, start.zoom * next.distance / origin.distance));
  camera = {
    zoom,
    x: start.x + (next.x - center.x) / zoom - (origin.x - center.x) / start.zoom,
    y: start.y + (next.y - center.y) / zoom - (origin.y - center.y) / start.zoom
  };
  scheduleCameraDraw();
}, { passive: false });

for (const type of ["touchend", "touchcancel"]) {
  viewport.addEventListener(type, (event) => {
    if (!pinch || event.touches.length >= 2) return;
    event.preventDefault();
    pinch = null;
    endMotion();
  }, { passive: false });
}

viewport.addEventListener("pointerdown", (event) => {
  if (workspace.view === "tree" && !event.target.closest(".node")) startGesture(event, "pan");
});
window.addEventListener("pointermove", queueGesture);
window.addEventListener("pointerup", finishGesture);
window.addEventListener("pointercancel", finishGesture);
viewport.addEventListener("wheel", (event) => {
  if (workspace.view !== "tree") return;
  event.preventDefault();
  if (gesture) return;
  const bounds = viewport.getBoundingClientRect();
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1);
  const nextZoom = camera.zoom * Math.exp(-delta * .0016);
  if (Math.min(MAX_ZOOM, Math.max(.04, nextZoom)) === camera.zoom) return;
  beginMotion();
  setZoom(nextZoom, event.clientX - bounds.left, event.clientY - bounds.top, true);
  motionTimeout = setTimeout(endMotion, 120);
}, { passive: false });

zoomLevel.addEventListener("focus", () => {
  zoomEditStart = zoomLevel.value;
  zoomLevel.select();
});
zoomLevel.addEventListener("blur", () => {
  const original = zoomEditStart;
  zoomEditStart = undefined;
  const value = zoomLevel.value.trim();
  if (value && value !== original && Number.isFinite(Number(value))) setZoom(Number(value) / 100 * ZOOM_UNIT);
  zoomLevel.value = String(Math.round(camera.zoom * 1000) / 10);
});
zoomLevel.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    zoomLevel.value = zoomEditStart ?? zoomLevel.value;
    event.stopPropagation();
  } else if (event.key !== "Enter") {
    return;
  }
  event.preventDefault();
  zoomLevel.blur();
});

$("#zoom-in").addEventListener("click", () => zoomBy(1.23));
$("#zoom-out").addEventListener("click", () => zoomBy(1 / 1.23));
function centerOnArche() {
  following = null;
  fitted = false;
  home = true;
  syncCamera();
  endMotion();
}
$("#zoom-reset").addEventListener("click", centerOnArche);
mobileZoom.addEventListener("click", centerOnArche);
completedToggle.addEventListener("click", () => {
  if (workspace.view === "minor") {
    workspace.hideCompletedTasks = !workspace.hideCompletedTasks || undefined;
    save();
    syncCompletedToggle();
    renderCollection();
    return;
  }
  graph.hideCompleted = !graph.hideCompleted;
  if (graph.hideCompleted) {
    for (const node of graph.nodes) {
      if (node.complete && node.mapVisibility === "visible") delete node.mapVisibility;
    }
  }
  save();
  refresh();
});
function syncLinearToggle() {
  const label = linearView ? "Show orbit view" : "Show left-to-right view";
  linearToggle.setAttribute("aria-pressed", linearView);
  linearToggle.setAttribute("aria-label", label);
  linearToggle.title = label;
  $("#map").classList.toggle("linear", linearView);
}
syncLinearToggle();
linearToggle.addEventListener("click", () => {
  linearView = !linearView;
  localStorage.setItem(LINEAR_KEY, linearView ? "1" : "0");
  syncLinearToggle();
  following = null;
  fitted = false;
  home = true;
  refresh();
});
$("#fit").addEventListener("click", () => {
  fitted = true;
  following = null;
  syncCamera();
});
newButton.addEventListener("click", () => {
  if (workspace.view === "tree") {
    openForm(null);
  }
  else openCollectionEditor(workspace.view);
});
$("#details-button").addEventListener("click", () => {
  if (workspace.view !== "tree") {
    workspace.view = "tree";
    resetMapView();
    save();
  }
  if (drawerMode === "details") {
    closeDrawer();
    return;
  }
  selected = null;
  selectedEdge = null;
  drawerMode = "details";
  refresh();
});
$("#cancel-form").addEventListener("click", () => dialog.close());
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || dialog.open || editDialog.open || mobileMenu.open) return;
  if (!mapList.hidden) { closeMapMenu(); return; }
  if (!datePanel.hidden) { closeDatePanel(); return; }
  if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable='true']")) return;
  if (connectionSource) cancelConnection();
  else if (insideTree() && workspace.view === "tree") leaveView();
  else if (drawerMode) closeDrawer();
});

function updateResponsiveControls() {
  const mobile = mobileLayout.matches;
  const actions = $("#file-actions");
  const links = $("#workspace-links");
  const mobileActions = $("#mobile-menu-actions");
  if (mobile) {
    mobileActions.append(actions, links);
    $(".map-filters").append(newButton);
    $("#current-event-label").after($("#gains-summary"));
  } else {
    if (mobileMenu.open) mobileMenu.close();
    $("#header-actions").prepend(actions, newButton);
    $(".map-toolbar").append($("#gains-summary"));
    $("#map").append(links);
  }
  const zoomActions = mobile ? $("#mobile-quick-controls") : $("#desktop-zoom");
  zoomActions.append($("#fit"), completedToggle, linearToggle);
  $("#details-button").hidden = !mobile && workspace.view !== "tree";
  fitCurrentPill();
}

$("#mobile-menu-button").addEventListener("click", () => {
  const title = $("#mobile-menu-title");
  title.tabIndex = -1;
  mobileMenu.showModal();
  title.focus({ preventScroll: true });
});
for (const modal of [dialog, editDialog]) {
  let pressedBackdrop = false;
  const outside = (event) => {
    if (event.target !== modal) return false;
    const box = modal.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  };
  modal.addEventListener("pointerdown", (event) => { pressedBackdrop = outside(event); });
  modal.addEventListener("click", (event) => {
    if (pressedBackdrop && outside(event)) modal.close();
    pressedBackdrop = false;
  });
}
$("#mobile-menu-close").addEventListener("click", () => mobileMenu.close());
mobileMenu.addEventListener("click", (event) => {
  if (event.target.closest("#mobile-menu-actions button")) {
    mobileMenu.close();
  } else if (event.target === mobileMenu && event.clientX < mobileMenu.getBoundingClientRect().left) {
    mobileMenu.close();
  }
}, { capture: true });
mobileLayout.addEventListener?.("change", updateResponsiveControls);
addEventListener("resize", () => {
  fitCurrentPill();
  placeBoardScroll();
});
document.fonts?.ready.then(fitCurrentPill);
updateResponsiveControls();

updateView();
restoreRunningTimer();
const locksChanged = enforceTaskLocks();
refresh();
if (migrated || locksChanged) save();
new ResizeObserver(syncCamera).observe(viewport);
