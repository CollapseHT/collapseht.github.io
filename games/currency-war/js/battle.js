// 戰鬥演出：把伺服器回傳的事件時間軸播放成動畫
import { UNIT_MAP, GAME } from './data.js';

const ROWS_MINE = { front: 0.62, back: 0.84 };
const ROWS_OPP = { front: 0.38, back: 0.16 };

export class Battle {
  constructor() {
    this.overlay = document.getElementById('battleOverlay');
    this.field = document.getElementById('battlefield');
    this.resultEl = document.getElementById('battleResult');
    this.titleEl = document.getElementById('resultTitle');
    this.subEl = document.getElementById('resultSub');
    this.statsEl = document.getElementById('resultStats');
    this.waitEl = document.getElementById('resultWait');
    this.banner = document.getElementById('ultBanner');
    this.bannerText = document.getElementById('ultName');
    this.speedBtn = document.getElementById('battleSpeed');
    this.skipBtn = document.getElementById('battleSkip');
    this.myNameEl = document.getElementById('battleMyName');
    this.oppNameEl = document.getElementById('battleOppName');
    this.myHpEl = document.getElementById('battleMyHp');
    this.oppHpEl = document.getElementById('battleOppHp');
    this.roundEl = document.getElementById('battleRound');

    this.speed = 1.5;
    this.speeds = [1, 1.5, 2, 3];
    this.active = false;
    this._onDone = null;
    this.tokens = new Map();
    this.units = new Map();
    this.events = [];
    this.eventIndex = 0;
    this.elapsed = 0;
    this.lastFrame = 0;
    this.lastEventT = 0;
    this.finished = false;
    this.doneSent = false;
    this.ctx = null;
    this.bannerTimer = null;
    this.raf = null;

    this.speedBtn?.addEventListener('click', () => this.cycleSpeed());
    this.skipBtn?.addEventListener('click', () => this.skip());
  }

  get isActive() { return this.active; }

  play(msg, ctx) {
    this.hide();
    this.ctx = ctx;
    this.mode = ctx.mode || 'pvp';
    this.msg = msg;
    this.events = msg.events || [];
    this.eventIndex = 0;
    this.elapsed = 0;
    this.lastEventT = this.events.length ? this.events[this.events.length - 1].t : 0;
    this.finished = false;
    this.doneSent = false;
    this.tokens.clear();
    this.units.clear();

    this.roundEl.textContent = `第 ${msg.round || 1} 回合`;
    this.myNameEl.textContent = ctx.myName || '你';
    this.oppNameEl.textContent = ctx.oppName || '對手';
    this.myHpEl.textContent = `❤️ ${ctx.myHp ?? GAME.startHp}`;
    this.oppHpEl.textContent = this.mode === 'pve' ? '🎁 獎勵關卡' : `❤️ ${ctx.oppHp ?? GAME.startHp}`;
    this.resultEl.hidden = true;
    this.banner.hidden = true;
    this.overlay.hidden = false;
    this.overlay.setAttribute('aria-hidden', 'false');
    this.active = true;

    this.renderField(msg.start);
    this.lastFrame = performance.now();

    if (ctx.reconnect) {
      // 重新連線時直接快轉到結果，避免重看一次
      this.skip(true);
      return;
    }
    this.raf = requestAnimationFrame((t) => this.loop(t));
  }

  renderField(start) {
    this.field.innerHTML = '';
    for (const side of ['A', 'B']) {
      const fighters = start?.[side] || [];
      for (const f of fighters) {
        const mine = side === this.ctx.mySide;
        const rowKey = f.row === 0 ? 'front' : 'back';
        const y = mine ? ROWS_MINE[rowKey] : ROWS_OPP[rowKey];
        // 對手陣容左右鏡像，和準備階段的棋盤視角一致
        const visualCol = mine ? f.col : (GAME.boardCols - 1 - f.col);
        const x = (visualCol + 0.5) / GAME.boardCols;
        const el = UNIT_MAP[f.unitId]?.element || 'quantum';
        const token = document.createElement('div');
        token.className = `btoken side-${side}`;
        token.dataset.uid = f.uid;
        token.style.setProperty('--x', x.toFixed(4));
        token.style.setProperty('--y', y.toFixed(4));
        token.style.setProperty('--el', elementColor(el));
        token.innerHTML = `
          <div class="bt-avatar">
            <span>${f.emoji || '❔'}</span>
            <span class="bt-stars">${'★'.repeat(f.star || 1)}</span>
            <span class="bt-energy"><i style="width:20%"></i></span>
          </div>
          <div class="bt-name">${escapeHtml(f.name)}</div>
          <div class="bt-hp"><i style="width:100%"></i></div>
        `;
        this.field.appendChild(token);
        this.tokens.set(f.uid, token);
        this.units.set(f.uid, {
          ...f,
          hp: f.maxHp,
          shield: 0,
          energy: 20,
          hpEl: token.querySelector('.bt-hp i'),
          energyEl: token.querySelector('.bt-energy i'),
          avatarEl: token.querySelector('.bt-avatar')
        });
      }
    }
  }

  loop(now) {
    if (!this.active) return;
    const dt = Math.min(0.1, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.elapsed += dt * this.speed;
    this.processUntil(this.elapsed);
    if (!this.finished) {
      if (this.eventIndex >= this.events.length && this.elapsed > this.lastEventT + 1.0) {
        this.finish();
      } else {
        this.raf = requestAnimationFrame((t) => this.loop(t));
      }
    }
  }

  processUntil(t) {
    while (this.eventIndex < this.events.length && this.events[this.eventIndex].t <= t) {
      this.processEvent(this.events[this.eventIndex]);
      this.eventIndex++;
    }
  }

  processEvent(ev) {
    switch (ev.k) {
      case 'hit': {
        const target = this.units.get(ev.b);
        const attacker = this.units.get(ev.a);
        if (!target) break;
        const absorbed = ev.sh || 0;
        const hpLoss = Math.max(0, (ev.d || 0) - absorbed);
        target.hp = Math.max(0, target.hp - hpLoss);
        this.updateHpBar(target);
        this.floatText(ev.b, `-${ev.d}`, ev.c ? 'crit' : (ev.x === 'dot' ? 'dot' : ''));
        if (attacker) this.energy(attacker, 10);
        this.energy(target, 5);
        const token = this.tokens.get(ev.b);
        if (token) {
          token.classList.remove('hit');
          void token.offsetWidth;
          token.classList.add('hit');
          setTimeout(() => token.classList.remove('hit'), 320);
        }
        if (attacker && ev.x !== 'dot' && ev.x !== 'bolt' && ev.x !== 'erudition') {
          this.projectile(ev.a, ev.b, ev.x !== 'atk');
        }
        break;
      }
      case 'heal': {
        const target = this.units.get(ev.b);
        if (!target) break;
        target.hp = Math.min(target.maxHp, target.hp + (ev.d || 0));
        this.updateHpBar(target);
        this.floatText(ev.b, `+${ev.d}`, 'heal');
        break;
      }
      case 'shield': {
        const target = this.units.get(ev.b);
        if (!target) break;
        target.shield += ev.d || 0;
        this.floatText(ev.b, `+${ev.d}`, 'shield');
        break;
      }
      case 'die': {
        const token = this.tokens.get(ev.a);
        if (token) token.classList.add('dead');
        break;
      }
      case 'ult': {
        const unit = this.units.get(ev.a);
        if (!unit) break;
        this.energy(unit, -100);
        const token = this.tokens.get(ev.a);
        if (token) {
          token.classList.add('casting');
          setTimeout(() => token.classList.remove('casting'), 950);
        }
        const def = UNIT_MAP[unit.unitId];
        this.showBanner(`${unit.name}・${def?.ultName || '終結技'}`);
        break;
      }
      case 'bolt': {
        this.field.classList.add('flash');
        setTimeout(() => this.field.classList.remove('flash'), 260);
        break;
      }
      case 'erudition': {
        this.field.classList.add('flash-soft');
        setTimeout(() => this.field.classList.remove('flash-soft'), 320);
        break;
      }
      case 'end': {
        this.lastEventT = Math.min(this.lastEventT, (ev.t || 0) + 0.35);
        break;
      }
      default:
        break;
    }
  }

  updateHpBar(unit) {
    if (!unit?.hpEl) return;
    const pct = Math.max(0, Math.min(100, (unit.hp / unit.maxHp) * 100));
    unit.hpEl.style.width = `${pct}%`;
  }

  energy(unit, delta) {
    if (!unit?.energyEl) return;
    unit.energy = Math.max(0, Math.min(100, unit.energy + delta));
    unit.energyEl.style.width = `${unit.energy}%`;
  }

  floatText(uid, text, cls = '') {
    const token = this.tokens.get(uid);
    if (!token) return;
    const fr = this.field.getBoundingClientRect();
    const tr = token.getBoundingClientRect();
    const div = document.createElement('div');
    div.className = `float-dmg ${cls}`;
    div.textContent = text;
    div.style.left = `${tr.left - fr.left + tr.width / 2}px`;
    div.style.top = `${tr.top - fr.top + 6}px`;
    this.field.appendChild(div);
    setTimeout(() => div.remove(), 900);
  }

  projectile(fromUid, toUid, strong = false) {
    const a = this.tokens.get(fromUid);
    const b = this.tokens.get(toUid);
    if (!a || !b) return;
    const fr = this.field.getBoundingClientRect();
    const ar = a.getBoundingClientRect();
    const br = b.getBoundingClientRect();
    const dot = document.createElement('div');
    dot.className = `proj${fromUid === this.ctx.mySide ? '' : ''}`;
    if (strong) dot.style.width = dot.style.height = '14px';
    dot.style.left = `${ar.left - fr.left + ar.width / 2}px`;
    dot.style.top = `${ar.top - fr.top + ar.height / 2}px`;
    this.field.appendChild(dot);
    const dx = br.left - ar.left + (br.width - ar.width) / 2;
    const dy = br.top - ar.top + (br.height - ar.height) / 2;
    const anim = dot.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.8)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.1)`, opacity: 0.9 }
      ],
      { duration: strong ? 220 : 150, easing: 'cubic-bezier(.3,.1,.7,1)' }
    );
    anim.onfinish = () => dot.remove();
  }

  showBanner(text) {
    this.bannerText.textContent = text;
    this.banner.hidden = false;
    this.banner.style.animation = 'none';
    void this.banner.offsetWidth;
    this.banner.style.animation = '';
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => { this.banner.hidden = true; }, 1200);
  }

  skip(silent = false) {
    if (!this.active) return;
    this.elapsed = Math.max(this.lastEventT + 2, 1e6);
    this.processUntil(1e9);
    this.finish();
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.banner.hidden = true;
    if (!this.msg) return;
    const res = this.msg.result || {};
    const mine = this.ctx.mySide;
    const myAlive = mine === 'A' ? res.aAlive : res.bAlive;
    const oppAlive = mine === 'A' ? res.bAlive : res.aAlive;
    let outcome = 'draw';
    if (res.winner === mine) outcome = 'win';
    else if (res.winner && res.winner !== 'draw') outcome = 'loss';

    this.titleEl.className = `result-title ${outcome}`;
    if (this.mode === 'pve') {
      this.titleEl.textContent = outcome === 'win' ? '關卡通過' : outcome === 'loss' ? '挑戰失敗' : '平　手';
      this.subEl.textContent = outcome === 'win' ? '壞賬清算體已被擊退，領取獎勵！' : '雖然失敗，仍可獲得安慰獎勵。';
    } else {
      this.titleEl.textContent = outcome === 'win' ? '勝　利' : outcome === 'loss' ? '敗　北' : '平　手';
      this.subEl.textContent = outcome === 'win' ? '對手的員工全數離場' : outcome === 'loss' ? '你的員工全數離場' : '雙方戰至力竭';
    }
    this.statsEl.innerHTML = `
      <div><b>${myAlive ?? 0}</b>我方存活</div>
      <div><b>${oppAlive ?? 0}</b>${this.mode === 'pve' ? '關卡敵人' : '對手存活'}</div>
      <div><b>${res.duration ?? 0}s</b>戰鬥時長</div>
      <div><b>${res.timeout ? '超時' : '擊破'}</b>判定</div>
    `;
    this.waitEl.textContent = this.mode === 'pve' ? '結算獎勵中…' : '等待其他玩家與下一回合…';
    this.resultEl.hidden = false;
    if (!this.doneSent) {
      this.doneSent = true;
      try { this.ctx.onDone?.(); } catch { /* ignore */ }
    }
  }

  hide() {
    this.active = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.overlay.hidden = true;
    this.overlay.setAttribute('aria-hidden', 'true');
    this.resultEl.hidden = true;
    this.banner.hidden = true;
    if (this.field) this.field.innerHTML = '';
    this.tokens.clear();
    this.units.clear();
  }

  cycleSpeed() {
    const idx = this.speeds.indexOf(this.speed);
    this.speed = this.speeds[(idx + 1) % this.speeds.length];
    this.speedBtn.textContent = `速度 ${this.speed}x`;
  }
}

function elementColor(el) {
  const map = {
    physical: '#e8e4f2', fire: '#ff8a5b', ice: '#7fdcff', lightning: '#c49bff',
    wind: '#7ef0c0', quantum: '#8f8bff', imaginary: '#ffd76a'
  };
  return map[el] || '#8f8bff';
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
