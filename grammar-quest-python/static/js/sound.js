window.GQSound = (function () {
  const MUTE_KEY = 'gq_py_muted';
  let ctx = null;
  let muted = localStorage.getItem(MUTE_KEY) === 'true';

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur = 0.12, type = 'sine', vol = 0.12, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      localStorage.setItem(MUTE_KEY, String(muted));
      if (!muted) tone(620, 0.06, 'triangle', 0.08);
      return muted;
    },
    click: () => tone(620, 0.05, 'triangle', 0.07),
    tick: () => tone(960, 0.03, 'square', 0.035),
    spinStart: () => { tone(260, 0.16, 'triangle', 0.09, 0); tone(420, 0.2, 'triangle', 0.09, 0.09); },
    win: () => { tone(523.25, 0.14, 'triangle', 0.12, 0); tone(659.25, 0.14, 'triangle', 0.12, 0.09); tone(783.99, 0.18, 'triangle', 0.13, 0.18); tone(1046.5, 0.3, 'sine', 0.14, 0.28); },
    correct: () => { tone(587.33, 0.1, 'sine', 0.12, 0); tone(880, 0.2, 'sine', 0.13, 0.09); },
    wrong: () => { tone(220, 0.16, 'sawtooth', 0.07, 0); tone(170, 0.22, 'sawtooth', 0.07, 0.1); },
    fanfare: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, i === 3 ? 0.4 : 0.12, 'triangle', 0.13, i * 0.12)); },
  };
})();
