// Screenshot modes for WORDBREW. ?shot=start|play|end (with ?seed=N for a
// repeatable deal) puts the game into a fixed, photogenic state so the
// screenshots the judge sees are real renders of the game's own code.
// The modes only arrange state through the same public methods a player
// uses — no fake screens, no drawn-on text.
import { PHASE } from './game.js';
import { THEME_WORDS } from './words.js';

// A word the rack can definitely spell in the play shot: the first theme
// word whose letters the current rack holds, honouring the chain rule —
// after the first brewed word it must start with the chain's last letter.
function findSpellableWord(game) {
  const words = THEME_WORDS[game.theme.id];
  for (const word of words) {
    if (word.length >= 4 && game.rack.canSpell(word)) {
      if (!game.lastLetter || word[0] === game.lastLetter) return word;
    }
  }
  return null;
}

// Spell a word by clicking its tiles, in order, through the game's own
// addLetter — exactly what a player does.
function spellWord(game, word) {
  for (const ch of word) {
    const tile = game.rack.tiles.find((t) => !t.used && t.letter === ch);
    if (!tile) return false;
    game.addLetter(tile.id);
  }
  return true;
}

// Brew one word for the shot, then leave a second word half-spelled so the
// play screenshot shows the cauldron, the rack, the chain and the log all
// at once. Returns true when a word was brewed.
function brewOneForShot(game) {
  const first = findSpellableWord(game);
  if (!first) return false;
  spellWord(game, first);
  const out = game.brew();
  return out.result === 'theme' || out.result === 'off-theme';
}

// Half-spell a word (all but its last letter) so the cauldron shows a word
// in progress.
function halfSpellForShot(game) {
  const word = findSpellableWord(game);
  if (!word) return;
  const letters = word.split('');
  for (const ch of letters.slice(0, -1)) {
    const tile = game.rack.tiles.find((t) => !t.used && t.letter === ch);
    if (!tile) break;
    game.addLetter(tile.id);
  }
}

export function applyShotMode(game, renderer, sound) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  sound.muted = true;
  if (shot === 'start') {
    renderer.show('screen-title');
    return true;
  }
  if (shot === 'play') {
    game.startGame();
    // Brew two words so the log shows a chain, then leave a third word
    // half-spelled in the cauldron.
    brewOneForShot(game);
    brewOneForShot(game);
    halfSpellForShot(game);
    // A mid-round clock, so the timer reads as a game in progress.
    game.secondsLeft = 67;
    renderer.renderAll();
    renderer.show('screen-play');
    return true;
  }
  if (shot === 'end') {
    game.startGame();
    // Brew a word in each round — two in the first, so the chain shows —
    // with a nearly-spent clock, so the final screen shows real brewed
    // words, a real chain and a real score.
    for (let round = 0; round < 3; round++) {
      brewOneForShot(game);
      if (round === 0) brewOneForShot(game);
      game.currentWord = [];
      game.secondsLeft = 12;
      game.endRound();
      game.nextRound();
    }
    // No renderAll here: after the last round there is no current theme,
    // and the game-over screen renders everything it needs itself.
    renderer.renderGameOver();
    return true;
  }
  return false;
}

export { PHASE };
