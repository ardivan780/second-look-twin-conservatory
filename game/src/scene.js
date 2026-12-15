// Second Look — The Twin Conservatory: pure scene model.
// A panel is a list of items on fixed anchors. Panel B is panel A plus K
// recorded mutations; an independent verifier re-derives the differences
// by comparing the two item lists anchor by anchor. No Math.random and no
// Date.now anywhere in this module: every scene comes from a seeded RNG,
// so the same seed always grows the same twin glasshouses.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Colour pairs are chosen so a swap always changes luminance a lot, never
// hue alone: a difference must stay readable for colour-blind inspectors.
export const PALETTE = [
  { name: 'crimson', main: '#c62828', dark: '#7f1414', light: '#ef9a9a', lum: 0.16 },
  { name: 'cream', main: '#f6e7c1', dark: '#c9a86a', light: '#fff8e1', lum: 0.82 },
  { name: 'teal', main: '#00838f', dark: '#004d57', light: '#4fb3bf', lum: 0.20 },
  { name: 'amber', main: '#ffb300', dark: '#c68400', light: '#ffe082', lum: 0.55 },
  { name: 'violet', main: '#6a1b9a', dark: '#38006b', light: '#ba68c8', lum: 0.10 },
  { name: 'mint', main: '#a7e8bd', dark: '#4c9a6c', light: '#e2f7e9', lum: 0.72 },
  { name: 'navy', main: '#1a3a6b', dark: '#0a1e3d', light: '#5b84c4', lum: 0.06 },
  { name: 'coral', main: '#ff8a65', dark: '#d84315', light: '#ffccbc', lum: 0.42 },
  { name: 'forest', main: '#2e7d32', dark: '#144d18', light: '#81c784', lum: 0.18 },
  { name: 'rose', main: '#f8bbd0', dark: '#c2185b', light: '#fce4ec', lum: 0.68 },
];

export const WINGS = [
  {
    id: 'fern', name: 'Fern House', tagline: 'Morning mist and green patience.',
    sky: ['#dff3e2', '#a9d8b4'], glass: '#eefaf0', floor: '#7a5c3e', accent: '#2e7d32',
    kinds: ['fern', 'sprout', 'mushroom', 'snail', 'pot', 'can', 'cat', 'butterfly', 'lantern', 'book', 'basket', 'frog'],
    diffs: 5, tier: 1,
  },
  {
    id: 'orchid', name: 'Orchid Gallery', tagline: 'Polite flowers, impolite secrets.',
    sky: ['#fde7f3', '#f3c6e0'], glass: '#fff5fa', floor: '#6d4c5e', accent: '#ad1457',
    kinds: ['orchid', 'flower', 'teapot', 'candle', 'bird', 'pot', 'book', 'bottle', 'butterfly', 'key', 'basket', 'cat'],
    diffs: 6, tier: 2,
  },
  {
    id: 'desert', name: 'Desert Dome', tagline: 'Everything here survives on spite and sunlight.',
    sky: ['#fff3d6', '#f7cf8b'], glass: '#fffaf0', floor: '#b07a45', accent: '#e65100',
    kinds: ['cactus', 'rock', 'shell', 'sprout', 'pot', 'lantern', 'clock', 'basket', 'bird', 'bottle', 'umbrella', 'snail'],
    diffs: 6, tier: 2,
  },
  {
    id: 'pond', name: 'Pond Room', tagline: 'The frogs know. The frogs always know.',
    sky: ['#dff2f7', '#a8d8e8'], glass: '#f2fbfe', floor: '#4e6e5d', accent: '#0277bd',
    kinds: ['lily', 'frog', 'flower', 'shell', 'can', 'umbrella', 'cat', 'butterfly', 'lantern', 'teapot', 'sprout', 'rock'],
    diffs: 7, tier: 3,
  },
  {
    id: 'night', name: 'Night Bloom Wing', tagline: 'Open after dark. Closed to excuses.',
    sky: ['#232a5e', '#3d2a6b'], glass: '#2c356e', floor: '#2a2440', accent: '#ffd54f',
    kinds: ['moonflower', 'lantern', 'candle', 'star', 'cat', 'mushroom', 'orchid', 'key', 'book', 'bird', 'bottle', 'fern'],
    diffs: 7, tier: 3,
  },
  {
    id: 'alpine', name: 'Alpine Cold House', tagline: 'Crisp air, crisper alibis.',
    sky: ['#e8f4fb', '#c3e2f2'], glass: '#f7fcff', floor: '#5d6d7e', accent: '#1565c0',
    kinds: ['pine', 'rock', 'candle', 'lantern', 'clock', 'basket', 'bird', 'mushroom', 'pot', 'book', 'star', 'cat'],
    diffs: 8, tier: 4,
  },
];

// Which mutation types each difficulty tier may use. New types are taught
// one wing at a time instead of arriving all at once.
export const TIER_TYPES = {
  1: ['missing', 'added', 'color'],
  2: ['missing', 'added', 'color', 'moved', 'detail'],
  3: ['missing', 'added', 'color', 'moved', 'detail', 'count', 'pattern'],
  4: ['missing', 'added', 'color', 'moved', 'detail', 'count', 'pattern', 'mirror', 'size'],
};

const DETAIL_KINDS = new Set(['lantern', 'candle', 'moonflower', 'orchid', 'flower', 'lily', 'cat', 'bird', 'frog', 'clock', 'book', 'umbrella', 'teapot', 'bottle']);
const COUNT_KINDS = new Set(['flower', 'orchid', 'mushroom', 'candle', 'star', 'shell', 'sprout', 'lily', 'moonflower']);
const PATTERN_KINDS = new Set(['pot', 'book', 'umbrella', 'basket', 'flower', 'orchid', 'cactus', 'rock']);
const MIRROR_KINDS = new Set(['cat', 'bird', 'teapot', 'can', 'umbrella', 'snail', 'key', 'frog']);

// 30 anchors in panel space (560 x 440). Zones keep props believable:
// lanterns hang, books sit on shelves, frogs stay near the floor.
function buildAnchors() {
  const rows = [
    { zone: 'hang', y: 74, xs: [66, 156, 246, 336, 426, 502] },
    { zone: 'shelf', y: 164, xs: [54, 132, 210, 288, 366, 444, 508] },
    { zone: 'mid', y: 222, xs: [94, 184, 274, 364, 454] },
    { zone: 'bench', y: 300, xs: [60, 146, 232, 318, 404, 488] },
    { zone: 'floor', y: 392, xs: [66, 152, 238, 324, 410, 492] },
  ];
  const anchors = [];
  for (const row of rows) {
    for (const x of row.xs) {
      anchors.push({ id: anchors.length, x, y: row.y, zone: row.zone });
    }
  }
  return anchors;
}
export const ANCHORS = buildAnchors();

const ZONE_KINDS = {
  hang: ['lantern', 'orchid', 'butterfly', 'bird', 'star', 'moonflower', 'fern'],
  shelf: ['pot', 'book', 'bottle', 'teapot', 'candle', 'key', 'flower', 'mushroom', 'clock', 'shell'],
  mid: ['butterfly', 'bird', 'orchid', 'moonflower', 'flower', 'lantern', 'star'],
  bench: ['cat', 'can', 'basket', 'fern', 'flower', 'clock', 'snail', 'teapot', 'pot', 'cactus'],
  floor: ['fern', 'cactus', 'lily', 'frog', 'rock', 'shell', 'mushroom', 'sprout', 'pine', 'cat', 'basket'],
};

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function shuffled(rng, list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeItem(rng, wing, anchor, kindCounts = null) {
  let allowed = ZONE_KINDS[anchor.zone].filter((k) => wing.kinds.includes(k));
  if (kindCounts) {
    // Variety is readability: no prop kind appears more than twice.
    const fresh = allowed.filter((k) => (kindCounts.get(k) || 0) < 2);
    if (fresh.length) allowed = fresh;
  }
  const kind = allowed.length ? pick(rng, allowed) : pick(rng, wing.kinds);
  if (kindCounts) kindCounts.set(kind, (kindCounts.get(kind) || 0) + 1);
  return {
    anchor: anchor.id,
    kind,
    color: Math.floor(rng() * PALETTE.length),
    pattern: Math.floor(rng() * 3),
    detail: rng() < 0.5 ? 0 : 1,
    count: 1 + Math.floor(rng() * 3),
    mirror: false,
    dx: 0,
    dy: 0,
    scale: 1,
  };
}

function cloneItems(items) {
  return items.map((it) => ({ ...it }));
}

// One mutation changes exactly one field of exactly one item (or removes /
// adds one item), so the verifier can name the type unambiguously.
function applyMutation(rng, wing, itemsA, itemsB, anchor, type) {
  const inA = itemsA.find((it) => it.anchor === anchor.id);
  const inB = itemsB.find((it) => it.anchor === anchor.id);
  if (type === 'added') {
    if (inA || inB) return null;
    const item = makeItem(rng, wing, anchor);
    itemsB.push(item);
    return { anchor: anchor.id, type, kind: item.kind };
  }
  if (!inA || !inB) return null;
  if (type === 'missing') {
    itemsB.splice(itemsB.indexOf(inB), 1);
    return { anchor: anchor.id, type, kind: inA.kind };
  }
  if (type === 'color') {
    const options = PALETTE.map((c, i) => i).filter(
      (i) => Math.abs(PALETTE[i].lum - PALETTE[inA.color].lum) >= 0.3,
    );
    if (!options.length) return null;
    inB.color = pick(rng, options);
  } else if (type === 'moved') {
    const dir = rng() < 0.5 ? -1 : 1;
    inB.dx = dir * (26 + Math.floor(rng() * 10));
    inB.dy = rng() < 0.5 ? -12 : 0;
  } else if (type === 'detail') {
    if (!DETAIL_KINDS.has(inA.kind)) return null;
    inB.detail = inA.detail === 1 ? 0 : 1;
  } else if (type === 'count') {
    if (!COUNT_KINDS.has(inA.kind)) return null;
    inB.count = inA.count >= 3 ? inA.count - 1 : inA.count + 1;
  } else if (type === 'pattern') {
    if (!PATTERN_KINDS.has(inA.kind)) return null;
    inB.pattern = (inA.pattern + 1 + Math.floor(rng() * 2)) % 3;
  } else if (type === 'mirror') {
    if (!MIRROR_KINDS.has(inA.kind)) return null;
    inB.mirror = !inA.mirror;
  } else if (type === 'size') {
    // Only ever a bold resize: timid resizes are the most hated
    // difference in the genre, so ours are at least 40 percent.
    inB.scale = rng() < 0.5 ? 1.45 : 0.62;
  } else {
    return null;
  }
  return { anchor: anchor.id, type, kind: inA.kind };
}

function quadrantOf(anchor) {
  return (anchor.x < 280 ? 0 : 1) + (anchor.y < 232 ? 0 : 2);
}

const CAPTIONS = {
  missing: [
    'The {kind} has slipped away while nobody was watering.',
    'Someone borrowed the {kind}. The journal notes the empty space.',
    'The {kind} is gone. A small, polite mystery.',
  ],
  added: [
    'A {kind} appeared overnight. Nobody will admit to carrying it in.',
    'New arrival: one {kind}, still pretending it always lived here.',
    'The {kind} was not here at dawn. The glasshouse keeps its secrets.',
  ],
  color: [
    'The {kind} changed its colours, as if dressed for a rival gardener.',
    'Same {kind}, new outfit. Very suspicious tailoring.',
    'The {kind} blushes a different shade today.',
  ],
  moved: [
    'The {kind} wandered a few steps from its post.',
    'The {kind} has been nudged. Tiny footprints of intent.',
    'Moved, the {kind} now watches a different corner.',
  ],
  detail: [
    'The {kind} is not quite as it was. Look closer, inspector.',
    'A small state change in the {kind}: open, shut, awake, asleep.',
    'The {kind} flipped its mood between dawns.',
  ],
  count: [
    'Count the {kind} again. The number has been edited.',
    'One more, one less: the {kind} keeps its own arithmetic.',
    'The {kind} multiplied quietly, or thought better of it.',
  ],
  pattern: [
    'The pattern on the {kind} was repainted in the night.',
    'Stripes, dots, plain: the {kind} cannot decide.',
    'Someone redecorated the {kind} and left no signature.',
  ],
  mirror: [
    'The {kind} now faces the other way, watching the rival wing.',
    'Turned about, the {kind} pretends it meant to do that.',
    'The {kind} swapped sides with its own reflection.',
  ],
  size: [
    'The {kind} grew boldly, or shrank with embarrassment.',
    'A growth spurt, or a retreat: the {kind} changed size.',
    'The {kind} is noticeably grander, or humbler, than yesterday.',
  ],
};

const KIND_LABEL = {
  fern: 'fern', orchid: 'orchid', cactus: 'cactus', lily: 'pond lily',
  moonflower: 'moonflower', pine: 'pine sapling', pot: 'clay pot',
  lantern: 'lantern', can: 'watering can', cat: 'cat', bird: 'songbird',
  frog: 'frog', butterfly: 'butterfly', teapot: 'teapot', book: 'field book',
  key: 'brass key', mushroom: 'mushroom', snail: 'snail', clock: 'clock',
  umbrella: 'umbrella', basket: 'basket', bottle: 'glass bottle',
  candle: 'candle', star: 'paper star', shell: 'shell', rock: 'river rock',
  flower: 'flower', sprout: 'sprout',
};

export function captionFor(mutation, seed) {
  const rng = mulberry32(hashSeed(`${seed}:${mutation.anchor}:${mutation.type}`));
  const template = pick(rng, CAPTIONS[mutation.type]);
  return template.replace('{kind}', KIND_LABEL[mutation.kind] || mutation.kind);
}

// Grow one pair of twin panels. Deterministic in (wing, seed, diffCount).
export function generatePair(wingIndex, seed, diffCount) {
  const wing = WINGS[wingIndex];
  const rng = mulberry32(hashSeed(`second-look:${wing.id}:${seed}`));
  // Fill row by row so no shelf looks abandoned: 25 props, 5 empty
  // anchors left for "added" differences.
  const rowFill = { hang: 5, shelf: 6, mid: 4, bench: 5, floor: 5 };
  const chosen = [];
  for (const zone of Object.keys(rowFill)) {
    const row = shuffled(rng, ANCHORS.filter((a) => a.zone === zone));
    chosen.push(...row.slice(0, rowFill[zone]));
  }
  const kindCounts = new Map();
  const itemsA = shuffled(rng, chosen).map((a) => makeItem(rng, wing, a, kindCounts));
  itemsA.sort((a, b) => a.anchor - b.anchor);
  const itemsB = cloneItems(itemsA);
  const occupied = new Set(itemsA.map((it) => it.anchor));
  const emptyAnchors = ANCHORS.filter((a) => !occupied.has(a.id));
  const types = TIER_TYPES[wing.tier];

  const mutations = [];
  const usedAnchors = new Set();
  const usedQuadrants = new Set();

  const tryMutate = (anchor, type) => {
    if (usedAnchors.has(anchor.id)) return false;
    for (const m of mutations) {
      const other = ANCHORS[m.anchor];
      const dx = other.x - anchor.x;
      const dy = other.y - anchor.y;
      if (dx * dx + dy * dy < 92 * 92) return false; // keep differences apart
    }
    const snapshot = cloneItems(itemsB);
    const result = applyMutation(rng, wing, itemsA, itemsB, anchor, type);
    if (!result) {
      itemsB.length = 0;
      itemsB.push(...snapshot);
      return false;
    }
    mutations.push(result);
    usedAnchors.add(anchor.id);
    usedQuadrants.add(quadrantOf(anchor));
    return true;
  };

  // First difference: gentle and central, so the first win comes quickly.
  const central = ANCHORS.slice().sort((a, b) => {
    const da = (a.x - 280) ** 2 + (a.y - 232) ** 2;
    const db = (b.x - 280) ** 2 + (b.y - 232) ** 2;
    return da - db;
  });
  for (const anchor of central) {
    const gentle = occupied.has(anchor.id) ? pick(rng, ['missing', 'color']) : 'added';
    if (tryMutate(anchor, gentle)) break;
  }

  // The rest: round-robin across quadrants, types shuffled so every
  // unlocked type gets taught across a wing.
  let guard = 0;
  const typeQueue = shuffled(rng, types.concat(types));
  while (mutations.length < diffCount && guard < 4000) {
    guard++;
    const type = typeQueue[guard % typeQueue.length];
    const pool = type === 'added' ? emptyAnchors : ANCHORS.filter((a) => occupied.has(a.id));
    const ordered = shuffled(rng, pool).sort((a, b) => {
      const qa = usedQuadrants.has(quadrantOf(a)) ? 1 : 0;
      const qb = usedQuadrants.has(quadrantOf(b)) ? 1 : 0;
      return qa - qb;
    });
    let placed = false;
    for (const anchor of ordered) {
      if (tryMutate(anchor, type)) { placed = true; break; }
    }
    if (!placed) {
      // Fall back to the always-possible types before giving up.
      for (const anchor of shuffled(rng, ANCHORS)) {
        const fallback = occupied.has(anchor.id) ? 'color' : 'added';
        if (tryMutate(anchor, fallback)) break;
      }
    }
  }

  mutations.sort((a, b) => a.anchor - b.anchor);
  for (const m of mutations) m.caption = captionFor(m, seed);
  itemsB.sort((a, b) => a.anchor - b.anchor);
  return { wing, seed, itemsA, itemsB, mutations };
}

// Independent verifier: compares the two item lists without knowing what
// the generator intended, and names each difference from the field that
// changed. If this disagrees with the mutation list, the answer key is
// wrong and the pair must never ship.
export function verifyPair(itemsA, itemsB) {
  const byAnchorA = new Map(itemsA.map((it) => [it.anchor, it]));
  const byAnchorB = new Map(itemsB.map((it) => [it.anchor, it]));
  const diffs = [];
  const all = new Set([...byAnchorA.keys(), ...byAnchorB.keys()]);
  for (const anchor of [...all].sort((a, b) => a - b)) {
    const a = byAnchorA.get(anchor);
    const b = byAnchorB.get(anchor);
    if (a && !b) { diffs.push({ anchor, type: 'missing', kind: a.kind }); continue; }
    if (!a && b) { diffs.push({ anchor, type: 'added', kind: b.kind }); continue; }
    if (a.kind !== b.kind) { diffs.push({ anchor, type: 'kind', kind: a.kind }); continue; }
    const changed = [];
    if (a.color !== b.color) changed.push('color');
    if (a.dx !== b.dx || a.dy !== b.dy) changed.push('moved');
    if (a.detail !== b.detail) changed.push('detail');
    if (a.count !== b.count) changed.push('count');
    if (a.pattern !== b.pattern) changed.push('pattern');
    if (a.mirror !== b.mirror) changed.push('mirror');
    if (a.scale !== b.scale) changed.push('size');
    if (changed.length === 1) diffs.push({ anchor, type: changed[0], kind: a.kind });
    else if (changed.length > 1) diffs.push({ anchor, type: `multi:${changed.join('+')}`, kind: a.kind });
  }
  return diffs;
}

// Story Tour: 24 hand-seeded pairs, four per wing, difficulty rising.
export function storyLevel(index) {
  const wingIndex = Math.floor(index / 4);
  const step = index % 4;
  const wing = WINGS[wingIndex];
  return {
    wingIndex,
    step,
    seed: 1000 + wingIndex * 100 + step * 17 + 11,
    diffs: wing.diffs + (step >= 2 ? 1 : 0),
    title: `${wing.name} ${['I', 'II', 'III', 'IV'][step]}`,
  };
}

export function dailySeed(dateText) {
  return hashSeed(`daily-twin:${dateText}`) % 100000;
}
