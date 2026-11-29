// Ember Clash — synthesized sound effects.
// No audio files: every sound is built from WebAudio oscillators and noise,
// so the game ships zero network requests and zero audio assets.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.35;
    return this.muted;
  }

  _tone(freq, endFreq, dur, type, vol, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, vol, filterFreq, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  punch() { this._noise(0.09, 0.5, 900); this._tone(160, 60, 0.1, 'square', 0.25); }
  kick() { this._noise(0.14, 0.55, 600); this._tone(120, 45, 0.16, 'square', 0.3); }
  block() { this._tone(520, 380, 0.07, 'triangle', 0.3); this._noise(0.05, 0.2, 3000); }
  whiff() { this._noise(0.08, 0.18, 1800); }
  fireball() { this._tone(300, 900, 0.25, 'sawtooth', 0.18); this._noise(0.2, 0.25, 2400); }
  ko() { this._tone(90, 30, 0.7, 'sawtooth', 0.5); this._noise(0.6, 0.6, 400); }
  bell() { this._tone(880, 880, 0.5, 'sine', 0.3); this._tone(1320, 1320, 0.4, 'sine', 0.15, 0.02); }
  jump() { this._tone(220, 420, 0.12, 'sine', 0.12); }
  select() { this._tone(660, 660, 0.08, 'square', 0.15); this._tone(990, 990, 0.1, 'square', 0.15, 0.08); }
}
