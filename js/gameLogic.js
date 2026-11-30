// Core Game Logic & State Management for Polandball Life Game
window.PBLifeLogic = (() => {
  const D = window.PBLifeData;
  const MAX_COMPANIONS = 999; // Unlimited companions!

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function createPlayer(pid, name, countryId, isCpu = false) {
    const c = D.getCountry(countryId);
    const p = {
      pid,
      name: name || c.name,
      countryId: c.id,
      isCpu,
      nodeId: 0,
      trail: [0],
      gold: c.gold,
      baseHp: c.maxHp,
      baseMp: c.maxMp,
      baseAtk: c.atk,
      baseDef: c.def,
      hp: c.maxHp,
      mp: c.maxMp,
      companions: [],
      equip: { weapon: null, head: null, body: null, shield: null, accessory: null },
      skills: [c.startSkill],
      expressTickets: 0,
      exactDice: 0,
      skipTurns: 0,
      waitingAtTown: null,
      buffs: { atkPct: 0, atkTurns: 0, defPct: 0, defTurns: 0, guarding: false },
      stats: {
        totalGoldEarned: c.gold,
        totalDamageDealt: 0,
        totalHealingDone: 0,
        badEventsHit: 0,
        odaSent: 0
      }
    };
    const st = computeStats(p);
    p.hp = st.maxHp;
    p.mp = st.maxMp;
    return p;
  }

  function getActiveSynergies(player) {
    const c = D.getCountry(player.countryId);
    const counts = {};
    const addReg = (reg) => { counts[reg] = (counts[reg] || 0) + 1; };
    addReg(c.region);
    for (const cid of player.companions) {
      const comp = D.getCompanion(cid);
      if (comp) addReg(comp.region);
    }
    const uniqueRegions = Object.keys(counts).length;
    return D.SYNERGIES.filter(syn => {
      if (syn.reqUniqueRegions) return uniqueRegions >= syn.reqUniqueRegions;
      return (counts[syn.reqRegion] || 0) >= syn.reqCount;
    });
  }

  function computeStats(player) {
    const c = D.getCountry(player.countryId);
    let maxHp = player.baseHp;
    let maxMp = player.baseMp;
    let atk = player.baseAtk;
    let def = player.baseDef;
    let crit = 0.08;
    let shopDiscount = 0;
    let goldBonus = 0;
    let badReduce = 0;
    let skillMult = 1.0;
    let healMult = 1.0;
    let mpDiscount = 0;
    let uniteBonus = 0;

    // Country passives
    if (c.passiveId === 'usa_firepower') crit += 0.15;
    if (c.passiveId === 'germany_wörk') goldBonus += 0.30;
    if (c.passiveId === 'uk_tea') { shopDiscount += 0.15; healMult += 0.25; }
    if (c.passiveId === 'poland_grit') badReduce += 0.35;
    if (c.passiveId === 'sweden_design') mpDiscount += 2;

    // Equipment
    const equipMult = c.passiveId === 'japan_craft' ? 1.25 : 1.0;
    for (const slot of ['weapon', 'head', 'body', 'shield', 'accessory']) {
      const eid = player.equip[slot];
      if (!eid) continue;
      const eq = D.getEquip(eid);
      if (!eq) continue;
      maxHp += Math.round((eq.hp || 0) * equipMult);
      maxMp += Math.round((eq.mp || 0) * equipMult);
      atk += Math.round((eq.atk || 0) * equipMult);
      def += Math.round((eq.def || 0) * equipMult);
      crit += (eq.crit || 0);
    }

    // Companions
    const compMult = c.passiveId === 'france_charm' ? 1.25 : 1.0;
    for (const cid of player.companions) {
      const comp = D.getCompanion(cid);
      if (!comp) continue;
      maxHp += Math.round(comp.hp * compMult);
      atk += Math.round(comp.atk * compMult);
      def += comp.def;
      maxMp += comp.mp;
    }

    // Synergies
    const synergies = getActiveSynergies(player);
    let allPct = 0;
    for (const syn of synergies) {
      const b = syn.bonuses;
      if (b.hp) maxHp += b.hp;
      if (b.mp) maxMp += b.mp;
      if (b.atk) atk += b.atk;
      if (b.def) def += b.def;
      if (b.crit) crit += b.crit;
      if (b.shopDiscount) shopDiscount += b.shopDiscount;
      if (b.goldBonus) goldBonus += b.goldBonus;
      if (b.badReduce) badReduce += b.badReduce;
      if (b.skillMult) skillMult += b.skillMult;
      if (b.allPct) allPct += b.allPct;
      if (b.uniteBonus) uniteBonus += b.uniteBonus;
    }

    if (allPct > 0) {
      maxHp = Math.round(maxHp * (1 + allPct));
      maxMp = Math.round(maxMp * (1 + allPct));
      atk = Math.round(atk * (1 + allPct));
      def = Math.round(def * (1 + allPct));
    }

    // Battle buffs
    if (player.buffs && player.buffs.atkTurns > 0) {
      atk = Math.round(atk * (1 + player.buffs.atkPct));
    }
    if (player.buffs && player.buffs.defTurns > 0) {
      def = Math.round(def * (1 + player.buffs.defPct));
    }

    return {
      maxHp,
      maxMp,
      atk,
      def,
      crit: Math.min(0.75, crit),
      shopDiscount: Math.min(0.4, shopDiscount),
      goldBonus,
      badReduce: Math.min(0.7, badReduce),
      skillMult,
      healMult,
      mpDiscount,
      uniteBonus,
      synergies
    };
  }

  function createGameState(playerConfigs, bossId = 'random') {
    const players = playerConfigs.map((cfg, idx) =>
      createPlayer(idx, cfg.name, cfg.countryId, !!cfg.isCpu)
    );
    const chosenBoss = bossId === 'random'
      ? pick(D.BOSSES).id
      : (D.getBoss(bossId)?.id || D.BOSSES[0].id);

    return {
      phase: 'board', // 'board' | 'battle' | 'result'
      turn: 1,
      activePid: 0,
      subPhase: 'roll', // 'roll' | 'branch' | 'event' | 'town' | 'town_wait'
      pendingSteps: 0,
      lastDice: null,
      checkpointStage: 0,
      uniteGauge: 20,
      bossId: chosenBoss,
      defeatedMidBosses: [],
      claimedEquipment: [],
      players,
      townShop: null,
      shopTab: 'companion', // Shared across all multiplayer screens!
      branchInfo: null,     // Shared across all multiplayer screens!
      treasureChoice: null, // Shared across all multiplayer screens!
      modal: null,
      battle: null,
      awards: null,
      logs: [`🎲 「ポーランドボール 人生ゲーム」スタート！全員で協力して世界を一周し、中ボス・ラスボスを倒そう！`]
    };
  }

  function getAllOwnedCompanions(state) {
    const owned = new Set();
    for (const pl of (state && state.players) || []) {
      for (const cid of (pl.companions || [])) owned.add(cid);
    }
    return owned;
  }

  function getAllClaimedEquipment(state) {
    const claimed = new Set((state && state.claimedEquipment) || []);
    for (const pl of (state && state.players) || []) {
      if (!pl.equip) continue;
      for (const eid of Object.values(pl.equip)) {
        if (eid) claimed.add(eid);
      }
    }
    return claimed;
  }

  function markEquipmentClaimed(state, equipId) {
    if (!state || !equipId) return;
    if (!state.claimedEquipment) state.claimedEquipment = [];
    if (!state.claimedEquipment.includes(equipId)) state.claimedEquipment.push(equipId);
  }

  function addLog(state, text) {
    state.logs.unshift(text);
    if (state.logs.length > 40) state.logs.length = 40;
  }

  function clampVitals(player) {
    const st = computeStats(player);
    player.hp = Math.max(0, Math.min(st.maxHp, player.hp));
    player.mp = Math.max(0, Math.min(st.maxMp, player.mp));
  }

  function getItemPrice(player, baseCost) {
    const st = computeStats(player);
    return Math.max(50, Math.round(baseCost * (1 - st.shopDiscount)));
  }

  function generateTownShop(state, townTier, isFinalTown = false) {
    const tier = townTier || 1;
    const ownedComps = getAllOwnedCompanions(state);
    const claimedEquips = getAllClaimedEquipment(state);
    const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

    // Companions: exclude anyone already owned by ANY player!
    const minCompTier = isFinalTown ? 3 : Math.max(1, tier - 1);
    let comps = D.COMPANIONS.filter(c => !ownedComps.has(c.id) && c.tier <= tier && c.tier >= minCompTier);
    if (comps.length < 5) {
      const extra = D.COMPANIONS.filter(c => !ownedComps.has(c.id) && !comps.includes(c));
      comps = comps.concat(shuffle(extra));
    }

    // Equipment: exclude any item already claimed/owned by ANY player!
    const normalPool = isFinalTown
      ? D.EQUIPMENT.filter(e => !e.rare && !claimedEquips.has(e.id) && e.tier === 3)
      : D.EQUIPMENT.filter(e => !e.rare && !claimedEquips.has(e.id) && (e.tier === tier || (tier > 1 && e.tier === tier - 1)));
    const fallbackPool = D.EQUIPMENT.filter(e => !e.rare && !claimedEquips.has(e.id));
    const pool = normalPool.length >= 5 ? normalPool : fallbackPool;

    // Pick at least 1 per slot when available so all 5 slots (武器/頭/体/盾/アクセ) appear!
    const chosenEquips = [];
    const usedIds = new Set();
    for (const slot of ['weapon', 'head', 'body', 'shield', 'accessory']) {
      const slotItems = shuffle(pool.filter(e => e.slot === slot && !usedIds.has(e.id)));
      if (slotItems.length) {
        chosenEquips.push(slotItems[0]);
        usedIds.add(slotItems[0].id);
      }
    }
    for (const eq of shuffle(pool)) {
      if (chosenEquips.length >= 8) break;
      if (!usedIds.has(eq.id)) {
        chosenEquips.push(eq);
        usedIds.add(eq.id);
      }
    }

    // Very rare chance (~7%, or 14% at Final Base!) to stock 1 unclaimed Ultra-Rare Legendary item!
    const rarePool = D.EQUIPMENT.filter(e => e.rare && !claimedEquips.has(e.id));
    if (rarePool.length && Math.random() < (isFinalTown ? 0.14 : 0.07)) {
      const rareItem = pick(rarePool);
      chosenEquips.unshift(rareItem);
      if (chosenEquips.length > 8) chosenEquips.length = 8;
    }

    const skills = D.SKILLS.filter(s => s.tier === tier || (tier > 1 && s.tier === tier - 1));
    return {
      tier,
      isFinalTown: !!isFinalTown,
      companions: shuffle(comps).slice(0, 5).map(c => c.id),
      equipment: chosenEquips.map(e => e.id),
      skills: shuffle(skills).slice(0, 4).map(s => s.id)
    };
  }

  function rollDice(state, useExpress = false, exactRoll = null) {
    const p = state.players[state.activePid];
    if (!p || state.phase !== 'board') return null;

    // If waiting at checkpoint town for other players
    if (p.waitingAtTown !== null) {
      const townNode = D.getNode(p.waitingAtTown);
      state.subPhase = 'town_wait';
      state.shopTab = 'companion';
      state.townShop = generateTownShop(state, townNode.townTier || 1, !!townNode.isFinalTown);
      return { waitingAtTown: true };
    }

    const wanted = Number(exactRoll);
    if (wanted >= 1 && wanted <= 6 && (p.exactDice || 0) > 0) {
      p.exactDice--;
      const rolls = [wanted];
      state.lastDice = wanted;
      state.lastRolls = rolls;
      state.pendingSteps = wanted;
      addLog(state, `🎯 ${D.getCountry(p.countryId).flag} ${p.name} は【狙い撃ちダイス】で好きな目【${wanted}】を出した！`);
      return { roll: wanted, rolls, usedExact: true };
    }

    const doExpress = useExpress && (p.expressTickets || 0) > 0;
    const rolls = doExpress ? [randInt(1, 6), randInt(1, 6)] : [randInt(1, 6)];
    if (doExpress) p.expressTickets--;
    const roll = rolls.reduce((a, b) => a + b, 0);
    state.lastDice = roll;
    state.lastRolls = rolls;
    state.pendingSteps = roll;
    addLog(state, doExpress
      ? `🚄 ${D.getCountry(p.countryId).flag} ${p.name} は特急チケットでサイコロ2個振り！【${rolls[0]}＋${rolls[1]}＝${roll}】！`
      : `🎲 ${D.getCountry(p.countryId).flag} ${p.name} はサイコロで【${roll}】を出した！`);
    return { roll, rolls, usedExpress: doExpress };
  }

  function previewBranchLanding(state, branchNode, choiceIdx) {
    if (!branchNode || !branchNode.next || !branchNode.next[choiceIdx]) return null;
    let curId = branchNode.next[choiceIdx];
    let stepsLeft = Math.max(0, state.pendingSteps - 1);
    const defeated = state.defeatedMidBosses || [];

    while (stepsLeft > 0) {
      const n = D.getNode(curId);
      if (!n) break;
      if (n.type === 'town' || n.type === 'boss') break;
      if (n.type === 'midboss' && n.midBossId && !defeated.includes(n.midBossId)) break;
      if (!n.next || n.next.length === 0 || n.next.length > 1) break;
      curId = n.next[0];
      stepsLeft--;
    }

    const landNode = D.getNode(curId);
    const meta = D.NODE_META[landNode.type] || { icon: '📍', name: 'マス' };
    return {
      nodeId: landNode.id,
      type: landNode.type,
      icon: meta.icon,
      name: meta.name,
      city: landNode.city || ''
    };
  }

  // Advances 1 step; returns status: 'moved' | 'branch' | 'arrived_town' | 'arrived_midboss' | 'arrived_boss' | 'arrived_land'
  function stepPlayerOnce(state) {
    const p = state.players[state.activePid];
    if (!p || state.pendingSteps <= 0) return { status: 'done' };

    const curNode = D.getNode(p.nodeId);
    if (!curNode.next || curNode.next.length === 0) {
      state.pendingSteps = 0;
      return { status: 'arrived_land', nodeId: p.nodeId };
    }

    if (curNode.next.length > 1) {
      state.subPhase = 'branch';
      state.branchInfo = {
        nodeId: curNode.id,
        label: curNode.label || 'ルート分岐',
        city: curNode.city || '',
        branchLabels: curNode.branchLabels || ['ルート1', 'ルート2'],
        previews: [
          previewBranchLanding(state, curNode, 0),
          previewBranchLanding(state, curNode, 1)
        ]
      };
      return { status: 'branch', node: curNode };
    }

    const nextId = curNode.next[0];
    p.nodeId = nextId;
    p.trail.unshift(nextId);
    if (p.trail.length > 40) p.trail.length = 40;
    state.pendingSteps--;

    const nextNode = D.getNode(nextId);
    // Stop automatically at checkpoint towns!
    if (nextNode.type === 'town') {
      state.pendingSteps = 0;
      return { status: 'arrived_town', nodeId: nextId };
    }
    // Stop automatically at undefeated mid-bosses!
    if (nextNode.type === 'midboss' && nextNode.midBossId && !(state.defeatedMidBosses || []).includes(nextNode.midBossId)) {
      state.pendingSteps = 0;
      return { status: 'arrived_midboss', nodeId: nextId };
    }
    if (nextNode.type === 'boss') {
      state.pendingSteps = 0;
      return { status: 'arrived_boss', nodeId: nextId };
    }
    if (state.pendingSteps <= 0) {
      return { status: 'arrived_land', nodeId: nextId };
    }
    return { status: 'moved', nodeId: nextId, remaining: state.pendingSteps };
  }

  function chooseBranch(state, choiceIndex) {
    const p = state.players[state.activePid];
    const curNode = D.getNode(p.nodeId);
    if (!curNode.next || curNode.next.length < 2) return false;
    const idx = choiceIndex === 1 ? 1 : 0;
    const nextId = curNode.next[idx];
    p.nodeId = nextId;
    p.trail.unshift(nextId);
    if (p.trail.length > 40) p.trail.length = 40;
    state.pendingSteps = Math.max(0, state.pendingSteps - 1);
    const label = (curNode.branchLabels && curNode.branchLabels[idx]) || `ルート${idx + 1}`;
    addLog(state, `🔀 ${p.name} は「${label}」を選んだ！`);
    state.branchInfo = null;
    state.subPhase = 'moving';
    return true;
  }

  function giveFreeCompanion(state, player, tier) {
    if (player.companions.length >= MAX_COMPANIONS) return null;
    const ownedComps = getAllOwnedCompanions(state);
    let pool = D.COMPANIONS.filter(c => c.tier <= tier && !ownedComps.has(c.id));
    if (pool.length === 0) {
      pool = D.COMPANIONS.filter(c => !ownedComps.has(c.id));
    }
    if (pool.length === 0) return null;
    const chosen = pick(pool);
    player.companions.push(chosen.id);
    const st = computeStats(player);
    player.hp = Math.min(st.maxHp, player.hp + chosen.hp);
    player.mp = Math.min(st.maxMp, player.mp + chosen.mp);
    return chosen;
  }

  function equipScore(eq) {
    if (!eq) return -1;
    return (eq.rare ? 1000 : 0) + eq.tier * 200 + (eq.atk || 0) * 2 + (eq.def || 0) * 2 + (eq.hp || 0) * 0.4 + (eq.mp || 0);
  }

  function pickFreeEquip(state, tier) {
    const claimed = getAllClaimedEquipment(state);
    const rarePool = D.EQUIPMENT.filter(e => e.rare && !claimed.has(e.id));
    if (rarePool.length && Math.random() < 0.08) {
      return pick(rarePool);
    }
    let pool = D.EQUIPMENT.filter(e => !e.rare && e.tier === tier && !claimed.has(e.id));
    if (!pool.length) pool = D.EQUIPMENT.filter(e => !e.rare && e.tier <= tier && !claimed.has(e.id));
    if (!pool.length) pool = D.EQUIPMENT.filter(e => !claimed.has(e.id));
    return pool.length ? pick(pool) : null;
  }

  function resolveTreasureChoice(state, pid, take) {
    const p = state.players[pid];
    const tc = state.treasureChoice;
    if (!p || !tc || state.subPhase !== 'treasure_choice') return { ok: false };
    const eq = D.getEquip(tc.equipId);
    state.treasureChoice = null;
    if (!eq) {
      return { ok: true, took: false };
    }
    if (take) {
      const prevMaxHp = computeStats(p).maxHp;
      const prevMaxMp = computeStats(p).maxMp;
      p.equip[eq.slot] = eq.id;
      markEquipmentClaimed(state, eq.id);
      const nextSt = computeStats(p);
      if (nextSt.maxHp > prevMaxHp) p.hp += (nextSt.maxHp - prevMaxHp);
      if (nextSt.maxMp > prevMaxMp) p.mp += (nextSt.maxMp - prevMaxMp);
      clampVitals(p);
      addLog(state, `🎁 ${p.name} は【${eq.icon} ${eq.name}】を装備した！`);
      return { ok: true, took: true, equip: eq };
    } else {
      const sellGold = tc.sellGold || Math.round(eq.cost * 0.45);
      p.gold += sellGold;
      p.stats.totalGoldEarned += sellGold;
      addLog(state, `💰 ${p.name} は【${eq.name}】を見送り、売却して +${sellGold}G 獲得！`);
      return { ok: true, took: false, sellGold };
    }
  }

  function giveFreeEquip(state, player, tier) {
    const chosen = pickFreeEquip(state, tier);
    if (!chosen) {
      const bonusGold = 800 * tier;
      player.gold += bonusGold;
      player.stats.totalGoldEarned += bonusGold;
      return { equip: null, sold: true, sellGold: bonusGold };
    }
    markEquipmentClaimed(state, chosen.id);
    const curId = player.equip[chosen.slot];
    const cur = curId ? D.getEquip(curId) : null;
    if (!cur || equipScore(cur) <= equipScore(chosen)) {
      player.equip[chosen.slot] = chosen.id;
      clampVitals(player);
      return { equip: chosen, sold: false };
    } else {
      const sellGold = Math.round(chosen.cost * 0.45);
      player.gold += sellGold;
      player.stats.totalGoldEarned += sellGold;
      return { equip: chosen, sold: true, sellGold };
    }
  }

  function giveFreeSkill(player, tier) {
    const pool = D.SKILLS.filter(s => s.tier <= tier && !player.skills.includes(s.id));
    if (pool.length === 0) return null;
    const chosen = pick(pool);
    player.skills.push(chosen.id);
    return chosen;
  }

  function resolveLanding(state) {
    const p = state.players[state.activePid];
    const node = D.getNode(p.nodeId);
    const c = D.getCountry(p.countryId);
    const st = computeStats(p);
    const tier = Math.min(3, node.area || 1);

    if (node.type === 'boss') {
      startBossBattle(state);
      return { kind: 'boss' };
    }

    if (node.type === 'midboss') {
      if (node.midBossId && !(state.defeatedMidBosses || []).includes(node.midBossId)) {
        startMidBossBattle(state, node.midBossId);
        return { kind: 'midboss' };
      }
      state.modal = {
        kind: 'good',
        title: '🏆 突破済みの中ボス拠点！',
        body: 'この中ボスはすでにみんなで協力して撃破済み！勝利の記念ボーナスをもらった！',
        effects: ['💰 +300G 獲得！']
      };
      p.gold += 300;
      p.stats.totalGoldEarned += 300;
      state.subPhase = 'event';
      return state.modal;
    }

    if (node.type === 'town') {
      const bonus = Math.round((350 * tier) * (1 + st.goldBonus));
      p.gold += bonus;
      p.stats.totalGoldEarned += bonus;
      p.hp = st.maxHp;
      p.mp = st.maxMp;
      p.waitingAtTown = node.id;
      state.shopTab = 'companion';
      state.townShop = generateTownShop(state, node.townTier || tier, !!node.isFinalTown);
      state.subPhase = 'town';
      addLog(state, `🏘️ ${c.flag} ${p.name} が【${node.label.replace('\n', ' ')}】に到着！到達ボーナス +${bonus}G & HP/MP全回復！`);
      return { kind: 'town', bonus };
    }

    if (node.type === 'money') {
      const gain = Math.round((node.amount || 450) * (1 + st.goldBonus));
      p.gold += gain;
      p.stats.totalGoldEarned += gain;
      const mev = pick(D.MONEY_EVENTS);
      state.modal = {
        kind: 'good',
        title: mev.title,
        body: mev.desc,
        effects: [`💰 +${gain}G 獲得！（現在の所持金: ${p.gold}G）`]
      };
      addLog(state, `💰 ${p.name}：${mev.title}（+${gain}G）`);
      state.subPhase = 'event';
      return state.modal;
    }

    if (node.type === 'ally') {
      const comp = giveFreeCompanion(state, p, tier);
      if (comp) {
        state.modal = {
          kind: 'good',
          title: `🤝 新しい仲間「${comp.name}」が加入！`,
          body: `${comp.desc}。パーティの後ろについて一緒に徒歩で旅をしてくれる！`,
          companionBallId: comp.ballId,
          effects: [`HP+${comp.hp} / ATK+${comp.atk} / DEF+${comp.def} / MP+${comp.mp}`]
        };
        addLog(state, `🤝 ${p.name} のパーティに【${comp.name}】が仲間入り！`);
      } else {
        const gain = 550 * tier;
        p.gold += gain;
        p.stats.totalGoldEarned += gain;
        state.modal = {
          kind: 'good',
          title: '🤝 友好国からの差し入れ！',
          body: '世界中の仲間がすでに全員集合済みのため、代わりに旅費の支援を受け取った！',
          effects: [`+${gain}G 獲得！`]
        };
        addLog(state, `🤝 ${p.name} は友好国からの差し入れで +${gain}G 獲得！`);
      }
      state.subPhase = 'event';
      return state.modal;
    }

    if (node.type === 'treasure') {
      const chosen = pickFreeEquip(state, tier);
      if (!chosen) {
        const bonusGold = 800 * tier;
        p.gold += bonusGold;
        p.stats.totalGoldEarned += bonusGold;
        state.modal = {
          kind: 'good',
          title: '🎁 宝箱から大量の金貨を発見！',
          body: 'レア装備はすでにすべて発見済みだったため、代わりに金貨を手に入れた！',
          effects: [`+${bonusGold}G 獲得！`]
        };
        addLog(state, `🎁 ${p.name} は宝箱から +${bonusGold}G 獲得！`);
        state.subPhase = 'event';
        return state.modal;
      }
      state.treasureChoice = {
        equipId: chosen.id,
        sellGold: Math.round(chosen.cost * 0.45),
        title: `${chosen.rare ? '🌟超レア発見！！' : '🎁 宝箱から'}【${chosen.icon} ${chosen.name}】を発見！`,
        body: chosen.desc
      };
      state.subPhase = 'treasure_choice';
      return { kind: 'treasure_choice', equipId: chosen.id };
    }

    if (node.type === 'skill') {
      const sk = giveFreeSkill(p, tier);
      if (sk) {
        state.modal = {
          kind: 'good',
          title: `📘 新スキル【${sk.icon} ${sk.name}】を習得！`,
          body: sk.desc,
          effects: [`消費MP: ${sk.mpCost}（ラスボス戦で使用可能！）`]
        };
        addLog(state, `📘 ${p.name} は新スキル【${sk.name}】を習得！`);
      } else {
        p.baseAtk += 3;
        p.baseMp += 4;
        clampVitals(p);
        state.modal = {
          kind: 'good',
          title: '📘 極意の研鑽！',
          body: 'すでに多くのスキルを極めている！基礎能力が上がった！',
          effects: ['基本ATK+3 / 基本MP+4']
        };
      }
      state.subPhase = 'event';
      return state.modal;
    }

    if (node.type === 'coop') {
      const ev = pick(D.COOP_EVENTS);
      const effs = [];
      for (const pl of state.players) {
        const pst = computeStats(pl);
        if (ev.effect.allGold) {
          const g = Math.round(ev.effect.allGold * (1 + pst.goldBonus));
          pl.gold += g;
          pl.stats.totalGoldEarned += g;
        }
        if (ev.effect.allAtk) pl.baseAtk += ev.effect.allAtk;
        if (ev.effect.allDef) pl.baseDef += ev.effect.allDef;
        if (ev.effect.allHp) pl.baseHp += ev.effect.allHp;
        if (ev.effect.allMp) pl.baseMp += ev.effect.allMp;
        if (ev.effect.healAll) {
          const nst = computeStats(pl);
          pl.hp = nst.maxHp;
          pl.mp = nst.maxMp;
        }
        clampVitals(pl);
      }
      if (ev.effect.allGold) effs.push(`全員 +${ev.effect.allGold}G 獲得！`);
      if (ev.effect.allAtk) effs.push(`全員 ATK+${ev.effect.allAtk} / DEF+${ev.effect.allDef}`);
      if (ev.effect.allHp) effs.push(`全員 最大HP+${ev.effect.allHp} & HP/MP全回復！`);
      if (ev.effect.allMp) effs.push(`全員 MP+${ev.effect.allMp}`);
      if (ev.effect.unite) {
        state.uniteGauge = Math.min(100, state.uniteGauge + ev.effect.unite);
        effs.push(`連帯ゲージ +${ev.effect.unite}%（現在 ${state.uniteGauge}%）`);
      }
      state.modal = { kind: 'coop', title: ev.title, body: ev.desc, effects: effs };
      addLog(state, `🌐 ${p.name} が協力イベント【${ev.title}】を発動！`);
      state.subPhase = 'event';
      return state.modal;
    }

    if (node.type === 'good') {
      const ev = pick(D.GOOD_EVENTS);
      const effs = [];
      const e = ev.effect;
      if (e.gold) {
        const g = Math.round(e.gold * (1 + st.goldBonus));
        p.gold += g;
        p.stats.totalGoldEarned += g;
        effs.push(`+${g}G 獲得！`);
      }
      if (e.atk) { p.baseAtk += e.atk; effs.push(`基本ATK +${e.atk}`); }
      if (e.def) { p.baseDef += e.def; effs.push(`基本DEF +${e.def}`); }
      if (e.hp) { p.baseHp += e.hp; p.hp += e.hp; effs.push(`最大HP +${e.hp}`); }
      if (e.mp) { p.baseMp += e.mp; p.mp += e.mp; effs.push(`最大MP +${e.mp}`); }
      if (e.exactDice) {
        p.exactDice = (p.exactDice || 0) + e.exactDice;
        effs.push(`🎯 狙い撃ちダイス +${e.exactDice}（好きな目1〜6を選べる！）`);
      }
      let compBall = null;
      if (e.freeCompanion) {
        const comp = giveFreeCompanion(state, p, tier);
        if (comp) {
          compBall = comp.ballId;
          effs.push(`仲間【${comp.name}】が加入！`);
        } else {
          p.gold += 500;
          p.stats.totalGoldEarned += 500;
          effs.push('世界中の仲間が全員加入済のため +500G 獲得！');
        }
      }
      if (e.freeEquip) {
        const chosen = pickFreeEquip(state, tier);
        if (chosen) {
          clampVitals(p);
          state.treasureChoice = {
            equipId: chosen.id,
            sellGold: Math.round(chosen.cost * 0.45),
            title: `✨ ${ev.title}`,
            body: `${ev.desc}（${chosen.icon} ${chosen.name}：${chosen.desc}）`
          };
          addLog(state, `✨ ${p.name}：【${ev.title}】で【${chosen.name}】を発見！`);
          state.subPhase = 'treasure_choice';
          return { kind: 'treasure_choice', equipId: chosen.id };
        } else {
          const bonusGold = 800 * tier;
          p.gold += bonusGold;
          p.stats.totalGoldEarned += bonusGold;
          effs.push(`装備コンプリート報酬 (+${bonusGold}G)`);
        }
      }
      if (e.freeSkill) {
        const sk = giveFreeSkill(p, tier);
        effs.push(sk ? `スキル【${sk.name}】を習得！` : '基本ATK+2 / MP+4');
        if (!sk) { p.baseAtk += 2; p.baseMp += 4; }
      }
      clampVitals(p);
      state.modal = { kind: 'good', title: `✨ ${ev.title}`, body: ev.desc, effects: effs, companionBallId: compBall };
      addLog(state, `✨ ${p.name}：【${ev.title}】`);
      state.subPhase = 'event';
      return state.modal;
    }

    if (node.type === 'bad') {
      const ev = pick(D.BAD_EVENTS);
      p.stats.badEventsHit++;

      // Switzerland Neutrality check!
      if (c.passiveId === 'swiss_neutral' && Math.random() < 0.35) {
        state.modal = {
          kind: 'good',
          title: `🇨🇭 永世中立で回避！`,
          body: `「${ev.title}」が発生したが、スイスは華麗に中立を宣言して完全に回避した！`,
          effects: ['被害ゼロ！']
        };
        addLog(state, `🇨🇭 ${p.name} は永世中立で悪いイベントを完全回避！`);
        state.subPhase = 'event';
        return state.modal;
      }

      // Poland Toilet Special!
      if (ev.isToilet && c.passiveId === 'poland_grit') {
        const gain = 600;
        p.gold += gain;
        p.stats.totalGoldEarned += gain;
        state.modal = {
          kind: 'good',
          title: '🇵🇱 プロの配管工にお任せ！',
          body: 'トイレが詰まったが、ポーランドが華麗に修理して逆に高額な報酬をもらった！',
          effects: [`+${gain}G 獲得！！`]
        };
        addLog(state, `🇵🇱 ${p.name} はトイレを華麗に修理して +${gain}G 稼いだ！`);
        state.subPhase = 'event';
        return state.modal;
      }

      const effs = [];
      const e = ev.effect;
      const mult = 1 - st.badReduce;
      if (e.gold) {
        const loss = Math.min(p.gold, Math.round(Math.abs(e.gold) * mult));
        p.gold -= loss;
        effs.push(`-${loss}G 失った…`);
      }
      if (e.goldPct) {
        const loss = Math.round(p.gold * Math.abs(e.goldPct) * mult);
        p.gold = Math.max(0, p.gold - loss);
        effs.push(`インフレで -${loss}G 失った…`);
      }
      if (e.dmg) {
        const dmg = Math.max(5, Math.round(e.dmg * mult));
        p.hp = Math.max(10, p.hp - dmg);
        effs.push(`HP -${dmg} ダメージ！（残りHP: ${p.hp}）`);
      }
      if (e.skipTurn) {
        p.skipTurns += e.skipTurn;
        effs.push('次のターンは1回休み…');
      }
      state.modal = { kind: 'bad', title: `⚡ ${ev.title}`, body: ev.desc, effects: effs };
      addLog(state, `⚡ ${p.name}：【${ev.title}】`);
      state.subPhase = 'event';
      return state.modal;
    }

    // Fallback (e.g. landing exactly on a branch node -> grant Exact Dice item!)
    p.exactDice = (p.exactDice || 0) + 1;
    state.subPhase = 'event';
    state.modal = {
      kind: 'good',
      title: '🎯 狙い撃ちダイスをゲット！',
      body: '分岐点の案内所で特別アイテムをもらった！次のターン以降、好きなサイコロの目（1〜6）を自由に選べるぞ！',
      effects: [`🎯 狙い撃ちダイス +1（所持数: ${p.exactDice}個）`]
    };
    addLog(state, `🎯 ${p.name} は【狙い撃ちダイス】を手に入れた！（所持:${p.exactDice}個）`);
    return state.modal;
  }

  // Town actions: Buy Companion / Equip / Skill / Exact Dice / ODA Transfer / Wait Work or Train
  function townBuy(state, pid, category, itemId) {
    const p = state.players[pid];
    if (!p) return { ok: false, msg: 'プレイヤーが見つかりません' };

    if (category === 'companion') {
      if (p.companions.length >= MAX_COMPANIONS) return { ok: false, msg: '仲間がいっぱいです！' };
      if (getAllOwnedCompanions(state).has(itemId)) return { ok: false, msg: 'すでに誰かの仲間になっています！' };
      const comp = D.getCompanion(itemId);
      if (!comp) return { ok: false, msg: '無効な仲間です' };
      const price = getItemPrice(p, comp.cost);
      if (p.gold < price) return { ok: false, msg: 'お金が足りません！' };
      p.gold -= price;
      p.companions.push(comp.id);
      const st = computeStats(p);
      p.hp = st.maxHp;
      p.mp = st.maxMp;
      addLog(state, `🤝 ${p.name} は【${comp.name}】を仲間に迎えた！（-${price}G）`);
      return { ok: true, msg: `${comp.name} が仲間になった！` };
    }

    if (category === 'equipment') {
      const eq = D.getEquip(itemId);
      if (!eq) return { ok: false, msg: '無効な装備です' };
      if (getAllClaimedEquipment(state).has(eq.id)) return { ok: false, msg: 'すでに誰かが所持している装備です！' };
      const price = getItemPrice(p, eq.cost);
      if (p.gold < price) return { ok: false, msg: 'お金が足りません！' };
      p.gold -= price;
      p.equip[eq.slot] = eq.id;
      markEquipmentClaimed(state, eq.id);
      const st = computeStats(p);
      p.hp = st.maxHp;
      p.mp = st.maxMp;
      addLog(state, `🛡️ ${p.name} は【${eq.name}】を購入・装備した！（-${price}G）`);
      return { ok: true, msg: `${eq.name} を装備した！` };
    }

    if (category === 'skill') {
      const sk = D.getSkill(itemId);
      if (!sk) return { ok: false, msg: '無効なスキルです' };
      if (p.skills.includes(sk.id)) return { ok: false, msg: 'すでに習得済みです！' };
      const price = getItemPrice(p, sk.cost);
      if (p.gold < price) return { ok: false, msg: 'お金が足りません！' };
      p.gold -= price;
      p.skills.push(sk.id);
      addLog(state, `📘 ${p.name} はスキル【${sk.name}】を習得した！（-${price}G）`);
      return { ok: true, msg: `${sk.name} を習得した！` };
    }

    if (category === 'exact_dice') {
      const price = getItemPrice(p, 700);
      if (p.gold < price) return { ok: false, msg: 'お金が足りません！' };
      p.gold -= price;
      p.exactDice = (p.exactDice || 0) + 1;
      addLog(state, `🎯 ${p.name} は【狙い撃ちダイス（好きな目1〜6）】を購入！（-${price}G）`);
      return { ok: true, msg: '狙い撃ちダイスを購入した！' };
    }

    if (category === 'express') {
      const price = getItemPrice(p, 320);
      if (p.gold < price) return { ok: false, msg: 'お金が足りません！' };
      p.gold -= price;
      p.expressTickets = (p.expressTickets || 0) + 1;
      addLog(state, `🚄 ${p.name} は特急チケット（サイコロ2個振り）を購入！（-${price}G）`);
      return { ok: true, msg: '特急チケットを購入した！' };
    }

    return { ok: false, msg: '不明なカテゴリ' };
  }

  function townOdaSend(state, fromPid, toPid, amount = 300) {
    const from = state.players[fromPid];
    const to = state.players[toPid];
    if (!from || !to || fromPid === toPid) return { ok: false, msg: '送金先が無効です' };
    if (from.gold < amount) return { ok: false, msg: 'お金が足りません！' };
    from.gold -= amount;
    to.gold += amount;
    from.stats.odaSent += amount;
    to.stats.totalGoldEarned += amount;
    state.uniteGauge = Math.min(100, state.uniteGauge + 8);
    addLog(state, `💝 ${from.name} が ${to.name} にODA支援 ${amount}G を送った！（連帯ゲージ+8%）`);
    return { ok: true, msg: `${to.name} に ${amount}G を支援した！（連帯ゲージ+8%）` };
  }

  function townWaitAction(state, pid, action) {
    const p = state.players[pid];
    if (!p) return null;
    const st = computeStats(p);
    if (action === 'work') {
      const gain = Math.round(380 * (1 + st.goldBonus));
      p.gold += gain;
      p.stats.totalGoldEarned += gain;
      addLog(state, `💼 ${p.name} は町でアルバイトをして +${gain}G 稼いだ！`);
      return { msg: `アルバイトで +${gain}G 獲得！` };
    }
    if (action === 'train') {
      p.baseAtk += 2;
      p.baseDef += 2;
      p.baseHp += 10;
      const nst = computeStats(p);
      p.hp = nst.maxHp;
      addLog(state, `💪 ${p.name} は町で特訓して ATK+2 / DEF+2 / HP+10！`);
      return { msg: `特訓で ATK+2 / DEF+2 / HP+10！` };
    }
    return null;
  }

  // End current player's board turn & check checkpoint synchronization!
  function finishBoardTurn(state) {
    state.modal = null;
    state.townShop = null;

    // Check if ALL players have reached the current checkpoint town!
    const checkpointTownIds = D.CHECKPOINT_TOWNS;
    const targetTownId = checkpointTownIds[state.checkpointStage];
    if (targetTownId !== undefined) {
      const allArrived = state.players.every(p => p.waitingAtTown === targetTownId);
      if (allArrived) {
        state.checkpointStage++;
        for (const p of state.players) {
          p.waitingAtTown = null;
          const st = computeStats(p);
          p.hp = st.maxHp;
          p.mp = st.maxMp;
        }
        if (state.checkpointStage >= checkpointTownIds.length) {
          addLog(state, `🗽 全員がニューヨーク国連本部に集結！いざ大西洋を越えてラスボス城へ最終進撃だ！！`);
        } else {
          addLog(state, `🎺 全員がチェックポイントに集結！次の大陸へ出発だ！！`);
        }
      }
    }

    // Advance to next player
    state.activePid = (state.activePid + 1) % state.players.length;
    if (state.activePid === 0) state.turn++;
    state.subPhase = 'roll';
    state.lastDice = null;
    state.pendingSteps = 0;
    return { transitionedToBoss: false };
  }

  // === MID-BOSS & FINAL BOSS BATTLES ===
  function startMidBossBattle(state, midBossId) {
    const boss = D.getMidBoss(midBossId);
    const n = state.players.length;
    const bossMaxHp = boss.baseHp + boss.hpPerExtraPlayer * (n - 1);
    const bossAtk = boss.baseAtk + boss.atkPerExtraPlayer * (n - 1);

    for (const p of state.players) {
      const st = computeStats(p);
      p.hp = st.maxHp;
      p.mp = st.maxMp;
      p.buffs = { atkPct: 0, atkTurns: 0, defPct: 0, defTurns: 0, guarding: false };
    }

    state.phase = 'battle';
    state.battle = {
      isMidBoss: true,
      midBossId: boss.id,
      rewardGold: boss.rewardGold || 700,
      bossId: boss.id,
      bossName: boss.name,
      bossBallId: boss.ballId,
      bossHp: bossMaxHp,
      bossMaxHp,
      bossAtk,
      bossDef: boss.def,
      bossDebuffAtk: 0,
      bossDebuffDef: 0,
      bossShieldTurns: 0,
      bossTurnCount: 0,
      actingPid: 0,
      round: 1,
      winner: null,
      lastEffect: null,
      logs: [
        `👹 中ボス【${boss.name}】が現れた！（参加人数${n}人調整：HP ${bossMaxHp}）`,
        boss.intro
      ]
    };
    addLog(state, `👹 中ボス戦スタート！全員で【${boss.name}】を撃破せよ！`);
  }

  function startBossBattle(state) {
    const boss = D.getBoss(state.bossId);
    const n = state.players.length;
    const bossMaxHp = boss.baseHp + boss.hpPerExtraPlayer * (n - 1);
    const bossAtk = boss.baseAtk + boss.atkPerExtraPlayer * (n - 1);

    for (const p of state.players) {
      p.nodeId = D.BOSS_NODE_ID;
      p.trail.unshift(D.BOSS_NODE_ID);
      const st = computeStats(p);
      p.hp = st.maxHp;
      p.mp = st.maxMp;
      p.buffs = { atkPct: 0, atkTurns: 0, defPct: 0, defTurns: 0, guarding: false };
    }

    state.phase = 'battle';
    state.battle = {
      isMidBoss: false,
      bossId: boss.id,
      bossName: boss.name,
      bossBallId: boss.ballId,
      bossHp: bossMaxHp,
      bossMaxHp,
      bossAtk,
      bossDef: boss.def,
      bossDebuffAtk: 0,
      bossDebuffDef: 0,
      bossShieldTurns: 0,
      bossTurnCount: 0,
      actingPid: 0,
      round: 1,
      winner: null,
      lastEffect: null,
      logs: [
        `💀 ラスボス【${boss.name}】が現れた！（参加人数${n}人調整：HP ${bossMaxHp}）`,
        boss.intro
      ]
    };
    addLog(state, `💀 最終決戦スタート！全員で【${boss.name}】を倒せ！`);
  }

  function addBattleLog(state, text) {
    state.battle.logs.unshift(text);
    if (state.battle.logs.length > 30) state.battle.logs.length = 30;
  }

  function calcDamage(atk, def, mult = 1.0, critChance = 0.08) {
    const isCrit = Math.random() < critChance;
    const raw = Math.max(8, atk * mult - def * 0.45);
    const variance = 0.9 + Math.random() * 0.2;
    const dmg = Math.max(5, Math.round(raw * variance * (isCrit ? 1.55 : 1.0)));
    return { dmg, isCrit };
  }

  function triggerCompanionSupport(state, player, animEvents) {
    const b = state.battle;
    if (!player.companions.length || b.bossHp <= 0) return;
    const c = D.getCountry(player.countryId);
    const chance = c.passiveId === 'sweden_design' ? 0.58 : 0.42;
    let count = 0;

    // Up to 2 companions assist per turn, each animated individually!
    const indices = player.companions.map((_, i) => i).sort(() => Math.random() - 0.5);
    for (const compIdx of indices) {
      if (count >= 2) break;
      if (Math.random() > chance) continue;
      const comp = D.getCompanion(player.companions[compIdx]);
      if (!comp) continue;
      count++;

      if (comp.role === 'heal') {
        const injured = state.players.filter(pl => pl.hp > 0).sort((a, z) => (a.hp / computeStats(a).maxHp) - (z.hp / computeStats(z).maxHp))[0];
        if (injured) {
          const heal = 18 + comp.tier * 10;
          const ist = computeStats(injured);
          injured.hp = Math.min(ist.maxHp, injured.hp + heal);
          player.stats.totalHealingDone += heal;
          const msg = `💚 仲間【${comp.name}】の応援回復！${injured.name} のHPが +${heal} 回復！`;
          addBattleLog(state, msg);
          animEvents.push({
            kind: 'heal', actorType: 'companion', actorPid: player.pid, compIdx,
            targetPid: injured.pid, heal, icon: '💚', label: `${comp.name}の応援回復！`, sound: 'heal'
          });
        }
      } else if (comp.role === 'buff') {
        state.uniteGauge = Math.min(100, state.uniteGauge + 8);
        const msg = `✨ 仲間【${comp.name}】の支援！連帯ゲージ +8%！`;
        addBattleLog(state, msg);
        animEvents.push({
          kind: 'buff', actorType: 'companion', actorPid: player.pid, compIdx,
          icon: '✨', label: `${comp.name}の支援！`, sound: 'buff'
        });
      } else {
        const dmg = Math.max(8, Math.round(comp.atk * 1.45 + randInt(2, 8)));
        b.bossHp = Math.max(0, b.bossHp - dmg);
        player.stats.totalDamageDealt += dmg;
        const msg = `👊 仲間【${comp.name}】の体当たり追撃！ボスに ${dmg} ダメージ！`;
        addBattleLog(state, msg);
        animEvents.push({
          kind: 'ram', actorType: 'companion', actorPid: player.pid, compIdx,
          target: 'boss', dmg, isCrit: false, icon: '💥', label: `${comp.name}の体当たり！`, sound: 'hit'
        });
      }
      if (b.bossHp <= 0) break;
    }
  }

  function performBattleAction(state, pid, actionType, skillId = null) {
    const b = state.battle;
    if (!b || b.winner || b.actingPid !== pid) return { ok: false };

    const p = state.players[pid];
    const animEvents = [];
    if (!p || p.hp <= 0) {
      advanceBattleTurn(state, animEvents);
      return { ok: true, animEvents };
    }

    const st = computeStats(p);
    p.buffs.guarding = false;
    const effBossDef = Math.max(0, b.bossDef - (b.bossDebuffDef > 0 ? 7 : 0)) + (b.bossShieldTurns > 0 ? 12 : 0);
    let sound = 'hit';

    if (actionType === 'attack') {
      const { dmg, isCrit } = calcDamage(st.atk, effBossDef, 1.15, st.crit);
      b.bossHp = Math.max(0, b.bossHp - dmg);
      p.stats.totalDamageDealt += dmg;
      const gAdd = Math.round(10 * (1 + st.uniteBonus));
      state.uniteGauge = Math.min(100, state.uniteGauge + gAdd);
      b.lastEffect = { type: 'boss_hit', dmg, isCrit, actorPid: pid };
      sound = isCrit ? 'crit' : 'hit';
      addBattleLog(state, `⚔️ ${p.name} の体当たり攻撃！${isCrit ? '💥クリティカル！' : ''}${dmg} ダメージ！`);
      animEvents.push({
        kind: 'ram', actorType: 'player', actorPid: pid, target: 'boss',
        dmg, isCrit, icon: '⚔️', label: `${p.name} の体当たり！`, sound
      });
    } else if (actionType === 'guard') {
      p.buffs.guarding = true;
      const mpGain = Math.min(st.maxMp - p.mp, Math.max(10, Math.round(st.maxMp * 0.18)));
      p.mp += mpGain;
      state.uniteGauge = Math.min(100, state.uniteGauge + 8);
      b.lastEffect = { type: 'buff', actorPid: pid };
      sound = 'buff';
      addBattleLog(state, `🛡️ ${p.name} は防御態勢！被ダメ半減＆MP+${mpGain}回復！`);
      animEvents.push({
        kind: 'buff', actorType: 'player', actorPid: pid,
        icon: '🛡️', label: `${p.name} は防御態勢！`, sound: 'buff'
      });
    } else if (actionType === 'unite') {
      if (state.uniteGauge < 100) return { ok: false, msg: '連帯ゲージが足りません！' };
      state.uniteGauge = 0;
      const totalAtk = state.players.reduce((sum, pl) => sum + (pl.hp > 0 ? computeStats(pl).atk : 0), 0);
      const totalComps = state.players.reduce((sum, pl) => sum + pl.companions.length, 0);
      const dmg = Math.round(totalAtk * 2.4 + totalComps * 22 + 90);
      b.bossHp = Math.max(0, b.bossHp - dmg);
      p.stats.totalDamageDealt += dmg;
      for (const pl of state.players) {
        const pst = computeStats(pl);
        if (pl.hp > 0) pl.hp = Math.min(pst.maxHp, pl.hp + 45);
        else pl.hp = Math.round(pst.maxHp * 0.45);
      }
      b.lastEffect = { type: 'unite', dmg, actorPid: pid };
      sound = 'unite';
      addBattleLog(state, `🌟 全員合体技【国連アルティメット・ユニオンビーム】炸裂！！ボスに ${dmg} の超ダメージ＆全員回復！！`);
      animEvents.push({
        kind: 'unite', actorType: 'player', actorPid: pid, target: 'boss',
        dmg, isCrit: true, icon: '🌟', label: '国連アルティメット・ユニオンビーム！！', sound: 'unite'
      });
    } else if (actionType === 'skill') {
      const sk = D.getSkill(skillId);
      if (!sk) return { ok: false };
      const mpCost = Math.max(2, sk.mpCost - st.mpDiscount);
      if (p.mp < mpCost) return { ok: false, msg: 'MPが足りません！' };
      p.mp -= mpCost;

      if (sk.type === 'damage' || sk.type === 'damage_debuff') {
        const { dmg, isCrit } = calcDamage(st.atk, effBossDef, sk.power * st.skillMult, st.crit + (sk.critBonus || 0));
        b.bossHp = Math.max(0, b.bossHp - dmg);
        p.stats.totalDamageDealt += dmg;
        if (sk.debuff === 'atk') b.bossDebuffAtk = 3;
        if (sk.debuff === 'def') b.bossDebuffDef = 3;
        const gAdd = Math.round((12 + (sk.uniteBonus || 0)) * (1 + st.uniteBonus));
        state.uniteGauge = Math.min(100, state.uniteGauge + gAdd);
        b.lastEffect = { type: 'boss_hit', dmg, isCrit, actorPid: pid };
        sound = isCrit ? 'crit' : 'hit';
        addBattleLog(state, `${sk.icon} ${p.name} の【${sk.name}】！${isCrit ? '💥クリティカル！' : ''}${dmg} ダメージ！${sk.debuff ? '（ボス弱体化！）' : ''}`);
        const isRamSkill = sk.id === 'plunger_strike' || sk.id === 'iai_slash' || sk.id === 'viking_rage';
        animEvents.push({
          kind: isRamSkill ? 'ram' : 'projectile',
          actorType: 'player', actorPid: pid, target: 'boss',
          dmg, isCrit, icon: sk.icon, label: `${p.name} の ${sk.name}！`, sound
        });
      } else if (sk.type === 'heal_all' || sk.type === 'revive_heal' || sk.type === 'heal_and_buff') {
        const healAmt = Math.round(sk.power * st.healMult);
        for (const pl of state.players) {
          const pst = computeStats(pl);
          if (pl.hp <= 0 && sk.type === 'revive_heal') {
            pl.hp = Math.min(pst.maxHp, healAmt);
          } else if (pl.hp > 0) {
            pl.hp = Math.min(pst.maxHp, pl.hp + healAmt);
          }
          if (sk.type === 'heal_and_buff' && pl.hp > 0) {
            pl.buffs.atkPct = 0.25; pl.buffs.atkTurns = 3;
            pl.buffs.defPct = 0.25; pl.buffs.defTurns = 3;
          }
        }
        p.stats.totalHealingDone += healAmt * state.players.length;
        state.uniteGauge = Math.min(100, state.uniteGauge + (sk.id === 'oda_heal' ? 14 : 10));
        b.lastEffect = { type: 'heal', actorPid: pid };
        sound = 'heal';
        addBattleLog(state, `${sk.icon} ${p.name} の【${sk.name}】！味方全員を +${healAmt} 回復！`);
        animEvents.push({
          kind: 'heal', actorType: 'player', actorPid: pid, targetPid: 'all',
          heal: healAmt, icon: sk.icon, label: `${p.name} の ${sk.name}！`, sound: 'heal'
        });
      } else if (sk.type === 'buff_all') {
        for (const pl of state.players) {
          if (pl.hp <= 0) continue;
          if (sk.stat === 'atk') { pl.buffs.atkPct = sk.amount; pl.buffs.atkTurns = sk.turns; }
          if (sk.stat === 'def') { pl.buffs.defPct = sk.amount; pl.buffs.defTurns = sk.turns; }
        }
        state.uniteGauge = Math.min(100, state.uniteGauge + 10);
        b.lastEffect = { type: 'buff', actorPid: pid };
        sound = 'buff';
        addBattleLog(state, `${sk.icon} ${p.name} の【${sk.name}】！全員の${sk.stat === 'atk' ? '攻撃力' : '防御力'}アップ！`);
        animEvents.push({
          kind: 'buff', actorType: 'player', actorPid: pid,
          icon: sk.icon, label: `${p.name} の ${sk.name}！`, sound: 'buff'
        });
      }
    }

    // Companion follow-ups (each gets its own sequential animation step!)
    if (b.bossHp > 0 && actionType !== 'guard') {
      triggerCompanionSupport(state, p, animEvents);
    }

    // Check victory
    if (b.bossHp <= 0) {
      b.bossHp = 0;
      b.winner = 'players';
      if (b.isMidBoss) {
        if (!state.defeatedMidBosses) state.defeatedMidBosses = [];
        if (b.midBossId && !state.defeatedMidBosses.includes(b.midBossId)) {
          state.defeatedMidBosses.push(b.midBossId);
        }
        const reward = b.rewardGold || 700;
        for (const pl of state.players) {
          pl.gold += reward;
          pl.stats.totalGoldEarned += reward;
          const pst = computeStats(pl);
          pl.hp = pst.maxHp;
          pl.mp = pst.maxMp;
          pl.buffs = { atkPct: 0, atkTurns: 0, defPct: 0, defTurns: 0, guarding: false };
        }
        state.uniteGauge = Math.min(100, state.uniteGauge + 20);
        addBattleLog(state, `🎉 中ボス【${b.bossName}】を撃破！！全員に +${reward}G ＆ 連帯ゲージ+20%！`);
        addLog(state, `🎉 中ボス【${b.bossName}】をみんなで撃破！全員に +${reward}G！`);
        state.phase = 'board';
        state.subPhase = 'event';
        state.modal = {
          kind: 'coop',
          title: `🎉 中ボス【${b.bossName}】撃破！！`,
          body: 'みんなの協力プレイで見事勝利！豪華な討伐報酬を獲得し、世界一周の旅へ戻ります！',
          effects: [`全員に 💰 +${reward}G 獲得！`, '全員 HP/MP 全回復！', '🌟 連帯ゲージ +20%！']
        };
        return { ok: true, sound: 'victory', finished: true, animEvents };
      } else {
        addBattleLog(state, `🎉 ラスボス【${b.bossName}】を撃破！！世界は救われた！！`);
        finalizeResult(state, true);
        return { ok: true, sound: 'victory', finished: true, animEvents };
      }
    }

    advanceBattleTurn(state, animEvents);
    return { ok: true, sound, animEvents };
  }

  function advanceBattleTurn(state, animEvents) {
    const b = state.battle;
    let nextPid = b.actingPid + 1;
    while (nextPid < state.players.length && state.players[nextPid].hp <= 0) {
      nextPid++;
    }

    if (nextPid < state.players.length) {
      b.actingPid = nextPid;
      return;
    }

    executeBossTurn(state, animEvents);
  }

  function executeBossTurn(state, animEvents) {
    const b = state.battle;
    const bossData = b.isMidBoss ? D.getMidBoss(b.bossId) : D.getBoss(b.bossId);
    b.bossTurnCount++;

    let sk;
    if (b.isMidBoss) {
      if (b.bossTurnCount % 4 === 0) {
        sk = bossData.skills[3];
      } else {
        const normals = bossData.skills.slice(0, 3);
        const singles = normals.filter(s => s.type === 'single');
        const aoes = normals.filter(s => s.type !== 'single');
        if (singles.length && aoes.length) {
          sk = Math.random() < 0.62 ? pick(singles) : pick(aoes);
        } else {
          sk = pick(normals);
        }
      }
    } else {
      sk = (b.bossTurnCount % 3 === 0)
        ? bossData.skills[3]
        : pick(bossData.skills.slice(0, 3));
    }

    const effBossAtk = Math.round(b.bossAtk * (b.bossDebuffAtk > 0 ? 0.78 : 1.0));
    const alive = state.players.filter(pl => pl.hp > 0);
    if (!alive.length) return;

    if (sk.type === 'self_buff') {
      b.bossShieldTurns = 2;
      addBattleLog(state, `💀 ${b.bossName} の【${sk.name}】！${sk.msg}`);
      animEvents.push({
        kind: 'boss_buff', icon: '🛡️', label: `${b.bossName} の ${sk.name}！`, sound: 'buff'
      });
    } else if (sk.type === 'single') {
      const target = pick(alive);
      const tst = computeStats(target);
      let { dmg } = calcDamage(effBossAtk, tst.def, sk.mult, 0.1);
      if (target.buffs.guarding) dmg = Math.max(4, Math.round(dmg * 0.45));
      target.hp = Math.max(0, target.hp - dmg);
      addBattleLog(state, `💀 ${b.bossName} の【${sk.name}】！${target.name} に ${dmg} ダメージ！${target.hp <= 0 ? '（戦闘不能！）' : ''}`);
      animEvents.push({
        kind: (sk.name.includes('バイト') || sk.name.includes('突撃') || sk.name.includes('キック')) ? 'boss_ram' : 'boss_projectile',
        targetPid: target.pid, dmg, icon: '🔴', label: `${b.bossName} の ${sk.name}！`, sound: 'bossRoar'
      });
    } else {
      const dmgList = [];
      const hits = [];
      for (const target of alive) {
        const tst = computeStats(target);
        let { dmg } = calcDamage(effBossAtk, tst.def, sk.mult, 0.06);
        if (target.buffs.guarding) dmg = Math.max(4, Math.round(dmg * 0.45));
        target.hp = Math.max(0, target.hp - dmg);
        dmgList.push(`${target.name}:${dmg}`);
        hits.push({ pid: target.pid, dmg });
      }
      addBattleLog(state, `💀 ${b.bossName} の【${sk.name}】！全員に攻撃（${dmgList.join(' / ')}）`);
      animEvents.push({
        kind: 'boss_aoe', hits, icon: sk.type === 'heavy_aoe' ? '☄️' : '⚡',
        label: `${b.bossName} の ${sk.name}！！`, sound: 'bossRoar'
      });
    }

    if (b.bossDebuffAtk > 0) b.bossDebuffAtk--;
    if (b.bossDebuffDef > 0) b.bossDebuffDef--;
    if (b.bossShieldTurns > 0) b.bossShieldTurns--;

    for (const pl of state.players) {
      if (pl.buffs.atkTurns > 0) pl.buffs.atkTurns--;
      if (pl.buffs.defTurns > 0) pl.buffs.defTurns--;
      pl.buffs.guarding = false;
      if (pl.hp > 0) {
        const pst = computeStats(pl);
        pl.mp = Math.min(pst.maxMp, pl.mp + 3);
      }
    }

    b.lastEffect = { type: 'boss_attack', skillName: sk.name };

    // Check defeat (Game Over on any party wipe, including mid-bosses!)
    if (state.players.every(pl => pl.hp <= 0)) {
      b.winner = 'boss';
      addBattleLog(state, `💔 全員が力尽きた…【${b.bossName}】に敗北してしまった…（ゲームオーバー）`);
      finalizeResult(state, false);
      return;
    }

    b.round++;
    b.actingPid = state.players.findIndex(pl => pl.hp > 0);
  }

  function finalizeResult(state, victory) {
    state.phase = 'result';
    const ps = state.players;
    const byDmg = [...ps].sort((a, b) => b.stats.totalDamageDealt - a.stats.totalDamageDealt)[0];
    const byGold = [...ps].sort((a, b) => b.stats.totalGoldEarned - a.stats.totalGoldEarned)[0];
    const byUnlucky = [...ps].sort((a, b) => b.stats.badEventsHit - a.stats.badEventsHit)[0];
    const bySupport = [...ps].sort((a, b) => (b.stats.totalHealingDone + b.stats.odaSent) - (a.stats.totalHealingDone + a.stats.odaSent))[0];

    state.awards = {
      victory,
      bossName: state.battle?.bossName || '',
      turns: state.turn,
      battleRounds: state.battle?.round || 1,
      titles: [
        { icon: '⚔️', title: '最大ダメージMVP', player: byDmg.name, countryId: byDmg.countryId, value: `${byDmg.stats.totalDamageDealt} DMG` },
        { icon: '💰', title: '大富豪キング', player: byGold.name, countryId: byGold.countryId, value: `累計 ${byGold.stats.totalGoldEarned}G` },
        { icon: '🤝', title: '世界平和・支援賞', player: bySupport.name, countryId: bySupport.countryId, value: `回復${bySupport.stats.totalHealingDone} / ODA ${bySupport.stats.odaSent}G` },
        { icon: '⚡', title: '一番不運だった国賞', player: byUnlucky.name, countryId: byUnlucky.countryId, value: `悪いイベント ${byUnlucky.stats.badEventsHit}回` }
      ]
    };
  }

  // Smart CPU AI for Town Shopping & Battle
  function cpuDoTown(state, pid) {
    const p = state.players[pid];
    const shop = state.townShop;
    if (!p || !shop) return;

    const preferEquip = (pid % 2 === 1);

    const tryBuyEquip = () => {
      const claimed = getAllClaimedEquipment(state);
      for (const eid of shop.equipment) {
        if (claimed.has(eid)) continue;
        const eq = D.getEquip(eid);
        if (!eq) continue;
        const cur = p.equip[eq.slot] ? D.getEquip(p.equip[eq.slot]) : null;
        if ((!cur || equipScore(cur) < equipScore(eq)) && p.gold >= getItemPrice(p, eq.cost)) {
          townBuy(state, pid, 'equipment', eid);
          claimed.add(eid);
        }
      }
    };

    const tryBuyComp = () => {
      const owned = getAllOwnedCompanions(state);
      if (p.companions.length < MAX_COMPANIONS) {
        for (const cid of shop.companions) {
          if (owned.has(cid)) continue;
          const comp = D.getCompanion(cid);
          if (comp && p.gold >= getItemPrice(p, comp.cost)) {
            townBuy(state, pid, 'companion', cid);
            break;
          }
        }
      }
    };

    if (preferEquip) {
      tryBuyEquip();
      tryBuyComp();
    } else {
      tryBuyComp();
      tryBuyEquip();
    }

    // 3. Try to buy a skill
    for (const sid of shop.skills) {
      if (p.skills.includes(sid)) continue;
      const sk = D.getSkill(sid);
      if (sk && p.gold >= getItemPrice(p, sk.cost)) {
        townBuy(state, pid, 'skill', sid);
        break;
      }
    }
  }

  function cpuChooseBattleAction(state, pid) {
    const p = state.players[pid];
    const st = computeStats(p);
    if (state.uniteGauge >= 100) {
      return { actionType: 'unite' };
    }
    // Check if any ally is below 50% HP and CPU has a heal/revive skill
    const needHeal = state.players.some(pl => pl.hp <= computeStats(pl).maxHp * 0.55);
    const hasDead = state.players.some(pl => pl.hp <= 0);
    const usableSkills = p.skills
      .map(id => D.getSkill(id))
      .filter(sk => sk && p.mp >= Math.max(2, sk.mpCost - st.mpDiscount));

    if (hasDead) {
      const rev = usableSkills.find(sk => sk.type === 'revive_heal');
      if (rev) return { actionType: 'skill', skillId: rev.id };
    }
    if (needHeal) {
      const healSk = usableSkills.find(sk => sk.type === 'heal_all' || sk.type === 'heal_and_buff' || sk.type === 'revive_heal');
      if (healSk) return { actionType: 'skill', skillId: healSk.id };
    }
    const atkSkills = usableSkills.filter(sk => sk.type === 'damage' || sk.type === 'damage_debuff')
      .sort((a, b) => b.power - a.power);
    if (atkSkills.length && Math.random() < 0.72) {
      return { actionType: 'skill', skillId: atkSkills[0].id };
    }
    if (p.mp < 5 && Math.random() < 0.35) {
      return { actionType: 'guard' };
    }
    return { actionType: 'attack' };
  }

  return {
    MAX_COMPANIONS,
    createGameState,
    computeStats,
    getActiveSynergies,
    getAllOwnedCompanions,
    getAllClaimedEquipment,
    getItemPrice,
    rollDice,
    stepPlayerOnce,
    chooseBranch,
    resolveLanding,
    resolveTreasureChoice,
    equipScore,
    townBuy,
    townOdaSend,
    townWaitAction,
    finishBoardTurn,
    startBossBattle,
    performBattleAction,
    cpuDoTown,
    cpuChooseBattleAction,
    addLog
  };
})();
