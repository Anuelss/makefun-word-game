// Everything the player sees: the sky, the falling tiles, the net, the target
// word's letter slots, the tide, and the four screens (title, play, paused,
// game over). All text is drawn big enough to read when the screenshot is shrunk.
import { FIELD, NET, PALETTE, ROUND_SECONDS, TILE, TIDE_MAX, FONT } from './config.js';
import { letterPoints } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  // Where the 1280x720 field sits inside the window: scaled to fit, centred.
  const view = { scale: 1, x: 0, y: 0 };

  function fit() {
    // The canvas fills the window (CSS: fixed inset 0, 100% x 100%), so the
    // window size — not the canvas's own size — decides the scale. Reading
    // the canvas's client size here would shrink the field on every frame.
    const width = Math.round(window.innerWidth);
    const height = Math.round(window.innerHeight);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(str, x, y, size, color, align = 'center', weight = 700) {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSky(state) {
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(0.6, PALETTE.skyMid);
    grad.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Stars: fixed positions from a tiny hash, so the sky never flickers.
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 60; i += 1) {
      const x = (i * 197.3) % FIELD.width;
      const y = (i * 89.7) % 300;
      const r = 1 + (i % 3) * 0.6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.2832);
      ctx.fill();
    }
  }

  function drawTide(state) {
    // The tide rises from the bottom of the playfield as it fills.
    const tideHeight = (state.tide / TIDE_MAX) * 150;
    const top = FIELD.groundY + 72 - tideHeight;
    const grad = ctx.createLinearGradient(0, top, 0, FIELD.height);
    grad.addColorStop(0, PALETTE.tide);
    grad.addColorStop(1, PALETTE.tideDeep);
    ctx.fillStyle = grad;
    ctx.fillRect(0, top, FIELD.width, FIELD.height - top);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let x = 0; x < FIELD.width; x += 64) {
      ctx.beginPath();
      ctx.arc(x + 32, top + 4, 10, Math.PI, 0);
      ctx.fill();
    }
  }

  function drawTile(tile) {
    const x = tile.x;
    const y = tile.y;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = tile.golden ? PALETTE.golden : PALETTE.tile;
    roundRect(x, y, TILE.size, TILE.size, 10);
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = 2;
    ctx.strokeStyle = tile.golden ? PALETTE.goldenEdge : PALETTE.tileEdge;
    ctx.stroke();
    ctx.fillStyle = tile.golden ? '#5a3d00' : '#22344a';
    ctx.font = `800 30px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tile.letter, x + TILE.size / 2, y + TILE.size / 2 - 2);
    text(String(letterPoints(tile.letter) * (tile.golden ? 3 : 1)),
      x + TILE.size - 10, y + TILE.size - 10, 12, tile.golden ? '#5a3d00' : '#6b7a8c', 'right');
    if (tile.golden) {
      text('★', x + 12, y + 12, 14, '#8a6400', 'center');
    }
  }

  function drawNet(state) {
    const net = state.net;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = PALETTE.net;
    roundRect(net.x, net.y, net.width, net.height, 13);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = PALETTE.netDark;
    ctx.lineWidth = 2;
    for (let i = 1; i < 5; i += 1) {
      const x = net.x + (net.width / 5) * i;
      ctx.beginPath();
      ctx.moveTo(x, net.y + 3);
      ctx.lineTo(x, net.y + net.height - 3);
      ctx.stroke();
    }
    text('NET', net.x + net.width / 2, net.y + net.height / 2, 13, '#5a4300', 'center', 800);
  }

  /** The target word as letter slots: caught letters lit gold, missing ones empty. */
  function drawTargetWord(state, cx, y, slotSize) {
    const word = state.target;
    const gap = 8;
    const total = word.length * slotSize + (word.length - 1) * gap;
    let x = cx - total / 2;
    const caughtLeft = [...state.caught];
    for (const letter of word) {
      const idx = caughtLeft.indexOf(letter);
      const filled = idx !== -1;
      if (filled) caughtLeft.splice(idx, 1);
      ctx.fillStyle = filled ? PALETTE.slotFilled : PALETTE.slot;
      roundRect(x, y, slotSize, slotSize, 10);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = filled ? '#8a6400' : PALETTE.panelEdge;
      ctx.stroke();
      if (filled) {
        text(letter, x + slotSize / 2, y + slotSize / 2 + 1, slotSize * 0.58, '#3a2c00', 'center', 800);
      } else {
        text('·', x + slotSize / 2, y + slotSize / 2, slotSize * 0.5, PALETTE.muted, 'center', 800);
      }
      x += slotSize + gap;
    }
    return total;
  }

  function drawHud(state, best) {
    // Score, top left.
    text('SCORE', 28, 26, 15, PALETTE.muted, 'left', 800);
    text(String(state.score), 28, 58, 40, PALETTE.text, 'left', 800);
    text(`BEST ${best}`, 28, 92, 14, PALETTE.muted, 'left', 600);
    // Target word, top centre.
    text('CATCH THE LETTERS OF', FIELD.width / 2, 22, 14, PALETTE.muted, 'center', 800);
    drawTargetWord(state, FIELD.width / 2, 40, 52);
    // Time + tide, top right.
    const seconds = Math.ceil(state.timeLeft);
    const mm = Math.floor(seconds / 60);
    const ss = String(seconds % 60).padStart(2, '0');
    text('TIME', FIELD.width - 28, 26, 15, PALETTE.muted, 'right', 800);
    text(`${mm}:${ss}`, FIELD.width - 28, 58, 40,
      seconds <= 10 ? PALETTE.bad : PALETTE.text, 'right', 800);
    text(`TIDE ${state.tide}/${TIDE_MAX}`, FIELD.width - 28, 92, 14,
      state.tide >= 7 ? PALETTE.bad : PALETTE.muted, 'right', 600);
    // Tide bar.
    const barW = 150;
    const barX = FIELD.width - 28 - barW;
    ctx.fillStyle = PALETTE.panel;
    roundRect(barX, 104, barW, 10, 5);
    ctx.fill();
    ctx.fillStyle = state.tide >= 7 ? PALETTE.bad : PALETTE.tide;
    if (state.tide > 0) {
      roundRect(barX, 104, (barW * state.tide) / TIDE_MAX, 10, 5);
      ctx.fill();
    }
    // Combo + level + words, under the score.
    text(`COMBO x${state.combo}   ·   LEVEL ${state.level}   ·   WORDS ${state.wordsDone}`,
      28, 128, 16, state.combo > 1 ? PALETTE.golden : PALETTE.muted, 'left', 700);
    // Banked words, left edge.
    if (state.banked.length > 0) {
      text('WORDS BANKED', 28, 168, 13, PALETTE.muted, 'left', 800);
      state.banked.forEach((word, i) => {
        text(word, 28, 194 + i * 26, 20, i === 0 ? PALETTE.good : PALETTE.text, 'left', 700);
      });
    }
    // Feedback message, centre.
    if (state.message && state.elapsed < state.messageUntil) {
      ctx.fillStyle = 'rgba(8,20,32,0.72)';
      roundRect(FIELD.width / 2 - 320, 168, 640, 40, 20);
      ctx.fill();
      text(state.message, FIELD.width / 2, 189, 19, PALETTE.text, 'center', 700);
    }
  }

  function drawPopups(state) {
    for (const popup of state.popups) {
      ctx.globalAlpha = Math.max(0, Math.min(1, popup.life));
      const color = popup.kind === 'bad' ? PALETTE.bad
        : popup.kind === 'gold' ? PALETTE.golden : PALETTE.good;
      ctx.font = `800 22px ${FONT}`;
      const half = ctx.measureText(popup.text).width / 2 + 8;
      const x = Math.max(half, Math.min(FIELD.width - half, popup.x));
      text(popup.text, x, popup.y, 22, color, 'center', 800);
    }
    ctx.globalAlpha = 1;
  }

  function drawTitle(state, best) {
    drawSky(state);
    // A few demo tiles drift behind the panel.
    for (const tile of state.tiles) drawTile(tile);
    ctx.fillStyle = 'rgba(6,18,30,0.78)';
    roundRect(190, 96, 900, 528, 24);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('LETTERFALL', FIELD.width / 2, 168, 84, PALETTE.golden, 'center', 900);
    text('Catch letters, spell words — before the tide takes them.',
      FIELD.width / 2, 222, 24, PALETTE.text, 'center', 600);
    const rules = [
      'A word is falling from the sky — one letter at a time.',
      'Move the NET with the mouse or A / D (arrow keys work too).',
      'Catch ONLY the letters of the word shown at the top.',
      'A wrong letter splashes the tide +1. A needed letter that hits the',
      'ground raises the tide +1 too. Golden letters are worth triple',
      'and pull the tide back down. Finish the word for a combo bonus,',
      'then a longer word falls. 90 seconds — or the tide fills (10).',
    ];
    rules.forEach((line, i) => {
      text(line, FIELD.width / 2, 268 + i * 28, 20, PALETTE.text, 'center', 500);
    });
    text('HOW TO PLAY', FIELD.width / 2, 246, 13, PALETTE.accent, 'center', 800);
    text('Move  mouse / A D / ← →      ·      Pause  P      ·      Mute  M',
      FIELD.width / 2, 500, 19, PALETTE.muted, 'center', 700);
    text('Press SPACE or click to play', FIELD.width / 2, 552, 26, PALETTE.good, 'center', 800);
    if (best > 0) text(`Best score ${best}`, FIELD.width / 2, 592, 18, PALETTE.muted, 'center', 600);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(6,18,30,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('PAUSED', FIELD.width / 2, 330, 56, PALETTE.text, 'center', 900);
    text('Press P or Space to keep playing', FIELD.width / 2, 392, 22, PALETTE.muted, 'center', 600);
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(6,18,30,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const reason = state.overReason === 'tide'
      ? 'THE TIDE TOOK YOUR WORDS'
      : "TIME'S UP!";
    text(reason, FIELD.width / 2, 210, 48, PALETTE.bad, 'center', 900);
    text('FINAL SCORE', FIELD.width / 2, 282, 16, PALETTE.muted, 'center', 800);
    text(String(state.score), FIELD.width / 2, 332, 72, PALETTE.golden, 'center', 900);
    const stats = [
      `Words completed  ${state.wordsDone}`,
      `Best word  ${state.bestWord || '—'}  (${state.longestWord} letters)`,
      `Best combo  x${state.bestCombo}`,
      `Best score  ${best}`,
    ];
    stats.forEach((line, i) => {
      text(line, FIELD.width / 2, 412 + i * 34, 22, PALETTE.text, 'center', 600);
    });
    text('Press SPACE or click to play again', FIELD.width / 2, 580, 26, PALETTE.good, 'center', 800);
  }

  function draw(state, screen, best, muted) {
    fit();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.skyBottom;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.save();
    if (state.shake > 0) {
      ctx.translate((Math.sin(state.elapsed * 40) * 6 * state.shake), 0);
    }
    drawSky(state);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      ctx.restore();
      return;
    }
    drawTide(state);
    for (const tile of state.tiles) drawTile(tile);
    drawNet(state);
    drawHud(state, best);
    drawPopups(state);
    if (muted) text('MUTED (M)', FIELD.width - 28, 150, 14, PALETTE.muted, 'right', 600);
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_OVER) drawOver(state, best);
    ctx.restore();
  }

  return { draw };
}
