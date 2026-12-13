// Keyboard + mouse, translated into one input frame per tick for world.step.
export function createInput(canvas, hooks) {
  const keys = new Set();
  const state = { mouseX: 880, mouseY: 540, clicked: false, pressed: new Set() };
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };
  canvas.addEventListener('mousemove', (e) => { const p = toGame(e); state.mouseX = p.x; state.mouseY = p.y; });
  canvas.addEventListener('mousedown', (e) => { const p = toGame(e); state.mouseX = p.x; state.mouseY = p.y; state.clicked = true; hooks.anyInput(); });
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (!e.repeat) state.pressed.add(e.code);
    keys.add(e.code); hooks.anyInput();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  return {
    state, keys,
    takePressed() { const p = [...state.pressed]; state.pressed.clear(); return p; },
    frame(w) {
      const space = keys.has('Space');
      const f = {
        aimX: state.mouseX, aimY: state.mouseY,
        cast: false, strike: false, mend: false,
        reel: space && w.phase === 'fight',
        rod: (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0),
        net: false,
      };
      if (state.clicked) {
        state.clicked = false;
        if (w.phase === 'aim') f.cast = true;
        else if (w.phase === 'take') f.strike = true;
        else if (w.phase === 'drift') f.mend = true;
      }
      return f;
    },
  };
}
