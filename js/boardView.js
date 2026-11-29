// Canvas2D Board & Final Boss Battle Renderer for Polandball Life Game
window.PBLifeView = (() => {
  const D = window.PBLifeData;
  const R = window.PBRenderer;

  const WORLD_W = 3400;
  const WORLD_H = 1700;
  const PLAYER_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b'];

  let boardCanvas = null;
  let boardCtx = null;
  let battleCanvas = null;
  let battleCtx = null;

  // Camera state for board
  const cam = {
    x: 1790,
    y: 320,
    zoom: 0.85,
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

  function drawContinent(ctx, pts, fill, stroke = '#ffffff') {
    if (!pts.length) return;
    ctx.save();
    // Soft landmass shadow
    ctx.beginPath();
    pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y + 10); else ctx.lineTo(x, y + 10); });
    ctx.closePath();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.fill();

    // Landmass body
    ctx.beginPath();
    pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    ctx.stroke();
    ctx.restore();
  }

  function drawBoardBackground(ctx, t) {
    // Ocean background gradient
    const ocean = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    ocean.addColorStop(0, '#38bdf8');
    ocean.addColorStop(0.45, '#0ea5e9');
    ocean.addColorStop(0.85, '#0284c7');
    ocean.addColorStop(1, '#0369a1');
    ctx.fillStyle = ocean;
    ctx.fillRect(-400, -400, WORLD_W + 800, WORLD_H + 800);

    // Subtle latitude & longitude map grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= WORLD_W; x += 260) {
      ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x, WORLD_H + 200); ctx.stroke();
    }
    for (let y = 0; y <= WORLD_H; y += 220) {
      ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(WORLD_W + 200, y); ctx.stroke();
    }

    // Animated gentle ocean wave sparkles
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 42; i++) {
      const wx = ((i * 257 + Math.sin(t * 0.7 + i) * 18) % WORLD_W);
      const wy = ((i * 193) % WORLD_H);
      ctx.beginPath();
      ctx.arc(wx, wy, 14, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.restore();

    // === ILLUSTRATED CONTINENTS ===
    // North America
    drawContinent(ctx, [
      [210, 210], [490, 150], [820, 180], [1050, 280], [1010, 480],
      [890, 560], [740, 620], [670, 740], [560, 790], [470, 690],
      [350, 540], [290, 390]
    ], '#86efac', '#dcfce7');

    // Greenland
    drawContinent(ctx, [
      [1040, 80], [1230, 70], [1280, 175], [1140, 225], [1030, 165]
    ], '#f1f5f9', '#ffffff');

    // South America
    drawContinent(ctx, [
      [660, 820], [830, 835], [1030, 960], [1095, 1140], [990, 1340],
      [880, 1510], [770, 1470], [720, 1270], [670, 1060], [625, 920]
    ], '#4ade80', '#dcfce7');

    // Europe
    drawContinent(ctx, [
      [1420, 230], [1570, 175], [1810, 170], [1980, 240], [1970, 450],
      [1870, 565], [1710, 560], [1590, 615], [1425, 575], [1395, 420]
    ], '#a3e635', '#ecfccb');

    // Africa & Middle East
    drawContinent(ctx, [
      [1470, 680], [1720, 650], [1990, 665], [2180, 720], [2160, 920],
      [2080, 1120], [1960, 1360], [1810, 1420], [1690, 1260], [1610, 1050],
      [1455, 890]
    ], '#fde047', '#fef9c3');

    // Asia
    drawContinent(ctx, [
      [2010, 230], [2380, 180], [2820, 200], [3120, 310], [3080, 540],
      [2950, 720], [2790, 850], [2570, 855], [2410, 740], [2200, 700],
      [2010, 610]
    ], '#6ee7b7', '#d1fae5');

    // Japan Islands
    drawContinent(ctx, [
      [3080, 405], [3165, 425], [3190, 565], [3115, 605], [3060, 515]
    ], '#fda4af', '#ffe4e6');

    // Oceania / Australia
    drawContinent(ctx, [
      [2620, 1080], [2890, 1030], [3090, 1130], [3070, 1330], [2840, 1410],
      [2600, 1340], [2560, 1190]
    ], '#fdba74', '#ffedd5');

    // Antarctica edge
    drawContinent(ctx, [
      [600, 1620], [1500, 1590], [2500, 1605], [3000, 1660], [2950, 1740], [580, 1740]
    ], '#e2e8f0', '#ffffff');

    // Continent & Ocean Labels
    ctx.save();
    ctx.font = '900 34px "M PLUS Rounded 1c", system-ui, sans-serif';
    ctx.textAlign = 'center';
    const labels = [
      ['EUROPE', 1680, 230, 'rgba(20, 83, 45, 0.45)'],
      ['AFRICA & MIDDLE EAST', 1800, 1320, 'rgba(146, 64, 14, 0.42)'],
      ['ASIA', 2620, 285, 'rgba(6, 78, 59, 0.42)'],
      ['OCEANIA', 2840, 1280, 'rgba(154, 52, 18, 0.45)'],
      ['NORTH AMERICA', 650, 260, 'rgba(20, 83, 45, 0.45)'],
      ['SOUTH AMERICA', 850, 1420, 'rgba(20, 83, 45, 0.45)'],
      ['🌊 PACIFIC OCEAN', 2020, 1400, 'rgba(255, 255, 255, 0.35)'],
      ['🌊 ATLANTIC OCEAN', 1200, 740, 'rgba(255, 255, 255, 0.35)']
    ];
    for (const [text, lx, ly, col] of labels) {
      ctx.fillStyle = col;
      ctx.fillText(text, lx, ly);
    }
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
      const targetZoom = Math.min(w / (WORLD_W + 140), h / (WORLD_H + 140));
      cam.zoom += (targetZoom - cam.zoom) * 0.12;
      cam.x += (WORLD_W / 2 - cam.x) * 0.12;
      cam.y += (WORLD_H / 2 - cam.y) * 0.12;
    } else if (!cam.manualPan && activeVp) {
      const idealZoom = Math.max(0.55, Math.min(0.95, (w / dpr) / 1150)) * dpr;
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

    // 1. Draw board roads (Land / Sea 🚢 / Air ✈️)
    for (const node of D.BOARD) {
      for (const nextId of node.next) {
        const nextNode = D.getNode(nextId);
        const travel = nextNode.travel || node.travel || 'land';
        boardCtx.save();
        boardCtx.beginPath();
        boardCtx.moveTo(node.x, node.y);
        boardCtx.lineTo(nextNode.x, nextNode.y);
        boardCtx.lineCap = 'round';

        if (travel === 'sea') {
          boardCtx.lineWidth = 18;
          boardCtx.strokeStyle = 'rgba(30, 64, 175, 0.55)';
          boardCtx.stroke();
          boardCtx.lineWidth = 4;
          boardCtx.setLineDash([12, 10]);
          boardCtx.strokeStyle = '#bae6fd';
          boardCtx.stroke();
        } else if (travel === 'air') {
          boardCtx.lineWidth = 14;
          boardCtx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          boardCtx.stroke();
          boardCtx.lineWidth = 4;
          boardCtx.setLineDash([6, 12]);
          boardCtx.strokeStyle = '#fef08a';
          boardCtx.stroke();
        } else {
          boardCtx.lineWidth = 18;
          boardCtx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
          boardCtx.stroke();
          boardCtx.lineWidth = 4;
          boardCtx.setLineDash([10, 10]);
          boardCtx.strokeStyle = '#92400e';
          boardCtx.stroke();
        }

        // Draw cute 🚢 or ✈️ icon on intercontinental segments
        if (travel === 'sea' || travel === 'air') {
          const mx = (node.x + nextNode.x) / 2;
          const my = (node.y + nextNode.y) / 2;
          boardCtx.setLineDash([]);
          boardCtx.font = '20px sans-serif';
          boardCtx.textAlign = 'center';
          boardCtx.textBaseline = 'middle';
          boardCtx.fillText(travel === 'sea' ? '🚢' : '✈️', mx, my - 14);
        }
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
