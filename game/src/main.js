// Second Look — The Twin Conservatory: game shell.
// Screen flow is a small stack (title -> play -> pause/complete), the HUD
// updates on events, and every difference is a story beat pressed into
// the Field Journal. Scene generation lives in scene.js, art in props.js.
import { ANCHORS, WINGS, dailySeed, generatePair, storyLevel, verifyPair } from './scene.js';
import { drawScene } from './props.js';

const $ = (id) => document.getElementById(id);
const canvasA = $('panelA');
const canvasB = $('panelB');
const ctxA = canvasA.getContext('2d');
const ctxB = canvasB.getContext('2d');
const params = new URLSearchParams(location.search);

// ---------- persistent progress (player-side only) ----------
const store = {
  load() {
    try { return JSON.parse(localStorage.getItem('second-look') || '{}'); } catch { return {}; }
  },
  save(data) {
    try { localStorage.setItem('second-look', JSON.stringify(data)); } catch { /* private mode */ }
  },
};
const progress = Object.assign(
  { stamps: [], storyDone: [], storyStars: {}, bestSprint: 0, sound: true, contrast: false, motion: false },
  store.load(),
);
const stampSet = new Set(progress.stamps);
const JOURNAL_TOTAL = 168;
function journalPct() {
  return Math.min(100, Math.round((stampSet.size / JOURNAL_TOTAL) * 100));
}
function persist() {
  progress.stamps = [...stampSet];
  store.save(progress);
}

// ---------- procedural audio (WebAudio, no assets) ----------
let audioCtx = null;
let ambientNodes = null;
function ensureAudio() {
  if (!progress.sound) return null;
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq, dur = 0.35, type = 'sine', gain = 0.12, when = 0) {
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const t = ac.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
function chime(step) {
  tone(PENTATONIC[Math.min(step, PENTATONIC.length - 1)], 0.5, 'sine', 0.14);
  tone(PENTATONIC[Math.min(step, PENTATONIC.length - 1)] * 2, 0.3, 'triangle', 0.05);
}
function squeak() {
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const t = ac.currentTime;
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(700, t);
  osc.frequency.exponentialRampToValueAtTime(1150, t + 0.09);
  osc.frequency.exponentialRampToValueAtTime(620, t + 0.18);
  g.gain.setValueAtTime(0.07, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.22);
}
function startAmbient() {
  const ac = ensureAudio();
  if (!ac || ambientNodes) return;
  const gain = ac.createGain();
  gain.gain.value = 0.018;
  const oscs = [196, 294, 392].map((f) => {
    const o = ac.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    o.connect(gain);
    o.start();
    return o;
  });
  gain.connect(ac.destination);
  ambientNodes = { gain, oscs };
}
function stopAmbient() {
  if (!ambientNodes) return;
  ambientNodes.oscs.forEach((o) => { try { o.stop(); } catch { /* done */ } });
  ambientNodes = null;
}

// ---------- game state ----------
const S = {
  screen: 'title', // title | play | pause | complete
  mode: 'story',
  wingIndex: 0,
  seed: 1011,
  diffs: 5,
  title: 'Fern House I',
  storyIndex: 0,
  round: 0,
  pair: null,
  found: new Set(),
  ringT: new Map(),
  mistakes: 0,
  hintsUsed: 0,
  hintTier: 0,
  hintAnchor: null,
  hintQuadrant: null,
  score: 0,
  streak: 0,
  timeLeft: 75,
  lastTick: null,
  focusAnchor: null,
  pokeAnchor: null,
  pokeT: 0,
  wrong: [],
  lens: { on: false, x: 280, y: 220 },
  time: 0,
  solved: false,
};

function caption(text, pop = true) {
  const el = $('caption');
  el.textContent = text;
  if (pop && !progress.motion) {
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }
}

function refreshHud() {
  const total = S.pair ? S.pair.mutations.length : S.diffs;
  $('wherePill').textContent = S.mode === 'story' ? `${S.title} · Story Tour` : S.title;
  $('countPill').textContent = `Found ${S.found.size} / ${total}`;
  $('leafCount').textContent = `🌿 ${S.found.size}/${total}`;
  $('bloomFill').style.width = `${total ? (S.found.size / total) * 100 : 0}%`;
  $('journalPct').textContent = `${journalPct()}% collected`;
  $('titleJournal').textContent = `${journalPct()}% collected`;
  const sprint = S.mode === 'sprint';
  $('timerPill').hidden = !sprint;
  $('scorePill').hidden = !(sprint || S.mode === 'endless');
  if (sprint) {
    $('timerPill').textContent = `⏱ ${Math.max(0, S.timeLeft).toFixed(1)}s`;
    $('timerPill').classList.toggle('warn', S.timeLeft < 12);
  }
  $('scorePill').textContent = `Score ${S.score} · Streak ×${S.streak}`;
  $('lensBtn').classList.toggle('on', S.lens.on);
  $('soundBtn').textContent = progress.sound ? '🔔 Sound' : '🔇 Muted';
  $('spineNote').textContent = S.lens.on ? 'Lens synced on both' : 'Click either panel';
}

function startPair({ mode, wingIndex, seed, diffs, title, storyIndex = null, round = 0, keepScore = false }) {
  S.mode = mode;
  S.wingIndex = wingIndex;
  S.seed = seed;
  S.diffs = diffs;
  S.title = title;
  if (storyIndex != null) S.storyIndex = storyIndex;
  S.round = round;
  S.pair = generatePair(wingIndex, seed, diffs);
  // The answer key must prove itself before a player ever sees the pair.
  const check = verifyPair(S.pair.itemsA, S.pair.itemsB);
  const key = (m) => `${m.anchor}:${m.type}`;
  if (JSON.stringify(check.map(key)) !== JSON.stringify(S.pair.mutations.map(key))) {
    throw new Error('verifier disagreement: refusing to serve an unfair pair');
  }
  S.found = new Set();
  S.ringT = new Map();
  S.mistakes = 0;
  S.hintsUsed = 0;
  S.hintTier = 0;
  S.hintAnchor = null;
  S.hintQuadrant = null;
  S.streak = keepScore ? S.streak : 0;
  if (!keepScore) S.score = 0;
  if (mode === 'sprint' && !keepScore) S.timeLeft = 75;
  S.focusAnchor = null;
  S.pokeAnchor = null;
  S.wrong = [];
  S.solved = false;
  S.screen = 'play';
  $('titleOverlay').hidden = true;
  $('pauseOverlay').hidden = true;
  $('completeOverlay').hidden = true;
  $('nextBtn').hidden = true;
  caption(`The ${WINGS[wingIndex].name} twins disagree in ${diffs} places. ${WINGS[wingIndex].tagline}`);
  refreshHud();
}

function startStory(index) {
  const level = storyLevel(Math.min(index, 23));
  startPair({
    mode: 'story', wingIndex: level.wingIndex, seed: level.seed,
    diffs: level.diffs, title: level.title, storyIndex: Math.min(index, 23),
  });
}
function startSprint(round = 0, keepScore = false) {
  const wingIndex = round % WINGS.length;
  startPair({
    mode: 'sprint', wingIndex, seed: 5000 + round * 131,
    diffs: Math.min(9, 6 + Math.floor(round / 2)),
    title: `${WINGS[wingIndex].name} Sprint · Round ${round + 1}`,
    round, keepScore,
  });
}
function startDaily() {
  const now = new Date();
  const dateText = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const wingIndex = (now.getDate() + now.getMonth()) % WINGS.length;
  startPair({
    mode: 'daily', wingIndex, seed: dailySeed(dateText), diffs: 7,
    title: `${WINGS[wingIndex].name} · ${dateText}`,
  });
}
function startEndless(round = 0, keepScore = false) {
  const wingIndex = round % WINGS.length;
  startPair({
    mode: 'endless', wingIndex, seed: 9000 + round * 733,
    diffs: Math.min(10, 5 + Math.floor(round / 2)),
    title: `${WINGS[wingIndex].name} · Atlas ${round + 1}`,
    round, keepScore,
  });
}

function starsFor() {
  let stars = 3;
  if (S.mistakes > 2) stars--;
  if (S.hintsUsed > 1) stars--;
  if (S.mistakes > 6 || S.hintsUsed > 3) stars--;
  return Math.max(1, stars);
}

function floatScore(panel, x, y, text) {
  if (progress.motion) return;
  const wrap = panel === 'A' ? $('wrapA') : $('wrapB');
  const canvas = panel === 'A' ? canvasA : canvasB;
  const el = document.createElement('div');
  el.className = 'floatScore';
  el.textContent = text;
  el.style.left = `${canvas.offsetLeft + (x / 560) * canvas.clientWidth - 18}px`;
  el.style.top = `${canvas.offsetTop + (y / 440) * canvas.clientHeight - 30}px`;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 1050);
}

function markFound(mutation, panel = 'B') {
  if (S.found.has(mutation.anchor)) return;
  S.found.add(mutation.anchor);
  S.ringT.set(mutation.anchor, S.time);
  S.hintTier = 0;
  S.hintAnchor = null;
  S.hintQuadrant = null;
  S.streak++;
  const gained = 100 + (S.streak - 1) * 10;
  S.score += gained;
  stampSet.add(`${WINGS[S.wingIndex].id}:${mutation.type}:${mutation.kind}`);
  persist();
  chime(S.found.size - 1);
  const a = ANCHORS[mutation.anchor];
  floatScore(panel, a.x, a.y, `+${gained}`);
  caption(`✿ ${mutation.caption}`);
  refreshHud();
  if (S.found.size >= S.pair.mutations.length) solvePair();
}

function solvePair() {
  S.solved = true;
  S.screen = 'complete';
  const stars = starsFor();
  if (S.mode === 'story') {
    if (!progress.storyDone.includes(S.storyIndex)) progress.storyDone.push(S.storyIndex);
    progress.storyStars[S.storyIndex] = Math.max(progress.storyStars[S.storyIndex] || 0, stars);
    persist();
  }
  if (S.mode === 'sprint') {
    S.score += Math.round(Math.max(0, S.timeLeft)) * 5;
    S.timeLeft += 20;
    progress.bestSprint = Math.max(progress.bestSprint, S.score);
    persist();
  }
  tone(659.25, 0.4, 'sine', 0.12, 0);
  tone(783.99, 0.4, 'sine', 0.12, 0.12);
  tone(1046.5, 0.6, 'sine', 0.12, 0.24);
  $('completeTitle').textContent = S.mode === 'sprint' ? 'Round bloomed!' : 'Pair solved, inspector!';
  $('completeStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('completeStamp').textContent = `✿ ${S.pair.mutations.length} discoveries pressed into the Field Journal`;
  $('completeText').textContent =
    `${S.title}: ${S.found.size} differences, ${S.mistakes} pokes, ${S.hintsUsed} hints. ` +
    `Journal ${journalPct()}% collected.` +
    (S.mode === 'sprint' ? ` Score ${S.score}, +20s on the clock.` : ' The conservatory blooms a little brighter.');
  $('nextBtn').hidden = false;
  setTimeout(() => { if (S.screen === 'complete') $('completeOverlay').hidden = false; }, progress.motion ? 60 : 650);
  refreshHud();
}

function nextPair() {
  $('completeOverlay').hidden = true;
  if (S.mode === 'story') startStory((S.storyIndex + 1) % 24);
  else if (S.mode === 'sprint') startSprint(S.round + 1, true);
  else if (S.mode === 'endless') startEndless(S.round + 1, true);
  else startStory(0);
}

// Clicking either panel counts; the hit radius is generous (about 1.6x
// the visual prop) so a correct spot never feels unregistered.
const HIT_RADIUS = 58;
function clickAt(panel, x, y) {
  if (S.screen !== 'play' || !S.pair) return 'ignored';
  ensureAudio();
  startAmbient();
  let best = null;
  let bestDist = HIT_RADIUS;
  for (const m of S.pair.mutations) {
    if (S.found.has(m.anchor)) continue;
    const a = ANCHORS[m.anchor];
    const item = (panel === 'A' ? S.pair.itemsA : S.pair.itemsB).find((it) => it.anchor === m.anchor);
    const ix = a.x + (item ? item.dx : 0);
    const iy = a.y + (item ? item.dy : 0);
    const d = Math.hypot(x - ix, y - iy);
    if (d < bestDist) { bestDist = d; best = m; }
  }
  if (best) {
    markFound(best, panel);
    return 'found';
  }
  // Wrong spot: poke the nearest prop. Relax modes never punish; the
  // Sprint charges three seconds, Photo-Hunt style.
  const items = panel === 'A' ? S.pair.itemsA : S.pair.itemsB;
  let poke = null;
  let pokeDist = 52;
  for (const item of items) {
    const a = ANCHORS[item.anchor];
    const d = Math.hypot(x - (a.x + item.dx), y - (a.y + item.dy));
    if (d < pokeDist) { pokeDist = d; poke = item; }
  }
  S.mistakes++;
  S.streak = 0;
  if (poke) {
    S.pokeAnchor = poke.anchor;
    S.pokeT = S.time;
    squeak();
  }
  if (S.mode === 'sprint') {
    S.timeLeft = Math.max(0, S.timeLeft - 3);
    S.wrong.push({ x, y, t: S.time, panel });
    caption('⏱ Wrong tap: −3 seconds. The dawn does not wait.');
    if (S.timeLeft <= 0) sprintTimeout();
  } else {
    caption(poke
      ? 'The prop wiggles, unbothered. That one is identical in both glasshouses.'
      : 'Only glass and good intentions there. Keep scanning, inspector.');
  }
  refreshHud();
  return 'wrong';
}

function sprintTimeout() {
  S.screen = 'complete';
  $('completeTitle').textContent = 'Dawn broke first';
  $('completeStars').textContent = '☆☆☆';
  $('completeStamp').textContent = `✿ Sprint score ${S.score} · best ${progress.bestSprint}`;
  $('completeText').textContent = `You found ${S.found.size} of ${S.pair.mutations.length} before the glass fogged. The twins keep the rest until tomorrow.`;
  $('nextBtn').hidden = false;
  $('completeOverlay').hidden = false;
}

// Hint ladder: quadrant -> pulse ring -> reveal. Always free, but each
// rung costs stars, so pride remains a renewable resource.
function useHint() {
  if (S.screen !== 'play' || !S.pair) return 0;
  const remaining = S.pair.mutations.filter((m) => !S.found.has(m.anchor));
  if (!remaining.length) return 0;
  if (S.hintTier === 0 || S.hintAnchor == null || S.found.has(S.hintAnchor)) {
    const target = remaining[0];
    S.hintAnchor = target.anchor;
    const a = ANCHORS[target.anchor];
    S.hintQuadrant = (a.x < 280 ? 0 : 1) + (a.y < 220 ? 0 : 2);
    S.hintTier = 1;
    S.hintsUsed++;
    caption('💡 One difference hides in the glowing quadrant of both panels.');
  } else if (S.hintTier === 1) {
    S.hintTier = 2;
    S.hintsUsed++;
    caption('💡 The pulsing ring is very close now. Compare the twins there.');
  } else {
    S.hintsUsed += 2;
    const target = S.pair.mutations.find((m) => m.anchor === S.hintAnchor);
    S.hintTier = 0;
    if (target) markFound(target, 'B');
    caption(`💡 Revealed. ${target ? target.caption : ''}`);
  }
  tone(880, 0.25, 'triangle', 0.08);
  refreshHud();
  return S.hintTier;
}

function setPaused(paused) {
  if (paused && S.screen === 'play') {
    S.screen = 'pause';
    $('pauseOverlay').hidden = false;
    stopAmbient();
  } else if (!paused && S.screen === 'pause') {
    S.screen = 'play';
    $('pauseOverlay').hidden = true;
    S.lastTick = null;
  }
}

function showMap() {
  S.screen = 'title';
  $('pauseOverlay').hidden = true;
  $('completeOverlay').hidden = true;
  buildWingGrid();
  $('titleOverlay').hidden = false;
  refreshHud();
}

function buildWingGrid() {
  const grid = $('wingGrid');
  grid.innerHTML = '';
  WINGS.forEach((wing, i) => {
    const btn = document.createElement('button');
    btn.className = wing.id === 'night' ? 'wing dark' : 'wing';
    btn.style.background = `linear-gradient(135deg, ${wing.sky[0]}, ${wing.sky[1]})`;
    const done = [0, 1, 2, 3].filter((s) => progress.storyDone.includes(i * 4 + s)).length;
    const stars = [0, 1, 2, 3].reduce((sum, s) => sum + (progress.storyStars[i * 4 + s] || 0), 0);
    btn.innerHTML = `<b>${['🌿', '🌸', '🌵', '🪷', '🌙', '🏔'][i]} ${wing.name}</b>` +
      `<span>${wing.tagline}</span>` +
      `<span class="meta">${wing.diffs}–${wing.diffs + 1} differences · ${done}/4 pairs · ${'★'.repeat(Math.min(3, stars))}${stars ? ` (${stars})` : ''}</span>`;
    btn.addEventListener('click', () => {
      ensureAudio(); startAmbient();
      const firstOpen = [0, 1, 2, 3].find((s) => !progress.storyDone.includes(i * 4 + s));
      startStory(i * 4 + (firstOpen == null ? 0 : firstOpen));
    });
    grid.appendChild(btn);
  });
  const totalStars = Object.values(progress.storyStars).reduce((a, b) => a + b, 0);
  $('titleStars').textContent = `${totalStars} / 72 story stars`;
}

// ---------- input ----------
function panelCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 560,
    y: ((event.clientY - rect.top) / rect.height) * 440,
  };
}
for (const [canvas, panel] of [[canvasA, 'A'], [canvasB, 'B']]) {
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = panelCoords(canvas, event);
    clickAt(panel, x, y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = panelCoords(canvas, event);
    S.lens.x = x;
    S.lens.y = y;
  });
}

function moveFocus(dx, dy) {
  const anchors = ANCHORS;
  const current = S.focusAnchor == null ? anchors[14] : anchors[S.focusAnchor];
  let best = null;
  let bestScore = Infinity;
  for (const a of anchors) {
    if (a.id === current.id) continue;
    const vx = a.x - current.x;
    const vy = a.y - current.y;
    if (dx && Math.sign(vx) !== dx) continue;
    if (dy && Math.sign(vy) !== dy) continue;
    const score = Math.abs(dx ? vy : vx) * 3 + Math.abs(dx ? vx : vy);
    if (score < bestScore) { bestScore = score; best = a; }
  }
  if (best) S.focusAnchor = best.id;
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'arrowleft') { moveFocus(-1, 0); event.preventDefault(); }
  else if (key === 'arrowright') { moveFocus(1, 0); event.preventDefault(); }
  else if (key === 'arrowup') { moveFocus(0, -1); event.preventDefault(); }
  else if (key === 'arrowdown') { moveFocus(0, 1); event.preventDefault(); }
  else if (key === 'enter' || key === ' ') {
    if (S.screen === 'play' && S.focusAnchor != null && document.activeElement.tagName !== 'BUTTON') {
      const a = ANCHORS[S.focusAnchor];
      clickAt('B', a.x, a.y);
      event.preventDefault();
    }
  } else if (key === 'h') useHint();
  else if (key === 'z') toggleLens();
  else if (key === 'p' || key === 'escape') setPaused(S.screen === 'play');
  else if (key === 'm') toggleSound();
});

function toggleLens() {
  S.lens.on = !S.lens.on;
  tone(S.lens.on ? 990 : 660, 0.18, 'triangle', 0.06);
  refreshHud();
}
function toggleSound() {
  progress.sound = !progress.sound;
  if (!progress.sound) stopAmbient();
  persist();
  refreshHud();
}

$('hintBtn').addEventListener('click', useHint);
$('lensBtn').addEventListener('click', toggleLens);
$('pauseBtn').addEventListener('click', () => setPaused(S.screen === 'play'));
$('soundBtn').addEventListener('click', toggleSound);
$('mapBtn').addEventListener('click', showMap);
$('resumeBtn').addEventListener('click', () => setPaused(false));
$('pauseMapBtn').addEventListener('click', showMap);
$('nextBtn').addEventListener('click', nextPair);
$('completeNextBtn').addEventListener('click', nextPair);
$('completeMapBtn').addEventListener('click', showMap);
$('restartBtn').addEventListener('click', () => {
  startPair({
    mode: S.mode, wingIndex: S.wingIndex, seed: S.seed, diffs: S.diffs,
    title: S.title, storyIndex: S.storyIndex, round: S.round,
  });
});
$('storyBtn').addEventListener('click', () => {
  ensureAudio(); startAmbient();
  const next = [...Array(24).keys()].find((i) => !progress.storyDone.includes(i));
  startStory(next == null ? 0 : next);
});
$('sprintBtn').addEventListener('click', () => { ensureAudio(); startAmbient(); startSprint(0); });
$('dailyBtn').addEventListener('click', () => { ensureAudio(); startAmbient(); startDaily(); });
$('endlessBtn').addEventListener('click', () => { ensureAudio(); startAmbient(); startEndless(0); });
$('contrastBtn').addEventListener('click', () => {
  progress.contrast = !progress.contrast;
  document.body.classList.toggle('hc', progress.contrast);
  $('contrastBtn').classList.toggle('on', progress.contrast);
  persist();
});
$('motionBtn').addEventListener('click', () => {
  progress.motion = !progress.motion;
  $('motionBtn').classList.toggle('on', progress.motion);
  persist();
});

// ---------- render loop ----------
function frame(now) {
  S.time = now;
  if (S.screen === 'play' && S.mode === 'sprint') {
    if (S.lastTick != null) {
      S.timeLeft -= (now - S.lastTick) / 1000;
      if (S.timeLeft <= 0) {
        S.timeLeft = 0;
        sprintTimeout();
      }
      refreshHud();
    }
    S.lastTick = now;
  } else {
    S.lastTick = null;
  }
  if (S.pair) {
    const base = {
      found: S.found, ringT: S.ringT, hintTier: S.hintTier,
      hintAnchor: S.hintAnchor, hintQuadrant: S.hintQuadrant,
      focusAnchor: S.focusAnchor, pokeAnchor: S.pokeAnchor, pokeT: S.pokeT,
      lens: S.lens, time: now, reduceMotion: progress.motion,
      highContrast: progress.contrast,
    };
    drawScene(ctxA, S.pair.wing, S.pair.itemsA, { ...base, wrong: S.wrong.filter((w) => w.panel === 'A') });
    drawScene(ctxB, S.pair.wing, S.pair.itemsB, { ...base, wrong: S.wrong.filter((w) => w.panel === 'B') });
  }
  requestAnimationFrame(frame);
}

// ---------- deterministic screenshot staging (?shot=name&seed=n) ----------
function stageShot(name, seed) {
  progress.sound = false;
  document.body.classList.add('shot');
  if (name === 'map') {
    for (let i = 0; i < 64; i++) stampSet.add(`shot:${i}`);
    progress.storyDone = [0, 1, 2, 3, 4, 5, 8, 9];
    progress.storyStars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 3, 8: 2, 9: 2 };
    startStory(6);
    showMap();
    return;
  }
  if (name === 'night') {
    startPair({ mode: 'story', wingIndex: 4, seed, diffs: 7, title: 'Night Bloom Wing II', storyIndex: 17 });
    S.found = new Set(S.pair.mutations.slice(0, 2).map((m) => m.anchor));
    S.ringT = new Map([...S.found].map((a) => [a, -1000]));
    const target = S.pair.mutations[3];
    S.hintTier = 2;
    S.hintAnchor = target.anchor;
    S.hintsUsed = 2;
    const lensAt = ANCHORS[S.pair.mutations[4].anchor];
    S.lens = { on: true, x: lensAt.x, y: lensAt.y };
    caption('🔍 Lens synced on both panels — the pulsing ring is a hint, close now.');
    refreshHud();
    return;
  }
  if (name === 'sprint') {
    startPair({ mode: 'sprint', wingIndex: 2, seed, diffs: 7, title: 'Desert Dome Sprint · Round 3', round: 2 });
    S.found = new Set(S.pair.mutations.slice(0, 3).map((m) => m.anchor));
    S.ringT = new Map([...S.found].map((a) => [a, -1000]));
    S.score = 850;
    S.streak = 4;
    S.timeLeft = 42.4;
    S.screen = 'play';
    caption(`✿ ${S.pair.mutations[2].caption} Streak ×4 — dawn is coming.`);
    refreshHud();
    return;
  }
  // cover: Fern House mid-game, three of seven ringed, journal open.
  startPair({ mode: 'story', wingIndex: 0, seed, diffs: 7, title: 'Fern House III', storyIndex: 2 });
  for (let i = 0; i < 21; i++) stampSet.add(`shot:${i}`);
  S.found = new Set(S.pair.mutations.slice(0, 3).map((m) => m.anchor));
  S.ringT = new Map([...S.found].map((a) => [a, -1000]));
  S.score = 330;
  S.streak = 3;
  caption(`✿ ${S.pair.mutations[2].caption}`);
  refreshHud();
}

// ---------- bot playtest (?test=1): drives the real click path ----------
function runBotTest() {
  const results = [];
  const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  progress.sound = false;
  // Every story level: click each difference, level must complete.
  let allLevels = true;
  for (let i = 0; i < 24; i++) {
    startStory(i);
    for (const m of S.pair.mutations) {
      const a = ANCHORS[m.anchor];
      if (clickAt(i % 2 ? 'A' : 'B', a.x, a.y) !== 'found') allLevels = false;
    }
    if (!S.solved || S.found.size !== S.pair.mutations.length) allLevels = false;
    $('completeOverlay').hidden = true;
  }
  check('all 24 story levels completable by clicking differences', allLevels);
  // Relax wrong click never fails the level.
  startStory(0);
  const empty = ANCHORS.find((a) => !S.pair.mutations.some((m) => m.anchor === a.id));
  const wrongResult = clickAt('B', empty.x, empty.y);
  check('relax wrong click pokes without failing', wrongResult === 'wrong' && S.screen === 'play' && S.mistakes === 1);
  // Hint ladder: quadrant, pulse, reveal.
  const t1 = useHint();
  const t2 = useHint();
  const before = S.found.size;
  useHint();
  check('hint ladder climbs 1 -> 2 -> reveal', t1 === 1 && t2 === 2 && S.found.size === before + 1);
  // Sprint penalty and pause freeze.
  startSprint(0);
  S.timeLeft = 60;
  const far = ANCHORS.find((a) => !S.pair.mutations.some((m) => m.anchor === a.id));
  clickAt('A', far.x, far.y);
  check('sprint wrong tap costs exactly 3s', Math.abs(S.timeLeft - 57) < 0.001);
  setPaused(true);
  const frozenAt = S.timeLeft;
  frame(performance.now() + 5000);
  check('pause freezes the sprint clock', S.screen === 'pause' && S.timeLeft === frozenAt);
  setPaused(false);
  // Keyboard focus moves and marks.
  startStory(1);
  S.focusAnchor = S.pair.mutations[0].anchor;
  const a0 = ANCHORS[S.focusAnchor];
  check('keyboard mark path finds difference', clickAt('B', a0.x, a0.y) === 'found');
  const passed = results.filter((r) => r.startsWith('PASS')).length;
  document.title = `BOTTEST ${passed}/${results.length}`;
  const pre = document.createElement('pre');
  pre.id = 'botResults';
  pre.textContent = results.join('\n');
  document.body.appendChild(pre);
  return results;
}

// ---------- boot ----------
document.body.classList.toggle('hc', progress.contrast);
$('contrastBtn').classList.toggle('on', progress.contrast);
$('motionBtn').classList.toggle('on', progress.motion);
buildWingGrid();
startStory(0);
showMap();
const shot = params.get('shot');
if (shot) stageShot(shot, Number(params.get('seed') || 1234));
if (params.get('test')) runBotTest();
refreshHud();
requestAnimationFrame(frame);

window.__secondLook = { S, startStory, startSprint, startDaily, startEndless, clickAt, useHint, setPaused, ANCHORS, WINGS };
