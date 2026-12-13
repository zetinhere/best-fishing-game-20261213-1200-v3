# Golden Hour Rise — fly-fishing the evening hatch

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/zetinhere/best-fishing-game-20261213-1200-v3/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/zetinhere/best-fishing-game-20261213-1200-v3/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

An original fishing game for the [make.fun best fishing game bounty](https://make.fun/c/best-fishing-game-20261213-1200).
You wade a sunset river while trout rise to the evening hatch. Read what is
hatching, tie on the matching fly, cast above a rise ring, mend the line for
a drag-free drift, strike the sip, then fight the fish — reel when it is calm,
give line on the run — and scoop it into the net. The creel is counted in the
HUD at all times; sell it at the lodge, buy waders to reach Heron Pool and
the Falls Tail, finish quests, and fill the river dex.

## Play

```sh
node serve.ts   # then open http://localhost:8080
```

Or serve `game/` with any static server. No build step, no network requests.
Add `?seed=N` for a deterministic river, `?shot=cover|drift|fight|lodge` for
the staged screenshot scenes.

- **Mouse** aim · **SPACE / click** cast, strike, hold to reel
- **W** mend the line · **A/D** steer the rod in a fight · **E** net (or next pool)
- **1–4** change fly · **Q/E** change pool · **L** lodge · **F** dex · **H** help · **M** mute

## The river

- 4 hatches (mayfly, caddis, midge, stonefly) that turn through the evening —
  the wrong fly gets refused, a dragging fly gets refused faster.
- 10 original species from Emberback Trout to the King of the Falls, each
  rising to its own insect in its own water.
- 3 pools (Sunriffle, Heron Pool, Falls Tail) with different currents,
  a lodge that prices the day, tackle upgrades, quests and a dex.
- Synthesized river sound, painted sunset art, deterministic seeds.

## Verify

```sh
node tests/logic.test.mjs   # 12 headless logic tests
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # dossier build
```
