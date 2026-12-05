// WORDBREW renderer: every pixel the player sees, driven by the game
// state. The game logic never touches the DOM; this file owns all of it,
// including the toasts and the chain meter.
import { CONFIG, HOW_TO_PLAY } from './config.js';
import { PHASE } from './game.js';

const $ = (id) => document.getElementById(id);

export class Renderer {
  constructor(game) {
    this.game = game;
    this.buildHowTo();
  }

  // --- title screen ------------------------------------------------------

  buildHowTo() {
    $('howto').innerHTML = HOW_TO_PLAY.map(
      (card) => `<div class="howto-card"><h3>${card.title}</h3><p>${card.body}</p></div>`,
    ).join('');
  }

  show(screenId) {
    for (const id of ['screen-title', 'screen-play', 'screen-round', 'screen-over']) {
      $(id).hidden = id !== screenId;
    }
  }

  // --- play screen -------------------------------------------------------

  renderAll() {
    const g = this.game;
    document.documentElement.style.setProperty('--theme-hue', g.theme.hue);
    $('score').textContent = g.score;
    $('roundLabel').textContent = `${g.round + 1}/${CONFIG.roundsPerGame}`;
    $('themeName').textContent = g.theme.name;
    $('themeBlurb').textContent = g.theme.blurb;
    $('roundScore').textContent = g.roundScore;
    $('roundWords').textContent = g.roundWords;
    $('bestChain').textContent = g.bestChain;
    this.renderTimer();
    this.renderChain();
    this.renderCurrentWord();
    this.renderRack();
    this.renderLog();
  }

  renderTimer() {
    const g = this.game;
    const m = Math.floor(g.secondsLeft / 60);
    const s = String(g.secondsLeft % 60).padStart(2, '0');
    const timer = $('timer');
    timer.textContent = `${m}:${s}`;
    timer.classList.toggle('low', g.secondsLeft <= 10);
    $('timerFill').style.width = `${(g.secondsLeft / CONFIG.roundSeconds) * 100}%`;
  }

  renderChain() {
    const g = this.game;
    const meter = $('chainMeter');
    const flames = Array.from({ length: CONFIG.chainCap }, (_, i) =>
      `<span class="chain-flame${i < g.chain ? ' lit' : ''}">${i < g.chain ? '🔥' : '·'}</span>`,
    ).join('');
    const note = g.chain === 0
      ? 'Brew any word to light the chain.'
      : g.chain === 1
        ? `Chain x1 — next word must start with “${g.lastLetter.toUpperCase()}”.`
        : `Chain x${Math.min(g.chain, CONFIG.chainCap)} — next word must start with “${g.lastLetter.toUpperCase()}”.`;
    meter.innerHTML = `${flames}<span class="chain-note">${note}</span>`;
    // The escape hatch: visible only while a chain is alive, so a dead end
    // never strands the player.
    $('breakBtn').hidden = g.chain === 0;
  }

  renderCurrentWord() {
    const g = this.game;
    const text = g.currentText();
    const box = $('currentWord');
    if (text === '') {
      box.innerHTML = '<span class="word-placeholder">Spell a word…</span>';
    } else {
      box.textContent = text;
    }
    const hint = $('wordHint');
    if (g.lastLetter && text === '') {
      hint.textContent = `The chain wants a word starting with “${g.lastLetter.toUpperCase()}”.`;
      hint.classList.add('need');
    } else if (text.length > 0 && text.length < CONFIG.minWordLength) {
      hint.textContent = `Keep going — words need at least ${CONFIG.minWordLength} letters.`;
      hint.classList.remove('need');
    } else {
      hint.textContent = '';
      hint.classList.remove('need');
    }
    $('brewBtn').disabled = text.length < CONFIG.minWordLength;
  }

  renderRack() {
    const g = this.game;
    const rack = $('rack');
    rack.innerHTML = '';
    for (const tile of g.rack.tiles) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile' + (tile.used ? ' used' : '');
      btn.textContent = tile.letter.toUpperCase();
      btn.dataset.tileId = tile.id;
      btn.disabled = tile.used;
      rack.appendChild(btn);
    }
  }

  renderLog() {
    const g = this.game;
    const log = $('brewLog');
    if (g.log.length === 0) {
      log.innerHTML = '<div class="log-empty">Nothing brewed yet. The cauldron waits…</div>';
      return;
    }
    log.innerHTML = g.log.map((entry) => {
      if (entry.note) return `<div class="log-note">${entry.note}</div>`;
      const cls = entry.themed ? '' : ' off-theme';
      const tag = entry.themed
        ? `<span class="chain-tag">★ theme · chain x${entry.multiplier}</span>`
        : `<span class="chain-tag">off-theme · chain x${entry.multiplier}</span>`;
      return `<div class="log-entry${cls}"><span class="points">+${entry.points}</span><strong>${entry.word}</strong> ${tag}</div>`;
    }).join('');
  }

  // --- feedback ----------------------------------------------------------

  toast(message, kind = '') {
    const el = document.createElement('div');
    el.className = `toast ${kind}`.trim();
    el.textContent = message;
    $('toasts').appendChild(el);
    window.setTimeout(() => el.remove(), 2600);
  }

  shakeRack() {
    for (const tile of document.querySelectorAll('.tile')) {
      tile.classList.add('shake');
      window.setTimeout(() => tile.classList.remove('shake'), 320);
    }
  }

  // --- end screens -------------------------------------------------------

  renderRoundEnd() {
    const g = this.game;
    $('roundEndTitle').textContent = `Round ${g.round + 1} complete!`;
    $('roundEndStats').innerHTML = `
      <div class="stat"><span class="stat-label">ROUND SCORE</span><span class="stat-value">${g.roundScore}</span></div>
      <div class="stat"><span class="stat-label">WORDS BREWED</span><span class="stat-value">${g.roundWords}</span></div>
      <div class="stat"><span class="stat-label">BEST CHAIN</span><span class="stat-value">${g.bestChain}</span></div>
      <div class="stat"><span class="stat-label">TOTAL SCORE</span><span class="stat-value">${g.score}</span></div>`;
    $('roundEndWords').innerHTML = g.brewedThisRound.length > 0
      ? g.brewedThisRound.map((w) => {
        const themed = g.log.some((e) => e.word === w.toUpperCase() && e.themed);
        return `<span class="word-chip${themed ? ' themed' : ''}">${w.toUpperCase()}</span>`;
      }).join('')
      : '<p>No words brewed this round — the cauldron went hungry.</p>';
    $('nextRoundBtn').textContent = g.round + 1 >= CONFIG.roundsPerGame
      ? 'See the final score →'
      : 'Next round →';
    this.show('screen-round');
  }

  renderGameOver() {
    const g = this.game;
    // The header shows the same final score as the big number below it.
    $('score').textContent = g.score;
    $('roundLabel').textContent = `${CONFIG.roundsPerGame}/${CONFIG.roundsPerGame}`;
    $('finalScore').textContent = g.score;
    $('overStats').innerHTML = `
      <div class="stat"><span class="stat-label">WORDS BREWED</span><span class="stat-value">${g.totalBrewed}</span></div>
      <div class="stat"><span class="stat-label">BEST CHAIN</span><span class="stat-value">${g.bestChain}</span></div>
      <div class="stat"><span class="stat-label">ATTEMPTS</span><span class="stat-value">${g.totalAttempts}</span></div>`;
    $('overWords').innerHTML = g.allBrewed.length > 0
      ? g.allBrewed.map((e) => `<span class="word-chip${e.themed ? ' themed' : ''}">${e.word}</span>`).join('')
      : '<p>No words brewed — try again, the letters are kinder the second time.</p>';
    this.show('screen-over');
  }
}
