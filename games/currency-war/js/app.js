// 星穹貨幣戰爭・連線對弈 — 前端主程式
import {
  GAME, UNITS, UNIT_MAP, ITEMS, TRAITS, ELEMENTS, COST_NAME, sellValue
} from './data.js';
import { unitStats, activeTraits } from './engine.js';
import {
  RoomSocket, wsUrlFor, defaultServerBase, randomRoomCode, normalizeRoomCode
} from './net.js';
import { Battle } from './battle.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const S = {
  socket: null,
  state: null,
  roomCode: null,
  myId: null,
  token: null,
  joined: false,
  intentionalClose: false,
  reconnecting: false,
  reconnectAttempt: 0,
  clockOffset: 0,
  selection: null,
  itemSelection: null,
  drag: null,
  logs: [],
  lastPhase: null,
  lastRound: 0,
  pendingResult: null,
  pendingGameover: null,
  gameoverShown: false,
  battle: null,
  nickname: ''
};

const battle = new Battle();
S.battle = battle;

// ═══════════════════════════════ 初始化 ═══════════════════════════════
function init() {
  const params = new URLSearchParams(location.search);
  const room = normalizeRoomCode(params.get('room'));
  S.nickname = localStorage.getItem('cw_name') || '';
  $('#nicknameInput').value = S.nickname;
  $('#serverInfo').textContent = `伺服器 ${defaultServerBase().replace(/^wss?:\/\//, '')}`;

  bindGlobal();
  bindLobby();
  bindGame();
  requestAnimationFrame(timerLoop);

  if (room && room.length >= 4) {
    if (!S.nickname) S.nickname = '開拓者';
    joinRoom(room);
  } else {
    showView('lobby');
    setConn('offline', '未連線');
  }
}

function bindGlobal() {
  $('#helpLink').addEventListener('click', (e) => { e.preventDefault(); openHelp(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if ($('#modalRoot').innerHTML) {
        if ($('#modalRoot').dataset.sticky !== '1') closeModal();
        return;
      }
      if (S.selection || S.itemSelection != null) { S.selection = null; S.itemSelection = null; render(); }
    }
  });
  document.addEventListener('pointerover', onTipOver);
  document.addEventListener('pointerout', onTipOut);
  document.addEventListener('pointermove', onTipMove);
  window.addEventListener('beforeunload', () => {
    try { S.socket?.send({ t: 'leave' }); } catch { /* ignore */ }
  });
}

function bindLobby() {
  $('#createBtn').addEventListener('click', () => {
    const name = readNickname();
    const code = randomRoomCode(5);
    S.nickname = name;
    joinRoom(code);
  });
  $('#joinBtn').addEventListener('click', () => {
    const code = normalizeRoomCode($('#roomInput').value);
    if (code.length < 4) return toast('請輸入 4～8 碼房號', 'err');
    S.nickname = readNickname();
    joinRoom(code);
  });
  $('#roomInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('#joinBtn').click();
  });
  $('#nicknameInput').addEventListener('change', () => {
    localStorage.setItem('cw_name', readNickname());
  });
  $('#copyRoomBtn').addEventListener('click', copyInvite);
  $('#leaveRoomBtn').addEventListener('click', () => confirmLeave());
  $('#readyBtnRoom').addEventListener('click', () => send({ t: 'ready' }));
  $('#startBtnRoom').addEventListener('click', () => send({ t: 'start' }));
}

function readNickname() {
  const v = ($('#nicknameInput').value || '').trim().slice(0, 12);
  if (v) { localStorage.setItem('cw_name', v); return v; }
  const fallback = localStorage.getItem('cw_name') || '開拓者';
  return fallback;
}

// ═══════════════════════════════ 連線 ═══════════════════════════════
async function joinRoom(code) {
  if (S.socket) { S.intentionalClose = true; S.socket.close(); }
  S.roomCode = code;
  S.state = null;
  S.joined = false;
  S.myId = null;
  S.token = localStorage.getItem(`cw_token_${code}`) || null;
  S.selection = null;
  S.itemSelection = null;
  S.logs = [];
  S.pendingResult = null;
  S.pendingGameover = null;
  S.gameoverShown = false;
  S.lastPhase = null;
  syncUrl(code);
  setConn('connecting', '連線中…');
  showView('lobby');
  openSocket(code);
}

function openSocket(code) {
  S.intentionalClose = false;
  const url = wsUrlFor(code);
  S.socket = new RoomSocket(url, {
    onOpen: () => {
      S.socket.send({
        t: 'join',
        name: S.nickname || localStorage.getItem('cw_name') || '開拓者',
        token: S.token
      });
    },
    onMessage: onMessage,
    onClose: onSocketClose
  });
  S.socket.connect();
}

function onSocketClose(byUs) {
  if (S.intentionalClose || byUs) return;
  setConn('offline', '已斷線');
  if (!S.joined) {
    toast('無法連線到伺服器', 'err');
    S.roomCode = null;
    syncUrl(null);
    showView('lobby');
    return;
  }
  if (S.reconnecting) return;
  S.reconnecting = true;
  attemptReconnect();
}

function attemptReconnect() {
  if (!S.roomCode || S.reconnectAttempt >= 6) {
    S.reconnecting = false;
    toast('重新連線失敗，請重新整理或回大廳', 'err');
    return;
  }
  S.reconnectAttempt += 1;
  setConn('connecting', `重新連線 ${S.reconnectAttempt}/6`);
  setTimeout(() => {
    if (!S.roomCode) { S.reconnecting = false; return; }
    S.intentionalClose = false;
    const url = wsUrlFor(S.roomCode);
    S.socket = new RoomSocket(url, {
      onOpen: () => {
        S.socket.send({
          t: 'join',
          name: S.nickname || localStorage.getItem('cw_name') || '開拓者',
          token: S.token
        });
      },
      onMessage: (msg) => { S.reconnecting = false; S.reconnectAttempt = 0; onMessage(msg); },
      onClose: () => { if (S.reconnecting) attemptReconnect(); }
    });
    S.socket.connect();
  }, Math.min(5000, 800 * S.reconnectAttempt));
}

function send(obj) {
  if (!S.socket?.send(obj)) toast('連線中斷，請稍候', 'err');
}

function setConn(kind, text) {
  const pill = $('#connPill');
  pill.classList.remove('online', 'offline');
  if (kind === 'online') pill.classList.add('online');
  if (kind === 'offline') pill.classList.add('offline');
  $('#connText').textContent = text;
}

// ═══════════════════════════════ 訊息 ═══════════════════════════════
function onMessage(msg) {
  switch (msg.t) {
    case 'welcome': {
      S.myId = msg.playerId;
      S.token = msg.token;
      S.joined = true;
      S.reconnecting = false;
      S.reconnectAttempt = 0;
      if (S.roomCode) localStorage.setItem(`cw_token_${S.roomCode}`, msg.token);
      setConn('online', '已連線');
      if (msg.reconnect) toast('已重新連線', 'ok');
      break;
    }
    case 'state': onState(msg); break;
    case 'combat': onCombat(msg); break;
    case 'roundResult': onRoundResult(msg); break;
    case 'gameover': onGameover(msg); break;
    case 'matchStart': onMatchStart(); break;
    case 'error': toast(msg.msg || '操作失敗', 'err'); break;
    case 'pong': break;
    default: break;
  }
}

function onState(st) {
  if (!S.joined) return;
  const prev = S.state;
  S.state = st;
  S.clockOffset = st.serverNow - Date.now();
  if (!st.you) return;

  if (st.phase === 'prep' && (prev?.phase !== 'prep' || prev?.round !== st.round)) {
    battle.hide();
    addLog(`第 ${st.round} 回合：準備階段`, '');
  }
  if (st.phase === 'starting') {
    battle.hide();
    closeGameover();
  }
  if (st.phase === 'combat' && prev?.phase !== 'combat') {
    addLog(`第 ${st.round} 回合：戰鬥`, '');
  }
  if (st.phase === 'over' && prev?.phase !== 'over') {
    battle.hide();
    if (!S.pendingGameover) {
      showGameoverFromState();
    }
  }
  if (st.phase === 'prep' || st.phase === 'starting') {
    S.pendingResult = null;
    if (st.phase === 'starting') { closeGameover(); S.gameoverShown = false; }
  }
  S.lastPhase = st.phase;
  S.lastRound = st.round;
  if (S.selection) {
    const found = findMyUnit(S.selection.uid);
    if (!found) S.selection = null;
  }
  render();
}

function onMatchStart() {
  S.logs = [];
  S.pendingResult = null;
  S.pendingGameover = null;
  S.gameoverShown = false;
  S.selection = null;
  S.itemSelection = null;
  battle.hide();
  closeGameover();
  addLog('對局開始！', '');
  showView('game');
  render();
}

function onCombat(msg) {
  if (!S.state) return;
  const meSide = S.myId === 'p1' ? 'A' : 'B';
  const my = S.state.you;
  const opp = S.state.opp;
  battle.play(msg, {
    mySide: meSide,
    myName: my?.name || '你',
    oppName: opp?.name || '對手',
    myHp: my?.hp ?? GAME.startHp,
    oppHp: opp?.hp ?? GAME.startHp,
    reconnect: !!msg.reconnect,
    onDone: () => {
      send({ t: 'combatDone' });
      if (S.pendingResult) {
        showRoundResultToast(S.pendingResult);
        S.pendingResult = null;
      }
      if (S.pendingGameover) {
        setTimeout(() => showGameover(S.pendingGameover), 600);
      }
    }
  });
}

function onRoundResult(msg) {
  if (battle.isActive && !battle.finished) {
    S.pendingResult = msg;
  } else {
    showRoundResultToast(msg);
  }
}

function showRoundResultToast(msg) {
  const mine = S.myId;
  if (!msg.winner) {
    toast(`第 ${msg.round} 回合平手，雙方各損失 ${msg.damage} 生命`, '');
    addLog(`第 ${msg.round} 回合：平手（-${msg.damage}）`, '');
  } else if (msg.winner === mine) {
    toast(`第 ${msg.round} 回合勝利！造成 ${msg.damage} 點傷害`, 'ok');
    addLog(`第 ${msg.round} 回合：勝利（+${msg.damage} 傷害）`, 'win');
  } else {
    toast(`第 ${msg.round} 回合落敗，失去 ${msg.damage} 生命`, 'err');
    addLog(`第 ${msg.round} 回合：落敗（-${msg.damage} 生命）`, 'loss');
  }
}

function onGameover(msg) {
  S.pendingGameover = msg;
  if (S.battle?.isActive && !S.battle.finished) return;
  showGameover(msg);
}

// ═══════════════════════════════ 渲染 ═══════════════════════════════
function render() {
  const st = S.state;
  if (!st || !S.joined) return;
  const inGame = ['starting', 'prep', 'combat', 'result', 'over'].includes(st.phase);
  if (!inGame) {
    showView('room');
    renderRoom();
    return;
  }
  showView('game');
  renderGame();
}

function showView(name) {
  $('#viewLobby').hidden = name !== 'lobby';
  $('#viewRoom').hidden = name !== 'room';
  $('#viewGame').hidden = name !== 'game';
}

function renderRoom() {
  const st = S.state;
  const me = st.you;
  const opp = st.opp;
  $('#roomCode').textContent = st.code;
  const slots = [me, opp].map((p, i) => {
    if (!p) {
      return `<div class="room-player empty">
        <div class="rp-avatar">＋</div>
        <div><div class="rp-name">等待玩家加入…</div><div class="rp-state">把房號傳給朋友吧</div></div>
      </div>`;
    }
    const isMe = p.id === S.myId;
    const isHost = p.id === st.hostId;
    const stateText = p.ready ? '已準備' : '未準備';
    return `<div class="room-player">
      <div class="rp-avatar">${isMe ? '🐾' : '🦊'}</div>
      <div>
        <div class="rp-name">${escapeHtml(p.name)}${isMe ? '（你）' : ''}</div>
        <div class="rp-state ${p.ready ? 'ok' : ''} ${isHost ? 'host' : ''}">
          ${isHost ? '房主 · ' : ''}${p.connected ? stateText : '連線中斷'}
        </div>
      </div>
    </div>`;
  }).join('');
  $('#roomPlayers').innerHTML = slots;
  const both = st.players.length === 2;
  $('#readyBtnRoom').textContent = me?.ready ? '取消準備' : '準備';
  $('#readyBtnRoom').classList.toggle('btn-gold', !me?.ready);
  $('#readyBtnRoom').classList.toggle('btn-ghost', !!me?.ready);
  const isHost = st.hostId === S.myId;
  $('#startBtnRoom').hidden = !(isHost && both);
  $('#startBtnRoom').disabled = !both || !st.players.every((p) => p.connected);
  if (!both) $('#roomTip').textContent = '把房號或邀請連結傳給朋友，兩人都按下準備就會開始。';
  else if (isHost) $('#roomTip').textContent = '兩人都在了！按「準備」或直接開始對局。';
  else $('#roomTip').textContent = '等房主開始，或兩人都按下準備。';
}

function renderGame() {
  const st = S.state;
  const me = st.you;
  const opp = st.opp;
  $('#myName').textContent = me.name;
  $('#oppName').textContent = opp?.name || '等待對手';
  $('#myLevel').textContent = `Lv.${me.level}`;
  $('#oppLevel').textContent = `Lv.${opp?.level ?? '-'}`;
  const hpPct = Math.max(0, Math.min(100, me.hp));
  $('#myHpFill').style.width = `${hpPct}%`;
  $('#myHpText').textContent = `${me.hp} / ${GAME.startHp}`;
  const oppHp = opp?.hp ?? 0;
  $('#oppHpFill').style.width = `${Math.max(0, Math.min(100, oppHp))}%`;
  $('#oppHpText').textContent = `${oppHp} / ${GAME.startHp}`;
  $('#myGold').textContent = me.gold;
  $('#myXp').textContent = me.level >= GAME.maxLevel ? 'MAX' : `${me.xp}/${me.xpNeed}`;
  const streakClass = me.streak >= 2 ? 'streak-win' : me.streak <= -2 ? 'streak-loss' : '';
  $('#myStreak').className = `res ${streakClass}`;
  $('#myStreak').textContent = fmtStreak(me.streak);
  $('#oppStreak').textContent = fmtStreak(opp?.streak ?? 0);
  $('#oppConn').textContent = opp ? (opp.connected ? '連線中' : '斷線') : '—';
  $('#roundLabel').textContent = st.phase === 'starting' ? '即將開始' : `第 ${Math.max(1, st.round)} 回合`;
  $('#shopLevel').textContent = me.level;
  $('#shopXpFill').style.width = me.level >= GAME.maxLevel ? '100%' : `${Math.min(100, (me.xp / Math.max(1, me.xpNeed)) * 100)}%`;
  $('#oddsLine').textContent = me.odds.map((p, i) => (p > 0 ? `${i + 1}費 ${p}%` : null)).filter(Boolean).join(' · ');
  $('#myBoardCount').textContent = `${me.boardCount} / ${me.level}`;
  $('#oppBoardCount').textContent = `${opp?.boardCount ?? 0} 名`;
  $('#itemCount').textContent = me.items.length;

  $('#myBoard').innerHTML = boardHtml(me.board, { mine: true, reverse: false });
  $('#oppBoard').innerHTML = boardHtml(opp?.board || new Array(GAME.boardSize).fill(null), { mine: false, reverse: true });
  $('#bench').innerHTML = me.bench.map((u, i) => slotHtml('bench', i, u, { onBoard: false })).join('');
  $('#shop').innerHTML = shopHtml(me);
  $('#traitPanel').innerHTML = traitListHtml(me.traits);
  $('#itemBench').innerHTML = itemBenchHtml(me.items);
  $('#detailPanel').innerHTML = detailHtml();
  $('#logPanel').innerHTML = S.logs.slice(-6).map((l) => `<div class="${l.cls || ''}">${escapeHtml(l.text)}</div>`).join('');

  const readyBtn = $('#readyBtn');
  const canAct = st.phase === 'prep';
  readyBtn.disabled = !canAct;
  readyBtn.textContent = st.phase === 'starting'
    ? '即將開始…'
    : st.phase === 'combat'
      ? '戰鬥中…'
      : !canAct
        ? '結算中…'
        : me.ready ? '已準備 ✓' : '完成準備';
  readyBtn.classList.toggle('btn-gold', !me.ready && st.phase === 'prep');
  readyBtn.classList.toggle('btn-ghost', me.ready || st.phase !== 'prep');
  $('#readyHint').textContent = me.ready
    ? (opp?.ready ? '雙方都準備好了！' : '等待對手準備…')
    : (opp?.ready ? '對手已準備，換你了' : '兩人都準備好就開打');
  $('#xpBtn').disabled = !canAct || me.level >= GAME.maxLevel || me.gold < GAME.xpBuyCost;
  $('#rerollBtn').disabled = !canAct || me.gold < GAME.rerollCost;
  $('#lockBtn').disabled = !canAct;
  $('#lockBtn').classList.toggle('on', !!me.shopLocked);
  $('#lockBtn').textContent = me.shopLocked ? '已鎖定' : '鎖定';
}

function boardHtml(slots, { mine, reverse }) {
  const indices = [...Array(GAME.boardSize).keys()];
  if (reverse) indices.reverse();
  return indices.map((i) => {
    const u = slots[i];
    if (!mine) {
      return `<div class="slot ${u ? 'filled' : ''}">${u ? unitCardHtml(u, { onBoard: true, slot: i, interactive: false }) : ''}</div>`;
    }
    return slotHtml('board', i, u, { onBoard: true });
  }).join('');
}

function slotHtml(zone, index, unit, { onBoard }) {
  return `<button class="slot ${unit ? 'filled' : ''}" data-zone="${zone}" data-index="${index}" type="button">
    ${unit ? unitCardHtml(unit, { onBoard, slot: onBoard ? index : null }) : ''}
  </button>`;
}

function unitCardHtml(unit, { onBoard = false, slot = null, interactive = true } = {}) {
  const def = UNIT_MAP[unit.unitId];
  if (!def) return '';
  const stats = unitStats(unit, onBoard && slot != null ? { onBoard: true, slot } : {});
  const selected = S.selection?.uid === unit.uid;
  const el = ELEMENTS[def.element].color;
  return `<span class="ucard cost-${def.cost}${selected ? ' selected' : ''}" ${interactive ? 'draggable="true"' : ''} data-uid="${unit.uid}" data-tip="unit" data-unit="${unit.unitId}" data-star="${unit.star}">
    <span class="u-cost">${def.cost}</span>
    <span class="u-pos ${stats.posActive ? 'on' : ''}">${def.pos === 'front' ? '前' : '後'}</span>
    <span class="u-avatar" style="--el:${el}"><span>${def.emoji}</span><span class="u-stars">${'★'.repeat(unit.star)}</span></span>
    <span class="u-name">${escapeHtml(def.name)}</span>
    <span class="u-items">${(unit.items || []).map((id) => `<i>${ITEMS[id]?.icon || '?'}</i>`).join('')}</span>
  </span>`;
}

function shopHtml(me) {
  return me.shop.map((id, i) => {
    if (!id) return `<div class="shop-card empty"></div>`;
    const def = UNIT_MAP[id];
    if (!def) return `<div class="shop-card empty"></div>`;
    const cant = me.gold < def.cost;
    return `<button class="shop-card cost-${def.cost}${cant ? ' cant' : ''}" data-slot="${i}" data-tip="shop" data-unit="${id}" type="button">
      <span class="sc-cost">${def.cost}</span>
      <span class="sc-avatar" style="--el:${ELEMENTS[def.element].color}">${def.emoji}</span>
      <span class="sc-name">${escapeHtml(def.name)}</span>
      <span class="sc-traits">${def.traits.map((t) => `<span>${TRAITS[t].icon}</span>`).join('')}</span>
      <span class="sc-price">💰 ${def.cost}</span>
    </button>`;
  }).join('');
}

function traitListHtml(traits) {
  if (!traits.length) return `<p class="muted" style="font-size:.68rem;color:var(--muted-2)">尚未上場角色。<br>把角色放上棋盤才會計算羈絆。</p>`;
  return traits.map((t) => {
    const tiers = TRAITS[t.id].thresholds;
    const pips = tiers.map((n) => `<i class="${t.count >= n ? 'on' : ''}"></i>`).join('');
    return `<div class="trait ${t.tier ? 'active' : 'inactive'} tier-${t.tier}" data-tip="trait" data-trait="${t.id}" data-count="${t.count}">
      <span class="t-icon">${t.icon}</span>
      <span class="t-main"><span class="t-name">${t.name}${t.tier ? ` <b>T${t.tier}</b>` : ''}</span><span class="t-pips">${pips}</span></span>
      <span class="t-count">${t.count}/${t.next ?? 'MAX'}</span>
    </div>`;
  }).join('');
}

function itemBenchHtml(items) {
  if (!items.length) return `<span class="item-chip empty">沒有裝備</span>`;
  return items.map((id, i) => {
    const it = ITEMS[id];
    if (!it) return '';
    return `<button class="item-chip ${S.itemSelection === i ? 'selected' : ''}" data-item="${i}" data-item-id="${id}" draggable="true" data-tip="item" type="button">
      <span class="ic">${it.icon}</span>${escapeHtml(it.name)}
    </button>`;
  }).join('');
}

function detailHtml() {
  const me = S.state.you;
  const found = S.selection ? findMyUnit(S.selection.uid) : null;
  if (!found) {
    if (S.itemSelection != null) {
      const it = ITEMS[me.items[S.itemSelection]];
      return `<p class="muted">已選擇 <b style="color:var(--gold)">${it ? it.icon + it.name : '裝備'}</b>，點擊一名角色裝備。</p>`;
    }
    return `<p class="muted">點擊角色查看數值、羈絆與裝備。<br>先點角色、再點空格即可移動；點另一個角色可交換位置。</p>`;
  }
  const { unit, zone, index } = found;
  const def = UNIT_MAP[unit.unitId];
  const stats = unitStats(unit, zone === 'board' ? { onBoard: true, slot: index } : {});
  const posText = stats.posActive
    ? `<span style="color:var(--green)">已啟動</span>（${def.pos === 'front' ? '前臺 +20% 攻擊' : '後臺 +20% 攻速'}）`
    : (def.pos === 'front'
      ? `<span style="color:var(--muted-2)">未啟動</span>（建議放前臺）`
      : `<span style="color:var(--muted-2)">未啟動</span>（建議放後臺）`);
  const itemRows = unit.items.length
    ? unit.items.map((id, i) => {
      const it = ITEMS[id];
      return `<button data-unequip="${i}" title="卸下">${it.icon} ${it.name} ✕</button>`;
    }).join('')
    : '<span style="color:var(--muted-2)">沒有裝備</span>';
  return `
    <div class="detail-unit-head">
      <div class="du-avatar" style="--el:${ELEMENTS[def.element].color}">${def.emoji}</div>
      <div>
        <div class="du-name">${escapeHtml(def.name)} <span style="color:var(--gold)">${'★'.repeat(unit.star)}</span></div>
        <div class="du-sub">${def.cost} 費 · ${ELEMENTS[def.element].name} · ${zone === 'board' ? '棋盤' : '板凳'}</div>
      </div>
    </div>
    <div class="du-stats">
      <span>生命 <b>${stats.maxHp}</b></span>
      <span>攻擊 <b>${stats.atk}</b></span>
      <span>防禦 <b>${stats.def}</b></span>
      <span>速度 <b>${stats.spd}</b></span>
      <span>暴擊 <b>${Math.round(stats.crit * 100)}%</b></span>
      <span>吸血 <b>${Math.round(stats.lifesteal * 100)}%</b></span>
    </div>
    <div class="du-traits">${def.traits.map((t) => `<span>${TRAITS[t].icon} ${TRAITS[t].name}</span>`).join('')}</div>
    <div class="du-skill">站位賦能：${posText}</div>
    <div class="du-skill">終結技 <b>${def.ultName}</b>：${def.skill}</div>
    <div class="du-items">${itemRows}</div>
    <div class="du-actions">
      <button class="btn btn-ghost btn-sm" data-sell="${unit.uid}">賣出 +${sellValue(unit)}💰</button>
      <button class="btn btn-ghost btn-sm" data-clear-select>取消選取</button>
    </div>
  `;
}

// ═══════════════════════════════ 操作 ═══════════════════════════════
function bindGame() {
  $('#readyBtn').addEventListener('click', () => send({ t: 'ready' }));
  $('#surrenderBtn').addEventListener('click', confirmSurrender);
  $('#rerollBtn').addEventListener('click', () => send({ t: 'reroll' }));
  $('#xpBtn').addEventListener('click', () => send({ t: 'xp' }));
  $('#lockBtn').addEventListener('click', () => send({ t: 'lock' }));

  const view = $('#viewGame');

  view.addEventListener('click', (e) => {
    const sell = e.target.closest('[data-sell]');
    if (sell) { send({ t: 'sell', uid: sell.dataset.sell }); S.selection = null; return; }
    const clear = e.target.closest('[data-clear-select]');
    if (clear) { S.selection = null; S.itemSelection = null; render(); return; }
    const unequip = e.target.closest('[data-unequip]');
    if (unequip && S.selection) { send({ t: 'unequip', uid: S.selection.uid, item: Number(unequip.dataset.unequip) }); return; }
    const itemChip = e.target.closest('.item-chip[data-item]');
    if (itemChip) {
      const idx = Number(itemChip.dataset.item);
      S.itemSelection = S.itemSelection === idx ? null : idx;
      S.selection = null;
      render();
      return;
    }
    const shopCard = e.target.closest('.shop-card[data-slot]');
    if (shopCard) {
      send({ t: 'buy', slot: Number(shopCard.dataset.slot) });
      return;
    }
    const slot = e.target.closest('.slot[data-zone]');
    if (slot) { onSlotClick(slot.dataset.zone, Number(slot.dataset.index)); return; }
  });

  view.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.ucard[data-uid]');
    if (card) {
      S.drag = { type: 'unit', uid: card.dataset.uid };
      e.dataTransfer.setData('text/plain', card.dataset.uid);
      e.dataTransfer.effectAllowed = 'move';
      card.classList.add('dragging');
      return;
    }
    const chip = e.target.closest('.item-chip[data-item]');
    if (chip) {
      S.drag = { type: 'item', index: Number(chip.dataset.item) };
      e.dataTransfer.setData('text/plain', `item:${chip.dataset.item}`);
    }
  });
  view.addEventListener('dragend', (e) => {
    e.target.closest('.ucard')?.classList.remove('dragging');
    $$('.slot.drop-ok').forEach((el) => el.classList.remove('drop-ok'));
    S.drag = null;
  });
  view.addEventListener('dragover', (e) => {
    const slot = e.target.closest('.slot[data-zone]');
    const card = e.target.closest('.ucard[data-uid]');
    if (!slot && !card) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (slot) {
      $$('.slot.drop-ok').forEach((el) => { if (el !== slot) el.classList.remove('drop-ok'); });
      slot.classList.add('drop-ok');
    }
  });
  view.addEventListener('dragleave', (e) => {
    const slot = e.target.closest('.slot[data-zone]');
    if (slot) slot.classList.remove('drop-ok');
  });
  view.addEventListener('drop', (e) => {
    e.preventDefault();
    const slot = e.target.closest('.slot[data-zone]');
    const card = e.target.closest('.ucard[data-uid]');
    const targetSlot = slot || card?.closest('.slot[data-zone]');
    if (!S.drag) return;
    if (S.drag.type === 'item') {
      const uid = card?.dataset.uid || findUnitInSlot(targetSlot)?.uid;
      if (uid) {
        send({ t: 'equip', item: S.drag.index, uid });
        S.itemSelection = null;
      }
    } else if (S.drag.type === 'unit' && targetSlot) {
      send({ t: 'move', uid: S.drag.uid, to: { zone: targetSlot.dataset.zone, index: Number(targetSlot.dataset.index) } });
    }
    $$('.slot.drop-ok').forEach((el) => el.classList.remove('drop-ok'));
    S.drag = null;
  });
}

function onSlotClick(zone, index) {
  const st = S.state;
  if (!st || st.phase !== 'prep') return;
  const arr = zone === 'board' ? st.you.board : st.you.bench;
  const occupant = arr[index];
  if (S.itemSelection != null) {
    if (occupant) {
      send({ t: 'equip', item: S.itemSelection, uid: occupant.uid });
      S.itemSelection = null;
    } else {
      toast('請選擇一名角色裝備', '');
    }
    return;
  }
  if (S.selection?.type === 'unit') {
    const sel = findMyUnit(S.selection.uid);
    if (!sel) { S.selection = null; render(); return; }
    if (occupant && occupant.uid === sel.unit.uid) {
      S.selection = null;
      render();
      return;
    }
    send({ t: 'move', uid: sel.unit.uid, to: { zone, index } });
    S.selection = null;
    return;
  }
  if (occupant) {
    S.selection = { type: 'unit', uid: occupant.uid };
    S.itemSelection = null;
    render();
  }
}

function findMyUnit(uid) {
  const st = S.state?.you;
  if (!st) return null;
  for (let i = 0; i < st.board.length; i++) {
    if (st.board[i]?.uid === uid) return { unit: st.board[i], zone: 'board', index: i };
  }
  for (let i = 0; i < st.bench.length; i++) {
    if (st.bench[i]?.uid === uid) return { unit: st.bench[i], zone: 'bench', index: i };
  }
  return null;
}

function findAnyUnit(uid) {
  const st = S.state;
  if (!st) return null;
  const scan = (arr, zone, mine) => {
    if (!arr) return null;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i]?.uid === uid) return { unit: arr[i], zone, index: i, mine };
    }
    return null;
  };
  return scan(st.you?.board, 'board', true)
    || scan(st.you?.bench, 'bench', true)
    || scan(st.opp?.board, 'board', false);
}

function findUnitInSlot(slotEl) {
  if (!slotEl) return null;
  const zone = slotEl.dataset.zone;
  const index = Number(slotEl.dataset.index);
  const arr = zone === 'board' ? S.state.you.board : S.state.you.bench;
  return arr[index] || null;
}

// ═══════════════════════════════ 倒數 ═══════════════════════════════
function timerLoop() {
  requestAnimationFrame(timerLoop);
  const st = S.state;
  if (!st || !S.joined) return;
  const timer = $('#timer');
  const text = $('#timerText');
  const phaseLabel = $('#phaseLabel');
  if (!timer || !text) return;
  if (st.phase === 'combat') {
    timer.classList.remove('urgent');
    text.textContent = '⚔';
    timer.querySelector('small').textContent = '';
    phaseLabel.textContent = '戰鬥演出中';
    return;
  }
  if (!st.deadline || st.phase === 'lobby' || st.phase === 'over' || st.phase === 'result') {
    timer.classList.remove('urgent');
    text.textContent = st.phase === 'over' ? '—' : '·';
    timer.querySelector('small').textContent = '';
    phaseLabel.textContent = st.phase === 'over' ? '對局結束' : st.phase === 'result' ? '結算中' : '';
    return;
  }
  const remain = Math.max(0, st.deadline - (Date.now() + S.clockOffset));
  const sec = Math.ceil(remain / 1000);
  timer.querySelector('small').textContent = '秒';
  text.textContent = String(sec);
  timer.classList.toggle('urgent', sec <= 5 && st.phase === 'prep');
  phaseLabel.textContent = st.phase === 'prep' ? '準備階段' : st.phase === 'starting' ? '即將開始' : '';
}

// ═══════════════════════════════ 提示 / 彈窗 ═══════════════════════════════
function toast(text, cls = '') {
  const root = $('#toastRoot');
  const div = document.createElement('div');
  div.className = `toast ${cls}`;
  div.textContent = text;
  root.appendChild(div);
  setTimeout(() => div.remove(), 3000);
}

function addLog(text, cls = '') {
  S.logs.push({ text, cls });
  if (S.logs.length > 30) S.logs.shift();
}

function openModal(html, { wide = false, sticky = false } = {}) {
  const root = $('#modalRoot');
  root.dataset.sticky = sticky ? '1' : '0';
  root.innerHTML = `<div class="modal-backdrop"><div class="modal ${wide ? 'wide' : ''}">${html}</div></div>`;
  if (!sticky) {
    root.querySelector('.modal-backdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeModal();
    });
  }
  root.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', closeModal));
}

function closeModal() {
  $('#modalRoot').innerHTML = '';
  $('#modalRoot').dataset.sticky = '0';
}

function closeGameover() {
  closeModal();
  S.gameoverShown = false;
}

function openHelp() {
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>💰 玩法說明</h2>
    <p>這是一個 1v1 即時自走棋。兩人同房，各自經營「壞賬清算模擬器」，用金幣招募員工、湊羈絆、升星，戰鬥全自動演算。</p>
    <h3>回合流程</h3>
    <ul>
      <li><b>準備 30 秒：</b>買角色、刷新商店、買經驗、排陣容。</li>
      <li><b>戰鬥：</b>雙方陣容自動開打，搶先把對手打光。</li>
      <li><b>結算：</b>敗方失去生命，生命歸零就輸了。</li>
    </ul>
    <h3>經濟</h3>
    <ul>
      <li>每回合基礎收入 5 金；身上每 10 金多 1 利息（最多 5）。</li>
      <li>連勝或連敗 2 場以上有額外收入（最多 +3）。</li>
      <li>刷新 2 金、買 4 經驗 4 金；每回合自動 +2 經驗。</li>
      <li>升級會提升商店高費角色機率與上場人數。</li>
    </ul>
    <h3>升星與站位</h3>
    <ul>
      <li>3 張相同角色自動升 2 星，3 張 2 星升 3 星，數值大幅提升。</li>
      <li>前台角色建議放前臺（+20% 攻擊）；後台角色放後臺（+20% 攻速）。放對位置會亮起「賦能」。</li>
      <li>戰鬥時優先攻擊敵方前台，後台角色較安全。</li>
    </ul>
    <h3>操作</h3>
    <ul>
      <li>點商店卡片購買；點角色選取，再點空格移動或點另一名角色交換。</li>
      <li>點裝備再點角色即可裝備；詳情面板可卸下或賣出。</li>
      <li>電腦可直接拖曳；手機用點擊。</li>
    </ul>
    <h3>連線設定</h3>
    <p>目前伺服器：<code>${escapeHtml(defaultServerBase())}</code></p>
    <div class="join-row" style="margin-top:8px">
      <input id="serverInput" value="${escapeHtml(defaultServerBase())}" spellcheck="false" />
      <button class="btn btn-ghost btn-sm" id="saveServerBtn" type="button">套用</button>
    </div>
    <p style="margin-top:6px;font-size:.68rem">自架伺服器可填 <code>ws://127.0.0.1:8787/ws</code>。套用後重新整理。</p>
    <div class="modal-actions"><button class="btn btn-gold" data-close type="button">知道了</button></div>
  `);
  $('#saveServerBtn')?.addEventListener('click', () => {
    const v = $('#serverInput').value.trim();
    if (!/^wss?:\/\//i.test(v)) return toast('請輸入 ws:// 或 wss:// 位址', 'err');
    localStorage.setItem('cw_server', v);
    toast('已儲存，重新整理後生效', 'ok');
  });
}

function confirmSurrender() {
  if (!S.joined || !['starting', 'prep', 'combat', 'result'].includes(S.state?.phase)) return;
  openModal(`
    <h2>確定要投降嗎？</h2>
    <p>投降會直接結束這場對局，對手獲勝。下次記得留點錢吃利息。</p>
    <div class="modal-actions">
      <button class="btn btn-ghost" data-close type="button">再撐一下</button>
      <button class="btn btn-gold" id="confirmSurrenderBtn" type="button">投降</button>
    </div>
  `);
  $('#confirmSurrenderBtn').addEventListener('click', () => {
    closeModal();
    send({ t: 'surrender' });
  });
}

function confirmLeave() {
  if (!S.joined) return backToLobby();
  const inGame = ['starting', 'prep', 'combat', 'result'].includes(S.state?.phase);
  openModal(`
    <h2>${inGame ? '確定要離開對局嗎？' : '離開房間？'}</h2>
    <p>${inGame ? '對局中離開視同投降，對手會直接獲勝。' : '房間會保留給對手，你可以重新加入。'}</p>
    <div class="modal-actions">
      <button class="btn btn-ghost" data-close type="button">取消</button>
      <button class="btn btn-gold" id="confirmLeaveBtn" type="button">離開</button>
    </div>
  `);
  $('#confirmLeaveBtn').addEventListener('click', () => {
    closeModal();
    send({ t: 'leave' });
    S.intentionalClose = true;
    setTimeout(() => { try { S.socket?.close(); } catch { /* ignore */ } }, 200);
    backToLobby();
  });
}

function backToLobby() {
  S.state = null;
  S.joined = false;
  S.roomCode = null;
  S.myId = null;
  S.selection = null;
  S.itemSelection = null;
  S.pendingResult = null;
  S.pendingGameover = null;
  S.gameoverShown = false;
  S.logs = [];
  battle.hide();
  closeModal();
  syncUrl(null);
  showView('lobby');
  setConn('offline', '未連線');
}

async function copyInvite() {
  const url = `${location.origin}${location.pathname}?room=${S.state?.code || S.roomCode}`;
  try {
    await navigator.clipboard.writeText(url);
    toast('邀請連結已複製', 'ok');
  } catch {
    openModal(`<h2>邀請連結</h2><p style="word-break:break-all">${escapeHtml(url)}</p><div class="modal-actions"><button class="btn btn-gold" data-close type="button">關閉</button></div>`);
  }
}

// ═══════════════════════════════ 對局結束 ═══════════════════════════════
function showGameover(msg) {
  if (S.gameoverShown && $('#modalRoot').innerHTML) return;
  S.gameoverShown = true;
  const mine = S.myId;
  const win = msg.winner === mine;
  const draw = !msg.winner;
  const title = draw ? '平　手' : win ? '勝　利' : '敗　北';
  const color = draw ? 'var(--cyan)' : win ? 'var(--gold)' : 'var(--red)';
  const rows = (msg.players || []).map((p) => `<tr>
    <td>${escapeHtml(p.name)}${p.id === mine ? '（你）' : ''}</td>
    <td>${p.hp}</td><td>${p.wins}</td><td>${p.losses}</td><td>${p.damageDealt}</td>
  </tr>`).join('');
  const votes = S.state?.rematchVotes || [];
  const voted = votes.includes(mine);
  openModal(`
    <div class="result-modal-title" style="color:${color}">${title}</div>
    <div class="result-modal-sub">${draw ? '雙方都撐到了最後' : win ? '你的投資組合笑到了最後' : '下次記得留點錢吃利息'}</div>
    <table class="score-table">
      <thead><tr><th>開拓者</th><th>剩餘生命</th><th>勝場</th><th>敗場</th><th>造成傷害</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="toLobbyBtn" type="button">回大廳</button>
      <button class="btn btn-gold" id="rematchBtn" type="button" ${voted ? 'disabled' : ''}>${voted ? '等待對手…' : '再來一局'}</button>
    </div>
  `, { wide: true, sticky: true });
  $('#toLobbyBtn').addEventListener('click', () => {
    send({ t: 'leave' });
    S.intentionalClose = true;
    setTimeout(() => { try { S.socket?.close(); } catch { /* ignore */ } }, 200);
    backToLobby();
  });
  $('#rematchBtn').addEventListener('click', () => {
    send({ t: 'rematch' });
    $('#rematchBtn').disabled = true;
    $('#rematchBtn').textContent = '等待對手…';
  });
}

function showGameoverFromState() {
  const st = S.state;
  if (!st || st.phase !== 'over') return;
  const winner = st.finalWinner;
  showGameover({
    winner,
    players: (st.players || []).map((p) => ({
      id: p.id, name: p.name, hp: p.hp,
      wins: p.wins ?? 0, losses: p.losses ?? 0, damageDealt: p.damageDealt ?? 0
    }))
  });
}

// ═══════════════════════════════ Tooltip ═══════════════════════════════
let tipTarget = null;

function onTipOver(e) {
  if (e.pointerType === 'touch') return;
  const target = e.target.closest('[data-tip]');
  if (!target) return;
  if (e.relatedTarget && target.contains(e.relatedTarget)) return;
  tipTarget = target;
  const html = buildTip(target);
  if (!html) return;
  const tip = $('#tip');
  tip.innerHTML = html;
  tip.hidden = false;
  positionTip(e.clientX, e.clientY);
}

function onTipMove(e) {
  if (!tipTarget || $('#tip').hidden) return;
  positionTip(e.clientX, e.clientY);
}

function onTipOut(e) {
  const target = e.target.closest('[data-tip]');
  if (!target) return;
  if (e.relatedTarget && target.contains(e.relatedTarget)) return;
  tipTarget = null;
  $('#tip').hidden = true;
}

function positionTip(x, y) {
  const tip = $('#tip');
  const rect = tip.getBoundingClientRect();
  let left = x + 16;
  let top = y + 16;
  if (left + rect.width > window.innerWidth - 8) left = x - rect.width - 12;
  if (top + rect.height > window.innerHeight - 8) top = y - rect.height - 12;
  tip.style.left = `${Math.max(6, left)}px`;
  tip.style.top = `${Math.max(6, top)}px`;
}

function buildTip(target) {
  const kind = target.dataset.tip;
  if (kind === 'unit' || kind === 'shop') {
    const uid = target.dataset.uid;
    const found = uid ? findAnyUnit(uid) : null;
    const unit = found?.unit || { unitId: target.dataset.unit, star: Number(target.dataset.star || 1), items: [] };
    const def = UNIT_MAP[unit.unitId];
    if (!def) return '';
    const stats = unitStats(unit, found?.zone === 'board' ? { onBoard: true, slot: found.index } : {});
    const star = unit.star || 1;
    const traitsHtml = def.traits.map((t) => {
      const trait = TRAITS[t];
      const active = found?.mine ? S.state?.you?.traits?.find((x) => x.id === t) : null;
      return `<span class="${active?.tier ? 'tip-active' : ''}">${trait.icon} ${trait.name}${active ? ` ${active.count}` : ''}</span>`;
    }).join('');
    const posText = def.pos === 'front' ? '前臺（+20% 攻擊）' : '後臺（+20% 攻速）';
    const posState = stats.posActive ? '<span class="tip-active">已啟動</span>' : '未啟動';
    const itemText = (unit.items || []).length
      ? `<div style="margin-top:5px">${unit.items.map((id) => `${ITEMS[id]?.icon || ''} ${ITEMS[id]?.name || ''}`).join(' · ')}</div>`
      : '';
    return `<div class="tip-title">${def.emoji} ${def.name} <span style="color:var(--gold)">${'★'.repeat(star)}</span></div>
      <div class="tip-row"><span>${def.cost} 費 · ${ELEMENTS[def.element].name}</span><span>站位 ${posText}</span></div>
      <div class="tip-traits">${traitsHtml}</div>
      <div style="margin-top:6px">生命 <b>${stats.maxHp}</b> · 攻擊 <b>${stats.atk}</b> · 防禦 <b>${stats.def}</b> · 速度 <b>${stats.spd}</b></div>
      <div style="margin-top:3px;color:var(--muted-2)">賦能：${posState}</div>
      ${itemText}
      <div style="margin-top:4px;color:var(--muted-2)">${def.skill}</div>
      ${kind === 'shop' ? `<div style="margin-top:4px;color:var(--gold)">購買價格 ${def.cost} 💰</div>` : ''}`;
  }
  if (kind === 'trait') {
    const trait = TRAITS[target.dataset.trait];
    if (!trait) return '';
    const count = Number(target.dataset.count || 0);
    const lines = trait.thresholds.map((n, i) => `<div style="margin-top:3px;${count >= n ? 'color:var(--gold)' : 'color:var(--muted-2)'}">${n} 名：${trait.desc[i]}</div>`).join('');
    return `<div class="tip-title">${trait.icon} ${trait.name} <span style="color:var(--gold)">${count}</span></div>${lines}`;
  }
  if (kind === 'item') {
    const id = target.dataset.itemId || (target.dataset.item != null ? S.state?.you?.items?.[target.dataset.item] : null);
    const it = ITEMS[id];
    if (!it) return '';
    return `<div class="tip-title">${it.icon} ${it.name}</div><div>${it.desc}</div>`;
  }
  return '';
}

// ═══════════════════════════════ 小工具 ═══════════════════════════════
function fmtStreak(n) {
  if (n >= 2) return `🔥 連勝 ${n}`;
  if (n <= -2) return `💧 連敗 ${-n}`;
  return '—';
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function syncUrl(code) {
  const params = new URLSearchParams(location.search);
  if (code) params.set('room', code); else params.delete('room');
  const q = params.toString();
  history.replaceState(null, '', `${location.pathname}${q ? `?${q}` : ''}`);
}

init();
