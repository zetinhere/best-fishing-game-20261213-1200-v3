// Golden Hour Rise — painted river at sunset. One clean read per frame:
// big sky, wide gold water, large angler, hero trout, one line.
import { W, H, WATER_Y, ANGLER, ROD_TIP, FLIES } from './config.js';
import { pool, hatch, fly, creelKg, creelWorth } from './world.js';

const SKIES = [
  ['#2e2a5e', '#8a4a7a', '#e87a5a', '#ffc46b'],
  ['#241f4e', '#6e3a6e', '#d96a6a', '#ffb36b'],
  ['#1c2a52', '#4a4a8a', '#c96a7a', '#ffd98a'],
];

export function drawFish(ctx, sp, x, y, len, angle = 0, flip = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(flip, 1);
  const hgt = len * 0.34, wag = Math.sin(t * 7) * len * 0.03;
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.62, -hgt * 0.85 + wag, -len * 0.58, -hgt * 0.15);
  ctx.quadraticCurveTo(-len * 0.52, wag * 0.4, -len * 0.58, hgt * 0.75 + wag);
  ctx.quadraticCurveTo(-len * 0.62, hgt * 0.4, -len * 0.42, 0);
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  g.addColorStop(0, sp.back); g.addColorStop(0.45, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, -hgt * 0.62, -len * 0.08, -hgt * 0.52);
  ctx.quadraticCurveTo(-len * 0.4, -hgt * 0.34, -len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.4, hgt * 0.36, -len * 0.05, hgt * 0.54);
  ctx.quadraticCurveTo(len * 0.3, hgt * 0.6, len * 0.5, 0);
  ctx.fill();
  // rainbow stripe
  ctx.strokeStyle = sp.stripe; ctx.lineWidth = len * 0.034; ctx.globalAlpha = 0.7;
  ctx.beginPath(); ctx.moveTo(-len * 0.44, hgt * 0.05);
  ctx.quadraticCurveTo(0, -hgt * 0.08, len * 0.42, hgt * 0.02); ctx.stroke();
  ctx.globalAlpha = 1;
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(-len * 0.05, -hgt * 0.5);
  ctx.quadraticCurveTo(len * 0.08, -hgt * 0.95, len * 0.2, -hgt * 0.46);
  ctx.quadraticCurveTo(len * 0.05, -hgt * 0.38, -len * 0.05, -hgt * 0.5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(len * 0.18, hgt * 0.28);
  ctx.quadraticCurveTo(len * 0.05, hgt * 0.85, len * 0.3, hgt * 0.52);
  ctx.quadraticCurveTo(len * 0.3, hgt * 0.34, len * 0.18, hgt * 0.28); ctx.fill();
  // spots (deterministic per species name)
  ctx.fillStyle = sp.spot; ctx.globalAlpha = 0.55;
  let s = 0; for (const c of sp.id) s = (s * 31 + c.charCodeAt(0)) % 997;
  for (let i = 0; i < 34; i++) {
    s = (s * 137 + 61) % 997;
    const px = -len * 0.4 + (s / 997) * len * 0.78;
    s = (s * 137 + 61) % 997;
    const py = -hgt * 0.38 + (s / 997) * hgt * 0.6;
    ctx.beginPath(); ctx.arc(px, py, len * 0.008 + (i % 3) * 1.1, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(20,20,30,.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(len * 0.3, 0, hgt * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(len * 0.38, -hgt * 0.16, len * 0.026, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#14141e'; ctx.beginPath(); ctx.arc(len * 0.39, -hgt * 0.16, len * 0.014, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(20,20,30,.6)'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(len * 0.5, hgt * 0.06); ctx.quadraticCurveTo(len * 0.42, hgt * 0.16, len * 0.34, hgt * 0.13); ctx.stroke();
  ctx.restore();
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 3 * s, y - 26 * s, 6 * s, 26 * s);
  for (let i = 0; i < 4; i++) {
    const wdt = (46 - i * 9) * s, yy = y - (18 + i * 30) * s;
    ctx.beginPath(); ctx.moveTo(x - wdt / 2, yy); ctx.lineTo(x + wdt / 2, yy); ctx.lineTo(x, yy - 44 * s); ctx.fill();
  }
}

function drawAngler(ctx, bend, t) {
  const { x, y } = ANGLER;
  ctx.save(); ctx.translate(x, y); ctx.scale(1.22, 1.22);
  ctx.fillStyle = '#232038';
  // wader legs in the current
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-6, -86); ctx.lineTo(10, -86); ctx.lineTo(26, -4); ctx.lineTo(8, 2); ctx.lineTo(-2, -52); ctx.lineTo(-8, 2); ctx.closePath(); ctx.fill();
  // torso + vest
  ctx.fillStyle = '#31456e';
  ctx.beginPath(); ctx.moveTo(-20, -84); ctx.quadraticCurveTo(-26, -150, -8, -168); ctx.lineTo(24, -166); ctx.quadraticCurveTo(34, -120, 26, -84); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9862e'; ctx.fillRect(-14, -158, 34, 52);
  ctx.fillStyle = '#a86a1e'; ctx.fillRect(-10, -128, 12, 14); ctx.fillRect(6, -128, 12, 14); ctx.fillRect(-10, -148, 26, 12);
  // head + hat
  ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.arc(6, -186, 17, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath(); ctx.ellipse(6, -198, 34, 8, -0.06, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -200, 19, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e84a6a'; ctx.fillRect(-14, -204, 38, 6); // hat band
  // arms to rod grip
  ctx.strokeStyle = '#31456e'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, -152); ctx.quadraticCurveTo(58, -138, 84, -118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -138); ctx.quadraticCurveTo(44, -116, 66, -104); ctx.stroke();
  ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.arc(86, -117, 9, 0, 6.29); ctx.fill();
  ctx.restore();
  // rod: long fly rod, bends with tension
  const grip = { x: x + 105, y: y - 143 };
  const tip = { x: ROD_TIP.x + bend * 52, y: ROD_TIP.y + bend * 104 };
  const ctrl = { x: (grip.x + tip.x) / 2 + bend * 36, y: (grip.y + tip.y) / 2 - 14 + bend * 30 };
  ctx.strokeStyle = '#2a1e14'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 20);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#c9862e'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 20);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y); ctx.stroke();
  // reel
  ctx.fillStyle = '#c9c9d9'; ctx.beginPath(); ctx.arc(grip.x - 4, grip.y + 16, 13, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5a5a72'; ctx.beginPath(); ctx.arc(grip.x - 4, grip.y + 16, 6, 0, 6.29); ctx.fill();
  return tip;
}

export function render(ctx, w, ui = {}) {
  const t = w.t, sky = SKIES[pool(w).sky];
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.forEach((c, i) => g.addColorStop(i / (sky.length - 1), c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y);
  // sun + glow (disc painted after the far ridge, below)
  const sunX = 930, sunY = 316;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 360);
  glow.addColorStop(0, 'rgba(255,214,130,.95)'); glow.addColorStop(0.25, 'rgba(255,170,90,.45)'); glow.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, WATER_Y);
  // birds
  ctx.strokeStyle = 'rgba(40,30,60,.8)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    const bx = 180 + i * 90 + Math.sin(t * 0.4 + i) * 14, by = 92 + (i % 3) * 26, f = Math.sin(t * 6 + i * 2) * 5;
    ctx.beginPath(); ctx.moveTo(bx - 13, by + f); ctx.quadraticCurveTo(bx, by - 6, bx + 1, by);
    ctx.quadraticCurveTo(bx + 8, by - 6, bx + 15, by + f); ctx.stroke();
  }
  // mountains
  const ridge = (base, amp, color, seed) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 80) ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * 22);
    ctx.lineTo(W, WATER_Y); ctx.fill();
  };
  ridge(430, 190, 'rgba(74,52,110,.75)', 1.7);
  ctx.fillStyle = 'rgba(255,190,110,.4)'; ctx.beginPath(); ctx.arc(sunX, sunY, 68, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff0bc'; ctx.beginPath(); ctx.arc(sunX, sunY, 50, 0, 6.29); ctx.fill();
  ridge(462, 120, 'rgba(46,42,84,.92)', 4.2);
  if (pool(w).id === 'falls') { // waterfall, far right, behind the pines
    ctx.fillStyle = 'rgba(205,232,255,.5)';
    ctx.beginPath(); ctx.moveTo(1168, 288); ctx.lineTo(1212, 288); ctx.lineTo(1230, WATER_Y + 26); ctx.lineTo(1150, WATER_Y + 26); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(1176 + i * 7, 296);
      ctx.quadraticCurveTo(1172 + i * 8 + Math.sin(t * 4 + i) * 4, 380, 1168 + i * 10, WATER_Y + 20); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(1190 + Math.sin(t * 3 + i) * 30, WATER_Y + 30, 34 - i * 2, 8, 0, 0, 6.29); ctx.fill(); }
  }
  // pine banks
  for (let i = 0; i < 16; i++) pine(ctx, 24 + i * 82 + (i % 3) * 17, WATER_Y + 6, 0.75 + (i % 4) * 0.22, '#1d2b3a');
  // river
  const wg = ctx.createLinearGradient(0, WATER_Y, 0, H);
  wg.addColorStop(0, '#e8905a'); wg.addColorStop(0.16, '#7a7a8e'); wg.addColorStop(0.45, '#2e6e7e'); wg.addColorStop(1, '#173f52');
  ctx.fillStyle = wg; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const yy = WATER_Y + 8 + i * 7.2, spread = 26 + i * 4.6;
    const xx = sunX + Math.sin(i * 12.9898) * spread + Math.sin(t * 2 + i) * 9;
    ctx.fillStyle = `rgba(255,${190 - i * 2},110,${0.75 - i * 0.013})`;
    ctx.fillRect(xx - 22 - i, yy, 44 + i * 2, 3.2);
  }
  // current streaks
  ctx.strokeStyle = 'rgba(220,245,255,.34)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const yy = WATER_Y + 26 + ((i * 67) % 290);
    const xx = ((i * 173 - t * pool(w).current * (0.7 + (i % 5) * 0.16)) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 44 + (i % 4) * 16, yy); ctx.stroke();
  }
  // rocks
  const rock = (x, y, s) => {
    ctx.fillStyle = '#3a3f52'; ctx.beginPath();
    ctx.moveTo(x - 70 * s, y); ctx.quadraticCurveTo(x - 40 * s, y - 44 * s, x, y - 40 * s);
    ctx.quadraticCurveTo(x + 52 * s, y - 46 * s, x + 76 * s, y); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,130,.5)'; ctx.beginPath();
    ctx.ellipse(x - 8 * s, y - 38 * s, 38 * s, 8 * s, -0.08, 0, 6.29); ctx.fill();
  };
  rock(ANGLER.x + 6, ANGLER.y + 16, 1.25); rock(620, 716, 0.9); rock(1086, 742, 1.1); rock(430, 640, 0.55);

  // rising fish: rings + nose
  for (const r of w.risers) {
    const k = r.riseT / r.riseEvery;
    for (let i = 0; i < 3; i++) {
      const rr = 12 + ((k * 3 + i / 3) % 1) * 52;
      ctx.strokeStyle = `rgba(255,240,210,${0.75 - rr / 90})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, rr, rr * 0.3, 0, 0, 6.29); ctx.stroke();
    }
    if (k > 0.82 && w.phase !== 'fight') drawFish(ctx, r.sp, r.x, r.y + 4, 118, -0.5, 1, t); // nose-up sip
    else { // shadow under surface
      ctx.fillStyle = 'rgba(16,44,58,.5)';
      ctx.beginPath(); ctx.ellipse(r.x, r.y + 16, 62, 13, 0, 0, 6.29); ctx.fill();
    }
  }
  // hatching insects
  const hc = hatch(w);
  for (let i = 0; i < 26; i++) {
    const ix = 470 + ((i * 211 + Math.sin(t * 1.7 + i * 3) * 26) % 760);
    const iy = WATER_Y - 14 - ((i * 37 + t * 22) % 120);
    ctx.fillStyle = hc.wing; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(ix - 4, iy - 5, 5.5, 2.6, -0.9, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ix + 4, iy - 5, 5.5, 2.6, 0.9, 0, 6.29); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = hc.color; ctx.beginPath(); ctx.ellipse(ix, iy, 2.6, 5, 0, 0, 6.29); ctx.fill();
  }

  const bend = w.phase === 'fight' && w.fight ? Math.min(1, w.fight.tension) : w.phase === 'take' ? 0.25 : 0.06;
  const tip = drawAngler(ctx, bend, t);

  // aim ring
  if (w.phase === 'aim') {
    ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 3.5; ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.ellipse(w.aimX, w.aimY, 52, 17, 0, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#fff3c9'; ctx.font = 'bold 19px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('cast here — SPACE / click', w.aimX, w.aimY - 30);
  }

  // line + fly / hooked fish
  let end = null;
  if (w.fly) end = { x: w.fly.x, y: w.fly.y };
  if (w.phase === 'fight' && w.hooked) {
    const f = w.fight;
    const fx = Math.min(952, 430 + f.dist * 30 + f.dir * 40), fy = WATER_Y + 92 + Math.sin(t * 3) * 16 - (f.jumpT > 0 ? Math.sin((0.7 - f.jumpT) / 0.7 * Math.PI) * 132 : 0);
    const flen = Math.min(392, 272 + w.hooked.kg * 34), fang = f.jumpT > 0 ? -0.4 : 0;
    end = { x: fx + Math.cos(fang) * flen * 0.46 * f.dir, y: fy + Math.sin(fang) * flen * 0.46 };
    // splash rings where it broke the surface
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(fx, WATER_Y + 98, 56 + i * 34 + Math.sin(t * 6 + i) * 6, 13 + i * 7, 0, 0, 6.29); ctx.stroke();
    }
    drawFish(ctx, w.hooked.sp, fx, fy, Math.min(392, 272 + w.hooked.kg * 34), f.jumpT > 0 ? -0.4 : Math.sin(t * 5) * 0.14, f.dir, t);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 6;
    ctx.fillText(`${w.hooked.sp.name} · ${w.hooked.kg.toFixed(2)} kg · ${f.dist.toFixed(1)} m`, fx - 30, fy - 118);
    ctx.shadowBlur = 0;
  }
  if (end) {
    ctx.strokeStyle = w.phase === 'fight' && w.fight.tension > 0.75 ? '#ff5a4a' : 'rgba(255,248,225,.95)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    const sag = w.phase === 'drift' ? 60 + w.drag * 70 : 26;
    ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.min(tip.y, end.y) + sag, end.x, end.y); ctx.stroke();
    if (w.fly && w.phase !== 'fight') {
      const fc = fly(w);
      ctx.fillStyle = fc.color; ctx.beginPath(); ctx.arc(end.x, end.y, 7, 0, 6.29); ctx.fill();
      ctx.fillStyle = fc.wing;
      ctx.beginPath(); ctx.ellipse(end.x - 9, end.y - 10, 12, 5, -0.7, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.ellipse(end.x + 9, end.y - 10, 12, 5, 0.7, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,210,.8)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(end.x, end.y + 5, 24, 7, 0, 0, 6.29); ctx.stroke();
    }
  }
  if (w.phase === 'take') {
    ctx.fillStyle = '#ffe14a'; ctx.font = '900 92px system-ui'; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 10;
    ctx.fillText('SIP!', w.takeFish.x, w.takeFish.y - 84); ctx.shadowBlur = 0;
    drawFish(ctx, w.takeFish.sp, w.takeFish.x, w.takeFish.y + 6, 210, -0.42, 1, t);
  }
  drawHud(ctx, w, ui);
}

function chip(ctx, x, y, text, fill, fg = '#fff') {
  ctx.font = 'bold 20px system-ui';
  const wd = ctx.measureText(text).width + 30;
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, wd, 40, 20); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.fillText(text, x + 15, y + 27);
  return wd;
}

export function drawHud(ctx, w, ui = {}) {
  // top bar: title left, creel counted always, coins
  ctx.fillStyle = 'rgba(18,16,40,.78)'; ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#ffd98a'; ctx.font = '900 31px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Golden Hour Rise', 22, 42);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px system-ui';
  const creel = `Creel ${w.creel.length} fish · ${creelKg(w).toFixed(1)} kg · worth ${creelWorth(w)}`;
  ctx.fillText(creel, 352, 41);
  ctx.fillStyle = '#ffe14a'; ctx.textAlign = 'right';
  ctx.fillText(`${w.coins} coins`, W - 22, 41); ctx.textAlign = 'left';
  // hatch + pool chips
  let x = 22;
  x += chip(ctx, x, 76, `${pool(w).name}  ·  Day ${w.day}`, 'rgba(18,16,40,.72)') + 12;
  const match = fly(w).id === hatch(w).id;
  chip(ctx, x, 76, `Hatch: ${hatch(w).insect}s ${match ? '— your fly MATCHES ✓' : '— change fly!'}`, match ? 'rgba(22,101,52,.88)' : 'rgba(153,27,27,.88)');
  // message
  ctx.fillStyle = 'rgba(18,16,40,.72)'; ctx.beginPath(); ctx.roundRect(22, H - 118, 760, 46, 12); ctx.fill();
  ctx.fillStyle = '#fff7e0'; ctx.font = 'bold 21px system-ui';
  ctx.fillText(w.message, 40, H - 88);
  // fly box bottom-right
  FLIES.forEach((f, i) => {
    const fx = 806 + i * 114, fy = H - 122, sel = i === w.flyIdx, isHatch = f.id === hatch(w).id;
    ctx.fillStyle = sel ? 'rgba(255,217,138,.96)' : 'rgba(18,16,40,.78)';
    ctx.beginPath(); ctx.roundRect(fx, fy, 104, 92, 14); ctx.fill();
    if (isHatch) { ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(fx, fy, 104, 92, 14); ctx.stroke(); }
    ctx.fillStyle = f.color; ctx.beginPath(); ctx.arc(fx + 52, fy + 30, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = f.wing;
    ctx.beginPath(); ctx.ellipse(fx + 38, fy + 16, 17, 7, -0.7, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(fx + 66, fy + 16, 17, 7, 0.7, 0, 6.29); ctx.fill();
    ctx.fillStyle = sel ? '#3a2a10' : '#fff'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(`${f.key} ${['Pale Dun', 'Sedge', 'Black Gnat', 'Stone'][i]}`, fx + 52, fy + 66);
    ctx.font = '14px system-ui'; ctx.fillText(f.insect, fx + 52, fy + 84); ctx.textAlign = 'left';
  });
  // drag meter during drift / tension during fight
  if (w.phase === 'drift') meter(ctx, 22, 132, 330, 'DRIFT', w.drag, w.drag < 0.35 ? '#4ade80' : w.drag < 0.65 ? '#facc15' : '#ef4444',
    w.drag < 0.35 ? 'drag-free ✓' : 'dragging — mend W');
  if (w.phase === 'fight' && w.fight) {
    const f = w.fight;
    meter(ctx, 22, 132, 380, 'TENSION', Math.min(1, f.tension), f.tension < 0.6 ? '#4ade80' : f.tension < 0.85 ? '#facc15' : '#ef4444',
      f.running ? 'RUN! ease off SPACE' : 'calm — hold SPACE to reel');
    if (f.running) {
      ctx.fillStyle = '#ff5a4a'; ctx.font = '900 44px system-ui'; ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 8;
      ctx.fillText('RUN!', 640, 150); ctx.shadowBlur = 0; ctx.textAlign = 'left';
    }
  }
  if (w.bannerT > 0 && w.banner) {
    ctx.font = 'bold 24px system-ui';
    const wd = ctx.measureText(w.banner).width + 44;
    ctx.fillStyle = 'rgba(120,53,15,.92)'; ctx.beginPath(); ctx.roundRect((W - wd) / 2, 128, wd, 50, 25); ctx.fill();
    ctx.fillStyle = '#fff7e0'; ctx.textAlign = 'center'; ctx.fillText(w.banner, W / 2, 161); ctx.textAlign = 'left';
  }
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '16px system-ui';
  ctx.fillText('Mouse aim · SPACE cast/strike/reel · W mend · 1-4 fly · Q/E pool · L lodge · F dex · H help', 22, H - 14);
}

function meter(ctx, x, y, wd, label, frac, color, note) {
  ctx.fillStyle = 'rgba(18,16,40,.78)'; ctx.beginPath(); ctx.roundRect(x, y, wd, 58, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px system-ui'; ctx.fillText(label, x + 14, y + 24);
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.roundRect(x + 14, y + 32, wd - 28, 14, 7); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x + 14, y + 32, Math.max(14, (wd - 28) * frac), 14, 7); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'right';
  ctx.fillText(note, x + wd - 14, y + 24); ctx.textAlign = 'left';
}
