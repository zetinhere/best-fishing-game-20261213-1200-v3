// Ten original river fish. Colour/pattern drives the painted hero-fish art;
// hatch is the insect each species rises to most eagerly.
export const SPECIES = [
  { id:'emberback', name:'Emberback Trout',  pools:['riffle','heron'], hatch:'mayfly',   kg:[0.4,1.4], price:26, stars:1, fight:0.8,
    body:'#e88a4a', belly:'#ffe3c2', back:'#8a4a2a', spot:'#5a2c14', fin:'#c95f2e', stripe:'#ffb36b' },
  { id:'jewelbrook', name:'Jewel Brookfish', pools:['riffle'],         hatch:'caddis',   kg:[0.3,0.9], price:34, stars:2, fight:0.7,
    body:'#4aa88a', belly:'#ffe9b8', back:'#1f5a48', spot:'#ffd76b', fin:'#e86a4a', stripe:'#b8f0d8' },
  { id:'silverfin', name:'Silverfin Grayling',pools:['riffle','heron'],hatch:'midge',    kg:[0.5,1.6], price:42, stars:2, fight:0.9,
    body:'#b9c9dd', belly:'#ffffff', back:'#5a7292', spot:'#3a4f6e', fin:'#7a9cc9', stripe:'#e8f2ff' },
  { id:'copperchar', name:'Copper Char',     pools:['heron','falls'],  hatch:'stonefly', kg:[0.8,2.4], price:58, stars:2, fight:1.1,
    body:'#c96a3a', belly:'#ffd9a8', back:'#6e3418', spot:'#ffe9c9', fin:'#8a3a1e', stripe:'#f2a541' },
  { id:'aurora',    name:'Aurora Rainbow',   pools:['heron','riffle'], hatch:'mayfly',   kg:[0.9,2.8], price:74, stars:3, fight:1.2,
    body:'#7ab8c9', belly:'#fff2e0', back:'#2e6e7e', spot:'#1e3a44', fin:'#e87a9a', stripe:'#ff8fb0' },
  { id:'mossback',  name:'Mossback Brown',   pools:['heron'],          hatch:'caddis',   kg:[1.2,3.6], price:96, stars:3, fight:1.35,
    body:'#8a7a4a', belly:'#f2e3b8', back:'#4a3f22', spot:'#2e2410', fin:'#6e5a2e', stripe:'#d9c27a' },
  { id:'crimson',   name:'Crimsonthroat',    pools:['falls','heron'],  hatch:'stonefly', kg:[1.0,3.0], price:118, stars:3, fight:1.4,
    body:'#d9b88a', belly:'#fff0d9', back:'#7a5a34', spot:'#4a3418', fin:'#c93a3a', stripe:'#e84a4a' },
  { id:'duskspinner',name:'Dusk Spinner',    pools:['heron'],          hatch:'midge',    kg:[0.6,1.8], price:88, stars:3, fight:1.0,
    body:'#6a5a9e', belly:'#e3ddff', back:'#342a5e', spot:'#ffe9a8', fin:'#9a7ad9', stripe:'#c9b8ff' },
  { id:'goldenfalls',name:'Golden Falls Trout',pools:['falls'],        hatch:'mayfly',   kg:[1.6,4.4], price:170, stars:4, fight:1.6,
    body:'#f2c94a', belly:'#fff7d9', back:'#a87a1e', spot:'#7a4a10', fin:'#e88a2e', stripe:'#ffe98a' },
  { id:'king',      name:'King of the Falls',pools:['falls'],          hatch:'stonefly', kg:[3.2,6.5], price:320, stars:5, fight:2.0,
    body:'#3a7ab8', belly:'#ffe9c9', back:'#163a5e', spot:'#ffd76b', fin:'#e84a6a', stripe:'#ffcf5e' },
];
export const speciesById = (id) => SPECIES.find((s) => s.id === id);
export function fishValue(sp, kg) { return Math.round(sp.price * (0.55 + kg)); }
