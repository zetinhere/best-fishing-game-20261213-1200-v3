// Golden Hour Rise — boot, loop, panel keys, sound events, ?shot= staging.
import { W, H, UPGRADES } from './config.js';
import { createWorld, step, setFly, setPool, sellCreel, buyUpgrade, mend } from './world.js';
import { render } from './render.js';
import { drawLodge, drawDex, drawHelp, drawCard } from './panels.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');
const world = createWorld(seed);
let panel = null; // lodge | dex | help
if (shot) panel = stageShot(world, shot);

const input = createInput(canvas, { anyInput() {} });
let last = performance.now();

function handleKeys(pressed, frame) {
  for (const code of pressed) {
    if (code === 'Digit1') setFly(world, 0);
    else if (code === 'Digit2') setFly(world, 1);
    else if (code === 'Digit3') setFly(world, 2);
    else if (code === 'Digit4') setFly(world, 3);
    else if (code === 'KeyQ') setPool(world, (world.poolIdx + 2) % 3);
    else if (code === 'KeyE') {
      if (world.phase === 'fight') frame.net = true;
      else setPool(world, (world.poolIdx + 1) % 3);
    }
    else if (code === 'KeyW' || code === 'ArrowUp') mend(world);
    else if (code === 'Space') {
      if (world.phase === 'aim' && !panel) frame.cast = true;
      else if (world.phase === 'take') frame.strike = true;
    }
    else if (code === 'KeyL') panel = panel === 'lodge' ? null : 'lodge';
    else if (code === 'KeyF') panel = panel === 'dex' ? null : 'dex';
    else if (code === 'KeyH') panel = panel === 'help' ? null : 'help';
    else if (code === 'Escape') panel = null;
    else if (code === 'KeyM') world.message = toggleMute() ? 'Sound off.' : 'Sound on.';
    else if (panel === 'lodge' && code === 'KeyS') sellCreel(world);
    else if (panel === 'lodge' && ['Digit5', 'Digit6', 'Digit7', 'Digit8'].includes(code)) {
      buyUpgrade(world, UPGRADES[Number(code.slice(-1)) - 5].id);
    }
  }
}

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const frame = input.frame(world);
  handleKeys(input.takePressed(), frame);
  if (shot) {
    world.t += dt; // shimmer only; staged state holds for the camera
    for (const r of world.risers) r.riseT = Math.min(r.riseT + dt * 0.4, r.riseEvery * 0.95);
  } else if (!panel || world.phase === 'fight') {
    step(world, dt, frame);
  } else {
    world.t += dt;
  }
  for (const ev of world.events.splice(0)) if (sfx[ev]) sfx[ev]();
  render(ctx, world);
  if (panel === 'lodge') drawLodge(ctx, world);
  else if (panel === 'dex') drawDex(ctx, world);
  else if (panel === 'help') drawHelp(ctx, world);
  drawCard(ctx, world);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
