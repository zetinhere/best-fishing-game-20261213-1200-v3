// Golden Hour Rise — river rules. Pure state machine, no DOM, so tests can
// play whole evenings headlessly: read the hatch, match the fly, cast above
// a rising fish, mend for a drag-free drift, strike the sip, fight, net.
import { FLIES, POOLS, UPGRADES, QUESTS, WATER_Y } from './config.js';
import { SPECIES, fishValue } from './species.js';
import { makeRng, pickWeighted } from './random.js';

export function createWorld(seed = 7) {
  const rng = makeRng(seed);
  const w = {
    rng, seed, t: 0, phase: 'aim',           // aim|cast|drift|take|fight|landed|lost
    poolIdx: 0, flyIdx: 0, hatchIdx: 0, hatchT: 0, hatchEvery: 75,
    aimX: 880, aimY: WATER_Y + 46,
    fly: null, drag: 0, mendCd: 0, driftT: 0,
    risers: [], hooked: null, takeT: 0, takeFish: null,
    fight: null, card: null, cardT: 0, banner: '', bannerT: 0,
    creel: [], coins: 40, upgrades: {}, dex: {}, questsDone: {}, questProg: {},
    day: 1, clock: 17.2, casts: 0, takes: 0, landed: 0, lostCount: 0,
    message: 'Match the hatch, cast above a rise ring.',
    events: [],
  };
  spawnRisers(w);
  return w;
}

export const pool = (w) => POOLS[w.poolIdx];
export const hatch = (w) => FLIES[w.hatchIdx];
export const fly = (w) => FLIES[w.flyIdx];
export const creelKg = (w) => w.creel.reduce((s, c) => s + c.kg, 0);
export const creelWorth = (w) => w.creel.reduce((s, c) => s + c.value, 0);
export function poolUnlocked(w, i) {
  if (i === 0) return true;
  if (!w.upgrades.waders) return false;
  return i === 1 || w.coins + creelWorth(w) >= 0 && w.landed >= 4; // Falls: waders + 4 landed
}

function spawnRisers(w) {
  w.risers = [];
  const p = pool(w);
  const here = SPECIES.filter((s) => s.pools.includes(p.id));
  for (let i = 0; i < 5; i++) {
    const sp = pickWeighted(w.rng, here, (s) => (6 - s.stars) * (s.hatch === hatch(w).id ? 2.2 : 1));
    w.risers.push({
      sp, x: 520 + i * 148 + w.rng() * 70, y: WATER_Y + 34 + w.rng() * 150,
      phase: w.rng() * 6.28, riseEvery: 2.6 + w.rng() * 2.6, riseT: w.rng() * 3,
      kg: +(sp.kg[0] + w.rng() * (sp.kg[1] - sp.kg[0])).toFixed(2),
    });
  }
}

export function setFly(w, i) { if (i >= 0 && i < FLIES.length) { w.flyIdx = i; w.message = `${FLIES[i].name} tied on — imitates ${FLIES[i].insect}.`; } }
export function setPool(w, i) {
  if (i === w.poolIdx || w.phase === 'fight') return false;
  if (!poolUnlocked(w, i)) { w.message = i === 1 ? 'Heron Pool needs River Waders (Lodge, L).' : 'Falls Tail needs waders + 4 fish landed.'; return false; }
  w.poolIdx = i; w.phase = 'aim'; w.fly = null; spawnRisers(w);
  w.message = `${POOLS[i].name}: ${POOLS[i].desc}.`;
  return true;
}

// Take chance: matching the hatch is the whole game; drag kills a drift.
export function takeChance(w, riser) {
  const match = fly(w).id === hatch(w).id;
  const speciesMatch = fly(w).id === riser.sp.hatch;
  let p = match ? 0.92 : 0.16;
  if (speciesMatch) p += 0.06;
  if (w.upgrades.flybox && match) p += 0.05;
  p -= Math.max(0, w.drag - 0.35) * 1.5;      // dragging fly = refused
  return Math.max(0.02, Math.min(0.98, p));
}

export function cast(w) {
  if (w.phase !== 'aim') return false;
  w.phase = 'cast'; w.casts++; w.driftT = 0; w.drag = 0;
  w.fly = { x: 492, y: 192, tx: w.aimX, ty: w.aimY, t: 0 };
  w.message = 'Fly away — let it drift drag-free over the rise.';
  w.events.push('cast');
  return true;
}

export function mend(w) {
  if (w.phase !== 'drift' || w.mendCd > 0) return false;
  w.drag = Math.max(0, w.drag - (w.upgrades.rod ? 0.75 : 0.55));
  w.mendCd = 1.6; w.events.push('mend');
  w.message = 'Mended — drag-free again.';
  return true;
}

export function strike(w) {
  if (w.phase !== 'take') return false;
  const r = w.takeFish;
  w.hooked = r; w.phase = 'fight'; w.takes++;
  w.fight = { dist: 15 + r.kg * 2, tension: 0.35, runT: 1.6, running: false,
              dir: w.rng() < 0.5 ? -1 : 1, rodAngle: 0, jumpT: 0, stamina: 1 };
  w.risers = w.risers.filter((x) => x !== r);
  w.message = `Hooked! ${r.sp.name} — reel when calm, ease off on the RUN.`;
  w.events.push('hook');
  return true;
}

function landFish(w) {
  const r = w.hooked, value = fishValue(r.sp, r.kg);
  const catchRec = { id: r.sp.id, name: r.sp.name, kg: r.kg, value, fly: fly(w).id, pool: pool(w).id, stars: r.sp.stars };
  w.creel.push(catchRec); w.landed++;
  w.dex[r.sp.id] = (w.dex[r.sp.id] || 0) + 1;
  for (const q of QUESTS) {
    if (w.questsDone[q.id] || !q.test(catchRec)) continue;
    w.questProg[q.id] = (w.questProg[q.id] || 0) + 1;
    if (w.questProg[q.id] >= q.target) {
      w.questsDone[q.id] = true; w.coins += q.reward;
      w.banner = `Quest done: ${q.text}  +${q.reward} coins`; w.bannerT = 4;
    }
  }
  w.card = catchRec; w.cardT = 4.2; w.phase = 'landed'; w.hooked = null; w.fight = null; w.fly = null;
  w.message = `${r.sp.name} in the net — counted in the creel.`;
  w.events.push('land');
  spawnRisers(w);
}

function loseFish(w, why) {
  w.phase = 'lost'; w.cardT = 2.2; w.lostCount++; w.hooked = null; w.fight = null; w.fly = null;
  w.message = why; w.events.push('lost'); spawnRisers(w);
}

export function sellCreel(w) {
  const worth = creelWorth(w);
  if (!w.creel.length) return 0;
  w.coins += worth; w.creel = []; w.events.push('sell');
  w.message = `Creel sold at the lodge for ${worth} coins.`;
  return worth;
}
export function buyUpgrade(w, id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u || w.upgrades[id] || w.coins < u.cost) return false;
  w.coins -= u.cost; w.upgrades[id] = true; w.events.push('buy');
  w.message = `${u.name} is yours.`;
  return true;
}

export function step(w, dt, input = {}) {
  w.t += dt; w.clock += dt / 240;                       // an evening, not a stopwatch
  if (w.clock >= 20.4) { w.clock = 17.2; w.day++; w.banner = `Day ${w.day} — another golden hour.`; w.bannerT = 4; }
  if (w.bannerT > 0) w.bannerT -= dt;
  w.mendCd = Math.max(0, w.mendCd - dt);
  w.hatchT += dt;
  if (w.hatchT >= w.hatchEvery) {
    w.hatchT = 0; w.hatchIdx = Math.floor(w.rng() * FLIES.length);
    w.banner = `The hatch turns: ${hatch(w).insect}s on the water!`; w.bannerT = 4;
    spawnRisers(w); w.events.push('hatch');
  }
  for (const r of w.risers) { r.riseT += dt; if (r.riseT > r.riseEvery) r.riseT = 0; }

  if (input.aimX != null && w.phase === 'aim') {
    w.aimX = Math.max(470, Math.min(1210, input.aimX));
    w.aimY = Math.max(WATER_Y + 22, Math.min(720, input.aimY));
  }
  if (input.cast) cast(w);
  if (input.mend) mend(w);
  if (input.strike) strike(w);

  if (w.phase === 'cast' && w.fly) {
    w.fly.t += dt / 0.85;
    const k = Math.min(1, w.fly.t);
    w.fly.x = 492 + (w.fly.tx - 492) * k;
    w.fly.y = 192 + (w.fly.ty - 192) * k - Math.sin(k * Math.PI) * 130;
    if (k >= 1) { w.phase = 'drift'; w.driftT = 0; w.events.push('land-fly'); }
  } else if (w.phase === 'drift' && w.fly) {
    w.driftT += dt;
    w.fly.x -= pool(w).current * dt;                    // current carries it downstream
    w.drag = Math.min(1, w.drag + dt * (w.upgrades.rod ? 0.10 : 0.14));
    for (const r of w.risers) {
      const near = Math.abs(w.fly.x - r.x) < 46 && Math.abs(w.fly.y - r.y) < 60;
      if (near && w.rng() < takeChance(w, r) * dt * 2.4) {
        w.phase = 'take'; w.takeFish = r; w.takeT = 1.15;
        w.fly.x = r.x; w.fly.y = r.y;
        w.message = 'SIP! Strike — SPACE, now!';
        w.events.push('sip');
        break;
      }
    }
    if (w.phase === 'drift' && (w.fly.x < 430 || w.driftT > 14)) {
      w.phase = 'aim'; w.fly = null;
      w.message = w.drag > 0.6 ? 'It dragged and they refused. Mend sooner (W).'
        : fly(w).id !== hatch(w).id ? `No takers — ${hatch(w).insect}s are hatching, your fly is wrong.`
        : 'Drift done. Cast above the next rise ring.';
    }
  } else if (w.phase === 'take') {
    w.takeT -= dt;
    if (w.takeT <= 0) {
      w.phase = 'aim'; w.fly = null; w.takeFish = null;
      w.message = 'Too slow — it spat the fly. Strike on the sip!';
      w.events.push('miss');
    }
  } else if (w.phase === 'fight' && w.fight) {
    const f = w.fight, r = w.hooked;
    f.runT -= dt;
    if (f.runT <= 0) {
      f.running = !f.running;
      f.runT = f.running ? 1.1 + w.rng() * 0.9 : 1.8 + w.rng() * 1.6;
      if (f.running) { f.dir = w.rng() < 0.5 ? -1 : 1; f.jumpT = 0.7; w.events.push('run'); }
    }
    f.jumpT = Math.max(0, f.jumpT - dt);
    if (input.rod) f.rodAngle = Math.max(-1, Math.min(1, f.rodAngle + input.rod * dt * 2.2));
    const angleGood = Math.sign(f.rodAngle || f.dir) === f.dir && Math.abs(f.rodAngle) > 0.25;
    const cap = w.upgrades.tippet ? 1.35 : 1.0;
    if (input.reel) {
      f.tension += dt * (f.running ? 0.85 : 0.30) * r.sp.fight * (angleGood ? 0.75 : 1.25);
      if (!f.running) { f.dist -= dt * (2.6 / (0.6 + r.kg * 0.35)); f.stamina -= dt * 0.05; }
    } else {
      f.tension -= dt * 0.55;
      if (f.running) f.dist += dt * 2.2 * r.sp.fight;   // let it run or it parts
    }
    f.tension = Math.max(0.05, f.tension);
    if (f.tension >= cap) return loseFish(w, 'Tippet parted! Ease off during the RUN.');
    if (f.dist > 34) return loseFish(w, 'It reached the snags and threw the hook.');
    if (f.dist <= 2.4) {
      if (input.net || f.stamina <= 0) return landFish(w);
      w.message = 'At the net — press E to scoop it!';
    }
  } else if (w.phase === 'landed' || w.phase === 'lost') {
    w.cardT -= dt;
    if (w.cardT <= 0) { w.phase = 'aim'; w.card = null; }
  }
  return w;
}
