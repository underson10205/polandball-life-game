// Web Audio API Sound Effects for Polandball Life Game
window.PBAudio = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', vol = 0.14, delay = 0, slideTo = null) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    isMuted: () => muted,
    toggleMute: () => { muted = !muted; return muted; },

    click() {
      tone(520, 0.06, 'triangle', 0.11, 0, 680);
    },
    diceRoll() {
      for (let i = 0; i < 6; i++) {
        tone(280 + Math.random() * 340, 0.045, 'square', 0.06, i * 0.055);
      }
    },
    diceLand() {
      tone(440, 0.08, 'triangle', 0.14, 0, 660);
      tone(660, 0.14, 'triangle', 0.14, 0.07, 880);
    },
    step() {
      tone(340 + Math.random() * 80, 0.06, 'sine', 0.1, 0, 520);
    },
    coin() {
      tone(988, 0.08, 'sine', 0.13, 0);
      tone(1319, 0.18, 'sine', 0.13, 0.07);
    },
    buy() {
      tone(523, 0.07, 'triangle', 0.12, 0);
      tone(659, 0.07, 'triangle', 0.12, 0.06);
      tone(1047, 0.18, 'triangle', 0.13, 0.12);
    },
    goodEvent() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((n, i) => tone(n, 0.16, 'triangle', 0.13, i * 0.08));
    },
    badEvent() {
      const notes = [330, 311, 277, 220];
      notes.forEach((n, i) => tone(n, 0.2, 'sawtooth', 0.08, i * 0.11));
    },
    town() {
      const notes = [440, 554, 659, 880];
      notes.forEach((n, i) => tone(n, 0.18, 'sine', 0.12, i * 0.09));
    },
    hit() {
      tone(180, 0.12, 'sawtooth', 0.15, 0, 65);
      tone(110, 0.15, 'square', 0.1, 0.02, 45);
    },
    crit() {
      tone(240, 0.14, 'sawtooth', 0.17, 0, 70);
      tone(780, 0.12, 'triangle', 0.14, 0.04, 1180);
    },
    heal() {
      tone(587, 0.12, 'sine', 0.12, 0, 740);
      tone(740, 0.18, 'sine', 0.12, 0.09, 988);
    },
    buff() {
      tone(440, 0.1, 'triangle', 0.11, 0, 660);
      tone(660, 0.16, 'triangle', 0.12, 0.08, 880);
    },
    bossRoar() {
      tone(130, 0.45, 'sawtooth', 0.16, 0, 55);
      tone(98, 0.5, 'square', 0.11, 0.06, 42);
    },
    unite() {
      const notes = [392, 523, 659, 784, 1047, 1319];
      notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.15, i * 0.07));
      tone(196, 0.6, 'sawtooth', 0.12, 0.35, 98);
    },
    victory() {
      const notes = [523, 659, 784, 659, 784, 1047];
      const times = [0, 0.12, 0.24, 0.38, 0.48, 0.6];
      notes.forEach((n, i) => tone(n, 0.24, 'triangle', 0.15, times[i]));
    },
    defeat() {
      const notes = [392, 349, 311, 261];
      notes.forEach((n, i) => tone(n, 0.32, 'sawtooth', 0.09, i * 0.22));
    }
  };
})();
