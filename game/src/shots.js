// Staged ?shot= scenes for screenshots — real game state, posed honestly:
// every shot is a state normal play reaches, held still for the camera.
import { WATER_Y } from './config.js';
import { speciesById } from './species.js';

function stockCreel(w, n) {
  const ids = ['emberback', 'jewelbrook', 'silverfin', 'aurora', 'copperchar', 'mossback'];
  w.creel = ids.slice(0, n).map((id, i) => ({
    id, name: speciesById(id).name, kg: [0.92, 0.64, 1.18, 2.14, 1.66, 2.48][i],
    value: [44, 42, 60, 158, 104, 228][i], fly: 'mayfly', pool: 'riffle', stars: speciesById(id).stars,
  }));
  w.landed = n + 3; w.coins = 214;
  w.dex = { emberback: 3, jewelbrook: 2, silverfin: 2, aurora: 1, copperchar: 1 };
}
function hook(w, id, kg, dist, running) {
  const sp = speciesById(id);
  w.hooked = { sp, kg, x: 900, y: WATER_Y + 90 };
  w.phase = 'fight';
  w.fight = { dist, tension: running ? 0.82 : 0.52, runT: 9, running, dir: 1, rodAngle: 0.7, jumpT: 0.42, stamina: 0.6 };
  w.fly = null;
}

export function stageShot(w, name) {
  w.hatchIdx = 0; w.flyIdx = 0; // mayfly hatch, Pale Dun tied on
  if (name === 'cover') {
    stockCreel(w, 5);
    hook(w, 'aurora', 2.14, 13.5, false);
    w.message = 'Aurora Rainbow on the Pale Dun — reel when calm!';
  } else if (name === 'drift') {
    stockCreel(w, 3);
    w.phase = 'drift'; w.drag = 0.16; w.driftT = 3;
    const r = w.risers[2]; r.x = 918; r.y = WATER_Y + 96; r.riseT = r.riseEvery * 0.9;
    w.fly = { x: 862, y: WATER_Y + 92, tx: 862, ty: WATER_Y + 92, t: 1 };
    w.message = 'Drag-free drift over a rising trout…';
  } else if (name === 'fight') {
    stockCreel(w, 6);
    w.poolIdx = 2; w.hatchIdx = 3; w.flyIdx = 3; w.upgrades.waders = true;
    hook(w, 'king', 4.86, 16.5, true);
    w.message = 'King of the Falls — RUN! Ease off, then reel.';
  } else if (name === 'lodge') {
    stockCreel(w, 6);
    w.phase = 'drift'; w.drag = 0.2;
    w.fly = { x: 520, y: WATER_Y + 70, tx: 520, ty: WATER_Y + 70, t: 1 };
    w.message = 'The day’s worth, priced at the lodge.';
    return 'lodge';
  }
  return null;
}
export const SHOT_NAMES = ['cover', 'drift', 'fight', 'lodge'];
