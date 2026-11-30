// 星穹貨幣戰爭・連線對弈 — 遊戲引擎
// 純函式／純資料，不含任何網路或平台 API，Node 與 Cloudflare Workers 共用。
import {
  GAME, UNITS, UNIT_MAP, ITEMS, ITEM_LIST, EMBLEM_LIST, POOL_SIZE, SHOP_ODDS,
  STAR_MULT, SELL_MULT, TRAITS, traitTier, shopOdds, xpToNext, sellValue
} from './data.js';

// ────────────────────────────── 隨機數 ──────────────────────────────
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function jitter(rng, base, ratio = 0.06) {
  return base * (1 - ratio + rng() * ratio * 2);
}

// ────────────────────────────── 玩家 ──────────────────────────────
export function createPlayer(id, name) {
  return {
    id,
    name,
    token: null,
    connected: false,
    ready: false,
    hp: GAME.startHp,
    gold: GAME.startGold,
    level: GAME.startLevel,
    xp: 0,
    streak: 0,
    lastResult: null,
    wins: 0,
    losses: 0,
    damageDealt: 0,
    shop: new Array(GAME.shopSize).fill(null),
    shopLocked: false,
    bench: new Array(GAME.benchSize).fill(null),
    board: new Array(GAME.boardSize).fill(null),
    items: [],
    eliminated: false,
    uidSeq: 0,
    rankId: null,
    rankName: null,
    rankScore: 0
  };
}

function nextUid(player) {
  player.uidSeq += 1;
  return `${player.id}-${player.uidSeq}`;
}

export function allUnits(player) {
  return [...player.board, ...player.bench].filter(Boolean);
}

export function findUnit(player, uid) {
  for (const zone of ['board', 'bench']) {
    const arr = player[zone];
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] && arr[i].uid === uid) return { zone, index: i, unit: arr[i] };
    }
  }
  return null;
}

function unitCountOnBoard(player) {
  return player.board.filter(Boolean).length;
}

// ────────────────────────────── 牌池與商店 ──────────────────────────────
export function createPool() {
  const pool = {};
  for (const u of UNITS) {
    if (u.special) continue;
    pool[u.id] = POOL_SIZE[u.cost] || 0;
  }
  return pool;
}

export function returnShop(player, pool) {
  for (let i = 0; i < player.shop.length; i++) {
    const id = player.shop[i];
    if (id) {
      pool[id] = (pool[id] || 0) + 1;
      player.shop[i] = null;
    }
  }
}

function pickCost(odds, rng, pool, excluded = null, maxCost = 5) {
  const roll = rng() * 100;
  let acc = 0;
  let chosen = 0;
  for (let i = 0; i < odds.length; i++) {
    acc += odds[i];
    if (roll < acc) { chosen = i + 1; break; }
  }
  if (!chosen) chosen = odds.findIndex((p) => p > 0) + 1;
  const hasUnits = (cost) => UNITS.some((u) => !u.special && u.cost === cost && pool[u.id] > 0 && !(excluded && excluded.has(u.id)));
  if (hasUnits(chosen)) return chosen;
  // 該費用池子空了或只剩已三星角色 → 依剩餘數量加權挑一個還有貨的費用
  const available = [1, 2, 3, 4, 5].filter((c) => c <= maxCost && hasUnits(c));
  if (!available.length) return 0;
  const weighted = [];
  for (const c of available) {
    const n = UNITS
      .filter((u) => !u.special && u.cost === c && !(excluded && excluded.has(u.id)))
      .reduce((s, u) => s + pool[u.id], 0);
    for (let i = 0; i < n; i++) weighted.push(c);
  }
  return pick(rng, weighted);
}

function maxShopCost(level) {
  return level >= 7 ? 5 : level >= 5 ? 4 : level >= 4 ? 3 : 2;
}

export function rollShop(player, pool, rng) {
  returnShop(player, pool);
  // 已經三星的角色不再出現在這名玩家的商店；剩餘牌也從共用池移除。
  const completed = new Set(allUnits(player).filter((u) => u.star >= 3).map((u) => u.unitId));
  for (const id of completed) pool[id] = 0;
  const odds = shopOdds(player.level).slice();
  const traits = activeTraits(player);
  const guild = traits.find((t) => t.id === 'guild');
  const rail = traits.find((t) => t.id === 'rail');
  const guildStars = allUnits(player).filter((u) => u.star >= 3 && UNIT_MAP[u.unitId]?.traits.includes('guild')).length;
  const maxCost = maxShopCost(player.level);
  if (guild && guildStars > 0 && maxCost >= 3) {
    // 千星商會：三星成員讓「當前等級可解鎖」的高費商店出現率上升
    const shift = Math.min(15, guildStars * 3);
    odds[0] = Math.max(0, odds[0] - shift * 0.6);
    odds[1] = Math.max(0, odds[1] - shift * 0.4);
    odds[maxCost - 1] += shift * 0.5;
    if (maxCost >= 4) odds[maxCost - 2] += shift * 0.5;
  }
  if (rail && maxCost >= 3) {
    // 開拓銀軌：開拓力轉化為高費員工出現率；不能突破當前等級解鎖
    const shift = Math.min(10, rail.tier * 2);
    odds[0] = Math.max(0, odds[0] - shift);
    odds[maxCost - 1] += shift * 0.5;
    if (maxCost >= 4) odds[maxCost - 2] += shift * 0.5;
  }
  const shop = [];
  for (let i = 0; i < GAME.shopSize; i++) {
    const cost = pickCost(odds, rng, pool, completed, maxCost);
    if (!cost) { shop.push(null); continue; }
    const candidates = UNITS.filter((u) => !u.special && u.cost === cost && pool[u.id] > 0 && !completed.has(u.id));
    if (!candidates.length) { shop.push(null); continue; }
    const u = pick(rng, candidates);
    pool[u.id] -= 1;
    shop.push(u.id);
  }
  // 開拓銀軌 6 名以上：有機會在商店遇到帕姆王
  if (rail && rail.tier >= 3 && player.level >= 7 && !allUnits(player).some((u) => u.unitId === 'pam') && rng() < 0.25) {
    const idx = shop.findIndex((id) => id && UNIT_MAP[id]?.cost === 5);
    shop[idx >= 0 ? idx : 0] = 'pam';
  }
  player.shop = shop;
}

export function canMergeWithNew(player, unitId, star = 1) {
  if (star >= 3) return false;
  const owned = allUnits(player).filter((u) => u.unitId === unitId && u.star === star);
  return owned.length >= 2;
}

function addUnit(player, unitId, star = 1, items = []) {
  const unit = { uid: nextUid(player), unitId, star, items: items.slice() };
  let idx = player.bench.findIndex((x) => !x);
  if (idx >= 0) {
    player.bench[idx] = unit;
    mergePass(player);
    return true;
  }
  // 板凳滿了：只有在能直接合成時才允許
  const same = allUnits(player).filter((u) => u.unitId === unitId && u.star === star);
  if (same.length >= 2 && star < 3) {
    const keep = same[0];
    const other = same[1];
    keep.items.push(...other.items, ...items);
    const keepGear = keep.items.filter((id) => !ITEMS[id]?.bond);
    const keepEmblems = keep.items.filter((id) => ITEMS[id]?.bond);
    keep.items = [...keepGear.slice(0, GAME.itemSlots * 2), ...keepEmblems];
    removeUnitByUid(player, other.uid);
    keep.star += 1;
    mergePass(player);
    return true;
  }
  return false;
}

export function buyFromShop(player, pool, slot, rng = Math.random) {
  if (slot < 0 || slot >= player.shop.length) return { ok: false, error: '無效的商店欄位' };
  const unitId = player.shop[slot];
  if (!unitId) return { ok: false, error: '這個欄位已經空了' };
  if (allUnits(player).some((u) => u.unitId === unitId && u.star >= 3)) {
    return { ok: false, error: '這個角色已經三星，不會再出現在商店' };
  }
  const def = UNIT_MAP[unitId];
  if (player.gold < def.cost) return { ok: false, error: '金幣不足' };
  const benchFull = player.bench.every(Boolean);
  if (benchFull && !canMergeWithNew(player, unitId, 1)) return { ok: false, error: '板凳已滿' };
  player.gold -= def.cost;
  player.shop[slot] = null;
  const added = addUnit(player, unitId);
  if (!added) {
    player.gold += def.cost;
    player.shop[slot] = unitId;
    return { ok: false, error: '板凳已滿' };
  }
  if (allUnits(player).some((u) => u.unitId === unitId && u.star >= 3)) {
    pool[unitId] = 0;
    for (let i = 0; i < player.shop.length; i++) if (player.shop[i] === unitId) player.shop[i] = null;
  }
  return { ok: true, unitId, cost: def.cost };
}

// 商會／開拓商店：依羈絆產生高費角色報價（由伺服器生成，前端只負責顯示）。
export function buildBondShop(player, rng = Math.random) {
  const traits = activeTraits(player);
  const guild = traits.find((t) => t.id === 'guild');
  const rail = traits.find((t) => t.id === 'rail');
  if (!guild && !rail) return [];
  const owned = new Set(allUnits(player).filter((u) => u.star >= 3).map((u) => u.unitId));
  const hasPam = allUnits(player).some((u) => u.unitId === 'pam');
  const maxCost = maxShopCost(player.level);
  if (maxCost < 4) return [];
  const candidates = UNITS.filter((u) => !u.special && u.cost >= 4 && u.cost <= maxCost && !owned.has(u.id));
  const offers = [];
  const guildDisc = guild ? Math.min(2, guild.tier) : 0;
  const railDisc = rail ? Math.min(1, rail.tier) : 0;
  for (const u of shuffle(candidates, rng).slice(0, 3)) {
    offers.push({ unitId: u.id, price: Math.max(1, u.cost - guildDisc - railDisc) });
  }
  if (rail && rail.tier >= 3 && maxCost >= 5 && !hasPam) offers.push({ unitId: 'pam', price: 5 });
  return offers;
}

export function buyBlackMarket(player, kind, rng = Math.random) {
  const prices = { xp: 2, item: 3, emblem: 4 };
  const price = prices[kind];
  if (!price) return { ok: false, error: '無效的黑市商品' };
  if (player.gold < price) return { ok: false, error: '金幣不足' };
  if (kind === 'xp') {
    player.gold -= price;
    addXp(player, 4);
    return { ok: true, kind, price };
  }
  if (kind === 'item') {
    player.gold -= price;
    player.items.push(randomItem(rng));
    return { ok: true, kind, price };
  }
  player.gold -= price;
  player.items.push(randomEmblem(rng));
  return { ok: true, kind, price };
}

export function buyBondUnit(player, pool, unitId, price) {
  const def = UNIT_MAP[unitId];
  if (!def) return { ok: false, error: '找不到角色' };
  if (player.gold < price) return { ok: false, error: '金幣不足' };
  if (allUnits(player).some((u) => u.unitId === unitId && u.star >= 3)) return { ok: false, error: '這個角色已經三星' };
  const benchFull = player.bench.every(Boolean);
  if (benchFull && !canMergeWithNew(player, unitId, 1)) return { ok: false, error: '板凳已滿' };
  if (!addUnit(player, unitId)) return { ok: false, error: '板凳已滿' };
  player.gold -= price;
  return { ok: true, unitId, price };
}

function removeUnitByUid(player, uid) {
  for (const zone of ['board', 'bench']) {
    const arr = player[zone];
    const i = arr.findIndex((u) => u && u.uid === uid);
    if (i >= 0) { arr[i] = null; return true; }
  }
  return false;
}

export function sellUnit(player, pool, uid) {
  const found = findUnit(player, uid);
  if (!found) return { ok: false, error: '找不到這個角色' };
  const { zone, index, unit } = found;
  const value = sellValue(unit);
  player[zone][index] = null;
  player.gold += value;
  player.items.push(...unit.items);
  // 賣掉會把角色卡還回共用牌池（依星級返還張數）
  const copies = SELL_MULT[unit.star];
  pool[unit.unitId] = (pool[unit.unitId] || 0) + copies;
  return { ok: true, value, unitId: unit.unitId };
}

// 三張相同 → 自動升星，可連鎖升到 3 星
export function mergePass(player) {
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 20) {
    changed = false;
    const groups = new Map();
    for (const zone of ['board', 'bench']) {
      player[zone].forEach((u, i) => {
        if (!u || u.star >= 3) return;
        const key = `${u.unitId}|${u.star}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push({ zone, index: i, unit: u });
      });
    }
    for (const list of groups.values()) {
      if (list.length >= 3) {
        list.sort((a, b) => (a.zone === b.zone ? a.index - b.index : a.zone === 'board' ? -1 : 1));
        const keep = list[0];
        const consumed = list.slice(1, 3);
        for (const c of consumed) {
          player.items.push(...c.unit.items);
          player[c.zone][c.index] = null;
        }
        keep.unit.star += 1;
        changed = true;
        break;
      }
    }
  }
  // 裝備欄上限為 2（星徽不佔裝備欄；升星繼承裝備時多的回物品欄）
  for (const u of allUnits(player)) {
    const gear = u.items.filter((id) => !ITEMS[id]?.bond);
    const emblems = u.items.filter((id) => ITEMS[id]?.bond);
    if (gear.length > GAME.itemSlots) {
      player.items.push(...gear.slice(GAME.itemSlots));
      u.items = [...gear.slice(0, GAME.itemSlots), ...emblems];
    } else {
      u.items = [...gear, ...emblems];
    }
  }
}

// ────────────────────────────── 經濟 / 等級 ──────────────────────────────
export function xpNeeded(player) {
  return xpToNext(player.level);
}

export function addXp(player, amount) {
  if (player.level >= GAME.maxLevel) { player.xp = 0; return; }
  player.xp += amount;
  let guard = 0;
  while (player.level < GAME.maxLevel && guard++ < 10) {
    const need = xpToNext(player.level);
    if (!need || player.xp < need) break;
    player.xp -= need;
    player.level += 1;
  }
  if (player.level >= GAME.maxLevel) player.xp = 0;
}

export function buyXp(player) {
  if (player.level >= GAME.maxLevel) return { ok: false, error: '已達最高等級' };
  if (player.gold < GAME.xpBuyCost) return { ok: false, error: '金幣不足' };
  player.gold -= GAME.xpBuyCost;
  addXp(player, GAME.xpBuyAmount);
  return { ok: true };
}

export function reroll(player, pool, rng) {
  if (player.gold < GAME.rerollCost) return { ok: false, error: '金幣不足' };
  player.gold -= GAME.rerollCost;
  rollShop(player, pool, rng);
  return { ok: true };
}

export function toggleLock(player) {
  player.shopLocked = !player.shopLocked;
  return player.shopLocked;
}

export function streakBonus(streak) {
  const n = Math.abs(streak);
  if (n >= 6) return 3;
  if (n >= 4) return 2;
  if (n >= 2) return 1;
  return 0;
}

export function incomeFor(player) {
  const interest = Math.min(GAME.interestCap, Math.floor(player.gold / 10));
  return 5 + interest + streakBonus(player.streak);
}

export function roundDamage(round, survivors, finalStretch = false) {
  const base = 2 + Math.floor(round / 2);
  const units = (survivors || []).reduce((s, u) => s + 1 + ((u.star || 1) - 1) * 0.5, 0);
  let dmg = Math.ceil(base + units);
  if (finalStretch) dmg = Math.ceil(dmg * 1.5);
  return dmg;
}

// ────────────────────────────── 羈絆 ──────────────────────────────
export function activeTraits(player) {
  const counts = {};
  const seen = new Set();
  for (const u of player.board) {
    if (!u) continue;
    // 星徽：不論角色本身有沒有該羈絆，裝備後都 +1
    for (const itemId of u.items || []) {
      const bond = ITEMS[itemId]?.bond;
      if (bond) counts[bond] = (counts[bond] || 0) + 1;
    }
    if (seen.has(u.unitId)) continue;
    seen.add(u.unitId);
    const def = UNIT_MAP[u.unitId];
    if (!def) continue;
    for (const t of def.traits) counts[t] = (counts[t] || 0) + 1;
  }
  const guildStars = player.board.filter((u) => u && u.star >= 3 && UNIT_MAP[u.unitId]?.traits.includes('guild')).length;
  return Object.entries(counts)
    .map(([id, count]) => ({
      id,
      name: TRAITS[id].name,
      icon: TRAITS[id].icon,
      color: TRAITS[id].color,
      group: TRAITS[id].group || 'path',
      thresholds: TRAITS[id].thresholds,
      count,
      starTier: id === 'guild' ? guildStars : 0,
      tier: id === 'guild'
        ? (count >= 2 ? Math.max(1, Math.min(6, guildStars)) : 0)
        : traitTier(id, count),
      next: id === 'guild'
        ? (count < 2 ? 2 : null)
        : TRAITS[id].thresholds.find((n) => count < n) || null
    }))
    .sort((a, b) => b.tier - a.tier || b.count - a.count || a.id.localeCompare(b.id));
}

// ────────────────────────────── 角色數值 ──────────────────────────────
export function positionOf(slot) {
  return Math.floor(slot / GAME.boardCols); // 0 = 前台，1 = 後台
}

export function unitStats(unit, opts = {}) {
  const def = UNIT_MAP[unit.unitId];
  if (!def) return { maxHp: 1, atk: 1, def: 1, spd: 1, crit: 0, critDmg: 0.5, lifesteal: 0, startShield: 0, startEnergy: 0, regen: 0, ultPower: 0, posActive: false };
  const hpMul = Math.pow(STAR_MULT.hp, unit.star - 1);
  const atkMul = Math.pow(STAR_MULT.atk, unit.star - 1);
  const defMul = Math.pow(STAR_MULT.def, unit.star - 1);
  const cw = def.cwStars?.[Math.min(2, Math.max(0, (unit.star || 1) - 1))];
  const out = {
    maxHp: Math.round(cw ? cw.hp : def.stats.hp * hpMul),
    atk: Math.round(cw ? cw.atk : def.stats.atk * atkMul),
    def: Math.round(cw ? cw.def : def.stats.def * defMul),
    spd: cw ? cw.spd : def.stats.spd,
    crit: 0.05,
    critDmg: 0.5,
    lifesteal: 0,
    startShield: 0,
    startEnergy: 0,
    regen: 0,
    ultPower: 0,
    posActive: false
  };
  for (const itemId of unit.items || []) {
    const item = ITEMS[itemId];
    if (!item) continue;
    const m = item.mods;
    if (m.atkPct) out.atk = Math.round(out.atk * (1 + m.atkPct));
    if (m.hpPct) out.maxHp = Math.round(out.maxHp * (1 + m.hpPct));
    if (m.spdPct) out.spd *= 1 + m.spdPct;
    if (m.crit) out.crit += m.crit;
    if (m.lifesteal) out.lifesteal += m.lifesteal;
    if (m.startShield) out.startShield += m.startShield;
    if (m.startEnergy) out.startEnergy += m.startEnergy;
    if (m.regen) out.regen += m.regen;
    if (m.ultPower) out.ultPower += m.ultPower;
  }
  if (opts.onBoard && typeof opts.slot === 'number') {
    const row = positionOf(opts.slot);
    if (def.pos === 'front' && row === 0) { out.atk = Math.round(out.atk * 1.2); out.posActive = true; }
    if (def.pos === 'back' && row === 1) { out.spd *= 1.2; out.posActive = true; }
  }
  out.spd = Math.round(out.spd * 1000) / 1000;
  return out;
}

// ────────────────────────────── 裝備 ──────────────────────────────
export function equipItem(player, itemIndex, uid) {
  if (itemIndex < 0 || itemIndex >= player.items.length) return { ok: false, error: '找不到裝備' };
  const found = findUnit(player, uid);
  if (!found) return { ok: false, error: '找不到角色' };
  const itemId = player.items[itemIndex];
  const isEmblem = !!ITEMS[itemId]?.bond;
  const gearCount = found.unit.items.filter((id) => !ITEMS[id]?.bond).length;
  if (!isEmblem && gearCount >= GAME.itemSlots) return { ok: false, error: '裝備欄已滿' };
  player.items.splice(itemIndex, 1);
  found.unit.items.push(itemId);
  return { ok: true, itemId };
}

export function unequipItem(player, uid, itemIndex) {
  const found = findUnit(player, uid);
  if (!found) return { ok: false, error: '找不到角色' };
  if (itemIndex < 0 || itemIndex >= found.unit.items.length) return { ok: false, error: '找不到裝備' };
  const itemId = found.unit.items.splice(itemIndex, 1)[0];
  player.items.push(itemId);
  return { ok: true, itemId };
}

export function randomItem(rng) {
  return ITEM_LIST[Math.floor(rng() * ITEM_LIST.length)].id;
}

export function randomEmblem(rng = Math.random) {
  return EMBLEM_LIST[Math.floor(rng() * EMBLEM_LIST.length)].id;
}

// ────────────────────────────── 擺位 ──────────────────────────────
export function moveUnit(player, uid, to) {
  const found = findUnit(player, uid);
  if (!found) return { ok: false, error: '找不到角色' };
  const { zone, index, unit } = found;
  if (!to || !['board', 'bench'].includes(to.zone)) return { ok: false, error: '無效的位置' };
  const arr = player[to.zone];
  if (to.index < 0 || to.index >= arr.length) return { ok: false, error: '無效的位置' };
  if (zone === to.zone && index === to.index) return { ok: true };
  const occupant = arr[to.index];
  // 移到棋盤：不能超過等級上限
  if (to.zone === 'board' && zone === 'bench' && !occupant) {
    if (unitCountOnBoard(player) >= player.level) return { ok: false, error: `上場上限為 ${player.level} 名` };
  }
  // 交換
  arr[to.index] = unit;
  player[zone][index] = occupant || null;
  return { ok: true };
}

// ────────────────────────────── 戰鬥 ──────────────────────────────
function makeFighters(player, side) {
  const list = [];
  player.board.forEach((u, idx) => {
    if (!u) return;
    const def = UNIT_MAP[u.unitId];
    if (!def) return;
    const s = unitStats(u, { onBoard: true, slot: idx });
    const scale = Math.max(0.1, Number(player.pveScale) || 1);
    list.push({
      uid: u.uid,
      unitId: u.unitId,
      name: def.name,
      emoji: def.emoji,
      element: def.element,
      star: u.star,
      side,
      row: positionOf(idx),
      col: idx % GAME.boardCols,
      maxHp: Math.max(1, Math.round(s.maxHp * scale)),
      hp: Math.max(1, Math.round(s.maxHp * scale)),
      atk: Math.max(1, Math.round(s.atk * scale)),
      def: Math.max(0, Math.round(s.def * scale)),
      spd: s.spd,
      crit: s.crit,
      critDmg: s.critDmg,
      lifesteal: s.lifesteal,
      startShield: s.startShield,
      startEnergy: s.startEnergy,
      regen: s.regen,
      ultPower: s.ultPower,
      posActive: s.posActive,
      items: (u.items || []).slice(),
      energy: Math.min(100, 20 + s.startEnergy),
      shield: 0,
      atkTimer: 0.55,
      atkCount: 0,
      alive: true,
      buffAtk: 1,
      buffUntil: -1,
      cloudfiveTier: 0,
      splash: 0,
      followChance: 0,
      followMult: 0.6,
      eruditionTier: 0,
      defIgnore: 0,
      lowHpBonus: 0,
      counter: 0,
      poison: 0
    });
  });
  return list;
}

function applyTraits(fighters, traits, enemyFighters) {
  const tier = (id) => traits.find((t) => t.id === id)?.tier || 0;
  const count = (id) => traits.find((t) => t.id === id)?.count || 0;
  // 陣營
  const tMoon = tier('moon');
  const tGarden = tier('garden');
  const tFleet = tier('fleet');
  const tRail = tier('rail');
  const tGuild = tier('guild');
  const tCloudfive = tier('cloudfive');
  const tHunter = tier('hunter');
  const tHotel = tier('hotel');
  const tDream = tier('dream');
  const tTraveler = tier('traveler');
  const tGiant = tier('giant');
  const tBand = count('band');
  // 流派
  const tCombo = tier('combo');
  const tFollowup = tier('followup');
  const tAoe = tier('aoe');
  const tBreak = tier('break');
  const tElation = tier('elation');
  const tCounter = tier('counter');
  const tSummon = tier('summon');
  const tEnergy = tier('energy');
  const tHeal = tier('heal');
  const tGuard = tier('guard');

  for (const f of fighters) {
    // 角色專屬面板／被動（由 StarRailRes 與角色技能推導）
    const mods = UNIT_MAP[f.unitId]?.mods || {};
    if (mods.hp) { f.maxHp = Math.round(f.maxHp * mods.hp); }
    if (mods.atk) { f.atk = Math.round(f.atk * mods.atk); }
    if (mods.def) { f.def = Math.round(f.def * mods.def); }
    if (mods.spd) { f.spd *= mods.spd; }
    if (mods.crit) f.crit += mods.crit;
    if (mods.critDmg) f.critDmg += mods.critDmg;
    if (mods.follow) {
      f.followChance = Math.max(f.followChance, mods.follow);
      f.followMult = Math.max(f.followMult, 0.55);
    }
    if (mods.shield) f.startShield += mods.shield;
    if (mods.regen) f.regen += mods.regen;
    if (mods.energy) f.startEnergy += mods.energy;
    if (mods.counter) f.counter = Math.max(f.counter, mods.counter);
    if (mods.defIgnore) f.defIgnore = Math.max(f.defIgnore, mods.defIgnore);
    if (mods.erudition) f.eruditionTier = Math.max(f.eruditionTier, mods.erudition);
    if (mods.summon) f.startEnergy += Math.round(20 * mods.summon);

    // 陣營
    if (tMoon) {
      f.startEnergy += tMoon >= 2 ? 30 : 15;
      f.atk = Math.round(f.atk * (tMoon >= 2 ? 1.16 : 1.08));
    }
    if (tGarden) {
      f.maxHp = Math.round(f.maxHp * (tGarden >= 2 ? 1.16 : 1.08));
      f.atk = Math.round(f.atk * (tGarden >= 2 ? 1.12 : 1.06));
    }
    if (tFleet) {
      f.def = Math.round(f.def * (tFleet >= 2 ? 1.4 : 1.2));
      f.startShield += tFleet >= 2 ? 0.1 : 0.05;
    }
    if (tRail) {
      f.maxHp = Math.round(f.maxHp * (tRail >= 2 ? 1.16 : 1.08));
      f.ultPower += tRail >= 2 ? 0.2 : 0.1;
    }
    if (tGuild) {
      f.atk = Math.round(f.atk * (tGuild >= 2 ? 1.12 : 1.06));
      f.critDmg += tGuild >= 2 ? 0.2 : 0.1;
    }
    if (tHunter) f.atk = Math.round(f.atk * (tHunter >= 2 ? 1.2 : 1.1));
    if (tHotel) {
      f.maxHp = Math.round(f.maxHp * (tHotel >= 2 ? 1.2 : 1.1));
      f.atk = Math.round(f.atk * (tHotel >= 2 ? 1.1 : 1.05));
    }
    if (tDream) {
      f.crit += tDream >= 2 ? 0.2 : 0.1;
      f.critDmg += tDream >= 2 ? 0.2 : 0.1;
    }
    if (tTraveler) {
      f.maxHp = Math.round(f.maxHp * (tTraveler >= 2 ? 1.12 : 1.06));
      f.atk = Math.round(f.atk * (tTraveler >= 2 ? 1.12 : 1.06));
    }
    if (tGiant) {
      f.def = Math.round(f.def * (tGiant >= 2 ? 1.2 : 1.1));
      f.startShield += tGiant >= 2 ? 0.15 : 0.08;
    }
    if (tBand === 1) { f.atk = Math.round(f.atk * 1.15); f.spd *= 1.1; }
    else if (tBand === 4) { f.atk = Math.round(f.atk * 1.25); f.spd *= 1.15; }

    // 流派
    if (tCombo) {
      f.spd *= tCombo >= 2 ? 1.2 : 1.1;
      f.followChance = Math.max(f.followChance, tCombo >= 2 ? 0.35 : 0.2);
      f.followMult = Math.max(f.followMult, tCombo >= 2 ? 0.7 : 0.55);
    }
    if (tFollowup) {
      f.followChance = Math.max(f.followChance, tFollowup >= 2 ? 0.45 : 0.25);
      f.followMult = Math.max(f.followMult, tFollowup >= 2 ? 0.65 : 0.5);
    }
    if (tAoe) f.eruditionTier = Math.max(f.eruditionTier, tAoe);
    if (tBreak) {
      f.defIgnore = Math.max(f.defIgnore, tBreak >= 2 ? 0.4 : 0.2);
      f.lowHpBonus = Math.max(f.lowHpBonus, tBreak >= 2 ? 0.3 : 0.15);
    }
    if (tElation) {
      f.followChance = Math.max(f.followChance, tElation >= 2 ? 0.45 : 0.3);
      f.followMult = Math.max(f.followMult, tElation >= 2 ? 0.8 : 0.6);
    }
    if (tCounter) {
      f.counter = Math.max(f.counter, tCounter >= 2 ? 0.3 : 0.15);
      f.startShield += tCounter >= 2 ? 0.08 : 0.05;
    }
    if (tSummon) {
      f.startEnergy += tSummon >= 2 ? 20 : 10;
      f.atk = Math.round(f.atk * (tSummon >= 2 ? 1.1 : 1.05));
    }
    if (tEnergy) f.startEnergy += tEnergy >= 2 ? 35 : 20;
    if (tHeal) f.regen += tHeal >= 2 ? 0.02 : 0.01;
    if (tGuard) f.startShield += tGuard >= 2 ? 0.18 : 0.10;

    // 超過 T2 的階級繼續成長（讓原版 3/5/7/10 等門檻有實際差異）
    const ex = (tier, per) => Math.max(0, (tier || 0) - 2) * per;
    if (tMoon) { f.startEnergy += ex(tMoon, 5); f.atk = Math.round(f.atk * (1 + ex(tMoon, 0.04))); }
    if (tGarden) { f.maxHp = Math.round(f.maxHp * (1 + ex(tGarden, 0.04))); f.atk = Math.round(f.atk * (1 + ex(tGarden, 0.03))); }
    if (tFleet) { f.def = Math.round(f.def * (1 + ex(tFleet, 0.1))); f.startShield += ex(tFleet, 0.03); }
    if (tRail) { f.maxHp = Math.round(f.maxHp * (1 + ex(tRail, 0.04))); f.ultPower += ex(tRail, 0.05); }
    if (tGuild) { f.atk = Math.round(f.atk * (1 + ex(tGuild, 0.03))); f.critDmg += ex(tGuild, 0.05); }
    if (tHunter) f.atk = Math.round(f.atk * (1 + ex(tHunter, 0.05)));
    if (tHotel) { f.maxHp = Math.round(f.maxHp * (1 + ex(tHotel, 0.05))); f.atk = Math.round(f.atk * (1 + ex(tHotel, 0.03))); }
    if (tDream) { f.crit += ex(tDream, 0.04); f.critDmg += ex(tDream, 0.04); }
    if (tTraveler) { f.maxHp = Math.round(f.maxHp * (1 + ex(tTraveler, 0.03))); f.atk = Math.round(f.atk * (1 + ex(tTraveler, 0.03))); }
    if (tGiant) { f.def = Math.round(f.def * (1 + ex(tGiant, 0.05))); f.startShield += ex(tGiant, 0.03); }
    if (tCombo) { f.spd *= 1 + ex(tCombo, 0.05); f.followChance = Math.min(0.7, f.followChance + ex(tCombo, 0.04)); f.followMult = Math.min(0.9, f.followMult + ex(tCombo, 0.05)); }
    if (tFollowup) { f.followChance = Math.min(0.7, f.followChance + ex(tFollowup, 0.04)); f.followMult = Math.min(0.9, f.followMult + ex(tFollowup, 0.05)); }
    if (tBreak) { f.defIgnore = Math.min(0.7, f.defIgnore + ex(tBreak, 0.06)); f.lowHpBonus = Math.min(0.5, f.lowHpBonus + ex(tBreak, 0.04)); }
    if (tElation) { f.followChance = Math.min(0.7, f.followChance + ex(tElation, 0.05)); f.followMult = Math.min(0.9, f.followMult + ex(tElation, 0.05)); }
    if (tCounter) { f.counter = Math.min(0.5, f.counter + ex(tCounter, 0.05)); f.startShield += ex(tCounter, 0.02); }
    if (tSummon) { f.startEnergy += ex(tSummon, 5); f.atk = Math.round(f.atk * (1 + ex(tSummon, 0.03))); }
    if (tEnergy) f.startEnergy += ex(tEnergy, 8);
    if (tHeal) f.regen += ex(tHeal, 0.005);
    if (tGuard) f.startShield += ex(tGuard, 0.04);

    // T3 以上：除了各羈絆本身的額外加成，再給全隊一層高階強化
    const highTier = Math.max(0, ...traits.map((x) => Math.max(0, (x.tier || 0) - 2)));
    if (highTier) {
      f.maxHp = Math.round(f.maxHp * (1 + 0.04 * highTier));
      f.atk = Math.round(f.atk * (1 + 0.04 * highTier));
      f.def = Math.round(f.def * (1 + 0.04 * highTier));
      f.spd *= 1 + 0.01 * highTier;
    }

    // 專屬羈絆：只作用在持有該羈絆的角色
    const own = new Set(UNIT_MAP[f.unitId]?.traits || []);
    if (own.has('clara')) { f.atk = Math.round(f.atk * 1.1); f.def = Math.round(f.def * 1.2); }
    if (own.has('dhil')) { f.atk = Math.round(f.atk * 1.2); f.maxHp = Math.round(f.maxHp * 1.1); }
    if (own.has('jademaster')) f.critDmg += 0.3;
    if (own.has('firewalker')) { f.atk = Math.round(f.atk * 1.2); f.spd *= 1.1; }
    if (own.has('rangerlord')) { f.crit += 0.15; f.critDmg += 0.2; }
    if (own.has('aha')) { f.atk = Math.round(f.atk * 1.3); f.ultPower += 0.3; }

    f.hp = f.maxHp;
    f.energy = Math.min(100, 20 + f.startEnergy);
    f.shield = Math.round(f.maxHp * f.startShield);
    f.spd = Math.round(f.spd * 1000) / 1000;
    if (tCloudfive) f.cloudfiveTier = tCloudfive;
  }
  // 持續傷害：敵方防禦不變，DoT 由每秒結算處理
  void enemyFighters;
}

function aliveOf(fighters, side) {
  return fighters.filter((f) => f.side === side && f.alive);
}

function pickTarget(enemyAlive, rng) {
  const front = enemyAlive.filter((f) => f.row === 0);
  const poolArr = front.length ? front : enemyAlive;
  return poolArr[Math.floor(rng() * poolArr.length)];
}

export function simulateCombat(playerA, playerB, seed = 1) {
  const rng = mulberry32(seed);
  const A = makeFighters(playerA, 'A');
  const B = makeFighters(playerB, 'B');
  const traitsA = activeTraits(playerA);
  const traitsB = activeTraits(playerB);
  // 奇獸花園：把奇美拉做成真正的戰鬥單位，而不是只做週期傷害。
  const spawnBeast = (side, tier, allies) => {
    const base = allies[0];
    if (!base) return;
    allies.push({
      ...base,
      uid: `${side}-chimera`,
      unitId: 'chimera',
      name: '奇美拉',
      emoji: '🦄',
      element: 'quantum',
      star: 1,
      side,
      row: 1,
      col: GAME.boardCols - 1,
      maxHp: Math.max(1, Math.round(base.maxHp * 0.45 + 260 + tier * 90)),
      hp: Math.max(1, Math.round(base.maxHp * 0.45 + 260 + tier * 90)),
      atk: Math.max(1, Math.round(base.atk * (0.35 + tier * 0.10))),
      def: Math.max(0, Math.round(base.def * 0.6)),
      spd: 0.95,
      crit: 0.05,
      critDmg: 0.5,
      lifesteal: 0,
      startShield: 0,
      startEnergy: 0,
      regen: 0,
      ultPower: 0,
      posActive: false,
      items: [],
      energy: 0,
      shield: 0,
      atkTimer: 0.6,
      atkCount: 0,
      alive: true,
      ult: 'blast',
      counter: 0,
      cloudfiveTier: 0,
      poison: 0,
      followChance: 0,
      eruditionTier: 0,
      defIgnore: 0,
      lowHpBonus: 0
    });
  };
  const gardenA = traitsA.find((t) => t.id === 'garden')?.tier || 0;
  const gardenB = traitsB.find((t) => t.id === 'garden')?.tier || 0;
  if (gardenA) spawnBeast('A', gardenA, A);
  if (gardenB) spawnBeast('B', gardenB, B);
  if (playerA.moonRule === 'chant' && traitsA.some((t) => t.id === 'moon' && t.tier > 0)) {
    A.forEach((f) => { f.startEnergy += 15; });
  }
  if (playerB.moonRule === 'chant' && traitsB.some((t) => t.id === 'moon' && t.tier > 0)) {
    B.forEach((f) => { f.startEnergy += 15; });
  }
  applyTraits(A, traitsA, B);
  applyTraits(B, traitsB, A);

  const events = [];
  const startSnapshot = {
    A: A.map((f) => ({
      uid: f.uid, unitId: f.unitId, name: f.name, emoji: f.emoji, element: f.element,
      star: f.star, row: f.row, col: f.col, maxHp: f.maxHp, atk: f.atk, def: f.def,
      spd: f.spd, crit: f.crit, items: f.items, posActive: f.posActive
    })),
    B: B.map((f) => ({
      uid: f.uid, unitId: f.unitId, name: f.name, emoji: f.emoji, element: f.element,
      star: f.star, row: f.row, col: f.col, maxHp: f.maxHp, atk: f.atk, def: f.def,
      spd: f.spd, crit: f.crit, items: f.items, posActive: f.posActive
    }))
  };

  const all = [...A, ...B];
  const byUid = new Map(all.map((f) => [f.uid, f]));
  let t = 0;
  const DT = 0.05;
  const MAX_T = GAME.combatMaxMs / 1000;
  let nextRegen = 1;
  let nextXianzhou = 3.5;
  let nextBeast = 2.5;
  let ended = false;
  let winner = 'draw';

  const push = (ev) => events.push(ev);

  function aliveEnemies(side) {
    return all.filter((f) => f.side !== side && f.alive);
  }

  function computeDamage(attacker, target, mult, opts = {}) {
    const ignore = opts.ignoreDef ? 1 : attacker.defIgnore;
    const defense = Math.max(0, target.def * (1 - ignore));
    let raw = attacker.atk * (attacker.buffUntil > t ? attacker.buffAtk : 1) * mult;
    if (opts.pure) raw = attacker.atk * mult;
    if (!opts.pure && target.hp / target.maxHp < 0.5) raw *= 1 + attacker.lowHpBonus;
    const reduction = defense / (defense + 120);
    let dmg = raw * (1 - reduction);
    const crit = !opts.noCrit && rng() < attacker.crit;
    if (crit) dmg *= 1 + attacker.critDmg;
    dmg *= 0.94 + rng() * 0.12;
    return { dmg: Math.max(1, Math.round(dmg)), crit: crit ? 1 : 0 };
  }

  function damage(target, amount, attacker, kind, crit = 0) {
    if (!target.alive) return 0;
    let remaining = amount;
    let absorbed = 0;
    if (target.shield > 0) {
      absorbed = Math.min(target.shield, remaining);
      target.shield -= absorbed;
      remaining -= absorbed;
    }
    if (remaining > 0) {
      target.hp -= remaining;
      target.energy = Math.min(100, target.energy + 5);
    }
    push({
      t: Math.round(t * 100) / 100, k: 'hit', a: attacker ? attacker.uid : null,
      b: target.uid, d: amount, c: crit, sh: absorbed, x: kind || 'atk'
    });
    // 反擊：受到直接攻擊時反射一部分傷害
    if (target.counter > 0 && attacker && attacker.alive && kind !== 'counter' && kind !== 'dot') {
      const reflect = Math.max(1, Math.round(amount * target.counter));
      damage(attacker, reflect, target, 'counter', 0);
    }
    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      push({ t: Math.round(t * 100) / 100, k: 'die', a: target.uid });
    }
    return remaining;
  }

  function heal(target, amount, source) {
    if (!target.alive) return;
    const before = target.hp;
    target.hp = Math.min(target.maxHp, target.hp + amount);
    const real = Math.round(target.hp - before);
    if (real > 0) push({ t: Math.round(t * 100) / 100, k: 'heal', a: source ? source.uid : null, b: target.uid, d: real });
  }

  function attack(attacker, mult = 1, opts = {}) {
    const enemies = aliveEnemies(attacker.side);
    if (!enemies.length) return null;
    const target = pickTarget(enemies, rng);
    const { dmg, crit } = computeDamage(attacker, target, mult, opts);
    const dealt = damage(target, dmg, attacker, opts.kind || 'atk', crit);
    attacker.energy = Math.min(100, attacker.energy + 10);
    if (attacker.lifesteal > 0) heal(attacker, dealt * attacker.lifesteal, attacker);
    return { target, dealt };
  }

  function castUlt(f, side) {
    if (!f.alive || f.energy < 100) return;
    f.energy = 0;
    const power = 1 + f.ultPower;
    const ultType = UNIT_MAP[f.unitId]?.ult || f.ult || 'blast';
    push({ t: Math.round(t * 100) / 100, k: 'ult', a: f.uid, x: ultType });
    const enemies = aliveEnemies(side);
    const allies = all.filter((x) => x.side === side && x.alive);
    switch (ultType) {
      case 'blast': {
        if (!enemies.length) break;
        const t1 = pickTarget(enemies, rng);
        const others = enemies.filter((e) => e.uid !== t1.uid);
        const t2 = others.length ? pick(rng, others) : null;
        for (const target of [t1, t2].filter(Boolean)) {
          const { dmg } = computeDamage(f, target, 2.1 * power, { kind: 'ult' });
          damage(target, dmg, f, 'ult');
        }
        break;
      }
      case 'aoe': {
        for (const target of enemies) {
          const { dmg } = computeDamage(f, target, 1.15 * power, { kind: 'ult' });
          damage(target, dmg, f, 'ult');
        }
        break;
      }
      case 'heal': {
        const lowest = allies.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (lowest) heal(lowest, f.atk * 2.2 * power, f);
        for (const ally of allies) if (ally !== lowest) heal(ally, f.atk * 0.6 * power, f);
        break;
      }
      case 'shield': {
        for (const ally of allies) {
          const add = Math.round(f.atk * 1.1 * power);
          ally.shield += add;
          push({ t: Math.round(t * 100) / 100, k: 'shield', a: f.uid, b: ally.uid, d: add });
        }
        break;
      }
      case 'buff': {
        for (const ally of allies) {
          ally.buffAtk = Math.max(ally.buffAtk, 1.25);
          ally.buffUntil = t + 6;
        }
        push({ t: Math.round(t * 100) / 100, k: 'buff', a: f.uid });
        break;
      }
      case 'strike': {
        for (let i = 0; i < 3 && enemies.length; i++) {
          const target = pick(rng, aliveEnemies(side));
          if (!target) break;
          const { dmg } = computeDamage(f, target, 0.9 * power, { kind: 'ult' });
          damage(target, dmg, f, 'ult');
        }
        break;
      }
      case 'drain': {
        const target = pickTarget(enemies, rng);
        if (!target) break;
        const { dmg } = computeDamage(f, target, 1.8 * power, { kind: 'ult' });
        const dealt = damage(target, dmg, f, 'ult');
        heal(f, dealt * 0.5, f);
        break;
      }
      default: {
        for (const target of enemies) {
          const { dmg } = computeDamage(f, target, 1.0 * power, { kind: 'ult' });
          damage(target, dmg, f, 'ult');
        }
      }
    }
  }

  function castSkill(f, side) {
    if (!f.alive) return;
    const def = UNIT_MAP[f.unitId] || {};
    const type = def.skillType || f.skillType || 'blast';
    f.energy = Math.min(100, f.energy + 10);
    const enemies = aliveEnemies(side);
    const allies = all.filter((x) => x.side === side && x.alive);
    if (!enemies.length || !allies.length) return;
    push({ t: Math.round(t * 100) / 100, k: 'skill', a: f.uid, x: type, n: def.skillName || '戰技' });
    switch (type) {
      case 'heal': {
        const lowest = allies.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (lowest) heal(lowest, f.atk * 1.6, f);
        for (const ally of allies) if (ally !== lowest) heal(ally, f.atk * 0.45, f);
        break;
      }
      case 'shield': {
        for (const ally of allies) {
          const add = Math.round(f.atk * 0.8);
          ally.shield += add;
          push({ t: Math.round(t * 100) / 100, k: 'shield', a: f.uid, b: ally.uid, d: add });
        }
        break;
      }
      case 'aoe': {
        for (const target of enemies) {
          const { dmg } = computeDamage(f, target, 0.8, { kind: 'skill' });
          damage(target, dmg, f, 'skill');
        }
        break;
      }
      case 'strike': {
        for (let i = 0; i < 3 && enemies.length; i++) {
          const target = pick(rng, aliveEnemies(side));
          if (!target) break;
          const { dmg } = computeDamage(f, target, 0.55, { kind: 'skill' });
          damage(target, dmg, f, 'skill');
        }
        break;
      }
      case 'buff': {
        for (const ally of allies) {
          ally.buffAtk = Math.max(ally.buffAtk, 1.15);
          ally.buffUntil = t + 5;
        }
        push({ t: Math.round(t * 100) / 100, k: 'buff', a: f.uid });
        break;
      }
      case 'blast':
      default: {
        const t1 = pickTarget(enemies, rng);
        if (t1) {
          const { dmg } = computeDamage(f, t1, 0.9, { kind: 'skill' });
          damage(t1, dmg, f, 'skill');
        }
        const other = aliveEnemies(side).find((e) => !t1 || e.uid !== t1.uid);
        if (other) {
          const { dmg } = computeDamage(f, other, 0.45, { kind: 'skill' });
          damage(other, dmg, f, 'skill');
        }
      }
    }
  }

  function castBeast(side, tier) {
    const enemies = aliveEnemies(side);
    if (!enemies.length) return;
    const allies = all.filter((f) => f.side === side && f.alive);
    if (!allies.length) return;
    const avgAtk = allies.reduce((s, f) => s + f.atk, 0) / allies.length;
    const hits = Math.min(4, 1 + tier);
    const power = 0.3 + 0.12 * tier;
    const source = allies[0];
    for (let i = 0; i < hits; i++) {
      const target = pick(rng, aliveEnemies(side));
      if (!target) break;
      const dmg = Math.max(1, Math.round(avgAtk * power));
      damage(target, dmg, source, 'beast');
    }
  }

  function castXianzhou(side, tier) {
    const enemies = aliveEnemies(side);
    if (!enemies.length) return;
    const allies = all.filter((f) => f.side === side && f.alive);
    if (!allies.length) return;
    const avgAtk = allies.reduce((s, f) => s + f.atk, 0) / allies.length;
    const hits = Math.min(5, 1 + tier);
    const power = 0.35 + 0.15 * tier;
    const source = allies[0];
    push({ t: Math.round(t * 100) / 100, k: 'bolt', a: source.uid, n: hits });
    for (let i = 0; i < hits; i++) {
      const target = pick(rng, aliveEnemies(side));
      if (!target) break;
      const dmg = Math.max(1, Math.round(avgAtk * power));
      damage(target, dmg, source, 'bolt');
    }
  }

  while (t < MAX_T && !ended) {
    t += DT;
    // 每秒結算：回復、中毒
    if (t >= nextRegen) {
      nextRegen += 1;
      for (const f of all) {
        if (!f.alive) continue;
        const regen = Math.round(f.maxHp * f.regen);
        if (regen > 0) heal(f, regen, f);
      }
      // 虛無中毒（由擁有虛無羈絆的一方施加給敵方）
      const poisonA = traitsA.find((x) => x.id === 'dot')?.tier || 0;
      const poisonB = traitsB.find((x) => x.id === 'dot')?.tier || 0;
      const poisonTick = (team, tier) => {
        for (const f of team) {
          if (!f.alive) continue;
          const dmg = Math.max(1, Math.round(f.maxHp * (0.005 + 0.005 * tier)));
          f.hp -= dmg;
          f.energy = Math.min(100, f.energy + 3);
          push({ t: Math.round(t * 100) / 100, k: 'hit', a: null, b: f.uid, d: dmg, c: 0, sh: 0, x: 'dot' });
        }
      };
      if (poisonA) poisonTick(B, poisonA);
      if (poisonB) poisonTick(A, poisonB);
      for (const f of [...A, ...B]) {
        if (f.alive && f.hp <= 0) {
          f.hp = 0; f.alive = false;
          push({ t: Math.round(t * 100) / 100, k: 'die', a: f.uid });
        }
      }
      if (poisonA || poisonB) push({ t: Math.round(t * 100) / 100, k: 'dot' });
    }

    // 仙舟神君
    if (t >= nextXianzhou) {
      const tierA = traitsA.find((x) => x.id === 'cloudfive')?.tier || 0;
      const tierB = traitsB.find((x) => x.id === 'cloudfive')?.tier || 0;
      if (tierA) castXianzhou('A', tierA);
      if (tierB) castXianzhou('B', tierB);
      nextXianzhou += Math.max(2.4, 3.6 - Math.max(tierA, tierB) * 0.2);
    }

    // 普攻
    for (const f of all) {
      if (!f.alive) continue;
      f.atkTimer -= DT;
      if (f.atkTimer > 0) continue;
      f.atkTimer += 1 / Math.max(0.2, f.spd);
      const res = attack(f);
      if (!res) continue;
      f.atkCount += 1;
      // 毀滅濺射
      if (f.splash > 0) {
        const enemies = aliveEnemies(f.side);
        if (enemies.length) {
          const splashTarget = pick(rng, enemies);
          const splashDmg = Math.max(1, Math.round(res.dealt * f.splash));
          damage(splashTarget, splashDmg, f, 'splash');
        }
      }
      // 歡愉追加
      if (f.followChance > 0 && rng() < f.followChance) {
        const enemies = aliveEnemies(f.side);
        if (enemies.length) {
          const target = pick(rng, enemies);
          const { dmg } = computeDamage(f, target, f.followMult, { kind: 'follow' });
          damage(target, dmg, f, 'follow');
        }
      }
      // 智識每 5 次攻擊
      if (f.eruditionTier && f.atkCount % 5 === 0) {
        const enemies = aliveEnemies(f.side);
        if (enemies.length) {
          push({ t: Math.round(t * 100) / 100, k: 'erudition', a: f.uid });
          for (const target of enemies) {
            const power = f.eruditionTier >= 2 ? 1.5 + (f.eruditionTier - 2) * 0.25 : 0.9;
            const { dmg } = computeDamage(f, target, power, { kind: 'erudition' });
            damage(target, dmg, f, 'erudition');
          }
        }
      }
      // 戰技：每 3 次普攻施放一次角色戰技
      if (f.atkCount % 3 === 0 && f.alive) castSkill(f, f.side);
      // 終結技
      if (f.energy >= 100 && f.alive) castUlt(f, f.side);
    }

    // 勝負判定
    const aAlive = A.some((f) => f.alive);
    const bAlive = B.some((f) => f.alive);
    if (!aAlive || !bAlive) {
      ended = true;
      winner = !aAlive && !bAlive ? 'draw' : !bAlive ? 'A' : 'B';
    }
  }

  if (!ended) {
    const aHp = A.filter((f) => f.alive).reduce((s, f) => s + f.hp, 0);
    const bHp = B.filter((f) => f.alive).reduce((s, f) => s + f.hp, 0);
    const aAlive = A.filter((f) => f.alive).length;
    const bAlive = B.filter((f) => f.alive).length;
    if (aHp === bHp) {
      if (aAlive === bAlive) winner = 'draw';
      else winner = aAlive > bAlive ? 'A' : 'B';
    } else {
      winner = aHp > bHp ? 'A' : 'B';
    }
  }

  push({ t: Math.round(t * 100) / 100, k: 'end', w: winner });
  const survivors = (winner === 'A' ? A : winner === 'B' ? B : []).filter((f) => f.alive)
    .map((f) => ({ uid: f.uid, unitId: f.unitId, star: f.star, hp: Math.round(f.hp), maxHp: f.maxHp }));
  const result = {
    winner,
    aHp: Math.round(A.filter((f) => f.alive).reduce((s, f) => s + f.hp, 0)),
    bHp: Math.round(B.filter((f) => f.alive).reduce((s, f) => s + f.hp, 0)),
    aAlive: A.filter((f) => f.alive).length,
    bAlive: B.filter((f) => f.alive).length,
    survivors,
    duration: Math.round(t * 10) / 10,
    timeout: !ended
  };

  return {
    seed,
    start: startSnapshot,
    events,
    result
  };
}

// ────────────────────────────── PvE 獎勵關卡 ──────────────────────────────
// 獎勵關卡刻意偏簡單：星級低、數量少、整體再降 10～20% 體質。
const PVE_PLANS = {
  1: [['march7th', 1]],
  2: [['natasha', 1], ['bailu', 1]],
  6: [['yunli', 1], ['lingsha', 1], ['jiaoqiu', 1]],
  10: [['hanya', 1], ['feixiao', 1], ['serval', 1], ['huohuo', 1]],
  14: [['jingliu', 1], ['luocha', 1], ['fengjin', 1], ['hanya', 1], ['yunli', 1]],
  18: [['jingliu', 2], ['acheron', 1], ['luocha', 1], ['robin', 1], ['firefly', 1], ['clara', 1]]
};

export function pvePlanFor(round) {
  const keys = Object.keys(PVE_PLANS).map(Number).sort((a, b) => a - b);
  let key = keys[0];
  for (const k of keys) if (round >= k) key = k;
  return PVE_PLANS[key] || PVE_PLANS[1];
}

export function buildPveWave(round) {
  const plan = pvePlanFor(round);
  const wave = createPlayer('pve', `壞賬清算體・Lv.${round}`);
  wave.id = 'pve';
  wave.level = 9;
  wave.pveScale = round <= 2 ? 0.72 : round <= 10 ? 0.82 : 0.9;
  const front = [];
  const back = [];
  plan.forEach(([unitId, star], i) => {
    const def = UNIT_MAP[unitId];
    if (!def) return;
    const unit = { uid: `pve-${i}`, unitId, star, items: [] };
    (def.pos === 'front' ? front : back).push(unit);
  });
  const startCol = (n) => Math.max(0, 3 - Math.floor(n / 2));
  front.forEach((unit, i) => { wave.board[startCol(front.length) + i] = unit; });
  back.forEach((unit, i) => { wave.board[GAME.boardCols + startCol(back.length) + i] = unit; });
  return wave;
}

export function pveView(round) {
  const wave = buildPveWave(round);
  return {
    round,
    name: wave.name,
    units: wave.board.map((u, slot) => u ? {
      uid: u.uid, unitId: u.unitId, star: u.star, slot,
      name: UNIT_MAP[u.unitId]?.name || u.unitId,
      emoji: UNIT_MAP[u.unitId]?.emoji || '❔',
      cost: UNIT_MAP[u.unitId]?.cost || 1
    } : null).filter(Boolean)
  };
}

export function pveReward(round, hp, won) {
  const base = won ? 6 + Math.floor(round / 2) : 4;
  const comeback = hp < 30 ? 4 : hp < 50 ? 3 : 0;
  return {
    gold: base + comeback,
    xp: won ? 3 : 2,
    // 低血量挑戰失敗也給裝備，避免落後者完全沒有翻盤手段
    item: won || hp < 30 ? 1 : 0,
    comeback
  };
}

export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export { ITEM_LIST, EMBLEM_LIST, TRAITS, UNITS };
