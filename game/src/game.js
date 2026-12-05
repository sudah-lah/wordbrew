// WORDBREW game logic: the state machine, the word checks, the chain and
// the scoring. Nothing here touches the DOM — render.js does that — so the
// rules can be tested on their own.
import { CONFIG, THEMES } from './config.js';
import { THEME_WORDS } from './words.js';
import { DICTIONARY } from './dictionary.js';
import { Rack } from './rack.js';
import { mulberry32, shuffle } from './random.js';

export const PHASE = {
  TITLE: 'title',
  PLAYING: 'playing',
  ROUND_END: 'round-end',
  GAME_OVER: 'game-over',
};

// What brewing a word returns, so the renderer can show the right feedback.
export const BREW_RESULT = {
  THEME: 'theme',       // a theme word: full points, chain grows
  OFF_THEME: 'off-theme', // a real word, wrong theme: half points, chain grows
  TOO_SHORT: 'too-short',
  NOT_A_WORD: 'not-a-word',
  CANT_SPELL: 'cant-spell',
  WRONG_START: 'wrong-start', // breaks the chain rule
  REPEAT: 'repeat',           // already brewed this round
};

export class WordbrewGame {
  constructor(seed) {
    this.seed = seed;
    this.rand = mulberry32(seed);
    this.phase = PHASE.TITLE;
    this.round = 0;
    this.themes = shuffle(THEMES, this.rand).slice(0, CONFIG.roundsPerGame);
    this.rack = new Rack(this.rand);
    this.resetRun();
  }

  resetRun() {
    this.score = 0;
    this.roundScore = 0;
    this.totalBrewed = 0;
    this.totalAttempts = 0;
    this.bestChain = 0;
    this.chain = 0;
    this.lastLetter = null;
    this.currentWord = [];
    this.brewedThisRound = [];
    this.allBrewed = [];
    this.log = [];
    this.secondsLeft = CONFIG.roundSeconds;
    this.roundWords = 0;
  }

  // --- rounds ------------------------------------------------------------

  get theme() {
    return this.themes[this.round];
  }

  startGame() {
    this.resetRun();
    this.round = 0;
    this.startRound();
  }

  startRound() {
    this.rack.deal(this.theme.id);
    this.currentWord = [];
    this.brewedThisRound = [];
    this.chain = 0;
    this.lastLetter = null;
    this.roundScore = 0;
    this.roundWords = 0;
    this.secondsLeft = CONFIG.roundSeconds;
    this.phase = PHASE.PLAYING;
    this.note(`Round ${this.round + 1} — theme: ${this.theme.name}. ${this.theme.blurb}`);
  }

  // One clock tick (called once a second). Returns true when the round ends.
  tick() {
    if (this.phase !== PHASE.PLAYING) return false;
    this.secondsLeft -= 1;
    if (this.secondsLeft <= 0) {
      this.secondsLeft = 0;
      this.endRound();
      return true;
    }
    return false;
  }

  endRound() {
    const bonus = this.secondsLeft * CONFIG.timeBonusPerSecond;
    this.roundScore += bonus;
    this.score += bonus;
    this.note(
      `Round ${this.round + 1} over — ${this.roundWords} words brewed, ` +
      `time bonus +${bonus}.`,
    );
    this.phase = PHASE.ROUND_END;
  }

  nextRound() {
    this.round += 1;
    if (this.round >= CONFIG.roundsPerGame) {
      this.phase = PHASE.GAME_OVER;
      this.note(
        `Game over — ${this.totalBrewed} words brewed, best chain ${this.bestChain}.`,
      );
    } else {
      this.startRound();
    }
  }

  // Start a fresh chain: the player gives up the multiplier to escape a
  // dead end (no word on the rack starts with the chain letter). The chain
  // is a bonus, not a prison — breaking it is a real decision, since the
  // multiplier resets to x1.
  breakChain() {
    if (this.phase !== PHASE.PLAYING || this.chain === 0) return false;
    this.chain = 0;
    this.lastLetter = null;
    this.note('Chain broken — a fresh chain can start with any word.');
    return true;
  }

  // --- spelling ----------------------------------------------------------

  // Add a rack tile to the word being built. Returns false when the tile is
  // already used or the word is at its length cap.
  addLetter(tileId) {
    if (this.phase !== PHASE.PLAYING) return false;
    const tile = this.rack.tiles.find((t) => t.id === tileId);
    if (!tile || tile.used) return false;
    if (this.currentWord.length >= CONFIG.maxWordLength) return false;
    tile.used = true;
    this.currentWord.push(tile);
    return true;
  }

  // Take the last letter back off the word being built.
  backspace() {
    const tile = this.currentWord.pop();
    if (tile) tile.used = false;
    return tile;
  }

  // Clear the word being built, returning its tiles to the rack.
  clearWord() {
    while (this.currentWord.length > 0) this.backspace();
  }

  currentText() {
    return this.currentWord.map((t) => t.letter).join('').toUpperCase();
  }

  // --- brewing -----------------------------------------------------------

  // The one rule that makes WORDBREW its own game: after the first word of
  // a round, every brewed word must start with the last letter of the
  // previous brewed word.
  chainStartLetter() {
    return this.lastLetter;
  }

  brew() {
    const word = this.currentText().toLowerCase();
    this.totalAttempts += 1;
    if (word.length < CONFIG.minWordLength) {
      this.clearWord();
      return { result: BREW_RESULT.TOO_SHORT, word };
    }
    if (this.brewedThisRound.includes(word)) {
      this.clearWord();
      return { result: BREW_RESULT.REPEAT, word };
    }
    const isTheme = THEME_WORDS[this.theme.id].includes(word);
    const isWord = isTheme || DICTIONARY.has(word);
    if (!isWord) {
      this.clearWord();
      return { result: BREW_RESULT.NOT_A_WORD, word };
    }
    // No canSpell check here: the word was built tile by tile through
    // addLetter, which only takes tiles the rack actually holds, so a word
    // on the table is always spellable from the rack by construction.
    if (this.lastLetter && word[0] !== this.lastLetter) {
      this.clearWord();
      return { result: BREW_RESULT.WRONG_START, word, need: this.lastLetter };
    }
    // It brews. Score it, grow the chain, spend the tiles, refill the rack.
    this.chain += 1;
    this.bestChain = Math.max(this.bestChain, this.chain);
    const multiplier = Math.min(this.chain, CONFIG.chainCap);
    const base = word.length * CONFIG.basePointsPerLetter;
    const themed = isTheme ? base * CONFIG.themeBonus : Math.round(base * CONFIG.offThemeFactor);
    const points = themed * multiplier;
    this.score += points;
    this.roundScore += points;
    this.roundWords += 1;
    this.totalBrewed += 1;
    this.brewedThisRound.push(word);
    this.lastLetter = word[word.length - 1];
    this.rack.spend(word);
    this.currentWord = [];
    // Refill with the theme and the chain's next letter, so the chain can
    // actually continue: the rack always holds a tile to start the next word
    // and a fresh theme word to find — never one already brewed this round.
    this.rack.refill(this.theme.id, this.lastLetter, this.brewedThisRound);
    const entry = {
      word: word.toUpperCase(),
      points,
      themed: isTheme,
      chain: this.chain,
      multiplier,
    };
    this.log.unshift(entry);
    this.log = this.log.slice(0, 8);
    // The game-over screen lists every word brewed in the whole game, so
    // it keeps its own list — the rolling log above is only 8 entries.
    this.allBrewed.push(entry);
    return {
      result: isTheme ? BREW_RESULT.THEME : BREW_RESULT.OFF_THEME,
      word,
      points,
      multiplier,
      chain: this.chain,
      themed: isTheme,
    };
  }

  note(text) {
    this.log.unshift({ note: text });
    this.log = this.log.slice(0, 8);
  }
}
