// The target words LETTERFALL asks for, grouped by length. Every word is a
// common English word, written here by hand — no word list was copied in.
// Early rounds use short words; each completed word steps to a longer group.
export const WORDS_BY_LENGTH = {
  3: [
    'CAT', 'DOG', 'SUN', 'SEA', 'SKY', 'RUN', 'FUN', 'TOP', 'BOX', 'EGG',
    'PIG', 'COW', 'BEE', 'ANT', 'OWL', 'FOX', 'HEN', 'JAM', 'PIE', 'TEA',
    'MAP', 'KEY', 'CAR', 'BUS', 'HAT', 'CAP', 'BED', 'CUP', 'INK', 'NET',
    'WEB', 'FAN', 'ZOO', 'ICE', 'MUD', 'ASH', 'BAY', 'ELK', 'GUM', 'HOP',
  ],
  4: [
    'FALL', 'TIDE', 'WAVE', 'RAIN', 'WIND', 'STAR', 'MOON', 'FISH', 'BIRD',
    'FROG', 'BEAR', 'WOLF', 'DEER', 'DUCK', 'GOAT', 'LION', 'CRAB',
    'PLAY', 'GAME', 'WORD', 'BOOK', 'SONG', 'JUMP', 'SWIM',
    'SAND', 'ROCK', 'LEAF', 'TREE', 'FIRE', 'GOLD', 'SILK', 'BOAT',
    'SHIP', 'KITE', 'BALL', 'CAKE', 'MILK', 'DOOR', 'BELL', 'RING',
    'COAT', 'SHOE', 'GLOW', 'MIST', 'DUSK', 'DAWN', 'SNOW', 'LAKE',
    'HILL', 'PATH', 'ROSE', 'LILY', 'FERN', 'MOSS', 'CLAY', 'COAL',
  ],
  5: [
    'SPELL', 'OCEAN', 'RIVER', 'APPLE', 'GRAPE', 'LEMON', 'PEACH', 'MANGO',
    'BERRY', 'HONEY', 'SUGAR', 'TIGER', 'EAGLE', 'WHALE', 'SNAKE', 'HORSE',
    'MOUSE', 'PIANO', 'FLUTE', 'DRUMS', 'DANCE', 'SMILE', 'BRAVE', 'QUICK',
    'HAPPY', 'SUNNY', 'CLOUD', 'STORM', 'LIGHT', 'SHINE', 'DREAM', 'MAGIC',
    'WITCH', 'TOWER', 'ANGEL', 'GHOST', 'CANDY', 'BREAD', 'PASTA', 'PIZZA',
    'JUICE', 'CREAM', 'QUEEN', 'ROBIN', 'BEACH', 'CLIFF', 'CORAL', 'PEARL',
    'FROST', 'GLOBE', 'MAPLE', 'OASIS', 'VIVID', 'ZEBRA',
  ],
  6: [
    'LETTER', 'FALLEN', 'GOLDEN', 'SILVER', 'BRONZE', 'COPPER', 'MARBLE', 'TURTLE',
    'MONKEY', 'BANANA', 'ORANGE', 'CHERRY', 'CARROT', 'GUITAR', 'VIOLIN', 'MELODY',
    'CASTLE', 'PALACE', 'MARKET', 'ISLAND', 'WINTER', 'SUMMER', 'SPRING', 'AUTUMN',
    'SEASON', 'SUNSET', 'BREEZE', 'MEADOW', 'VALLEY', 'DESERT', 'JUNGLE', 'FOREST',
    'GARDEN', 'RABBIT', 'WIZARD', 'BRIDGE', 'PIRATE', 'SAILOR', 'FARMER', 'BUTTER',
    'CANDLE', 'HARBOR', 'PUZZLE', 'KITTEN', 'COOKIE', 'MUFFIN', 'BRANCH',
    'FLOWER', 'WINDOW', ],
  7: [
    'RAINBOW', 'DOLPHIN', 'PENGUIN', 'GIRAFFE', 'BANANAS', 'ORANGES', 'GARDENS', 'CASTLES',
    'PALACES', 'MARKETS', 'ISLANDS', 'MEADOWS', 'VALLEYS', 'DESERTS', 'JUNGLES', 'FORESTS',
    'DIAMOND', 'EMERALD', 'CRYSTAL', 'GUITARS', 'VIOLINS', 'TRUMPET', 'HARMONY', 'BRAVERY',
    'FREEDOM', 'JOURNEY', 'MYSTERY', 'PHOENIX', 'UNICORN', 'MERMAID', 'WIZARDS', 'WITCHES',
    'TEACHER', 'LETTERS', 'FLOWERS', 'DANCERS', 'SINGERS', 'PUMPKIN', 'MORNING', 'EVENING',
    'SUNRISE', 'THUNDER', 'DRAGONS', 'CAPTAIN', 'HEROINE', 'NETWORK', 'COMPASS', 'LANTERN',
    'KITTENS', 'PUPPIES', 'COOKIES',
  ],
};

/** The length group a round draws its target word from: 3 letters first,
// then 4, 5, 6, and 7 from the sixth word on. */
export function lengthForRound(wordIndex) {
  if (wordIndex < 2) return 3;
  if (wordIndex < 4) return 4;
  if (wordIndex < 6) return 5;
  if (wordIndex < 8) return 6;
  return 7;
}

/** Pick the next target word with the seeded random, never repeating the last one. */
export function pickWord(random, wordIndex, lastWord) {
  const length = lengthForRound(wordIndex);
  const pool = WORDS_BY_LENGTH[length];
  let word = pool[Math.floor(random() * pool.length)];
  let guard = 0;
  while (word === lastWord && guard < 10) {
    word = pool[Math.floor(random() * pool.length)];
    guard += 1;
  }
  return word;
}

/** Letters the target word still needs, counting duplicates (e.g. LETTER needs T twice). */
export function missingLetters(word, caught) {
  const need = {};
  for (const letter of word) need[letter] = (need[letter] ?? 0) + 1;
  for (const letter of caught) {
    if (need[letter] > 0) need[letter] -= 1;
  }
  const out = [];
  for (const letter of Object.keys(need)) {
    for (let i = 0; i < need[letter]; i += 1) out.push(letter);
  }
  return out;
}

/** A random letter that is not in the target word (a splash letter). */
export function randomWrongLetter(random, word) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let letter = alphabet[Math.floor(random() * 26)];
  let guard = 0;
  while (word.includes(letter) && guard < 10) {
    letter = alphabet[Math.floor(random() * 26)];
    guard += 1;
  }
  return letter;
}
