// Canvas2D Board & Final Boss Battle Renderer for Polandball Life Game
window.PBLifeView = (() => {
  const D = window.PBLifeData;
  const R = window.PBRenderer;

  const WORLD_W = 2650;
  const WORLD_H = 1120;
  const PLAYER_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b'];

  let boardCanvas = null;
  let boardCtx = null;
  let battleCanvas = null;
  let battleCtx = null;

  // Camera state for board
  const cam = {
    x: 200,
    y: 500,
    zoom: 0.92,
    overview: false,
    dragging: false,
    manualPan: false,
    lastPointerX: 0,
    lastPointerY: 0
  };

  // Visual interpolation positions for each player + their trailing companions
  const visPlayers = {}; // pid -> { x, y, vx, vy, moving, trailPts: [{x,y}...] }
  const floatTexts = []; // { x, y, text, color, life, maxLife }
  let battleShake = 0;
  let bossHitFlash = 0;
  let uniteBeamTimer = 0;
  let lastBattleEffectRef = null;
  let rafId = null;
  let getStateFn = () => null;

  function init(bCanvas, btCanvas, stateGetter) {
    boardCanvas = bCanvas;
    boardCtx = bCanvas.getContext('2d');
    battleCanvas = btCanvas;
    battleCtx = btCanvas.getContext('2d');
    getStateFn = stateGetter;

    setupBoardPointerControls();
    resize();
    window.addEventListener('resize', resize);

    if (!rafId) {
      const loop = (ts) => {
        const t = ts * 0.001;
        const st = getStateFn();
        if (st) {
          if (st.phase === 'board') renderBoard(st, t);
          else if (st.phase === 'battle') renderBattle(st, t);
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (boardCanvas && boardCanvas.parentElement) {
      const rect = boardCanvas.parentElement.getBoundingClientRect();
      boardCanvas.width = Math.max(320, Math.floor(rect.width * dpr));
      boardCanvas.height = Math.max(240, Math.floor(rect.height * dpr));
    }
    if (battleCanvas && battleCanvas.parentElement) {
      const rect = battleCanvas.parentElement.getBoundingClientRect();
      battleCanvas.width = Math.max(320, Math.floor(rect.width * dpr));
      battleCanvas.height = Math.max(220, Math.floor(rect.height * dpr));
    }
  }

  function setupBoardPointerControls() {
    if (!boardCanvas) return;
    boardCanvas.addEventListener('pointerdown', (e) => {
      cam.dragging = true;
      cam.manualPan = true;
      cam.overview = false;
      cam.lastPointerX = e.clientX;
      cam.lastPointerY = e.clientY;
      boardCanvas.setPointerCapture(e.pointerId);
    });
    boardCanvas.addEventListener('pointermove', (e) => {
      if (!cam.dragging) return;
      const dx = e.clientX - cam.lastPointerX;
      const dy = e.clientY - cam.lastPointerY;
      cam.lastPointerX = e.clientX;
      cam.lastPointerY = e.clientY;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cam.x -= (dx * dpr) / cam.zoom;
      cam.y -= (dy * dpr) / cam.zoom;
    });
    const endDrag = () => { cam.dragging = false; };
    boardCanvas.addEventListener('pointerup', endDrag);
    boardCanvas.addEventListener('pointercancel', endDrag);
    boardCanvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      cam.overview = false;
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      cam.zoom = Math.max(0.35, Math.min(1.6, cam.zoom * factor));
    }, { passive: false });
  }

  function focusActivePlayer() {
    cam.overview = false;
    cam.manualPan = false;
  }

  function toggleOverview() {
    cam.overview = !cam.overview;
    if (!cam.overview) cam.manualPan = false;
    return cam.overview;
  }

  function addFloatText(x, y, text, color = '#fde047') {
    floatTexts.push({ x, y, text, color, life: 1.5, maxLife: 1.5 });
  }

  function getPlayerTargetXY(state, p) {
    const node = D.getNode(p.nodeId);
    // Spread players slightly when standing on same tile
    const sameTile = state.players.filter(pl => pl.nodeId === p.nodeId);
    const idx = sameTile.findIndex(pl => pl.pid === p.pid);
    const angle = (idx / Math.max(1, sameTile.length)) * Math.PI * 2 - Math.PI / 2;
    const spread = sameTile.length > 1 ? 18 : 0;
    return {
      x: node.x + Math.cos(angle) * spread,
      y: node.y + Math.sin(angle) * spread
    };
  }

  function updateVisualPlayers(state) {
    for (const p of state.players) {
      const target = getPlayerTargetXY(state, p);
      let vp = visPlayers[p.pid];
      if (!vp) {
        vp = { x: target.x, y: target.y, moving: false, trailPts: [] };
        for (let i = 0; i < 60; i++) vp.trailPts.push({ x: target.x - i * 2, y: target.y });
        visPlayers[p.pid] = vp;
      }
      const dx = target.x - vp.x;
      const dy = target.y - vp.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2.2) {
        const speed = Math.min(dist, Math.max(5.5, dist * 0.16));
        vp.x += (dx / dist) * speed;
        vp.y += (dy / dist) * speed;
        vp.moving = true;
        // Record breadcrumb for walking companions!
        const last = vp.trailPts[0];
        if (!last || Math.hypot(vp.x - last.x, vp.y - last.y) >= 4.5) {
          vp.trailPts.unshift({ x: vp.x, y: vp.y });
          if (vp.trailPts.length > 90) vp.trailPts.length = 90;
        }
      } else {
        vp.x = target.x;
        vp.y = target.y;
        vp.moving = false;
      }
    }
  }

  function drawBoardBackground(ctx, t) {
    // 3 themed zones smoothly blended across the board
    const grad = ctx.createLinearGradient(0, 0, WORLD_W, WORLD_H);
    grad.addColorStop(0, '#dcfce7');   // Area 1: Bright European Meadow
    grad.addColorStop(0.42, '#fef3c7'); // Area 2: Silk Road & Ocean Coast
    grad.addColorStop(0.75, '#e0f2fe');
    grad.addColorStop(1, '#1e1b4b');   // Area 3: Cosmic Frontier
    ctx.fillStyle = grad;
    ctx.fillRect(-300, -300, WORLD_W + 600, WORLD_H + 600);

    // Subtle Cosmic zone patch around lower-right/bottom (Area 3)
    const cosmic = ctx.createRadialGradient(1750, 920, 80, 1750, 920, 720);
    cosmic.addColorStop(0, 'rgba(30, 27, 75, 0.92)');
    cosmic.addColorStop(0.6, 'rgba(49, 46, 129, 0.55)');
    cosmic.addColorStop(1, 'rgba(49, 46, 129, 0)');
    ctx.fillStyle = cosmic;
    ctx.fillRect(900, 560, 1800, 620);

    // Decorative stars in cosmic area
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 45; i++) {
      const sx = 1050 + ((i * 197) % 1500);
      const sy = 680 + ((i * 131) % 380);
      const sr = 1.2 + Math.sin(t * 2 + i) * 0.9;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.5, sr), 0, Math.PI * 2);
      ctx.fill();
    }

    // Area banners painted onto the map
    ctx.save();
    ctx.font = '900 34px "M PLUS Rounded 1c", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(22, 101, 52, 0.22)';
    ctx.fillText('AREA 1 : ヨーロッパ草原街道', 140, 210);
    ctx.fillStyle = 'rgba(180, 83, 9, 0.22)';
    ctx.fillText('AREA 2 : 大航海 ＆ シルクロード', 1390, 170);
    ctx.fillStyle = 'rgba(199, 210, 254, 0.35)';
    ctx.fillText('AREA 3 : 宇宙への道 ＆ 最終決戦前線', 1200, 795);
    ctx.restore();
  }

  function renderBoard(state, t) {
    if (!boardCtx) return;
    const w = boardCanvas.width;
    const h = boardCanvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    updateVisualPlayers(state);

    // Camera follow
    const activeVp = visPlayers[state.activePid];
    if (cam.overview) {
      const targetZoom = Math.min(w / (WORLD_W + 120), h / (WORLD_H + 120));
      cam.zoom += (targetZoom - cam.zoom) * 0.12;
      cam.x += (WORLD_W / 2 - cam.x) * 0.12;
      cam.y += (WORLD_H / 2 - cam.y) * 0.12;
    } else if (!cam.manualPan && activeVp) {
      const idealZoom = Math.max(0.62, Math.min(1.05, (w / dpr) / 1050)) * dpr;
      cam.zoom += (idealZoom - cam.zoom) * 0.08;
      cam.x += (activeVp.x - cam.x) * 0.09;
      cam.y += (activeVp.y - cam.y) * 0.09;
    }

    boardCtx.save();
    boardCtx.clearRect(0, 0, w, h);
    boardCtx.translate(w / 2, h / 2);
    boardCtx.scale(cam.zoom, cam.zoom);
    boardCtx.translate(-cam.x, -cam.y);

    drawBoardBackground(boardCtx, t);

    // 1. Draw board roads
    for (const node of D.BOARD) {
      for (const nextId of node.next) {
        const nextNode = D.getNode(nextId);
        boardCtx.save();
        boardCtx.beginPath();
        boardCtx.moveTo(node.x, node.y);
        boardCtx.lineTo(nextNode.x, nextNode.y);
        boardCtx.lineWidth = 18;
        boardCtx.lineCap = 'round';
        boardCtx.strokeStyle = node.area === 3 ? 'rgba(129, 140, 248, 0.45)' : 'rgba(255, 255, 255, 0.85)';
        boardCtx.stroke();

        boardCtx.lineWidth = 4;
        boardCtx.setLineDash([10, 10]);
        boardCtx.strokeStyle = node.area === 3 ? '#c7d2fe' : '#94a3b8';
        boardCtx.stroke();
        boardCtx.restore();
      }
    }

    // 2. Draw tiles
    for (const node of D.BOARD) {
      const meta = D.NODE_META[node.type] || D.NODE_META.good;
      const isBig = node.type === 'town' || node.type === 'boss' || node.type === 'start';
      const r = isBig ? 38 : 26;

      boardCtx.save();
      // Drop shadow
      boardCtx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      boardCtx.beginPath();
      boardCtx.arc(node.x, node.y + 5, r, 0, Math.PI * 2);
      boardCtx.fill();

      // Tile circle
      boardCtx.fillStyle = meta.color;
      boardCtx.beginPath();
      boardCtx.arc(node.x, node.y, r, 0, Math.PI * 2);
      boardCtx.fill();

      boardCtx.lineWidth = isBig ? 5 : 3.5;
      boardCtx.strokeStyle = '#ffffff';
      boardCtx.stroke();

      // Pulse ring on boss or current active player's town
      if (node.type === 'boss') {
        const pulse = 1 + Math.sin(t * 4) * 0.1;
        boardCtx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
        boardCtx.lineWidth = 4;
        boardCtx.beginPath();
        boardCtx.arc(node.x, node.y, r * pulse + 8, 0, Math.PI * 2);
        boardCtx.stroke();
      }

      // Tile icon
      boardCtx.font = `${isBig ? 28 : 20}px sans-serif`;
      boardCtx.textAlign = 'center';
      boardCtx.textBaseline = 'middle';
      boardCtx.fillText(meta.icon, node.x, node.y + 1);

      // Node label for towns, start, boss, branch
      if (node.label) {
        const lines = node.label.split('\n');
        boardCtx.font = '800 14px "M PLUS Rounded 1c", system-ui, sans-serif';
        lines.forEach((ln, idx) => {
          const ly = node.y + r + 18 + idx * 17;
          boardCtx.lineWidth = 4;
          boardCtx.strokeStyle = '#0f172a';
          boardCtx.strokeText(ln, node.x, ly);
          boardCtx.fillStyle = '#ffffff';
          boardCtx.fillText(ln, node.x, ly);
        });
      }
      boardCtx.restore();
    }

    // 3. Draw players & their WALKING companion parade!
    for (const p of state.players) {
      const vp = visPlayers[p.pid];
      if (!vp) continue;
      const isActive = p.pid === state.activePid;
      const pColor = PLAYER_COLORS[p.pid % PLAYER_COLORS.length];

      // Draw companions trailing behind in a cute walking line!
      for (let i = p.companions.length - 1; i >= 0; i--) {
        const comp = D.getCompanion(p.companions[i]);
        if (!comp) continue;
        const trailIdx = Math.min(vp.trailPts.length - 1, (i + 1) * 7);
        const pt = vp.trailPts[trailIdx] || { x: vp.x - (i + 1) * 24, y: vp.y + 8 };
        R.drawBall(boardCtx, pt.x, pt.y - 6, 15, comp.ballId, {
          mood: vp.moving ? 'happy' : 'normal',
          time: t + i * 0.45,
          moving: vp.moving,
          hopFreq: 11
        });
      }

      // Active player spotlight ring
      if (isActive) {
        boardCtx.save();
        boardCtx.strokeStyle = pColor;
        boardCtx.lineWidth = 4;
        boardCtx.beginPath();
        boardCtx.ellipse(vp.x, vp.y + 14, 30 + Math.sin(t * 6) * 3, 12, 0, 0, Math.PI * 2);
        boardCtx.stroke();
        boardCtx.restore();
      }

      // Draw main player ball
      const country = D.getCountry(p.countryId);
      R.drawBall(boardCtx, vp.x, vp.y - 12, 24, country.ballId, {
        mood: p.skipTurns > 0 ? 'hurt' : (vp.moving ? 'happy' : 'normal'),
        time: t + p.pid * 0.7,
        moving: vp.moving,
        label: `${p.pid + 1}P ${p.name}`,
        labelColor: pColor
      });
    }

    // 4. Floating feedback texts
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.life -= 0.016;
      ft.y -= 0.8;
      if (ft.life <= 0) { floatTexts.splice(i, 1); continue; }
      boardCtx.save();
      boardCtx.globalAlpha = Math.min(1, ft.life);
      boardCtx.font = '900 22px "M PLUS Rounded 1c", sans-serif';
      boardCtx.textAlign = 'center';
      boardCtx.lineWidth = 5;
      boardCtx.strokeStyle = '#0f172a';
      boardCtx.strokeText(ft.text, ft.x, ft.y);
      boardCtx.fillStyle = ft.color;
      boardCtx.fillText(ft.text, ft.x, ft.y);
      boardCtx.restore();
    }

    boardCtx.restore();
  }

  // === FINAL BOSS BATTLE CANVAS ===
  function renderBattle(state, t) {
    if (!battleCtx || !state.battle) return;
    const b = state.battle;
    const w = battleCanvas.width;
    const h = battleCanvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Detect new battle effects to trigger flashes/shakes
    if (b.lastEffect && b.lastEffect !== lastBattleEffectRef) {
      lastBattleEffectRef = b.lastEffect;
      if (b.lastEffect.type === 'boss_hit') {
        bossHitFlash = 1.0;
        battleShake = b.lastEffect.isCrit ? 16 : 9;
      } else if (b.lastEffect.type === 'unite') {
        bossHitFlash = 1.2;
        battleShake = 24;
        uniteBeamTimer = 1.1;
      } else if (b.lastEffect.type === 'boss_attack') {
        battleShake = 14;
      }
    }

    battleShake *= 0.86;
    bossHitFlash = Math.max(0, bossHitFlash - 0.05);
    uniteBeamTimer = Math.max(0, uniteBeamTimer - 0.025);

    battleCtx.save();
    if (battleShake > 0.5) {
      battleCtx.translate((Math.random() - 0.5) * battleShake, (Math.random() - 0.5) * battleShake);
    }

    // Cosmic Arena Background
    const bg = battleCtx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.55, '#1e1b4b');
    bg.addColorStop(1, '#312e81');
    battleCtx.fillStyle = bg;
    battleCtx.fillRect(0, 0, w, h);

    // Stars
    battleCtx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 60; i++) {
      const sx = ((i * 173 + t * 18) % w);
      const sy = ((i * 97) % (h * 0.72));
      battleCtx.beginPath();
      battleCtx.arc(sx, sy, (i % 3) + 0.8, 0, Math.PI * 2);
      battleCtx.fill();
    }

    // Arena floor platform
    battleCtx.fillStyle = 'rgba(99, 102, 241, 0.25)';
    battleCtx.beginPath();
    battleCtx.ellipse(w * 0.5, h * 0.84, w * 0.46, h * 0.16, 0, 0, Math.PI * 2);
    battleCtx.fill();
    battleCtx.strokeStyle = 'rgba(165, 180, 252, 0.5)';
    battleCtx.lineWidth = 3;
    battleCtx.stroke();

    // Draw Unite Beam if active!
    if (uniteBeamTimer > 0) {
      battleCtx.save();
      battleCtx.globalAlpha = Math.min(0.95, uniteBeamTimer);
      const beamGrad = battleCtx.createLinearGradient(w * 0.2, 0, w * 0.78, 0);
      beamGrad.addColorStop(0, '#38bdf8');
      beamGrad.addColorStop(0.5, '#fde047');
      beamGrad.addColorStop(1, '#f43f5e');
      battleCtx.fillStyle = beamGrad;
      battleCtx.fillRect(w * 0.22, h * 0.36, w * 0.56, h * 0.24 * uniteBeamTimer);
      battleCtx.restore();
    }

    // Draw Final Boss on right side
    const bossX = w * 0.76;
    const bossY = h * 0.52;
    const bossR = Math.min(w, h) * 0.18;
    const bossMood = b.bossHp <= 0 ? 'dead' : (bossHitFlash > 0.2 ? 'hurt' : 'normal');
    R.drawBall(battleCtx, bossX, bossY, bossR, b.bossBallId, {
      mood: bossMood,
      lookX: -0.6,
      time: t,
      moving: b.bossHp > 0,
      hopFreq: 4,
      hitFlash: bossHitFlash
    });

    // Shield aura if boss has shield
    if (b.bossShieldTurns > 0) {
      battleCtx.save();
      battleCtx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      battleCtx.lineWidth = 6;
      battleCtx.beginPath();
      battleCtx.arc(bossX, bossY, bossR * 1.25, 0, Math.PI * 2);
      battleCtx.stroke();
      battleCtx.restore();
    }

    // Draw Players & ALL their walking companions lined up on the left side!
    const count = state.players.length;
    const startY = h * 0.32;
    const spanY = h * 0.5;
    for (let i = 0; i < count; i++) {
      const p = state.players[i];
      const py = count === 1 ? h * 0.56 : startY + (i / (count - 1)) * spanY;
      const isActing = b.actingPid === p.pid && !b.winner;
      const px = w * (isActing ? 0.33 : 0.26);
      const pr = Math.min(w, h) * 0.068;

      // Companions behind player
      for (let ci = 0; ci < p.companions.length; ci++) {
        const comp = D.getCompanion(p.companions[ci]);
        if (!comp) continue;
        const cx = px - (ci + 1) * pr * 1.18;
        const cy = py + (ci % 2 === 0 ? 5 : -5);
        R.drawBall(battleCtx, cx, cy, pr * 0.62, comp.ballId, {
          mood: p.hp <= 0 ? 'dead' : 'normal',
          lookX: 0.7,
          time: t + ci * 0.4,
          moving: isActing && p.hp > 0
        });
      }

      // Highlight acting player
      if (isActing) {
        battleCtx.save();
        battleCtx.strokeStyle = '#fde047';
        battleCtx.lineWidth = 4 * dpr * 0.7;
        battleCtx.beginPath();
        battleCtx.ellipse(px, py + pr * 0.82, pr * 1.35, pr * 0.45, 0, 0, Math.PI * 2);
        battleCtx.stroke();
        battleCtx.restore();
      }

      const country = D.getCountry(p.countryId);
      R.drawBall(battleCtx, px, py, pr, country.ballId, {
        mood: p.hp <= 0 ? 'dead' : (p.buffs.guarding ? 'happy' : 'normal'),
        lookX: 0.8,
        time: t + i * 0.5,
        moving: isActing && p.hp > 0,
        ghost: p.hp <= 0,
        label: `${p.pid + 1}P ${p.name}`,
        labelColor: PLAYER_COLORS[p.pid % PLAYER_COLORS.length]
      });
    }

    battleCtx.restore();
  }

  return {
    init,
    resize,
    focusActivePlayer,
    toggleOverview,
    addFloatText,
    PLAYER_COLORS
  };
})();
