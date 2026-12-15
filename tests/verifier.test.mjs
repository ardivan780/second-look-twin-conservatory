// Answer-key proof for Second Look: the independent verifier must
// reproduce the generator's mutation list exactly, for 1000 seeds across
// every wing, deterministically, with quadrant spread and every mutation
// type appearing. Run: node tests/verifier.test.mjs
import { ANCHORS, WINGS, generatePair, storyLevel, verifyPair } from '../game/src/scene.js';

let failures = 0;
const fail = (msg) => { failures++; console.error('FAIL', msg); };
const typeCounts = {};
let minQuadrants = 9;

for (let s = 1; s <= 1000; s++) {
  const wingIndex = s % WINGS.length;
  const diffs = WINGS[wingIndex].diffs + (s % 3);
  const seed = s * 7 + 1;
  const pair = generatePair(wingIndex, seed, diffs);
  const verified = verifyPair(pair.itemsA, pair.itemsB);
  const key = (m) => `${m.anchor}:${m.type}:${m.kind}`;
  if (JSON.stringify(verified.map(key)) !== JSON.stringify(pair.mutations.map(key))) {
    fail(`seed ${seed} wing ${wingIndex}: verifier disagrees with mutation list`);
  }
  if (pair.mutations.length !== diffs) fail(`seed ${seed}: ${pair.mutations.length} mutations, wanted ${diffs}`);
  const anchors = pair.mutations.map((m) => m.anchor);
  if (new Set(anchors).size !== anchors.length) fail(`seed ${seed}: double-mutated anchor`);
  const again = generatePair(wingIndex, seed, diffs);
  if (JSON.stringify(again) !== JSON.stringify(pair)) fail(`seed ${seed}: not deterministic`);
  const quadrants = new Set(pair.mutations.map((m) => {
    const a = ANCHORS[m.anchor];
    return (a.x < 280 ? 0 : 1) + (a.y < 232 ? 0 : 2);
  }));
  minQuadrants = Math.min(minQuadrants, quadrants.size);
  for (const m of pair.mutations) typeCounts[m.type] = (typeCounts[m.type] || 0) + 1;
}

for (const type of ['missing', 'added', 'color', 'moved', 'detail', 'count', 'pattern', 'mirror', 'size']) {
  if (!typeCounts[type]) fail(`mutation type never appears: ${type}`);
}
if (minQuadrants < 3) fail(`quadrant spread too thin: min ${minQuadrants}`);

// All 24 story levels generate and verify.
for (let i = 0; i < 24; i++) {
  const level = storyLevel(i);
  const pair = generatePair(level.wingIndex, level.seed, level.diffs);
  const verified = verifyPair(pair.itemsA, pair.itemsB);
  if (verified.length !== level.diffs) fail(`story level ${i}: ${verified.length} diffs, wanted ${level.diffs}`);
}

console.log('mutation types over 1000 seeds:', typeCounts);
console.log('minimum quadrants covered by one pair:', minQuadrants);
if (failures) {
  console.error(`${failures} failure(s)`);
  process.exit(1);
}
console.log('PASS verifier: 1000 seeds exact, deterministic, spread, all types; 24 story levels OK');
