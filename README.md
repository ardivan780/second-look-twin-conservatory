# second-look-twin-conservatory

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ardivan780/second-look-twin-conservatory/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ardivan780/second-look-twin-conservatory/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Second Look — The Twin Conservatory** is a cozy botanical spot-the-difference game.
Two glasshouses, grown from the same seed and tended by two rival gardeners, look
identical every dawn — except something has quietly changed. You are the Night
Inspector: click either panel where the twins disagree, and each discovery is
pressed into your Field Journal with a one-line story caption while the
conservatory blooms a little brighter.

## What's inside

- **6 wings**, each with its own palette, props and mood: Fern House, Orchid
  Gallery, Desert Dome, Pond Room, Night Bloom Wing and Alpine Cold House.
- **4 modes**: Story Tour (24 seeded pairs, no timer, mistakes never fail),
  Dawn Sprint (75-second clock, wrong tap −3s, streaks and score), Daily Twin
  (one date-seeded pair, the same for everyone that day) and Endless Atlas
  (procedural pairs that gently ramp).
- **9 kinds of difference**, taught one wing at a time: missing, added,
  colour+luminance swap (never hue-only), moved, detail flip (open/shut,
  lit/unlit, awake/asleep), count change, pattern change, mirrored prop, and
  bold size change (±40% or more — never a timid resize).
- **A provably fair answer key**: panels are scene graphs, not pictures.
  Panel B is panel A plus K recorded mutations at distinct, quadrant-spread
  anchors, and an independent verifier re-derives the difference list by
  comparing the two item lists. `node tests/verifier.test.mjs` checks 1,000
  seeds: exact match, no double anchor, deterministic, all types appear.
- **Tools**: a hint ladder (quadrant → pulse ring → reveal, free but
  star-costly), a magnifier lens that zooms both panels in sync, and a pause
  that actually pauses. Wrong clicks in relax modes just poke the prop — it
  wiggles and squeaks, no punishment.
- **Progression**: stars per pair, a bloom meter per pair, and a Field
  Journal collection percentage saved in `localStorage`.
- **Accessibility**: no hue-only differences, high-contrast and reduce-motion
  toggles, full keyboard play (arrows + Enter, H hint, Z lens, P pause),
  generous hit radius (about 1.6× the visual prop), muteable procedural
  WebAudio (pentatonic chimes, poke squeaks, a soft ambient pad).
- **Zero assets**: every prop is flat-vector canvas art drawn in code, thick
  outlines, big readable silhouettes. No CDN, no fonts, no network — one
  static page under `game/` that runs fully offline.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

To produce the grader output (copies `game/` and `screenshots/` and writes
`dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Deterministic screenshot staging is built in, e.g.
`http://localhost:8080/?shot=cover&seed=1234` (also `map`, `night`, `sprint`),
and `?test=1` runs a bot playtest that clicks every difference of all 24
story levels through the real input path.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
