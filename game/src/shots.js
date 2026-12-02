// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot (chase the lowest falling letter the target word still
// needs), so the frame is what a short game really looks like and the same
// seed always gives the same frame.
import { FIELD, NET, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { missingLetters } from './words.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 45;
const END_LIMIT_SECONDS = 600;

/** Steer toward the lowest falling letter the target word still needs. */
function autopilot(state) {
  const missing = missingLetters(state.target, state.caught);
  let best = null;
  for (const tile of state.tiles) {
    if (!tile.active || !missing.includes(tile.letter)) continue;
    if (best === null || tile.y > best.y) best = tile;
  }
  if (best === null) {
    const centre = state.net.x + NET.width / 2;
    const diff = FIELD.width / 2 - centre;
    return diff > 12 ? 1 : diff < -12 ? -1 : 0;
  }
  const targetX = best.x + best.width / 2;
  const centre = state.net.x + NET.width / 2;
  const diff = targetX - centre;
  return diff > 10 ? 1 : diff < -10 ? -1 : 0;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, 0, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'end') {
    // Play well for a while, then park the net in the corner and let the tide
    // take the words: most tiles miss the net and hit the ground until the tide fills.
    for (let index = 0; index < 14 / STEP; index += 1) {
      if (world.step(STEP, autopilot(world.state), false) & EVENT_OVER) break;
    }
    if (!world.state.over) {
      world.state.net.x = 0;
      world.state.netTarget = null;
      for (let index = 0; index < END_LIMIT_SECONDS / STEP; index += 1) {
        if (world.step(STEP, 0, false) & EVENT_OVER) break;
      }
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  for (let index = 0; index < PLAY_SECONDS / STEP; index += 1) {
    if (world.step(STEP, autopilot(world.state), false) & EVENT_OVER) break;
    if (world.state.wordsDone >= 2) break;
  }
  return { screen: SCREEN_PLAY, best: world.state.score };
}
