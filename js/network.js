// WebRTC P2P Online Multiplayer Layer (Up to 4 Players: Host 1P + Guest 2P/3P/4P)
// Uses PeerJS Star Topology + Google STUN + BroadcastChannel local same-browser fallback
window.PBLifeNet = (() => {
  const PEER_PREFIX = 'pblife26-';
  const MAX_GUESTS = 3; // Total up to 4 human players (pid 0..3)
  const ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' }
  ];

  let peer = null;
  let hostConn = null;
  const guestConns = new Map(); // pid (1|2|3) -> { conn, bcClientId, open, name }
  let bc = null;
  let role = null; // 'host' | 'guest' | null
  let myPid = 0;
  let roomCode = '';
  let connected = false;
  let bcClientId = '';

  const handlers = {
    status: () => {},
    peerJoin: () => {},
    peerLeave: () => {},
    message: () => {},
    error: () => {}
  };

  function on(event, fn) {
    handlers[event] = fn || (() => {});
  }

  function genRoomCode() {
    return String(1000 + Math.floor(Math.random() * 9000));
  }

  function allocateGuestPid() {
    for (let pid = 1; pid <= MAX_GUESTS; pid++) {
      if (!guestConns.has(pid)) return pid;
    }
    return -1;
  }

  function getConnectedGuestPids() {
    const out = [];
    for (const [pid, entry] of guestConns.entries()) {
      if (entry.open) out.push(pid);
    }
    return out.sort((a, b) => a - b);
  }

  function cleanup() {
    if (hostConn) {
      try { hostConn.close(); } catch (_) {}
      hostConn = null;
    }
    for (const entry of guestConns.values()) {
      if (entry.conn) {
        try { entry.conn.close(); } catch (_) {}
      }
    }
    guestConns.clear();
    if (peer) {
      try { peer.destroy(); } catch (_) {}
      peer = null;
    }
    if (bc) {
      try { bc.close(); } catch (_) {}
      bc = null;
    }
    role = null;
    myPid = 0;
    connected = false;
    roomCode = '';
  }

  function hostRoom(customCode) {
    cleanup();
    role = 'host';
    myPid = 0;
    roomCode = customCode || genRoomCode();
    const peerId = PEER_PREFIX + roomCode;

    // BroadcastChannel fallback for local multi-tab testing on same browser
    try {
      bc = new BroadcastChannel('pblife-' + roomCode);
      bc.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg || msg._from === 'host') return;
        if (msg.type === 'bc_join') {
          let pid = -1;
          for (const [k, v] of guestConns.entries()) {
            if (v.bcClientId === msg.clientId) { pid = k; break; }
          }
          if (pid === -1) pid = allocateGuestPid();
          if (pid === -1) {
            bc.postMessage({ _from: 'host', _to: msg.clientId, type: 'room_full' });
            return;
          }
          guestConns.set(pid, { conn: null, bcClientId: msg.clientId, open: true, name: msg.name || `${pid + 1}P` });
          connected = true;
          bc.postMessage({ _from: 'host', _to: msg.clientId, type: 'bc_welcome', pid });
          handlers.peerJoin(pid, msg.name || `${pid + 1}P`);
          return;
        }
        if (msg.type === 'bc_leave') {
          for (const [pid, v] of guestConns.entries()) {
            if (v.bcClientId === msg.clientId) {
              guestConns.delete(pid);
              handlers.peerLeave(pid);
              break;
            }
          }
          return;
        }
        if (typeof msg._pid === 'number') {
          handlers.message(msg.payload, msg._pid);
        }
      };
    } catch (_) {}

    return new Promise((resolve) => {
      if (typeof window.Peer === 'undefined') {
        handlers.status('ローカル接続モードで待機中（PeerJS未読込）');
        resolve({ roomCode, offline: true });
        return;
      }

      peer = new window.Peer(peerId, {
        debug: 0,
        config: { iceServers: ICE_SERVERS }
      });

      peer.on('open', () => {
        handlers.status(`ルーム ${roomCode} を作成しました！参加者を待機中...`);
        resolve({ roomCode, offline: false });
      });

      peer.on('connection', (conn) => {
        const pid = allocateGuestPid();
        if (pid === -1) {
          conn.on('open', () => {
            conn.send({ type: 'room_full' });
            setTimeout(() => { try { conn.close(); } catch (_) {} }, 300);
          });
          return;
        }

        const entry = { conn, bcClientId: null, open: false, name: `${pid + 1}P` };
        guestConns.set(pid, entry);

        conn.on('open', () => {
          entry.open = true;
          connected = true;
          conn.send({ type: 'welcome', pid });
          handlers.peerJoin(pid, entry.name);
        });

        conn.on('data', (data) => {
          if (data && data.type === 'hello') {
            entry.name = data.name || `${pid + 1}P`;
            handlers.message(data, pid);
            return;
          }
          handlers.message(data, pid);
        });

        conn.on('close', () => {
          guestConns.delete(pid);
          handlers.peerLeave(pid);
        });

        conn.on('error', () => {
          guestConns.delete(pid);
          handlers.peerLeave(pid);
        });
      });

      peer.on('error', (err) => {
        if (err && err.type === 'unavailable-id') {
          // Retry with new room code
          const next = genRoomCode();
          hostRoom(next).then(resolve);
          return;
        }
        handlers.status('オフライン/ローカル待機中（サーバー接続エラー）');
        resolve({ roomCode, offline: true });
      });
    });
  }

  function joinRoom(code, playerName = 'ゲスト') {
    cleanup();
    role = 'guest';
    roomCode = String(code || '').trim();
    bcClientId = 'bc-' + Math.random().toString(36).slice(2, 9);

    return new Promise((resolve, reject) => {
      let settled = false;
      const done = (ok, val) => {
        if (settled) return;
        settled = true;
        if (ok) resolve(val);
        else reject(val);
      };

      // Try BroadcastChannel first (instant connect if host is in another tab on same browser)
      try {
        bc = new BroadcastChannel('pblife-' + roomCode);
        bc.onmessage = (ev) => {
          const msg = ev.data;
          if (!msg || msg._from !== 'host') return;
          if (msg._to && msg._to !== bcClientId) return;
          if (msg.type === 'room_full') {
            done(false, new Error('部屋が満員です（最大4人）'));
            return;
          }
          if (msg.type === 'bc_welcome') {
            myPid = msg.pid;
            connected = true;
            if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
            handlers.status(`ルーム ${roomCode} に参加しました（${myPid + 1}P）`);
            done(true, { pid: myPid, via: 'bc' });
            return;
          }
          if (msg.payload) {
            handlers.message(msg.payload, 0);
          }
        };
        bc.postMessage({ _from: 'guest', type: 'bc_join', clientId: bcClientId, name: playerName });
      } catch (_) {}

      // Also connect via PeerJS for cross-device online play
      setTimeout(() => {
        if (settled) return;
        if (typeof window.Peer === 'undefined') {
          done(false, new Error('PeerJSが読み込まれていません'));
          return;
        }
        handlers.status(`ルーム ${roomCode} に接続中...`);
        peer = new window.Peer(undefined, {
          debug: 0,
          config: { iceServers: ICE_SERVERS }
        });

        const timeout = setTimeout(() => {
          if (!settled) {
            cleanup();
            done(false, new Error('接続タイムアウト：ルーム番号を確認してください'));
          }
        }, 12000);

        peer.on('open', () => {
          const conn = peer.connect(PEER_PREFIX + roomCode, { reliable: true });
          hostConn = conn;

          conn.on('open', () => {
            conn.send({ type: 'hello', name: playerName });
          });

          conn.on('data', (data) => {
            if (!data) return;
            if (data.type === 'room_full') {
              clearTimeout(timeout);
              cleanup();
              done(false, new Error('部屋が満員です（最大4人）'));
              return;
            }
            if (data.type === 'welcome') {
              clearTimeout(timeout);
              myPid = data.pid;
              connected = true;
              handlers.status(`ルーム ${roomCode} に参加しました（${myPid + 1}P）`);
              done(true, { pid: myPid, via: 'peerjs' });
              return;
            }
            handlers.message(data, 0);
          });

          conn.on('close', () => {
            if (connected) {
              connected = false;
              handlers.error('ホストとの接続が切れました');
            }
          });
        });

        peer.on('error', (err) => {
          clearTimeout(timeout);
          if (!settled) {
            cleanup();
            done(false, new Error('ルームが見つかりません: ' + (err?.type || err)));
          }
        });
      }, 280);
    });
  }

  function broadcast(payload) {
    if (role !== 'host') return;
    for (const entry of guestConns.values()) {
      if (!entry.open) continue;
      if (entry.conn && entry.conn.open) {
        try { entry.conn.send(payload); } catch (_) {}
      } else if (entry.bcClientId && bc) {
        try { bc.postMessage({ _from: 'host', _to: entry.bcClientId, payload }); } catch (_) {}
      }
    }
  }

  function sendToHost(payload) {
    if (role !== 'guest' || !connected) return;
    if (hostConn && hostConn.open) {
      try { hostConn.send(payload); } catch (_) {}
    } else if (bc) {
      try { bc.postMessage({ _from: 'guest', _pid: myPid, payload }); } catch (_) {}
    }
  }

  return {
    on,
    hostRoom,
    joinRoom,
    broadcast,
    sendToHost,
    cleanup,
    getRole: () => role,
    getMyPid: () => myPid,
    getRoomCode: () => roomCode,
    isConnected: () => connected,
    isHost: () => role === 'host' || role === null,
    getConnectedGuestPids
  };
})();
