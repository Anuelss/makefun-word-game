// The world: falling letter tiles, the net, the target word, the tide and the
// clock. Pure simulation — no drawing, no input, no sound here — so the
// screenshot scenes and the playtest can drive it step by step.
import {
  COMBO_MAX, FIELD, NET, ROUND_SECONDS, TIDE_MAX, TILE,
  letterPoints, wordBonus,
} from './config.js';
import { missingLetters, pickWord, randomWrongLetter } from './words.js';

export const EVENT_WORD = 1;
export const EVENT_SPLASH = 2;
export const EVENT_GROUND = 4;
export const EVENT_OVER = 8;

export const KIND_LETTER = 'letter';

/** A falling tile. `golden` tiles are worth triple and pull the tide back. */
function spawnTile(state, random) {
  const missing = missingLetters(state.target, state.caught);
  const needed = random() < TILE.neededChance && missing.length > 0;
  const letter = needed
    ? missing[Math.floor(random() * missing.length)]
    : randomWrongLetter(random, state.target);
  const golden = random() < TILE.goldenChance;
  const level = state.wordsDone;
  const speed = TILE.speed + TILE.speedPerLevel * level
    + (random() * 2 - 1) * TILE.speedJitter;
  const x = 30 + random() * (FIELD.width - 60 - TILE.size);
  state.tiles.push({
    kind: KIND_LETTER, letter, golden, x, y: -TILE.size,
    width: TILE.size, height: TILE.size, speed, active: true,
    wobble: random() * 6.28, caughtFlash: 0,
  });
}

export function createWorld(random) {
  const state = {
    score: 0,
    combo: 1,
    bestCombo: 1,
    wordsDone: 0,
    bestWord: '',
    longestWord: 0,
    target: '',
    caught: [],
    banked: [],
    tide: 0,
    timeLeft: ROUND_SECONDS,
    level: 1,
    tiles: [],
    spawnIn: 0.6,
    net: { x: FIELD.width / 2 - NET.width / 2, y: NET.y, width: NET.width, height: NET.height },
    netTarget: null,
    popups: [],
    message: '',
    messageUntil: 0,
    shake: 0,
    elapsed: 0,
    over: false,
    overReason: '',
  };

  function newTarget() {
    const word = pickWord(random, state.wordsDone, state.target);
    state.target = word;
    state.caught = [];
  }

  function addPopup(text, x, y, kind) {
    state.popups.push({ text, x, y, kind: kind ?? 'good', life: 1.4 });
  }

  function say(text, seconds) {
    state.message = text;
    state.messageUntil = state.elapsed + seconds;
  }

  function completeWord() {
    const word = state.target;
    const base = wordBonus(word.length);
    const points = base * state.combo;
    state.score += points;
    state.wordsDone += 1;
    state.banked.unshift(word);
    if (state.banked.length > 5) state.banked.length = 5;
    if (word.length > state.longestWord) {
      state.longestWord = word.length;
      state.bestWord = word;
    }
    addPopup(`+${points}  ${word}`, FIELD.width / 2, 300, 'good');
    say(`${word} complete! +${points} points`, 1.6);
    if (state.tide > 0) state.tide -= 1;
    if (state.combo < COMBO_MAX) state.combo += 1;
    if (state.combo > state.bestCombo) state.bestCombo = state.combo;
    state.level = 1 + Math.floor(state.wordsDone / 2);
    newTarget();
    return EVENT_WORD;
  }

  function reset() {
    state.score = 0;
    state.combo = 1;
    state.bestCombo = 1;
    state.wordsDone = 0;
    state.bestWord = '';
    state.longestWord = 0;
    state.banked = [];
    state.tide = 0;
    state.timeLeft = ROUND_SECONDS;
    state.level = 1;
    state.tiles = [];
    state.spawnIn = 0.6;
    state.net.x = FIELD.width / 2 - NET.width / 2;
    state.netTarget = null;
    state.popups = [];
    state.message = '';
    state.messageUntil = 0;
    state.shake = 0;
    state.elapsed = 0;
    state.over = false;
    state.overReason = '';
    newTarget();
  }

  reset();

  /**
   * Advance the world one fixed step. `direction` is -1, 0 or 1 from the keys;
   * when the mouse sets `netTarget`, the net steers toward it instead.
   * `attract` is true on the title screen: tiles fall and vanish, nothing scores.
   */
  function step(dt, direction, attract) {
    if (state.over) return 0;
    let events = 0;
    state.elapsed += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 3);

    // The net: mouse target wins over keys.
    if (state.netTarget !== null) {
      const centre = state.net.x + NET.width / 2;
      const diff = state.netTarget - centre;
      const move = NET.speed * dt;
      state.net.x += Math.max(-move, Math.min(move, diff));
    } else if (direction !== 0) {
      state.net.x += direction * NET.speed * dt;
    }
    state.net.x = Math.max(0, Math.min(FIELD.width - NET.width, state.net.x));

    // Spawn tiles.
    state.spawnIn -= dt;
    if (state.spawnIn <= 0) {
      spawnTile(state, random);
      const interval = Math.max(
        TILE.minInterval,
        TILE.interval * Math.pow(TILE.intervalScale, state.wordsDone),
      );
      state.spawnIn = interval * (0.75 + random() * 0.5);
    }

    // Fall, catch, splash.
    for (const tile of state.tiles) {
      if (!tile.active) continue;
      tile.y += tile.speed * dt;
      tile.wobble += dt * 2;
      tile.x += Math.sin(tile.wobble) * 12 * dt;
      const net = state.net;
      const overlapsNet = tile.y + tile.height > net.y
        && tile.y < net.y + net.height
        && tile.x + tile.width > net.x + 8
        && tile.x < net.x + net.width - 8;
      if (overlapsNet) {
        tile.active = false;
        if (attract) continue;
        const missing = missingLetters(state.target, state.caught);
        if (missing.includes(tile.letter)) {
          state.caught.push(tile.letter);
          let points = letterPoints(tile.letter);
          if (tile.golden) points *= 3;
          state.score += points;
          if (tile.golden && state.tide > 0) state.tide -= 1;
          addPopup(`+${points} ${tile.letter}${tile.golden ? ' GOLDEN' : ''}`,
            tile.x + TILE.size / 2, tile.y, tile.golden ? 'gold' : 'good');
          if (missingLetters(state.target, state.caught).length === 0) {
            events |= completeWord();
          }
        } else {
          state.tide += 1;
          state.combo = 1;
          state.shake = 1;
          addPopup(`SPLASH! ${tile.letter} is not in ${state.target}`,
            tile.x + TILE.size / 2, tile.y, 'bad');
          say(`Wrong letter — ${tile.letter} is not in ${state.target}. Tide +1!`, 1.6);
          events |= EVENT_SPLASH;
        }
        continue;
      }
      if (tile.y >= FIELD.groundY) {
        tile.active = false;
        if (!attract) {
          // Only a letter the target word still needs raises the tide when it
          // hits the ground; a wrong letter just washes away.
          const missing = missingLetters(state.target, state.caught);
          if (missing.includes(tile.letter)) {
            state.tide += 1;
            addPopup(`MISSED ${tile.letter}`, tile.x + TILE.size / 2, FIELD.groundY - 30, 'bad');
            events |= EVENT_GROUND;
          }
        }
      }
    }
    state.tiles = state.tiles.filter((t) => t.active);

    for (const popup of state.popups) {
      popup.life -= dt;
      popup.y -= 34 * dt;
    }
    state.popups = state.popups.filter((p) => p.life > 0);

    if (!attract) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.over = true;
        state.overReason = 'time';
        events |= EVENT_OVER;
      } else if (state.tide >= TIDE_MAX) {
        state.tide = TIDE_MAX;
        state.over = true;
        state.overReason = 'tide';
        events |= EVENT_OVER;
      }
    }
    return events;
  }

  return { state, reset, step, newTarget };
}
