// Main UI Controller & Host-Authoritative Multiplayer Sync for Polandball Life Game
(() => {
  const D = window.PBLifeData;
  const L = window.PBLifeLogic;
  const V = window.PBLifeView;
  const R = window.PBRenderer;
  const Net = window.PBLifeNet;
  const Sfx = window.PBAudio;

  // Lobby state (synced from Host to Guests)
  let lobbyMode = null; // 'solo' (same-device 1-4P + CPU) | 'host' | 'guest'
  let myPid = 0;
  let editingPid = 0; // Which slot's country is currently being edited in same-device mode
  let lobbySlots = []; // [{ pid, name, countryId, isCpu, connected }]
  let selectedBossId = 'random';

  // Active Game State
  let gameState = null;
  let currentShopTab = 'companion';
  let stepTimer = null;
  let cpuTimer = null;
  let lastRenderedScreen = 'lobby';

  const $ = (id) => document.getElementById(id);

  function showScreen(name) {
    for (const s of ['lobby', 'board', 'battle', 'result']) {
      $('screen-' + s).classList.toggle('active', s === name);
    }
    lastRenderedScreen = name;
    if (name === 'board' || name === 'battle') {
      setTimeout(() => V.resize(), 40);
    }
  }

  function initHeroBalls() {
    const wrap = $('hero-balls');
    wrap.innerHTML = '';
    for (const id of ['poland', 'japan', 'usa', 'germany']) {
      const cv = document.createElement('canvas');
      cv.width = 96;
      cv.height = 96;
      R.renderBallToCanvas(cv, id, 'happy', 0.2);
      wrap.appendChild(cv);
    }
  }

  function renderCountryGrid() {
    const grid = $('country-grid');
    grid.innerHTML = '';
    const targetPid = lobbyMode === 'solo' ? editingPid : myPid;
    const mySlot = lobbySlots.find(s => s.pid === targetPid) || lobbySlots[0];
    const chosenId = mySlot ? mySlot.countryId : 'poland';

    for (const c of D.COUNTRIES) {
      const card = document.createElement('div');
      card.className = 'country-card' + (c.id === chosenId ? ' selected' : '');
      const cv = document.createElement('canvas');
      cv.width = 88;
      cv.height = 88;
      R.renderBallToCanvas(cv, c.ballId, 'normal', 0);

      card.innerHTML = `
        <strong>${c.flag} ${c.name}</strong>
        <small>HP:${c.maxHp} ATK:${c.atk} 💰${c.gold}G</small>
        <small><b>${c.passiveName}</b>: ${c.passiveDesc}</small>
      `;
      card.prepend(cv);
      card.addEventListener('click', () => {
        Sfx.click();
        if (lobbyMode === 'guest') {
          Net.sendToHost({ type: 'pick_country', countryId: c.id });
        } else {
          const slot = lobbySlots.find(s => s.pid === targetPid);
          if (slot) slot.countryId = c.id;
          broadcastLobby();
          renderLobbyRoom();
        }
      });
      grid.appendChild(card);
    }
  }

  function renderLobbyRoom() {
    const isHostSide = lobbyMode === 'solo' || lobbyMode === 'host';
    $('btn-add-human').classList.toggle('hidden', lobbyMode !== 'solo' || lobbySlots.length >= 4);
    $('btn-add-cpu').classList.toggle('hidden', !isHostSide || lobbySlots.length >= 4);
    $('btn-start-game').classList.toggle('hidden', !isHostSide);
    $('boss-select-wrap').classList.toggle('hidden', !isHostSide);

    if (lobbyMode === 'solo' && !lobbySlots.some(s => s.pid === editingPid)) {
      editingPid = 0;
    }

    const list = $('lobby-slots');
    list.innerHTML = '';
    for (const s of lobbySlots) {
      const c = D.getCountry(s.countryId);
      const div = document.createElement('div');
      const isSelected = lobbyMode === 'solo' ? (s.pid === editingPid) : (s.pid === myPid);
      div.className = 'slot-card' + (isSelected ? ' me' : '');
      if (lobbyMode === 'solo') div.style.cursor = 'pointer';
      const cv = document.createElement('canvas');
      cv.width = 76;
      cv.height = 76;
      R.renderBallToCanvas(cv, c.ballId, 'happy', 0);

      const badge = s.isCpu ? '🤖 CPU' : (lobbyMode === 'solo' ? '👤 プレイヤー' : (s.pid === 0 ? '👑 ホスト' : '📱 接続済'));
      div.innerHTML = `
        <div class="slot-info">
          <div class="slot-name">${s.pid + 1}P: ${escapeHtml(s.name)} <small>(${badge})</small></div>
          <div class="slot-sub">${c.flag} ${c.name} — ${c.passiveName}</div>
        </div>
      `;
      div.prepend(cv);

      if (lobbyMode === 'solo') {
        div.addEventListener('click', (e) => {
          if (e.target.tagName === 'BUTTON') return;
          Sfx.click();
          editingPid = s.pid;
          renderLobbyRoom();
        });
      }

      if (isHostSide && (s.isCpu || (lobbyMode === 'solo' && s.pid > 0))) {
        const rmBtn = document.createElement('button');
        rmBtn.className = 'btn xs danger';
        rmBtn.textContent = '削除';
        rmBtn.addEventListener('click', () => {
          Sfx.click();
          lobbySlots = lobbySlots.filter(x => x.pid !== s.pid);
          reindexSlotsIfSolo();
          broadcastLobby();
          renderLobbyRoom();
        });
        div.appendChild(rmBtn);
      }
      list.appendChild(div);
    }
    renderCountryGrid();
  }

  function reindexSlotsIfSolo() {
    if (lobbyMode === 'solo') {
      lobbySlots.forEach((s, idx) => { s.pid = idx; });
    }
  }

  function broadcastLobby() {
    if (lobbyMode === 'host') {
      Net.broadcast({ type: 'lobby_sync', slots: lobbySlots, bossId: selectedBossId });
    }
  }

  function broadcastGameState(sfxName = null) {
    if (lobbyMode === 'host') {
      Net.broadcast({ type: 'state_sync', state: gameState, sfx: sfxName });
    }
    if (sfxName && Sfx[sfxName]) Sfx[sfxName]();
    renderGame();
    scheduleCpuIfNeeded();
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  // ==================== LOBBY FLOW ====================
  function enterSoloMode() {
    Sfx.click();
    lobbyMode = 'solo';
    myPid = 0;
    editingPid = 0;
    const myName = $('input-player-name').value.trim() || 'プレイヤー1';
    lobbySlots = [
      { pid: 0, name: myName, countryId: 'poland', isCpu: false, connected: true },
      { pid: 1, name: 'プレイヤー2', countryId: 'japan', isCpu: false, connected: true }
    ];
    $('lobby-entry').classList.add('hidden');
    $('lobby-room').classList.remove('hidden');
    $('room-invite-box').classList.add('hidden');
    $('room-status-text').textContent = '1台の端末で遊ぶモード：メンバーを選んで右から国を決められます（CPU追加もOK！）';
    renderLobbyRoom();
  }

  async function enterHostMode() {
    Sfx.click();
    lobbyMode = 'host';
    myPid = 0;
    const myName = $('input-player-name').value.trim() || 'ホスト1P';
    $('entry-status').textContent = 'ルームを作成中...';

    const res = await Net.hostRoom();
    lobbySlots = [
      { pid: 0, name: myName, countryId: 'poland', isCpu: false, connected: true }
    ];

    $('lobby-entry').classList.add('hidden');
    $('lobby-room').classList.remove('hidden');
    $('room-invite-box').classList.remove('hidden');
    $('display-room-code').textContent = res.roomCode;
    $('room-status-text').textContent = `ルーム ${res.roomCode} で待機中！友達を招待するかCPUを追加してスタート！`;

    // Generate QR Code
    const qrBox = $('room-qr');
    qrBox.innerHTML = '';
    const shareUrl = getShareUrl(res.roomCode);
    if (typeof window.QRCode !== 'undefined') {
      try {
        new window.QRCode(qrBox, { text: shareUrl, width: 120, height: 120 });
      } catch (_) {}
    }

    renderLobbyRoom();
  }

  async function enterJoinMode() {
    Sfx.click();
    const code = $('input-room-code').value.trim();
    if (!code) {
      $('entry-status').textContent = '4桁のルーム番号を入力してください！';
      return;
    }
    const myName = $('input-player-name').value.trim() || 'ゲスト';
    $('entry-status').textContent = `ルーム ${code} に接続中...`;

    try {
      const res = await Net.joinRoom(code, myName);
      lobbyMode = 'guest';
      myPid = res.pid;
      $('lobby-entry').classList.add('hidden');
      $('lobby-room').classList.remove('hidden');
      $('room-invite-box').classList.add('hidden');
      $('room-status-text').textContent = `ルーム ${code} に参加しました（あなたは ${myPid + 1}P）！ホストの開始を待機中...`;
      Net.sendToHost({ type: 'hello', name: myName });
    } catch (err) {
      $('entry-status').textContent = err.message || '接続に失敗しました';
    }
  }

  function getShareUrl(code) {
    const u = new URL(window.location.href);
    u.searchParams.set('room', code);
    return u.toString();
  }

  function addHumanSlot() {
    if (lobbyMode !== 'solo' || lobbySlots.length >= 4) return;
    Sfx.click();
    const usedIds = new Set(lobbySlots.map(s => s.countryId));
    const avail = D.COUNTRIES.find(c => !usedIds.has(c.id)) || D.COUNTRIES[lobbySlots.length % D.COUNTRIES.length];
    let nextPid = 0;
    while (lobbySlots.some(s => s.pid === nextPid)) nextPid++;
    lobbySlots.push({
      pid: nextPid,
      name: `プレイヤー${nextPid + 1}`,
      countryId: avail.id,
      isCpu: false,
      connected: true
    });
    lobbySlots.sort((a, b) => a.pid - b.pid);
    editingPid = nextPid;
    renderLobbyRoom();
  }

  function addCpuSlot() {
    if (lobbySlots.length >= 4) return;
    Sfx.click();
    const usedIds = new Set(lobbySlots.map(s => s.countryId));
    const avail = D.COUNTRIES.find(c => !usedIds.has(c.id)) || D.COUNTRIES[lobbySlots.length % D.COUNTRIES.length];
    let nextPid = 0;
    while (lobbySlots.some(s => s.pid === nextPid)) nextPid++;
    lobbySlots.push({
      pid: nextPid,
      name: `CPU${avail.name}`,
      countryId: avail.id,
      isCpu: true,
      connected: true
    });
    lobbySlots.sort((a, b) => a.pid - b.pid);
    broadcastLobby();
    renderLobbyRoom();
  }

  function leaveRoom() {
    Sfx.click();
    clearTimers();
    Net.cleanup();
    gameState = null;
    lobbyMode = null;
    $('lobby-room').classList.add('hidden');
    $('lobby-entry').classList.remove('hidden');
    $('entry-status').textContent = '';
    showScreen('lobby');
  }

  function startGameFromLobby() {
    if (lobbyMode === 'guest') return;
    Sfx.goodEvent();
    const ordered = [...lobbySlots].sort((a, b) => a.pid - b.pid);
    // Map slot pids cleanly to 0..N-1 and notify guests of their mapped pid if needed
    const pidMap = {};
    ordered.forEach((s, idx) => { pidMap[s.pid] = idx; });
    myPid = pidMap[0] ?? 0;

    V.resetVisuals();
    gameState = L.createGameState(ordered, selectedBossId);
    if (lobbyMode === 'host') {
      Net.broadcast({ type: 'game_start', pidMap, state: gameState });
    }
    V.focusActivePlayer();
    renderGame();
    scheduleCpuIfNeeded();
  }

  // ==================== NETWORK HANDLERS ====================
  Net.on('peerJoin', (pid, name) => {
    if (lobbyMode !== 'host' || gameState) return;
    const used = new Set(lobbySlots.map(s => s.countryId));
    const avail = D.COUNTRIES.find(c => !used.has(c.id)) || D.COUNTRIES[pid % D.COUNTRIES.length];
    // Replace a CPU if full, or add new slot
    if (lobbySlots.length >= 4) {
      const cpuIdx = lobbySlots.findIndex(s => s.isCpu);
      if (cpuIdx !== -1) lobbySlots.splice(cpuIdx, 1);
    }
    lobbySlots = lobbySlots.filter(s => s.pid !== pid);
    lobbySlots.push({ pid, name: name || `${pid + 1}P`, countryId: avail.id, isCpu: false, connected: true });
    lobbySlots.sort((a, b) => a.pid - b.pid);
    Sfx.coin();
    broadcastLobby();
    renderLobbyRoom();
  });

  Net.on('peerLeave', (pid) => {
    if (lobbyMode !== 'host') return;
    if (!gameState) {
      lobbySlots = lobbySlots.filter(s => s.pid !== pid);
      broadcastLobby();
      renderLobbyRoom();
    } else {
      // Convert disconnected player into CPU so the match continues smoothly!
      const p = gameState.players.find(pl => pl.pid === pid);
      if (p) {
        p.isCpu = true;
        L.addLog(gameState, `🤖 ${p.name} の接続が切れたため、CPUが引き継ぎました！`);
        broadcastGameState();
      }
    }
  });

  Net.on('message', (msg, fromPid) => {
    if (!msg) return;

    // Guest receives from Host
    if (lobbyMode === 'guest') {
      if (msg.type === 'lobby_sync') {
        lobbySlots = msg.slots || [];
        selectedBossId = msg.bossId || 'random';
        renderLobbyRoom();
      } else if (msg.type === 'game_start') {
        if (msg.pidMap && typeof msg.pidMap[myPid] === 'number') {
          myPid = msg.pidMap[myPid];
        }
        gameState = msg.state;
        Sfx.goodEvent();
        V.focusActivePlayer();
        renderGame();
      } else if (msg.type === 'state_sync') {
        gameState = msg.state;
        if (msg.sfx && Sfx[msg.sfx]) Sfx[msg.sfx]();
        if (!V.isBattleAnimating()) renderGame();
      } else if (msg.type === 'dice_anim') {
        playDiceAnimation(msg.actorName, msg.rolls || [msg.roll]);
      } else if (msg.type === 'battle_anim') {
        gameState = msg.state;
        playBattleSequence(msg.events);
      }
      return;
    }

    // Host receives from Guest
    if (lobbyMode === 'host') {
      if (msg.type === 'hello') {
        const slot = lobbySlots.find(s => s.pid === fromPid);
        if (slot && msg.name) slot.name = msg.name;
        broadcastLobby();
        renderLobbyRoom();
      } else if (msg.type === 'pick_country') {
        const slot = lobbySlots.find(s => s.pid === fromPid);
        if (slot) slot.countryId = msg.countryId;
        broadcastLobby();
        renderLobbyRoom();
      } else if (msg.type === 'action') {
        handlePlayerAction(msg.pid, msg.action, msg.payload);
      }
    }
  });

  Net.on('error', (errMsg) => {
    alert(errMsg);
    leaveRoom();
  });

  // ==================== MOMOTETSU-STYLE TRUE 3D DICE ANIMATION ====================
  const DICE_PIP_LAYOUT = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };
  // Rotation needed to bring face N to the front!
  const DICE_FACE_ROT = {
    1: [0, 0],
    2: [-90, 0],
    3: [0, -90],
    4: [0, 90],
    5: [90, 0],
    6: [0, 180]
  };
  let diceAnimTimer = null;

  function build3DCubeElement() {
    const wrap = document.createElement('div');
    wrap.className = 'dice3d-wrap';
    const cube = document.createElement('div');
    cube.className = 'dice3d-cube';
    for (let f = 1; f <= 6; f++) {
      const face = document.createElement('div');
      face.className = `dice3d-face f${f}`;
      const active = DICE_PIP_LAYOUT[f];
      for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        if (active.includes(i)) {
          cell.className = 'pip' + (f === 1 ? ' red' : '');
        }
        face.appendChild(cell);
      }
      cube.appendChild(face);
    }
    wrap.appendChild(cube);
    return { wrap, cube };
  }

  function playDiceAnimation(actorName, rolls, onComplete) {
    const overlay = $('dice-overlay');
    const tray = $('dice-tray');
    const label = $('dice-actor-label');
    const banner = $('dice-result-banner');
    const rollArr = Array.isArray(rolls) && rolls.length ? rolls : [1];
    if (!overlay || !tray) {
      if (onComplete) onComplete();
      return;
    }
    if (diceAnimTimer) { clearTimeout(diceAnimTimer); diceAnimTimer = null; }

    label.textContent = rollArr.length > 1
      ? `🚄 ${actorName} の特急サイコロ（2個振り）！`
      : `🎲 ${actorName} のサイコロ！`;
    banner.textContent = '';
    tray.innerHTML = '';

    const cubes = rollArr.map(() => {
      const item = build3DCubeElement();
      // Start at a random tilted angle
      const sx = -220 + Math.floor(Math.random() * 180);
      const sy = -220 + Math.floor(Math.random() * 180);
      item.cube.style.transition = 'none';
      item.cube.style.transform = `rotateX(${sx}deg) rotateY(${sy}deg)`;
      tray.appendChild(item.wrap);
      return item.cube;
    });

    overlay.classList.remove('hidden');
    Sfx.diceRoll();

    // Force layout then spin smoothly into the target face!
    void tray.offsetWidth;
    requestAnimationFrame(() => {
      cubes.forEach((cube, idx) => {
        const val = rollArr[idx];
        const [tx, ty] = DICE_FACE_ROT[val] || [0, 0];
        const spinsX = (3 + idx) * 360;
        const spinsY = (3 + ((idx + 1) % 2)) * 360;
        cube.style.transition = 'transform 1.05s cubic-bezier(0.14, 0.86, 0.24, 1)';
        cube.style.transform = `rotateX(${spinsX + tx}deg) rotateY(${spinsY + ty}deg)`;
      });
    });

    const total = rollArr.reduce((a, b) => a + b, 0);
    diceAnimTimer = setTimeout(() => {
      Sfx.diceLand();
      banner.textContent = rollArr.length > 1
        ? `🚄 【${rollArr[0]} ＋ ${rollArr[1]} ＝ ${total}】が出た！！ ✨`
        : `✨ 【${total}】が出た！！ ✨`;
      diceAnimTimer = setTimeout(() => {
        overlay.classList.add('hidden');
        diceAnimTimer = null;
        if (onComplete) onComplete();
      }, 580);
    }, 1080);
  }

  function playBattleSequence(events) {
    if (!events || !events.length) {
      renderGame();
      scheduleCpuIfNeeded();
      return;
    }
    // Keep battle canvas visible during animation even if boss died on the final hit!
    if (lastRenderedScreen !== 'battle') showScreen('battle');
    $('modal-overlay').classList.add('hidden');
    renderBattleUI(true);

    V.playBattleQueue(
      events,
      (ev) => {
        if (ev.sound && Sfx[ev.sound]) Sfx[ev.sound]();
      },
      () => {
        if (gameState?.phase === 'result') {
          if (gameState.awards?.victory) Sfx.victory();
          else Sfx.defeat();
        }
        renderGame();
        scheduleCpuIfNeeded();
      }
    );
  }

  // ==================== AUTHORITATIVE ACTION DISPATCH ====================
  function dispatchAction(action, payload = {}) {
    if (!gameState) return;
    if (gameState.phase === 'battle' && V.isBattleAnimating()) return;
    if (lobbyMode === 'guest') {
      Net.sendToHost({ type: 'action', pid: myPid, action, payload });
    } else if (lobbyMode === 'solo') {
      const pid = gameState.phase === 'battle'
        ? (gameState.battle ? gameState.battle.actingPid : 0)
        : gameState.activePid;
      handlePlayerAction(pid, action, payload);
    } else {
      handlePlayerAction(myPid, action, payload);
    }
  }

  function handlePlayerAction(pid, action, payload = {}) {
    if (!gameState) return;
    if (gameState.phase === 'board') {
      if (gameState.activePid !== pid) return;

      if (action === 'roll' && gameState.subPhase === 'roll') {
        const res = L.rollDice(gameState, !!payload.useExpress, payload.exactRoll);
        if (!res) return;
        if (res.waitingAtTown) {
          broadcastGameState('town');
          return;
        }
        if (res.skipped) {
          broadcastGameState('badEvent');
          return;
        }
        const actor = gameState.players[pid];
        const actorLabel = `${D.getCountry(actor.countryId).flag} ${actor.name}`;
        gameState.subPhase = 'moving';
        V.focusActivePlayer();
        if (lobbyMode === 'host') {
          Net.broadcast({ type: 'dice_anim', actorName: actorLabel, rolls: res.rolls, roll: res.roll });
        }
        broadcastGameState();
        playDiceAnimation(actorLabel, res.rolls, () => {
          runStepLoop();
        });
        return;
      }

      if (action === 'branch' && gameState.subPhase === 'branch') {
        L.chooseBranch(gameState, payload.choice);
        broadcastGameState('click');
        runStepLoop();
        return;
      }

      if (action === 'close_event' && gameState.subPhase === 'event') {
        const res = L.finishBoardTurn(gameState);
        V.focusActivePlayer();
        broadcastGameState(res.transitionedToBoss ? 'bossRoar' : 'click');
        return;
      }

      if (action === 'treasure_choice' && gameState.subPhase === 'treasure_choice') {
        const tr = L.resolveTreasureChoice(gameState, pid, !!payload.take);
        const fin = L.finishBoardTurn(gameState);
        V.focusActivePlayer();
        broadcastGameState(fin.transitionedToBoss ? 'bossRoar' : (tr && tr.took ? 'buy' : 'coin'));
        return;
      }

      if ((action === 'town_tab') && (gameState.subPhase === 'town' || gameState.subPhase === 'town_wait')) {
        gameState.shopTab = payload.tab || 'companion';
        broadcastGameState('click');
        return;
      }

      if ((action === 'town_buy') && (gameState.subPhase === 'town' || gameState.subPhase === 'town_wait')) {
        const res = L.townBuy(gameState, pid, payload.category, payload.itemId);
        if (res.ok) broadcastGameState('buy');
        return;
      }

      if ((action === 'town_oda') && (gameState.subPhase === 'town' || gameState.subPhase === 'town_wait')) {
        const res = L.townOdaSend(gameState, pid, payload.toPid, payload.amount || 300);
        if (res.ok) broadcastGameState('coin');
        return;
      }

      if (action === 'town_wait_act' && gameState.subPhase === 'town_wait') {
        const res = L.townWaitAction(gameState, pid, payload.waitAction);
        if (res) {
          const fin = L.finishBoardTurn(gameState);
          V.focusActivePlayer();
          broadcastGameState(fin.transitionedToBoss ? 'bossRoar' : 'goodEvent');
        }
        return;
      }

      if (action === 'town_done' && (gameState.subPhase === 'town' || gameState.subPhase === 'town_wait')) {
        const fin = L.finishBoardTurn(gameState);
        V.focusActivePlayer();
        broadcastGameState(fin.transitionedToBoss ? 'bossRoar' : 'click');
        return;
      }
    } else if (gameState.phase === 'battle') {
      if (V.isBattleAnimating()) return;
      if (gameState.battle.actingPid !== pid) return;
      if (action === 'battle_cmd') {
        const res = L.performBattleAction(gameState, pid, payload.actionType, payload.skillId);
        if (res && res.ok) {
          if (lobbyMode === 'host') {
            Net.broadcast({ type: 'battle_anim', state: gameState, events: res.animEvents || [] });
          }
          playBattleSequence(res.animEvents || []);
        }
      }
    }
  }

  function clearTimers() {
    if (stepTimer) { clearTimeout(stepTimer); stepTimer = null; }
    if (cpuTimer) { clearTimeout(cpuTimer); cpuTimer = null; }
    if (diceAnimTimer) { clearTimeout(diceAnimTimer); diceAnimTimer = null; }
    const ov = $('dice-overlay');
    if (ov) ov.classList.add('hidden');
  }

  function runStepLoop() {
    if (stepTimer) clearTimeout(stepTimer);
    stepTimer = setTimeout(() => {
      if (!gameState || gameState.phase !== 'board' || gameState.subPhase !== 'moving') return;
      const res = L.stepPlayerOnce(gameState);
      if (res.status === 'moved') {
        broadcastGameState('step');
        runStepLoop();
      } else if (res.status === 'branch') {
        broadcastGameState('click');
      } else {
        // Arrived at tile, town, midboss, or boss!
        const land = L.resolveLanding(gameState);
        const sfx = (land?.kind === 'boss' || land?.kind === 'midboss')
          ? 'bossRoar'
          : (land?.kind === 'town' ? 'town' : (land?.kind === 'bad' ? 'badEvent' : 'goodEvent'));
        broadcastGameState(sfx);
      }
    }, 320);
  }

  // ==================== CPU AUTOMATION (HOST ONLY) ====================
  function scheduleCpuIfNeeded() {
    if (lobbyMode === 'guest' || !gameState) return;
    if (cpuTimer) { clearTimeout(cpuTimer); cpuTimer = null; }

    if (gameState.phase === 'board') {
      const p = gameState.players[gameState.activePid];
      if (!p || !p.isCpu) return;

      if (gameState.subPhase === 'roll') {
        cpuTimer = setTimeout(() => handlePlayerAction(p.pid, 'roll'), 750);
      } else if (gameState.subPhase === 'branch') {
        cpuTimer = setTimeout(() => handlePlayerAction(p.pid, 'branch', { choice: Math.random() < 0.5 ? 0 : 1 }), 800);
      } else if (gameState.subPhase === 'event') {
        cpuTimer = setTimeout(() => handlePlayerAction(p.pid, 'close_event'), 1500);
      } else if (gameState.subPhase === 'treasure_choice' && gameState.treasureChoice) {
        cpuTimer = setTimeout(() => {
          const eq = D.getEquip(gameState.treasureChoice.equipId);
          const cur = eq && p.equip[eq.slot] ? D.getEquip(p.equip[eq.slot]) : null;
          const take = !!(eq && (!cur || L.equipScore(eq) >= L.equipScore(cur)));
          handlePlayerAction(p.pid, 'treasure_choice', { take });
        }, 1200);
      } else if (gameState.subPhase === 'town') {
        cpuTimer = setTimeout(() => {
          L.cpuDoTown(gameState, p.pid);
          handlePlayerAction(p.pid, 'town_done');
        }, 1100);
      } else if (gameState.subPhase === 'town_wait') {
        cpuTimer = setTimeout(() => {
          L.cpuDoTown(gameState, p.pid);
          handlePlayerAction(p.pid, 'town_wait_act', { waitAction: Math.random() < 0.5 ? 'work' : 'train' });
        }, 950);
      }
    } else if (gameState.phase === 'battle' && gameState.battle && !gameState.battle.winner) {
      const p = gameState.players[gameState.battle.actingPid];
      if (!p || !p.isCpu) return;
      cpuTimer = setTimeout(() => {
        const cmd = L.cpuChooseBattleAction(gameState, p.pid);
        handlePlayerAction(p.pid, 'battle_cmd', cmd);
      }, 950);
    }
  }

  // ==================== RENDERING UI ====================
  function updateBgmForState() {
    if (!gameState) {
      Sfx.playBgm('lobby');
      return;
    }
    if (gameState.phase === 'board') {
      if (gameState.subPhase === 'town' || gameState.subPhase === 'town_wait') {
        Sfx.playBgm('town');
        return;
      }
      const stg = gameState.checkpointStage || 0;
      if (stg === 0) Sfx.playBgm('board1');      // 欧州・ロシア: map_ps_adventure
      else if (stg === 1) Sfx.playBgm('board2'); // アフリカ縦断: 楽しく軽快に
      else if (stg === 2) Sfx.playBgm('board3'); // 中東・南アジア: map_sunny_journey
      else if (stg === 3) Sfx.playBgm('board4'); // シベリア・東アジア: かけっこ競争
      else if (stg <= 5) Sfx.playBgm('board5');  // オセアニア・南米・北米: fun_lively_march
      else Sfx.playBgm('board6');                // 最終進撃・大西洋: scifi_ps_cosmos
    } else if (gameState.phase === 'battle' && gameState.battle) {
      const bid = gameState.battle.bossId || '';
      if (gameState.battle.isMidBoss) {
        if (bid === 'mid_1') Sfx.playBgm('midboss1');
        else if (bid === 'mid_2') Sfx.playBgm('midboss_undyne');
        else if (bid === 'mid_3') Sfx.playBgm('midboss_sans');
        else if (bid === 'mid_4') Sfx.playBgm('midboss_mettaton');
        else Sfx.playBgm('midboss2');
      } else {
        if (bid === 'boss_ohio_king') Sfx.playBgm('midboss_sans');
        else if (bid === 'boss_alien_king') Sfx.playBgm('battle');
        else Sfx.playBgm('final_boss');
      }
    } else if (gameState.phase === 'result') {
      Sfx.playBgm(gameState.awards && gameState.awards.victory ? 'victory' : 'defeat');
    }
  }

  function renderGame() {
    if (!gameState) return;
    updateBgmForState();
    if (gameState.phase === 'board') {
      if (lastRenderedScreen !== 'board') showScreen('board');
      renderBoardUI();
    } else if (gameState.phase === 'battle') {
      if (lastRenderedScreen !== 'battle') showScreen('battle');
      $('modal-overlay').classList.add('hidden');
      renderBattleUI();
    } else if (gameState.phase === 'result') {
      if (lastRenderedScreen !== 'result') showScreen('result');
      $('modal-overlay').classList.add('hidden');
      renderResultUI();
    }
  }

  function renderBoardUI() {
    const st = gameState;
    const stageNames = [
      '目標①：モスクワ（欧州・ロシア）',
      '目標②：ケープタウン（アフリカ縦断）',
      '目標③：ムンバイ（中東・南アジア）',
      '目標④：東京（シベリア・東アジア）',
      '目標⑤：リオ（オセアニア・南米）',
      '目標⑥：ニューヨーク国連本部（北米・カナダ）',
      '目標⑦：レイキャビク最終基地（ラスボス直前！）',
      '💀 ラスボス城（地球防衛最終決戦！）'
    ];
    $('hud-turn').textContent = `Round ${st.turn}`;
    $('hud-stage').textContent = stageNames[st.checkpointStage] || stageNames[stageNames.length - 1];
    $('hud-unite-fill').style.width = `${st.uniteGauge}%`;
    $('hud-unite-pct').textContent = `${st.uniteGauge}%`;

    // Players Sidebar
    const panel = $('players-panel');
    panel.innerHTML = '';
    for (const p of st.players) {
      const c = D.getCountry(p.countryId);
      const stats = L.computeStats(p);
      const card = document.createElement('div');
      card.className = 'p-card' + (p.pid === st.activePid ? ' active' : '');
      const compNames = p.companions.map(id => D.getCompanion(id)?.name).filter(Boolean);
      const synTags = stats.synergies.map(s => `<span class="mini-tag syn">${s.icon}${s.name}</span>`).join('');
      const waitTag = p.waitingAtTown !== null ? `<span class="mini-tag wait">🏘️ 町で合流待ち</span>` : '';
      const exactTag = (p.exactDice || 0) > 0 ? `<span class="mini-tag syn">🎯狙い撃ち×${p.exactDice}</span>` : '';
      const eqSummary = (D.EQUIP_SLOTS || []).map(sl => {
        const eq = p.equip && p.equip[sl.id] ? D.getEquip(p.equip[sl.id]) : null;
        return `<span class="mini-tag${eq && eq.rare ? ' rare-tag' : ''}" title="${eq ? escapeHtml(eq.name) : sl.label + 'なし'}">${sl.icon}${eq ? eq.icon : '―'}</span>`;
      }).join('');
      card.innerHTML = `
        <div class="p-card-top">
          <span>${c.flag} ${p.pid + 1}P ${escapeHtml(p.name)}${p.pid === myPid ? ' (自分)' : ''}</span>
          <span class="p-gold">💰 ${p.gold}G</span>
        </div>
        <div class="p-stats-row">
          <span>❤️ ${p.hp}/${stats.maxHp}</span>
          <span>💧 ${p.mp}/${stats.maxMp}</span>
          <span>⚔️ ${stats.atk}</span>
          <span>🛡️ ${stats.def}</span>
        </div>
        <div class="p-tags-row">
          ${eqSummary}
        </div>
        <div class="p-tags-row">
          ${waitTag}
          ${exactTag}
          <span class="mini-tag">🚶仲間 ${p.companions.length}人${compNames.length ? ': ' + compNames.join('・') : ''}</span>
          ${synTags}
        </div>
      `;
      card.title = 'クリックして装備・ステータスを確認';
      card.style.cursor = 'pointer';
      card.onclick = () => { Sfx.click(); openEquipInspector(p.pid); };
      panel.appendChild(card);
    }

    // Logs
    const logEl = $('board-log');
    logEl.innerHTML = st.logs.map(l => `<div class="log-item">${escapeHtml(l)}</div>`).join('');

    // Turn Banner & Dice Action
    const active = st.players[st.activePid];
    const isMyTurn = active && !active.isCpu && (lobbyMode === 'solo' || active.pid === myPid);
    const ac = D.getCountry(active.countryId);
    $('turn-banner-text').textContent = `${ac.flag} ${active.name} のターン${st.lastDice ? `（🎲 ${st.lastDice}）` : ''}`;

    const actArea = $('turn-action-area');
    actArea.innerHTML = '';
    if (st.subPhase === 'roll') {
      if (isMyTurn) {
        const btn = document.createElement('button');
        btn.className = 'btn gold';
        btn.textContent = active.waitingAtTown !== null ? '🏘️ 町で待機行動する' : '🎲 サイコロを振る！';
        btn.addEventListener('click', () => dispatchAction('roll', { useExpress: false }));
        actArea.appendChild(btn);

        if (active.waitingAtTown === null && (active.exactDice || 0) > 0) {
          const exBtn = document.createElement('button');
          exBtn.className = 'btn accent';
          exBtn.textContent = `🎯 狙い撃ち (残${active.exactDice})`;
          exBtn.addEventListener('click', () => {
            Sfx.click();
            actArea.innerHTML = '';
            const lbl = document.createElement('span');
            lbl.style.cssText = 'color:#fde047;font-weight:900;font-size:0.85rem;';
            lbl.textContent = '🎯 出したい目を選択：';
            actArea.appendChild(lbl);
            for (let n = 1; n <= 6; n++) {
              const nb = document.createElement('button');
              nb.className = 'btn sm gold';
              nb.textContent = `${n}`;
              nb.addEventListener('click', () => dispatchAction('roll', { exactRoll: n }));
              actArea.appendChild(nb);
            }
            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'btn xs ghost';
            cancelBtn.textContent = '戻る';
            cancelBtn.addEventListener('click', () => { Sfx.click(); renderBoardUI(); });
            actArea.appendChild(cancelBtn);
          });
          actArea.appendChild(exBtn);
        }
      } else {
        actArea.innerHTML = `<span style="color:#cbd5e1;font-weight:800;">${active.isCpu ? '🤖 CPU思考中...' : '相手の操作を待機中...'}</span>`;
      }
    } else if (st.subPhase === 'moving') {
      actArea.innerHTML = `<span style="color:#fde047;font-weight:900;">🚶 徒歩で行進中...（残り ${st.pendingSteps} マス）</span>`;
    }

    // Modals (Branch / Event / Town)
    renderBoardModal(isMyTurn);
  }

  function renderBoardModal(isMyTurn) {
    const st = gameState;
    const overlay = $('modal-overlay');
    const card = $('modal-card');

    if (st.subPhase === 'branch') {
      const active = st.players[st.activePid];
      const node = D.getNode(active.nodeId);
      const bInfo = st.branchInfo || {
        label: node.label || 'ルート分岐',
        city: node.city || '',
        branchLabels: node.branchLabels || ['ルート1', 'ルート2'],
        previews: []
      };
      const fmtPreview = (pv) => {
        if (!pv) return '';
        const cityStr = pv.city ? `（${pv.city}）` : '';
        return ` → 【${pv.icon} ${pv.name}${cityStr}に着地！】`;
      };
      const opt0 = (bInfo.branchLabels?.[0] || 'ルート1') + fmtPreview(bInfo.previews?.[0]);
      const opt1 = (bInfo.branchLabels?.[1] || 'ルート2') + fmtPreview(bInfo.previews?.[1]);
      card.className = 'modal-card';
      card.innerHTML = `
        <div class="modal-title">🔀 ${escapeHtml((bInfo.label || 'ルート分岐').replace('\n', ' '))}（${escapeHtml(bInfo.city || '分岐点')}）</div>
        <p class="modal-body">${escapeHtml(active.name)} が分岐点に到着しました！（残り ${st.pendingSteps} マス）<br>${isMyTurn ? '着地するマスを見て、どちらの道へ進むか選んでください：' : `👀 ${escapeHtml(active.name)} がルートを選んでいます（全員で画面共有中）`}</p>
        <div class="modal-actions" style="justify-content:stretch;flex-direction:column;">
          <button class="btn primary" id="btn-branch-0" ${isMyTurn ? '' : 'disabled'}>${escapeHtml(opt0)}</button>
          <button class="btn accent" id="btn-branch-1" ${isMyTurn ? '' : 'disabled'}>${escapeHtml(opt1)}</button>
        </div>
      `;
      overlay.classList.remove('hidden');
      if (isMyTurn) {
        $('btn-branch-0').onclick = () => dispatchAction('branch', { choice: 0 });
        $('btn-branch-1').onclick = () => dispatchAction('branch', { choice: 1 });
      }
      return;
    }

    if (st.subPhase === 'event' && st.modal) {
      const m = st.modal;
      card.className = `modal-card ${m.kind || ''}`;
      const effHtml = (m.effects || []).map(e => `<div>• ${escapeHtml(e)}</div>`).join('');
      card.innerHTML = `
        <div class="modal-title">${escapeHtml(m.title)}</div>
        <p class="modal-body">${escapeHtml(m.body)}</p>
        <div class="modal-effects">${effHtml}</div>
        <div class="modal-actions">
          <button class="btn primary" id="btn-event-ok" ${isMyTurn ? '' : 'disabled'}>
            ${isMyTurn ? 'OK（次の人へ）' : `${escapeHtml(st.players[st.activePid].name)} の確認待ち...`}
          </button>
        </div>
      `;
      overlay.classList.remove('hidden');
      if (isMyTurn) {
        $('btn-event-ok').onclick = () => dispatchAction('close_event');
      }
      return;
    }

    if (st.subPhase === 'treasure_choice' && st.treasureChoice) {
      const tc = st.treasureChoice;
      const p = st.players[st.activePid];
      const eq = D.getEquip(tc.equipId);
      const slotMeta = eq ? (D.EQUIP_SLOTS || []).find(s => s.id === eq.slot) : null;
      const slotBadge = slotMeta ? `<span class="slot-badge">${slotMeta.icon}${slotMeta.label}</span>` : '';
      const rareBadge = eq && eq.rare ? `<span class="rare-badge">✨超レア</span>` : '';
      card.className = `modal-card good${eq && eq.rare ? ' rare-modal' : ''}`;
      card.innerHTML = `
        <div class="modal-title">${escapeHtml(tc.title)}</div>
        <p class="modal-body">${slotBadge}${rareBadge} ${escapeHtml(tc.body)}</p>
        ${eq ? `<div class="modal-effects">${formatEquipDiffHtml(p, eq)}</div>` : ''}
        <div class="modal-actions">
          <button class="btn good" id="btn-treasure-take" ${isMyTurn ? '' : 'disabled'}>
            ${isMyTurn ? '✅ この装備をとる（装備する）' : `${escapeHtml(p.name)} が選択中...`}
          </button>
          <button class="btn gold" id="btn-treasure-skip" ${isMyTurn ? '' : 'disabled'}>
            ${isMyTurn ? `💰 とらない（売却 +${tc.sellGold}G）` : '👀 みんなと画面共有中'}
          </button>
        </div>
      `;
      overlay.classList.remove('hidden');
      if (isMyTurn) {
        $('btn-treasure-take').onclick = () => dispatchAction('treasure_choice', { take: true });
        $('btn-treasure-skip').onclick = () => dispatchAction('treasure_choice', { take: false });
      }
      return;
    }

    if ((st.subPhase === 'town' || st.subPhase === 'town_wait') && st.townShop) {
      renderTownModal(isMyTurn);
      overlay.classList.remove('hidden');
      return;
    }

    overlay.classList.add('hidden');
  }

  function formatEquipDiffHtml(player, eq) {
    if (!player || !eq) return '';
    const c = D.getCountry(player.countryId);
    const mult = c && c.passiveId === 'japan_craft' ? 1.25 : 1.0;
    const cur = player.equip && player.equip[eq.slot] ? D.getEquip(player.equip[eq.slot]) : null;
    const val = (item, key) => item ? Math.round((item[key] || 0) * mult) : 0;
    const dAtk = val(eq, 'atk') - val(cur, 'atk');
    const dDef = val(eq, 'def') - val(cur, 'def');
    const dHp  = val(eq, 'hp')  - val(cur, 'hp');
    const dMp  = val(eq, 'mp')  - val(cur, 'mp');
    const dCrit = Math.round(((eq.crit || 0) - (cur ? (cur.crit || 0) : 0)) * 100);

    const fmt = (label, d, suffix = '') => {
      if (d === 0) return '';
      const cls = d > 0 ? 'diff-up' : 'diff-down';
      const sign = d > 0 ? '+' : '';
      return `<span class="${cls}">${label}${sign}${d}${suffix}</span>`;
    };
    const parts = [
      fmt('ATK', dAtk),
      fmt('DEF', dDef),
      fmt('HP', dHp),
      fmt('MP', dMp),
      fmt('急所', dCrit, '%')
    ].filter(Boolean);

    const curLabel = cur ? `${cur.icon} ${escapeHtml(cur.name)}` : 'なし';
    const diffStr = parts.length ? parts.join(' ') : '<span class="diff-zero">変動なし</span>';
    return `<div class="equip-diff-box"><div class="equip-cur-line">現在装備: ${curLabel}</div><div class="equip-diff-row">変動: ${diffStr}</div></div>`;
  }

  function renderTownModal(isMyTurn) {
    const st = gameState;
    const p = st.players[st.activePid];
    const node = D.getNode(p.nodeId);
    const shop = st.townShop;
    const isWait = st.subPhase === 'town_wait';
    const activeTab = st.shopTab || 'companion';
    const card = $('modal-card');
    card.className = 'modal-card';

    let waitBar = '';
    if (isWait) {
      waitBar = `
        <div class="modal-effects" style="background:#eff6ff;border-color:#93c5fd;">
          <div>⏳ 他の仲間がチェックポイントに到着するのを待っています！</div>
          <div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;">
            <button class="btn sm gold" id="btn-wait-work" ${isMyTurn ? '' : 'disabled'}>💼 アルバイト (+380G〜)</button>
            <button class="btn sm good" id="btn-wait-train" ${isMyTurn ? '' : 'disabled'}>💪 特訓 (ATK/DEF+2, HP+10)</button>
          </div>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="modal-title">🏘️ ${escapeHtml((node.label || '町').replace('\n', ' '))} — 💰 ${p.gold}G</div>
      <p class="modal-body">${escapeHtml(p.name)} のお買い物＆準備タイム！${isMyTurn ? '全員がこの町に揃うと次の大陸＆中ボスへ進めます。' : '👀 みんなでお買い物画面を共有中！'}</p>
      ${waitBar}
      <div class="shop-tabs">
        <button class="shop-tab ${activeTab === 'companion' ? 'active' : ''}" data-tab="companion">🤝 仲間 (${p.companions.length}人)</button>
        <button class="shop-tab ${activeTab === 'equipment' ? 'active' : ''}" data-tab="equipment">🛡️ 装備</button>
        <button class="shop-tab ${activeTab === 'skill' ? 'active' : ''}" data-tab="skill">📘 スキル</button>
        <button class="shop-tab ${activeTab === 'oda' ? 'active' : ''}" data-tab="oda">💝 ODA支援</button>
      </div>
      <div id="shop-items-grid" class="shop-grid"></div>
      <div class="modal-actions">
        <button class="btn primary" id="btn-town-done" ${isMyTurn ? '' : 'disabled'}>
          ${isMyTurn ? (isWait ? '何もしないでターン終了' : '✅ 準備完了（次の人へ）') : `${escapeHtml(p.name)} が買い物中...`}
        </button>
      </div>
    `;

    card.querySelectorAll('.shop-tab').forEach(btn => {
      btn.onclick = () => {
        if (isMyTurn) {
          dispatchAction('town_tab', { tab: btn.dataset.tab });
        }
      };
    });

    if (isMyTurn) {
      $('btn-town-done').onclick = () => dispatchAction('town_done');
      if (isWait) {
        $('btn-wait-work').onclick = () => dispatchAction('town_wait_act', { waitAction: 'work' });
        $('btn-wait-train').onclick = () => dispatchAction('town_wait_act', { waitAction: 'train' });
      }
    }

    const grid = $('shop-items-grid');
    if (activeTab === 'companion') {
      const allOwnedComps = L.getAllOwnedCompanions(st);
      for (const cid of shop.companions) {
        const comp = D.getCompanion(cid);
        if (!comp) continue;
        const owned = p.companions.includes(cid);
        const takenByOther = !owned && allOwnedComps.has(cid);
        const price = L.getItemPrice(p, comp.cost);
        const canBuy = isMyTurn && !owned && !takenByOther && p.gold >= price;

        const el = document.createElement('div');
        el.className = 'shop-item';
        const cv = document.createElement('canvas');
        cv.width = 64; cv.height = 64;
        R.renderBallToCanvas(cv, comp.ballId, 'happy', 0);

        el.innerHTML = `
          <div class="shop-item-head"><span>${escapeHtml(comp.name)}</span></div>
          <div class="shop-item-desc">HP+${comp.hp} ATK+${comp.atk} DEF+${comp.def} MP+${comp.mp}<br>${escapeHtml(comp.desc)}</div>
          <div class="shop-item-foot">
            <span class="price-tag">${owned ? '加入済' : (takenByOther ? '他P加入済' : price + 'G')}</span>
            <button class="btn xs good" ${canBuy ? '' : 'disabled'}>${owned ? '✓' : (takenByOther ? '×' : '雇う')}</button>
          </div>
        `;
        el.querySelector('.shop-item-head').prepend(cv);
        el.querySelector('button').onclick = () => dispatchAction('town_buy', { category: 'companion', itemId: cid });
        grid.appendChild(el);
      }
    } else if (activeTab === 'equipment') {
      // Show current 5 equipment slots summary bar!
      const bar = document.createElement('div');
      bar.className = 'equip-summary-bar';
      bar.innerHTML = (D.EQUIP_SLOTS || []).map(sl => {
        const curEq = p.equip && p.equip[sl.id] ? D.getEquip(p.equip[sl.id]) : null;
        return `<span class="equip-slot-pill${curEq && curEq.rare ? ' rare' : ''}">${sl.icon}${sl.label}: <b>${curEq ? escapeHtml(curEq.name) : 'なし'}</b></span>`;
      }).join('');
      grid.appendChild(bar);

      const allClaimed = L.getAllClaimedEquipment(st);
      for (const eid of shop.equipment) {
        const eq = D.getEquip(eid);
        if (!eq) continue;
        const owned = p.equip[eq.slot] === eid;
        const takenByOther = !owned && allClaimed.has(eid);
        const price = L.getItemPrice(p, eq.cost);
        const canBuy = isMyTurn && !owned && !takenByOther && p.gold >= price;
        const slotMeta = (D.EQUIP_SLOTS || []).find(s => s.id === eq.slot);
        const slotBadge = slotMeta ? `<span class="slot-badge">${slotMeta.icon}${slotMeta.label}</span>` : '';
        const rareBadge = eq.rare ? `<span class="rare-badge">✨超レア</span>` : '';
        const el = document.createElement('div');
        el.className = 'shop-item' + (eq.rare ? ' rare' : '');
        el.innerHTML = `
          <div class="shop-item-head">${slotBadge}${rareBadge} ${eq.icon} ${escapeHtml(eq.name)}</div>
          <div class="shop-item-desc">ATK+${eq.atk} DEF+${eq.def} HP+${eq.hp} MP+${eq.mp}${eq.crit ? ` 急所+${Math.round(eq.crit * 100)}%` : ''}<br>${escapeHtml(eq.desc)}</div>
          ${owned ? '' : formatEquipDiffHtml(p, eq)}
          <div class="shop-item-foot">
            <span class="price-tag">${owned ? '装備中' : (takenByOther ? '売切済' : price + 'G')}</span>
            <button class="btn xs primary" ${canBuy ? '' : 'disabled'}>${owned ? '✓' : (takenByOther ? '×' : '購入')}</button>
          </div>
        `;
        el.querySelector('button').onclick = () => dispatchAction('town_buy', { category: 'equipment', itemId: eid });
        grid.appendChild(el);
      }
    } else if (activeTab === 'skill') {
      // Exact Dice item (choose any 1-6 roll!)
      const exPrice = L.getItemPrice(p, 1200);
      const canBuyEx = isMyTurn && p.gold >= exPrice;
      const exEl = document.createElement('div');
      exEl.className = 'shop-item';
      exEl.innerHTML = `
        <div class="shop-item-head">🎯 狙い撃ちダイス（所持:${p.exactDice || 0}）</div>
        <div class="shop-item-desc">好きなサイコロの目（1〜6）を自由に選んで進める便利アイテム！</div>
        <div class="shop-item-foot">
          <span class="price-tag">${exPrice}G</span>
          <button class="btn xs gold" ${canBuyEx ? '' : 'disabled'}>購入</button>
        </div>
      `;
      exEl.querySelector('button').onclick = () => dispatchAction('town_buy', { category: 'exact_dice', itemId: 'exact_dice' });
      grid.appendChild(exEl);

      for (const sid of shop.skills) {
        const sk = D.getSkill(sid);
        if (!sk) continue;
        const owned = p.skills.includes(sid);
        const price = L.getItemPrice(p, sk.cost);
        const canBuy = isMyTurn && !owned && p.gold >= price;
        const el = document.createElement('div');
        el.className = 'shop-item';
        el.innerHTML = `
          <div class="shop-item-head">${sk.icon} ${escapeHtml(sk.name)}</div>
          <div class="shop-item-desc">消費MP:${sk.mpCost}<br>${escapeHtml(sk.desc)}</div>
          <div class="shop-item-foot">
            <span class="price-tag">${owned ? '習得済' : price + 'G'}</span>
            <button class="btn xs accent" ${canBuy ? '' : 'disabled'}>${owned ? '✓' : '習得'}</button>
          </div>
        `;
        el.querySelector('button').onclick = () => dispatchAction('town_buy', { category: 'skill', itemId: sid });
        grid.appendChild(el);
      }
    } else if (activeTab === 'oda') {
      const others = st.players.filter(pl => pl.pid !== p.pid);
      if (!others.length) {
        grid.innerHTML = '<div class="shop-item-desc">他のプレイヤーがいません。</div>';
      }
      for (const target of others) {
        const tc = D.getCountry(target.countryId);
        const el = document.createElement('div');
        el.className = 'shop-item';
        const canSend = isMyTurn && p.gold >= 300;
        el.innerHTML = `
          <div class="shop-item-head">${tc.flag} ${escapeHtml(target.name)}</div>
          <div class="shop-item-desc">所持金: ${target.gold}G<br>300Gを支援すると全員の連帯ゲージ+8%！</div>
          <div class="shop-item-foot">
            <span class="price-tag">300G</span>
            <button class="btn xs gold" ${canSend ? '' : 'disabled'}>💝 送金する</button>
          </div>
        `;
        el.querySelector('button').onclick = () => dispatchAction('town_oda', { toPid: target.pid, amount: 300 });
        grid.appendChild(el);
      }
    }
  }

  // ==================== BATTLE UI ====================
  function renderBattleUI(animating = false) {
    const st = gameState;
    const b = st.battle;
    if (!b) return;

    $('battle-boss-name').textContent = `${b.isMidBoss ? '👹 中ボス' : '💀 ラスボス'}【${b.bossName}】（Round ${b.round}）`;
    $('battle-boss-hp-text').textContent = `${b.bossHp} / ${b.bossMaxHp}`;
    $('battle-boss-hp-fill').style.width = `${Math.max(0, (b.bossHp / b.bossMaxHp) * 100)}%`;

    const tags = [];
    if (b.bossDebuffAtk > 0) tags.push(`⬇️攻撃DOWN(${b.bossDebuffAtk}T)`);
    if (b.bossDebuffDef > 0) tags.push(`⬇️防御DOWN(${b.bossDebuffDef}T)`);
    if (b.bossShieldTurns > 0) tags.push(`🛡️バリア(${b.bossShieldTurns}T)`);
    $('battle-boss-status').textContent = tags.join('  ');

    $('battle-unite-fill').style.width = `${st.uniteGauge}%`;
    $('battle-unite-pct').textContent = `${st.uniteGauge}%`;

    // Party cards
    const pCards = $('battle-party-cards');
    pCards.innerHTML = '';
    for (const p of st.players) {
      const c = D.getCountry(p.countryId);
      const stats = L.computeStats(p);
      const div = document.createElement('div');
      div.className = 'bp-card' + (b.actingPid === p.pid ? ' acting' : '') + (p.hp <= 0 ? ' dead' : '');
      div.innerHTML = `
        <div style="display:flex;justify-content:space-between;font-weight:900;font-size:0.86rem;">
          <span>${c.flag} ${escapeHtml(p.name)}</span>
          <span>🚶×${p.companions.length}</span>
        </div>
        <div style="font-size:0.76rem;color:#86efac;">HP ${p.hp}/${stats.maxHp}</div>
        <div class="bp-bar"><div class="bp-bar-hp" style="width:${(p.hp / stats.maxHp) * 100}%"></div></div>
        <div style="font-size:0.76rem;color:#7dd3fc;margin-top:2px;">MP ${p.mp}/${stats.maxMp}</div>
        <div class="bp-bar"><div class="bp-bar-mp" style="width:${(p.mp / stats.maxMp) * 100}%"></div></div>
      `;
      pCards.appendChild(div);
    }

    // Battle Log
    $('battle-log').innerHTML = b.logs.map(l => `<div class="log-item">${escapeHtml(l)}</div>`).join('');

    // Command Box
    const cmdBox = $('battle-command-box');
    if (animating || V.isBattleAnimating()) {
      cmdBox.innerHTML = `<div style="font-weight:900;color:#38bdf8;">⚔️ 激しい攻防を繰り広げています...</div>`;
      return;
    }
    const acting = st.players[b.actingPid];
    const isMyCmd = acting && !acting.isCpu && !b.winner && (lobbyMode === 'solo' || acting.pid === myPid);
    if (!isMyCmd) {
      cmdBox.innerHTML = `<div style="font-weight:900;color:#fde047;">⏳ ${escapeHtml(acting?.name || '')} の行動を待っています...</div>`;
      return;
    }

    const stats = L.computeStats(acting);
    cmdBox.innerHTML = `
      <div style="font-weight:900;color:#fde047;">⚔️ ${escapeHtml(acting.name)} のターン！コマンドを選択：</div>
      <div class="cmd-buttons" id="battle-cmd-btns"></div>
    `;
    const btnWrap = $('battle-cmd-btns');

    const addCmdBtn = (label, cls, disabled, onClick, title = '') => {
      const btn = document.createElement('button');
      btn.className = 'btn sm ' + cls;
      btn.textContent = label;
      btn.disabled = disabled;
      if (title) btn.title = title;
      btn.onclick = onClick;
      btnWrap.appendChild(btn);
    };

    addCmdBtn('⚔️ 通常攻撃', 'danger', false, () => dispatchAction('battle_cmd', { actionType: 'attack' }));
    const guardMpGain = Math.max(10, Math.round(L.computeStats(acting).maxMp * 0.18));
    addCmdBtn(`🛡️ 防御 (MP+${guardMpGain})`, 'secondary', false, () => dispatchAction('battle_cmd', { actionType: 'guard' }));

    if (st.uniteGauge >= 100) {
      addCmdBtn('🌟 全員合体技！ユニオンビーム', 'gold', false, () => dispatchAction('battle_cmd', { actionType: 'unite' }));
    }

    for (const sid of acting.skills) {
      const sk = D.getSkill(sid);
      if (!sk) continue;
      const mpCost = Math.max(2, sk.mpCost - stats.mpDiscount);
      addCmdBtn(
        `${sk.icon} ${sk.name} (MP${mpCost})`,
        sk.type.includes('heal') ? 'good' : (sk.type.includes('buff') ? 'primary' : 'accent'),
        acting.mp < mpCost,
        () => dispatchAction('battle_cmd', { actionType: 'skill', skillId: sid }),
        sk.desc
      );
    }
  }

  // ==================== RESULT & AWARDS UI ====================
  function renderResultUI() {
    const aw = gameState?.awards;
    if (!aw) return;
    const banner = $('result-banner');
    banner.textContent = aw.victory
      ? `🎉 ラスボス【${aw.bossName}】撃破！全員協力クリア！！`
      : `💔 【${aw.bossName}】に敗北…またリベンジしよう！`;
    banner.classList.toggle('defeat', !aw.victory);

    $('result-summary').textContent = `総ラウンド数：${aw.turns} ／ 最終決戦：${aw.battleRounds}ターン`;

    const grid = $('awards-grid');
    grid.innerHTML = '';
    for (const t of aw.titles) {
      const c = D.getCountry(t.countryId);
      const card = document.createElement('div');
      card.className = 'award-card';
      const cv = document.createElement('canvas');
      cv.width = 96; cv.height = 96;
      R.renderBallToCanvas(cv, c.ballId, aw.victory ? 'happy' : 'hurt', 0);
      card.innerHTML = `
        <div class="award-title">${t.icon} ${escapeHtml(t.title)}</div>
        <div class="award-player">${c.flag} ${escapeHtml(t.player)}</div>
        <div class="award-val">${escapeHtml(t.value)}</div>
      `;
      card.prepend(cv);
      grid.appendChild(card);
    }
  }

  // ==================== EQUIPMENT INSPECTOR MODAL ====================
  let equipInspectPid = 0;

  function openEquipInspector(pid) {
    if (!gameState || !gameState.players.length) return;
    if (typeof pid === 'number' && gameState.players[pid]) {
      equipInspectPid = pid;
    } else {
      equipInspectPid = (lobbyMode === 'solo') ? gameState.activePid : (myPid || 0);
    }
    renderEquipInspector();
    $('equip-modal-overlay').classList.remove('hidden');
  }

  function closeEquipInspector() {
    $('equip-modal-overlay').classList.add('hidden');
  }

  function renderEquipInspector() {
    if (!gameState) return;
    const p = gameState.players[equipInspectPid] || gameState.players[0];
    if (!p) return;
    const c = D.getCountry(p.countryId);
    const stats = L.computeStats(p);
    const mult = c && c.passiveId === 'japan_craft' ? 1.25 : 1.0;

    const tabsHtml = gameState.players.map(pl => {
      const pc = D.getCountry(pl.countryId);
      return `<button class="shop-tab ${pl.pid === p.pid ? 'active' : ''}" data-epid="${pl.pid}">${pc.flag} ${pl.pid + 1}P ${escapeHtml(pl.name)}</button>`;
    }).join('');

    const slotsHtml = (D.EQUIP_SLOTS || []).map(sl => {
      const eq = p.equip && p.equip[sl.id] ? D.getEquip(p.equip[sl.id]) : null;
      if (!eq) {
        return `
          <div class="equip-inspector-card empty">
            <div class="equip-inspector-head"><span class="slot-badge">${sl.icon} ${sl.label}</span><span style="color:#94a3b8;">（未装備）</span></div>
            <div class="shop-item-desc">町や宝箱で装備を手に入れよう！</div>
          </div>
        `;
      }
      const statParts = [];
      const addStat = (lbl, v) => { if (v) statParts.push(`${lbl}+${Math.round(v * mult)}`); };
      addStat('ATK', eq.atk);
      addStat('DEF', eq.def);
      addStat('HP', eq.hp);
      addStat('MP', eq.mp);
      if (eq.crit) statParts.push(`急所+${Math.round(eq.crit * 100)}%`);
      return `
        <div class="equip-inspector-card${eq.rare ? ' rare' : ''}">
          <div class="equip-inspector-head">
            <span class="slot-badge">${sl.icon} ${sl.label}</span>
            ${eq.rare ? '<span class="rare-badge">✨超レア</span>' : ''}
            <span>${eq.icon} ${escapeHtml(eq.name)}</span>
          </div>
          <div class="equip-inspector-bonus">${statParts.join(' / ')}</div>
          <div class="shop-item-desc">${escapeHtml(eq.desc)}</div>
        </div>
      `;
    }).join('');

    const skillNames = p.skills.map(id => {
      const sk = D.getSkill(id);
      return sk ? `<span class="mini-tag">${sk.icon} ${escapeHtml(sk.name)} (MP${sk.mpCost})</span>` : '';
    }).join('');
    const compNames = p.companions.map(id => {
      const cp = D.getCompanion(id);
      return cp ? `<span class="mini-tag">${escapeHtml(cp.name)}</span>` : '';
    }).join('');

    const card = $('equip-modal-card');
    card.className = 'modal-card';
    card.innerHTML = `
      <div class="modal-title">🎒 装備＆ステータス確認</div>
      <div class="shop-tabs">${tabsHtml}</div>
      <div class="equip-inspector-stats">
        <span>${c.flag} <b>${escapeHtml(p.name)}</b></span>
        <span>💰 ${p.gold}G</span>
        <span>❤️ ${p.hp}/${stats.maxHp}</span>
        <span>💧 ${p.mp}/${stats.maxMp}</span>
        <span>⚔️ ATK ${stats.atk}</span>
        <span>🛡️ DEF ${stats.def}</span>
        <span>💥 急所 ${Math.round(stats.crit * 100)}%</span>
        ${mult > 1 ? '<span class="mini-tag syn">🇯🇵匠の技 +25%適用中</span>' : ''}
      </div>
      <div class="equip-inspector-grid">${slotsHtml}</div>
      <div class="equip-inspector-extra">
        <div><b>📘 習得スキル：</b>${skillNames || 'なし'}</div>
        <div style="margin-top:4px;"><b>🚶 仲間 (${p.companions.length}人)：</b>${compNames || 'まだいません'}</div>
      </div>
      <div class="modal-actions" style="margin-top:12px;">
        <button class="btn primary" id="btn-close-equip">閉じる</button>
      </div>
    `;

    card.querySelectorAll('[data-epid]').forEach(btn => {
      btn.onclick = () => {
        Sfx.click();
        equipInspectPid = Number(btn.dataset.epid);
        renderEquipInspector();
      };
    });
    $('btn-close-equip').onclick = () => { Sfx.click(); closeEquipInspector(); };
  }

  // ==================== WIRE UP EVENTS ====================
  function bindEvents() {
    $('btn-mode-solo').onclick = enterSoloMode;
    $('btn-mode-host').onclick = enterHostMode;
    $('btn-mode-join').onclick = enterJoinMode;
    $('btn-add-human').onclick = addHumanSlot;
    $('btn-add-cpu').onclick = addCpuSlot;
    $('btn-leave-room').onclick = leaveRoom;
    $('btn-start-game').onclick = startGameFromLobby;
    $('btn-back-lobby').onclick = leaveRoom;

    $('select-boss').onchange = (e) => {
      selectedBossId = e.target.value;
      broadcastLobby();
    };

    $('btn-copy-link').onclick = () => {
      const url = getShareUrl(Net.getRoomCode());
      navigator.clipboard?.writeText(url).then(() => {
        $('btn-copy-link').textContent = '✅ コピーしました！';
        setTimeout(() => { $('btn-copy-link').textContent = '🔗 招待URLをコピー'; }, 1800);
      }).catch(() => {});
    };

    $('btn-open-equip').onclick = () => { Sfx.click(); openEquipInspector(); };
    $('equip-modal-overlay').onclick = (e) => {
      if (e.target === $('equip-modal-overlay')) { Sfx.click(); closeEquipInspector(); }
    };
    $('btn-zoom-in').onclick = () => { Sfx.click(); V.zoomBy(1.22); };
    $('btn-zoom-out').onclick = () => { Sfx.click(); V.zoomBy(0.82); };
    $('btn-cam-focus').onclick = () => { Sfx.click(); V.focusActivePlayer(); };
    $('btn-cam-overview').onclick = () => {
      Sfx.click();
      const ov = V.toggleOverview();
      $('btn-cam-overview').textContent = ov ? '🔍 通常表示' : '🗺️ 全体図';
    };
    $('btn-mute').onclick = () => {
      const m = Sfx.toggleMute();
      $('btn-mute').textContent = m ? '🔇' : '🔊';
    };

    // Auto-fill room code from URL query (?room=1234)
    const params = new URLSearchParams(window.location.search);
    const qRoom = params.get('room');
    if (qRoom) {
      $('input-room-code').value = qRoom;
      $('entry-status').textContent = `招待ルーム ${qRoom} が入力されています！「参加」ボタンを押してください。`;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    initHeroBalls();
    bindEvents();
    V.init($('board-canvas'), $('battle-canvas'), () => gameState);
    Sfx.playBgm('lobby');
  });
})();
