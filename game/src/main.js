// WORDBREW bootstrap: wires the game logic to the page, the keyboard and
// the mouse, and runs the round clock. All rules live in game.js; this file
// only translates player actions into game calls and game results into
// feedback the player can read.
import { CONFIG } from './config.js';
import { WordbrewGame, PHASE, BREW_RESULT } from './game.js';
import { Renderer } from './render.js';
import { SoundBank } from './audio.js';
import { applyShotMode } from './shots.js';
import { seedFromLocation } from './random.js';

const game = new WordbrewGame(seedFromLocation());
const renderer = new Renderer(game);
const sound = new SoundBank();
let clockTimer = null;

const $ = (id) => document.getElementById(id);

// --- feedback for every brew outcome -------------------------------------

function feedbackFor(outcome) {
  switch (outcome.result) {
    case BREW_RESULT.THEME:
      return {
        toast: `🫗 ${outcome.word.toUpperCase()} brewed! +${outcome.points} · theme word · chain x${outcome.multiplier}`,
        kind: 'good',
        sound: () => sound.brew(true),
      };
    case BREW_RESULT.OFF_THEME:
      return {
        toast: `${outcome.word.toUpperCase()} brewed! +${outcome.points} · tasty, but off-theme · chain x${outcome.multiplier}`,
        kind: 'good',
        sound: () => sound.brew(false),
      };
    case BREW_RESULT.TOO_SHORT:
      return { toast: 'Too short — words need at least 3 letters.', kind: 'bad', sound: () => sound.fizz() };
    case BREW_RESULT.REPEAT:
      return { toast: `“${outcome.word.toUpperCase()}” is already in the pot this round.`, kind: 'bad', sound: () => sound.fizz() };
    case BREW_RESULT.CANT_SPELL:
      return { toast: 'Those letters are not on your rack.', kind: 'bad', sound: () => sound.fizz() };
    case BREW_RESULT.NOT_A_WORD:
      return { toast: `“${outcome.word.toUpperCase()}” is not a word the cauldron knows.`, kind: 'bad', sound: () => sound.fizz() };
    case BREW_RESULT.WRONG_START:
      return {
        toast: `The chain is broken! The next word must start with “${outcome.need.toUpperCase()}”.`,
        kind: 'bad',
        sound: () => sound.fizz(),
      };
    default:
      return { toast: '', kind: '', sound: () => {} };
  }
}

function brewCurrentWord() {
  if (game.phase !== PHASE.PLAYING) return;
  const outcome = game.brew();
  const fb = feedbackFor(outcome);
  if (fb.toast) renderer.toast(fb.toast, fb.kind);
  fb.sound();
  if (outcome.result === BREW_RESULT.NOT_A_WORD || outcome.result === BREW_RESULT.WRONG_START) {
    renderer.shakeRack();
  }
  renderer.renderAll();
}

// --- the round clock ------------------------------------------------------

function startClock() {
  stopClock();
  clockTimer = window.setInterval(() => {
    const ended = game.tick();
    renderer.renderTimer();
    if (ended) {
      stopClock();
      sound.roundEnd();
      renderer.renderRoundEnd();
    }
  }, 1000);
}

function stopClock() {
  if (clockTimer !== null) {
    window.clearInterval(clockTimer);
    clockTimer = null;
  }
}

// --- input -----------------------------------------------------------------

function typeLetter(letter) {
  if (game.phase !== PHASE.PLAYING) return;
  const tile = game.rack.tiles.find((t) => !t.used && t.letter === letter);
  if (!tile) return;
  if (game.addLetter(tile.id)) {
    sound.click();
    renderer.renderCurrentWord();
    renderer.renderRack();
  }
}

$('rack').addEventListener('click', (event) => {
  const tile = event.target.closest('.tile');
  if (!tile) return;
  sound.ensure();
  typeLetter(tile.textContent.toLowerCase());
});

document.addEventListener('keydown', (event) => {
  if (game.phase !== PHASE.PLAYING) return;
  if (/^[a-zA-Z]$/.test(event.key)) {
    sound.ensure();
    typeLetter(event.key.toLowerCase());
  } else if (event.key === 'Enter') {
    brewCurrentWord();
  } else if (event.key === 'Backspace') {
    game.backspace();
    renderer.renderCurrentWord();
    renderer.renderRack();
  } else if (event.key === 'Escape') {
    game.clearWord();
    renderer.renderCurrentWord();
    renderer.renderRack();
  }
});

$('brewBtn').addEventListener('click', () => {
  sound.ensure();
  brewCurrentWord();
});
$('clearBtn').addEventListener('click', () => {
  game.clearWord();
  renderer.renderCurrentWord();
  renderer.renderRack();
});
$('backBtn').addEventListener('click', () => {
  game.backspace();
  renderer.renderCurrentWord();
  renderer.renderRack();
});
$('breakBtn').addEventListener('click', () => {
  if (game.breakChain()) {
    renderer.toast('Chain broken — the cauldron cools, and any word can start fresh.', '');
    renderer.renderAll();
  }
});

$('muteBtn').addEventListener('click', () => {
  sound.ensure();
  const muted = sound.toggleMute();
  $('muteBtn').textContent = muted ? '🔇' : '🔊';
});

// --- screen flow -----------------------------------------------------------

$('startBtn').addEventListener('click', () => {
  sound.ensure();
  sound.brew(false);
  game.startGame();
  renderer.renderAll();
  renderer.show('screen-play');
  startClock();
});

$('nextRoundBtn').addEventListener('click', () => {
  game.nextRound();
  if (game.phase === PHASE.GAME_OVER) {
    renderer.renderGameOver();
  } else {
    renderer.renderAll();
    renderer.show('screen-play');
    startClock();
  }
});

$('againBtn').addEventListener('click', () => {
  game.startGame();
  renderer.renderAll();
  renderer.show('screen-play');
  startClock();
});

// --- boot ------------------------------------------------------------------

renderer.show('screen-title');
if (!applyShotMode(game, renderer, sound)) {
  renderer.renderAll();
}
