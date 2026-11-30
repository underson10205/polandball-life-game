// Web Audio API Sound Effects + BGM Player for Polandball Life Game
window.PBAudio = (() => {
  let ctx = null;
  let muted = false;

  const BGM_TRACKS = {
    lobby: 'bgm/lobby.mp3',
    town: 'bgm/town.mp3',
    board1: 'bgm/map_adventure.mp3',
    board2: 'bgm/board1.mp3',
    board3: 'bgm/map_sunny.mp3',
    board4: 'bgm/board2.mp3',
    board5: 'bgm/fun_march.mp3',
    board6: 'bgm/final_approach.mp3',
    midboss1: 'bgm/midboss1.mp3',
    midboss2: 'bgm/midboss2.mp3',
    midboss_undyne: 'bgm/midboss_undyne.mp3',
    midboss_mettaton: 'bgm/midboss_mettaton.mp3',
    midboss_sans: 'bgm/midboss_sans.mp3',
    final_boss: 'bgm/final_boss.mp3',
    battle: 'bgm/boss.mp3',
    victory: 'bgm/victory.mp3',
    defeat: 'bgm/defeat.mp3'
  };

  let currentBgmKey = null;
  let bgmAudio = null;
  let pendingBgmKey = null;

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

  function unlockAudio() {
    ensure();
    if (pendingBgmKey && !muted) {
      const k = pendingBgmKey;
      pendingBgmKey = null;
      playBgm(k);
    } else if (bgmAudio && bgmAudio.paused && !muted && currentBgmKey) {
      bgmAudio.play().catch(() => {});
    }
  }

  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio, { passive: true });

  function playBgm(key) {
    if (!BGM_TRACKS[key]) return;
    if (currentBgmKey === key && bgmAudio) {
      if (!muted && bgmAudio.paused) {
        bgmAudio.play().catch(() => { pendingBgmKey = key; });
      }
      return;
    }
    stopBgm();
    currentBgmKey = key;
    const audio = new Audio(BGM_TRACKS[key]);
    audio.loop = true;
    audio.volume = 0.26;
    bgmAudio = audio;
    if (!muted) {
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => { pendingBgmKey = key; });
      }
    }
  }

  function stopBgm() {
    if (bgmAudio) {
      try {
        bgmAudio.pause();
        bgmAudio.currentTime = 0;
      } catch (_) {}
      bgmAudio = null;
    }
    currentBgmKey = null;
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

  const SE_TRACKS = {
    decide:   'se/se_ui_decide.mp3',
    cancel:   'se/se_ui_cancel.mp3',
    cursor:   'se/se_ui_cursor.mp3',
    idea:     'se/se_emotion_idea.mp3',
    itemGet:  'se/se_happy_item_get.mp3',
    sparkle:  'se/se_happy_sparkle.mp3',
    levelup:  'se/se_happy_levelup.mp3',
    fanfare:  'se/se_happy_fanfare.mp3',
    gaan:     'se/se_shock_gaan.mp3',
    fail:     'se/se_sad_fail.mp3',
    angry:    'se/se_emotion_angry.mp3',
    thunder:  'se/se_shock_thunder.mp3',
    surprise: 'se/se_emotion_surprise.mp3',
    heart:    'se/se_emotion_heart.mp3'
  };

  const seCache = {};
  function playSe(key, vol = 0.55) {
    if (muted || !SE_TRACKS[key]) return;
    try {
      if (!seCache[key]) {
        const base = new Audio(SE_TRACKS[key]);
        base.preload = 'auto';
        seCache[key] = base;
      }
      const inst = seCache[key].cloneNode();
      inst.volume = vol;
      const p = inst.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      if (bgmAudio) {
        if (muted) bgmAudio.pause();
        else bgmAudio.play().catch(() => {});
      }
      return muted;
    },
    playBgm,
    stopBgm,
    playSe,

    click() {
      playSe('decide', 0.45);
    },
    cancel() {
      playSe('cancel', 0.45);
    },
    diceRoll() {
      // Momotetsu-style rattling dice roll!
      for (let i = 0; i < 11; i++) {
        tone(300 + (i % 4) * 110 + Math.random() * 80, 0.045, 'triangle', 0.09, i * 0.068);
      }
    },
    diceLand() {
      playSe('idea', 0.55);
    },
    step() {
      playSe('cursor', 0.4);
    },
    coin() {
      playSe('itemGet', 0.52);
    },
    buy() {
      playSe('itemGet', 0.58);
    },
    goodEvent() {
      playSe('sparkle', 0.55);
    },
    badEvent() {
      playSe('gaan', 0.58);
    },
    town() {
      playSe('levelup', 0.52);
    },
    hit() {
      playSe('angry', 0.55);
    },
    crit() {
      playSe('thunder', 0.62);
    },
    heal() {
      playSe('heart', 0.55);
    },
    buff() {
      playSe('levelup', 0.52);
    },
    bossRoar() {
      playSe('thunder', 0.65);
    },
    unite() {
      playSe('surprise', 0.62);
      setTimeout(() => playSe('thunder', 0.58), 260);
    },
    victory() {
      playSe('fanfare', 0.65);
    },
    defeat() {
      playSe('fail', 0.62);
    }
  };
})();
