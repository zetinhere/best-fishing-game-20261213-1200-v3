// Golden Hour Rise — shared tuning: canvas, flies, pools, upgrades, quests.
export const W = 1280, H = 800;
export const WATER_Y = 468;              // river surface line
export const ANGLER = { x: 218, y: 486 }; // boots on the mid-river rock
export const ROD_TIP = { x: 492, y: 192 };

export const FLIES = [
  { id: 'mayfly',   key: '1', name: 'Pale Dun',     insect: 'Mayfly',   color: '#ffe9a8', wing: '#fff7dd', note: 'upright wings, slow sip' },
  { id: 'caddis',   key: '2', name: 'Amber Sedge',  insect: 'Caddis',   color: '#f2a541', wing: '#ffd9a0', note: 'skitters, splashy take' },
  { id: 'midge',    key: '3', name: 'Black Gnat',   insect: 'Midge',    color: '#3a3f4a', wing: '#cfd6e4', note: 'tiny, glassy rise' },
  { id: 'stonefly', key: '4', name: 'Golden Stone', insect: 'Stonefly', color: '#e8c832', wing: '#fff0b0', note: 'big meal, bold gulp' },
];

export const POOLS = [
  { id: 'riffle', name: 'Sunriffle',   current: 46, unlock: 0,   desc: 'fast bright water, eager small trout', sky: 0 },
  { id: 'heron',  name: 'Heron Pool',  current: 30, unlock: 120, desc: 'slow deep pool, wary big fish',        sky: 1 },
  { id: 'falls',  name: 'Falls Tail',  current: 58, unlock: 320, desc: 'foam and thunder, the King lives here', sky: 2 },
];

export const UPGRADES = [
  { id: 'rod',    name: 'Longer Rod 10ft', cost: 90,  desc: 'mend reaches further, drag builds slower' },
  { id: 'tippet', name: 'Fine Tippet',     cost: 110, desc: 'line holds +35% tension before it parts' },
  { id: 'waders', name: 'River Waders',    cost: 120, desc: 'wade to Heron Pool (Falls Tail needs the pair too)' },
  { id: 'flybox', name: 'Guide Fly Box',   cost: 80,  desc: 'hatch hint arrow + 25% take chance on a match' },
];

export const QUESTS = [
  { id: 'q-mayfly', text: 'Land 3 fish on the Pale Dun', target: 3, reward: 60,  test: (c) => c.fly === 'mayfly' },
  { id: 'q-heavy',  text: 'Land a fish over 2.0 kg',     target: 1, reward: 90,  test: (c) => c.kg >= 2.0 },
  { id: 'q-heron',  text: 'Land 2 fish in Heron Pool',   target: 2, reward: 110, test: (c) => c.pool === 'heron' },
  { id: 'q-rare',   text: 'Land a rare (★★★+) fish',     target: 1, reward: 140, test: (c) => c.stars >= 3 },
  { id: 'q-five',   text: 'Fill the creel: 5 fish today',target: 5, reward: 70,  test: () => true },
];
