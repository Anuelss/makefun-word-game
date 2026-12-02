// Keyboard + mouse input. Keys set a direction and queue one-shot actions;
// the mouse steers the net straight to the cursor's x (in field coordinates)
// and a click on the net's row does nothing — catching is by contact.
import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas) {
  const keys = new Set();
  let queued = 0;
  let mouseX = null;

  function fieldX(clientX) {
    // The mouse reports window pixels; undo the renderer's fit (same maths
    // as render.js: the field is scaled to fit the window and centred).
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    return (clientX - rect.left - offsetX) / scale;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') {
      queued |= ACTION_CONFIRM;
      event.preventDefault();
    }
    if (event.code === 'KeyP') queued |= ACTION_PAUSE;
    if (event.code === 'KeyM') queued |= ACTION_MUTE;
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });
  canvas.addEventListener('mousemove', (event) => {
    mouseX = fieldX(event.clientX);
  });
  canvas.addEventListener('mousedown', (event) => {
    mouseX = fieldX(event.clientX);
    queued |= ACTION_CONFIRM;
  });
  canvas.addEventListener('touchstart', (event) => {
    mouseX = fieldX(event.touches[0].clientX);
    queued |= ACTION_CONFIRM;
    event.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchmove', (event) => {
    mouseX = fieldX(event.touches[0].clientX);
    event.preventDefault();
  }, { passive: false });

  return {
    direction() {
      const left = keys.has('KeyA') || keys.has('ArrowLeft');
      const right = keys.has('KeyD') || keys.has('ArrowRight');
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    mouseX() {
      return mouseX;
    },
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
  };
}
