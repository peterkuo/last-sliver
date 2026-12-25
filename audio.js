'use strict';

(function (root) {
  const MUTE_KEY = 'last-sliver.muted';
  let ctx = null;
  let muted = false;
  let chargeNode = null;
  let chargeGain = null;
  let chargeFilter = null;
  let noiseBuffer = null;

  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch {}

  function ensureContext() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuffer && ctx) {
      const len = ctx.sampleRate * 1.5;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    return ctx;
  }

  function isMuted() {
    return muted;
  }

  function setMuted(val) {
    muted = Boolean(val);
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {}
    if (muted) stopCharge();
  }

  function toggleMute() {
    setMuted(!muted);
    return muted;
  }

  function startCharge() {
    const c = ensureContext();
    if (!c || chargeNode) return;
    const now = c.currentTime;
    const noiseSource = c.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.Q.setValueAtTime(3.2, now);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.08);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noiseSource.start(now);

    chargeNode = noiseSource;
    chargeFilter = filter;
    chargeGain = gain;
  }

  function updateCharge(intensity, golden) {
    if (!ctx || !chargeFilter || !chargeGain || muted) return;
    const now = ctx.currentTime;
    const freq = (golden ? 920 : 420) + Math.min(1, Math.max(0, intensity)) * (golden ? 1100 : 650);
    chargeFilter.frequency.setTargetAtTime(freq, now, 0.04);
    chargeGain.gain.setTargetAtTime(golden ? 0.085 : 0.055, now, 0.05);
  }

  function stopCharge() {
    if (!chargeNode) return;
    try {
      if (ctx && chargeGain) {
        const now = ctx.currentTime;
        chargeGain.gain.cancelScheduledValues(now);
        chargeGain.gain.setTargetAtTime(0.0001, now, 0.03);
      }
      const node = chargeNode;
      setTimeout(() => {
        try { node.stop(); } catch {}
      }, 90);
    } catch {}
    chargeNode = null;
    chargeFilter = null;
    chargeGain = null;
  }

  function playSlice(tier) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    // Sharp blade swoosh (filtered noise)
    const noiseSource = c.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(tier === 'god' ? 2400 : 1400, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.16);
    const ng = c.createGain();
    ng.gain.setValueAtTime(tier === 'god' ? 0.24 : 0.16, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    noiseSource.connect(filter);
    filter.connect(ng);
    ng.connect(c.destination);
    noiseSource.start(now);
    noiseSource.stop(now + 0.2);

    // Metallic katana ring
    if (tier === 'god' || tier === 'golden') {
      const freqs = tier === 'god' ? [1318.5, 1975.5, 2793.8, 3951.1] : [1046.5, 1568.0];
      freqs.forEach((f, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.985, now + (tier === 'god' ? 0.65 : 0.32));
        const amp = (tier === 'god' ? 0.13 : 0.08) / (idx + 1);
        g.gain.setValueAtTime(amp, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + (tier === 'god' ? 0.68 : 0.34));
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + (tier === 'god' ? 0.7 : 0.36));
      });
    } else {
      // Crisp stone-cleave thud
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.14);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    }
  }

  function playFall() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.42);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  function playMidairBlast(isGod) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    // Deep sub-bass shockwave
    const sub = c.createOscillator();
    const sg = c.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isGod ? 115 : 92, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.36);
    sg.gain.setValueAtTime(isGod ? 0.32 : 0.24, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    sub.connect(sg);
    sg.connect(c.destination);
    sub.start(now);
    sub.stop(now + 0.42);

    // Rising heal chime
    const notes = isGod ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.04;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  function playHeartbeat(urgency) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    const base = 520 + urgency * 460;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.055);
    g.gain.setValueAtTime(0.05 + urgency * 0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  function playGameOver() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(60, now + 0.75);
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.75);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
    osc.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  root.LastSliverAudio = {
    isMuted,
    setMuted,
    toggleMute,
    startCharge,
    updateCharge,
    stopCharge,
    playSlice,
    playFall,
    playMidairBlast,
    playHeartbeat,
    playGameOver
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
