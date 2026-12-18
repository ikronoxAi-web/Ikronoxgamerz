// IKRONOX SOFT SOUND ENGINE — natural, professional Web Audio effects
// Shared by portal + all games. Soft sine/triangle tones through a gentle
// low-pass filter with smooth envelopes. No harsh beeps, buzzes or square waves.
const SoundFX = (() => {
  let ctx = null;
  let master = null;
  let masterGain = null;
  let muted = false;
  let masterVolume = 0.5; // balanced, pleasant level (settings slider scales this)

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 3200; // softens any harsh edge
      filter.Q.value = 0.4;
      const gain = ctx.createGain();
      gain.gain.value = masterVolume; masterGain = gain;
      filter.connect(gain);
      gain.connect(ctx.destination);
      master = filter; // tones connect into the filter chain
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }

  // One soft note: gentle attack, smooth exponential decay, optional glide.
  function tone(freq, type, dur, delay = 0, gainVal = 0.5, slideTo = null) {
    if (muted || !init()) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type === "square" || type === "sawtooth" ? "triangle" : type;
    const t = ctx.currentTime + delay;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainVal), t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // Unlock audio on first user touch/click (browser autoplay policy)
  ["pointerdown", "touchstart", "keydown"].forEach(ev =>
    window.addEventListener(ev, () => { if (!muted) init(); }, { passive: true })
  );

  return {
    init,
    setMuted(value) { muted = !!value; },
    setVolume(v) { masterVolume = Math.max(0, Math.min(1, Number(v) || 0)) * 0.7; if (masterGain) masterGain.gain.value = masterVolume; },
    isMuted() { return muted; },
    // Soft fingertip tap: short warm thump + faint click
    tap() {
      tone(520, "sine", 0.09, 0, 0.32, 340);
      tone(190, "sine", 0.07, 0, 0.22);
    },
    // Warm pleasant chime: gentle major arpeggio with a soft harmonic
    correct() {
      [523.25, 659.25, 783.99].forEach((f, i) =>
        tone(f, "sine", 0.34, i * 0.07, 0.34)
      );
      tone(1046.5, "triangle", 0.4, 0.21, 0.2);
    },
    // Gentle low thud: soft descending sine, no buzz
    wrong() {
      tone(196, "sine", 0.22, 0, 0.4, 147);
      tone(98, "sine", 0.26, 0.02, 0.3, 82);
    },
    // Smooth rising combo: soft pentatonic climb
    combo() {
      [523.25, 587.33, 659.25, 783.99, 880].forEach((f, i) =>
        tone(f, "triangle", 0.22, i * 0.055, 0.3)
      );
    },
    // Calm descending finish, like a soft sigh
    gameOver() {
      [392, 329.63, 261.63].forEach((f, i) =>
        tone(f, "sine", 0.42, i * 0.17, 0.32)
      );
    },
    // Very soft countdown tick
    tick() {
      tone(740, "sine", 0.05, 0, 0.14);
    }
  };
})();
