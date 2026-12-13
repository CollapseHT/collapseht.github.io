// 大老二 · 前端
// 所有牌局規則都跑在伺服器（本機 Node 或 Cloudflare Worker + Durable Object）；
// 這裡只負責顯示、送出指令，以及（雲端模式）帳號登入。
// 帳號與「星穹貨幣戰爭」共用：localStorage 的 cw_auth 是同一把 session token。

const CFG = window.BT_CONFIG || {
  cloud: false,
  apiBase: '',
  wsBase: (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host,
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const SUITS = ['♣', '♦', '♥', '♠'];
const RANK_LABEL = {
  3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
  10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A', 15: '2',
};

const S = {
  code: null,
  seat: 0,
  view: null,
  handSig: '',
  tableSig: '',
  selected: new Set(),
  hints: null,
  hintCursor: -1,
  overlayKey: '',
  connected: false,
  held: new Set(),
  heldAuto: true,
  checkedSeq: -1,
  lastRound: 0,

  socket: null,
  reqId: 0,
  waiters: new Map(),
  seatToken: '',
  authToken: '',
  user: null,
  capacity: 4,
  left: false,
  reconnectTimer: null,
  reconnectAttempt: 0,
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

// ------------------------------------------------------------------ 基礎

function show(id) {
  $$('.screen').forEach((el) => el.classList.toggle('active', el.id === `screen-${id}`));
}

let toastTimer = null;
function toast(msg, ms = 2200) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

function api(path, { method = 'GET', body = null, token = '' } = {}) {
  const headers = {};
  if (body) headers['content-type'] = 'application/json';
  if (token) headers.authorization = 'Bearer ' + token;
  return fetch(CFG.apiBase + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  }).then(async (res) => {
    let data = {};
    try { data = await res.json(); } catch { /* ignore */ }
    if (!res.ok && !data.error) data.error = `連線錯誤（${res.status}）`;
    return data;
  }).catch((err) => ({ ok: false, error: '無法連線：' + err.message }));
}

function playerName() {
  if (S.user) return S.user.name || S.user.username;
  const input = $('#name-input');
  return (input.value || '').trim().slice(0, 12);
}

function saveSession() {
  try {
    sessionStorage.setItem('bt_room', JSON.stringify({ code: S.code, token: S.seatToken }));
  } catch { /* ignore */ }
}

function clearSession() {
  S.code = null;
  S.seatToken = '';
  S.view = null;
  S.handSig = '';
  S.tableSig = '';
  S.selected.clear();
  S.held.clear();
  S.checkedSeq = -1;
  S.lastRound = 0;
  S.hints = null;
  try { sessionStorage.removeItem('bt_room'); } catch { /* ignore */ }
}

// ------------------------------------------------------------------ 帳號

function renderAccount() {
  const row = $('#account-row');
  if (!row) return;
  if (S.user) {
    row.classList.remove('hidden');
    $('#account-name').textContent = S.user.name || S.user.username;
    const nameInput = $('#name-input');
    if (nameInput) { nameInput.value = S.user.name || S.user.username; nameInput.disabled = true; }
  } else {
    row.classList.add('hidden');
    const nameInput = $('#name-input');
    if (nameInput) nameInput.disabled = false;
  }
}

const AUTH = { mode: 'login' };

function setAuthMode(mode) {
  AUTH.mode = mode;
  $$('#auth-tabs button').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  $$('.auth-register-only').forEach((el) => el.classList.toggle('hidden', mode !== 'register'));
  $('#auth-submit').textContent = mode === 'login' ? '登入' : '註冊新帳號';
  $('#auth-error').textContent = '';
}

function showAuth() {
  $('#auth-overlay').classList.remove('hidden');
  setAuthMode('login');
  setTimeout(() => $('#auth-user').focus(), 100);
}

async function submitAuth() {
  if (AUTH.busy) return;
  const username = ($('#auth-user').value || '').trim();
  const password = $('#auth-pass').value || '';
  const name = ($('#auth-name').value || '').trim();
  const invite = ($('#auth-invite').value || '').trim().toUpperCase();
  const errEl = $('#auth-error');
  if (!username || !password) { errEl.textContent = '請輸入帳號與密碼'; return; }
  if (AUTH.mode === 'register' && !invite) { errEl.textContent = '註冊需要站長提供的驗證碼'; return; }

  AUTH.busy = true;
  $('#auth-submit').disabled = true;
  errEl.textContent = '處理中…';
  const path = AUTH.mode === 'login' ? '/api/auth/login' : '/api/auth/register';
  const r = await api(path, {
    method: 'POST',
    body: { username, password, name: name || username, invite },
  });
  AUTH.busy = false;
  $('#auth-submit').disabled = false;
  if (!r.ok) {
    errEl.textContent = r.error || '登入失敗';
    return;
  }
  S.authToken = r.token;
  S.user = r.user;
  errEl.textContent = '';
  try {
    localStorage.setItem('cw_auth', r.token);
    localStorage.setItem('cw_name', r.user.name || r.user.username);
  } catch { /* ignore */ }
  $('#auth-overlay').classList.add('hidden');
  renderAccount();
  show('home');
}

async function logout() {
  if (S.authToken) await api('/api/auth/logout', { method: 'POST', token: S.authToken });
  S.authToken = '';
  S.user = null;
  try {
    localStorage.removeItem('cw_auth');
    sessionStorage.removeItem('bt_room');
  } catch { /* ignore */ }
  closeSocket();
  clearSession();
  renderAccount();
  show('home');
  showAuth();
}

// ------------------------------------------------------------------ 連線

function closeSocket() {
  clearTimeout(S.reconnectTimer);
  S.reconnectTimer = null;
  if (S.socket) {
    try { S.socket.onclose = null; S.socket.close(); } catch { /* ignore */ }
  }
  S.socket = null;
  S.connected = false;
}

function wsUrl(code) {
  return `${CFG.wsBase}/ws?room=${encodeURIComponent(code)}`
    + (S.authToken ? `&token=${encodeURIComponent(S.authToken)}` : '');
}

function connect(code, { seatToken = '', capacity = 4, solo = false } = {}) {
  closeSocket();
  S.left = false;
  S.code = code;
  S.capacity = capacity;
  S.reconnectAttempt = 0;

  let ws;
  try {
    ws = new WebSocket(wsUrl(code));
  } catch (err) {
    toast('無法建立連線：' + err.message);
    show('home');
    return;
  }
  S.socket = ws;

  ws.onopen = () => {
    S.connected = true;
    const payload = { t: 'join', token: seatToken || S.seatToken || '', name: playerName(), capacity };
    ws.send(JSON.stringify(payload));
    if (solo) {
      S.pendingSolo = true;
    }
  };

  ws.onmessage = (ev) => {
    let msg;
    try { msg = JSON.parse(ev.data); } catch { return; }
    handleMessage(msg);
  };

  ws.onerror = () => { /* onclose 會接手 */ };

  ws.onclose = () => {
    S.connected = false;
    if (S.socket !== ws) return;
    S.socket = null;
    if (S.left) return;
    scheduleReconnect();
  };
}

function handleMessage(msg) {
  if (msg.type === 'state') { onState(msg); return; }

  if (msg.t === 'welcome') {
    S.seatToken = msg.token;
    S.seat = msg.seat;
    saveSession();
    if (msg.hand !== undefined) { /* 相容舊版 */ }
    if (!S.view) toast(`已進入房間 ${msg.code}${msg.isHost ? '（房主）' : ''}`, 1400);
    if (S.pendingSolo) {
      S.pendingSolo = false;
      act('start', {}, { silent: true });
    }
    return;
  }

  if (msg.t === 'error') {
    toast(msg.msg || '發生錯誤');
    if (!S.view) {
      S.left = true;
      closeSocket();
      clearSession();
      show('home');
    }
    return;
  }

  if (msg.t === 'res' && S.waiters.has(msg.reqId)) {
    const resolve = S.waiters.get(msg.reqId);
    S.waiters.delete(msg.reqId);
    resolve(msg);
  }
}

function scheduleReconnect() {
  if (!S.code || !S.seatToken || S.left) return;
  if (S.reconnectAttempt >= 8) {
    toast('與伺服器的連線中斷，請重新整理');
    clearSession();
    show('home');
    return;
  }
  const delay = Math.min(8000, 800 * 2 ** S.reconnectAttempt);
  S.reconnectAttempt += 1;
  clearTimeout(S.reconnectTimer);
  S.reconnectTimer = setTimeout(() => {
    if (!S.socket && !S.left) connect(S.code, { seatToken: S.seatToken, capacity: S.capacity });
  }, delay);
}

function onState(view) {
  S.view = view;
  S.seat = view.you;
  S.reconnectAttempt = 0;

  if (!view.started) {
    show('lobby');
    renderLobby(view);
    return;
  }

  show('game');
  renderGame(view);
}

function act(name, extra = {}, { silent = false } = {}) {
  return new Promise((resolve) => {
    if (!S.socket || S.socket.readyState !== WebSocket.OPEN) {
      resolve({ error: '尚未連線' });
      return;
    }
    const reqId = ++S.reqId;
    S.waiters.set(reqId, resolve);
    S.socket.send(JSON.stringify({ t: 'act', reqId, act: name, ...extra }));
    setTimeout(() => {
      if (S.waiters.has(reqId)) {
        S.waiters.delete(reqId);
        resolve({ error: '伺服器沒有回應' });
      }
    }, 12000);
  }).then((res) => {
    if (res.error && !silent) toast(res.error);
    return res;
  });
}

// ------------------------------------------------------------------ 首頁

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => alphabet[b % alphabet.length]).join('');
}

function chosenCapacity() {
  const active = $('.seg button.active');
  return active ? Number(active.dataset.cap) : 4;
}

function needLogin() {
  if (CFG.cloud && !S.authToken) {
    showAuth();
    return true;
  }
  return false;
}

function requireName() {
  const name = playerName();
  if (!name) {
    if (CFG.cloud && !S.user) { showAuth(); return null; }
    toast('請先輸入暱稱');
    $('#name-input').focus();
    return null;
  }
  try { localStorage.setItem('bt_name', name); } catch { /* ignore */ }
  return name;
}

function createRoom(solo) {
  if (needLogin()) return;
  if (!requireName()) return;
  S.seatToken = '';
  connect(makeCode(), { capacity: solo ? 4 : chosenCapacity(), solo });
}

function joinRoom() {
  if (needLogin()) return;
  if (!requireName()) return;
  const code = ($('#code-input').value || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(code)) { toast('請輸入 4 碼房號'); $('#code-input').focus(); return; }
  S.seatToken = '';
  connect(code, { capacity: 4 });
}

// ------------------------------------------------------------------ 大廳

function renderLobby(view) {
  $('#lobby-code').textContent = view.code;
  const list = $('#seat-list');
  list.innerHTML = '';

  for (let i = 0; i < view.capacity; i++) {
    const p = view.players[i];
    const empty = !p.name || p.name === '空位';
    const seat = document.createElement('div');
    seat.className = 'seat' + (empty ? ' empty' : '');
    const initial = empty ? '?' : p.name.slice(0, 1);
    const tags = [];
    if (i === view.hostSeat && !empty) tags.push('<span class="tag">房主</span>');
    if (i === view.you) tags.push('<span class="tag you">你</span>');
    seat.innerHTML = `
      <div class="avatar">${esc(initial)}</div>
      <div class="sname">${empty ? '等待加入…' : esc(p.name)}</div>
      ${tags.join('')}
    `;
    list.appendChild(seat);
  }

  const startBtn = $('#btn-start');
  startBtn.classList.toggle('hidden', !view.isHost);
  $('#lobby-tip').textContent = view.isHost
    ? '空位在開局時會自動補上電腦玩家。'
    : '等待房主開始遊戲…（空位會自動補電腦）';
}

// ------------------------------------------------------------------ 牌桌

function cardNode(card, small = false) {
  const el = document.createElement('div');
  const red = card.s === 1 || card.s === 2;
  el.className = `card ${small ? 'sm ' : ''}${red ? 'red' : 'black'}`;
  el.dataset.id = card.id;
  el.innerHTML = `
    <span class="corner"><span class="rank">${RANK_LABEL[card.r]}</span><span class="suit">${SUITS[card.s]}</span></span>
    <span class="pip">${SUITS[card.s]}</span>`;
  return el;
}

function playerNameOf(view, i) {
  return view.players[i]?.name || `玩家${i + 1}`;
}

function renderGame(view) {
  if (S.lastRound !== view.round) {
    S.lastRound = view.round;
    S.checkedSeq = -1;
  }
  $('#g-code').textContent = view.code;
  $('#g-round').textContent = view.round;

  const me = view.players[view.you];
  $('#me-name').textContent = me.name;
  $('#me-score').textContent = me.score;
  const badge = $('#me-badge');
  if (view.over) {
    badge.className = 'badge grey';
    badge.textContent = '本局結束';
  } else if (me.handCount === 1) {
    badge.className = 'badge';
    badge.textContent = '最後一張';
  } else if (view.canPlay) {
    badge.className = 'badge gold';
    badge.textContent = '你的回合';
  } else {
    badge.className = 'badge hidden';
    badge.textContent = '';
  }

  renderOpponents(view);
  renderTable(view);
  renderHand(view);
  renderButtons(view);
  renderLog(view);
  renderOverlay(view);
}

function renderOpponents(view) {
  const wrap = $('#opponents');
  wrap.innerHTML = '';
  for (let k = 1; k < view.capacity; k++) {
    const i = (view.you + k) % view.capacity;
    const p = view.players[i];
    const isTurn = !view.over && view.turn === i;
    const el = document.createElement('div');
    el.className = 'opp' + (isTurn ? ' active' : '');

    const badges = [];
    if (p.handCount === 1 && !view.over) badges.push('<span class="badge">最後一張</span>');
    if (p.controlled && !p.isBot) badges.push('<span class="badge grey">離線代打</span>');

    const meta = [];
    if (p.isBot) meta.push('電腦');
    else if (!p.connected) meta.push('離線');
    meta.push(`${p.score > 0 ? '+' : ''}${p.score} 分`);

    el.innerHTML = `
      ${badges.length ? `<div class="badges">${badges.join('')}</div>` : ''}
      <div class="oname">${esc(p.name)}</div>
      <div class="cardstack">
        <span class="back" style="transform:translateX(-50%) rotate(-7deg)"></span>
        <span class="back" style="transform:translateX(-50%) rotate(5deg)"></span>
        <span class="back"></span>
        <span class="count ${p.handCount <= 3 && !view.over ? 'low' : ''}">${p.handCount}</span>
      </div>
      <div class="meta">${meta.join('・')}</div>
      ${p.passed && !view.over ? '<div class="pass-badge">過牌</div>' : ''}
    `;
    wrap.appendChild(el);
  }
}

function renderTable(view) {
  const played = $('#played');
  const tip = $('#table-tip');
  const info = $('#trick-info');

  const sig = view.table ? view.table.cards.map((c) => c.id).join(',') : `empty-${view.seq}`;
  const tableKey = view.table ? `t${sig}` : 'empty';
  if (S.tableSig !== tableKey) {
    S.tableSig = tableKey;
    played.innerHTML = '';
    if (view.table) {
      for (const card of view.table.cards) played.appendChild(cardNode(card, true));
    }
  }

  if (view.over) {
    tip.textContent = '本局結束';
    info.textContent = '';
    return;
  }
  if (view.table) {
    tip.textContent = `${playerNameOf(view, view.table.by)} 出牌`;
    info.textContent = `${view.table.typeName} · 需同牌型且更大（鐵支／同花順可壓）`;
  } else {
    tip.textContent = view.canPlay ? '自由出牌' : `${playerNameOf(view, view.turn)} 出牌中…`;
    info.textContent = view.mustInclude != null ? '第一手必須包含 ♣3' : (view.leadReason || '');
  }
}

function renderHand(view) {
  const held = view.hand.filter((c) => S.held.has(c.id));
  if (held.length !== S.held.size) S.held = new Set(held.map((c) => c.id));

  const sig = `${view.hand.map((c) => c.id).join(',')}|${[...S.held].join(',')}`;
  const hand = $('#my-hand');
  const tray = $('#held-cards');
  $('#held-tray').classList.toggle('hidden', S.held.size === 0);

  if (sig !== S.handSig) {
    S.handSig = sig;
    S.selected.clear();
    S.hints = null;
    S.hintCursor = -1;
    hand.innerHTML = '';
    tray.innerHTML = '';
    for (const card of view.hand) {
      if (S.held.has(card.id)) continue;
      const el = cardNode(card);
      el.addEventListener('click', () => toggleCard(card.id));
      hand.appendChild(el);
    }
    for (const card of held) {
      const el = cardNode(card, true);
      el.classList.add('held');
      el.title = '點一下取消保留';
      el.addEventListener('click', () => {
        S.held.delete(card.id);
        S.handSig = '';
        renderHand(S.view);
        renderButtons(S.view);
      });
      tray.appendChild(el);
    }
  } else {
    markSelected();
  }

  maybeAutoHeld(view);
}

function markSelected() {
  for (const el of $$('#my-hand .card, #held-cards .card')) {
    el.classList.toggle('sel', S.selected.has(Number(el.dataset.id)));
  }
}

function toggleCard(id) {
  if (!S.view || !S.view.started || S.view.over) return;
  if (S.selected.has(id)) S.selected.delete(id);
  else S.selected.add(id);
  S.hints = null;
  S.hintCursor = -1;
  markSelected();
  renderButtons(S.view);
}

function renderButtons(view) {
  const canAct = !!view.canPlay && !view.over;
  $('#btn-play').disabled = !canAct || S.selected.size === 0;
  $('#btn-pass').disabled = !canAct || !view.table;
  $('#btn-hint').disabled = !canAct;
}

function renderLog(view) {
  const panel = $('#log-panel');
  panel.innerHTML = '';
  for (const entry of view.log) {
    const div = document.createElement('div');
    div.className = 'entry' + (entry.kind === 'play' ? ' play' : '');
    const who = entry.seat === view.you ? '你' : playerNameOf(view, entry.seat);
    div.innerHTML = `<b>${esc(who)}</b> ${esc(entry.text)}`;
    panel.appendChild(div);
  }
  panel.scrollTop = panel.scrollHeight;
}

// ------------------------------------------------------------------ 結算

function renderOverlay(view) {
  const overlay = $('#overlay');
  $('#btn-result').classList.toggle('hidden', !view.over);
  if (!view.over || !view.result) {
    overlay.classList.add('hidden');
    S.overlayKey = '';
    return;
  }

  const key = `${view.round}-${view.result.winner}-${view.scores.join(',')}`;
  if (S.overlayKey === key) return;
  S.overlayKey = key;

  const winner = view.result.winner;
  const winName = winner === view.you ? '你' : playerNameOf(view, winner);
  $('#overlay-title').textContent = winner === view.you ? '你贏了！' : `${winName} 贏了`;
  $('#overlay-sub').textContent = `第 ${view.round} 局結束 · ${winner === view.you ? `本局 +${view.result.gain} 分` : '再接再厲'}`;

  const order = [winner, ...view.result.detail.map((d) => d.seat)];
  const list = $('#overlay-list');
  list.innerHTML = '';
  order.forEach((seat, idx) => {
    const d = view.result.detail.find((x) => x.seat === seat);
    const delta = seat === winner ? view.result.gain : -(d?.loss || 0);
    const detailText = seat === winner
      ? '出完手牌'
      : `剩 ${d.remaining} 張${d.mult > 1 ? ` ×${d.mult}` : ''}`;
    const row = document.createElement('div');
    row.className = 'overlay-row';
    row.innerHTML = `
      <span class="rank-no">${idx + 1}</span>
      <span class="name">${esc(seat === view.you ? '你' : playerNameOf(view, seat))}</span>
      <span class="detail">${detailText}</span>
      <span class="delta ${delta >= 0 ? 'plus' : 'minus'}">${delta >= 0 ? '+' : ''}${delta}</span>`;
    list.appendChild(row);
  });

  const nextBtn = $('#btn-next');
  nextBtn.classList.toggle('hidden', !view.isHost);
  nextBtn.textContent = '下一局';
  overlay.classList.remove('hidden');
}

// ------------------------------------------------------------------ 動作

async function doPlay() {
  if (!S.view || !S.view.canPlay) return;
  if (S.selected.size === 0) return toast('請先選牌');
  const ids = [...S.selected];
  const res = await act('play', { cards: ids });
  if (res.ok) {
    for (const id of ids) S.held.delete(id);
    S.selected.clear();
    S.hints = null;
    S.hintCursor = -1;
    S.handSig = '';
    renderButtons(S.view);
  }
}

async function doPass() {
  if (!S.view || !S.view.canPlay || !S.view.table) return;
  await act('pass');
}

async function doHint() {
  if (!S.view || !S.view.canPlay) return;
  const res = await act('hint', {}, { silent: true });
  if (res.error) return toast(res.error);

  let hints = res.hints || [];
  let labels = res.labels || [];

  if (S.held.size) {
    const ids = [...S.held];
    const chk = await act('check', { cards: ids }, { silent: true });
    if (chk && chk.legal) {
      hints = [ids, ...hints];
      labels = ['保留牌', ...labels];
    }
  }

  if (hints.length === 0) {
    toast(res.mustPass ? '沒有能壓過的牌，請按「過牌」' : '沒有可出的牌');
    return;
  }
  S.hints = hints;
  S.hintCursor = (S.hintCursor + 1) % S.hints.length;
  S.selected = new Set(S.hints[S.hintCursor]);
  markSelected();
  renderButtons(S.view);
  const label = labels[S.hintCursor];
  toast(`提示 ${S.hintCursor + 1}/${S.hints.length}${label ? `：${label}` : ''}`, 1200);
}

function doHold() {
  if (!S.view || !S.view.started) return;
  if (S.selected.size === 0) return toast('先點選要保留的牌');
  S.held = new Set(S.selected);
  S.selected.clear();
  S.hints = null;
  S.hintCursor = -1;
  S.handSig = '';
  renderHand(S.view);
  renderButtons(S.view);
  toast(`已保留 ${S.held.size} 張，輪到你打得過時會自動亮出`);
}

function doUnhold() {
  S.held.clear();
  S.selected.clear();
  S.handSig = '';
  if (S.view) renderHand(S.view);
  toast('已取消保留');
}

/** 輪到自己時，檢查保留牌是否打得過；打得過就亮出（或自動出牌） */
async function maybeAutoHeld(view) {
  if (!view || view.over || !view.canPlay || S.held.size === 0) return;
  if (S.checkedSeq === view.seq) return;
  S.checkedSeq = view.seq;

  const ids = [...S.held];
  const chk = await act('check', { cards: ids }, { silent: true });
  if (!chk || chk.legal !== true) return;

  const cur = S.view;
  if (!cur || cur.seq !== view.seq || !cur.canPlay) return;

  if (S.heldAuto) {
    const r = await act('play', { cards: ids }, { silent: true });
    if (r.ok) {
      S.held.clear();
      S.selected.clear();
      S.handSig = '';
      toast('保留牌打得過，已自動出牌', 1400);
    }
    return;
  }

  S.selected = new Set(ids);
  S.hints = [ids];
  S.hintCursor = 0;
  markSelected();
  renderButtons(cur);
  toast('保留牌可以出，按「出牌」', 1400);
}

function doLeave() {
  S.left = true;
  if (S.socket && S.connected) {
    try { S.socket.send(JSON.stringify({ t: 'leave' })); } catch { /* ignore */ }
  }
  closeSocket();
  clearSession();
  show('home');
}

// ------------------------------------------------------------------ 事件綁定

function bind() {
  $('#btn-solo').addEventListener('click', () => createRoom(true));
  $('#btn-create').addEventListener('click', () => createRoom(false));
  $('#btn-join').addEventListener('click', joinRoom);
  $('#code-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') joinRoom(); });
  $('#name-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') createRoom(true); });

  $$('#cap-seg button').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#cap-seg button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  $('#btn-start').addEventListener('click', () => act('start'));
  $('#btn-leave-lobby').addEventListener('click', doLeave);
  $('#btn-exit').addEventListener('click', () => {
    if (confirm('確定要離開牌桌嗎？離開後會由電腦代打。')) doLeave();
  });

  $('#btn-play').addEventListener('click', doPlay);
  $('#btn-pass').addEventListener('click', doPass);
  $('#btn-hint').addEventListener('click', doHint);
  $('#btn-hold').addEventListener('click', doHold);
  $('#btn-unhold').addEventListener('click', doUnhold);

  const auto = $('#auto-play-held');
  auto.checked = S.heldAuto;
  auto.addEventListener('change', () => {
    S.heldAuto = auto.checked;
    try { localStorage.setItem('bt_held_auto', auto.checked ? '1' : '0'); } catch { /* ignore */ }
    if (auto.checked && S.view) maybeAutoHeld(S.view);
  });

  $('#btn-copy-link').addEventListener('click', async () => {
    const link = `${location.origin}${location.pathname}?room=${S.view?.code || S.code}`;
    try {
      await navigator.clipboard.writeText(link);
      toast('邀請連結已複製');
    } catch {
      prompt('複製這個連結給朋友：', link);
    }
  });

  $('#btn-next').addEventListener('click', () => act('next'));
  $('#btn-overlay-close').addEventListener('click', () => {
    $('#overlay').classList.add('hidden');
    $('#btn-result').classList.remove('hidden');
  });
  $('#btn-result').addEventListener('click', () => {
    S.overlayKey = '';
    if (S.view) renderOverlay(S.view);
  });

  // 帳號
  $$('#auth-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => setAuthMode(btn.dataset.mode));
  });
  $('#auth-submit').addEventListener('click', submitAuth);
  $('#auth-pass').addEventListener('keydown', (e) => { if (e.key === 'Enter') submitAuth(); });
  $('#btn-logout')?.addEventListener('click', logout);

  document.addEventListener('keydown', (e) => {
    if (!S.view || !S.view.started) return;
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'Enter') { e.preventDefault(); doPlay(); }
    if (e.key === 'Escape') {
      S.selected.clear();
      markSelected();
      renderButtons(S.view);
    }
    if (e.key === 'p' || e.key === 'P') doPass();
    if (e.key === 'h' || e.key === 'H') doHold();
  });
}

// ------------------------------------------------------------------ 啟動

async function tryResume() {
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem('bt_room') || 'null'); } catch { /* ignore */ }
  if (!saved || !saved.code || !saved.token) return false;
  S.seatToken = saved.token;
  S.pendingResume = true;
  connect(saved.code, { seatToken: saved.token, capacity: 4 });
  return true;
}

async function boot() {
  bind();

  try {
    const savedName = localStorage.getItem('bt_name');
    if (savedName) $('#name-input').value = savedName;
    const autoPref = localStorage.getItem('bt_held_auto');
    if (autoPref === '0') S.heldAuto = false;
  } catch { /* ignore */ }

  const params = new URLSearchParams(location.search);
  const roomParam = (params.get('room') || '').toUpperCase();
  if (/^[A-Z0-9]{4}$/.test(roomParam)) {
    $('#code-input').value = roomParam;
    setTimeout(() => $('#code-input').focus(), 300);
  }

  if (CFG.cloud) {
    S.authToken = (() => { try { return localStorage.getItem('cw_auth') || ''; } catch { return ''; } })();
    if (S.authToken) {
      const me = await api('/api/auth/me', { token: S.authToken });
      if (me.ok) {
        S.user = me.user;
      } else {
        S.authToken = '';
        try { localStorage.removeItem('cw_auth'); } catch { /* ignore */ }
      }
    }
    renderAccount();
    if (!S.authToken) {
      showAuth();
      return;
    }
  }

  renderAccount();
  const resumed = await tryResume();
  if (!resumed) show('home');
}

boot();
