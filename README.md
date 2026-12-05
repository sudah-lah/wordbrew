# WORDBREW — Brew words. Chain the magic.

A small, complete, original word game for the browser. You are a word-brewer:
each round deals a theme and a rack of ten letter tiles, and you brew words
from the rack before the 90-second clock runs out.

## The twist: chain the magic

After the first word of a round, **every new word must start with the last
letter of the word you just brewed**. Keep the chain alive and your
multiplier climbs — x2, x3, x4, x5. Break it and the magic resets. Stuck
with no word that fits the chain? The **Break chain** button starts a fresh
chain with any word.

## Scoring

- A word earns its length × 10 points.
- A word that fits the round theme earns **triple** points.
- A real English word outside the theme still brews, at **half** points —
  tasty, but off-recipe.
- The chain multiplier applies on top, and leftover seconds turn into bonus
  points at the end of each round.

## Controls

- **Click tiles** or **type letters** to spell a word.
- **Enter** or the BREW button to brew it.
- **Backspace** to take a letter back, **Escape** to clear the word.
- The speaker button mutes the synthesized sounds.

## Structure

Three rounds, 90 seconds each, six themes (OCEAN, SKY, FOREST, KITCHEN,
SPACE, GARDEN) shuffled per game. The rack is always dealt from real theme
words, so every round is solvable. All sounds are synthesized with WebAudio —
no files, no network.

## Files

- `game/index.html` — the page shell and all four screens
- `game/styles.css` — the kitchen look
- `game/src/config.js` — themes, tuning and the how-to-play text
- `game/src/words.js` — the theme word lists
- `game/src/dictionary.js` — the general English dictionary
- `game/src/random.js` — the seeded random stream
- `game/src/rack.js` — dealing and refilling the letter rack
- `game/src/game.js` — the rules: rounds, brewing, the chain, scoring
- `game/src/render.js` — everything the player sees
- `game/src/audio.js` — synthesized sounds
- `game/src/shots.js` — the deterministic screenshot modes
- `game/src/main.js` — input wiring and the round clock
- `main.ts` — hands the game in (copies `game/` and `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged

## Play it

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No install, no network.
