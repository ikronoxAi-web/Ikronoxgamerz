// IKRONOX ARCADE SOUND ENGINE (Loud & Punchy) — shared by portal + all games
const SoundFX = (() => {
  let ctx = null;
  let muted = false;
  const MASTER_VOLUME = 1.0;

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }

  function tone(freq, type, dur, delay = 0, gainVal = 0.85, slideTo = null) {
    if (muted || !init()) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    const t = ctx.currentTime + delay;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(gainVal * MASTER_VOLUME, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // Unlock audio on first user touch/click (browser autoplay policy)
  ["pointerdown", "touchstart", "keydown"].forEach(ev =>
    window.addEventListener(ev, () => { if (!muted) init(); }, { passive: true })
  );

  return {
    init,
    setMuted(value) { muted = !!value; },
    isMuted() { return muted; },
    tap() {
      tone(880, "triangle", 0.06, 0, 0.95, 440);
      tone(180, "sine", 0.08, 0, 0.75);
    },
    correct() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, i === 3 ? "triangle" : "square", 0.14, i * 0.06, 0.9)
      );
    },
    wrong() {
      tone(220, "sawtooth", 0.16, 0, 0.95, 110);
      tone(150, "square", 0.22, 0.08, 0.9, 75);
    },
    combo() {
      [600, 750, 900, 1100, 1350].forEach((f, i) =>
        tone(f, "square", 0.08, i * 0.05, 0.9)
      );
    },
    gameOver() {
      tone(400, "sawtooth", 0.18, 0, 0.9, 300);
      tone(300, "sawtooth", 0.18, 0.16, 0.9, 200);
      tone(200, "sawtooth", 0.35, 0.32, 0.95, 90);
    },
    tick() {
      tone(1000, "sine", 0.04, 0, 0.9);
    }
  };
})();
