// Canvas2D Momotetsu-Style World Map & Animated Cooperative Final Boss Battle Renderer
window.PBLifeView = (() => {
  const D = window.PBLifeData;
  const R = window.PBRenderer;

  const WORLD_W = 9600;
  const WORLD_H = 4800;
  const PLAYER_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b'];

  let boardCanvas = null;
  let boardCtx = null;
  let battleCanvas = null;
  let battleCtx = null;

  const cam = {
    x: 5200,
    y: 960,
    zoom: 1.0,
    userZoomScale: 1.0,
    overview: false,
    dragging: false,
    manualPan: false,
    lastPointerX: 0,
    lastPointerY: 0
  };

  // Board visual state
  const visPlayers = {};
  const floatTexts = [];

  // Battle animation queue & particles
  let battleQueue = [];
  let activeAnim = null; // { ev, startTime, duration, hitFired }
  let battleQueueOnDone = null;
  let battleOnStepStart = null;
  let battleShake = 0;
  let bossHitFlash = 0;
  const playerHitFlashes = {};
  const battleParticles = []; // { x, y, vx, vy, color, size, life, maxLife }
  const battlePopups = [];    // { x, y, text, color, size, life, maxLife }

  let rafId = null;
  let getStateFn = () => null;
  let lastNow = 0;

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
      const loop = () => {
        const t = performance.now() * 0.001;
        lastNow = t;
        const st = getStateFn();
        if (st) {
          if (isBattleAnimating() || st.phase === 'battle') {
            renderBattle(st, t);
          } else if (st.phase === 'board') {
            renderBoard(st, t);
          }
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }
  }

  function resetVisuals() {
    for (const k of Object.keys(visPlayers)) delete visPlayers[k];
    floatTexts.length = 0;
    battleQueue = [];
    activeAnim = null;
    battleParticles.length = 0;
    battlePopups.length = 0;
    const startNode = D.getNode(0);
    cam.x = startNode ? startNode.x : 2560;
    cam.y = startNode ? startNode.y : 440;
    cam.overview = false;
    cam.manualPan = false;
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
      const factor = e.deltaY > 0 ? 0.88 : 1.14;
      cam.userZoomScale = Math.max(0.45, Math.min(2.2, cam.userZoomScale * factor));
      cam.zoom = Math.max(0.14, Math.min(2.4, cam.zoom * factor));
    }, { passive: false });
  }

  function zoomBy(factor) {
    cam.overview = false;
    cam.userZoomScale = Math.max(0.45, Math.min(2.2, cam.userZoomScale * factor));
    cam.zoom = Math.max(0.14, Math.min(2.4, cam.zoom * factor));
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
        for (let i = 0; i < 240; i++) vp.trailPts.push({ x: target.x - i * 1.8, y: target.y });
        visPlayers[p.pid] = vp;
      }
      const dx = target.x - vp.x;
      const dy = target.y - vp.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2.2) {
        const speed = Math.min(dist, Math.max(6.5, dist * 0.18));
        vp.x += (dx / dist) * speed;
        vp.y += (dy / dist) * speed;
        vp.moving = true;
        const last = vp.trailPts[0];
        if (!last || Math.hypot(vp.x - last.x, vp.y - last.y) >= 4.0) {
          vp.trailPts.unshift({ x: vp.x, y: vp.y });
          if (vp.trailPts.length > 260) vp.trailPts.length = 260;
        }
      } else {
        vp.x = target.x;
        vp.y = target.y;
        vp.moving = false;
      }
    }
  }

  // ==================== REALISTIC WORLD MAP BACKGROUND (4800 x 2400) ====================
  function drawContinent(ctx, pts, fill, stroke = '#ffffff') {
    if (!pts.length) return;
    ctx.beginPath();
    pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }

  function drawLandmarkIllustration(ctx, kind, x, y, label) {
    ctx.save();
    ctx.translate(x, y);
    const ink = '#1e293b';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 36, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 2.6;
    ctx.strokeStyle = ink;

    if (kind === 'eiffel') {
      // Eiffel Tower (Paris)
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(-24, 8); ctx.quadraticCurveTo(-8, -24, -4, -68);
      ctx.lineTo(4, -68); ctx.quadraticCurveTo(8, -24, 24, 8);
      ctx.lineTo(13, 8); ctx.quadraticCurveTo(0, -14, -13, 8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Platforms
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-16, -20, 32, 6); ctx.strokeRect(-16, -20, 32, 6);
      ctx.fillRect(-10, -42, 20, 5); ctx.strokeRect(-10, -42, 20, 5);
      // Antenna
      ctx.beginPath(); ctx.moveTo(0, -68); ctx.lineTo(0, -82); ctx.stroke();
    } else if (kind === 'bigben') {
      // Big Ben (London)
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-13, -52, 26, 60); ctx.strokeRect(-13, -52, 26, 60);
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(-16, -52); ctx.lineTo(0, -80); ctx.lineTo(16, -52); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.arc(0, -36, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(0, -42); ctx.moveTo(0, -36); ctx.lineTo(5, -36); ctx.stroke();
    } else if (kind === 'colosseum') {
      // Colosseum (Rome)
      ctx.fillStyle = '#e7d3a8';
      ctx.beginPath();
      ctx.roundRect(-34, -30, 68, 38, [12, 12, 4, 4]);
      ctx.fill(); ctx.stroke();
      // Broken upper right rim
      ctx.fillStyle = '#d6bc8b';
      ctx.fillRect(-34, -40, 42, 12); ctx.strokeRect(-34, -40, 42, 12);
      // Roman arches
      ctx.fillStyle = '#78350f';
      for (const ay of [-22, -6]) {
        for (let ax = -26; ax <= 26; ax += 13) {
          ctx.beginPath();
          ctx.arc(ax, ay, 4.2, Math.PI, 0);
          ctx.lineTo(ax + 4.2, ay + 6); ctx.lineTo(ax - 4.2, ay + 6); ctx.closePath();
          ctx.fill();
        }
      }
    } else if (kind === 'basil') {
      // St. Basil's Cathedral (Moscow)
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-26, -24, 52, 32); ctx.strokeRect(-26, -24, 52, 32);
      const domes = [[-18, -24, 12, '#ef4444'], [18, -24, 12, '#22c55e'], [0, -34, 16, '#3b82f6']];
      for (const [dx, dy, dr, col] of domes) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(dx, dy - dr * 2.1);
        ctx.bezierCurveTo(dx + dr, dy - dr, dx + dr, dy, dx, dy);
        ctx.bezierCurveTo(dx - dr, dy, dx - dr, dy - dr, dx, dy - dr * 2.1);
        ctx.fill(); ctx.stroke();
      }
    } else if (kind === 'parthenon') {
      // Parthenon (Athens)
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-34, 0, 68, 8); ctx.strokeRect(-34, 0, 68, 8);
      for (let px = -26; px <= 26; px += 13) {
        ctx.fillRect(px - 3, -28, 6, 28); ctx.strokeRect(px - 3, -28, 6, 28);
      }
      ctx.beginPath(); ctx.moveTo(-36, -28); ctx.lineTo(0, -48); ctx.lineTo(36, -28); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (kind === 'pyramid') {
      // Great Pyramids (Cairo)
      const tris = [[-22, 8, 26, 36, '#f59e0b'], [14, 8, 30, 48, '#fbbf24'], [30, 8, 18, 26, '#d97706']];
      for (const [px, py, hw, h, col] of tris) {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(px - hw, py); ctx.lineTo(px, py - h); ctx.lineTo(px + hw, py); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    } else if (kind === 'burj') {
      // Burj Khalifa (Dubai)
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(-16, 8); ctx.lineTo(-10, -24); ctx.lineTo(-6, -48); ctx.lineTo(-2, -74);
      ctx.lineTo(0, -88); ctx.lineTo(2, -74); ctx.lineTo(6, -48); ctx.lineTo(10, -24); ctx.lineTo(16, 8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === 'taj') {
      // Taj Mahal (India)
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-26, -22, 52, 30); ctx.strokeRect(-26, -22, 52, 30);
      // Central dome
      ctx.beginPath(); ctx.arc(0, -24, 17, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -41); ctx.lineTo(0, -50); ctx.stroke();
      // Minarets
      for (const mx of [-32, 32]) {
        ctx.fillRect(mx - 3, -34, 6, 42); ctx.strokeRect(mx - 3, -34, 6, 42);
      }
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.arc(0, 8, 8, Math.PI, 0); ctx.fill();
    } else if (kind === 'greatwall') {
      // Great Wall of China
      ctx.fillStyle = '#d6d3d1';
      ctx.beginPath();
      ctx.moveTo(-40, 8); ctx.quadraticCurveTo(-10, -14, 40, 4);
      ctx.lineTo(40, -12); ctx.quadraticCurveTo(-10, -30, -40, -8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      for (const tx of [-28, 22]) {
        ctx.fillStyle = '#a8a29e';
        ctx.fillRect(tx - 8, -32, 16, 22); ctx.strokeRect(tx - 8, -32, 16, 22);
      }
    } else if (kind === 'tokyo') {
      // Mt. Fuji + Tokyo Tower (Japan!)
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath(); ctx.moveTo(-42, 8); ctx.lineTo(-14, -36); ctx.lineTo(14, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(-24, -20); ctx.lineTo(-14, -36); ctx.lineTo(-4, -20); ctx.lineTo(-10, -16); ctx.lineTo(-14, -21); ctx.lineTo(-18, -16); ctx.closePath(); ctx.fill();
      // Tokyo Tower
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(4, 8); ctx.lineTo(16, -68); ctx.lineTo(28, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(10, -24, 12, 8); ctx.fillRect(12, -46, 8, 7);
      ctx.beginPath(); ctx.moveTo(16, -68); ctx.lineTo(16, -80); ctx.stroke();
    } else if (kind === 'mbs') {
      // Marina Bay Sands (Singapore)
      ctx.fillStyle = '#cbd5e1';
      for (const tx of [-20, 0, 20]) {
        ctx.fillRect(tx - 6, -44, 12, 52); ctx.strokeRect(tx - 6, -44, 12, 52);
      }
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.roundRect(-34, -52, 68, 10, 5); ctx.fill(); ctx.stroke();
    } else if (kind === 'opera') {
      // Sydney Opera House (Australia)
      ctx.fillStyle = '#f8fafc';
      const sails = [[-28, 8, -12, -38, 2, 8], [-10, 8, 8, -46, 22, 8], [10, 8, 24, -28, 36, 8]];
      for (const [x1, y1, cx, cy, x2, y2] of sails) {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    } else if (kind === 'christ') {
      // Christ the Redeemer (Rio)
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.moveTo(-26, 8); ctx.quadraticCurveTo(0, -34, 26, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-5, -60, 10, 38); ctx.strokeRect(-5, -60, 10, 38);
      ctx.fillRect(-26, -54, 52, 8); ctx.strokeRect(-26, -54, 52, 8);
      ctx.beginPath(); ctx.arc(0, -65, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (kind === 'mayan') {
      // Chichen Itza (Mexico)
      ctx.fillStyle = '#d6d3d1';
      for (let i = 0; i < 4; i++) {
        const w = 60 - i * 12;
        ctx.fillRect(-w / 2, -2 - i * 10, w, 10);
        ctx.strokeRect(-w / 2, -2 - i * 10, w, 10);
      }
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(-9, -46, 18, 12); ctx.strokeRect(-9, -46, 18, 12);
    } else if (kind === 'liberty') {
      // Statue of Liberty (New York)
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-14, -14, 28, 22); ctx.strokeRect(-14, -14, 28, 22);
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(-6, -52); ctx.lineTo(6, -52); ctx.lineTo(10, -14); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Raised torch arm
      ctx.beginPath(); ctx.moveTo(5, -48); ctx.lineTo(14, -72); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(14, -76, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Head
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath(); ctx.arc(0, -58, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (kind === 'goldengate') {
      // Golden Gate Bridge (California)
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-40, -6); ctx.lineTo(40, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-20, 8); ctx.lineTo(-20, -44); ctx.moveTo(20, 8); ctx.lineTo(20, -44); ctx.stroke();
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-40, -6); ctx.quadraticCurveTo(-30, -28, -20, -42); ctx.quadraticCurveTo(0, -10, 20, -42); ctx.quadraticCurveTo(30, -28, 40, -6); ctx.stroke();
    } else if (kind === 'cntower') {
      // CN Tower (Toronto)
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-3, -64); ctx.lineTo(3, -64); ctx.lineTo(8, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(0, -48, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(0, -82); ctx.stroke();
    } else if (kind === 'tablemtn') {
      // Table Mountain (Cape Town)
      ctx.fillStyle = '#78716c';
      ctx.beginPath(); ctx.moveTo(-38, 8); ctx.lineTo(-24, -28); ctx.lineTo(24, -28); ctx.lineTo(38, 8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.roundRect(-24, -33, 48, 7, 4); ctx.fill();
    }

    // Mini landmark caption pill
    if (label) {
      ctx.font = '900 13px "M PLUS Rounded 1c", system-ui, sans-serif';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-tw / 2, 12, tw, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 22);
    }

    ctx.restore();
  }

  let worldMapCache = null;
  function getWorldMapCache() {
    if (worldMapCache) return worldMapCache;
    const scale = 0.5; // 4800 x 2400 offscreen cache -> crisp 4K detail & 60fps on iPad!
    const off = document.createElement('canvas');
    off.width = Math.round(WORLD_W * scale);
    off.height = Math.round(WORLD_H * scale);
    const c = off.getContext('2d');
    c.scale(scale, scale);

    // Realistic Ocean Bathymetry Gradient
    const ocean = c.createLinearGradient(0, 0, 0, WORLD_H);
    ocean.addColorStop(0, '#0284c7');
    ocean.addColorStop(0.25, '#0ea5e9');
    ocean.addColorStop(0.55, '#38bdf8');
    ocean.addColorStop(0.85, '#0ea5e9');
    ocean.addColorStop(1, '#0369a1');
    c.fillStyle = ocean;
    c.fillRect(0, 0, WORLD_W, WORLD_H);

    // Map Latitude & Longitude Graticule
    c.save();
    c.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    c.lineWidth = 2;
    for (let lon = -150; lon <= 180; lon += 30) {
      const [gx] = window.PBWorldMap ? window.PBWorldMap.project(lon, 0) : [0, 0];
      c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, WORLD_H); c.stroke();
    }
    for (let lat = -60; lat <= 75; lat += 15) {
      const [, gy] = window.PBWorldMap ? window.PBWorldMap.project(0, lat) : [0, 0];
      c.save();
      if (lat === 0) {
        c.strokeStyle = 'rgba(254, 240, 138, 0.42)';
        c.setLineDash([14, 10]);
        c.lineWidth = 3;
      }
      c.beginPath(); c.moveTo(0, gy); c.lineTo(WORLD_W, gy); c.stroke();
      c.restore();
    }
    c.restore();

    // Draw Realistic Coastlines from PBWorldMap (soft coastal shadow pass first, then country fills)
    if (window.PBWorldMap && window.PBWorldMap.PROJECTED_LANDMASSES) {
      c.save();
      c.fillStyle = 'rgba(15, 23, 42, 0.18)';
      for (const lm of window.PBWorldMap.PROJECTED_LANDMASSES) {
        if (!lm.pts.length) continue;
        c.beginPath();
        lm.pts.forEach(([x, y], i) => { if (i === 0) c.moveTo(x, y + 9); else c.lineTo(x, y + 9); });
        c.closePath();
        c.fill();
      }
      c.restore();

      for (const lm of window.PBWorldMap.PROJECTED_LANDMASSES) {
        drawContinent(c, lm.pts, lm.fill, lm.stroke);
      }
    }

    // Continent & Ocean Labels (positioned via real lon/lat)
    if (window.PBWorldMap) {
      const P = window.PBWorldMap.project;
      c.save();
      c.font = '900 42px "M PLUS Rounded 1c", system-ui, sans-serif';
      c.textAlign = 'center';
      const labels = [
        ['NORTH AMERICA', ...P(-100, 48), 'rgba(20, 83, 45, 0.34)'],
        ['SOUTH AMERICA', ...P(-60, -16), 'rgba(20, 83, 45, 0.34)'],
        ['EUROPE', ...P(18, 56), 'rgba(20, 83, 45, 0.34)'],
        ['AFRICA', ...P(20, 8), 'rgba(146, 64, 14, 0.34)'],
        ['ASIA', ...P(95, 52), 'rgba(6, 78, 59, 0.34)'],
        ['AUSTRALIA', ...P(134, -26), 'rgba(154, 52, 18, 0.36)'],
        ['🌊 ATLANTIC OCEAN', ...P(-35, 22), 'rgba(255, 255, 255, 0.36)'],
        ['🌊 INDIAN OCEAN', ...P(78, -22), 'rgba(255, 255, 255, 0.36)'],
        ['🌊 PACIFIC OCEAN', ...P(-145, -10), 'rgba(255, 255, 255, 0.36)']
      ];
      for (const [text, lx, ly, col] of labels) {
        c.fillStyle = col;
        c.fillText(text, lx, ly);
      }
      c.restore();

      // 18 Iconic World Landmark Illustrations!
      const landmarks = [
        ['eiffel',     ...P(0.8, 46.2),    'エッフェル塔'],
        ['bigben',     ...P(-3.8, 53.6),   'ビッグ・ベン'],
        ['colosseum',  ...P(14.5, 40.2),   'コロッセオ'],
        ['basil',      ...P(44.5, 58.5),   '聖ワシリイ大聖堂'],
        ['parthenon',  ...P(22.5, 36.8),   'パルテノン神殿'],
        ['pyramid',    ...P(26.2, 27.5),   'ピラミッド'],
        ['burj',       ...P(57.8, 22.8),   'ブルジュ・ハリファ'],
        ['taj',        ...P(81.5, 25.2),   'タージ・マハル'],
        ['greatwall',  ...P(114.5, 41.2),  '万里の長城'],
        ['tokyo',      ...P(135.8, 36.5),  '富士山＆東京タワー'],
        ['mbs',        ...P(106.8, 0.8),   'マリーナベイ'],
        ['opera',      ...P(146.5, -31.0), 'オペラハウス'],
        ['christ',     ...P(-46.8, -20.5), 'キリスト像'],
        ['mayan',      ...P(-89.5, 20.8),  'マヤ神殿'],
        ['liberty',    ...P(-70.5, 42.2),  '自由の女神'],
        ['goldengate', ...P(-123.5, 38.2), 'ゴールデンゲート'],
        ['cntower',    ...P(-82.5, 46.8),  'CNタワー'],
        ['tablemtn',   ...P(21.5, -31.2),  'テーブルマウンテン']
      ];
      for (const [kind, lx, ly, lbl] of landmarks) {
        drawLandmarkIllustration(c, kind, lx, ly, lbl);
      }
    }

    worldMapCache = off;
    return off;
  }

  function drawBoardBackground(ctx, t) {
    // Ocean backdrop outside world bounds
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(-500, -500, WORLD_W + 1000, WORLD_H + 1000);

    // Blit pre-rendered realistic world map + 18 landmarks at 60fps!
    const cache = getWorldMapCache();
    ctx.drawImage(cache, 0, 0, WORLD_W, WORLD_H);

    // Subtle Animated Ocean Waves
    ctx.save();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.25)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 50; i++) {
      const wx = ((i * 317 + Math.sin(t * 0.7 + i) * 18) % WORLD_W);
      const wy = ((i * 229) % WORLD_H);
      ctx.beginPath();
      ctx.arc(wx, wy, 15, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCityPlate(ctx, x, y, text, isTown = false) {
    ctx.save();
    ctx.font = `900 ${isTown ? 15 : 13}px "M PLUS Rounded 1c", system-ui, sans-serif`;
    const padX = 10;
    const tw = ctx.measureText(text).width + padX * 2;
    const th = isTown ? 26 : 22;
    const rx = x - tw / 2;
    const ry = y;

    ctx.fillStyle = isTown ? '#fff7ed' : 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = isTown ? '#ea580c' : '#1e3a8a';
    ctx.lineWidth = isTown ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.roundRect(rx, ry, tw, th, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isTown ? '#9a3412' : '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, ry + th / 2 + 1);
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
      const targetZoom = Math.min(w / (WORLD_W + 240), h / (WORLD_H + 240));
      cam.zoom += (targetZoom - cam.zoom) * 0.12;
      cam.x += (WORLD_W / 2 - cam.x) * 0.12;
      cam.y += (WORLD_H / 2 - cam.y) * 0.12;
    } else if (!cam.manualPan && activeVp) {
      const idealZoom = Math.max(0.85, Math.min(1.15, (w / dpr) / 960)) * dpr * cam.userZoomScale;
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

    // 1. Draw Momotetsu-style tracks / sea routes / air routes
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
          boardCtx.lineWidth = 14;
          boardCtx.strokeStyle = 'rgba(30, 58, 138, 0.55)';
          boardCtx.stroke();
          boardCtx.lineWidth = 3.5;
          boardCtx.setLineDash([10, 9]);
          boardCtx.strokeStyle = '#bae6fd';
          boardCtx.stroke();
        } else if (travel === 'air') {
          boardCtx.lineWidth = 10;
          boardCtx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          boardCtx.stroke();
          boardCtx.lineWidth = 3.5;
          boardCtx.setLineDash([6, 10]);
          boardCtx.strokeStyle = '#fef08a';
          boardCtx.stroke();
        } else {
          // Classic railway-like border
          boardCtx.lineWidth = 15;
          boardCtx.strokeStyle = '#475569';
          boardCtx.stroke();
          boardCtx.lineWidth = 9;
          boardCtx.strokeStyle = '#f8fafc';
          boardCtx.stroke();
          boardCtx.lineWidth = 3;
          boardCtx.setLineDash([8, 8]);
          boardCtx.strokeStyle = '#64748b';
          boardCtx.stroke();
        }

        // Periodic 🚢 / ✈️ badge on sea/air segments
        if ((travel === 'sea' || travel === 'air') && node.id % 2 === 0) {
          const mx = (node.x + nextNode.x) / 2;
          const my = (node.y + nextNode.y) / 2;
          boardCtx.setLineDash([]);
          boardCtx.font = '18px sans-serif';
          boardCtx.textAlign = 'center';
          boardCtx.textBaseline = 'middle';
          boardCtx.fillText(travel === 'sea' ? '🚢' : '✈️', mx, my - 13);
        }
        boardCtx.restore();
      }
    }

    // 2. Draw tiles & Momotetsu-style City Station Plates
    for (const node of D.BOARD) {
      const meta = D.NODE_META[node.type] || D.NODE_META.good;
      const isBig = node.type === 'town' || node.type === 'boss' || node.type === 'start';
      const isCity = !!node.city;
      const r = isBig ? 34 : (isCity ? 25 : 20);

      boardCtx.save();
      boardCtx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      boardCtx.beginPath();
      boardCtx.arc(node.x, node.y + 4, r, 0, Math.PI * 2);
      boardCtx.fill();

      boardCtx.fillStyle = meta.color;
      boardCtx.beginPath();
      boardCtx.arc(node.x, node.y, r, 0, Math.PI * 2);
      boardCtx.fill();

      boardCtx.lineWidth = isBig ? 5 : 3;
      boardCtx.strokeStyle = '#ffffff';
      boardCtx.stroke();

      if (node.type === 'boss') {
        const pulse = 1 + Math.sin(t * 4) * 0.12;
        boardCtx.strokeStyle = 'rgba(239, 68, 68, 0.78)';
        boardCtx.lineWidth = 4;
        boardCtx.beginPath();
        boardCtx.arc(node.x, node.y, r * pulse + 9, 0, Math.PI * 2);
        boardCtx.stroke();
      }

      boardCtx.font = `${isBig ? 26 : 16}px sans-serif`;
      boardCtx.textAlign = 'center';
      boardCtx.textBaseline = 'middle';
      boardCtx.fillText(meta.icon, node.x, node.y + 1);
      boardCtx.restore();

      // Draw city station plate!
      if (node.city) {
        drawCityPlate(boardCtx, node.x, node.y + r + 6, node.type === 'town' ? `★ ${node.city}` : node.city, isBig);
      }
    }

    // 3. Draw players & their WALKING companion parade!
    for (const p of state.players) {
      const vp = visPlayers[p.pid];
      if (!vp) continue;
      const isActive = p.pid === state.activePid;
      const pColor = PLAYER_COLORS[p.pid % PLAYER_COLORS.length];

      for (let i = p.companions.length - 1; i >= 0; i--) {
        const comp = D.getCompanion(p.companions[i]);
        if (!comp) continue;
        const trailIdx = Math.min(vp.trailPts.length - 1, (i + 1) * 7);
        const pt = vp.trailPts[trailIdx] || { x: vp.x - (i + 1) * 24, y: vp.y + 8 };
        R.drawBall(boardCtx, pt.x, pt.y - 6, 14, comp.ballId, {
          mood: vp.moving ? 'happy' : 'normal',
          time: t + i * 0.45,
          moving: vp.moving,
          hopFreq: 11
        });
      }

      if (isActive) {
        boardCtx.save();
        boardCtx.strokeStyle = pColor;
        boardCtx.lineWidth = 4;
        boardCtx.beginPath();
        boardCtx.ellipse(vp.x, vp.y + 14, 28 + Math.sin(t * 6) * 3, 11, 0, 0, Math.PI * 2);
        boardCtx.stroke();
        boardCtx.restore();
      }

      const country = D.getCountry(p.countryId);
      R.drawBall(boardCtx, vp.x, vp.y - 12, 23, country.ballId, {
        mood: p.skipTurns > 0 ? 'hurt' : (vp.moving ? 'happy' : 'normal'),
        time: t + p.pid * 0.7,
        moving: vp.moving,
        label: `${p.pid + 1}P ${p.name}`,
        labelColor: pColor
      });
    }

    boardCtx.restore();
  }

  // ==================== ANIMATED FINAL BOSS BATTLE ====================
  function playBattleQueue(events, onStepStart, onAllDone) {
    battleQueue = [...(events || [])];
    battleOnStepStart = onStepStart || null;
    battleQueueOnDone = onAllDone || null;
    if (!activeAnim) startNextBattleAnim();
  }

  function isBattleAnimating() {
    return !!activeAnim || battleQueue.length > 0;
  }

  function startNextBattleAnim() {
    if (battleQueue.length === 0) {
      activeAnim = null;
      const done = battleQueueOnDone;
      battleQueueOnDone = null;
      if (done) done();
      return;
    }
    const ev = battleQueue.shift();
    const duration = ev.kind === 'unite' ? 1.45 : (ev.kind === 'boss_aoe' ? 1.05 : 0.85);
    activeAnim = { ev, startTime: performance.now() * 0.001, duration, hitFired: false };
    if (battleOnStepStart) battleOnStepStart(ev);
  }

  function spawnBurst(x, y, color, count = 20) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 7.0;
      battleParticles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        color,
        size: 4 + Math.random() * 6,
        life: 0.7,
        maxLife: 0.7
      });
    }
  }

  function spawnPopup(x, y, text, color = '#fde047', size = 28) {
    battlePopups.push({ x, y, text, color, size, life: 1.25, maxLife: 1.25 });
  }

  function getBattlePositions(state, w, h) {
    const bossPos = { x: w * 0.77, y: h * 0.52, r: Math.min(w, h) * 0.17 };
    const playersPos = [];
    const count = state.players.length;
    const startY = h * 0.28;
    const spanY = h * 0.52;
    const pr = Math.min(w, h) * 0.064;

    for (let i = 0; i < count; i++) {
      const p = state.players[i];
      const py = count === 1 ? h * 0.54 : startY + (i / (count - 1)) * spanY;
      const px = w * 0.29;
      const comps = [];
      for (let ci = 0; ci < p.companions.length; ci++) {
        const col = ci % 5;
        const row = Math.floor(ci / 5);
        comps.push({
          x: px - (col + 1) * pr * 1.08,
          y: py + (row === 0 ? (col % 2 === 0 ? 5 : -5) : (row * pr * 0.95)),
          r: pr * 0.54
        });
      }
      playersPos.push({ pid: p.pid, x: px, y: py, r: pr, comps });
    }
    return { bossPos, playersPos };
  }

  function renderBattle(state, t) {
    if (!battleCtx || !state.battle) return;
    const b = state.battle;
    const w = battleCanvas.width;
    const h = battleCanvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const { bossPos, playersPos } = getBattlePositions(state, w, h);

    // Advance active animation
    let animProg = 0;
    let ev = null;
    if (activeAnim) {
      ev = activeAnim.ev;
      animProg = (t - activeAnim.startTime) / activeAnim.duration;
      if (animProg >= 0.48 && !activeAnim.hitFired) {
        activeAnim.hitFired = true;
        // Fire impact FX!
        if (ev.kind === 'ram' || ev.kind === 'projectile') {
          bossHitFlash = 1.0;
          battleShake = ev.isCrit ? 18 : 11;
          spawnBurst(bossPos.x, bossPos.y, ev.isCrit ? '#fde047' : '#fb923c', ev.isCrit ? 28 : 16);
          spawnPopup(bossPos.x, bossPos.y - bossPos.r, `${ev.isCrit ? '💥' : ''}-${ev.dmg}`, ev.isCrit ? '#fde047' : '#ffffff', ev.isCrit ? 36 : 28);
        } else if (ev.kind === 'unite') {
          bossHitFlash = 1.4;
          battleShake = 26;
          spawnBurst(bossPos.x, bossPos.y, '#38bdf8', 22);
          spawnBurst(bossPos.x, bossPos.y, '#fde047', 22);
          spawnPopup(bossPos.x, bossPos.y - bossPos.r, `🌟 -${ev.dmg}!!`, '#fde047', 42);
        } else if (ev.kind === 'heal') {
          if (ev.targetPid === 'all') {
            for (const pp of playersPos) {
              spawnBurst(pp.x, pp.y, '#4ade80', 10);
              spawnPopup(pp.x, pp.y - pp.r, `+${ev.heal}`, '#4ade80', 24);
            }
          } else {
            const tp = playersPos[ev.targetPid];
            if (tp) {
              spawnBurst(tp.x, tp.y, '#4ade80', 14);
              spawnPopup(tp.x, tp.y - tp.r, `+${ev.heal}`, '#4ade80', 26);
            }
          }
        } else if (ev.kind === 'buff') {
          for (const pp of playersPos) spawnBurst(pp.x, pp.y, '#38bdf8', 8);
        } else if (ev.kind === 'boss_ram' || ev.kind === 'boss_projectile') {
          const tp = playersPos[ev.targetPid];
          if (tp) {
            playerHitFlashes[ev.targetPid] = 1.0;
            battleShake = 15;
            spawnBurst(tp.x, tp.y, '#ef4444', 20);
            spawnPopup(tp.x, tp.y - tp.r, `-${ev.dmg}`, '#f87171', 30);
          }
        } else if (ev.kind === 'boss_aoe') {
          battleShake = 20;
          for (const hit of (ev.hits || [])) {
            const tp = playersPos[hit.pid];
            if (tp) {
              playerHitFlashes[hit.pid] = 1.0;
              spawnBurst(tp.x, tp.y, '#f43f5e', 16);
              spawnPopup(tp.x, tp.y - tp.r, `-${hit.dmg}`, '#f87171', 28);
            }
          }
        } else if (ev.kind === 'boss_buff') {
          spawnBurst(bossPos.x, bossPos.y, '#38bdf8', 20);
        }
      }
      if (animProg >= 1.0) {
        startNextBattleAnim();
        ev = activeAnim ? activeAnim.ev : null;
        animProg = 0;
      }
    }

    battleShake *= 0.86;
    bossHitFlash = Math.max(0, bossHitFlash - 0.055);
    for (const k of Object.keys(playerHitFlashes)) {
      playerHitFlashes[k] = Math.max(0, playerHitFlashes[k] - 0.06);
    }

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

    // Arena floor
    battleCtx.fillStyle = 'rgba(99, 102, 241, 0.25)';
    battleCtx.beginPath();
    battleCtx.ellipse(w * 0.5, h * 0.84, w * 0.46, h * 0.16, 0, 0, Math.PI * 2);
    battleCtx.fill();
    battleCtx.strokeStyle = 'rgba(165, 180, 252, 0.5)';
    battleCtx.lineWidth = 3;
    battleCtx.stroke();

    // Compute dynamic animation offsets (Ram dashes!)
    let bossDrawX = bossPos.x;
    let bossDrawY = bossPos.y;
    if (ev && ev.kind === 'boss_ram') {
      const tp = playersPos[ev.targetPid];
      if (tp) {
        const dash = animProg < 0.5 ? (animProg / 0.5) : (1 - (animProg - 0.5) / 0.5);
        const ease = Math.sin(dash * Math.PI * 0.5);
        bossDrawX = bossPos.x + (tp.x + bossPos.r * 0.9 - bossPos.x) * ease;
        bossDrawY = bossPos.y + (tp.y - bossPos.y) * ease;
      }
    }

    // Draw Unite Beam
    if (ev && ev.kind === 'unite' && animProg > 0.25 && animProg < 0.9) {
      const intensity = Math.sin(((animProg - 0.25) / 0.65) * Math.PI);
      battleCtx.save();
      battleCtx.globalAlpha = Math.min(0.95, intensity + 0.2);
      const beamGrad = battleCtx.createLinearGradient(w * 0.22, 0, bossPos.x, 0);
      beamGrad.addColorStop(0, '#38bdf8');
      beamGrad.addColorStop(0.5, '#fde047');
      beamGrad.addColorStop(1, '#f43f5e');
      battleCtx.fillStyle = beamGrad;
      battleCtx.fillRect(w * 0.24, bossPos.y - h * 0.14 * intensity, bossPos.x - w * 0.24, h * 0.28 * intensity);
      battleCtx.restore();
    }

    // Draw Final Boss
    const bossMood = b.bossHp <= 0 ? 'dead' : (bossHitFlash > 0.15 ? 'hurt' : 'normal');
    R.drawBall(battleCtx, bossDrawX, bossDrawY, bossPos.r, b.bossBallId, {
      mood: bossMood,
      lookX: -0.6,
      time: t,
      moving: b.bossHp > 0,
      hopFreq: 4,
      hitFlash: bossHitFlash
    });

    if (b.bossShieldTurns > 0) {
      battleCtx.save();
      battleCtx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      battleCtx.lineWidth = 6;
      battleCtx.beginPath();
      battleCtx.arc(bossDrawX, bossDrawY, bossPos.r * 1.25, 0, Math.PI * 2);
      battleCtx.stroke();
      battleCtx.restore();
    }

    // Draw Players & Companions (with individual ram dash offsets!)
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      const pp = playersPos[i];
      const isActing = b.actingPid === p.pid && !b.winner && !activeAnim;

      // Companions
      for (let ci = 0; ci < p.companions.length; ci++) {
        const comp = D.getCompanion(p.companions[ci]);
        if (!comp) continue;
        let cx = pp.comps[ci].x;
        let cy = pp.comps[ci].y;
        const isCompRam = ev && ev.kind === 'ram' && ev.actorType === 'companion' && ev.actorPid === p.pid && ev.compIdx === ci;
        if (isCompRam) {
          const dash = animProg < 0.5 ? (animProg / 0.5) : (1 - (animProg - 0.5) / 0.5);
          const ease = Math.sin(dash * Math.PI * 0.5);
          cx += (bossPos.x - bossPos.r * 0.9 - cx) * ease;
          cy += (bossPos.y - cy) * ease;
        }
        R.drawBall(battleCtx, cx, cy, pp.comps[ci].r, comp.ballId, {
          mood: p.hp <= 0 ? 'dead' : (isCompRam ? 'happy' : 'normal'),
          lookX: 0.7,
          time: t + ci * 0.4,
          moving: (isActing || isCompRam) && p.hp > 0
        });
      }

      // Main player
      let px = pp.x + (isActing ? w * 0.04 : 0);
      let py = pp.y;
      const isPlayerRam = ev && ev.kind === 'ram' && ev.actorType === 'player' && ev.actorPid === p.pid;
      if (isPlayerRam) {
        const dash = animProg < 0.5 ? (animProg / 0.5) : (1 - (animProg - 0.5) / 0.5);
        const ease = Math.sin(dash * Math.PI * 0.5);
        px += (bossPos.x - bossPos.r * 0.9 - px) * ease;
        py += (bossPos.y - py) * ease;
      }

      if (isActing) {
        battleCtx.save();
        battleCtx.strokeStyle = '#fde047';
        battleCtx.lineWidth = 4 * dpr * 0.7;
        battleCtx.beginPath();
        battleCtx.ellipse(px, py + pp.r * 0.82, pp.r * 1.35, pp.r * 0.45, 0, 0, Math.PI * 2);
        battleCtx.stroke();
        battleCtx.restore();
      }

      const country = D.getCountry(p.countryId);
      const pFlash = playerHitFlashes[p.pid] || 0;
      R.drawBall(battleCtx, px, py, pp.r, country.ballId, {
        mood: p.hp <= 0 ? 'dead' : (pFlash > 0.2 ? 'hurt' : (p.buffs.guarding ? 'happy' : 'normal')),
        lookX: 0.8,
        time: t + i * 0.5,
        moving: (isActing || isPlayerRam) && p.hp > 0,
        ghost: p.hp <= 0,
        hitFlash: pFlash,
        label: `${p.pid + 1}P ${p.name}`,
        labelColor: PLAYER_COLORS[p.pid % PLAYER_COLORS.length]
      });
    }

    // Draw Dramatic Attack / Skill / Heal / Buff FX!
    if (ev) {
      // 1. Flying projectiles (0..0.52)
      if (animProg < 0.55) {
        const pT = Math.min(1, animProg / 0.48);
        if (ev.kind === 'projectile') {
          const sp = playersPos[ev.actorPid];
          if (sp) {
            const fx = sp.x + (bossPos.x - sp.x) * pT;
            const fy = sp.y + (bossPos.y - sp.y) * pT - Math.sin(pT * Math.PI) * 85;
            battleCtx.save();
            // Energy glow trail
            const g = battleCtx.createRadialGradient(fx, fy, 4, fx, fy, 34);
            g.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
            g.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
            g.addColorStop(1, 'rgba(249, 115, 22, 0)');
            battleCtx.fillStyle = g;
            battleCtx.beginPath();
            battleCtx.arc(fx, fy, 34, 0, Math.PI * 2);
            battleCtx.fill();

            battleCtx.font = `${Math.round(42 * dpr * 0.75)}px sans-serif`;
            battleCtx.textAlign = 'center';
            battleCtx.textBaseline = 'middle';
            battleCtx.fillText(ev.icon || '💥', fx, fy);
            battleCtx.restore();
          }
        } else if (ev.kind === 'boss_projectile') {
          const tp = playersPos[ev.targetPid];
          if (tp) {
            const fx = bossPos.x + (tp.x - bossPos.x) * pT;
            const fy = bossPos.y + (tp.y - bossPos.y) * pT;
            battleCtx.save();
            battleCtx.strokeStyle = '#ef4444';
            battleCtx.lineWidth = 18;
            battleCtx.lineCap = 'round';
            battleCtx.beginPath();
            battleCtx.moveTo(bossPos.x - bossPos.r * 0.4, bossPos.y);
            battleCtx.lineTo(fx, fy);
            battleCtx.stroke();
            battleCtx.strokeStyle = '#fef08a';
            battleCtx.lineWidth = 6;
            battleCtx.stroke();
            battleCtx.restore();
          }
        } else if (ev.kind === 'boss_aoe') {
          for (const hit of (ev.hits || [])) {
            const tp = playersPos[hit.pid];
            if (!tp) continue;
            const sx = tp.x + 150;
            const sy = tp.y - 210;
            const fx = sx + (tp.x - sx) * pT;
            const fy = sy + (tp.y - sy) * pT;
            battleCtx.save();
            battleCtx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
            battleCtx.lineWidth = 8;
            battleCtx.beginPath();
            battleCtx.moveTo(sx, sy);
            battleCtx.lineTo(fx, fy);
            battleCtx.stroke();
            battleCtx.font = `${Math.round(38 * dpr * 0.75)}px sans-serif`;
            battleCtx.textAlign = 'center';
            battleCtx.textBaseline = 'middle';
            battleCtx.fillText(ev.icon || '☄️', fx, fy);
            battleCtx.restore();
          }
        }
      }

      // 2. Impact Shockwave & Slash Cross (0.45..0.92)
      if (animProg >= 0.44 && animProg <= 0.94) {
        const iT = (animProg - 0.44) / 0.50;
        if (ev.kind === 'ram' || ev.kind === 'projectile') {
          battleCtx.save();
          battleCtx.globalAlpha = Math.max(0, 1 - iT);
          // Expanding shockwave ring
          battleCtx.strokeStyle = ev.isCrit ? '#fde047' : '#ffffff';
          battleCtx.lineWidth = 8 * (1 - iT) + 2;
          battleCtx.beginPath();
          battleCtx.arc(bossPos.x, bossPos.y, bossPos.r * (0.5 + iT * 1.35), 0, Math.PI * 2);
          battleCtx.stroke();
          // Cross slash lines
          const sl = bossPos.r * 1.15;
          battleCtx.strokeStyle = '#fef08a';
          battleCtx.lineWidth = 7;
          battleCtx.beginPath();
          battleCtx.moveTo(bossPos.x - sl, bossPos.y - sl * 0.7);
          battleCtx.lineTo(bossPos.x + sl, bossPos.y + sl * 0.7);
          battleCtx.moveTo(bossPos.x + sl, bossPos.y - sl * 0.7);
          battleCtx.lineTo(bossPos.x - sl, bossPos.y + sl * 0.7);
          battleCtx.stroke();
          battleCtx.restore();
        } else if (ev.kind === 'boss_ram' || ev.kind === 'boss_projectile') {
          const tp = playersPos[ev.targetPid];
          if (tp) {
            battleCtx.save();
            battleCtx.globalAlpha = Math.max(0, 1 - iT);
            battleCtx.strokeStyle = '#ef4444';
            battleCtx.lineWidth = 7 * (1 - iT) + 2;
            battleCtx.beginPath();
            battleCtx.arc(tp.x, tp.y, tp.r * (0.6 + iT * 1.6), 0, Math.PI * 2);
            battleCtx.stroke();
            battleCtx.restore();
          }
        }
      }

      // 3. Heal Light Pillars (0.15..0.95)
      if (ev.kind === 'heal' && animProg > 0.15) {
        const hT = Math.sin(Math.min(1, (animProg - 0.15) / 0.8) * Math.PI);
        const targets = ev.targetPid === 'all' ? playersPos : [playersPos[ev.targetPid]].filter(Boolean);
        for (const tp of targets) {
          battleCtx.save();
          battleCtx.globalAlpha = hT * 0.55;
          const hg = battleCtx.createLinearGradient(0, tp.y - tp.r * 2.5, 0, tp.y + tp.r);
          hg.addColorStop(0, 'rgba(74, 222, 128, 0)');
          hg.addColorStop(0.5, 'rgba(74, 222, 128, 0.85)');
          hg.addColorStop(1, 'rgba(134, 239, 172, 0.2)');
          battleCtx.fillStyle = hg;
          battleCtx.fillRect(tp.x - tp.r * 0.85, tp.y - tp.r * 2.4, tp.r * 1.7, tp.r * 3.4);
          battleCtx.restore();
        }
      }

      // 4. Buff Shield Rings (0.15..0.95)
      if ((ev.kind === 'buff' || ev.kind === 'boss_buff') && animProg > 0.15) {
        const bT = Math.min(1, (animProg - 0.15) / 0.8);
        const targets = ev.kind === 'boss_buff' ? [bossPos] : playersPos;
        for (const tp of targets) {
          battleCtx.save();
          battleCtx.globalAlpha = Math.max(0, 1 - bT);
          battleCtx.strokeStyle = '#38bdf8';
          battleCtx.lineWidth = 6;
          battleCtx.beginPath();
          battleCtx.arc(tp.x, tp.y, tp.r * (0.9 + bT * 0.85), 0, Math.PI * 2);
          battleCtx.stroke();
          battleCtx.restore();
        }
      }
    }

    // Draw Particles
    for (let i = battleParticles.length - 1; i >= 0; i--) {
      const pt = battleParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.18;
      pt.life -= 0.018;
      if (pt.life <= 0) { battleParticles.splice(i, 1); continue; }
      battleCtx.save();
      battleCtx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      battleCtx.fillStyle = pt.color;
      battleCtx.beginPath();
      battleCtx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      battleCtx.fill();
      battleCtx.restore();
    }

    // Draw Damage / Heal Popups
    for (let i = battlePopups.length - 1; i >= 0; i--) {
      const pop = battlePopups[i];
      pop.y -= 1.2;
      pop.life -= 0.018;
      if (pop.life <= 0) { battlePopups.splice(i, 1); continue; }
      battleCtx.save();
      battleCtx.globalAlpha = Math.min(1, pop.life * 2);
      battleCtx.font = `900 ${pop.size}px "M PLUS Rounded 1c", sans-serif`;
      battleCtx.textAlign = 'center';
      battleCtx.lineWidth = 6;
      battleCtx.strokeStyle = '#0f172a';
      battleCtx.strokeText(pop.text, pop.x, pop.y);
      battleCtx.fillStyle = pop.color;
      battleCtx.fillText(pop.text, pop.x, pop.y);
      battleCtx.restore();
    }

    // Draw Active Action Banner at Top of Battle Canvas
    if (ev && ev.label) {
      battleCtx.save();
      const bw = Math.min(w * 0.78, 520 * dpr * 0.7);
      const bh = 36 * dpr * 0.7;
      const bx = (w - bw) / 2;
      const by = 12 * dpr * 0.7;
      battleCtx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      battleCtx.strokeStyle = '#fde047';
      battleCtx.lineWidth = 3;
      battleCtx.beginPath();
      battleCtx.roundRect(bx, by, bw, bh, 12);
      battleCtx.fill();
      battleCtx.stroke();

      battleCtx.font = `900 ${Math.round(16 * dpr * 0.75)}px "M PLUS Rounded 1c", sans-serif`;
      battleCtx.fillStyle = '#ffffff';
      battleCtx.textAlign = 'center';
      battleCtx.textBaseline = 'middle';
      battleCtx.fillText(ev.label, w / 2, by + bh / 2 + 1);
      battleCtx.restore();
    }

    battleCtx.restore();
  }

  return {
    init,
    resetVisuals,
    resize,
    focusActivePlayer,
    toggleOverview,
    zoomBy,
    addFloatText,
    playBattleQueue,
    isBattleAnimating,
    PLAYER_COLORS
  };
})();
