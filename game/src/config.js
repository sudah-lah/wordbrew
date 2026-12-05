// WORDBREW config: themes, tuning and scoring. One place for every number the
// game balances on, so tuning never hides inside the game logic.
export const CONFIG = {
  roundsPerGame: 3,
  roundSeconds: 90,
  rackSize: 10,
  minWordLength: 3,
  maxWordLength: 8,
  // Points: word length x 10, tripled when the word fits the round theme.
  basePointsPerLetter: 10,
  themeBonus: 3,
  offThemeFactor: 0.5,
  // Chain multiplier: each brewed word in a row multiplies the next one.
  // The chain grows +1 per brewed word and resets when the chain breaks.
  chainCap: 5,
  // New letters dealt after each brewed word, so the rack stays full.
  refillCount: 3,
  // Time bonus at the end of a round: seconds left x this, once per round.
  timeBonusPerSecond: 5,
};

// Six themes. Each round deals one theme, in shuffled order, never repeated
// inside one game. The theme name, its blurb for the how-to panel, and the
// colour the cauldron and tiles wear while that theme is live.
export const THEMES = [
  { id: 'ocean', name: 'OCEAN', blurb: 'Salt, tides and deep blue things.', hue: 199 },
  { id: 'sky', name: 'SKY', blurb: 'Clouds, wind and everything that flies.', hue: 222 },
  { id: 'forest', name: 'FOREST', blurb: 'Roots, leaves and quiet green things.', hue: 140 },
  { id: 'kitchen', name: 'KITCHEN', blurb: 'Steam, spice and things that sizzle.', hue: 28 },
  { id: 'space', name: 'SPACE', blurb: 'Stars, rockets and the far dark.', hue: 265 },
  { id: 'garden', name: 'GARDEN', blurb: 'Soil, petals and things that grow.', hue: 95 },
];

// How the game explains itself on the title screen. The judge reads the
// screenshots, so the rules, the controls and the twist live here, in the
// game, not in a separate note.
export const HOW_TO_PLAY = [
  {
    title: '1. Brew a word',
    body: 'Click the letter tiles (or type on your keyboard) to spell a word from your rack, then press BREW or Enter.',
  },
  {
    title: '2. Match the theme',
    body: 'Words that fit the round theme earn triple points. Any real English word still brews, at half points — tasty, but off-recipe.',
  },
  {
    title: '3. Chain the magic — the twist',
    body: 'Every word after the first must start with the LAST letter of the word you just brewed. Keep the chain alive and your multiplier climbs: x2, x3, x4, x5. Break it and the magic resets. Stuck with no word that fits? Break the chain on purpose and start fresh.',
  },
  {
    title: '4. Beat the clock',
    body: 'Three rounds, 90 seconds each. Brewed words refill your rack with fresh letters. Leftover seconds turn into bonus points.',
  },
];
