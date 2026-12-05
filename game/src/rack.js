// The letter rack for WORDBREW. A rack is always built from real words, so
// a round can never deal an unplayable hand. Two guarantees make the game
// fair and keep its theme in reach:
//   1. Every rack always holds at least one complete theme word, so the
//      player can always find a theme word if they look.
//   2. After a brewed word, the refill seeds a fresh theme word that starts
//      with the chain's next letter, so the chain can actually continue.
import { CONFIG } from './config.js';
import { THEME_WORDS } from './words.js';
import { DICTIONARY } from './dictionary.js';
import { shuffle } from './random.js';

// Letters that keep a rack friendly: vowels first, then the most common
// consonants. Used only to top a rack up, never as its whole content.
const TOP_UP = 'aeiourstnl'.split('');

export class Rack {
  constructor(rand) {
    this.rand = rand;
    this.tiles = []; // [{ id, letter, used }]
    this.nextId = 1;
  }

  addTile(letter) {
    this.tiles.push({ id: this.nextId++, letter, used: false });
  }

  // Deal a fresh rack for a theme: one whole theme word first (the rack
  // always holds a findable theme word), then letters from one or two more
  // theme words for variety, topped up with friendly letters.
  deal(themeId) {
    const words = THEME_WORDS[themeId];
    const seed = words[Math.floor(this.rand() * words.length)];
    const letters = seed.split('');
    const extra = shuffle(words, this.rand);
    for (const word of extra) {
      if (word === seed) continue;
      for (const ch of word) {
        if (letters.length >= CONFIG.rackSize) break;
        letters.push(ch);
      }
      if (letters.length >= CONFIG.rackSize) break;
    }
    while (letters.length < CONFIG.rackSize) {
      letters.push(TOP_UP[Math.floor(this.rand() * TOP_UP.length)]);
    }
    this.tiles = shuffle(letters, this.rand)
      .slice(0, CONFIG.rackSize)
      .map((letter) => ({ id: this.nextId++, letter, used: false }));
    return [seed];
  }

  // Refill the rack after a brewed word. The spent tiles go, then a fresh
  // theme word is seeded in — one that starts with needLetter when such a
  // word exists and fits, and never one already brewed this round — and the
  // rack is topped back up to ten tiles.
  refill(themeId, needLetter, brewed = []) {
    this.tiles = this.tiles.filter((t) => !t.used);
    const free = CONFIG.rackSize - this.tiles.length;
    if (themeId && free > 0) {
      const words = THEME_WORDS[themeId].filter((w) => !brewed.includes(w));
      const starters = needLetter
        ? words.filter((w) => w.startsWith(needLetter) && w.length <= free)
        : [];
      let pool = starters;
      if (pool.length === 0 && needLetter) {
        // No theme word starts with the chain letter: seed a plain
        // dictionary word that does, so the chain always has a way forward.
        pool = [...DICTIONARY].filter(
          (w) => w.startsWith(needLetter) && w.length <= free,
        );
      }
      if (pool.length === 0) {
        pool = words.filter((w) => w.length <= free);
      }
      if (pool.length > 0) {
        const seed = pool[Math.floor(this.rand() * pool.length)];
        for (const ch of seed) this.addTile(ch);
      }
    }
    // The chain's next letter must be on the rack, even when no theme word
    // could seed it in.
    if (needLetter && !this.tiles.some((t) => t.letter === needLetter)) {
      this.addTile(needLetter);
    }
    const themeLetters = themeId
      ? THEME_WORDS[themeId].join('').split('')
      : TOP_UP;
    while (this.tiles.length < CONFIG.rackSize) {
      this.addTile(themeLetters[Math.floor(this.rand() * themeLetters.length)]);
    }
  }

  // Letters still on the rack, in rack order.
  available() {
    return this.tiles.filter((t) => !t.used);
  }

  // Can this word be spelled from the tiles still on the rack?
  canSpell(word) {
    const pool = this.available().map((t) => t.letter);
    for (const ch of word.toLowerCase()) {
      const at = pool.indexOf(ch);
      if (at === -1) return false;
      pool.splice(at, 1);
    }
    return true;
  }

  // Mark the tiles a word uses as spent. Call only after canSpell passes.
  spend(word) {
    for (const ch of word.toLowerCase()) {
      const tile = this.tiles.find((t) => !t.used && t.letter === ch);
      if (tile) tile.used = true;
    }
  }
}
