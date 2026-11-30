// 星穹貨幣戰爭・連線對弈 — 前端主程式
import {
  GAME, RANKS, UNITS, UNIT_MAP, ITEMS, TRAITS, ELEMENTS, COST_NAME, COST_COLOR, sellValue, placementDelta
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
  nickname: '',
  pid: null,
  rank: null,
  authToken: null,
  user: null
};

const battle = new Battle();
S.battle = battle;

// ═══════════════════════════════ 初始化 ═══════════════════════════════
async function init() {
  const params = new URLSearchParams(location.search);
  const room = normalizeRoomCode(params.get('room'));
  S.nickname = localStorage.getItem('cw_name') || '';
  S.pid = getPid();
  $('#nicknameInput').value = S.nickname;
  const appScript = document.querySelector('script[src*="app.js"]');
  const appVersion = appScript ? new URL(appScript.src, location.href).searchParams.get('v') : '';
  $('#serverInfo').textContent = `顏大哥的逆襲-1${appVersion ? ` · v${appVersion}` : ''}`;

  bindGlobal();
  bindLobby();
  bindGame();
  requestAnimationFrame(timerLoop);
  await loadAuth();

  if (room && room.length >= 4) {
    showView('lobby');
    setConn('offline', '未連線');
    showJoinGate(room);
  } else {
    showView('lobby');
    setConn('offline', '未連線');
    maybeShowIntro();
  }
}

function showJoinGate(code) {
  const suggested = S.user?.name || S.nickname || localStorage.getItem('cw_name') || '';
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>加入私人房間</h2>
    <p>房間 <b class="join-gate-code">${escapeHtml(code)}</b> 正在等你。先確認名字再進房。</p>
    <div class="join-gate-form">
      <label>你的名字<input id="joinNameInput" maxlength="12" value="${escapeHtml(suggested)}" ${S.user ? 'disabled' : ''} placeholder="開拓者" autocomplete="nickname" /></label>
      ${S.user
        ? `<p class="hint">已登入，使用帳號名稱「${escapeHtml(S.user.name)}」加入。</p>`
        : '<p class="hint">名字留空會使用「開拓者」。遊客可以正常遊玩，但不會保存牌位與對戰紀錄。</p>'}
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="joinCancelBtn" type="button">取消</button>
      <button class="btn btn-gold" id="joinEnterBtn" type="button">加入房間</button>
    </div>
  `, { sticky: true });
  const cancel = () => {
    closeModal();
    S.roomCode = null;
    syncUrl(null);
    showView('lobby');
    setConn('offline', '未連線');
  };
  const enter = () => {
    let name;
    if (S.user) {
      name = S.user.name;
    } else {
      name = ($('#joinNameInput').value || '').trim().slice(0, 12) || '開拓者';
    }
    S.nickname = name;
    const nicknameInput = $('#nicknameInput');
    if (nicknameInput) nicknameInput.value = name;
    if (name && name !== '開拓者') localStorage.setItem('cw_name', name);
    else localStorage.removeItem('cw_name');
    closeModal();
    joinRoom(code);
  };
  $('#joinEnterBtn').addEventListener('click', enter);
  $('#joinCancelBtn').addEventListener('click', cancel);
  const closeX = document.querySelector('.modal .close-x');
  if (closeX) closeX.addEventListener('click', cancel);
  $('#joinNameInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') enter();
  });
}

function bindGlobal() {
  $('#helpLink')?.addEventListener('click', (e) => { e.preventDefault(); openHelp(); });
  $('#historyLink')?.addEventListener('click', (e) => { e.preventDefault(); openMatchHistory(); });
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
  $('#leaderboardBtn').addEventListener('click', openLeaderboard);
  $('#rankInfoBtn').addEventListener('click', openRankInfo);
  $('#poolBtn').addEventListener('click', openPoolGuide);
  $('#introBtn').addEventListener('click', () => openIntro());
  $('#bondGuideBtn').addEventListener('click', openBondGuide);
  $('#loginBtn').addEventListener('click', () => openAuthModal('login'));
  $('#profileBtn').addEventListener('click', openProfile);
  $('#logoutBtn').addEventListener('click', logout);
}

function readNickname() {
  if (S.user) return S.user.name;
  const v = ($('#nicknameInput').value || '').trim().slice(0, 12);
  if (v) { localStorage.setItem('cw_name', v); return v; }
  const fallback = localStorage.getItem('cw_name') || '開拓者';
  return fallback;
}

// ─────────────────────────────── 牌位 / 排行榜 ───────────────────────────────
function getPid() {
  try {
    let pid = localStorage.getItem('cw_pid');
    if (!pid) {
      pid = (crypto.randomUUID?.() || `p-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
      localStorage.setItem('cw_pid', pid);
    }
    return pid;
  } catch {
    return `p-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function httpBase() {
  let b = defaultServerBase().replace(/\/+$/, '').replace(/\/ws$/i, '');
  return b.replace(/^wss:\/\//i, 'https://').replace(/^ws:\/\//i, 'http://');
}

async function loadAuth() {
  S.authToken = localStorage.getItem('cw_auth') || '';
  if (!S.authToken) { S.user = null; S.rank = null; renderAuth(); return; }
  try {
    const res = await fetch(`${httpBase()}/api/auth/me`, {
      headers: { authorization: `Bearer ${S.authToken}` },
      cache: 'no-store'
    });
    const j = await res.json();
    if (res.ok && j.ok) {
      S.user = j.user;
      S.rank = j;
      renderAuth();
    } else {
      clearAuth(false);
    }
  } catch {
    renderAuth();
  }
}

function applyAuth(j) {
  if (j.token) {
    S.authToken = j.token;
    try { localStorage.setItem('cw_auth', j.token); } catch { /* ignore */ }
  }
  S.user = j.user;
  S.rank = j;
  renderAuth();
  toast(`已登入：${j.user.name}`, 'ok');
}

function clearAuth(showToast = false) {
  S.authToken = null;
  S.user = null;
  S.rank = null;
  try { localStorage.removeItem('cw_auth'); } catch { /* ignore */ }
  renderAuth();
  if (showToast) toast('已登出', 'ok');
}

function renderAuth() {
  const account = !!S.user;
  const card = $('#rankCard');
  if (!card) return;
  card.classList.toggle('guest', !account);
  card.classList.toggle('account', account);
  $('#rankGuest').hidden = account;
  $('#rankBadge').hidden = !account;
  $('#rankInfo').hidden = !account;
  $('#loginBtn').hidden = account;
  $('#profileBtn').hidden = !account;
  $('#logoutBtn').hidden = !account;
  const nameInput = $('#nicknameInput');
  if (account) {
    const r = S.rank?.rank;
    if (r) {
      $('#rankBadge').textContent = r.id;
      $('#rankName').textContent = r.name;
      $('#rankScore').textContent = r.nextMin
        ? `${S.rank.score} 分 · 下一階 ${r.nextMin}`
        : `${S.rank.score} 分 · 頂階`;
      $('#rankProgress').style.width = `${Math.round((r.progress || 0) * 100)}%`;
    }
    if (nameInput) { nameInput.value = S.user.name; nameInput.disabled = true; }
  } else {
    if (nameInput) nameInput.disabled = false;
    $('#rankProgress').style.width = '0%';
  }
  const rankId = account ? (S.rank?.rank?.id || 'A0-1') : '遊客';
  const strip = $('#resRank');
  if (strip) strip.textContent = rankId;
  const badge = $('#myRankBadge');
  if (badge) badge.textContent = rankId;
  updateGameoverRankLine();
}

function updateGameoverRankLine() {
  const line = $('#gameoverRankLine');
  if (!line) return;
  const delta = Number(line.dataset.delta || 0);
  if (!S.user) {
    line.innerHTML = '🎭 遊客模式：本局不保存牌位與對戰紀錄。想留下成績請先登入。';
    return;
  }
  if (!S.rank) { line.textContent = '牌位結算中…'; return; }
  const r = S.rank.rank;
  const cls = delta >= 0 ? 'delta-up' : 'delta-down';
  const sign = delta >= 0 ? '+' : '';
  line.innerHTML = `牌位 <b>${r.id} ${escapeHtml(r.name)}</b> · ${S.rank.score} 分
    <span class="${cls}">（本局 ${sign}${delta}）</span>
    ${r.nextMin ? ` · 下一階 ${r.nextMin} 分` : ' · 已達頂階'}`;
}

async function refreshMe() {
  if (!S.authToken) return;
  try {
    const res = await fetch(`${httpBase()}/api/auth/me`, {
      headers: { authorization: `Bearer ${S.authToken}` },
      cache: 'no-store'
    });
    const j = await res.json();
    if (res.ok && j.ok) { S.user = j.user; S.rank = j; renderAuth(); }
    else if (res.status === 401) clearAuth(false);
  } catch { /* ignore */ }
}

async function openLeaderboard() {
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>🏆 排行榜</h2>
    <p>依牌位分數排序，最多顯示前 20 名。贏得越多、名次越前面，分數越高。</p>
    <div id="leaderboardBody" style="margin-top:12px"><p class="muted">載入中…</p></div>
    <div class="modal-actions"><button class="btn btn-gold" data-close type="button">關閉</button></div>
  `);
  try {
    const res = await fetch(`${httpBase()}/api/leaderboard`, { cache: 'no-store' });
    const j = await res.json();
    const rows = j.rows || [];
    if (!rows.length) {
      $('#leaderboardBody').innerHTML = '<p class="muted">還沒有人上榜，快去打一場吧！</p>';
      return;
    }
    $('#leaderboardBody').innerHTML = `
      <table class="score-table">
        <thead><tr><th>#</th><th>開拓者</th><th>牌位</th><th>分數</th><th>勝/敗</th></tr></thead>
        <tbody>${rows.map((x) => `<tr>
          <td>${x.place}</td>
          <td>${escapeHtml(x.name || '匿名')}</td>
          <td><b style="color:var(--gold)">${x.rank?.id || 'A0-1'}</b> ${escapeHtml(x.rank?.name || '')}</td>
          <td>${x.score}</td>
          <td>${x.wins || 0} / ${x.losses || 0}</td>
        </tr>`).join('')}</tbody>
      </table>`;
  } catch {
    $('#leaderboardBody').innerHTML = '<p class="muted">排行榜載入失敗，請稍後再試。</p>';
  }
}

function openRankInfo() {
  const rows = RANKS.map((r, i) => {
    const next = RANKS[i + 1];
    return `<tr>
      <td><b style="color:var(--gold)">${r.id}</b> ${escapeHtml(r.name)}</td>
      <td>${r.id}-1 ～ ${r.id}-${r.subCount}<br><span class="muted">${r.subCount} 個小段</span></td>
      <td>每小段 <b>${r.step}</b> 分</td>
      <td>${r.min} ～ ${r.max - 1}</td>
      <td>${next ? `${next.min} 分進 ${next.id}` : 'A8-20 最高'}</td>
    </tr>`;
  }).join('');
  const mine = S.user && S.rank?.rank
    ? `<p class="hint">你目前：<b style="color:var(--gold)">${S.rank.rank.id} ${escapeHtml(S.rank.rank.name)}</b> · ${S.rank.score} 分${S.rank.rank.nextMin ? ` · 下一階 ${S.rank.rank.nextMin} 分` : ' · 已達最高'}</p>`
    : '<p class="hint">遊客模式不會計算牌位；登入後才會保存。</p>';
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>🏅 牌位說明</h2>
    ${mine}
    <p>新帳號從 <b>A0-1 黑鐵</b> 開始。每個小段位需要固定分數，滿了進下一小段；跨大段位時從該大段位的起始分數開始。A8-20 從 <b>8490 分</b>開始，之後都是最高段。</p>
    <table class="score-table" style="margin-top:10px">
      <thead><tr><th>大段位</th><th>小段位</th><th>每小段</th><th>分數區間</th><th>晉級</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <h3>積分怎麼算</h3>
    <ul>
      <li>依名次取得基礎分：2 人局第 1 名 <b>+50</b>、第 2 名 <b>-15</b>；3 人以上第 1 名 <b>+60</b>、前段 <b>+25</b>、後段 <b>-15</b>、最後 <b>-30</b>。</li>
      <li>再依「對手平均分數 − 自己分數」動態調整，係數約 <b>0.4x～2x</b>：分數低的人贏得多、輸得少；分數高的人贏得少、輸得多。</li>
      <li>例如同等牌位 2 人局勝 +50；若你比對手低 1000 分，勝利約 +100；若你比對手高 1000 分，勝利約 +20。</li>
      <li>每次對局後牌位與最近對戰都會更新；遊客不保存。</li>
    </ul>
    <div class="modal-actions"><button class="btn btn-gold" data-close type="button">關閉</button></div>
  `, { wide: true });
}

function openPoolGuide() {
  const usedTraits = new Set(UNITS.flatMap((u) => u.traits));
  const groupCount = (g) => [...usedTraits].filter((id) => TRAITS[id]?.group === g).length;
  const posLabel = (pos) => pos === 'front' ? '前台' : pos === 'back' ? '後台' : '前後皆可';
  const traitChips = (u) => u.traits.map((id) => {
    const tr = TRAITS[id];
    if (!tr) return '';
    return `<span class="pc-trait ${tr.group}">${tr.icon} ${escapeHtml(tr.name)}</span>`;
  }).join('');
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>📖 角色圖鑑</h2>
    <p>共 <b>${UNITS.length}</b> 名角色 · <b>${groupCount('faction')}</b> 個陣營 · <b>${groupCount('path')}</b> 個流派 · <b>${groupCount('exclusive')}</b> 個專屬羈絆。站位分前台、後台與前後皆可；前後皆可的角色不綁定站位。</p>
    <div class="pool-controls">
      <input id="poolSearch" placeholder="搜尋角色、陣營、流派…" autocomplete="off" />
      <button class="pool-cost on" data-cost="all" type="button">全部</button>
      <button class="pool-cost" data-cost="1" type="button">1 費</button>
      <button class="pool-cost" data-cost="2" type="button">2 費</button>
      <button class="pool-cost" data-cost="3" type="button">3 費</button>
      <button class="pool-cost" data-cost="4" type="button">4 費</button>
      <button class="pool-cost" data-cost="5" type="button">5 費</button>
      <button class="pool-cost" data-cost="7" type="button">7 費</button>
      <span class="pool-count" id="poolCount"></span>
    </div>
    <div id="poolGrid" class="pool-grid"></div>
    <p class="hint" style="margin-top:10px">帕姆王與星神‧阿哈是特殊角色，不會出現在一般商店。</p>
    <div class="modal-actions"><button class="btn btn-gold" data-close type="button">關閉</button></div>
  `, { wide: true });
  let cost = 'all';
  const render = () => {
    const q = ($('#poolSearch').value || '').trim().toLowerCase();
    const rows = UNITS.filter((u) => {
      if (cost !== 'all' && String(u.cost) !== cost) return false;
      if (!q) return true;
      const text = [u.name, u.ultName, u.skill, ...u.traits.map((id) => `${TRAITS[id]?.name || ''} ${id}`)].join(' ').toLowerCase();
      return text.includes(q);
    });
    $('#poolCount').textContent = `${rows.length} / ${UNITS.length} 名`;
    $('#poolGrid').innerHTML = rows.map((u) => `
      <button class="pool-card compact" data-pool-unit="${u.id}" type="button">
        <span class="pc-head">
          <span class="pc-cost" style="--c:${COST_COLOR[u.cost] || '#ffc14d'}">${u.cost} 費</span>
          <span class="pc-pos">${posLabel(u.pos)}</span>
          ${u.special ? '<span class="pc-special">特殊</span>' : ''}
        </span>
        <span class="pc-name"><span>${u.emoji}</span>${escapeHtml(u.name)}</span>
        <span class="pc-traits">${traitChips(u)}</span>
        <span class="pc-open">查看技能與數值 →</span>
      </button>`).join('');
    $$('[data-pool-unit]').forEach((btn) => btn.addEventListener('click', () => openPoolUnit(btn.dataset.poolUnit)));
  };
  $('#poolSearch').addEventListener('input', render);
  $$('.pool-cost').forEach((btn) => btn.addEventListener('click', () => {
    cost = btn.dataset.cost;
    $$('.pool-cost').forEach((x) => x.classList.toggle('on', x === btn));
    render();
  }));
  render();
}

function openPoolUnit(id) {
  const u = UNITS.find((x) => x.id === id);
  if (!u) return;
  const posLabel = (pos) => pos === 'front' ? '前台' : pos === 'back' ? '後台' : '前後皆可';
  const traits = u.traits.map((tid) => {
    const tr = TRAITS[tid];
    if (!tr) return '';
    const counts = tid === 'guild' ? '2 名以上 · 3★1/2/3/4/5/6' : (tr.thresholds || []).join(' / ');
    const group = tr.group === 'faction' ? '陣營' : tr.group === 'exclusive' ? '專屬' : '流派';
    return `<div class="pd-trait"><b>${tr.icon} ${escapeHtml(tr.name)}</b><span>${group} · ${counts}</span></div>`;
  }).join('');
  const stars = (u.cwStars || [u.stats]).map((s, i) => `<div class="pd-star"><span>${i + 1}★</span><b>${s.hp}</b> / <b>${s.atk}</b> / <b>${s.def}</b> / <b>${s.spd}</b></div>`).join('');
  const growth = u.cwRaw
    ? `${u.cwRaw.estimated ? 'CW 估算成長' : 'CW 成長'}：生命 ${u.cwRaw.life.join('/')}% · 前後台 ${u.cwRaw.front.join('/')} · 速度 ${u.cwRaw.speed.join('/')}%`
    : '2/3★ 沿用一般星級倍率';
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <div class="pool-detail-head">
      <div class="pd-emoji">${u.emoji}</div>
      <div><h2>${escapeHtml(u.name)}</h2><p>${u.cost} 費 · ${ELEMENTS[u.element]?.name || u.element} · ${posLabel(u.pos)}${u.special ? ' · 特殊角色' : ''}</p></div>
    </div>
    <h3>羈絆</h3>
    <div class="pd-traits">${traits}</div>
    <h3>數值（生命 / 攻擊 / 防禦 / 速度）</h3>
    <div class="pd-stars">${stars}</div>
    <p class="hint">${growth}</p>
    <h3>技能</h3>
    <div class="pd-skill"><b>普攻</b><span>${escapeHtml(u.basicName || '—')}</span><p>${escapeHtml(u.basicDesc || '—')}</p></div>
    <div class="pd-skill"><b>戰技</b><span>${escapeHtml(u.skillName || '—')}</span><p>${escapeHtml(u.skillDesc || '—')}</p></div>
    <div class="pd-skill"><b>終結技</b><span>${escapeHtml(u.ultName || '—')}</span><p>${escapeHtml(u.skill || '—')}</p></div>
    <div class="pd-skill"><b>天賦</b><span>${escapeHtml(u.talentName || '—')}</span><p>${escapeHtml(u.talent || '—')}</p></div>
    <div class="modal-actions"><button class="btn btn-ghost" data-pool-back type="button">← 返回圖鑑</button><button class="btn btn-gold" data-close type="button">關閉</button></div>
  `, { wide: true });
  for (const btn of $$('[data-pool-back]')) btn.addEventListener('click', () => openPoolGuide());
}

// ─────────────────────────────── 登入 / 註冊 / 個人檔案 ───────────────────────────────
async function authRequest(path, body) {
  const res = await fetch(`${httpBase()}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.ok) throw new Error(j.error || '請求失敗');
  return j;
}

function openAuthModal(mode = 'login') {
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>👤 登入 / 註冊</h2>
    <div class="auth-tabs">
      <button id="authTabLogin" type="button" class="${mode === 'login' ? 'on' : ''}">登入</button>
      <button id="authTabRegister" type="button" class="${mode === 'register' ? 'on' : ''}">註冊</button>
    </div>
    <form id="authLoginForm" class="auth-form" ${mode === 'login' ? '' : 'hidden'}>
      <label>帳號<input id="authLoginUser" autocomplete="username" maxlength="20" /></label>
      <label>密碼<input id="authLoginPass" type="password" autocomplete="current-password" maxlength="72" /></label>
      <div class="auth-error" id="authLoginError"></div>
      <button class="btn btn-gold" id="authLoginSubmit" type="submit">登入</button>
    </form>
    <form id="authRegisterForm" class="auth-form" ${mode === 'register' ? '' : 'hidden'}>
      <label>帳號（3-20 位英數字／底線）<input id="authRegUser" autocomplete="username" maxlength="20" /></label>
      <label>密碼（8-72 位）<input id="authRegPass" type="password" autocomplete="new-password" maxlength="72" /></label>
      <label>遊戲顯示名稱<input id="authRegName" maxlength="12" value="${escapeHtml(S.nickname || '開拓者')}" /></label>
      <label>驗證碼（向站長索取）<input id="authRegInvite" maxlength="20" autocomplete="off" placeholder="XXXX-XXXX" /></label>
      <div class="auth-error" id="authRegError"></div>
      <button class="btn btn-gold" id="authRegSubmit" type="submit">註冊</button>
    </form>
    <p class="auth-note" id="authNote">登入後牌位、排行榜與對戰紀錄會保存；還沒有帳號請切到「註冊」，註冊需要站長發的邀請碼。</p>
    <div class="modal-actions"><button class="btn btn-ghost" data-close type="button">取消</button></div>
  `);
  const showTab = (tab) => {
    $('#authTabLogin').classList.toggle('on', tab === 'login');
    $('#authTabRegister').classList.toggle('on', tab === 'register');
    $('#authLoginForm').hidden = tab !== 'login';
    $('#authRegisterForm').hidden = tab !== 'register';
    $('#authNote').textContent = tab === 'login'
      ? '登入後牌位、排行榜與對戰紀錄會保存；還沒有帳號請切到「註冊」，註冊需要站長發的邀請碼。'
      : '註冊需要站長提供的驗證碼，一組只能用一次。沒有驗證碼可以先以遊客模式遊玩；遊客不會保存牌位、排行榜與對戰紀錄。';
  };
  showTab(mode);
  $('#authTabLogin').addEventListener('click', () => showTab('login'));
  $('#authTabRegister').addEventListener('click', () => showTab('register'));

  $('#authLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#authLoginSubmit');
    $('#authLoginError').textContent = '';
    btn.disabled = true;
    try {
      const j = await authRequest('/api/auth/login', {
        username: $('#authLoginUser').value,
        password: $('#authLoginPass').value
      });
      applyAuth(j);
      closeModal();
    } catch (err) {
      $('#authLoginError').textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });
  $('#authRegisterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#authRegSubmit');
    $('#authRegError').textContent = '';
    btn.disabled = true;
    try {
      const j = await authRequest('/api/auth/register', {
        username: $('#authRegUser').value,
        password: $('#authRegPass').value,
        name: $('#authRegName').value,
        invite: $('#authRegInvite').value
      });
      applyAuth(j);
      closeModal();
    } catch (err) {
      $('#authRegError').textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });
}

async function logout() {
  if (!S.authToken) return clearAuth();
  try {
    await fetch(`${httpBase()}/api/auth/logout`, {
      method: 'POST',
      headers: { authorization: `Bearer ${S.authToken}` }
    });
  } catch { /* ignore */ }
  clearAuth(true);
}

async function openMatchHistory() {
  if (!S.user || !S.authToken) {
    openModal(`
      <h2>📜 遊戲紀錄</h2>
      <p>登入後可以查看自己的歷往對局。遊客的對局不會保存紀錄。</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-close type="button">關閉</button>
        <button class="btn btn-gold" id="historyLoginBtn" type="button">登入 / 註冊</button>
      </div>
    `);
    $('#historyLoginBtn')?.addEventListener('click', () => { closeModal(); openAuthModal('login'); });
    return;
  }
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>📜 遊戲紀錄</h2>
    <p>你在星穹貨幣戰爭的歷往對局。</p>
    <div id="fullHistory"><p class="muted">載入中…</p></div>
    <div class="modal-actions"><button class="btn btn-gold" data-close type="button">關閉</button></div>
  `, { wide: true });
  try {
    const res = await fetch(`${httpBase()}/api/history`, {
      headers: { authorization: `Bearer ${S.authToken}` },
      cache: 'no-store'
    });
    const j = await res.json();
    const rows = j.rows || [];
    if (!rows.length) {
      $('#fullHistory').innerHTML = '<p class="muted">還沒有對戰紀錄，去打一場吧。</p>';
      return;
    }
    $('#fullHistory').innerHTML = `
      <table class="score-table history-table">
        <thead><tr><th>時間</th><th>模式</th><th>名次</th><th>積分</th></tr></thead>
        <tbody>${rows.map((x) => `<tr>
          <td>${new Date(Number(x.finished_at)).toLocaleString('zh-TW', { hour12: false })}</td>
          <td>${x.mode === 'pve' ? '獎勵關卡' : '一般對局'}</td>
          <td>#${x.placement} / ${x.total}</td>
          <td class="${Number(x.delta) >= 0 ? 'delta-up' : 'delta-down'}">${Number(x.delta) >= 0 ? '+' : ''}${x.delta}</td>
        </tr>`).join('')}</tbody>
      </table>`;
  } catch {
    $('#fullHistory').innerHTML = '<p class="muted">讀取失敗，請稍後再試。</p>';
  }
}

async function openProfile() {
  if (!S.user) return openAuthModal('login');
  // 先刷新一次，避免剛結束對局時個人檔案顯示舊戰績
  try {
    const meRes = await fetch(`${httpBase()}/api/auth/me`, {
      headers: { authorization: `Bearer ${S.authToken}` },
      cache: 'no-store'
    });
    const me = await meRes.json();
    if (meRes.ok && me.ok) {
      S.user = me.user;
      S.rank = me;
      renderAuth();
    }
  } catch { /* ignore */ }
  const r = S.rank?.rank;
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>👤 個人檔案</h2>
    <div class="profile-summary">
      <span class="rank-badge">${r?.id || 'A0-1'}</span>
      <div>
        <b>${escapeHtml(S.user.name)}</b>
        <span>@${escapeHtml(S.user.username)} · ${r?.name || ''} · ${S.rank?.score || 0} 分</span>
        <span>戰績 ${S.rank?.wins || 0} 勝 / ${S.rank?.losses || 0} 敗 · ${S.rank?.matches || 0} 場</span>
      </div>
    </div>
    <h3>最近對戰</h3>
    <div id="profileHistory"><p class="muted">載入中…</p></div>
    <div class="modal-actions"><button class="btn btn-gold" data-close type="button">關閉</button></div>
  `);
  try {
    const res = await fetch(`${httpBase()}/api/history`, {
      headers: { authorization: `Bearer ${S.authToken}` },
      cache: 'no-store'
    });
    const j = await res.json();
    const rows = j.rows || [];
    if (!rows.length) {
      $('#profileHistory').innerHTML = '<p class="muted">還沒有對戰紀錄。</p>';
      return;
    }
    $('#profileHistory').innerHTML = `
      <table class="score-table">
        <thead><tr><th>名次</th><th>分數</th><th>時間</th></tr></thead>
        <tbody>${rows.map((x) => `<tr>
          <td>#${x.placement} / ${x.total}</td>
          <td class="${Number(x.delta) >= 0 ? 'delta-up' : 'delta-down'}">${Number(x.delta) >= 0 ? '+' : ''}${x.delta}</td>
          <td>${new Date(Number(x.finished_at)).toLocaleString('zh-TW', { hour12: false })}</td>
        </tr>`).join('')}</tbody>
      </table>`;
  } catch {
    $('#profileHistory').innerHTML = '<p class="muted">讀取失敗。</p>';
  }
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
        name: readNickname(),
        token: S.token,
        pid: S.pid,
        authToken: S.authToken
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
    toast('目前無法連線，請稍後再試', 'err');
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
          name: readNickname(),
          token: S.token,
          pid: S.pid,
          authToken: S.authToken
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
      if (msg.guest && S.user) {
        toast('登入已過期，已改為遊客模式（本局不保存）', 'err');
        clearAuth(false);
      } else if (!msg.guest && msg.name && S.user) {
        S.user.name = msg.name;
        renderAuth();
      }
      if (msg.reconnect) toast('已重新連線', 'ok');
      break;
    }
    case 'state': onState(msg); break;
    case 'combat': onCombat(msg); break;
    case 'roundResult': onRoundResult(msg); break;
    case 'playerInfo': showPlayerInfo(msg.player); break;
    case 'gameover': onGameover(msg); break;
    case 'matchStart': onMatchStart(); break;
    case 'notice': toast(msg.msg || '', ''); addLog(msg.msg || '', ''); break;
    case 'error': {
      const text = msg.msg || '操作失敗';
      if (text.includes('停用')) {
        clearAuth(false);
        S.intentionalClose = true;
      }
      toast(text, 'err');
      break;
    }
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
    if (st.matchup?.type === 'pve') {
      addLog(`第 ${st.round} 回合是獎勵關卡：${st.pve?.name || '壞賬清算體'}`, '');
    } else if (st.opp) {
      addLog(`第 ${st.round} 回合對手：${st.opp.name}`, '');
    }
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
    if (S.pendingGameover) {
      showGameover(S.pendingGameover);
    } else {
      showGameoverFromState();
    }
    setTimeout(refreshMe, 1200);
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
  const pair = msg.pair || { A: 'p1', B: 'p2' };
  const meSide = pair.A === S.myId ? 'A' : 'B';
  const my = S.state.you;
  const opp = S.state.opp;
  const isPve = msg.mode === 'pve';
  const isClone = msg.mode === 'clone';
  battle.play(msg, {
    mySide: isPve ? 'A' : meSide,
    mode: msg.mode || 'pvp',
    myName: my?.name || '你',
    oppName: isPve ? (msg.opponent?.name || '獎勵關卡') : (msg.opponent?.name || opp?.name || '對手'),
    myHp: my?.hp ?? GAME.startHp,
    oppHp: isPve ? null : isClone ? GAME.startHp : (opp?.hp ?? GAME.startHp),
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

function showPlayerInfo(p) {
  if (!p) return;
  const slots = new Array(GAME.boardSize).fill(null);
  (p.board || []).forEach((u, i) => { if (i < slots.length) slots[i] = u; });
  const traits = (p.traits || []).map((t) => `<span class="pd-trait">${t.icon || ''} ${escapeHtml(t.name)} <b>T${t.tier}</b></span>`).join('');
  const bench = (p.bench || []).filter(Boolean).map((u) => UNIT_MAP[u.unitId]?.name || u.unitId).join('、') || '無';
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>${escapeHtml(p.name)} 的陣容</h2>
    <p>Lv.${p.level} · ❤️ ${p.hp} · ${p.eliminated ? '已淘汰' : p.connected ? '在線' : '離線'} · 戰績 ${p.wins || 0} 勝 / ${p.losses || 0} 敗</p>
    <div class="pd-traits">${traits || '<span class="pd-trait">尚無羈絆</span>'}</div>
    <div class="player-board-preview">${boardHtml(slots, { mine: false, reverse: false })}</div>
    <p class="hint">板凳：${escapeHtml(bench)}</p>
    <div class="modal-actions"><button class="btn btn-gold" data-close type="button">關閉</button></div>
  `, { wide: true });
}

function showRoundResultToast(msg) {
  if (msg.mode === 'pve') {
    if (msg.won) {
      const item = msg.item ? '、獲得裝備' : '';
      toast(`獎勵關卡通過！+${msg.gold} 金幣、+${msg.xp} 經驗${item}`, 'ok');
      addLog(`第 ${msg.round} 回合：獎勵關卡通過（+${msg.gold} 金）`, 'win');
    } else {
      const extra = msg.comeback ? `（落後補助 +${msg.comeback}）` : '';
      const item = msg.item ? '、獲得裝備' : '';
      toast(`獎勵關卡失敗，獲得 ${msg.gold} 金幣${item}${extra}`, '');
      addLog(`第 ${msg.round} 回合：獎勵關卡失敗（+${msg.gold} 金${msg.item ? '、+裝備' : ''}）`, 'loss');
    }
    return;
  }
  if (msg.mode === 'clone') {
    if (msg.won === true) {
      toast(`擊敗 ${msg.opponentName || '分身'}！本尊不會扣血`, 'ok');
      addLog(`第 ${msg.round} 回合：擊敗 ${msg.opponentName || '分身'}（本尊不扣血）`, 'win');
    } else if (msg.won === false) {
      toast(`敗給 ${msg.opponentName || '分身'}，只扣 ${msg.damageTaken} 生命`, 'loss');
      addLog(`第 ${msg.round} 回合：敗給 ${msg.opponentName || '分身'}（-${msg.damageTaken} 生命）`, 'loss');
    } else {
      toast('與分身戰成平手', '');
      addLog(`第 ${msg.round} 回合：與分身平手`, '');
    }
    return;
  }
  if (msg.won === true) {
    toast(`擊敗 ${msg.opponentName || '對手'}！造成 ${msg.damageDealt} 點傷害`, 'ok');
    addLog(`第 ${msg.round} 回合：擊敗 ${msg.opponentName || '對手'}（+${msg.damageDealt} 傷害）`, 'win');
  } else if (msg.won === false) {
    toast(`敗給 ${msg.opponentName || '對手'}，失去 ${msg.damageTaken} 生命`, 'err');
    addLog(`第 ${msg.round} 回合：敗給 ${msg.opponentName || '對手'}（-${msg.damageTaken} 生命）`, 'loss');
  } else {
    toast(`與 ${msg.opponentName || '對手'} 平手，各損失 ${msg.damageTaken} 生命`, '');
    addLog(`第 ${msg.round} 回合：平手（-${msg.damageTaken} 生命）`, '');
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
  const players = st.players || [];
  $('#roomCode').textContent = st.code;
  $('#roomCapacity').textContent = `${players.length}/${st.maxPlayers || 8}`;
  const cards = players.map((p) => {
    const isMe = p.id === S.myId;
    const isHost = p.id === st.hostId;
    const stateText = p.ready ? '已準備' : '未準備';
    const rankLabel = p.guest ? '遊客' : (p.rankId || 'A0-1');
    const rankTitle = p.guest ? '遊客模式：不保存牌位' : (p.rankName || '牌位');
    return `<div class="room-player">
      <div class="rp-avatar">${isMe ? '🐾' : p.slot % 2 ? '🦊' : '🎧'}</div>
      <div>
        <div class="rp-name">${escapeHtml(p.name)}${isMe ? '（你）' : ''}</div>
        <div class="rp-state ${p.ready ? 'ok' : ''} ${isHost ? 'host' : ''}">
          ${isHost ? '房主 · ' : ''}${p.connected ? stateText : '連線中斷'}
        </div>
      </div>
      <span class="rp-rank ${p.guest ? 'guest' : ''}" title="${escapeHtml(rankTitle)}">${escapeHtml(rankLabel)}</span>
    </div>`;
  });
  if (players.length < 2) {
    cards.push(`<div class="room-player empty">
      <div class="rp-avatar">＋</div>
      <div><div class="rp-name">等待玩家加入…</div><div class="rp-state">2～8 人，把房號傳給朋友</div></div>
    </div>`);
  }
  $('#roomPlayers').innerHTML = cards.join('');
  const enough = players.length >= 2;
  const allConnected = players.every((p) => p.connected);
  $('#readyBtnRoom').textContent = me?.ready ? '取消準備' : '準備';
  $('#readyBtnRoom').classList.toggle('btn-gold', !me?.ready);
  $('#readyBtnRoom').classList.toggle('btn-ghost', !!me?.ready);
  const isHost = st.hostId === S.myId;
  $('#startBtnRoom').hidden = !(isHost && enough);
  $('#startBtnRoom').disabled = !enough || !allConnected;
  if (!enough) $('#roomTip').textContent = '把房號或邀請連結傳給朋友，2～8 人都可按準備。';
  else if (isHost) $('#roomTip').textContent = '全部準備好會自動開始，也可以直接按「房主開始」。';
  else $('#roomTip').textContent = '等房主開始，或所有人按下準備。';
}

function renderGame() {
  const st = S.state;
  const me = st.you;
  const opp = st.opp;
  const isPve = st.matchup?.type === 'pve';
  const showBottom = S.joined && ['prep', 'combat', 'result'].includes(st.phase);
  $('#bottomStats').hidden = !showBottom;
  if (showBottom) {
    $('#bsGold').textContent = me.gold;
    $('#bsXp').textContent = `${me.xp}/${me.xpNeed}`;
  }
  $('#myName').textContent = me.name;
  $('#myRankBadge').textContent = S.user ? (S.rank?.rank?.id || 'A0-1') : '遊客';
  $('#myLevel').textContent = `Lv.${me.level}`;
  $('#oppName').textContent = isPve ? '🎁 獎勵關卡' : (opp?.name || '等待對手');
  $('#oppLevel').textContent = isPve ? 'PvE' : `Lv.${opp?.level ?? '-'}`;
  const hpPct = Math.max(0, Math.min(100, me.hp));
  $('#myHpFill').style.width = `${hpPct}%`;
  $('#myHpText').textContent = `${me.hp} / ${GAME.startHp}`;
  const oppHp = isPve ? 0 : (opp?.hp ?? 0);
  $('#oppHpFill').style.width = `${isPve ? 0 : Math.max(0, Math.min(100, oppHp))}%`;
  $('#oppHpText').textContent = isPve ? '🎁 獎勵關卡' : `${oppHp} / ${GAME.startHp}`;
  $('#myStatus').textContent = me.eliminated ? '已淘汰' : me.ready ? '已準備' : '準備中';
  $('#myStatus').className = `res ${me.eliminated ? 'streak-loss' : me.ready ? 'streak-win' : ''}`;
  $('#resGold').textContent = me.gold;
  $('#resLevel').textContent = me.level;
  $('#resXpFill').style.width = me.level >= GAME.maxLevel ? '100%' : `${Math.min(100, (me.xp / Math.max(1, me.xpNeed)) * 100)}%`;
  $('#resXpText').textContent = me.level >= GAME.maxLevel ? 'MAX' : `${me.xp}/${me.xpNeed}`;
  const streakClass = me.streak >= 2 ? 'streak-win' : me.streak <= -2 ? 'streak-loss' : '';
  $('#resStreak').className = `rs-item ${streakClass}`;
  $('#resStreak').textContent = fmtStreak(me.streak);
  $('#resBoard').textContent = `${me.boardCount}/${me.level}`;
  $('#resAlive').textContent = `存活 ${st.aliveCount ?? st.players.length}/${st.players.length}`;
  $('#resRank').textContent = S.user ? (S.rank?.rank?.id || 'A0-1') : '遊客';
  $('#oppStreak').textContent = isPve ? '通過拿獎勵' : fmtStreak(opp?.streak ?? 0);
  $('#oppConn').textContent = isPve ? '獎勵關卡' : (opp ? (opp.connected ? '連線中' : '斷線') : '—');
  $('#roundLabel').textContent = st.phase === 'starting' ? '即將開始' : `第 ${Math.max(1, st.round)} 回合`;
  $('#shopLevel').textContent = me.level;
  $('#shopXpFill').style.width = me.level >= GAME.maxLevel ? '100%' : `${Math.min(100, (me.xp / Math.max(1, me.xpNeed)) * 100)}%`;
  $('#oddsLine').textContent = me.odds.map((p, i) => (p > 0 ? `${i + 1}費 ${p}%` : null)).filter(Boolean).join(' · ');
  $('#myBoardCount').textContent = `${me.boardCount} / ${me.level}`;
  $('#oppBoardLabel').textContent = isPve ? `獎勵關卡：${st.pve?.name || '壞賬清算體'}` : '對手陣容';
  $('#oppBoardCount').textContent = isPve
    ? `${st.pve?.units?.length || 0} 名`
    : `${opp?.boardCount ?? 0} 名`;
  $('#itemCount').textContent = `${me.items.length} 件 · 點擊後選角色`;

  $('#myBoard').innerHTML = boardHtml(me.board, { mine: true, reverse: false });
  const oppSlots = isPve ? pveSlots(st.pve) : (opp?.board || new Array(GAME.boardSize).fill(null));
  $('#oppBoard').innerHTML = boardHtml(oppSlots, { mine: false, reverse: true });
  $('#bench').innerHTML = me.bench.map((u, i) => slotHtml('bench', i, u, { onBoard: false })).join('');
  $('#shop').innerHTML = shopHtml(me);
  $('#traitPanel').innerHTML = traitListHtml(me.traits);
  $('#itemBench').innerHTML = itemBenchHtml(me.items);
  $('#detailPanel').innerHTML = detailHtml();
  $('#logPanel').innerHTML = S.logs.slice(-6).map((l) => `<div class="${l.cls || ''}">${escapeHtml(l.text)}</div>`).join('');
  $('#roster').innerHTML = rosterHtml(st);
  for (const chip of $$('#roster [data-player-id]')) {
    chip.addEventListener('click', () => {
      if (chip.dataset.playerId !== S.myId) send({ t: 'inspect', id: chip.dataset.playerId });
    });
  }
  $('#eliminatedBanner').hidden = !(me.eliminated && st.phase !== 'over');

  const readyBtn = $('#readyBtn');
  const canAct = st.phase === 'prep' && !me.eliminated;
  readyBtn.disabled = !canAct;
  readyBtn.textContent = me.eliminated
    ? '已淘汰'
    : st.phase === 'starting'
      ? '即將開始…'
      : st.phase === 'combat'
        ? '戰鬥中…'
        : !canAct
          ? '結算中…'
          : me.ready ? '已準備 ✓' : '完成準備';
  readyBtn.classList.toggle('btn-gold', !me.ready && st.phase === 'prep' && !me.eliminated);
  readyBtn.classList.toggle('btn-ghost', me.ready || st.phase !== 'prep' || me.eliminated);
  const others = st.players.filter((p) => p.id !== me.id);
  const readyOthers = others.filter((p) => p.ready && p.connected).length;
  $('#readyHint').textContent = me.eliminated
    ? '觀戰中'
    : me.ready
      ? (readyOthers >= others.filter((p) => p.connected).length ? '所有人都準備好了！' : `等待其他玩家…（${readyOthers}/${others.filter((p) => p.connected).length}）`)
      : (readyOthers > 0 ? `已有 ${readyOthers} 人準備，倒數中` : '按完成準備開始 45 秒倒數');
  $('#xpBtn').disabled = !canAct || me.level >= GAME.maxLevel || me.gold < GAME.xpBuyCost;
  $('#rerollBtn').disabled = !canAct || me.gold < GAME.rerollCost;
  $('#lockBtn').disabled = !canAct;
  $('#lockBtn').classList.toggle('on', !!me.shopLocked);
  $('#lockBtn').textContent = me.shopLocked ? '已鎖定' : '鎖定';
  const bondShopBtn = $('#bondShopBtn');
  const hasGuild = (me.traits || []).some((t) => t.id === 'guild' && t.tier > 0);
  const hasRail = (me.traits || []).some((t) => t.id === 'rail' && t.tier > 0);
  const hasBondShop = hasGuild || hasRail;
  bondShopBtn.hidden = !hasBondShop || st.phase !== 'prep';
  bondShopBtn.disabled = !canAct;
  bondShopBtn.textContent = hasGuild && hasRail ? '🏛️ 商會/開拓' : hasGuild ? '🏛️ 商會' : '🚂 開拓';
  const hasBlack = (me.traits || []).some((t) => t.id === 'jademaster' && t.tier > 0);
  $('#blackShopBtn').hidden = !hasBlack || st.phase !== 'prep';
  $('#blackShopBtn').disabled = !canAct;
  const moonRow = $('#moonRuleRow');
  const hasMoon = (me.traits || []).some((t) => t.id === 'moon' && t.tier > 0);
  moonRow.hidden = st.phase !== 'prep' || !hasMoon;
  for (const btn of moonRow.querySelectorAll('[data-moon-rule]')) {
    btn.classList.toggle('on', me.moonRule === btn.dataset.moonRule);
    btn.disabled = !canAct || !!me.moonRuleLocked;
  }
  renderBondShop();
  $('#surrenderBtn').hidden = me.eliminated || st.phase === 'over';
}

function pveSlots(pve) {
  const slots = new Array(GAME.boardSize).fill(null);
  for (const u of pve?.units || []) slots[u.slot] = { uid: u.uid, unitId: u.unitId, star: u.star, items: [] };
  return slots;
}

function rosterHtml(st) {
  const oppId = st.matchup?.oppId;
  return (st.players || []).map((p) => {
    const cls = [
      p.id === S.myId ? 'me' : '',
      p.id === oppId ? 'opp' : '',
      p.eliminated ? 'dead' : '',
      p.connected ? '' : 'offline'
    ].filter(Boolean).join(' ');
    return `<div class="roster-chip ${cls}" data-player-id="${p.id}" role="button" tabindex="0" title="查看 ${escapeHtml(p.name)} 的陣容">
      <span class="rc-dot"></span><b>${escapeHtml(p.name)}</b>
      <span>Lv.${p.level}</span>
      <span class="rc-hp"><i style="width:${Math.max(0, Math.min(100, p.hp))}%"></i></span>
      <span>${p.hp}</span>
      ${p.eliminated ? '<span>淘汰</span>' : ''}
    </div>`;
  }).join('');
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
  const hasItems = (unit.items || []).length > 0;
  const el = ELEMENTS[def.element].color;
  return `<span class="ucard cost-${def.cost}${selected ? ' selected' : ''}${hasItems ? ' has-items' : ''}" ${interactive ? 'draggable="true"' : ''} data-uid="${unit.uid}" data-tip="unit" data-unit="${unit.unitId}" data-star="${unit.star}">
    <span class="u-cost">${def.cost}</span>
    <span class="u-pos ${stats.posActive ? 'on' : ''}">${def.pos === 'front' ? '前' : def.pos === 'back' ? '後' : '任'}</span>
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
    const pips = t.id === 'guild'
      ? `<i class="on"></i>`
      : tiers.map((n) => `<i class="${t.count >= n ? 'on' : ''}"></i>`).join('');
    return `<div class="trait ${t.tier ? 'active' : 'inactive'} tier-${t.tier}" data-tip="trait" data-trait="${t.id}" data-count="${t.count}" data-star="${t.starTier || 0}">
      <span class="t-icon">${t.icon}</span>
      <span class="t-main"><span class="t-name">${t.name}<span class="t-group">${t.group === 'faction' ? '陣營' : t.group === 'exclusive' ? '專屬' : '流派'}</span>${t.tier ? ` <b>T${t.tier}</b>` : ''}</span><span class="t-pips">${pips}</span></span>
      <span class="t-count">${t.id === 'guild' ? `${t.count} 名 · 3★${t.starTier || 0}` : `${t.count}/${t.next ?? 'MAX'}`}</span>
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
  const posText = def.pos === 'flex'
    ? '<span style="color:var(--muted-2)">前後皆可</span>（無站位加成）'
    : stats.posActive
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
    <div class="du-skill">普攻 <b>${def.basicName || '—'}</b> · 戰技 <b>${def.skillName || '—'}</b></div>
    <div class="du-skill">終結技 <b>${def.ultName}</b> · 天賦 <b>${def.talentName || '—'}</b></div>
    <div class="du-skill">終結技：${def.skill}</div>
    <div class="du-skill">天賦：${def.talent || '—'}</div>
    <div class="du-items">${itemRows}</div>
    <div class="du-skill" style="color:var(--muted-2);font-size:.62rem">賣出：按下方按鈕，或把角色拖到商店／垃圾桶。</div>
    <div class="du-actions">
      <button class="btn btn-sell btn-sm" data-sell="${unit.uid}">賣出 +${sellValue(unit)}💰</button>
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
  $('#bondShopBtn').addEventListener('click', () => { S.bondShopOpen = true; send({ t: 'bondShop' }); });
  $('#blackShopBtn').addEventListener('click', openBlackMarket);
  for (const btn of document.querySelectorAll('[data-moon-rule]')) {
    btn.addEventListener('click', () => send({ t: 'moonRule', rule: btn.dataset.moonRule }));
  }

  const view = $('#viewGame');

  view.addEventListener('click', (e) => {
    const me = S.state?.you;
    const canAct = S.state?.phase === 'prep' && !me?.eliminated;
    const sell = e.target.closest('[data-sell]');
    if (sell) {
      if (!canAct) { toast('現在不能賣出', 'err'); return; }
      send({ t: 'sell', uid: sell.dataset.sell });
      S.selection = null;
      return;
    }
    const clear = e.target.closest('[data-clear-select]');
    if (clear) { S.selection = null; S.itemSelection = null; render(); return; }
    const sellZone = e.target.closest('#sellZone');
    if (sellZone) {
      if (!canAct) { toast('現在不能賣出', 'err'); return; }
      if (S.selection?.type === 'unit') {
        send({ t: 'sell', uid: S.selection.uid });
        S.selection = null;
      } else {
        toast('先點選一名角色，或把角色拖到這裡', '');
      }
      return;
    }
    const unequip = e.target.closest('[data-unequip]');
    if (unequip && S.selection) {
      if (!canAct) { toast('現在不能卸下裝備', 'err'); return; }
      send({ t: 'unequip', uid: S.selection.uid, item: Number(unequip.dataset.unequip) });
      return;
    }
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
      if (!canAct) { toast('現在不是準備階段', 'err'); return; }
      send({ t: 'buy', slot: Number(shopCard.dataset.slot) });
      return;
    }
    const slot = e.target.closest('.slot[data-zone]');
    if (slot) { onSlotClick(slot.dataset.zone, Number(slot.dataset.index)); return; }
  });

  view.addEventListener('dragstart', (e) => {
    if (S.state?.you?.eliminated || S.state?.phase !== 'prep') { e.preventDefault(); return; }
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
    $$('.slot.drop-ok, .sell-zone.drop-ok').forEach((el) => el.classList.remove('drop-ok'));
    S.drag = null;
  });
  view.addEventListener('dragover', (e) => {
    const slot = e.target.closest('.slot[data-zone]');
    const card = e.target.closest('.ucard[data-uid]');
    const sellZone = e.target.closest('#sellZone');
    const shopArea = e.target.closest('.shop-bar');
    if (!slot && !card && !sellZone && !(shopArea && S.drag?.type === 'unit')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (slot) {
      $$('.slot.drop-ok').forEach((el) => { if (el !== slot) el.classList.remove('drop-ok'); });
      slot.classList.add('drop-ok');
    }
    if (S.drag?.type === 'unit' && (sellZone || shopArea)) {
      $('#sellZone')?.classList.add('drop-ok');
    }
  });
  view.addEventListener('dragleave', (e) => {
    const slot = e.target.closest('.slot[data-zone]');
    if (slot) slot.classList.remove('drop-ok');
    if (e.target.closest('#sellZone')) $('#sellZone')?.classList.remove('drop-ok');
  });
  view.addEventListener('drop', (e) => {
    e.preventDefault();
    const slot = e.target.closest('.slot[data-zone]');
    const card = e.target.closest('.ucard[data-uid]');
    const targetSlot = slot || card?.closest('.slot[data-zone]');
    const sellZone = e.target.closest('#sellZone');
    const shopArea = e.target.closest('.shop-bar');
    if (!S.drag) return;
    if (S.drag.type === 'item') {
      const uid = card?.dataset.uid || findUnitInSlot(targetSlot)?.uid;
      if (uid) {
        send({ t: 'equip', item: S.drag.index, uid });
        S.itemSelection = null;
      }
    } else if (S.drag.type === 'unit' && (sellZone || shopArea)) {
      send({ t: 'sell', uid: S.drag.uid });
      S.selection = null;
      toast('已賣出角色', 'ok');
    } else if (S.drag.type === 'unit' && targetSlot) {
      send({ t: 'move', uid: S.drag.uid, to: { zone: targetSlot.dataset.zone, index: Number(targetSlot.dataset.index) } });
    }
    $$('.slot.drop-ok, .sell-zone.drop-ok').forEach((el) => el.classList.remove('drop-ok'));
    S.drag = null;
  });
}

function onSlotClick(zone, index) {
  const st = S.state;
  if (!st || st.phase !== 'prep' || st.you.eliminated) return;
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
  if (st.phase === 'prep' && !st.deadline) {
    timer.classList.remove('urgent');
    text.textContent = '—';
    timer.querySelector('small').textContent = '';
    phaseLabel.textContent = '等待準備';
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

function openBlackMarket() {
  const gold = S.state?.you?.gold ?? 0;
  const options = [
    { kind: 'xp', title: '經驗 +4', price: 2, icon: '📘' },
    { kind: 'item', title: '隨機裝備', price: 3, icon: '🎁' },
    { kind: 'emblem', title: '隨機星徽', price: 4, icon: '🔰' }
  ];
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>🕶️ 黑市</h2>
    <p>翡翠專屬黑市。用金幣換取經驗、裝備或星徽。</p>
    <div class="bond-shop-grid">
      ${options.map((o) => `<div class="bond-offer">
        <div class="bo-icon">${o.icon}</div>
        <div class="bo-name">${o.title}</div>
        <div class="bo-price">${o.price} 💰</div>
        <button class="btn btn-gold btn-sm" data-black-buy="${o.kind}" ${gold < o.price ? 'disabled' : ''}>購買</button>
      </div>`).join('')}
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" data-close type="button">關閉</button></div>
  `, { wide: true });
  for (const btn of $$('[data-black-buy]')) {
    btn.addEventListener('click', () => {
      send({ t: 'blackBuy', kind: btn.dataset.blackBuy });
      closeModal();
    });
  }
}

function closeModal() {
  $('#modalRoot').innerHTML = '';
  $('#modalRoot').dataset.sticky = '0';
  S.bondShopOpen = false;
  S.bondShopSig = null;
}

function renderBondShop() {
  if (!S.bondShopOpen) return;
  if (!S.state || S.state.phase !== 'prep') { S.bondShopOpen = false; return; }
  const offers = S.state.you.bondShop || [];
  const signature = JSON.stringify({ offers, gold: S.state.you.gold });
  if (S.bondShopSig === signature && document.querySelector('.modal[data-bond-shop]')) return;
  S.bondShopSig = signature;
  const cards = offers.length ? offers.map((offer, index) => {
    const def = UNIT_MAP[offer.unitId];
    if (!def) return '';
    const cant = S.state.you.gold < offer.price;
    return `<div class="bond-offer">
      <div class="bo-icon" style="color:${ELEMENTS[def.element].color}">${def.emoji}</div>
      <div class="bo-name">${escapeHtml(def.name)}</div>
      <div class="bo-price">${def.cost} 費 · ${offer.price} 💰</div>
      <button class="btn btn-gold btn-sm" data-bond-buy="${index}" ${cant ? 'disabled' : ''}>購買</button>
    </div>`;
  }).join('') : '<p>目前沒有可購買的角色。需要千星商會或開拓銀軌羈絆。</p>';
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>🏛️ 商會／開拓商店</h2>
    <p>千星商會與開拓銀軌的高費員工報價。每次開啟依目前羈絆重新產生。</p>
    <div class="bond-shop-grid">${cards}</div>
    <div class="modal-actions"><button class="btn btn-ghost" data-close type="button">關閉</button></div>
  `, { wide: true });
  document.querySelector('.modal')?.setAttribute('data-bond-shop', '1');
  for (const btn of $$('[data-bond-buy]')) {
    btn.addEventListener('click', () => send({ t: 'bondBuy', index: Number(btn.dataset.bondBuy) }));
  }
}

function closeGameover() {
  closeModal();
  S.gameoverShown = false;
}

function openBondGuide() {
  const used = [...new Set(UNITS.flatMap((u) => u.traits))];
  const bonds = used.map((id) => TRAITS[id]).filter(Boolean);
  const groupName = (g) => g === 'faction' ? '陣營' : g === 'exclusive' ? '專屬' : '流派';
  const memberNames = (id) => UNITS.filter((u) => u.traits.includes(id)).map((u) => u.name);
  const groupCount = (g) => bonds.filter((b) => b.group === g).length;
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>🔗 羈絆圖鑑</h2>
    <p>共 <b>${bonds.length}</b> 種羈絆 · <b>${groupCount('faction')}</b> 陣營 · <b>${groupCount('path')}</b> 流派 · <b>${groupCount('exclusive')}</b> 專屬。點選分類或搜尋角色即可查看觸發人數與每階效果。</p>
    <div class="pool-controls">
      <input id="bondSearch" placeholder="搜尋羈絆、效果或角色…" autocomplete="off" />
      <button class="pool-cost on" data-bond-group="all" type="button">全部</button>
      <button class="pool-cost" data-bond-group="faction" type="button">陣營</button>
      <button class="pool-cost" data-bond-group="path" type="button">流派</button>
      <button class="pool-cost" data-bond-group="exclusive" type="button">專屬</button>
      <span class="pool-count" id="bondCount"></span>
    </div>
    <div id="bondGrid" class="bond-guide-grid"></div>
    <div class="modal-actions"><button class="btn btn-gold" data-close type="button">關閉</button></div>
  `, { wide: true });
  let group = 'all';
  const render = () => {
    const q = ($('#bondSearch').value || '').trim().toLowerCase();
    const rows = bonds.filter((b) => {
      if (group !== 'all' && b.group !== group) return false;
      if (!q) return true;
      const id = used.find((x) => TRAITS[x] === b);
      return [b.name, ...(b.desc || []), ...memberNames(id)].join(' ').toLowerCase().includes(q);
    });
    $('#bondCount').textContent = `${rows.length} / ${bonds.length} 種`;
    $('#bondGrid').innerHTML = rows.map((b) => {
      const id = used.find((x) => TRAITS[x] === b);
      const members = memberNames(id);
      const effects = b.thresholds.map((n, i) => {
        let label = `${n} 名`;
        if (id === 'guild') label = '2 名以上';
        if (id === 'band') label = n === 1 ? '1 名' : '4 名';
        return `<div class="bg-effect"><b>${label}</b><span>${escapeHtml(b.desc[i] || '效果提升')}</span></div>`;
      }).join('');
      return `<div class="bond-guide-card">
        <div class="bg-head"><span class="bg-icon">${b.icon}</span><b>${escapeHtml(b.name)}</b><span class="bg-group ${b.group}">${groupName(b.group)}</span></div>
        <div class="bg-thresholds">${b.thresholds.map((n) => `<i>${n}</i>`).join('')}${id === 'guild' ? '<em>3★ 1~6 名升階</em>' : ''}</div>
        <div class="bg-effects">${effects}</div>
        <div class="bg-members"><b>成員</b> ${members.map((m) => `<span>${escapeHtml(m)}</span>`).join('')}</div>
      </div>`;
    }).join('');
  };
  $('#bondSearch').addEventListener('input', render);
  $$('[data-bond-group]').forEach((btn) => btn.addEventListener('click', () => {
    group = btn.dataset.bondGroup;
    $$('[data-bond-group]').forEach((x) => x.classList.toggle('on', x === btn));
    render();
  }));
  render();
}

function openIntro() {
  localStorage.setItem('cw_intro_seen', '1');
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>🎓 3 分鐘上手</h2>
    <p>這是一款 2～8 人的即時自走棋。你要用金幣招募角色、湊羈絆、升星，和其他玩家爭奪最後生存。</p>
    <div class="intro-steps">
      <div class="intro-step"><b>1</b><div><h3>買角色、升星</h3><p>每回合商店有 5 名角色，點卡片購買。3 張相同角色會自動升 2 星，再 3 張升 3 星。</p></div></div>
      <div class="intro-step"><b>2</b><div><h3>湊羈絆、排站位</h3><p>把角色放到棋盤，左側會顯示羈絆。同名角色只算一次。前台角色放前臺、後台角色放後臺，前後皆可則不綁站位。</p></div></div>
      <div class="intro-step"><b>3</b><div><h3>準備戰鬥</h3><p>準備好按「完成準備」。全員準備或倒數 45 秒後自動開打；第 1、2、6、10、14、18 回合是獎勵關卡。</p></div></div>
      <div class="intro-step"><b>4</b><div><h3>賺錢、升級</h3><p>每回合基礎 5 金，每 10 金多 1 利息（最多 5）；連勝／連敗有額外收入。升級可提高高費角色出現率與上場人數。</p></div></div>
    </div>
    <p class="intro-tip">💡 想更了解角色？點大廳的「角色圖鑑」；想看完整規則，按下方「完整遊玩方式」。</p>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="introHelpBtn" type="button">完整遊玩方式</button>
      <button class="btn btn-gold" data-close type="button">開始遊戲</button>
    </div>
  `, { wide: true });
  $('#introHelpBtn')?.addEventListener('click', () => openHelp());
}

function maybeShowIntro() {
  if (localStorage.getItem('cw_intro_seen') === '1') return;
  if (new URLSearchParams(location.search).get('room')) return;
  setTimeout(() => {
    if (!S.state && !S.joined && !$('#modalRoot').innerHTML) openIntro();
  }, 700);
}

function openHelp() {
  openModal(`
    <button class="close-x" data-close type="button">✕</button>
    <h2>💰 玩法說明</h2>
    <p>這是一個 2～8 人即時自走棋。同房玩家各自經營「壞賬清算模擬器」，用金幣招募員工、湊羈絆、升星，戰鬥全自動演算。</p>
    <h3>回合流程</h3>
    <ul>
      <li><b>準備階段：</b>一開始不倒數，可以慢慢買角色、排陣容。第一個人按下完成準備才開始 45 秒倒數；若有人取消準備，還有人準備就重新倒數 45 秒，沒人準備則取消倒數。全員準備會立即開打。</li>
      <li><b>獎勵關卡：</b>第 1、2、6、10、14、18 回合是 PvE 壞賬清算體，不會扣生命，還會給金幣／經驗／裝備，落後者有額外補助。</li>
      <li><b>戰鬥：</b>系統隨機配對，2 人以上就會有不同對手；單數時一人打獎勵關卡。生命歸零淘汰，最後存活者獲勝。</li>
      <li><b>牌位：</b>登入後從 A0-1 黑鐵開始，依名次與對手牌位差距獲得 A0～A8 小段位分數；排行榜可看前 20 名，個人檔案可看最近對戰。</li>
      <li><b>帳號／遊客：</b>註冊需要站長在後台發的邀請碼；登入後牌位、排行榜與對戰紀錄會保存。只輸入名字的遊客可以正常遊玩，但結束後不保存任何紀錄。</li>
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
      <li>點裝備再點角色即可裝備；右側詳情可卸下。</li>
      <li>賣出角色：拖到商店／垃圾桶，或在右側詳情按「賣出」。</li>
      <li>電腦可直接拖曳；手機用點擊。</li>
    </ul>
    <div class="modal-actions"><button class="btn btn-gold" data-close type="button">知道了</button></div>
  `);
}

function confirmSurrender() {
  if (!S.joined || !['starting', 'prep', 'combat', 'result'].includes(S.state?.phase)) return;
  const many = (S.state?.players?.length || 0) > 2;
  openModal(`
    <h2>確定要投降嗎？</h2>
    <p>${many ? '投降後你會立刻被淘汰，其他玩家會繼續對局；下次記得留點錢吃利息。' : '投降會直接結束這場對局，對手獲勝。下次記得留點錢吃利息。'}</p>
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
  const many = (S.state?.players?.length || 0) > 2;
  openModal(`
    <h2>${inGame ? '確定要離開對局嗎？' : '離開房間？'}</h2>
    <p>${inGame ? (many ? '對局中離開視同淘汰，其他玩家會繼續。' : '對局中離開視同投降，對手會直接獲勝。') : '房間會保留給其他人，你可以重新加入。'}</p>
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
  const placements = msg.placements || [];
  const total = placements.length || (msg.players || []).length || 1;
  const placeMap = new Map(placements.map((p) => [p.id, p.placement]));
  const myPlacement = msg.yourPlacement || placeMap.get(mine) || total;
  const isWin = msg.winner === mine;
  const title = isWin ? '勝　利' : msg.winner ? `第 ${myPlacement} 名` : '平　手';
  const color = isWin
    ? 'var(--gold)'
    : msg.winner
      ? (myPlacement <= Math.ceil(total / 2) ? 'var(--pink)' : 'var(--red)')
      : 'var(--cyan)';
  const players = (msg.players || []).slice().sort((a, b) => (placeMap.get(a.id) || 99) - (placeMap.get(b.id) || 99));
  const rows = players.map((p) => `<tr>
    <td><b style="color:var(--gold)">#${placeMap.get(p.id) || '-'}</b></td>
    <td>${escapeHtml(p.name)}${p.id === mine ? '（你）' : ''}</td>
    <td>${p.hp}</td><td>${p.wins ?? 0}</td><td>${p.losses ?? 0}</td><td>${p.damageDealt ?? 0}</td>
  </tr>`).join('');
  const delta = Number(msg.rankDelta || 0);
  const votes = S.state?.rematchVotes || [];
  const voted = votes.includes(mine);
  openModal(`
    <div class="result-modal-title" style="color:${color}">${title}</div>
    <div class="result-modal-sub">${isWin ? '你的投資組合笑到了最後' : msg.winner ? `共 ${total} 人參戰，下次再往上爬！` : '所有人都撐到了最後'}</div>
    <div class="rank-result" id="gameoverRankLine" data-delta="${delta}">牌位結算中…</div>
    <table class="score-table">
      <thead><tr><th>#</th><th>開拓者</th><th>生命</th><th>勝</th><th>敗</th><th>造成傷害</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="toLobbyBtn" type="button">回大廳</button>
      <button class="btn btn-gold" id="rematchBtn" type="button" ${voted ? 'disabled' : ''}>${voted ? '等待其他玩家…' : '再來一局'}</button>
    </div>
  `, { wide: true, sticky: true });
  updateGameoverRankLine();
  setTimeout(refreshMe, 900);
  $('#toLobbyBtn').addEventListener('click', () => {
    send({ t: 'leave' });
    S.intentionalClose = true;
    setTimeout(() => { try { S.socket?.close(); } catch { /* ignore */ } }, 200);
    backToLobby();
  });
  $('#rematchBtn').addEventListener('click', () => {
    send({ t: 'rematch' });
    $('#rematchBtn').disabled = true;
    $('#rematchBtn').textContent = '等待其他玩家…';
  });
}

function showGameoverFromState() {
  const st = S.state;
  if (!st || st.phase !== 'over') return;
  const mine = S.myId;
  const placements = st.finalPlacements || [];
  const placement = st.you?.placement || placements.find((p) => p.id === mine)?.placement || 1;
  const total = placements.length || st.players.length || 1;
  showGameover({
    winner: st.finalWinner,
    placements,
    yourPlacement: placement,
    rankDelta: Number.isFinite(Number(st.you?.rankDelta))
      ? Number(st.you.rankDelta)
      : placementDelta(placement, Math.max(2, total)),
    players: (st.players || []).map((p) => ({
      id: p.id, name: p.name, hp: p.hp,
      wins: p.wins ?? 0, losses: p.losses ?? 0, damageDealt: p.damageDealt ?? 0,
      eliminated: p.eliminated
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
    const posText = def.pos === 'front' ? '前臺（+20% 攻擊）' : def.pos === 'back' ? '後臺（+20% 攻速）' : '前後皆可（無加成）';
    const posState = def.pos === 'flex' ? '<span style="color:var(--muted-2)">不適用</span>' : stats.posActive ? '<span class="tip-active">已啟動</span>' : '未啟動';
    const itemText = (unit.items || []).length
      ? `<div style="margin-top:5px">${unit.items.map((id) => `${ITEMS[id]?.icon || ''} ${ITEMS[id]?.name || ''}`).join(' · ')}</div>`
      : '';
    return `<div class="tip-title">${def.emoji} ${def.name} <span style="color:var(--gold)">${'★'.repeat(star)}</span></div>
      <div class="tip-row"><span>${def.cost} 費 · ${ELEMENTS[def.element].name}</span><span>站位 ${posText}</span></div>
      <div class="tip-traits">${traitsHtml}</div>
      <div style="margin-top:6px">生命 <b>${stats.maxHp}</b> · 攻擊 <b>${stats.atk}</b> · 防禦 <b>${stats.def}</b> · 速度 <b>${stats.spd}</b></div>
      <div style="margin-top:3px;color:var(--muted-2)">賦能：${posState}</div>
      ${itemText}
      <div style="margin-top:4px;color:var(--muted-2)"><b>普：${def.basicName || '—'}</b> · <b>戰：${def.skillName || '—'}</b> · <b>終：${def.ultName || '—'}</b> · <b>天賦：${def.talentName || '—'}</b></div>
      <div style="margin-top:4px;color:var(--muted-2)">${escapeHtml(String(def.skill || '').slice(0, 180))}${String(def.skill || '').length > 180 ? '…' : ''}</div>
      ${kind === 'shop' ? `<div style="margin-top:4px;color:var(--gold)">購買價格 ${def.cost} 💰</div>` : ''}`;
  }
  if (kind === 'trait') {
    const trait = TRAITS[target.dataset.trait];
    if (!trait) return '';
    const count = Number(target.dataset.count || 0);
    const lines = trait.thresholds.map((n, i) => `<div style="margin-top:3px;${count >= n ? 'color:var(--gold)' : 'color:var(--muted-2)'}">${n} 名：${trait.desc[i]}</div>`).join('');
    const guildLine = trait.id === 'guild'
      ? `<div style="margin-top:3px;color:var(--gold)">三星成員：${Number(target.dataset.star || 0)}/6（每 1 名提高一階）</div>`
      : '';
    return `<div class="tip-title">${trait.icon} ${trait.name} <span style="color:var(--gold)">${count}</span></div><div style="color:var(--muted-2);font-size:.7rem">${trait.group === 'faction' ? '陣營羈絆' : trait.group === 'exclusive' ? '專屬羈絆' : '流派羈絆'}</div>${lines}${guildLine}`;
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
