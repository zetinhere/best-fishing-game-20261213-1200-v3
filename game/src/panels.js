// Lodge (sell + upgrades + quests), fish dex, help, and the landed card.
// Panels sit on the right half so river, line and fish stay visible.
import { UPGRADES, QUESTS } from './config.js';
import { SPECIES, speciesById } from './species.js';
import { creelKg, creelWorth } from './world.js';
import { drawFish } from './render.js';

function panel(ctx, title) {
  ctx.fillStyle = 'rgba(16,14,38,.93)';
  ctx.beginPath(); ctx.roundRect(648, 84, 600, 640, 22); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(648, 84, 600, 640, 22); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.font = '900 38px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(title, 686, 140);
}

export function drawLodge(ctx, w) {
  panel(ctx, 'The Lodge — day’s worth');
  ctx.fillStyle = '#fff'; ctx.font = 'bold 25px system-ui';
  ctx.fillText(`Creel: ${w.creel.length} fish · ${creelKg(w).toFixed(1)} kg · ${creelWorth(w)} coins`, 686, 186);
  ctx.font = '20px system-ui'; ctx.fillStyle = '#d9d4ff';
  const rows = w.creel.slice(-5);
  if (!rows.length) ctx.fillText('Creel empty — the river is rising out there.', 686, 222);
  rows.forEach((c, i) => ctx.fillText(`• ${c.name}  ${c.kg.toFixed(2)} kg  —  ${c.value} coins`, 686, 222 + i * 30));
  ctx.fillStyle = '#4ade80'; ctx.font = 'bold 22px system-ui';
  ctx.fillText(`[S] Sell the whole creel  (+${creelWorth(w)})      Purse: ${w.coins} coins`, 686, 392);
  ctx.fillStyle = '#ffd98a'; ctx.font = '900 27px Georgia, serif';
  ctx.fillText('Tackle & wading', 686, 442);
  UPGRADES.forEach((u, i) => {
    const y = 482 + i * 56, owned = w.upgrades[u.id];
    ctx.fillStyle = owned ? '#4ade80' : w.coins >= u.cost ? '#fff' : '#9a94b8';
    ctx.font = 'bold 21px system-ui';
    ctx.fillText(`[${i + 5}] ${u.name} — ${owned ? 'owned ✓' : u.cost + ' coins'}`, 686, y);
    ctx.font = '17px system-ui'; ctx.fillStyle = '#c9c2e8';
    ctx.fillText(u.desc, 716, y + 24);
  });
  // pool name/locks already read from the HUD chip + Q/E message
  // quests strip under title area handled in dex; lodge shows next quest
  const q = QUESTS.find((x) => !w.questsDone[x.id]);
  if (q) { ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 19px system-ui';
    ctx.fillText(`Quest: ${q.text} (${w.questProg[q.id] || 0}/${q.target}) → ${q.reward} coins`, 686, 702); }
}

export function drawDex(ctx, w) {
  panel(ctx, 'River Dex');
  SPECIES.forEach((sp, i) => {
    const x = 686 + (i % 2) * 292, y = 196 + Math.floor(i / 2) * 104;
    const seen = w.dex[sp.id] || 0;
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.roundRect(x, y - 44, 272, 92, 14); ctx.fill();
    drawFish(ctx, sp, x + 76, y + 2, 128, 0, 1, 0);
    ctx.fillStyle = seen ? '#fff' : '#8a84a8'; ctx.font = 'bold 17px system-ui';
    ctx.fillText(seen ? sp.name : '???', x + 148, y - 12);
    ctx.font = '15px system-ui'; ctx.fillStyle = '#ffd98a';
    ctx.fillText('★'.repeat(sp.stars) + '☆'.repeat(5 - sp.stars), x + 148, y + 12);
    ctx.fillStyle = '#c9c2e8';
    ctx.fillText(seen ? `landed ×${seen}` : `rises to ${sp.hatch}`, x + 148, y + 34);
  });
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 20px system-ui';
  ctx.fillText(`Species landed: ${Object.keys(w.dex).length} / ${SPECIES.length}   ·   Total landed: ${w.landed}`, 686, 706);
}

export function drawHelp(ctx, w) {
  panel(ctx, 'How to fish the rise');
  const lines = [
    '1. READ THE HATCH — insects over the water + the',
    '   green chip tell you what is hatching.',
    '2. MATCH THE FLY — keys 1-4. Wrong fly, no takers.',
    '3. CAST above a rise ring (mouse aim, SPACE/click).',
    '4. DRIFT drag-free: current pulls the fly; press W',
    '   to mend before the DRIFT meter goes red.',
    '5. STRIKE on the SIP! — SPACE inside a heartbeat.',
    '6. FIGHT: hold SPACE to reel when calm, let go on',
    '   the RUN, steer the rod A/D, scoop with E at net.',
    '',
    'Sell the creel at the Lodge (L), buy waders to reach',
    'Heron Pool and the Falls, finish quests, fill the dex.',
    'Q/E change pool · F dex · M mute · H close help.',
  ];
  ctx.fillStyle = '#f2efff'; ctx.font = '21px system-ui';
  lines.forEach((l, i) => ctx.fillText(l, 686, 196 + i * 36));
}

export function drawCard(ctx, w) {
  if (w.phase !== 'landed' || !w.card) return;
  const sp = speciesById(w.card.id);
  ctx.fillStyle = 'rgba(16,14,38,.92)';
  ctx.beginPath(); ctx.roundRect(390, 196, 500, 330, 24); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(390, 196, 500, 330, 24); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.font = '900 30px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('In the net!', 640, 244);
  drawFish(ctx, sp, 640, 330, 360, -0.06, 1, w.t);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px system-ui';
  ctx.fillText(`${w.card.name} · ${w.card.kg.toFixed(2)} kg`, 640, 446);
  ctx.fillStyle = '#ffe14a'; ctx.font = 'bold 24px system-ui';
  ctx.fillText(`${'★'.repeat(w.card.stars)}   worth ${w.card.value} coins · creel ${w.creel.length} fish`, 640, 486);
  ctx.textAlign = 'left';
}
