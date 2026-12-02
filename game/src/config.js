// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 648 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** A round lasts 90 seconds; the tide fills at 10. */
export const ROUND_SECONDS = 90;
export const TIDE_MAX = 10;

export const NET = {
  width: 170,
  height: 26,
  y: 606,
  speed: 640,
};

export const TILE = {
  size: 54,
  /** Fall speed at level 1, and how much faster each completed word makes it. */
  speed: 104,
  speedPerLevel: 10,
  speedJitter: 36,
  /** Seconds between spawns at level 1, shrinking per level, never below the floor. */
  interval: 1.3,
  intervalScale: 0.94,
  minInterval: 0.55,
  /** Chance a spawned letter is one the target word still needs. */
  neededChance: 0.66,
  /** Chance a spawned letter is golden (triple points, tide -1). */
  goldenChance: 0.12,
};

/** Points for catching one needed letter, by letter rarity. */
export function letterPoints(letter) {
  if ('JQXZ'.includes(letter)) return 4;
  if ('KFVWB'.includes(letter)) return 2;
  return 1;
}

/** Bonus for completing a word of this length (before the combo multiplier). */
export function wordBonus(length) {
  return 40 + 20 * length;
}

export const COMBO_MAX = 5;

export const PALETTE = {
  skyTop: '#0e2a4a',
  skyMid: '#123f63',
  skyBottom: '#0a1f33',
  sea: '#0d3b5c',
  tide: '#1b7fa8',
  tideDeep: '#0f5b80',
  ground: '#14324a',
  net: '#f2c94c',
  netDark: '#c9a227',
  tile: '#f5f1e6',
  tileEdge: '#cbbf9a',
  tileWrong: '#e8b4b8',
  golden: '#ffd94d',
  goldenEdge: '#d9a400',
  text: '#f4f7fa',
  muted: '#9db8cc',
  good: '#7fe08a',
  bad: '#ff7a7a',
  panel: '#10283e',
  panelEdge: '#2a4d6b',
  slot: '#1d425f',
  slotFilled: '#f2c94c',
  accent: '#5fd3c8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letterfall.best';
