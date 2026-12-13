// Golden Hour Rise logic tests — headless evenings on the river.
import assert from 'node:assert';
import { createWorld, step, setFly, setPool, cast, mend, strike, takeChance, sellCreel, buyUpgrade, creelWorth, poolUnlocked, hatch } from '../game/src/world.js';
import { SPECIES, fishValue } from '../game/src/species.js';
import { FLIES, POOLS, QUESTS, UPGRADES } from '../game/src/config.js';

let pass = 0;
const ok = (name, fn) => { fn(); pass++; console.log('ok -', name); };

// Sensible angler: match hatch, cast above nearest riser, mend, strike, fight.
function playEvening(seed, castsWanted, matchFly = true) {
  const w = createWorld(seed);
  let guard = 0;
  while (w.casts < castsWanted && guard++ < 200000) {
    if (w.phase === 'aim') {
      setFly(w, matchFly ? w.hatchIdx : (w.hatchIdx + 1) % FLIES.length);
      const r = w.risers[2];
      step(w, 0.05, { aimX: r.x + 90, aimY: r.y });
      cast(w);
    } else if (w.phase === 'take') strike(w);
    else if (w.phase === 'drift') { if (w.drag > 0.3) mend(w); step(w, 0.05, {}); }
    else if (w.phase === 'fight') {
      const f = w.fight;
      step(w, 0.05, { reel: !f.running, rod: f.dir, net: f.dist <= 2.6 });
    } else step(w, 0.05, {});
  }
  // finish any fight in progress
  guard = 0;
  while (w.phase === 'fight' && guard++ < 20000) {
    const f = w.fight;
    step(w, 0.05, { reel: !f.running, rod: f.dir, net: f.dist <= 2.6 });
  }
  return w;
}

ok('species/flies/pools/quests/upgrades integrity', () => {
  assert.equal(SPECIES.length, 10); assert.equal(FLIES.length, 4); assert.equal(POOLS.length, 3);
  for (const s of SPECIES) {
    assert.ok(s.kg[0] < s.kg[1] && s.price > 0 && s.stars >= 1 && s.stars <= 5);
    assert.ok(FLIES.some((f) => f.id === s.hatch));
    assert.ok(s.pools.every((p) => POOLS.some((x) => x.id === p)));
    assert.ok(fishValue(s, s.kg[1]) > fishValue(s, s.kg[0]));
  }
  assert.ok(QUESTS.length >= 4 && UPGRADES.length === 4);
});

ok('matching the hatch beats the wrong fly by a mile', () => {
  const w = createWorld(11);
  const r = w.risers[0];
  setFly(w, w.hatchIdx); w.drag = 0;
  const good = takeChance(w, r);
  setFly(w, (w.hatchIdx + 1) % 4);
  const bad = takeChance(w, r);
  assert.ok(good > 0.85 && bad < 0.25, `${good} vs ${bad}`);
});

ok('drag kills a drift: dragging fly is refused', () => {
  const w = createWorld(3);
  setFly(w, w.hatchIdx); w.drag = 0;
  const clean = takeChance(w, w.risers[0]);
  w.drag = 1;
  assert.ok(takeChance(w, w.risers[0]) < clean - 0.5);
  w.phase = 'drift'; w.mendCd = 0;
  assert.ok(mend(w) && w.drag < 0.6);
});

ok('full loop: cast -> drift -> sip -> strike -> land -> counted', () => {
  const w = playEvening(7, 14);
  assert.ok(w.landed >= 4, `landed ${w.landed}`);
  assert.equal(w.creel.length, w.landed);
  assert.ok(creelWorth(w) > 0);
  assert.ok(Object.keys(w.dex).length >= 2);
});

ok('wrong fly all evening lands far fewer', () => {
  const good = playEvening(21, 16, true);
  const bad = playEvening(21, 16, false);
  assert.ok(good.landed >= bad.landed + 3, `${good.landed} vs ${bad.landed}`);
});

ok('mashing reel through runs parts the tippet', () => {
  const w = createWorld(5);
  let guard = 0;
  while (w.phase !== 'fight' && guard++ < 50000) {
    if (w.phase === 'aim') { setFly(w, w.hatchIdx); const r = w.risers[2]; step(w, 0.05, { aimX: r.x + 90, aimY: r.y }); cast(w); }
    else if (w.phase === 'take') strike(w);
    else if (w.phase === 'drift') { if (w.drag > 0.3) mend(w); step(w, 0.05, {}); }
    else step(w, 0.05, {});
  }
  assert.equal(w.phase, 'fight');
  guard = 0;
  while (w.phase === 'fight' && guard++ < 20000) step(w, 0.05, { reel: true, rod: -w.fight.dir, net: false });
  assert.ok(w.lostCount >= 1 || w.phase === 'lost', 'mash should lose the fish');
});

ok('missed strike window loses the take', () => {
  const w = createWorld(9);
  w.phase = 'take'; w.takeFish = w.risers[0]; w.takeT = 0.1; w.fly = { x: 800, y: 560 };
  step(w, 0.2, {});
  assert.equal(w.phase, 'aim');
});

ok('sell creel and buy upgrades gate on coins', () => {
  const w = playEvening(13, 10);
  const worth = creelWorth(w), before = w.coins;
  assert.equal(sellCreel(w), worth);
  assert.equal(w.coins, before + worth); assert.equal(w.creel.length, 0);
  assert.equal(sellCreel(w), 0);
  w.coins = 50; assert.equal(buyUpgrade(w, 'rod'), false);
  w.coins = 500; assert.equal(buyUpgrade(w, 'rod'), true);
  assert.equal(buyUpgrade(w, 'rod'), false);
  assert.equal(w.coins, 410);
});

ok('pools lock behind waders and landed count', () => {
  const w = createWorld(2);
  assert.equal(poolUnlocked(w, 0), true);
  assert.equal(setPool(w, 1), false);
  w.coins = 500; buyUpgrade(w, 'waders');
  assert.equal(setPool(w, 1), true);
  assert.equal(setPool(w, 2), false); // needs 4 landed
  w.landed = 4;
  assert.equal(setPool(w, 2), true);
  assert.ok(w.risers.every((r) => r.sp.pools.includes('falls')));
});

ok('hatch turns over time and banner fires', () => {
  const w = createWorld(4);
  w.hatchEvery = 1;
  for (let i = 0; i < 60; i++) step(w, 0.05, {});
  assert.ok(hatch(w));
  assert.ok(w.events.includes('hatch') || w.bannerT > 0 || w.hatchT < 1);
});

ok('deterministic: same seed, same evening', () => {
  const a = playEvening(42, 10), b = playEvening(42, 10);
  assert.equal(a.landed, b.landed);
  assert.equal(creelWorth(a), creelWorth(b));
  assert.deepEqual(a.creel.map((c) => c.id), b.creel.map((c) => c.id));
});

ok('sensible play lands most hooked fish across seeds', () => {
  let landed = 0, hooked = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const w = playEvening(seed * 17, 12);
    landed += w.landed; hooked += w.takes;
  }
  assert.ok(hooked >= 20, `hooked ${hooked}`);
  assert.ok(landed / hooked >= 0.75, `${landed}/${hooked}`);
});

console.log(`\n${pass} tests passed`);
