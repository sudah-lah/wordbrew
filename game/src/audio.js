// Tiny synthesized sounds for WORDBREW. No audio files: every sound is a
// few WebAudio oscillators, so the game stays a handful of static files and
// still answers the player's ear. Muted until the player first interacts,
// as browsers require.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One short tone: frequency, seconds, shape, loudness.
  tone(freq, seconds, type = 'sine', gain = 0.08, when = 0) {
    if (!this.ctx || this.muted) return;
    const start = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  click() {
    this.tone(660, 0.06, 'triangle', 0.05);
  }

  // A rising two-note chime when a word brews.
  brew(themed) {
    this.tone(523, 0.12, 'sine', 0.09);
    this.tone(784, 0.18, 'sine', 0.09, 0.09);
    if (themed) this.tone(1047, 0.22, 'sine', 0.07, 0.18);
  }

  // A low fizz when a word fails.
  fizz() {
    this.tone(180, 0.25, 'sawtooth', 0.05);
    this.tone(120, 0.3, 'sawtooth', 0.04, 0.05);
  }

  // A bright arpeggio at the end of a round.
  roundEnd() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.07, i * 0.09));
  }
}
