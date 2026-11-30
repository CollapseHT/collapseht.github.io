// 星穹貨幣戰爭・連線對弈 — 共用遊戲資料
// 角色 / 羈絆 / 裝備 / 經濟常數。伺服器與前端共用同一份定義。
// 本作是粉絲創作，非官方遊戲；角色名稱與世界觀屬於米哈遊。
import { KITS } from './kits.js';
import { CW_KITS } from './cw-kits.js';

export const GAME = {
  version: '2.0.0',
  startHp: 100,
  startGold: 8,
  startLevel: 3,
  maxLevel: 9,
  minPlayers: 2,
  maxPlayers: 8,
  shopSize: 5,
  benchSize: 9,
  boardRows: 2,
  boardCols: 7,
  rerollCost: 2,
  xpBuyCost: 4,
  xpBuyAmount: 4,
  xpPerRound: 2,
  prepMs: 45000,
  startMs: 4000,
  combatMaxMs: 26000,
  resultMs: 5000,
  maxRounds: 24,
  itemRounds: [3, 6, 9, 12, 15, 18],
  itemSlots: 2,
  interestCap: 5,
  boardSize: 14,
  pveRounds: [1, 2, 6, 10, 14, 18]
};

// 升到下一級所需經驗（索引 = 目前等級）
export const XP_TO_NEXT = { 3: 6, 4: 10, 5: 20, 6: 36, 7: 56, 8: 80, 9: 0 };

// 各等級商店費用機率（1~5 費，總和 100）
export const SHOP_ODDS = {
  3: [70, 30, 0, 0, 0],
  4: [55, 35, 10, 0, 0],
  5: [45, 35, 18, 2, 0],
  6: [35, 35, 25, 5, 0],
  7: [22, 35, 30, 12, 1],
  8: [15, 25, 35, 20, 5],
  9: [10, 15, 30, 30, 15]
};

// 每個費用角色的共用牌池數量
export const POOL_SIZE = { 1: 22, 2: 18, 3: 15, 4: 12, 5: 8, 7: 1 };

// 升星倍率（星級 1→2→3）
export const STAR_MULT = { hp: 1.8, atk: 1.8, def: 1.4 };
export const SELL_MULT = [0, 1, 3, 9];

export const ELEMENTS = {
  physical: { name: '物理', color: '#e8e4f2' },
  fire: { name: '火', color: '#ff8a5b' },
  ice: { name: '冰', color: '#7fdcff' },
  lightning: { name: '雷', color: '#c49bff' },
  wind: { name: '風', color: '#7ef0c0' },
  quantum: { name: '量子', color: '#8f8bff' },
  imaginary: { name: '虛數', color: '#ffd76a' }
};

export const COST_COLOR = {
  1: '#b9c3d6',
  2: '#6fdc8c',
  3: '#64b5ff',
  4: '#c08bff',
  5: '#ffc14d',
  7: '#ff6b9d'
};

export const COST_NAME = { 1: '白', 2: '綠', 3: '藍', 4: '紫', 5: '金', 7: '神話' };

export const TRAITS = {
  express: {
    name: '星穹列車',
    icon: '🚄',
    color: '#7fd7ff',
    thresholds: [3, 5],
    desc: ['全隊生命 +12%', '全隊生命 +25%，終結技傷害 +20%']
  },
  belobog: {
    name: '貝洛伯格',
    icon: '❄️',
    color: '#8fd8ff',
    thresholds: [3, 5],
    desc: ['全隊防禦 +25%，開場護盾 8%', '全隊防禦 +50%，開場護盾 15%']
  },
  xianzhou: {
    name: '仙舟',
    icon: '⚡',
    color: '#c49bff',
    thresholds: [3, 5],
    desc: ['神君每 3.5 秒攻擊 2 名敵人', '神君每 3.2 秒攻擊 3 名敵人，傷害提高']
  },
  hunter: {
    name: '星核獵手',
    icon: '🎯',
    color: '#ff7f9e',
    thresholds: [2, 4],
    desc: ['全隊暴擊率 +20%，暴擊傷害 +20%', '全隊暴擊率 +35%，暴擊傷害 +45%']
  },
  ranger: {
    name: '巡海遊俠',
    icon: '🏴‍☠️',
    color: '#7ef0c0',
    thresholds: [2, 4],
    desc: ['全隊攻擊速度 +15%', '全隊攻擊速度 +30%']
  },
  break: {
    name: '擊破',
    icon: '💥',
    color: '#ffb45b',
    thresholds: [2, 4],
    desc: ['無視 20% 防禦，對半血以下敵人 +15% 傷害', '無視 40% 防禦，對半血以下敵人 +30% 傷害']
  },
  harmony: {
    name: '同諧',
    icon: '🎵',
    color: '#ffd76a',
    thresholds: [2, 3],
    desc: ['全隊攻擊力 +12%', '全隊攻擊力 +25%']
  },
  abundance: {
    name: '豐饒',
    icon: '🌿',
    color: '#7ef0a0',
    thresholds: [2, 3],
    desc: ['全隊每秒回復 1.5% 生命', '全隊每秒回復 3% 生命']
  },
  preservation: {
    name: '存護',
    icon: '🛡️',
    color: '#9ec7ff',
    thresholds: [2, 3],
    desc: ['開場獲得 10% 生命護盾', '開場獲得 18% 生命護盾']
  },
  nihility: {
    name: '虛無',
    icon: '🌀',
    color: '#b18cff',
    thresholds: [2, 3],
    desc: ['敵方防禦 -15%，每秒流失 1% 生命', '敵方防禦 -30%，每秒流失 2% 生命']
  },
  destruction: {
    name: '毀滅',
    icon: '🔥',
    color: '#ff8a5b',
    thresholds: [2, 3],
    desc: ['普攻濺射 25% 傷害', '普攻濺射 40% 傷害']
  },
  elation: {
    name: '歡愉',
    icon: '🎭',
    color: '#ff9ed2',
    thresholds: [2],
    desc: ['攻擊時 30% 機率追加一次 60% 傷害']
  },
  erudition: {
    name: '智識',
    icon: '📚',
    color: '#8f8bff',
    thresholds: [2],
    desc: ['每第 5 次攻擊對全體造成 90% 攻擊力傷害']
  }
};

// 羈絆校正：分成「陣營」與「流派」，並把角色放回正確的陣營／命途。
// 舊資料的角色羈絆有許多錯配（例如希兒被放進星核獵手、馭空被放進星穹列車），這裡統一覆蓋。
Object.assign(TRAITS, {
  express: {
    name: '星穹列車', icon: '🚄', color: '#7fd7ff', group: 'faction',
    thresholds: [2, 3],
    desc: ['全隊生命 +12%，終結技傷害 +10%', '全隊生命 +25%，終結技傷害 +20%']
  },
  belobog: {
    name: '貝洛伯格', icon: '❄️', color: '#8fd8ff', group: 'faction',
    thresholds: [3, 5],
    desc: ['全隊防禦 +25%，開場護盾 8%', '全隊防禦 +50%，開場護盾 15%']
  },
  xianzhou: {
    name: '仙舟', icon: '⚡', color: '#c49bff', group: 'faction',
    thresholds: [3, 5],
    desc: ['神君每 3.5 秒攻擊 2 名敵人', '神君每 3.2 秒攻擊 3 名敵人，傷害提高']
  },
  hunter: {
    name: '星核獵手', icon: '🎯', color: '#ff7f9e', group: 'faction',
    thresholds: [2, 3],
    desc: ['全隊攻擊力 +12%', '全隊攻擊力 +22%']
  },
  ranger: {
    name: '巡海遊俠', icon: '🏴‍☠️', color: '#7ef0c0', group: 'faction',
    thresholds: [2, 3],
    desc: ['全隊攻擊速度 +15%', '全隊攻擊速度 +30%']
  },
  ipc: {
    name: '星際和平公司', icon: '🏢', color: '#ffd76a', group: 'faction',
    thresholds: [2, 3],
    desc: ['全隊攻擊力 +10%，暴擊傷害 +10%', '全隊攻擊力 +18%，暴擊傷害 +20%']
  },
  space: {
    name: '太空站', icon: '🛰️', color: '#7fdcff', group: 'faction',
    thresholds: [2],
    desc: ['全隊開場能量 +30']
  },
  genius: {
    name: '天才俱樂部', icon: '🧠', color: '#c49bff', group: 'faction',
    thresholds: [2],
    desc: ['全隊終結技傷害 +25%']
  },
  penacony: {
    name: '匹諾康尼', icon: '🎠', color: '#ff9ed2', group: 'faction',
    thresholds: [2],
    desc: ['全隊攻擊力 +15%，開場能量 +20']
  },
  masked: {
    name: '假面愚者', icon: '🎭', color: '#ff9ed2', group: 'faction',
    thresholds: [2],
    desc: ['攻擊時 35% 機率追加一次 70% 傷害']
  },
  hunt: {
    name: '巡獵', icon: '🏹', color: '#8fd8ff', group: 'path',
    thresholds: [2, 4],
    desc: ['全隊暴擊率 +20%，暴擊傷害 +20%', '全隊暴擊率 +35%，暴擊傷害 +45%']
  },
  break: {
    name: '擊破', icon: '💥', color: '#ffb45b', group: 'path',
    thresholds: [2, 3],
    desc: ['無視 20% 防禦，對半血以下敵人 +15% 傷害', '無視 40% 防禦，對半血以下敵人 +30% 傷害']
  },
  harmony: {
    name: '同諧', icon: '🎵', color: '#ffd76a', group: 'path',
    thresholds: [2, 4],
    desc: ['全隊攻擊力 +12%', '全隊攻擊力 +25%']
  },
  abundance: {
    name: '豐饒', icon: '🌿', color: '#7ef0a0', group: 'path',
    thresholds: [2, 3],
    desc: ['全隊每秒回復 1.5% 生命', '全隊每秒回復 3% 生命']
  },
  preservation: {
    name: '存護', icon: '🛡️', color: '#9ec7ff', group: 'path',
    thresholds: [2, 3],
    desc: ['開場獲得 10% 生命護盾', '開場獲得 18% 生命護盾']
  },
  nihility: {
    name: '虛無', icon: '🌀', color: '#b18cff', group: 'path',
    thresholds: [2, 4],
    desc: ['敵方防禦 -15%，每秒流失 1% 生命', '敵方防禦 -30%，每秒流失 2% 生命']
  },
  destruction: {
    name: '毀滅', icon: '🔥', color: '#ff8a5b', group: 'path',
    thresholds: [2, 3],
    desc: ['普攻濺射 25% 傷害', '普攻濺射 40% 傷害']
  },
  erudition: {
    name: '智識', icon: '📚', color: '#8f8bff', group: 'path',
    thresholds: [2, 4],
    desc: ['每第 5 次攻擊對全體造成 90% 攻擊力傷害', '每第 5 次攻擊對全體造成 150% 攻擊力傷害']
  }
});
delete TRAITS.elation;

// 每個角色：cost 費用、traits 羈絆、element 屬性、pos 建議站位、stats 一星數值、ult 終結技型態
const LEGACY_UNITS = [
  // ── 1 費 ─────────────────────────────────────────────
  {
    id: 'march7th', name: '三月七', title: '星穹列車・禦寒衛士', cost: 1,
    traits: ['preservation', 'express'], element: 'ice', emoji: '🛡️', pos: 'front',
    stats: { hp: 660, atk: 50, def: 48, spd: 0.70 },
    ult: 'shield', ultName: '冰刻箭雨', skill: '為全隊附上冰晶護盾，吸收傷害。'
  },
  {
    id: 'danheng', name: '丹恆', title: '星穹列車・冷面槍手', cost: 1,
    traits: ['destruction', 'express'], element: 'wind', emoji: '🐉', pos: 'front',
    stats: { hp: 600, atk: 62, def: 30, spd: 0.80 },
    ult: 'blast', ultName: '雲雷破', skill: '凝聚風雷，對單體與另一名敵人造成重擊。'
  },
  {
    id: 'hook', name: '虎克', title: '地火・孩子王', cost: 1,
    traits: ['destruction', 'belobog'], element: 'fire', emoji: '🔥', pos: 'front',
    stats: { hp: 620, atk: 65, def: 26, spd: 0.78 },
    ult: 'aoe', ultName: '好戲開場！', skill: '引爆全場，對所有敵人造成火焰傷害。'
  },
  {
    id: 'natasha', name: '娜塔莎', title: '地火・醫生', cost: 1,
    traits: ['abundance', 'belobog'], element: 'physical', emoji: '🩺', pos: 'back',
    stats: { hp: 580, atk: 46, def: 32, spd: 0.75 },
    ult: 'heal', ultName: '愛與療癒', skill: '治療生命最低的隊友，並小幅治療全隊。'
  },
  {
    id: 'pela', name: '佩拉', title: '銀鬃鐵衛・情報官', cost: 1,
    traits: ['nihility', 'belobog'], element: 'ice', emoji: '📋', pos: 'back',
    stats: { hp: 560, atk: 52, def: 28, spd: 0.82 },
    ult: 'aoe', ultName: '情報封鎖', skill: '以冰彈轟炸敵陣，全體受傷。'
  },
  {
    id: 'asta', name: '艾絲妲', title: '星穹列車・領航員', cost: 1,
    traits: ['harmony', 'express'], element: 'fire', emoji: '✨', pos: 'back',
    stats: { hp: 600, atk: 48, def: 30, spd: 0.85 },
    ult: 'buff', ultName: '星幕華彩', skill: '點亮星幕，全隊攻擊力大幅提升。'
  },
  {
    id: 'tingyun', name: '停雲', title: '仙舟羅浮・商會代表', cost: 1,
    traits: ['harmony', 'xianzhou'], element: 'lightning', emoji: '🦊', pos: 'back',
    stats: { hp: 570, atk: 50, def: 26, spd: 0.88 },
    ult: 'buff', ultName: '雷雲聚勢', skill: '引雷入陣，全隊攻擊力提升。'
  },
  {
    id: 'sushang', name: '素裳', title: '雲騎軍・新兵', cost: 1,
    traits: ['break', 'xianzhou'], element: 'physical', emoji: '🗡️', pos: 'front',
    stats: { hp: 610, atk: 60, def: 24, spd: 0.80 },
    ult: 'blast', ultName: '雲騎破陣', skill: '雲騎劍法，對兩名敵人造成擊破傷害。'
  },

  // ── 2 費 ─────────────────────────────────────────────
  {
    id: 'seele', name: '希兒', title: '地火・蝴蝶', cost: 2,
    traits: ['hunter', 'ranger'], element: 'quantum', emoji: '🦋', pos: 'front',
    stats: { hp: 680, atk: 72, def: 28, spd: 0.95 },
    ult: 'drain', ultName: '亂蝶', skill: '瞬身突刺，重創目標並回復自身生命。'
  },
  {
    id: 'guinaifen', name: '桂乃芬', title: '仙舟羅浮・街頭藝人', cost: 2,
    traits: ['nihility', 'xianzhou'], element: 'fire', emoji: '🧨', pos: 'back',
    stats: { hp: 650, atk: 66, def: 30, spd: 0.82 },
    ult: 'aoe', ultName: '熱烈歡迎', skill: '煙火齊放，全體敵人受到火焰傷害。'
  },
  {
    id: 'qingque', name: '青雀', title: '太卜司・占卜師', cost: 2,
    traits: ['erudition', 'xianzhou'], element: 'quantum', emoji: '🀄', pos: 'back',
    stats: { hp: 640, atk: 70, def: 26, spd: 0.84 },
    ult: 'aoe', ultName: '四幺暗刻', skill: '牌局成立，對全體敵人造成量子傷害。'
  },
  {
    id: 'sampo', name: '桑博', title: '假面愚者・商人', cost: 2,
    traits: ['elation', 'belobog'], element: 'wind', emoji: '🎭', pos: 'back',
    stats: { hp: 660, atk: 64, def: 32, spd: 0.86 },
    ult: 'aoe', ultName: '有啥賣啥', skill: '丟出所有存貨，對全體敵人造成風傷害。'
  },
  {
    id: 'xueyi', name: '雪衣', title: '十王司・判官', cost: 2,
    traits: ['break', 'belobog'], element: 'quantum', emoji: '⚙️', pos: 'front',
    stats: { hp: 700, atk: 74, def: 30, spd: 0.78 },
    ult: 'blast', ultName: '破魔', skill: '索命鐵鏈，對兩名敵人造成擊破傷害。'
  },
  {
    id: 'yukong', name: '馭空', title: '仙舟羅浮・天舶司', cost: 2,
    traits: ['harmony', 'xianzhou'], element: 'imaginary', emoji: '🏹', pos: 'back',
    stats: { hp: 640, atk: 62, def: 28, spd: 0.90 },
    ult: 'buff', ultName: '拉弓滿弦', skill: '號令全隊，攻擊力提升。'
  },

  // ── 3 費 ─────────────────────────────────────────────
  {
    id: 'yanqing', name: '彥卿', title: '雲騎軍・劍首', cost: 3,
    traits: ['hunter', 'xianzhou'], element: 'ice', emoji: '⚔️', pos: 'front',
    stats: { hp: 780, atk: 88, def: 36, spd: 0.92 },
    ult: 'blast', ultName: '萬劍歸一', skill: '萬劍齊發，對兩名敵人造成冰霜重擊。'
  },
  {
    id: 'luocha', name: '羅剎', title: '化外行商・棺槨', cost: 3,
    traits: ['abundance', 'xianzhou'], element: 'imaginary', emoji: '⚰️', pos: 'back',
    stats: { hp: 760, atk: 72, def: 34, spd: 0.85 },
    ult: 'heal', ultName: '榮枯一瞬', skill: '綻放生機，大量治療生命最低的隊友。'
  },
  {
    id: 'kafka', name: '卡芙卡', title: '星核獵手・命運', cost: 3,
    traits: ['nihility', 'hunter'], element: 'lightning', emoji: '🕷️', pos: 'back',
    stats: { hp: 740, atk: 84, def: 32, spd: 0.88 },
    ult: 'aoe', ultName: '月光摩利', skill: '雷網展開，對全體敵人造成持續傷害。'
  },
  {
    id: 'silverwolf', name: '銀狼', title: '星核獵手・駭客', cost: 3,
    traits: ['hunter', 'ranger'], element: 'quantum', emoji: '🐺', pos: 'back',
    stats: { hp: 760, atk: 82, def: 30, spd: 0.95 },
    ult: 'blast', ultName: '帳號封禁', skill: '植入病毒，對兩名敵人造成量子重擊。'
  },
  {
    id: 'clara', name: '克拉拉', title: '地火・守護者', cost: 3,
    traits: ['destruction', 'belobog'], element: 'physical', emoji: '🤖', pos: 'front',
    stats: { hp: 880, atk: 80, def: 48, spd: 0.72 },
    ult: 'shield', ultName: '因為我弱', skill: '呼喚史瓦羅，為全隊張開護盾。'
  },
  {
    id: 'huohuo', name: '藿藿', title: '十王司・見習判官', cost: 3,
    traits: ['abundance', 'xianzhou'], element: 'wind', emoji: '🧧', pos: 'back',
    stats: { hp: 720, atk: 66, def: 30, spd: 0.92 },
    ult: 'heal', ultName: '尾巴大爺', skill: '驅邪祈福，治療全隊並解除恐懼。'
  },
  {
    id: 'boothill', name: '波提歐', title: '巡海遊俠・牛仔', cost: 3,
    traits: ['ranger', 'break'], element: 'physical', emoji: '🤠', pos: 'front',
    stats: { hp: 800, atk: 90, def: 30, spd: 0.90 },
    ult: 'blast', ultName: '一槍一個', skill: '拔出左輪，對兩名敵人造成擊破重擊。'
  },

  // ── 4 費 ─────────────────────────────────────────────
  {
    id: 'acheron', name: '黃泉', title: '巡海遊俠・無', cost: 4,
    traits: ['nihility', 'hunter'], element: 'lightning', emoji: '🌸', pos: 'front',
    stats: { hp: 950, atk: 118, def: 40, spd: 0.88 },
    ult: 'blast', ultName: '殘夢', skill: '一刀兩斷，對兩名敵人造成毀滅性的雷傷害。'
  },
  {
    id: 'sparkle', name: '花火', title: '假面愚者・導演', cost: 4,
    traits: ['elation', 'harmony'], element: 'quantum', emoji: '🎪', pos: 'back',
    stats: { hp: 900, atk: 95, def: 34, spd: 1.0 },
    ult: 'buff', ultName: '假面遊戲', skill: '上演一場鬧劇，全隊攻擊力大幅提升。'
  },
  {
    id: 'firefly', name: '流螢', title: '星核獵手・螢火', cost: 4,
    traits: ['break', 'hunter'], element: 'fire', emoji: '🦋', pos: 'front',
    stats: { hp: 980, atk: 108, def: 38, spd: 0.92 },
    ult: 'blast', ultName: '完全燃燒', skill: '點燃生命，對兩名敵人造成高額擊破傷害。'
  },
  {
    id: 'aventurine', name: '砂金', title: '戰略投資部・總監', cost: 4,
    traits: ['preservation', 'express'], element: 'imaginary', emoji: '🎲', pos: 'front',
    stats: { hp: 1050, atk: 90, def: 56, spd: 0.80 },
    ult: 'shield', ultName: '賭上一切', skill: '擲出籌碼，為全隊附上厚實的護盾。'
  },
  {
    id: 'jingliu', name: '鏡流', title: '雲騎軍・劍首', cost: 4,
    traits: ['destruction', 'xianzhou'], element: 'ice', emoji: '🌙', pos: 'front',
    stats: { hp: 940, atk: 120, def: 34, spd: 0.95 },
    ult: 'aoe', ultName: '月光', skill: '月華傾瀉，對全體敵人造成寒冰傷害。'
  },
  {
    id: 'ruanmei', name: '阮・梅', title: '天才俱樂部・學者', cost: 4,
    traits: ['erudition', 'express'], element: 'ice', emoji: '🎻', pos: 'back',
    stats: { hp: 880, atk: 100, def: 32, spd: 0.90 },
    ult: 'buff', ultName: '生死寂滅', skill: '撥動琴弦，全隊攻擊力大幅提升。'
  },

  // ── 5 費 ─────────────────────────────────────────────
  {
    id: 'jade', name: '翡翠', title: '戰略投資部・主管', cost: 5,
    traits: ['preservation', 'express'], element: 'quantum', emoji: '💎', pos: 'back',
    stats: { hp: 1150, atk: 125, def: 50, spd: 0.85 },
    ult: 'shield', ultName: '典當未來', skill: '以未來為抵押，為全隊附上巨額護盾。'
  },
  {
    id: 'topaz', name: '托帕', title: '戰略投資部・專員', cost: 5,
    traits: ['hunter', 'ranger'], element: 'fire', emoji: '🐷', pos: 'back',
    stats: { hp: 1100, atk: 140, def: 36, spd: 0.95 },
    ult: 'strike', ultName: '帳帳出擊', skill: '帳帳連環衝撞，隨機對敵人造成三次重擊。'
  },
  {
    id: 'robin', name: '知更鳥', title: '匹諾康尼・歌者', cost: 5,
    traits: ['harmony', 'express'], element: 'physical', emoji: '🎶', pos: 'back',
    stats: { hp: 1080, atk: 115, def: 32, spd: 0.92 },
    ult: 'heal', ultName: '共鳴', skill: '歌聲迴盪，大幅治療全隊。'
  },
  {
    id: 'rappa', name: '亂破', title: '巡海遊俠・忍者', cost: 5,
    traits: ['ranger', 'break'], element: 'imaginary', emoji: '🥁', pos: 'front',
    stats: { hp: 1200, atk: 130, def: 40, spd: 0.90 },
    ult: 'aoe', ultName: '忍法・亂破', skill: '忍法捲起風暴，對全體敵人造成擊破傷害。'
  },

  // ── 校正後補齊的陣營角色 ─────────────────────────────
  {
    id: 'gepard', name: '傑帕德', title: '銀鬃鐵衛・戍衛', cost: 3,
    traits: ['preservation', 'belobog'], element: 'ice', emoji: '🛡️', pos: 'front',
    stats: { hp: 900, atk: 72, def: 54, spd: 0.72 },
    ult: 'shield', ultName: '不屈者的姿態', skill: '展開寒冰護盾，為全隊吸收傷害。'
  },
  {
    id: 'herta', name: '黑塔', title: '天才俱樂部・主人', cost: 4,
    traits: ['erudition', 'space'], element: 'ice', emoji: '🧊', pos: 'back',
    stats: { hp: 860, atk: 112, def: 32, spd: 0.84 },
    ult: 'aoe', ultName: '變成冰雕吧！', skill: '召喚冰錐，對全體敵人造成冰傷害。'
  },
  {
    id: 'ratio', name: '真理醫生', title: '天才俱樂部・學者', cost: 4,
    traits: ['hunt', 'genius'], element: 'imaginary', emoji: '🗿', pos: 'front',
    stats: { hp: 900, atk: 122, def: 36, spd: 0.96 },
    ult: 'blast', ultName: '智識的敵人', skill: '擲出石膏像，對兩名敵人造成虛數重擊。'
  },
  {
    id: 'himeko', name: '姬子', title: '星穹列車・領航員', cost: 5,
    traits: ['erudition', 'express'], element: 'fire', emoji: '☕', pos: 'back',
    stats: { hp: 1040, atk: 136, def: 38, spd: 0.88 },
    ult: 'aoe', ultName: '軌道轟擊', skill: '衛星炮火覆蓋全場，對全體敵人造成火傷害。'
  },
  {
    id: 'sunday', name: '星期日', title: '匹諾康尼・秩序', cost: 5,
    traits: ['harmony', 'penacony'], element: 'imaginary', emoji: '🕊️', pos: 'back',
    stats: { hp: 1080, atk: 102, def: 42, spd: 0.90 },
    ult: 'buff', ultName: '讚美太陽', skill: '展開秩序光環，大幅提升全隊攻擊力。'
  }
];

// 角色 → 正確的「陣營／命途」羈絆（覆蓋舊資料中的錯配）。
const UNIT_TRAITS = {
  march7th: ['preservation', 'express'],
  danheng: ['hunt', 'express'],
  hook: ['destruction', 'belobog'],
  natasha: ['abundance', 'belobog'],
  pela: ['nihility', 'belobog'],
  asta: ['harmony', 'space'],
  tingyun: ['harmony', 'xianzhou'],
  sushang: ['break', 'xianzhou'],
  seele: ['hunt', 'belobog'],
  guinaifen: ['nihility', 'xianzhou'],
  qingque: ['erudition', 'xianzhou'],
  sampo: ['nihility', 'masked'],
  xueyi: ['break', 'xianzhou'],
  yukong: ['harmony', 'xianzhou'],
  yanqing: ['hunt', 'xianzhou'],
  luocha: ['abundance', 'xianzhou'],
  kafka: ['nihility', 'hunter'],
  silverwolf: ['nihility', 'hunter'],
  clara: ['destruction', 'belobog'],
  huohuo: ['abundance', 'xianzhou'],
  boothill: ['hunt', 'ranger'],
  acheron: ['nihility', 'ranger'],
  sparkle: ['harmony', 'masked'],
  firefly: ['break', 'hunter'],
  aventurine: ['preservation', 'ipc'],
  jingliu: ['destruction', 'xianzhou'],
  ruanmei: ['harmony', 'genius'],
  jade: ['erudition', 'ipc'],
  topaz: ['hunt', 'ipc'],
  robin: ['harmony', 'penacony'],
  rappa: ['erudition', 'ranger'],
  gepard: ['preservation', 'belobog'],
  herta: ['erudition', 'space'],
  ratio: ['hunt', 'genius'],
  himeko: ['erudition', 'express'],
  sunday: ['harmony', 'penacony']
};
for (const unit of LEGACY_UNITS) {
  if (UNIT_TRAITS[unit.id]) unit.traits = UNIT_TRAITS[unit.id];
}

// ── S2 賽季角色池（60 名）────────────────────────────────────────────
// 資料來源：使用者提供的「貨幣戰爭 S2 4.7」角色 / 陣營 / 流派清單。
// 角色只保留 cost / 站位 / 羈絆與可玩數值；特殊角色不進一般商店。
Object.assign(TRAITS, {
  moon: { name: '幻月遊戲', icon: '🌙', color: '#c49bff', group: 'faction', thresholds: [2, 4], desc: ['全隊開場能量 +15、攻擊力 +8%', '全隊開場能量 +30、攻擊力 +16%'] },
  garden: { name: '奇獸花園', icon: '🦄', color: '#7ef0c0', group: 'faction', thresholds: [2, 4], desc: ['全隊生命 +8%、攻擊力 +6%', '全隊生命 +16%、攻擊力 +12%'] },
  fleet: { name: '仙舟艦隊', icon: '🚢', color: '#8fd8ff', group: 'faction', thresholds: [2, 4], desc: ['全隊防禦 +20%，開場護盾 5%', '全隊防禦 +40%，開場護盾 10%'] },
  rail: { name: '開拓銀軌', icon: '🚂', color: '#ffd76a', group: 'faction', thresholds: [2, 4], desc: ['全隊生命 +8%、終結技傷害 +10%', '全隊生命 +16%、終結技傷害 +20%'] },
  guild: { name: '千星商會', icon: '💰', color: '#ffc14d', group: 'faction', thresholds: [2, 4], desc: ['全隊攻擊力 +6%、暴擊傷害 +10%', '全隊攻擊力 +12%、暴擊傷害 +20%'] },
  cloudfive: { name: '雲上五驍', icon: '⚡', color: '#c49bff', group: 'faction', thresholds: [2, 4], desc: ['神君每 3.5 秒攻擊 2 名敵人', '神君每 3.2 秒攻擊 3 名敵人，傷害提高'] },
  hunter: { name: '星核獵手', icon: '🎯', color: '#ff7f9e', group: 'faction', thresholds: [2, 4], desc: ['全隊攻擊力 +10%', '全隊攻擊力 +20%'] },
  hotel: { name: '黃金大飯店', icon: '🏨', color: '#ffd76a', group: 'faction', thresholds: [2, 3], desc: ['全隊生命 +10%、攻擊力 +5%', '全隊生命 +20%、攻擊力 +10%'] },
  dream: { name: '夢境交織', icon: '💭', color: '#c49bff', group: 'faction', thresholds: [2, 4], desc: ['全隊暴擊率 +10%、暴擊傷害 +10%', '全隊暴擊率 +20%、暴擊傷害 +20%'] },
  traveler: { name: '星間旅人', icon: '🌌', color: '#8fd8ff', group: 'faction', thresholds: [2, 4], desc: ['全隊生命 +6%、攻擊力 +6%', '全隊生命 +12%、攻擊力 +12%'] },
  giant: { name: '小小巨人', icon: '🛡️', color: '#9ec7ff', group: 'faction', thresholds: [2, 3], desc: ['全隊開場護盾 8%、防禦 +10%', '全隊開場護盾 15%、防禦 +20%'] },
  band: { name: '少女樂隊', icon: '🎸', color: '#ff9ed2', group: 'faction', thresholds: [1, 4], desc: ['樂隊 1 人：全隊攻擊力 +15%、攻速 +10%', '樂隊 4 人：全隊攻擊力 +25%、攻速 +15%'] },

  combo: { name: '連擊', icon: '🌀', color: '#7fd7ff', group: 'path', thresholds: [2, 4], desc: ['全隊攻速 +10%，20% 機率追加 55% 傷害', '全隊攻速 +20%，35% 機率追加 70% 傷害'] },
  followup: { name: '追擊', icon: '🎯', color: '#ffb45b', group: 'path', thresholds: [2, 4], desc: ['攻擊時 25% 機率追加 50% 傷害', '攻擊時 45% 機率追加 65% 傷害'] },
  dot: { name: '持續傷害', icon: '🩸', color: '#ff7f9e', group: 'path', thresholds: [2, 4], desc: ['敵方每秒流失 1% 生命', '敵方每秒流失 2% 生命'] },
  aoe: { name: '群攻', icon: '💥', color: '#ff8a5b', group: 'path', thresholds: [2, 4], desc: ['每第 5 次攻擊對全體造成 80% 攻擊傷害', '每第 5 次攻擊對全體造成 140% 攻擊傷害'] },
  break: { name: '擊破', icon: '🛠️', color: '#ffb45b', group: 'path', thresholds: [2, 4], desc: ['無視 20% 防禦，對半血以下敵人 +15% 傷害', '無視 40% 防禦，對半血以下敵人 +30% 傷害'] },
  elation: { name: '歡愉', icon: '🎭', color: '#ff9ed2', group: 'path', thresholds: [2, 4], desc: ['攻擊時 30% 機率追加 60% 傷害', '攻擊時 45% 機率追加 80% 傷害'] },
  counter: { name: '反擊', icon: '🛡️', color: '#9ec7ff', group: 'path', thresholds: [2, 4], desc: ['全隊反擊 15% 傷害，開場護盾 5%', '全隊反擊 30% 傷害，開場護盾 8%'] },
  summon: { name: '召喚', icon: '🐾', color: '#7ef0c0', group: 'path', thresholds: [2, 4], desc: ['全隊開場能量 +10、攻擊力 +5%', '全隊開場能量 +20、攻擊力 +10%'] },
  energy: { name: '能量', icon: '🔋', color: '#ffd76a', group: 'path', thresholds: [2, 4], desc: ['全隊開場能量 +20', '全隊開場能量 +35'] },
  heal: { name: '治療', icon: '🌿', color: '#7ef0a0', group: 'path', thresholds: [2, 4], desc: ['全隊每秒回復 1% 生命', '全隊每秒回復 2% 生命'] },
  guard: { name: '守護', icon: '🛡️', color: '#9ec7ff', group: 'path', thresholds: [2, 3], desc: ['全隊開場護盾 10%', '全隊開場護盾 18%'] },

  clara: { name: '機心巧匠', icon: '⚙️', color: '#ffd76a', group: 'exclusive', thresholds: [1], desc: ['克拉拉專屬：攻防提升，史瓦羅改裝'] },
  dhil: { name: '雙龍吟', icon: '🐉', color: '#8fd8ff', group: 'exclusive', thresholds: [1], desc: ['丹恆‧飲月專屬：攻擊與生命提升，雙龍同在'] },
  jademaster: { name: '黑市主理人', icon: '💎', color: '#c49bff', group: 'exclusive', thresholds: [1], desc: ['翡翠專屬：暴擊傷害提升，黑市商店'] },
  firewalker: { name: '盜火行者', icon: '🔥', color: '#ff8a5b', group: 'exclusive', thresholds: [1], desc: ['白厄專屬：攻擊與攻速提升，火種'] },
  rangerlord: { name: '巡海遊俠', icon: '🏴‍☠️', color: '#7ef0c0', group: 'exclusive', thresholds: [1], desc: ['不死途專屬：暴擊與暴傷提升，任命遊俠'] },
  aha: { name: '幻樂之主', icon: '🎭', color: '#ff9ed2', group: 'exclusive', thresholds: [1], desc: ['星神‧阿哈專屬：攻擊與終結技傷害大幅提升'] }
});

// 原版 S2 羈絆觸發人數（幻月遊戲採「經驗／唱名」規則；願力規則為 3/5/7/9）
const BOND_COUNTS = {
  moon: [3, 5, 7, 10],
  garden: [3, 5, 7, 10],
  fleet: [2, 4, 6, 9],
  rail: [2, 4, 6, 8, 10],
  guild: [2],
  cloudfive: [2, 3, 4, 5],
  hunter: [2, 3, 5, 7],
  hotel: [2, 3, 4],
  dream: [2, 3, 4, 5],
  traveler: [1, 2, 3, 4, 5, 6, 7, 8],
  giant: [2, 3, 4, 5, 6],
  band: [1, 4],
  combo: [2, 4, 6, 8],
  followup: [3, 5, 7, 10],
  dot: [3, 5, 7, 9],
  aoe: [2, 4, 6, 8],
  break: [2, 4, 6, 8],
  elation: [3, 5, 6, 8],
  counter: [2, 4, 6],
  summon: [2, 4, 6, 8],
  energy: [2, 4, 6],
  heal: [2, 4, 6],
  guard: [2, 3],
  clara: [1], dhil: [1], jademaster: [1], firewalker: [1], rangerlord: [1], aha: [1]
};
for (const [id, counts] of Object.entries(BOND_COUNTS)) {
  const trait = TRAITS[id];
  if (!trait) continue;
  const old = trait.desc || [];
  trait.thresholds = counts;
  trait.desc = counts.map((n, i) => {
    const base = old[Math.min(i, old.length - 1)] || old[0] || '羈絆效果提升';
    if (i < 2) return base;
    const hp = 4 * (i - 1);
    const spd = 1 * (i - 1);
    return `${base}；T${i + 1} 額外強化：全隊生命／攻擊／防禦 +${hp}%、攻速 +${spd}%`;
  });
}
TRAITS.guild.starTiers = [1, 2, 3, 4, 5, 6];
TRAITS.guild.desc = ['2 名以上啟動；每有 1 名三星千星商會成員提升一階（1/2/3/4/5/6）'];
TRAITS.moon.desc[3] = `${TRAITS.moon.desc[3]}（願力規則為 3/5/7/9）`;

// 流派每階的實際觸發機率／數值，避免 T3 以上只看得到 T2 文字。
Object.assign(TRAITS.combo, { desc: [
  '攻速 +10%，追加機率 20%／傷害 55%',
  '攻速 +20%，追加機率 35%／傷害 70%',
  '攻速 +25%，追加機率 39%／傷害 75%',
  '攻速 +30%，追加機率 43%／傷害 80%'
] });
Object.assign(TRAITS.followup, { desc: [
  '追加機率 25%／傷害 50%',
  '追加機率 45%／傷害 65%',
  '追加機率 49%／傷害 70%',
  '追加機率 53%／傷害 75%'
] });
Object.assign(TRAITS.dot, { desc: [
  '敵方每秒流失 1% 生命',
  '敵方每秒流失 1.5% 生命',
  '敵方每秒流失 2% 生命',
  '敵方每秒流失 2.5% 生命'
] });
Object.assign(TRAITS.aoe, { desc: [
  '每第 5 次攻擊對全體造成 90% 傷害',
  '每第 5 次攻擊對全體造成 150% 傷害',
  '每第 5 次攻擊對全體造成 175% 傷害',
  '每第 5 次攻擊對全體造成 200% 傷害'
] });
Object.assign(TRAITS.break, { desc: [
  '無視 20% 防禦，半血以下 +15% 傷害',
  '無視 40% 防禦，半血以下 +30% 傷害',
  '無視 46% 防禦，半血以下 +34% 傷害',
  '無視 52% 防禦，半血以下 +38% 傷害'
] });
Object.assign(TRAITS.elation, { desc: [
  '追加機率 30%／傷害 60%',
  '追加機率 45%／傷害 80%',
  '追加機率 50%／傷害 85%',
  '追加機率 55%／傷害 90%'
] });
Object.assign(TRAITS.counter, { desc: [
  '反擊 15% 傷害，開場護盾 5%',
  '反擊 30% 傷害，開場護盾 8%',
  '反擊 35% 傷害，開場護盾 10%'
] });
Object.assign(TRAITS.summon, { desc: [
  '全隊開場能量 +10、攻擊力 +5%',
  '全隊開場能量 +20、攻擊力 +10%',
  '全隊開場能量 +25、攻擊力 +13%',
  '全隊開場能量 +30、攻擊力 +16%'
] });
Object.assign(TRAITS.energy, { desc: [
  '全隊開場能量 +20',
  '全隊開場能量 +35',
  '全隊開場能量 +43'
] });
Object.assign(TRAITS.heal, { desc: [
  '全隊每秒回復 1% 生命',
  '全隊每秒回復 2% 生命',
  '全隊每秒回復 2.5% 生命'
] });
Object.assign(TRAITS.guard, { desc: [
  '全隊開場護盾 10%',
  '全隊開場護盾 18%'
] });

const ROSTER = [
  { id: 'welt', name: '瓦爾特', cost: 1, pos: 'flex', traits: ['rail', 'aoe'], emoji: '🕳️', element: 'imaginary' },
  { id: 'topaz', name: '托帕', cost: 1, pos: 'flex', traits: ['guild', 'followup'], emoji: '🐷', element: 'fire' },
  { id: 'jingyuan', name: '景元', cost: 1, pos: 'flex', traits: ['cloudfive', 'summon'], emoji: '⚡', element: 'lightning' },
  { id: 'guinaifen', name: '桂乃芬', cost: 1, pos: 'flex', traits: ['fleet', 'dot'], emoji: '🧨', element: 'fire' },
  { id: 'lingsha', name: '靈砂', cost: 1, pos: 'flex', traits: ['fleet', 'aoe', 'heal'], emoji: '🍃', element: 'fire' },
  { id: 'changyeyue', name: '長夜月', cost: 1, pos: 'flex', traits: ['garden', 'dream', 'summon'], emoji: '🌙', element: 'ice' },
  { id: 'sparkle', name: '火花', cost: 1, pos: 'flex', traits: ['moon', 'band', 'elation'], emoji: '🎪', element: 'quantum' },
  { id: 'nakexia', name: '那刻夏', cost: 1, pos: 'front', traits: ['garden', 'combo'], emoji: '❄️', element: 'ice' },
  { id: 'boothill', name: '波提歐', cost: 1, pos: 'front', traits: ['traveler', 'break'], emoji: '🤠', element: 'physical' },
  { id: 'march7th', name: '三月七', cost: 1, pos: 'back', traits: ['rail', 'followup'], emoji: '🛡️', element: 'ice' },
  { id: 'wangguiren', name: '忘歸人', cost: 1, pos: 'back', traits: ['traveler', 'break'], emoji: '🌫️', element: 'ice' },
  { id: 'blackswan', name: '黑天鵝', cost: 1, pos: 'back', traits: ['dream', 'dot'], emoji: '🦢', element: 'wind' },
  { id: 'cerydra', name: '刻律德菈', cost: 1, pos: 'back', traits: ['giant', 'combo'], emoji: '❄️', element: 'ice' },
  { id: 'pearl', name: '真珠', cost: 1, pos: 'back', traits: ['moon', 'guild', 'guard'], emoji: '🦪', element: 'quantum' },

  { id: 'sunday', name: '星期日', cost: 2, pos: 'flex', traits: ['moon', 'rail', 'combo'], emoji: '🕊️', element: 'imaginary' },
  { id: 'wanche', name: '萬敵', cost: 2, pos: 'flex', traits: ['garden', 'hotel', 'counter'], emoji: '⚔️', element: 'physical' },
  { id: 'heiseyin', name: '海瑟音', cost: 2, pos: 'flex', traits: ['garden', 'dot'], emoji: '🌊', element: 'ice' },
  { id: 'feiying', name: '緋英', cost: 2, pos: 'flex', traits: ['moon', 'energy'], emoji: '🔥', element: 'fire' },
  { id: 'robin_sun', name: '知更鳥‧晴歌', cost: 2, pos: 'flex', traits: ['guild', 'summon', 'energy'], emoji: '🎶', element: 'physical' },
  { id: 'yunli', name: '雲璃', cost: 2, pos: 'flex', traits: ['fleet', 'counter'], emoji: '⚔️', element: 'physical' },
  { id: 'hanabi', name: '花火', cost: 2, pos: 'front', traits: ['dream', 'giant', 'elation'], emoji: '🎆', element: 'quantum' },
  { id: 'robin', name: '知更鳥', cost: 2, pos: 'front', traits: ['band', 'followup'], emoji: '🎵', element: 'physical' },
  { id: 'firefly', name: '流螢', cost: 2, pos: 'front', traits: ['hunter', 'break'], emoji: '🦋', element: 'fire' },
  { id: 'herta_big', name: '大黑塔', cost: 2, pos: 'front', traits: ['traveler', 'aoe'], emoji: '🧊', element: 'ice' },
  { id: 'natasha', name: '娜塔莎', cost: 2, pos: 'back', traits: ['traveler', 'dot', 'heal'], emoji: '🩺', element: 'physical' },
  { id: 'bailu', name: '白露', cost: 2, pos: 'back', traits: ['cloudfive', 'combo', 'heal'], emoji: '🐉', element: 'lightning' },

  { id: 'luocha', name: '羅剎', cost: 3, pos: 'flex', traits: ['traveler', 'heal'], emoji: '⚰️', element: 'imaginary' },
  { id: 'jingliu', name: '鏡流', cost: 3, pos: 'flex', traits: ['cloudfive', 'combo'], emoji: '🌙', element: 'ice' },
  { id: 'dahlia', name: '大理花', cost: 3, pos: 'flex', traits: ['dream', 'break'], emoji: '🌺', element: 'quantum' },
  { id: 'xiadie', name: '遐蝶', cost: 3, pos: 'flex', traits: ['hotel', 'summon'], emoji: '🦋', element: 'quantum' },
  { id: 'trailblazer', name: '開拓者', cost: 3, pos: 'flex', traits: ['moon', 'rail', 'hunter', 'energy'], emoji: '🚂', element: 'physical' },
  { id: 'jiaoqiu', name: '椒丘', cost: 3, pos: 'front', traits: ['fleet', 'dot'], emoji: '🍲', element: 'fire' },
  { id: 'feixiao', name: '飛霄', cost: 3, pos: 'front', traits: ['fleet', 'followup'], emoji: '🦅', element: 'wind' },
  { id: 'silverwolf999', name: '銀狼Lv999', cost: 3, pos: 'front', traits: ['moon', 'hunter', 'elation'], emoji: '🐺', element: 'quantum' },
  { id: 'fuxuan', name: '符玄', cost: 3, pos: 'back', traits: ['giant', 'counter', 'guard'], emoji: '🔮', element: 'quantum' },
  { id: 'rappa', name: '亂破', cost: 3, pos: 'back', traits: ['band', 'break'], emoji: '🥁', element: 'imaginary' },
  { id: 'seifei', name: '賽飛兒', cost: 3, pos: 'back', traits: ['garden', 'aoe'], emoji: '🕊️', element: 'quantum' },
  { id: 'yaoguang', name: '爻光', cost: 3, pos: 'back', traits: ['guild', 'elation'], emoji: '✨', element: 'imaginary' },

  { id: 'blade', name: '刃', cost: 4, pos: 'flex', traits: ['cloudfive', 'counter'], emoji: '⚔️', element: 'wind' },
  { id: 'aventurine', name: '砂金', cost: 4, pos: 'flex', traits: ['traveler', 'followup', 'guard'], emoji: '🎲', element: 'imaginary' },
  { id: 'tibao', name: '緹寶', cost: 4, pos: 'flex', traits: ['giant', 'followup'], emoji: '🎁', element: 'quantum' },
  { id: 'fengjin', name: '風堇', cost: 4, pos: 'flex', traits: ['garden', 'summon', 'heal'], emoji: '🌸', element: 'wind' },
  { id: 'qianye', name: '千冶‧刃', cost: 4, pos: 'flex', traits: ['moon', 'hunter', 'aoe'], emoji: '🔥', element: 'fire' },
  { id: 'serval', name: '希露瓦', cost: 4, pos: 'front', traits: ['band', 'dot'], emoji: '🎸', element: 'lightning' },
  { id: 'acheron', name: '黃泉', cost: 4, pos: 'front', traits: ['dream', 'aoe'], emoji: '🌸', element: 'lightning' },
  { id: 'xilian', name: '昔漣', cost: 4, pos: 'front', traits: ['hotel', 'summon'], emoji: '🪞', element: 'quantum' },
  { id: 'himeko', name: '姬子', cost: 4, pos: 'front', traits: ['rail', 'energy'], emoji: '☕', element: 'fire' },
  { id: 'aventurine_wave', name: '砂金‧戲浪', cost: 4, pos: 'front', traits: ['guild', 'elation'], emoji: '🌊', element: 'imaginary' },
  { id: 'hanya', name: '寒鴉', cost: 4, pos: 'back', traits: ['fleet', 'combo'], emoji: '🖋️', element: 'physical' },
  { id: 'huohuo', name: '藿藿', cost: 4, pos: 'back', traits: ['giant', 'energy', 'heal'], emoji: '🧧', element: 'wind' },

  { id: 'clara', name: '克拉拉', cost: 5, pos: 'flex', traits: ['traveler', 'counter', 'clara'], emoji: '🤖', element: 'physical' },
  { id: 'baiyao', name: '白厄', cost: 5, pos: 'flex', traits: ['hotel', 'firewalker'], emoji: '🔥', element: 'fire' },
  { id: 'kafka', name: '卡芙卡', cost: 5, pos: 'front', traits: ['hunter', 'dot'], emoji: '🕷️', element: 'lightning' },
  { id: 'danheng_il', name: '丹恆‧飲月', cost: 5, pos: 'front', traits: ['rail', 'cloudfive', 'dhil'], emoji: '🐉', element: 'imaginary' },
  { id: 'xueyi', name: '雪衣', cost: 5, pos: 'front', traits: ['fleet', 'break'], emoji: '⚙️', element: 'quantum' },
  { id: 'aglaea', name: '阿格萊雅', cost: 5, pos: 'front', traits: ['garden', 'combo'], emoji: '🧵', element: 'lightning' },
  { id: 'jade', name: '翡翠', cost: 5, pos: 'back', traits: ['guild', 'aoe', 'jademaster'], emoji: '💎', element: 'quantum' },
  { id: 'bushido', name: '不死途', cost: 5, pos: 'back', traits: ['moon', 'followup', 'rangerlord'], emoji: '🏴‍☠️', element: 'physical' },
  { id: 'pam', name: '帕姆王', cost: 5, pos: 'back', traits: ['rail'], emoji: '🐾', element: 'physical', special: true },

  { id: 'aha', name: '星神‧阿哈', cost: 7, pos: 'front', traits: ['elation', 'aha'], emoji: '🎭', element: 'quantum', special: true }
];

const COST_BASE = {
  1: { hp: 620, atk: 56, def: 30, spd: 0.80 },
  2: { hp: 710, atk: 70, def: 34, spd: 0.84 },
  3: { hp: 820, atk: 86, def: 38, spd: 0.86 },
  4: { hp: 940, atk: 106, def: 42, spd: 0.90 },
  5: { hp: 1090, atk: 128, def: 48, spd: 0.90 },
  7: { hp: 1500, atk: 180, def: 60, spd: 1.00 }
};
const POS_NAME = { front: '前台', back: '後台', flex: '前後皆可' };
function rosterUnit(def, index) {
  const base = COST_BASE[def.cost] || COST_BASE[1];
  const tanky = def.traits.some((t) => ['heal', 'guard', 'counter', 'giant'].includes(t));
  const dps = def.traits.some((t) => ['aoe', 'dot', 'elation', 'followup', 'combo'].includes(t));
  const hp = Math.round(base.hp * (tanky ? 1.10 : dps ? 0.96 : 1) * (1 + ((index * 17) % 5 - 2) * 0.01));
  const atk = Math.round(base.atk * (tanky ? 0.90 : dps ? 1.06 : 1) * (1 + ((index * 11) % 5 - 2) * 0.01));
  const dfn = Math.round(base.def * (tanky ? 1.18 : 1));
  const spd = Math.round(base.spd * 1000) / 1000;
  const ult = def.traits.includes('heal') ? 'heal'
    : def.traits.includes('guard') ? 'shield'
      : def.traits.some((t) => ['aoe', 'dot', 'elation'].includes(t)) ? 'aoe'
        : def.traits.includes('break') ? 'blast'
          : def.traits.some((t) => ['followup', 'combo'].includes(t)) ? 'strike'
            : def.traits.some((t) => ['energy', 'summon'].includes(t)) ? 'buff'
              : 'blast';
  const skill = ult === 'heal' ? '治療生命最低的隊友，並小幅治療全隊。'
    : ult === 'shield' ? '為全隊附上護盾，吸收傷害。'
      : ult === 'aoe' ? '對全體敵人造成傷害。'
        : ult === 'blast' ? '對兩名敵人造成重擊。'
          : ult === 'strike' ? '隨機對敵人造成三次重擊。'
            : '提升全隊攻擊力，持續 6 秒。';
  const faction = def.traits.map((t) => TRAITS[t]).find((t) => t?.group === 'faction');
  const path = def.traits.map((t) => TRAITS[t]).find((t) => t?.group === 'path');
  const title = [faction?.name, path?.name].filter(Boolean).join('・') || '特殊角色';
  const ultName = `${path?.name || faction?.name || '星神'}・${def.name}`;
  return {
    id: def.id, name: def.name, title, cost: def.cost,
    traits: def.traits.slice(), element: def.element, emoji: def.emoji, pos: def.pos,
    stats: { hp, atk, def: dfn, spd }, ult, ultName, skill,
    special: !!def.special, posName: POS_NAME[def.pos] || ''
  };
}
export const UNITS = ROSTER.map(rosterUnit);
for (const unit of UNITS) {
  const kit = KITS[unit.id];
  if (!kit) continue;
  if (kit.stats) unit.stats = { ...kit.stats };
  if (kit.element) unit.element = kit.element;
  if (kit.ult) unit.ult = kit.ult;
  if (kit.basicName) unit.basicName = kit.basicName;
  if (kit.basicDesc) unit.basicDesc = kit.basicDesc;
  if (kit.ultName) unit.ultName = kit.ultName;
  if (kit.skillName) unit.skillName = kit.skillName;
  if (kit.skillType) unit.skillType = kit.skillType;
  if (kit.skillDesc) unit.skillDesc = kit.skillDesc;
  if (kit.talentName) unit.talentName = kit.talentName;
  if (kit.ultDesc || kit.skillDesc) unit.skill = kit.ultDesc || kit.skillDesc;
  if (kit.talentDesc) unit.talent = kit.talentDesc;
  unit.mods = kit.mods || {};
}
// 用 CW 頁面的生命／前後台／速度成長曲線，套在角色原始 1★ 數值上。
// 這樣 1★ 仍保留角色間的數值差異，2★／3★ 則改用 CW 的成長曲線。
function applyCwGrowth(unit, raw) {
  const get = (arr, i) => Number(arr?.[Math.min(i, arr.length - 1)] ?? 0);
  const capLife = (v) => Math.min(120, Math.max(0, Number(v) || 0));
  const base = unit.stats;
  const life0 = capLife(get(raw.life, 0));
  const power0 = Math.max(get(raw.front, 0), get(raw.back, 0), 60);
  const speed0 = Math.max(0, get(raw.speed, 0));
  const stars = [base];
  for (let i = 1; i < 3; i++) {
    const life = capLife(get(raw.life, i));
    const power = Math.max(get(raw.front, i), get(raw.back, i), 60);
    const speed = Math.max(0, get(raw.speed, i));
    const prev = stars[stars.length - 1];
    const next = {
      hp: Math.round(base.hp * Math.min(1.8, (1 + life / 100) / (1 + life0 / 100))),
      atk: Math.round(base.atk * Math.min(2.2, power / power0)),
      def: Math.round(base.def * Math.min(2.2, power / power0)),
      spd: Math.min(1, Math.round(base.spd * Math.min(1.5, (0.8 + speed / 100) / (0.8 + speed0 / 100)) * 1000) / 1000)
    };
    stars.push({
      hp: Math.max(prev.hp, next.hp),
      atk: Math.max(prev.atk, next.atk),
      def: Math.max(prev.def, next.def),
      spd: Math.max(prev.spd, next.spd)
    });
  }
  unit.cwStars = stars;
  unit.cwRaw = raw;
}
for (const unit of UNITS) {
  const cw = CW_KITS[unit.id];
  if (cw?.raw) applyCwGrowth(unit, cw.raw);
}
// 官方頁面施工中的角色：用同費用已抓到的 CW 曲線取平均，標記 estimated。
const cwByCost = new Map();
for (const unit of UNITS) {
  if (!unit.cwRaw || unit.cwRaw.estimated) continue;
  if (!cwByCost.has(unit.cost)) cwByCost.set(unit.cost, []);
  cwByCost.get(unit.cost).push(unit.cwRaw);
}
const avgArr = (rows, key) => {
  const len = Math.max(...rows.map((r) => (r[key] || []).length));
  return Array.from({ length: len }, (_, i) => {
    const vals = rows.map((r) => Number(r[key]?.[Math.min(i, (r[key] || []).length - 1)] || 0));
    return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
  });
};
for (const unit of UNITS) {
  if (unit.cwRaw) continue;
  const rows = cwByCost.get(unit.cost) || cwByCost.get(1) || [];
  if (!rows.length) continue;
  applyCwGrowth(unit, {
    estimated: true,
    life: avgArr(rows, 'life'),
    front: avgArr(rows, 'front'),
    back: avgArr(rows, 'back'),
    speed: avgArr(rows, 'speed'),
    heal: avgArr(rows, 'heal'),
    shield: avgArr(rows, 'shield')
  });
}
// 資料庫沒有帕姆王與無名開拓者的角色卡，補上本作可用的技能名稱。
const specialKits = {
  trailblazer: {
    element: 'lightning',
    basicName: '此即應援', basicDesc: '對指定敵方單體造成 50% 攻擊力的雷屬性傷害，並恢復 10 點能量。',
    skillType: 'aoe',
    skillName: '風暴甚是喧囂', skillDesc: '對敵方全體造成 60% 攻擊力的雷屬性傷害，獲得 20 點能量與 3 個笑點，並使我方歡愉命途角色的歡愉度提高 20%。',
    ultName: '放心飛，開拓永相隨！', talentName: '英雄一笑，生死難料',
    skill: '對敵方全體造成 120% 攻擊力的雷屬性傷害，並使隊友獲得額外終結技。',
    talent: '施放攻擊後固定恢復 10 點能量並獲得 3/4/6 個笑點；我方歡愉命途角色歡愉度提高 20%/40%/80%，其餘隊友造成的傷害提高 20%/40%/80%。',
    mods: { energy: 10, erudition: 1 }
  },
  pam: {
    basicName: '帕姆衝撞', basicDesc: '對指定敵方單體造成 50% 攻擊力的物理屬性傷害。',
    skillType: 'aoe',
    skillName: '列車長巡視', skillDesc: '對敵方全體造成 80% 攻擊力的物理屬性傷害，並提升全隊攻擊力 10%。',
    ultName: '帕姆王出擊', talentName: '開拓之力',
    skill: '對敵方全體造成 150% 攻擊力的物理屬性傷害；開拓銀軌成員越多，增益越高。',
    talent: '開拓銀軌每啟動一階，帕姆王提高全隊攻擊力與開場護盾。',
    mods: { shield: 0.05, atk: 1.05 }
  }
};
for (const unit of UNITS) {
  const sk = specialKits[unit.id];
  if (sk) Object.assign(unit, sk);
}

export const ITEMS = {
  starblade: {
    id: 'starblade', name: '星軌長刀', icon: '🗡️',
    desc: '攻擊力 +25%', mods: { atkPct: 0.25 }
  },
  aegis: {
    id: 'aegis', name: '不朽戰衣', icon: '🥋',
    desc: '生命上限 +30%', mods: { hpPct: 0.30 }
  },
  windboots: {
    id: 'windboots', name: '疾行靴', icon: '👢',
    desc: '攻擊速度 +25%', mods: { spdPct: 0.25 }
  },
  quantumchip: {
    id: 'quantumchip', name: '量子晶片', icon: '💠',
    desc: '暴擊率 +20%', mods: { crit: 0.20 }
  },
  voidcore: {
    id: 'voidcore', name: '湮滅核心', icon: '🕳️',
    desc: '攻擊力 +20%，吸血 15%', mods: { atkPct: 0.20, lifesteal: 0.15 }
  },
  bulwark: {
    id: 'bulwark', name: '築城者之盾', icon: '🏰',
    desc: '開場獲得 20% 生命護盾', mods: { startShield: 0.20 }
  },
  harmonica: {
    id: 'harmonica', name: '同諧音叉', icon: '🎵',
    desc: '開場能量 +40，終結技傷害 +15%', mods: { startEnergy: 40, ultPower: 0.15 }
  },
  seed: {
    id: 'seed', name: '豐饒之種', icon: '🌱',
    desc: '每秒回復 2% 生命', mods: { regen: 0.02 }
  }
};

// 星徽：裝備後使指定羈絆 +1，讓原版高階門檻（8/9/10）有機會達成。
const USED_TRAIT_IDS = [...new Set(UNITS.flatMap((u) => u.traits))];
export const EMBLEM_LIST = [];
for (const id of USED_TRAIT_IDS) {
  const trait = TRAITS[id];
  if (!trait) continue;
  const item = {
    id: `emblem_${id}`,
    name: `${trait.name}星徽`,
    icon: trait.icon,
    desc: `裝備後 ${trait.name} 羈絆 +1`,
    bond: id,
    mods: {}
  };
  ITEMS[item.id] = item;
  EMBLEM_LIST.push(item);
}

// 牌位：A1 最低、A8 最高（對應崩鐵貨幣戰爭的職級感）
// A0～A8，每個大段位再細分小段位（A1-1、A1-2…）。
// step = 每個小段位需要的分數；min 由下面累加計算。
export const RANKS = [
  { id: 'A0', name: '黑鐵', subCount: 3, step: 40 },
  { id: 'A1', name: '青銅', subCount: 3, step: 50 },
  { id: 'A2', name: '翡翠鋼', subCount: 3, step: 60 },
  { id: 'A3', name: '鈷藍銀', subCount: 5, step: 70 },
  { id: 'A4', name: '冰鈦', subCount: 7, step: 80 },
  { id: 'A5', name: '紫金', subCount: 9, step: 100 },
  { id: 'A6', name: '投資大師', subCount: 9, step: 120 },
  { id: 'A7', name: '資本君主', subCount: 9, step: 150 },
  { id: 'A8', name: '財富造物主', subCount: 20, step: 200 }
];
{
  let min = 0;
  for (const rank of RANKS) {
    rank.min = min;
    rank.max = min + rank.subCount * rank.step;
    min = rank.max;
  }
}

export function rankForScore(score) {
  const s = Math.max(0, Math.floor(Number(score) || 0));
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) if (s >= RANKS[i].min) idx = i;
  const major = RANKS[idx];
  const sub = Math.min(major.subCount, Math.floor((s - major.min) / major.step) + 1);
  const subMin = major.min + (sub - 1) * major.step;
  const nextMajor = RANKS[idx + 1] || null;
  let nextMin = null;
  let nextId = null;
  let nextName = null;
  if (sub < major.subCount) {
    nextMin = subMin + major.step;
    nextId = `${major.id}-${sub + 1}`;
    nextName = major.name;
  } else if (nextMajor) {
    nextMin = nextMajor.min;
    nextId = `${nextMajor.id}-1`;
    nextName = nextMajor.name;
  }
  return {
    id: `${major.id}-${sub}`,
    major: major.id,
    name: major.name,
    sub,
    subCount: major.subCount,
    step: major.step,
    index: idx + 1,
    score: s,
    min: major.min,
    subMin,
    nextMin,
    nextId,
    nextName,
    progress: nextMin ? Math.min(1, Math.max(0, (s - subMin) / Math.max(1, nextMin - subMin))) : 1
  };
}

// 多人名次 → 基礎分數變化。總人數 2~8。
export function placementDelta(placement, total) {
  const n = Math.max(2, total);
  if (n === 2) return placement === 1 ? 50 : -15;
  if (placement === 1) return 60;
  if (placement <= Math.ceil(n / 2)) return 25;
  if (placement === n) return -30;
  return -15;
}

// 依「名次 + 與其他有牌位玩家的平均分差」動態調整增減分。
// 分數低的人贏得多、輸得少；分數高的人贏得少、輸得多。
// entries: [{ id, accountId, score, placement }]，total 是含遊客的總人數。
export function matchDeltas(entries, total) {
  const list = (entries || []).filter((e) => e && e.accountId);
  const n = Math.max(2, Number(total) || list.length || 2);
  return list.map((entry) => {
    const score = Math.max(0, Number(entry.score) || 0);
    const others = list.filter((x) => x.id !== entry.id);
    const avg = others.length
      ? others.reduce((sum, x) => sum + Math.max(0, Number(x.score) || 0), 0) / others.length
      : score;
    const gap = avg - score;
    const base = placementDelta(entry.placement, n);
    const factor = base > 0
      ? 1 + Math.max(-0.6, Math.min(1, gap / 1000))
      : 1 + Math.max(-0.6, Math.min(1, -gap / 1000));
    let delta = Math.round(base * factor);
    if (entry.placement === 1) delta = Math.max(5, delta);
    if (entry.placement === n) delta = Math.min(-5, delta);
    return {
      ...entry,
      delta,
      gap: Math.round(gap),
      avgOpponent: Math.round(avg),
      factor: Math.round(factor * 100) / 100
    };
  });
}

export const UNIT_MAP = Object.fromEntries(UNITS.map((u) => [u.id, u]));
export const ITEM_LIST = Object.values(ITEMS).filter((item) => !item.bond);

export function unitById(id) {
  return UNIT_MAP[id] || null;
}

export function traitTier(trait, count) {
  const t = TRAITS[trait];
  if (!t) return 0;
  // 少女樂隊：只有剛好 1 人或 4 人觸發
  if (trait === 'band') return count === 4 ? 2 : count === 1 ? 1 : 0;
  let tier = 0;
  for (const n of t.thresholds) if (count >= n) tier++;
  return tier;
}

export function nextTraitThreshold(trait, count) {
  const t = TRAITS[trait];
  if (!t) return null;
  for (const n of t.thresholds) if (count < n) return n;
  return null;
}

export function shopOdds(level) {
  return SHOP_ODDS[Math.max(3, Math.min(9, level))] || SHOP_ODDS[3];
}

export function xpToNext(level) {
  return XP_TO_NEXT[level] || 0;
}

export function sellValue(unit) {
  const def = UNIT_MAP[unit.unitId];
  if (!def) return 0;
  return def.cost * SELL_MULT[unit.star];
}
