const MUTE_KEY = 'gq_sound_muted';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = this._readMute();
  }

  _readMute() {
    try {
      return localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  isMuted() {
    return this.muted;
  }

  setMuted(value) {
    this.muted = Boolean(value);
    try {
      localStorage.setItem(MUTE_KEY, String(this.muted));
    } catch {
      // ignore storage errors
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  _ensureCtx() {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, duration = 0.12, type = 'sine', volume = 0.12, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._tone(620, 0.055, 'triangle', 0.07);
  }

  playTick() {
    this._tone(980, 0.035, 'square', 0.035);
  }

  playSpinStart() {
    this._tone(260, 0.18, 'triangle', 0.09, 0);
    this._tone(390, 0.2, 'triangle', 0.09, 0.08);
    this._tone(520, 0.24, 'triangle', 0.1, 0.16);
  }

  playWheelLand() {
    this._tone(523.25, 0.14, 'triangle', 0.12, 0);
    this._tone(659.25, 0.14, 'triangle', 0.12, 0.09);
    this._tone(783.99, 0.18, 'triangle', 0.13, 0.18);
    this._tone(1046.5, 0.32, 'sine', 0.14, 0.28);
  }

  playCorrect() {
    this._tone(587.33, 0.11, 'sine', 0.12, 0);
    this._tone(880, 0.2, 'sine', 0.13, 0.09);
  }

  playWrong() {
    this._tone(230, 0.16, 'sawtooth', 0.07, 0);
    this._tone(175, 0.22, 'sawtooth', 0.07, 0.11);
  }

  playStageComplete() {
    this._tone(523.25, 0.12, 'triangle', 0.11, 0);
    this._tone(659.25, 0.12, 'triangle', 0.11, 0.1);
    this._tone(783.99, 0.24, 'triangle', 0.12, 0.2);
  }

  playQuizFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
    const durs = [0.11, 0.11, 0.12, 0.15, 0.11, 0.42];
    notes.forEach((f, i) => this._tone(f, durs[i], 'triangle', 0.13, times[i]));
  }
}

export const sound = new SoundEngine();
